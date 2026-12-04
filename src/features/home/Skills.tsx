/**
 * Skills.tsx — Skills section for the home page
 *
 * Renders content.skills grouped by category in a responsive grid.
 * Each group is a Card with title and Tag components for items.
 * Dependencies: preact, ~/content, ~/shared (Section, Card, Tag, Reveal), ./home.css
 */

import { h } from "preact";
import { Section, Card, Tag, Reveal } from "~/shared";
import { content } from "~/content";
import "./home.css";

interface SkillsProps {
  className?: string;
}

export function Skills({ className = "" }: SkillsProps) {
  const { skills } = content;

  return (
    <Section
      id="skills"
      className={`skills ${className}`.trim()}
      eyebrow="Reference"
      title="Technical skills"
      lede="Grouped reference of languages, frameworks, and tools by domain — not a pitch, just proficiency."
      aria-labelledby="skills-title"
    >
      <Reveal>
        <div class="skills-grid">
          {skills.map((group) => (
            <Card key={group.title} className="skill-card">
              <h3 class="skill-title">{group.title}</h3>
              <div class="skill-tags" role="list" aria-label={`${group.title} skills`}>
                {group.items.map((item) => (
                  <Tag key={item}>{item}</Tag>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}