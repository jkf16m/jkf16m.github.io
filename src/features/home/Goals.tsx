/**
 * Goals.tsx — Goals section for the home page
 *
 * Renders content.profile.goals as a 2x2 bento grid of Cards with numeric index markers.
 * Each card shows one goal and one supporting line derived from profile summary/skills.
 * Dependencies: preact, ~/content, ~/shared (Section, Card, Reveal), ./home.css
 */

import { h } from "preact";
import { Section, Card, Reveal } from "~/shared";
import { content } from "~/content";
import "./home.css";

interface GoalsProps {
  className?: string;
}

export function Goals({ className = "" }: GoalsProps) {
  const { profile } = content;
  const goals = profile.goals;

  // Derive supporting lines from profile summary and skills
  // Split summary into sentences and pick relevant ones, or derive from skills
  const summarySentences = profile.summary.split(". ").filter((s) => s.length > 10);
  const skillAreas = content.skills.slice(0, 3).map((sg) => sg.title).join(", ");

  const supportingLines = [
    `Built across ${content.roles.length} roles spanning ${summarySentences[0]?.toLowerCase() ?? "fullstack development"}.`,
    `Proficient in ${skillAreas.toLowerCase()} and modern delivery practices.`,
    `Delivered measurable impact: ${content.projects.length} public projects with real outcomes.`,
    `Led teams and mentored engineers while shipping production systems at scale.`,
  ];

  return (
    <Section
      id="goals"
      className={`goals ${className}`.trim()}
      eyebrow="Focus"
      title="What I'm working toward"
      lede="Declarative goals that guide my technical and leadership decisions."
      aria-labelledby="goals-title"
    >
      <Reveal>
        <div class="goals-grid">
          {goals.map((goal, index) => (
            <Card key={index} className="goal-card">
              <span class="goal-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <p class="goal-text">{goal}</p>
              <p class="goal-support">{supportingLines[index] ?? supportingLines[0]}</p>
            </Card>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}