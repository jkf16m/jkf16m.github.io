// src/features/home/ProfessionalWork.tsx
// Professional systems section — renders anonymized case studies from private work.
// Responsibilities: Section with eyebrow "Non-public work", title "Professional systems",
// lede explaining codebases are private, and a card per system using Card + Tag.
// No external links. One Reveal wrapper for the section.
// Dependencies: preact, ~/shared (Section, Card, Tag, Reveal), ~/content/work, ./home.css

import { h } from "preact";
import { Section, Card, Tag, Reveal } from "~/shared";
import { workSystems } from "~/content/work";
import "./home.css";

import type { JSX } from "preact";

function SystemCard({ system }: { system: typeof workSystems[0] }): JSX.Element {
  return (
    <Card className="work-card">
      <header className="work-card-header">
        <h3 className="work-card-title">{system.name}</h3>
        <p className="work-card-context">{system.context}</p>
      </header>
      <div className="work-card-body">
        <div className="work-card-section">
          <h4 className="work-card-subtitle">Problem</h4>
          <p className="work-card-text">{system.problem}</p>
        </div>
        <div className="work-card-section">
          <h4 className="work-card-subtitle">Approach</h4>
          <p className="work-card-text">{system.approach}</p>
        </div>
        <div className="work-card-section">
          <h4 className="work-card-subtitle">Stack</h4>
          <div className="work-card-tags">
            {system.stack.map((tech) => (
              <Tag key={tech}>{tech}</Tag>
            ))}
          </div>
        </div>
        <div className="work-card-section">
          <h4 className="work-card-subtitle">Outcomes</h4>
          <ul className="work-card-outcomes">
            {system.outcomes.map((outcome, i) => (
              <li key={i}>{outcome}</li>
            ))}
          </ul>
        </div>
      </div>
      <footer className="work-card-footer">
        <span className="work-card-visibility">Private codebase — not linkable</span>
      </footer>
    </Card>
  );
}

export function ProfessionalWork(): JSX.Element {
  return (
    <Reveal once>
      <Section
        id="professional"
        className="professional-work"
        eyebrow="Non-public work"
        title="Professional systems"
        lede={
          <>
            These codebases are private (client/employer owned) so only the work is described —
            no repositories, no links.
          </>
        }
        aria-labelledby="professional-title"
      >
        <div className="work-grid">
          {workSystems.map((system) => (
            <SystemCard key={system.id} system={system} />
          ))}
        </div>
      </Section>
    </Reveal>
  );
}