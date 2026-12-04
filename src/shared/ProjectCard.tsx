/**
 * ProjectCard.tsx — Project display card component
 *
 * Renders a single project card with name, tagline, summary, year, stack tags,
 * highlight bullets, and external links. The card itself is not a link; the
 * project name links to the internal route /projects/${project.id} so the
 * prerender crawler discovers it. A "Case study →" affordance points to the
 * same internal route. External links stay in the card footer. Featured
 * projects receive a subtle accent left border marker.
 * Dependencies: preact, ~/shared/Card, ~/shared/Tag, ~/content/types
 */

import type { JSX } from "preact";
import { Card } from "./Card";
import { Tag } from "./Tag";
import type { Project, LinkItem } from "~/content/types";

interface ProjectCardProps {
  project: Project;
  /** Heading level for the project name. Pages that own the h1 above a flat grid pass "h2". */
  nameAs?: "h2" | "h3";
}

function isAbsoluteUrl(href: string): boolean {
  try {
    new URL(href);
    return true;
  } catch {
    return false;
  }
}

function renderLink(link: LinkItem): JSX.Element {
  const absolute = isAbsoluteUrl(link.href);
  return (
    <a
      href={link.href}
      target={absolute ? "_blank" : undefined}
      rel={absolute ? "noreferrer noopener" : undefined}
      class="project-link"
      aria-label={link.label}
    >
      {link.label}
    </a>
  );
}

export function ProjectCard({ project, nameAs = "h3" }: ProjectCardProps): JSX.Element {
  const Heading = nameAs;
  const detailRoute = `/projects/${project.id}`;

  return (
    <Card
      className={`project-card ${project.featured ? "project-card--featured" : ""}`}
    >
      <header class="project-card__header">
        <Heading class="project-card__name">
          <a href={detailRoute} class="project-card__name-link">
            {project.name}
          </a>
        </Heading>
        {project.year && (
          <time class="project-card__year" dateTime={project.year}>
            {project.year}
          </time>
        )}
      </header>

      <p class="project-card__tagline">{project.tagline}</p>
      <p class="project-card__summary">{project.summary}</p>

      {project.stack.length > 0 && (
        <div class="project-card__stack" role="list" aria-label="Technology stack">
          {project.stack.map((tech, idx) => (
            <Tag key={tech} className="project-card__tag">
              {tech}
            </Tag>
          ))}
        </div>
      )}

      {project.highlights.length > 0 && (
        <ul class="project-card__highlights" aria-label="Highlights">
          {project.highlights.map((highlight, idx) => (
            <li key={idx} class="project-card__highlight">
              {highlight}
            </li>
          ))}
        </ul>
      )}

      {project.links.length > 0 && (
        <footer class="project-card__links" aria-label="Project links">
          {project.links.map((link, idx) => (
            <span key={idx} class="project-card__link-item">
              {renderLink(link)}
            </span>
          ))}
        </footer>
      )}

      <footer class="project-card__case-study" aria-label="Case study link">
        <a href={detailRoute} class="project-card__case-study-link" aria-label={`Read ${project.name} case study`}>
          Case study →
        </a>
      </footer>
    </Card>
  );
}