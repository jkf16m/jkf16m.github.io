/**
 * Experience.tsx — Experience timeline section for the home page
 *
 * Renders content.roles as a vertical timeline with period (mono), title, company,
 * location, summary, and achievement bullets with real metrics.
 * Dependencies: preact, ~/content, ~/shared (Section, Reveal), ./home.css
 */

import { h } from "preact";
import { Section, Reveal } from "~/shared";
import { content } from "~/content";
import "./home.css";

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
                      <li key={aIndex}>{achievement}</li>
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