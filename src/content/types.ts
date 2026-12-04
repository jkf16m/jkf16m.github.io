// src/content/types.ts
// Content type definitions for the portfolio site.
// Responsibilities: Define the shape of all publishable site content (profile, skills, projects, roles).
// Dependencies: None (leaf types).

export interface LinkItem {
  /** Human-readable label for the link. */
  label: string;
  /** Target URL. */
  href: string;
  /** Semantic kind for styling and icons. */
  kind: "github" | "linkedin" | "email" | "site" | "other";
}

export interface SkillGroup {
  /** Category title (e.g., "Languages", "Frontend"). */
  title: string;
  /** Ordered list of skill tokens. */
  items: string[];
}

export interface Project {
  /** Stable kebab-case identifier for routing and keys. */
  id: string;
  /** Display name. */
  name: string;
  /** One-line tagline shown in cards. */
  tagline: string;
  /** Longer description for detail views. */
  summary: string;
  /** Technology stack tokens. */
  stack: string[];
  /** 2–4 highlight bullets with outcomes. */
  highlights: string[];
  /** External links (repo, demo, article). */
  links: LinkItem[];
  /** Calendar year when the project was active/shipped; omitted if unknown. */
  year?: string;
  /** Whether to feature on the home page (top 3). */
  featured?: boolean;
}

export interface Role {
  /** Company/organization name. */
  company: string;
  /** Job title. */
  title: string;
  /** Rendered period, e.g., "Jul 2023 — Jun 2026" or "2023 — Present". */
  period: string;
  /** City-level location; omitted if not publishable. */
  location?: string;
  /** One-sentence role summary. */
  summary: string;
  /** 2–4 achievement bullets with preserved metrics. */
  achievements: string[];
}

export interface Profile {
  /** Full name. */
  name: string;
  /** Professional headline. */
  headline: string;
  /** City-level location string. */
  location: string;
  /** 2–3 sentence professional summary. */
  summary: string;
  /** 3–4 first-person-free declarative goal statements. */
  goals: string[];
  /** Public contact/social links. */
  links: LinkItem[];
}

export interface WorkSystem {
  /** Stable kebab-case identifier. */
  id: string;
  /** Generic display name (no client/product names). */
  name: string;
  /** One line: sector + scale context. */
  context: string;
  /** The business/technical problem being solved. */
  problem: string;
  /** Architectural and procedural approach taken. */
  approach: string;
  /** Technology stack tokens. */
  stack: string[];
  /** 2–4 outcome bullets; no invented metrics. */
  outcomes: string[];
  /** Always "private" — codebases are not public. */
  visibility: "private";
}

export interface SiteContent {
  profile: Profile;
  skills: SkillGroup[];
  projects: Project[];
  roles: Role[];
}