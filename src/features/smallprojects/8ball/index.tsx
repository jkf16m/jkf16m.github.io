/**
 * smallprojects/8ball/index.tsx — Jev 8-Ball page
 *
 * This file serves the `/smallprojects/8ball` page. It mounts the Three.js
 * scene from `./scene.ts` onto a canvas, listens for clicks to turn the die to
 * a new answer face (revealed instantly), and mirrors the answer for screen
 * readers. It also mounts the two development-only design tools: `./tuner.tsx`
 * for the ball's visual parameters and `./rotator.tsx` for the die's per-face
 * rotation values. All copy comes from the translation layer in `~/lib/i18n`.
 *
 * This file uses the shared title and link components, and is mounted as a
 * route by `src/app/Router.tsx`.
 */

import { useEffect, useRef, useState } from "preact/hooks";
import { useI18n, type TranslationKey } from "~/lib/i18n";
import { Link } from "~/shared/Link";
import { Title } from "~/shared/Title";
import { createEightBallScene, DEFAULT_CONFIG, type EightBallConfig, type EightBallScene } from "./scene";
import { RotatorPanel } from "./rotator";
import { TunerPanel } from "./tuner";

/** Answers are index-referenced so en/es stay in sync by count. */
const ANSWER_KEYS: TranslationKey[] = [
  "smallprojects.8ball.answer.0",
  "smallprojects.8ball.answer.1",
  "smallprojects.8ball.answer.2",
  "smallprojects.8ball.answer.3",
  "smallprojects.8ball.answer.4",
  "smallprojects.8ball.answer.5",
];

export function EightBallPage() {
  const { t } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const answers = ANSWER_KEYS.map((key) => t(key));
  const [revealed, setRevealed] = useState<string | null>(null);
  const [config, setConfig] = useState<EightBallConfig>(DEFAULT_CONFIG);
  // The live scene and the face currently at the window; both feed the
  // development-only rotator panel.
  const [scene, setScene] = useState<EightBallScene | null>(null);
  const [faceIndex, setFaceIndex] = useState(0);

  // Mount the scene once; the disposer releases the render loop, listeners,
  // and WebGL context when the page unmounts.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const next = createEightBallScene(
      canvas,
      answers,
      DEFAULT_CONFIG,
      setRevealed,
      setFaceIndex,
    );
    setScene(next);
    setFaceIndex(next.getFaceIndex());
    return () => {
      setScene(null);
      next.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onReveal() {
    scene?.reveal();
  }

  function onConfigChange(key: keyof EightBallConfig, value: number) {
    setConfig((c) => ({ ...c, [key]: value }));
    scene?.update({ [key]: value });
  }

  function onReset() {
    setConfig(DEFAULT_CONFIG);
    scene?.update(DEFAULT_CONFIG);
  }

  return (
    <section class="relative flex h-screen w-full flex-col items-center justify-center px-8 py-16">
      <header class="absolute inset-x-0 top-0 px-8 pt-14 text-center">
        <Title class="text-3xl font-bold md:text-4xl">{t("smallprojects.8ball.title")}</Title>
        <p class="mt-3 text-[var(--color-muted)]">{t("smallprojects.8ball.prompt")}</p>
      </header>

      <canvas
        ref={canvasRef}
        class="h-full w-full cursor-pointer"
        onClick={onReveal}
        aria-label={t("smallprojects.8ball.prompt")}
      />
      {/* Screen-reader mirror of the face shown at the window. */}
      <p aria-live="polite" class="sr-only">
        {revealed ?? ""}
      </p>

      {/* Dev-only design tools; import.meta.env.DEV is false in production builds. */}
      {import.meta.env.DEV && <TunerPanel config={config} onChange={onConfigChange} onReset={onReset} />}
      {import.meta.env.DEV && scene && <RotatorPanel scene={scene} faceIndex={faceIndex} />}

      <p class="absolute inset-x-0 bottom-6 text-center text-sm opacity-50">
        <Link href="/smallprojects">{t("hero.backHome")}</Link>
      </p>
    </section>
  );
}
