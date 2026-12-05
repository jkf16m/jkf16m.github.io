/**
 * Hero.tsx — Hero section for the home page
 *
 * Renders name, headline, location, summary, CTAs, status line, and stat strip.
 * All copy and data derived from content.profile and content counts.
 * Dependencies: preact, ~/content, ~/shared (Section, Reveal), ./home.css
 */

import { h } from "preact";
import { Section, Reveal } from "~/shared";
import { content } from "~/content";
import "./home.css";

interface HeroProps {
  className?: string;
}

export function Hero({ className = "" }: HeroProps) {
  const { profile } = content;

  // Derive stat counts from content
  const roleCount = content.roles.length;
  const projectCount = content.projects.length;
  const stationScale = 500; // from Hunika role: "500+ stations" (OXXO GAS Go Vale platform)

  // Derive status line from profile (availability/current-role signal)
  // Uses the most recent role's title/company as the current signal
  const currentRole = content.roles[0];
  const statusText = currentRole
    ? `${currentRole.title} at ${currentRole.company}`
    : "Open to opportunities";

  return (
    <Section
      id="hero"
      className={`hero ${className}`.trim()}
      aria-labelledby="hero-title"
    >
      <Reveal>
        <div class="hero-main">
          <h1 id="hero-title" class="hero-name">
            {profile.name.split(" ").slice(0, -1).join(" ")}{" "}
            <span class="accent">{profile.name.split(" ").pop()}</span>
          </h1>
          <p class="hero-headline">{profile.headline}</p>
          <div class="hero-meta">
            <span>{profile.location}</span>
            <span class="divider" aria-hidden="true" />
            <span>{roleCount} roles</span>
          </div>
          <p class="hero-summary">{profile.summary}</p>
          <div class="hero-ctas">
            <a href="/projects/mcp-workflows/" class="hero-cta primary">
              View case study
            </a>
            <a href="/projects" class="hero-cta secondary">
              All projects
            </a>
            <a
              href={profile.links.find((l) => l.kind === "github")?.href ?? "#"}
              class="hero-cta secondary"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <a
              href={profile.links.find((l) => l.kind === "email")?.href ?? "#"}
              class="hero-cta secondary"
            >
              Email
            </a>
          </div>
          <p class="hero-status" aria-live="polite">{statusText}</p>
        </div>
      </Reveal>
      <Reveal>
        <aside class="hero-stats" aria-label="Quick stats">
          <div class="stat">
            <span class="stat-value" aria-label={`${roleCount} professional roles`}>{roleCount}</span>
            <span class="stat-label">Roles</span>
          </div>
          <div class="stat">
            <span class="stat-value" aria-label={`${stationScale}+ stations served`}>{stationScale}+</span>
            <span class="stat-label">Stations served</span>
          </div>
          <div class="stat">
            <span class="stat-value" aria-label={`${projectCount} public projects shipped`}>{projectCount}</span>
            <span class="stat-label">Projects shipped</span>
          </div>
        </aside>
      </Reveal>
    </Section>
  );
}