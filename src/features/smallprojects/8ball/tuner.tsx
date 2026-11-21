/**
 * tuner.tsx — Parameter tuning panel for the 8-Ball scene
 *
 * This file renders a collapsible panel of range sliders, one per entry in
 * `EightBallConfig`, and lets a developer feel out good defaults live. It is
 * a development tool consumed by `./index.tsx`; the chosen values are then
 * hard-coded into `DEFAULT_CONFIG` in `./scene.ts`.
 */

import { useState } from "preact/hooks";
import { copyText } from "./clipboard";
import type { EightBallConfig } from "./scene";

type SliderSpec = {
  key: keyof EightBallConfig;
  label: string;
  min: number;
  max: number;
  step: number;
};

const SLIDERS: SliderSpec[] = [
  { key: "windowAngleDeg", label: "Window size (deg)", min: 5, max: 70, step: 1 },
  { key: "rimTube", label: "Rim thickness", min: 0, max: 0.08, step: 0.002 },
  { key: "windowTintOpacity", label: "Window tint", min: 0, max: 0.6, step: 0.01 },
  { key: "liquidRadius", label: "Liquid sphere radius", min: 0.8, max: 0.999, step: 0.001 },
  { key: "bubbleCount", label: "Bubble count", min: 0, max: 100, step: 1 },
  { key: "bubbleSize", label: "Bubble size", min: 0.005, max: 0.05, step: 0.001 },
  { key: "bubbleDrift", label: "Bubble rise speed", min: 0, max: 0.2, step: 0.005 },
  { key: "dieRadius", label: "Die size", min: 0.2, max: 0.95, step: 0.01 },
  { key: "faceNumbers", label: "Face numbers (opacity)", min: 0, max: 1, step: 0.05 },
  { key: "dieZOffset", label: "Die push toward window", min: -0.2, max: 0.25, step: 0.005 },
  { key: "cameraMargin", label: "Ball fill (margin)", min: 1.02, max: 2.5, step: 0.01 },
  { key: "fov", label: "Camera FOV (deg)", min: 15, max: 100, step: 1 },
  { key: "innerLight", label: "Inner light", min: 0, max: 5, step: 0.05 },
  { key: "keyLight", label: "Key light", min: 0, max: 4, step: 0.05 },
  { key: "ambientLight", label: "Ambient light", min: 0, max: 2, step: 0.05 },
];

export function TunerPanel(props: {
  config: EightBallConfig;
  onChange: (key: keyof EightBallConfig, value: number) => void;
  onReset: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copyConfig() {
    await copyText(JSON.stringify(props.config, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div class="absolute bottom-16 left-4 z-10 max-h-[70vh] w-64 overflow-y-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]/90 p-3 text-xs text-[var(--color-secondary)] backdrop-blur">
      <button
        type="button"
        class="flex w-full items-center justify-between font-medium text-[var(--color-primary)]"
        onClick={() => setOpen(!open)}
      >
        Tuner {open ? "▾" : "▸"}
      </button>
      {open && (
        <div class="mt-3 space-y-3">
          {SLIDERS.map(({ key, label, min, max, step }) => (
            <label key={key} class="block">
              <span class="flex justify-between">
                <span>{label}</span>
                <span class="tabular-nums text-[var(--color-muted)]">
                  {props.config[key]}
                </span>
              </span>
              <input
                type="range"
                class="mt-1 w-full accent-[var(--color-accent)]"
                min={min}
                max={max}
                step={step}
                value={props.config[key]}
                onInput={(e) => props.onChange(key, Number(e.currentTarget.value))}
              />
            </label>
          ))}
          <button
            type="button"
            class="w-full rounded border border-[var(--color-border)] px-2 py-1 hover:border-[var(--color-accent)]"
            onClick={props.onReset}
          >
            Reset defaults
          </button>
          <button
            type="button"
            class="w-full rounded border border-[var(--color-accent)] px-2 py-1 text-[var(--color-accent)] hover:bg-[var(--color-accent)]/10"
            onClick={copyConfig}
          >
            {copied ? "Copied ✓" : "Copy JSON"}
          </button>
        </div>
      )}
    </div>
  );
}
