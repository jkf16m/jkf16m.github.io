/**
 * rotator.tsx — Face rotation panel for the 8-Ball die
 *
 * This file renders a development-only panel for inspecting how each of the
 * 20 numbered die faces is oriented at the window: a face grid snaps the die
 * to any face, three XYZ sliders layer a rotation offset (degrees) onto the
 * selected face, and the copy buttons export the rotation table as JSON so the
 * values can be handed back for design work. The rotation values themselves
 * live in `./scene.ts`; this panel only reads `faceRotations()` and calls
 * `setFace` / `setFaceOffset` / `clearFaceOffsets`, re-rendering on every edit
 * to re-read them. A development tool consumed by `./index.tsx`.
 */

import { useState } from "preact/hooks";
import { copyText } from "./clipboard";
import type { EightBallScene } from "./scene";

const AXES = [
  { axis: 0, label: "Rotate X (°)" },
  { axis: 1, label: "Rotate Y (°)" },
  { axis: 2, label: "Rotate Z (°)" },
] as const;

export function RotatorPanel(props: { scene: EightBallScene; faceIndex: number }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<"" | "faces" | "face">("");
  // The scene owns the rotation values; every edit bumps this counter so the
  // panel re-renders and re-reads them.
  const [, setTick] = useState(0);

  const refresh = () => setTick((t) => t + 1);

  const rotations = props.scene.faceRotations();
  const current = rotations[props.faceIndex];
  const offset = current.offsetDeg;

  async function copy(json: string, which: "faces" | "face") {
    await copyText(json);
    setCopied(which);
    setTimeout(() => setCopied(""), 1500);
  }

  return (
    <div class="absolute bottom-16 right-4 z-10 max-h-[70vh] w-64 overflow-y-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]/90 p-3 text-xs text-[var(--color-secondary)] backdrop-blur">
      <button
        type="button"
        class="flex w-full items-center justify-between font-medium text-[var(--color-primary)]"
        onClick={() => setOpen(!open)}
      >
        Die rotation {open ? "▾" : "▸"}
      </button>
      {open && (
        <div class="mt-3 space-y-3">
          <div>
            <p class="text-[var(--color-muted)]">Face at the window</p>
            <p class="font-medium text-[var(--color-primary)]">
              #{current.face} — {current.answer}
            </p>
            <p class="mt-1 break-all tabular-nums text-[var(--color-muted)]">
              q [{current.finalQuaternion.join(", ")}]
            </p>
            <p class="tabular-nums text-[var(--color-muted)]">
              ° [{current.finalEulerDeg.join(", ")}]
            </p>
          </div>

          <div class="grid grid-cols-5 gap-1">
            {rotations.map((r, i) => (
              <button
                key={r.face}
                type="button"
                class={`rounded border px-1 py-1 text-center tabular-nums ${
                  i === props.faceIndex
                    ? "border-[var(--color-accent)] bg-[var(--color-accent)]/15 text-[var(--color-accent)]"
                    : "border-[var(--color-border)] hover:border-[var(--color-accent)]"
                }`}
                onClick={() => props.scene.setFace(i)}
              >
                {r.face}
              </button>
            ))}
          </div>

          {AXES.map(({ axis, label }) => (
            <label key={axis} class="block">
              <span class="flex justify-between">
                <span>{label}</span>
                <span class="tabular-nums text-[var(--color-muted)]">{offset[axis]}°</span>
              </span>
              <input
                type="range"
                class="mt-1 w-full accent-[var(--color-accent)]"
                min={-180}
                max={180}
                step={0.5}
                value={offset[axis]}
                onInput={(e) => {
                  const next = [...offset] as [number, number, number];
                  next[axis] = Number(e.currentTarget.value);
                  props.scene.setFaceOffset(props.faceIndex, next[0], next[1], next[2]);
                  refresh();
                }}
              />
            </label>
          ))}

          <div class="flex gap-2">
            <button
              type="button"
              class="flex-1 rounded border border-[var(--color-border)] px-2 py-1 hover:border-[var(--color-accent)]"
              onClick={() => {
                props.scene.setFaceOffset(props.faceIndex, 0, 0, 0);
                refresh();
              }}
            >
              Clear face
            </button>
            <button
              type="button"
              class="flex-1 rounded border border-[var(--color-border)] px-2 py-1 hover:border-[var(--color-accent)]"
              onClick={() => {
                props.scene.clearFaceOffsets();
                refresh();
              }}
            >
              Clear all
            </button>
          </div>

          <div class="flex gap-2">
            <button
              type="button"
              class="flex-1 rounded border border-[var(--color-accent)] px-2 py-1 text-[var(--color-accent)] hover:bg-[var(--color-accent)]/10"
              onClick={() =>
                copy(
                  JSON.stringify({ faces: rotations, currentFace: props.faceIndex + 1 }, null, 2),
                  "faces",
                )
              }
            >
              {copied === "faces" ? "Copied ✓" : "Copy faces"}
            </button>
            <button
              type="button"
              class="flex-1 rounded border border-[var(--color-accent)] px-2 py-1 text-[var(--color-accent)] hover:bg-[var(--color-accent)]/10"
              onClick={() => copy(JSON.stringify(current, null, 2), "face")}
            >
              {copied === "face" ? "Copied ✓" : `Copy #${current.face}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
