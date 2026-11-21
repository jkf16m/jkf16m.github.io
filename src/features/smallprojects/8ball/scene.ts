/**
 * scene.ts — Three.js scene for the Jev 8-Ball page
 *
 * This file builds the 8-ball the way the real toy works: an opaque shell with
 * a punched window, dark-blue "liquid" interior with rising bubbles, and a
 * white 20-sided icosahedral die floating inside (the real Magic 8-Ball die
 * shape), each face carrying its answer as crisp text mapped onto the actual
 * triangle. When `faceNumbers` is on, each face instead renders its index
 * number (1..20) centered — the dev design view; production shows answers.
 * A click turns the die instantly to
 * a new face at the window; the answer is only mirrored to screen readers in
 * the DOM, never rendered as overlay HTML. Every visual and motion parameter
 * is driven by an `EightBallConfig` (see `DEFAULT_CONFIG`), which the tuner
 * panel in `./tuner.tsx` exposes as sliders; `update()` applies new values
 * live. Rotation of the die is a separate concern: each face owns a XYZ
 * offset in degrees and `faceRotations()` reports the resulting values, which
 * the `./rotator.tsx` panel inspects and copies. Consumed by `./index.tsx`.
 */

import * as THREE from "three";

export type EightBallConfig = {
  /** Angular radius of the window, in degrees. */
  windowAngleDeg: number;
  /** Thickness of the rim torus around the window. */
  rimTube: number;
  /** Opacity of the bluish tint disc over the window. */
  windowTintOpacity: number;
  /** Radius of the inner "liquid" sphere. */
  liquidRadius: number;
  /** Icosahedral die size (circumradius), shell radius is 1. */
  dieRadius: number;
  /** Opacity of the centered per-face number; > 0 replaces the answer text. */
  faceNumbers: number;
  /** Number of bubbles drifting in the liquid. */
  bubbleCount: number;
  /** Maximum bubble radius. */
  bubbleSize: number;
  /** Bubble rising speed (world units per second). */
  bubbleDrift: number;
  /** Extra push of the die toward the window along +z. */
  dieZOffset: number;
  /** Fraction of the canvas left as margin around the ball. */
  cameraMargin: number;
  /** Camera field of view, degrees. */
  fov: number;
  /** Point light inside the ball lighting the die. */
  innerLight: number;
  /** Main directional light. */
  keyLight: number;
  /** Ambient light. */
  ambientLight: number;
};

export const DEFAULT_CONFIG: EightBallConfig = {
  windowAngleDeg: 49,
  rimTube: 0.016,
  windowTintOpacity: 0.12,
  liquidRadius: 0.894,
  dieRadius: 0.46,
  // Numbered faces are a design aid: visible while developing, off in builds.
  faceNumbers: import.meta.env.DEV ? 1 : 0,
  bubbleCount: 40,
  bubbleSize: 0.018,
  bubbleDrift: 0,
  dieZOffset: -0.01,
  cameraMargin: 1.1,
  fov: 40,
  innerLight: 1.6,
  keyLight: 1.3,
  ambientLight: 0.45,
};

export type EightBallScene = {
  /** Turns the die instantly to a new answer face and reveals it. */
  reveal: () => void;
  /** Applies new config values live (rebuilding geometry where needed). */
  update: (next: Partial<EightBallConfig>) => void;
  /** Stops the render loop and releases the WebGL context. */
  dispose: () => void;
  /** 0-based index of the die face currently settled at the window. */
  getFaceIndex: () => number;
  /** Snaps the die so face `index` (0-based) sits upright at the window. */
  setFace: (index: number) => void;
  /** Sets the XYZ rotation offset (degrees) a face receives on top of its
   * canonical window orientation. The offset is applied in ball space. */
  setFaceOffset: (index: number, xDeg: number, yDeg: number, zDeg: number) => void;
  /** Resets every face's rotation offset to zero. */
  clearFaceOffsets: () => void;
  /** Rotation values for all faces, rounded for display and copying. */
  faceRotations: () => FaceRotation[];
};

/** Rotation values of one die face, as reported to the rotator panel. */
export type FaceRotation = {
  /** 1-based face number drawn centered on the face (dev design view). */
  face: number;
  /** Answer text mapped onto this face. */
  answer: string;
  /** Quaternion [x,y,z,w] that brings this face upright to the window. */
  quaternion: [number, number, number, number];
  /** The same canonical rotation as XYZ euler degrees. */
  eulerDeg: [number, number, number];
  /** Developer XYZ offset (degrees) layered on top of the canonical rotation. */
  offsetDeg: [number, number, number];
  /** Resulting rotation after the offset: offset * quaternion. */
  finalQuaternion: [number, number, number, number];
  /** The resulting rotation as XYZ euler degrees. */
  finalEulerDeg: [number, number, number];
};

/** Rounds to 4 decimals so quaternion output stays readable when copied. */
const round4 = (v: number) => Math.round(v * 1e4) / 1e4;

/** Rounds to 2 decimals so degree output stays readable when copied. */
const round2 = (v: number) => Math.round(v * 100) / 100;

type IcoFace = { normal: THREE.Vector3; verts: [THREE.Vector3, THREE.Vector3, THREE.Vector3] };

/** The 20 triangular faces of a unit-circumradius icosahedron. */
function icosahedronFaces(): IcoFace[] {
  const geo = new THREE.IcosahedronGeometry(1, 0);
  const pos = geo.getAttribute("position");
  const faces: IcoFace[] = [];
  for (let i = 0; i < pos.count; i += 3) {
    const verts = [
      new THREE.Vector3().fromBufferAttribute(pos, i),
      new THREE.Vector3().fromBufferAttribute(pos, i + 1),
      new THREE.Vector3().fromBufferAttribute(pos, i + 2),
    ] as [THREE.Vector3, THREE.Vector3, THREE.Vector3];
    const normal = new THREE.Vector3()
      .subVectors(verts[1], verts[0])
      .cross(new THREE.Vector3().subVectors(verts[2], verts[0]))
      .normalize();
    faces.push({ normal, verts });
  }
  geo.dispose();
  return faces;
}

/**
 * Draws one face's canvas texture. Either the centered index number (the dev
 * design view, when `numberOpacity` > 0) or the centered answer. In both
 * cases the content is centered on the triangle's centroid mapping and must
 * fit inside the triangle's incircle (half the canvas circumradius).
 */
function makeFaceTextTexture(
  answer: string,
  faceNumber: number,
  numberOpacity: number,
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#000000"; // black ink, maximum contrast on the white die
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (numberOpacity > 0) {
    // Design view: the face's number, big and centered in the incircle.
    ctx.globalAlpha = numberOpacity;
    ctx.font = "800 60px Inter, system-ui, sans-serif";
    ctx.fillText(String(faceNumber), size / 2, size / 2);
    ctx.globalAlpha = 1;
  } else {
    // Naive word wrap; the incircle of the mapped triangle is 128px wide, so
    // keep text inside a slightly smaller box.
    const maxTextWidth = 120;
    const words = answer.split(" ");
    const lines: string[] = [];
    let line = "";
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      ctx.font = '700 30px Inter, system-ui, sans-serif';
      if (ctx.measureText(candidate).width > maxTextWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    }
    if (line) lines.push(line);

    const lineHeight = 34;
    const startY = size / 2 - ((lines.length - 1) * lineHeight) / 2;
    ctx.font = '700 30px Inter, system-ui, sans-serif';
    lines.forEach((l, i) => ctx.fillText(l, size / 2, startY + i * lineHeight));
  }

  const texture = new THREE.CanvasTexture(canvas);
  // The canvas is authored in sRGB; without this the ink renders washed out.
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Punches a transparent circular window at the sphere's front (u=0.25). */
function makeShellAlphaMap(holeRadiusPx: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 1024, 512);
  // +z on SphereGeometry sits at u = 0.25, v = 0.5.
  const cx = 1024 * 0.25;
  const cy = 512 * 0.5;
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(cx, cy, holeRadiusPx, 0, Math.PI * 2);
  ctx.fill();
  return new THREE.CanvasTexture(canvas);
}

export function createEightBallScene(
  canvas: HTMLCanvasElement,
  answers: string[],
  config: EightBallConfig,
  onReveal: (answer: string) => void,
  /** Reports the face settled at the window whenever it changes. */
  onFaceChange?: (faceIndex: number) => void,
): EightBallScene {
  // Live config: sliders mutate this via update(); the render loop reads it
  // every frame, so motion/camera/light changes apply instantly.
  const cfg: EightBallConfig = { ...config };

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(cfg.fov, 1, 0.1, 20);

  const ball = new THREE.Group();
  scene.add(ball);

  // Outer shell: dark, with a see-through window at the front. alphaTest
  // discards the window pixels outright; without it they still wrote depth
  // (transparent pass) and hid the die's text overlays behind the glass,
  // leaving a blank white die.
  const shellMat = new THREE.MeshStandardMaterial({
    color: 0x14141c,
    roughness: 0.35,
    metalness: 0.15,
    alphaTest: 0.5,
  });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), shellMat);
  ball.add(shell);

  // Inner "liquid" sphere: deep blue, same window so the die is visible.
  // alphaTest for the same reason as the shell above.
  const liquidMat = new THREE.MeshStandardMaterial({
    color: 0x0a1030,
    roughness: 0.6,
    alphaTest: 0.5,
  });
  const liquid = new THREE.Mesh(new THREE.SphereGeometry(cfg.liquidRadius, 64, 48), liquidMat);
  ball.add(liquid);

  // Molded rim around the window.
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x1e1e28, roughness: 0.45 });
  let rim = new THREE.Mesh(new THREE.TorusGeometry(0.1, cfg.rimTube, 16, 64), rimMat);
  ball.add(rim);

  // Bluish tint disc sitting over the window — the "glass" the answer is
  // read through. Transparent, so the die shows through with a blue cast.
  const tintMat = new THREE.MeshStandardMaterial({
    color: 0x1a4faa,
    transparent: true,
    opacity: cfg.windowTintOpacity,
    roughness: 0.15,
    depthWrite: false,
  });
  const tint = new THREE.Mesh(new THREE.CircleGeometry(0.1, 64), tintMat);
  ball.add(tint);

  // Bubbles drifting up through the liquid.
  const bubbles = new THREE.Group();
  ball.add(bubbles);
  const bubbleMat = new THREE.MeshStandardMaterial({
    color: 0xbcd4ff,
    transparent: true,
    opacity: 0.35,
    roughness: 0.1,
    depthWrite: false,
  });
  let bubbleSeed = 0;
  function rebuildBubbles() {
    while (bubbles.children.length) {
      const child = bubbles.children.pop()!;
      disposeObject(child);
    }
    for (let i = 0; i < cfg.bubbleCount; i++) {
      const b = new THREE.Mesh(
        new THREE.SphereGeometry(cfg.bubbleSize * (0.4 + Math.random() * 0.6), 10, 10),
        bubbleMat,
      );
      // Random point inside the liquid sphere, biased away from the center.
      const r = Math.cbrt(Math.random()) * cfg.liquidRadius * 0.85;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      b.position.set(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta),
      );
      bubbles.add(b);
    }
  }
  rebuildBubbles();

  // Die: white icosahedron, like the real toy's 20-sided die, with the
  // answer text mapped directly onto each triangular face.
  const faces = icosahedronFaces();

  // Orient the whole die so the face closest to +z starts at the window.
  const startFace = faces.reduce((a, b) => (b.normal.z > a.normal.z ? b : a));
  const align = new THREE.Quaternion().setFromUnitVectors(startFace.normal, new THREE.Vector3(0, 0, 1));

  const die = new THREE.Group();
  die.quaternion.copy(align);
  ball.add(die);

  // When face i is brought to the window (die.quaternion === faceQuats[i]),
  // its texture "up" should match world up, so the text reads upright.
  const worldUp = new THREE.Vector3(0, 1, 0);
  const faceQuats = faces.map((f) => {
    const q = new THREE.Quaternion().setFromUnitVectors(f.normal, new THREE.Vector3(0, 0, 1));
    q.premultiply(align);
    return q;
  });
  const faceUps = faces.map((f, i) => {
    const localWorldUp = worldUp.clone().applyQuaternion(faceQuats[i].clone().invert());
    return localWorldUp.sub(f.normal.clone().multiplyScalar(localWorldUp.dot(f.normal))).normalize();
  });

  // The face currently settled at the window (die-local index).
  let currentFace = faces.indexOf(startFace);

  // Developer rotation offset applied to every face, XYZ degrees in ball
  // space on top of the face's canonical window orientation. Tuned via the
  // rotator panel (-22° around Y reads upright for all faces); per-face
  // exceptions can be listed in FACE_OFFSET_OVERRIDES.
  const DEFAULT_FACE_OFFSET: [number, number, number] = [0, -22, 0];
  const FACE_OFFSET_OVERRIDES: Record<number, [number, number, number]> = {};
  const faceOffsets: [number, number, number][] = faces.map(
    (_, i) => [...(FACE_OFFSET_OVERRIDES[i + 1] ?? DEFAULT_FACE_OFFSET)] as [number, number, number],
  );

  function offsetQuaternion(index: number): THREE.Quaternion {
    const [x, y, z] = faceOffsets[index];
    return new THREE.Quaternion().setFromEuler(
      new THREE.Euler(
        THREE.MathUtils.degToRad(x),
        THREE.MathUtils.degToRad(y),
        THREE.MathUtils.degToRad(z),
        "XYZ",
      ),
    );
  }

  /** Points the die at `currentFace`'s window orientation, plus its offset. */
  function applyDieRotation() {
    die.quaternion.copy(offsetQuaternion(currentFace)).multiply(faceQuats[currentFace]);
  }

  /** Snaps to `index`, reveals its answer, and reports the change. */
  function showFace(index: number) {
    currentFace = index;
    applyDieRotation();
    onReveal(answers[index % answers.length]);
    onFaceChange?.(index);
  }

  applyDieRotation();

  function disposeObject(obj: THREE.Object3D) {
    obj.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else {
        mat?.dispose();
        // Canvas textures are rebuilt on every tuner change; release them too.
        (mat as THREE.MeshStandardMaterial | undefined)?.map?.dispose();
      }
    });
  }

  /** Builds one text overlay triangle matching a die face, slightly proud. */
  function buildFaceOverlay(face: IcoFace, up: THREE.Vector3, answer: string, faceNumber: number) {
    const n = face.normal;
    const right = new THREE.Vector3().crossVectors(up, n);
    const centroid = face.verts
      .reduce((acc, v) => acc.add(v), new THREE.Vector3())
      .divideScalar(3);

    // 2D face coordinates in the (right, up) basis.
    const coords = face.verts.map((v) => {
      const rel = v.clone().sub(centroid);
      return { x: rel.dot(right), y: rel.dot(up) };
    });
    const s = Math.max(...coords.map((c) => Math.hypot(c.x, c.y)));

    // Map the triangle to the canvas: centroid at (0.5, 0.5), circumradius 0.5.
    const uv = coords.map((c) => new THREE.Vector2(0.5 + c.x / (2 * s), 0.5 + c.y / (2 * s)));

    const positions = new Float32Array(9);
    face.verts.forEach((v, i) => {
      const p = v.clone().add(n.clone().multiplyScalar(0.004 * cfg.dieRadius));
      positions.set([p.x, p.y, p.z], i * 3);
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(uv.flatMap((u) => [u.x, u.y])), 2));

    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({
        map: makeFaceTextTexture(answer, faceNumber, cfg.faceNumbers),
        transparent: true,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        roughness: 0.4,
      }),
    );
    return mesh;
  }

  /** Rebuilds the die body + per-face text overlays for the current size. */
  function rebuildDie() {
    while (die.children.length) {
      const child = die.children.pop()!;
      disposeObject(child);
    }
    die.add(
      new THREE.Mesh(
        new THREE.IcosahedronGeometry(cfg.dieRadius, 0),
        new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.4 }),
      ),
    );
    faces.forEach((face, i) => {
      const overlay = buildFaceOverlay(face, faceUps[i], answers[i % answers.length], i + 1);
      overlay.scale.setScalar(cfg.dieRadius);
      die.add(overlay);
    });
  }

  /** Rebuilds the window (alpha maps + rim + tint) for the current config. */
  function rebuildWindow() {
    shellMat.alphaMap?.dispose();
    shellMat.alphaMap = makeShellAlphaMap((cfg.windowAngleDeg / 180) * 256);
    shellMat.needsUpdate = true;

    liquidMat.alphaMap?.dispose();
    liquidMat.alphaMap = makeShellAlphaMap(((cfg.windowAngleDeg - 0.5) / 180) * 250);
    liquidMat.needsUpdate = true;

    ball.remove(rim);
    disposeObject(rim);
    const windowAngle = THREE.MathUtils.degToRad(cfg.windowAngleDeg);
    rim = new THREE.Mesh(
      new THREE.TorusGeometry(Math.sin(windowAngle), cfg.rimTube, 16, 64),
      rimMat,
    );
    rim.position.z = Math.cos(windowAngle);
    ball.add(rim);

    tint.geometry.dispose();
    tint.geometry = new THREE.CircleGeometry(Math.sin(windowAngle) * 0.99, 64);
    tint.position.z = Math.cos(windowAngle) * 0.999;
  }

  rebuildDie();
  rebuildWindow();

  scene.add(new THREE.AmbientLight(0xffffff, cfg.ambientLight));
  const key = new THREE.DirectionalLight(0xffffff, cfg.keyLight);
  key.position.set(2, 3, 4);
  scene.add(key);
  // Light inside the ball so the die reads through the window.
  const inner = new THREE.PointLight(0x9db8ff, cfg.innerLight, 3);
  inner.position.set(0, 0.2, 0.4);
  ball.add(inner);

  /**
   * Frame the ball to the canvas shape: whichever axis is narrower (vertical
   * fov on tall/thin viewports, horizontal fov on wide ones) sets the camera
   * distance so the ball always fills the canvas without clipping.
   */
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    camera.fov = cfg.fov;
    camera.updateProjectionMatrix();
    const halfFovV = THREE.MathUtils.degToRad(camera.fov / 2);
    const halfFovH = Math.atan(Math.tan(halfFovV) * aspect);
    const limit = Math.min(halfFovV, halfFovH);
    camera.position.z = cfg.cameraMargin / Math.sin(limit);
  }
  resize();
  window.addEventListener("resize", resize);

  const clock = new THREE.Clock();
  let raf = 0;

  function tick() {
    const dt = clock.getDelta();

    // The die is static: its quaternion only changes on reveal().
    die.position.set(0, 0, cfg.dieZOffset);

    // Bubbles drift upward and wrap back to the bottom of the liquid.
    for (const b of bubbles.children) {
      b.position.y += cfg.bubbleDrift * dt;
      if (b.position.y > cfg.liquidRadius * 0.9) {
        b.position.y = -cfg.liquidRadius * 0.9;
      }
    }

    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);

  return {
    reveal() {
      const next =
        (currentFace + 1 + Math.floor(Math.random() * (faceQuats.length - 1))) %
        faceQuats.length;
      showFace(next);
    },
    getFaceIndex() {
      return currentFace;
    },
    setFace(index) {
      if (index < 0 || index >= faces.length) return;
      showFace(index);
    },
    setFaceOffset(index, xDeg, yDeg, zDeg) {
      if (index < 0 || index >= faces.length) return;
      faceOffsets[index] = [xDeg, yDeg, zDeg];
      if (index === currentFace) applyDieRotation();
    },
    clearFaceOffsets() {
      faceOffsets.forEach((_, i) => (faceOffsets[i] = [0, 0, 0]));
      applyDieRotation();
    },
    faceRotations() {
      return faces.map((_, i) => {
        const canonical = faceQuats[i];
        const euler = new THREE.Euler().setFromQuaternion(canonical, "XYZ");
        const final = offsetQuaternion(i).multiply(canonical);
        const finalEuler = new THREE.Euler().setFromQuaternion(final, "XYZ");
        return {
          face: i + 1,
          answer: answers[i % answers.length],
          quaternion: [
            round4(canonical.x),
            round4(canonical.y),
            round4(canonical.z),
            round4(canonical.w),
          ],
          eulerDeg: [
            round2(THREE.MathUtils.radToDeg(euler.x)),
            round2(THREE.MathUtils.radToDeg(euler.y)),
            round2(THREE.MathUtils.radToDeg(euler.z)),
          ],
          offsetDeg: [...faceOffsets[i]] as [number, number, number],
          finalQuaternion: [round4(final.x), round4(final.y), round4(final.z), round4(final.w)],
          finalEulerDeg: [
            round2(THREE.MathUtils.radToDeg(finalEuler.x)),
            round2(THREE.MathUtils.radToDeg(finalEuler.y)),
            round2(THREE.MathUtils.radToDeg(finalEuler.z)),
          ],
        };
      });
    },
    update(next) {
      Object.assign(cfg, next);
      if (next.windowAngleDeg !== undefined || next.rimTube !== undefined) rebuildWindow();
      if (next.windowTintOpacity !== undefined) tintMat.opacity = cfg.windowTintOpacity;
      if (next.liquidRadius !== undefined) {
        liquid.geometry.dispose();
        liquid.geometry = new THREE.SphereGeometry(cfg.liquidRadius, 64, 48);
      }
      if (next.dieRadius !== undefined || next.faceNumbers !== undefined) rebuildDie();
      if (next.bubbleCount !== undefined || next.bubbleSize !== undefined) rebuildBubbles();
      if (next.ambientLight !== undefined)
        (
          scene.children.find((c) => c instanceof THREE.AmbientLight) as THREE.AmbientLight
        ).intensity = cfg.ambientLight;
      if (next.keyLight !== undefined) key.intensity = cfg.keyLight;
      if (next.innerLight !== undefined) inner.intensity = cfg.innerLight;
      if (next.fov !== undefined || next.cameraMargin !== undefined) resize();
    },
    dispose() {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      disposeObject(ball);
      rimMat.dispose();
      bubbleMat.dispose();
      renderer.dispose();
    },
  };
}
