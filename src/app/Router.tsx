/**
 * Router.tsx — Client-side router with prerendering support
 *
 * Defines routes for "/", "/projects", and "/projects/:id" with a shared
 * top navigation. Uses plain <a href> links for prerender route discovery.
 * Dependencies: preact, preact-iso, ~/features/home, ~/features/projects
 */

import { Router as IsoRouter, Route } from "preact-iso/router";
import { HomePage } from "~/features/home";
import { ProjectsPage } from "~/features/projects";
import { ProjectDetailPage } from "~/features/projects/detail";

function Nav() {
  return (
    <nav class="nav" role="navigation" aria-label="Main navigation">
      <ul class="nav-list">
        <li><a href="/">Home</a></li>
        <li><a href="/projects">Projects</a></li>
      </ul>
    </nav>
  );
}

export function Router() {
  return (
    <>
      <Nav />
      <main id="main-content">
        <IsoRouter>
          <Route path="/" component={HomePage} />
          <Route path="/projects" component={ProjectsPage} />
          <Route path="/projects/:id" component={ProjectDetailPage} />
        </IsoRouter>
      </main>
    </>
  );
}