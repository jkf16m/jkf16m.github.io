/**
 * index.tsx — Home page entry point
 *
 * Composes Hero, Goals, Skills, Featured Work, Experience, Professional Work, and Contact sections.
 * Imports layout CSS from ./home.css. Sets SEO for the root route.
 * Dependencies: preact, ~/shared (Seo, ProjectCard), ~/content, ./Hero, ./Goals, ./Skills,
 * ./Experience, ./ProfessionalWork, ./Contact, ./home.css
 */

import { h } from "preact";
import { Seo, ProjectCard } from "~/shared";
import { content } from "~/content";
import siteMeta from "~/content/site-meta.json";
import { Hero } from "./Hero";
import { Goals } from "./Goals";
import { Skills } from "./Skills";
import { Experience } from "./Experience";
import { ProfessionalWork } from "./ProfessionalWork";
import { Contact } from "./Contact";
import "./home.css";

import type { JSX } from "preact";

export function HomePage(): JSX.Element {
  const featuredProjects = content.projects.filter((p) => p.featured);

  return (
    <>
      <Seo
        title={siteMeta["/"].title}
        description={siteMeta["/"].description}
        ogUrl="https://jkf16m.github.io/"
      />
      <Hero />
      <Goals />
      <Skills />
      <section id="featured" class="section featured-work" aria-labelledby="featured-title">
        <div class="container">
          <header class="section-header">
            <p class="section-eyebrow">Work</p>
            <h2 id="featured-title" class="section-title">Featured projects</h2>
            <p class="section-lede">
              Top picks from {content.projects.length} public projects — full list on the projects page.
            </p>
          </header>
          <div class="section-content">
            <div class="featured-grid">
              {featuredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
            <a href="/projects" class="featured-cta">
              View all projects →
            </a>
          </div>
        </div>
      </section>
      <Experience />
      <ProfessionalWork />
      <Contact />
    </>
  );
}