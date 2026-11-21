/**
 * experience/index.tsx — Recruiter-facing shipped projects page
 *
 * Renders the experience accumulated by the employment system: portfolio
 * projects shipped in response to real job applications. Content is
 * GENERATED into content.json by cv/sync-site.mjs from the private
 * cv-data repo — the more applications worked, the more ships here (S4/S6
 * of odd/tasks/employment-system.md).
 *
 * Imports only ~/lib (i18n) and ~/shared (Link, Title); copy through i18n
 * keys, dark-theme CSS variables only.
 */

import { useI18n } from "~/lib/i18n";
import { Link } from "~/shared/Link";
import { Title } from "~/shared/Title";
import content from "./content.json";

type ShippedProject = {
  name: string;
  url: string;
  stack: string[];
  evidence: string;
};

const projects = content.projects as ShippedProject[];

function ProjectCard({ project }: { project: ShippedProject }) {
  return (
    <article class="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
      <header class="mb-3 flex flex-wrap items-baseline justify-between gap-3">
        <Title class="text-xl font-semibold">{project.name}</Title>
        <div class="flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <span
              key={tech}
              class="rounded-full border border-[var(--color-border)] px-2.5 py-0.5 text-xs text-[var(--color-muted)]"
            >
              {tech}
            </span>
          ))}
        </div>
      </header>
      <p class="text-sm text-[var(--color-secondary)]">{project.evidence}</p>
      {project.url && (
        <footer class="mt-4 text-sm">
          <Link href={project.url}>{project.url}</Link>
        </footer>
      )}
    </article>
  );
}

export function Experience() {
  const { t } = useI18n();

  return (
    <section class="mx-auto min-h-screen w-full max-w-5xl px-8 py-20">
      <header class="mb-10">
        <Title class="text-3xl font-bold md:text-4xl">{t("experience.title")}</Title>
        <p class="mt-3 text-[var(--color-muted)]">{t("experience.subtitle")}</p>
      </header>

      {projects.length === 0 ? (
        <p class="text-sm text-[var(--color-muted)]">{t("experience.empty")}</p>
      ) : (
        <div class="space-y-6">
          {projects.map((project) => (
            <ProjectCard key={project.name} project={project} />
          ))}
        </div>
      )}

      <p class="mt-12 text-sm opacity-50">
        <Link href="/">{t("hero.backHome")}</Link>
      </p>
    </section>
  );
}
