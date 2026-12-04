/**
 * projects/index.tsx — Projects page component
 *
 * Flat responsive grid of every public project, newest data first, using the
 * Section, Reveal and ProjectCard primitives. Owns the /projects route heading
 * (h1) and its per-route SEO copy from ~/content/site-meta.json.
 * Dependencies: preact, ~/shared/Section, ~/shared/Reveal, ~/shared/Seo,
 * ~/shared/ProjectCard, ~/content, ~/content/site-meta.json, ./projects.css
 */

import type { JSX } from "preact";
import { Section } from "~/shared/Section";
import { Reveal } from "~/shared/Reveal";
import { Seo } from "~/shared/Seo";
import { ProjectCard } from "~/shared/ProjectCard";
import { content } from "~/content";
import siteMeta from "~/content/site-meta.json";
import "./projects.css";

export function ProjectsPage(): JSX.Element {
  const meta = siteMeta["/projects"];

  return (
    <>
      <Seo title={meta.title} description={meta.description} />
      <Section
        id="projects"
        eyebrow="Portfolio"
        title="Projects"
        titleAs="h1"
        lede="Public projects across AI tooling, backend systems, and game mods. Highlights only — no filler, no unpublished work."
      >
        <Reveal once>
          <nav class="projects-back-link" aria-label="Navigation">
            <a href="/">← Back to home</a>
          </nav>
        </Reveal>

        <div class="projects-grid" role="list" aria-label="Projects">
          {content.projects.map((project) => (
            <article key={project.id} class="projects-grid__item" role="listitem">
              <ProjectCard project={project} nameAs="h2" />
            </article>
          ))}
        </div>

        <Reveal once>
          <footer class="projects-footer">
            <p>
              More experiments live on <a href={content.profile.links[0]?.href ?? "https://github.com/jkf16m"} rel="noreferrer noopener">GitHub</a>.
            </p>
          </footer>
        </Reveal>
      </Section>
    </>
  );
}
