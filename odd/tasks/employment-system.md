# Employment System — fuse CVs, job listings, and portfolio

Two- or three-line header: turn job applications into a growing, market-driven
employment engine. Each application is registered, investigated, mined for
interview questions and portfolio-project opportunities, and feeds portfolio
content. CV generation (builder) migrates in; CV data goes to a private repo.

## Specs

- S1 (verbatim: "Job application database, basically, I give the agent a job
  application. it will be registered in a local database"): every pasted job
  listing becomes a durable, queryable local record with company, role, JD
  text, status, and timeline.
- S2 (verbatim: "the agent will investigate and generate interview questions
  for this specific application"): registering an application triggers
  agent-led research (company, stack, market) and produces application-specific
  interview questions.
- S3 (verbatim: "Also possible portfolio projects that will make this job
  application more possible"): the system proposes portfolio projects that
  would strengthen the candidacy, linked to the application record.
- S4 (verbatim: "More applications you enter, more experience you gain and
  more you can show to the recruiters"): accumulated applications and projects
  aggregate into recruiter-facing experience shown on the portfolio.
- S5 (verbatim: "You can use the projects/jkf16m.github.io project to scaffold
  and move this cv module there"): the cv `builder/` module moves into
  `jkf16m.github.io`; the CV JSON data (personal) lives in a separate PRIVATE
  git repo (user decision), never committed publicly.
- S6 (verbatim: "we will keep the portfolio, but our project is going to have
  integrated the portfolio (the contents of our portfolio will be updated,
  alongside the needs of the market)"): the Preact portfolio stays; its
  content is data-driven so the employment system can update it.

## Tasks

- T1 [S5] Create private `cv-data` repo; move builder JSON sources + research
  there; leave rendering code in the public repo. commit: yes
- T2 [S5] Move `builder/` module into jkf16m.github.io (as `cv/` or similar);
  point it at the private data path; verify `--check` + one PDF build. commit: yes
- T3 [S1] Application record model + local database: file-based record folders
  (one per application: application.json, research, questions) + index; the
  existing `jsons/<slug>/` layout is the seed. commit: yes
- T4 [S2] Registration + investigation flow: agent flow that takes a listing,
  writes the record, researches the company, generates interview questions.
  commit: yes
- T5 [S3] Portfolio-project proposals: from the application record, propose
  projects with rationale linked to the JD. commit: yes
- T6 [S4, S6] Portfolio integration: data-driven experience/project content on
  the Preact site fed by the system's records. commit: yes

## Log

- L1 (user, verbatim): "Look, we need an even stronger project, that fuses
  everything. Job listings, portfolio projects, Cvs, an entire system that
  allows someone to get employed, while showing in an effective way, their
  experience. You can use the projects/jkf16m.github.io project to scaffold
  and move this cv module there, so we can build this super system"
- L2 (user, verbatim): "Job application database, basically, I give the agent
  a job application. it will be registered in a local database, the agent will
  investigate and generate interview questions for this specific application.
  Also possible portfolio projects that will make this job application more
  possible. More applications you enter, more experience you gain and more
  you can show to the recruiters"
- L3 (decision): CV data in a separate private repo (privacy — public GitHub
  Pages repo).
- L4 (decision): keep the Preact portfolio; integrate, don't rewrite.
