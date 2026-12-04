// src/content/work.ts
// Professional work systems — anonymized case studies from private client/employer projects.
// Responsibilities: Export `workSystems` array describing non-public systems without leaking
// any confidential identifiers. Each entry follows the WorkSystem shape (id, name, context,
// problem, approach, stack, outcomes, visibility).
// Dependencies: ~/content/types

import type { WorkSystem } from "~/content/types";

export const workSystems: WorkSystem[] = [
  {
    id: "qa-agent-claude-code",
    name: "QA Agent for Claude Code",
    context: "Developer tooling SaaS — plugin marketplace distribution",
    problem:
      "Development teams lacked a standardized, repeatable QA process. Test cases lived in spreadsheets with no traceability to automated tests, coverage was unknown, and pull requests could merge without any quality gate.",
    approach:
      "Built a Claude Code plugin that guides teams through an 8-step QA lifecycle: environment bootstrap, static mapping of modules and flows, test-case matrix authoring (with Excel migration), automated gap analysis cross-referencing matrix IDs to Playwright specs and JUnit results, test generation and execution by priority, GitHub Actions pipeline installation with ratcheting coverage gates, and client-ready Excel evidence export. State persists in a versioned manifest so any session resumes cleanly.",
    stack: ["TypeScript", "Python", "Playwright", "GitHub Actions", "Chroma", "Docker"],
    outcomes: [
      "Enforced ratcheting coverage gates — thresholds only increase, never decrease — preventing silent regression.",
      "Achieved full traceability: matrix ID → spec file → JUnit result → gap report → Excel evidence package.",
      "Eliminated credential leakage by generating ephemeral test configs (Mailpit for email capture) per run.",
      "Standardized QA across multiple client repositories via a shared marketplace plugin and branch pattern.",
    ],
    visibility: "private",
  },
  {
    id: "carta-porte-compliance-api",
    name: "Mexican CFDI Carta Porte Compliance API",
    context: "Logistics / customs tech — national freight documentation platform",
    problem:
      "An external customs-broker portal processes CSV layouts for the Mexican Carta Porte complement and needed a reliable, authenticated endpoint to tell the internal system whether each document succeeded or failed. The previous exchange was manual, over file drops, with no acknowledgment.",
    approach:
      "Designed an ASP.NET Core REST webhook receiver with Basic Auth, payload validation, and Entity Framework Core persistence to SQL Server. The endpoint accepts structured JSON (document type, unique identifier, status, error log), validates against the database, updates the processing record, and returns a confirmed response. Swagger/OpenAPI documentation enables consumer integration. Deployed behind IIS with HTTPS termination at the reverse proxy.",
    stack: ["C#", "ASP.NET Core", "Entity Framework Core", "SQL Server", "Swagger/OpenAPI"],
    outcomes: [
      "Replaced manual polling and email notifications with a guaranteed-delivery webhook pattern.",
      "Structured payload schema with validation prevents malformed updates from reaching the downstream system.",
      "Audit trail via file logging and database persistence supports compliance traceability.",
    ],
    visibility: "private",
  },
  {
    id: "customs-validation-file-stager",
    name: "Customs Validation File Staging CLI",
    context: "Customs brokerage operations — high-volume document assembly",
    problem:
      "Customs brokers needed to assemble complete expedientes (case files) with all validation file types (manifest, acceptance, error, error detail) for each pedimento. Operators manually searched network shares organized by Julian-date folders — slow, error-prone, and frequently incomplete.",
    approach:
      "Built a C# console utility that, given a pedimento, queries two SQL databases to identify missing validation files, resolves the correct network-share path from the day-folder convention and the customs-office mapping stored in the database, then copies files via SMB impersonation into a local staging tree. Credentials are supplied at runtime via CLI or JSON config and never committed.",
    stack: ["C#", ".NET", "ADO.NET", "SMB/Network Impersonation", "CommandLineParser"],
    outcomes: [
      "Reduced expediente assembly from manual hunting to a single deterministic CLI invocation.",
      "Day-folder convention plus a database-driven customs-office mapping eliminate hardcoded path drift.",
      "Runtime credential injection via CLI/config keeps secrets out of source control.",
      "Idempotent copy-with-existence-check prevents duplicate or corrupt staging.",
    ],
    visibility: "private",
  },
  {
    id: "erp-prototype-fullstack",
    name: "Full-Stack ERP Prototype",
    context: "Internal platform initiative — modular enterprise resource planning",
    problem:
      "A greenfield effort to build a modular ERP foundation started with user identity and access control as the first domain. The team needed a clean-architecture backend serving a modern SPA frontend, with a deployment model that serves both API and client from a single host.",
    approach:
      "Implemented an ASP.NET Core backend (minimal API, controllers with views, SPA fallback to index.html) serving a Svelte 4 + Vite + TypeScript frontend. Domain layer uses value objects (Email, Password) and feature-oriented organization (Users first). The backend builds the Svelte output into wwwroot and uses MapFallbackToFile for client-side routing with server fallback. Styling uses Pico CSS with Bootstrap compatibility layer.",
    stack: ["C#", "ASP.NET Core", "Svelte 4", "TypeScript", "Vite", "Pico CSS"],
    outcomes: [
      "Established a hybrid SPA + SSR-ready deployment pattern in a single ASP.NET Core host.",
      "Clean-architecture domain foundation (value objects, feature slices) ready for additional ERP modules.",
      "Modern frontend toolchain (Vite, Svelte 4, TypeScript) with lightweight CSS framework.",
    ],
    visibility: "private",
  },
];