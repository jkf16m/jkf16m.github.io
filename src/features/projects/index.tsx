/**
 * projects/index.tsx — Project case studies page
 *
 * This file serves the `/projects` page. It renders each case study in a
 * problem → approach → result narrative so the portfolio shows how a project
 * was built, not just that it exists. It is the deeper counterpart to the grid
 * in `src/features/smallprojects/`.
 *
 * This file uses the shared link and title components, and it reads all of its
 * copy through the translation layer in `~/lib/i18n`.
 */

import { useI18n, type TranslationKey } from "~/lib/i18n";
import { Link } from "~/shared/Link";
import { Title } from "~/shared/Title";

/** Lifecycle of a case study, mapped to i18n label keys below. */
export type CaseStudyStatus = "live" | "in-progress" | "planned";

/**
 * One case study. All narrative fields are translation keys so the page
 * renders in the active locale. `tag` stays a literal because it names a
 * technology, which is not translated.
 */
export type CaseStudy = {
  id: string;
  href: string;
  tag: string;
  status: CaseStudyStatus;
  titleKey: TranslationKey;
  problemKey: TranslationKey;
  approachKey: TranslationKey;
  resultKey: TranslationKey;
};

const STATUS_LABEL_KEYS: Record<CaseStudyStatus, TranslationKey> = {
  live: "projects.status.live",
  "in-progress": "projects.status.in-progress",
  planned: "projects.status.planned",
};

/**
 * The case-study list. Add a new case study by appending an entry here and
 * adding the matching keys to `i18n-en.ts` and `i18n-es.ts`.
 */
export const CASE_STUDIES: CaseStudy[] = [
  {
    id: "budget-worker",
    href: "https://github.com/jkf16m",
    tag: "Cloudflare Workers",
    status: "live",
    titleKey: "projects.budget-worker.title",
    problemKey: "projects.budget-worker.problem",
    approachKey: "projects.budget-worker.approach",
    resultKey: "projects.budget-worker.result",
  },
  {
    id: "odoo-modules",
    href: "https://github.com/jkf16m",
    tag: "Odoo",
    status: "planned",
    titleKey: "projects.odoo-modules.title",
    problemKey: "projects.odoo-modules.problem",
    approachKey: "projects.odoo-modules.approach",
    resultKey: "projects.odoo-modules.result",
  },
  {
    id: "payment-sandbox",
    href: "https://github.com/jkf16m",
    tag: "Spring Boot",
    status: "planned",
    titleKey: "projects.payment-sandbox.title",
    problemKey: "projects.payment-sandbox.problem",
    approachKey: "projects.payment-sandbox.approach",
    resultKey: "projects.payment-sandbox.result",
  },
];

function StatusBadge({ status }: { status: CaseStudyStatus }) {
  const { t } = useI18n();

  return (
    <span class="rounded-full border border-[var(--color-border)] px-2.5 py-0.5 text-xs text-[var(--color-muted)]">
      {t(STATUS_LABEL_KEYS[status])}
    </span>
  );
}

function CaseStudyCard({ study }: { study: CaseStudy }) {
  const { t } = useI18n();

  return (
    <article class="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
      <header class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Title class="text-xl font-semibold">{t(study.titleKey)}</Title>
        <div class="flex items-center gap-2">
          <span class="text-xs text-[var(--color-muted)]">{study.tag}</span>
          <StatusBadge status={study.status} />
        </div>
      </header>
      <dl class="space-y-3 text-sm">
        <div>
          <dt class="font-medium text-[var(--color-accent)]">
            {t("projects.problem")}
          </dt>
          <dd class="mt-1 text-[var(--color-secondary)]">{t(study.problemKey)}</dd>
        </div>
        <div>
          <dt class="font-medium text-[var(--color-accent)]">
            {t("projects.approach")}
          </dt>
          <dd class="mt-1 text-[var(--color-secondary)]">{t(study.approachKey)}</dd>
        </div>
        <div>
          <dt class="font-medium text-[var(--color-accent)]">
            {t("projects.result")}
          </dt>
          <dd class="mt-1 text-[var(--color-secondary)]">{t(study.resultKey)}</dd>
        </div>
      </dl>
      <footer class="mt-4 text-sm">
        <Link href={study.href}>{t("projects.viewSource")}</Link>
      </footer>
    </article>
  );
}

export function Projects() {
  const { t } = useI18n();

  return (
    <section class="mx-auto min-h-screen w-full max-w-5xl px-8 py-20">
      <header class="mb-10">
        <Title class="text-3xl font-bold md:text-4xl">{t("projects.title")}</Title>
        <p class="mt-3 text-[var(--color-muted)]">{t("projects.subtitle")}</p>
      </header>

      <div class="space-y-6">
        {CASE_STUDIES.map((study) => (
          <CaseStudyCard key={study.id} study={study} />
        ))}
      </div>

      <p class="mt-12 text-sm opacity-50">
        <Link href="/">{t("hero.backHome")}</Link>
      </p>
    </section>
  );
}
