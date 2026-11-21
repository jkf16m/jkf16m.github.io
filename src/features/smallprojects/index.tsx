/**
 * smallprojects/index.tsx — Small projects showcase
 *
 * This file serves the `/smallprojects` page. It renders a grid menu of small
 * projects, where each cell links out to a project and shows a title, a short
 * description, and a tag.
 *
 * This file uses the shared link and title components, and it reads all of its
 * copy through the translation layer in `~/lib/i18n`.
 */

import { useI18n, type TranslationKey } from "~/lib/i18n";
import { Link } from "~/shared/Link";
import { Title } from "~/shared/Title";

/**
 * One entry in the grid menu. Title and description are translation keys rather
 * than literals, so the grid renders in the active locale. `tag` stays a literal
 * because it names a technology, which is not translated.
 */
export type ProjectItem = {
  id: string;
  href: string;
  titleKey: TranslationKey;
  descriptionKey: TranslationKey;
  tag: string;
};

/**
 * The showcase list. Add a new project by appending an entry here and adding the
 * matching title and description keys to `i18n-en.ts` and `i18n-es.ts`.
 */
export const SMALL_PROJECTS: ProjectItem[] = [
  {
    id: "portfolio",
    href: "/",
    titleKey: "smallprojects.portfolio.title",
    descriptionKey: "smallprojects.portfolio.description",
    tag: "Preact",
  },
  {
    id: "budget-worker",
    href: "https://github.com/jkf16m",
    titleKey: "smallprojects.worker.title",
    descriptionKey: "smallprojects.worker.description",
    tag: "Cloudflare Workers",
  },
  {
    id: "jev-8ball",
    href: "/smallprojects/8ball",
    titleKey: "smallprojects.jev8ball.title",
    descriptionKey: "smallprojects.jev8ball.description",
    tag: "Three.js",
  }
];

type GridMenuProps = {
  items: ProjectItem[];
  class?: string;
};

/**
 * Responsive grid of project cells. Renders one column on narrow screens and up
 * to three on wide screens. An empty list renders a single placeholder line so
 * the section never collapses to nothing.
 */
export function GridMenu({ items, class: className }: GridMenuProps) {
  const { t } = useI18n();

  if (items.length === 0) {
    return (
      <p class="text-sm text-[var(--color-muted)]">{t("smallprojects.empty")}</p>
    );
  }

  return (
    <ul class={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${className || ""}`}>
      {items.map((item) => (
        <li key={item.id}>
          <Link
            href={item.href}
            class="group flex h-full flex-col gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-colors hover:border-[var(--color-accent)]"
          >
            <span class="w-fit rounded px-2 py-0.5 text-xs font-medium text-[var(--color-accent)] ring-1 ring-[var(--color-accent)]">
              {item.tag}
            </span>
            <Title as="h3" class="text-lg font-medium">
              {t(item.titleKey)}
            </Title>
            <p class="text-sm leading-relaxed text-[var(--color-muted)]">
              {t(item.descriptionKey)}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function SmallProjects() {
  const { t } = useI18n();

  return (
    <section class="mx-auto min-h-screen w-full max-w-5xl px-8 py-20">
      <header class="mb-10">
        <Title class="text-3xl font-bold md:text-4xl">{t("smallprojects.title")}</Title>
        <p class="mt-3 text-[var(--color-muted)]">{t("smallprojects.subtitle")}</p>
      </header>

      <GridMenu items={SMALL_PROJECTS} />

      <p class="mt-8 text-sm text-[var(--color-muted)]">
        <Link href="/projects">{t("projects.title")} →</Link>
      </p>

      <p class="mt-12 text-sm opacity-50">
        <Link href="/">{t("hero.backHome")}</Link>
      </p>
    </section>
  );
}
