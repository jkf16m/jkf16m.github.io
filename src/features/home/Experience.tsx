/**
 * Experience.tsx — Experience timeline section for the home page
 *
 * Renders content.roles as a vertical timeline with period (mono), title, company,
 * location, summary, and achievement bullets with real metrics.
 * Metric tokens (percentages, large numbers, time periods) are wrapped in
 * <strong class="metric"> for visual emphasis without colour-only distinction.
 * Dependencies: preact, ~/content, ~/shared (Section, Reveal), ./home.css
 */

import { h } from "preact";
import { Section, Reveal } from "~/shared";
import { content } from "~/content";
import "./home.css";

import type { JSX } from "preact";

/**
 * Wrap metric-like tokens in <strong class="metric"> for visual emphasis.
 * Matches: percentages (30%), numbers with commas (14,000+), numbers with +
 * (500+), time periods (4 months, 8 years), and plain numbers >= 100.
 * Returns an array of strings and JSX elements for safe rendering.
 */
function wrapMetrics(text: string): (string | JSX.Element)[] {
  // Token pattern: percentages, comma numbers, numbers with +, time periods, large plain numbers
  const pattern = /(\d{1,3}(?:,\d{3})+(?:\+)?|\d+\+|\d+%|\d+\s*(?:months?|years?|weeks?|days?)|\b\d{3,}\b)/g;
  const parts: (string | JSX.Element)[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    parts.push(<strong key={match.index} className="metric">{match[0]}</strong>);
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts.length > 0 ? parts : [text];
}

interface ExperienceProps {
  className?: string;
}

export function Experience({ className = "" }: ExperienceProps) {
  const { roles } = content;

  return (
    <Section
      id="experience"
      className={`experience ${className}`.trim()}
      eyebrow="History"
      title="Experience"
      lede="Reverse-chronological roles with measurable outcomes preserved from source data."
      aria-labelledby="experience-title"
    >
      <Reveal>
        <div class="experience-timeline">
          {roles.map((role, index) => (
            <article key={index} class="experience-item">
              <time class="experience-period" dateTime={role.period}>{role.period}</time>
              <div class="experience-content">
                <div class="experience-header">
                  <h3 class="experience-title">{role.title}</h3>
                  <span class="experience-company">{role.company}</span>
                  {role.location && (
                    <span class="experience-location">{role.location}</span>
                  )}
                </div>
                <p class="experience-summary">{role.summary}</p>
                {role.achievements.length > 0 && (
                  <ul class="experience-achievements">
                    {role.achievements.map((achievement, aIndex) => (
                      <li key={aIndex}>{wrapMetrics(achievement)}</li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}