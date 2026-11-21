/**
 * i18n.ts — Internationalization
 *
 * Simple translation system with English and Spanish.
 * Stores language preference in localStorage.
 */

import { createContext } from "preact";
import { useContext } from "preact/hooks";

export type Locale = "en" | "es";

const STORAGE_KEY = "preferred_locale";

export type TranslationKey =
  | "hero.title"
  | "hero.subtitle"
  | "hero.showBudget"
  | "hero.hideBudget"
  | "hero.backHome"
  | "budget.title"
  | "budget.loading"
  | "budget.error"
  | "budget.usageSummary"
  | "budget.dailyUsage"
  | "budget.weeklyUsage"
  | "budget.monthlyUsage"
  | "budget.dailyLimit"
  | "budget.remainingToday"
  | "budget.activity"
  | "budget.date"
  | "budget.model"
  | "budget.provider"
  | "budget.requests"
  | "budget.usage"
  | "budget.promptTokens"
  | "budget.completionTokens"
  | "budget.metric"
  | "budget.value"
  | "hero.by"
  | "hero.author"
  | "philosophy.title"
  | "philosophy.industryTitle"
  | "philosophy.industryBody"
  | "philosophy.productionTitle"
  | "philosophy.productionBody"
  | "philosophy.approachTitle"
  | "philosophy.approachBody"
  | "workflow.title"
  | "workflow.agentsTitle"
  | "workflow.agentsBody"
  | "workflow.qualityTitle"
  | "workflow.qualityBody"
  | "workflow.reviewTitle"
  | "workflow.reviewBody"
  | "smallprojects.title"
  | "smallprojects.subtitle"
  | "smallprojects.empty"
  | "smallprojects.portfolio.title"
  | "smallprojects.portfolio.description"
  | "smallprojects.worker.title"
  | "smallprojects.worker.description"
  | "smallprojects.jev8ball.title"
  | "smallprojects.jev8ball.description"
  | "smallprojects.8ball.title"
  | "smallprojects.8ball.prompt"
  | "smallprojects.8ball.answer.0"
  | "smallprojects.8ball.answer.1"
  | "smallprojects.8ball.answer.2"
  | "smallprojects.8ball.answer.3"
  | "smallprojects.8ball.answer.4"
  | "smallprojects.8ball.answer.5"
  | "projects.title"
  | "projects.subtitle"
  | "projects.problem"
  | "projects.approach"
  | "projects.result"
  | "projects.viewSource"
  | "projects.status.live"
  | "projects.status.in-progress"
  | "projects.status.planned"
  | "projects.budget-worker.title"
  | "projects.budget-worker.problem"
  | "projects.budget-worker.approach"
  | "projects.budget-worker.result"
  | "projects.odoo-modules.title"
  | "projects.odoo-modules.problem"
  | "projects.odoo-modules.approach"
  | "projects.odoo-modules.result"
  | "projects.payment-sandbox.title"
  | "projects.payment-sandbox.problem"
  | "projects.payment-sandbox.approach"
  | "projects.payment-sandbox.result";

interface I18nContextValue {
  locale: Locale;
  t: (key: TranslationKey) => string;
  setLocale: (locale: Locale) => void;
}

export const I18nContext = createContext<I18nContextValue>({
  locale: "en",
  t: (key) => key,
  setLocale: () => {},
});

export function useI18n() {
  return useContext(I18nContext);
}

export function getInitialLocale(): Locale {
  try {
    return (localStorage.getItem(STORAGE_KEY) as Locale) || "en";
  } catch {
    return "en";
  }
}

export function storeLocale(locale: Locale): void {
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {}
}
