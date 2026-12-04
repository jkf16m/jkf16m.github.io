/**
 * Section.tsx — Section layout primitive
 *
 * Renders a <section class="section"> with optional eyebrow, title, and lede slots.
 * Used for consistent vertical rhythm across pages.
 * Dependencies: preact
 */

import { ComponentChildren } from "preact";

interface SectionProps {
  id?: string;
  className?: string;
  eyebrow?: ComponentChildren;
  title?: ComponentChildren;
  /** Heading level for the section title. Pages that own the document h1 pass "h1". */
  titleAs?: "h1" | "h2" | "h3";
  lede?: ComponentChildren;
  children: ComponentChildren;
  "aria-labelledby"?: string;
}

export function Section({
  id,
  className = "",
  eyebrow,
  title,
  titleAs = "h2",
  lede,
  children,
  "aria-labelledby": ariaLabelledBy,
}: SectionProps) {
  // Derived from the caller-provided id so prerendered and hydrated markup agree;
  // a generated id (Math.random, counters) would break hydration.
  const titleId = title && id ? `section-title-${id}` : undefined;
  const Heading = titleAs;

  return (
    <section id={id} class={`section ${className}`.trim()} aria-labelledby={ariaLabelledBy || titleId}>
      <div class="container">
        {(eyebrow || title || lede) && (
          <header class="section-header">
            {eyebrow && <p class="section-eyebrow">{eyebrow}</p>}
            {title && <Heading id={titleId} class="section-title">{title}</Heading>}
            {lede && <p class="section-lede">{lede}</p>}
          </header>
        )}
        <div class="section-content">{children}</div>
      </div>
    </section>
  );
}