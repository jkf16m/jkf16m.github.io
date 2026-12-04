// src/content/index.ts
// Site content extracted from the canonical CV (base.json) with the S4 publish filter applied.
// Responsibilities: Export a single `content: SiteContent` constant with all publishable data.
// Dependencies: ~/content/types

import type { SiteContent } from "~/content/types";

export const content: SiteContent = {
  profile: {
    name: "José Daniel Flores Morales",
    headline: "Fullstack engineer — React · .NET · Azure · AI tooling",
    location: "Apodaca, NL, México",
    summary:
      "Software developer with 5+ years building production systems across React Native, ASP.NET Core, and Azure — from Oracle SCM data platforms to OXXO GAS's national voucher platform. Guided small development teams as temporary lead. Bilingual (EN/ES) with a track record of measurable business impact.",
    goals: [
      "Lead technical architecture for scalable, maintainable systems.",
      "Design and deliver AI-assisted developer tooling that accelerates delivery.",
      "Own end-to-end delivery from stakeholder requirements to production.",
      "Mentor engineers and raise team standards through code review and pairing.",
    ],
    links: [
      { label: "GitHub", href: "https://github.com/jkf16m", kind: "github" },
      {
        label: "LinkedIn",
        href: "https://www.linkedin.com/in/jos%C3%A9-daniel-flores-morales-25305a18a",
        kind: "linkedin",
      },
      { label: "Email", href: "mailto:jdfm24@proton.me", kind: "email" },
    ],
  },

  skills: [
    {
      title: "Languages",
      items: ["JavaScript", "TypeScript", "C#", "Java", "Python", "SQL", "PL/SQL", "AL", "Rust"],
    },
    {
      title: "Frontend",
      items: ["React", "React Native", "Next.js", "Angular", "Vue.js", "Zustand", "Redux"],
    },
    {
      title: "Backend",
      items: [
        "ASP.NET Core",
        "Entity Framework Core (EF Core)",
        "Node.js",
        "Express.js",
        "REST APIs",
        "GraphQL",
        "FastAPI",
        "Odoo",
        "Spring Boot",
        "Java Persistence API (JPA)",
      ],
    },
    {
      title: "AI / Tooling",
      items: [
        "OpenAI API",
        "Model Context Protocol (MCP)",
        "LangChain",
        "LlamaIndex",
        "Retrieval-Augmented Generation (RAG)",
        "embeddings",
        "vector databases",
        "agent orchestration",
        "spec-driven automation",
        "Claude Code CLI",
        "GitHub Copilot CLI",
        "pi coding agent",
      ],
    },
    {
      title: "Cloud / DevOps",
      items: [
        "Microsoft Azure",
        "Docker",
        "Kubernetes",
        "Terraform",
        "Git",
        "Continuous Integration / Continuous Delivery (CI/CD)",
        "Power Automate",
      ],
    },
    {
      title: "Databases",
      items: ["SQL Server", "MongoDB", "Oracle DB", "Chroma"],
    },
    {
      title: "Testing",
      items: ["Jest", "Vitest", "Unit testing", "Test-Driven Development (TDD)", "JUnit", "Mockito"],
    },
    {
      title: "Leadership",
      items: ["Technical architecture", "Code reviews", "Mentoring", "Stakeholder communication"],
    },
  ],

  roles: [
    {
      company: "Hunika, Grupo TI",
      title: "Semi Senior Fullstack Developer, Temporary Lead",
      period: "Jul 2023 — Jun 2026",
      location: "Apodaca, NL, México",
      summary:
        "Led development of Go Vale, OXXO GAS's national digital voucher platform across 500+ stations; introduced structured code reviews, CI/CD, and a graph-style RAG system for project knowledge.",
      achievements: [
        "Developed key modules for Go Vale (invoicing, user management, voucher issuance/redemption) supporting 500+ stations nationwide.",
        "Coordinated a team of 3+ developers; introduced structured PR guidelines and mentored juniors on .NET patterns and SQL.",
        "Cut feature delivery time by 30% by scoping Azure migration around deployment friction; set up CI/CD pipelines replacing manual releases.",
        "Achieved 85% code coverage on Business Central extensions with a full unit test suite catching regressions before SaaS production.",
        "Built a graph-style RAG system with Chroma vector store for on-demand project context retrieval; optimized token-context utilization to cut cost and latency.",
      ],
    },
    {
      company: "Ingeniosys",
      title: "Fullstack Developer",
      period: "Feb 2023 — Jul 2023",
      location: "Apodaca, NL, México",
      summary:
        "Delivered 4 ASP.NET MVC projects in 4 months for 3 enterprise clients; optimized frontend load times by 35% and built internal Rust CLI tooling.",
      achievements: [
        "Delivered 4 ASP.NET + MVC projects in 4 months for 3 enterprise clients; optimized frontend load times by 35% via asset bundling, caching, and query optimization.",
        "Built ASP.NET MVC applications end-to-end — controllers, views, and Entity Framework data access — from requirement to deployed feature without handoffs.",
        "Gathered requirements directly with clients and translated them into module configurations, cutting rework from misunderstood specifications.",
        "Built internal Rust CLI tools for mass document signing and JSON text-matching, replacing slow manual processing.",
        "Developed Odoo extensions for supply chain reliability and human resources, including custom models, views, and workflows.",
      ],
    },
    {
      company: "Simpat Tech",
      title: "ASP.NET Developer",
      period: "May 2022 — Jan 2023",
      location: "Apodaca, NL, México",
      summary:
        "Developed and maintained ASP.NET Razor Pages websites and legacy applications; built internal tooling relied on by other developers daily.",
      achievements: [
        "Developed and maintained websites with ASP.NET Razor Pages, taking features from design to deployed pages.",
        "Maintained and evolved existing ASP.NET applications, refactoring legacy code while keeping production stable for active users.",
        "Diagnosed and solved bugs across production applications, working from user reports to root cause and verifying fixes with reporters.",
        "Built in-house projects and internal tooling that other developers relied on day to day.",
      ],
    },
    {
      company: "Ravisa México",
      title: "Developer & Technical Support",
      period: "May 2021 — May 2022",
      location: "Apodaca, NL, México",
      summary:
        "Built microservices with ASP.NET Core and EF Core, ReactJS frontends with reusable components, and Power Automate flows for client reporting automation.",
      achievements: [
        "Developed web services with ASP.NET Core and EF Core following a microservices architecture; built ReactJS frontends consuming in-house REST APIs.",
        "Designed EF Core data models and migrations, keeping schema changes controlled and repeatable across environments.",
        "Built reusable ReactJS components for tables, forms, and validations that accelerated later screen development.",
        "Created Power Automate flows for client information delivery and automation, replacing recurring manual reporting work.",
      ],
    },
    {
      company: "Virtualium",
      title: "Front-End ReactJS Developer",
      period: "Jul 2020 — Sep 2020",
      location: "Remote",
      summary:
        "Built ReactJS web applications consuming REST APIs; collaborated on API contract design to reduce integration friction; worked in an English-speaking team.",
      achievements: [
        "Built web applications with ReactJS, consuming REST APIs and helping define endpoint behavior through front-end/back-end collaboration.",
        "Proposed endpoint contracts — payload shapes, status codes, and error handling — reducing integration back-and-forth and rework.",
        "Worked in a small team with English as the main communication language.",
        "Participated in project-status discussions and contributed ideas on project direction.",
      ],
    },
    {
      company: "Halo Creative & Design",
      title: "Oracle SCM Engineer",
      period: "Jan 2020 — Aug 2020",
      location: "Apodaca, NL, México",
      summary:
        "Implemented and tested Oracle SCM work definitions; migrated 14,000+ SQL Server records with checksum reconciliation; automated data validation with Python.",
      achievements: [
        "Helped optimize and implement Oracle SCM as the new enterprise information system, creating and testing work definitions.",
        "Created and validated work definitions so production routing matched real plant processes before go-live, avoiding post-cutover rework.",
        "Migrated more than 14,000 records in a SQL Server database under restricted Oracle SCM permissions, reconciling counts and checksums for trustworthy data.",
        "Wrote Python scripts to consume the Oracle SCM API and automated repetitive data checks, cutting manual verification time and surfacing mismatches early.",
      ],
    },
  ],

  projects: [
    {
      id: "mcp-workflows",
      name: "MCP Workflows",
      tagline: "Dynamic workflow management for AI coding agents via Model Context Protocol",
      summary:
        "An MCP server that enables named, reusable workflows running shell commands, calling other MCP tools, and suspending/resuming sessions to hand control back to the agent. Every tool call is recorded as a node in a workflow graph for full traceability.",
      stack: ["TypeScript", "MCP SDK", "Vitest"],
      highlights: [
        "Authored an MCP server for dynamic workflow management: named, reusable workflows that run shell commands, call other MCP tools, and suspend/resume sessions.",
        "Every tool call recorded as a node in a workflow graph, giving full traceability of what an agent did and how it got there.",
        "Ships with a Vitest test suite (session store, graph store, interpolation, fuzzy matching) and runs as a stdio MCP server.",
      ],
      links: [
        { label: "Repository", href: "https://github.com/Hunika-Fabrica-Software/mcp-workflows", kind: "github" },
      ],
      featured: true,
    },
    {
      id: "spec-driven-code-generation",
      name: "Spec-Driven Code Generation Engine",
      tagline: "Single-source-of-truth backend generation from structured specifications",
      summary:
        "A system that generates backend code from structured specifications, keeping generated and hand-written code consistent through a single source of truth.",
      stack: ["Python"],
      highlights: [
        "Designed a single-source-of-truth system that generates backend code from structured specifications.",
        "Keeps generated and hand-written code consistent, eliminating drift between spec and implementation.",
      ],
      links: [],
      featured: true,
    },
    {
      id: "personal-coding-agent-cli",
      name: "Personal Coding Agent CLI",
      tagline: "From-scratch coding agent with LLM loop, tool execution, and context management",
      summary:
        "A coding agent CLI built from scratch: an agent loop over LLM APIs with tool execution — reading, editing, and running code — so the model can complete real tasks in a repository. Manages session context and tool-result truncation to keep long tasks within the model's context window.",
      stack: ["TypeScript", "Node.js", "LLM APIs"],
      highlights: [
        "Built a coding agent CLI from scratch: an agent loop over LLM APIs with tool execution — reading, editing, and running code.",
        "Managed session context and tool-result truncation to keep long tasks within the model's context window without losing track of prior work.",
      ],
      links: [],
      featured: true,
    },
    {
      id: "terraria-parry-mod",
      name: "Parry Mechanic (Terraria)",
      tagline: "Parry combat mod for Terraria, published on the Steam Workshop",
      summary:
        "A tModLoader mod that adds a parry keybind to Terraria: parry an enemy and the follow-up delay scales with how accurate the timing was. Built around a main mechanic plus optional feature modules behind gameplay and visual config flags, including an experimental Critical Zenith system that opens a short window for a weapon-damage-plus-health-percentage hit if you keep the Heightened Senses state alive.",
      stack: ["C#", "tModLoader", "Steam Workshop"],
      highlights: [
        "Shipped on the Steam Workshop as Parry Mechanic (tModLoader 1.4.4): 3,181 current subscribers, 8,584 unique visitors and 46 ratings.",
        "Designed the parry loop around timing accuracy — a cleaner parry leaves a shorter cooldown — so skill, not spam, controls the tempo.",
        "Built Critical Zenith as an experimental feature behind a gameplay config flag: a Heightened Senses state, a short execution window, and loss of focus on a hit, an early swing, or another parry.",
        "Kept every non-core feature behind a config flag (gameplay and visual configs, Mana Veil particles, Strained Reflexes debuff) so players can strip the mod down to the base mechanic.",
      ],
      links: [
        {
          label: "Steam Workshop",
          href: "https://steamcommunity.com/sharedfiles/filedetails/?id=3408303972",
          kind: "site",
        },
        {
          label: "Source (MIT)",
          href: "https://github.com/jkf16m/terraria-parry-mechanic-mod",
          kind: "github",
        },
      ],
      year: "2025",
      featured: false,
    },
    {
      id: "minecraft-depth-difficulty-mod",
      name: "Harder Abyss (Minecraft)",
      tagline: "Depth-based difficulty datapack for Minecraft Java 1.19",
      summary:
        "A vanilla-friendly Minecraft datapack, not a mod: the deeper you dig, the harder the world gets, layer by layer. Published on Planet Minecraft in June 2022 for Minecraft 1.19, it is built from datapack functions and predicates, keeps the surface calm for builder players, and depends on a shared Whitecat Library datapack (v0.4) instead of duplicating common logic.",
      stack: ["mcfunction", "Datapack predicates", "Minecraft 1.19"],
      highlights: [
        "Published on Planet Minecraft as Harder abyss V1.0 — depth-based difficulty with a documented changelog across its first releases.",
        "Scaled difficulty per underground layer instead of globally, so building near the surface stays peaceful while deep exploration carries the risk.",
        "Built with vanilla datapack primitives (functions and predicates), so players install it without a mod loader or client-side mods.",
        "Extracted shared behaviour into a Whitecat Library dependency instead of duplicating it across datapacks.",
      ],
      links: [
        {
          label: "Planet Minecraft",
          href: "https://www.planetminecraft.com/data-pack/harder-abyss-depth-based-difficulty/",
          kind: "site",
        },
      ],
      year: "2022",
      featured: false,
    },
  ],
};