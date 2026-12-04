/**
 * detail.tsx — Project detail page component
 *
 * Renders a single project's full case study at /projects/:id.
 * Looks up the project by id from content.projects. Unknown id renders a
 * "project not found" block with a link back to /projects (no throw, no redirect).
 * Layout: back link, h1 project name, tagline lede, stack Tags, summary,
 * highlights section (h2 + list), link list as anchors (external with target/rel),
 * and next-project cyclic navigation.
 * Uses Section, Tag, Reveal primitives and ~/content/site-meta.json for Seo.
 * Dependencies: preact, preact-iso (useRoute), ~/shared/Section, ~/shared/Tag,
 * ~/shared/Reveal, ~/shared/Seo, ~/content, ~/content/site-meta.json, ./projects.css
 */

import type { JSX } from "preact";
import { useRoute } from "preact-iso/router";
import { Section } from "~/shared/Section";
import { Tag } from "~/shared/Tag";
import { Reveal } from "~/shared/Reveal";
import { Seo } from "~/shared/Seo";
import { content } from "~/content";
import siteMetaRaw from "~/content/site-meta.json";
import "./projects.css";

interface SiteMetaEntry {
  title: string;
  description: string;
}

const siteMeta: Record<string, SiteMetaEntry> = siteMetaRaw as Record<string, SiteMetaEntry>;

function isAbsoluteUrl(href: string): boolean {
  try {
    new URL(href);
    return true;
  } catch {
    return false;
  }
}

function renderLink(link: { label: string; href: string; kind: string }): JSX.Element {
  const absolute = isAbsoluteUrl(link.href);
  return (
    <a
      href={link.href}
      target={absolute ? "_blank" : undefined}
      rel={absolute ? "noreferrer noopener" : undefined}
      class="project-detail__link"
      aria-label={link.label}
    >
      {link.label}
    </a>
  );
}

export function ProjectDetailPage(): JSX.Element {
  const { params } = useRoute();
  const id = params?.id;
  const project = content.projects.find((p) => p.id === id);

  // SEO: use site-meta.json entry for this route, or fall back to project data
  const routeKey = `/projects/${id}`;
  const meta = siteMeta[routeKey] || {
    title: project ? `${project.name} — José Daniel Flores Morales` : "Project not found — José Daniel Flores Morales",
    description: project ? project.tagline : "The requested project does not exist.",
  };

  if (!project) {
    return (
      <>
        <Seo title={meta.title} description={meta.description} />
        <Section
          id="project-not-found"
          title="Project not found"
          titleAs="h1"
          lede={meta.description}
        >
          <Reveal once>
            <nav class="project-detail__back" aria-label="Navigation">
              <a href="/projects">← Back to all projects</a>
            </nav>
          </Reveal>
        </Section>
      </>
    );
  }

  // Find next project (cyclic)
  const currentIndex = content.projects.findIndex((p) => p.id === project.id);
  const nextIndex = (currentIndex + 1) % content.projects.length;
  const nextProject = content.projects[nextIndex];

  return (
    <>
      <Seo title={meta.title} description={meta.description} ogUrl={`https://jkf16m.github.io${routeKey}`} ogType="article" />
      <Section
        id="project-detail"
        title={project.name}
        titleAs="h1"
        lede={project.tagline}
      >
        <Reveal once>
          <nav class="project-detail__back" aria-label="Navigation">
            <a href="/projects">← Back to all projects</a>
          </nav>
        </Reveal>

        {project.stack.length > 0 && (
          <Reveal once>
            <div class="project-detail__stack" role="list" aria-label="Technology stack">
              {project.stack.map((tech) => (
                <Tag key={tech} className="project-detail__tag">
                  {tech}
                </Tag>
              ))}
            </div>
          </Reveal>
        )}

        <Reveal once>
          <div class="project-detail__summary">
            <p>{project.summary}</p>
          </div>
        </Reveal>

        {project.highlights.length > 0 && (
          <Reveal once>
            <section class="project-detail__highlights" aria-labelledby="highlights-heading">
              <h2 id="highlights-heading">What it does</h2>
              <ul class="project-detail__highlights-list">
                {project.highlights.map((highlight, idx) => (
                  <li key={idx} class="project-detail__highlight">
                    {highlight}
                  </li>
                ))}
              </ul>
            </section>
          </Reveal>
        )}

        {project.links.length > 0 && (
          <Reveal once>
            <div class="project-detail__links" aria-label="Project links">
              {project.links.map((link, idx) => (
                <span key={idx} class="project-detail__link-item">
                  {renderLink(link)}
                </span>
              ))}
            </div>
          </Reveal>
        )}

        <Reveal once>
          <nav class="project-detail__nav" aria-label="Project navigation">
            <a href={`/projects/${nextProject.id}`} class="project-detail__nav-next">
              <span class="project-detail__nav-label">Next project</span>
              <span class="project-detail__nav-name">{nextProject.name}</span>
              <span class="project-detail__nav-arrow" aria-hidden="true">→</span>
            </a>
          </nav>
        </Reveal>
      </Section>
    </>
  );
}