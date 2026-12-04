/**
 * Card.tsx — Card component primitive
 *
 * Glassy panel with --bg-card background, 1px --line border, hover lifts border to accent at 30% opacity.
 * No transform bounce. Reduced-motion aware.
 * Dependencies: preact
 */

import { ComponentChildren } from "preact";

interface CardProps {
  className?: string;
  children: ComponentChildren;
  onClick?: () => void;
}

export function Card({ className = "", children, onClick }: CardProps) {
  const isInteractive = typeof onClick === "function";

  return (
    <div
      class={`card ${className}`.trim()}
      onClick={onClick}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      onKeyDown={isInteractive ? (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(); }} : undefined}
    >
      {children}
    </div>
  );
}