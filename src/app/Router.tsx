/**
 * Router.tsx — Client-side router with prerendering support
 *
 * Defines routes for "/" and "/projects" with a shared top navigation.
 * Uses plain <a href> links for prerender route discovery.
 * Dependencies: preact, preact-iso, ~/features/home, ~/features/projects
 */

import { Router as IsoRouter, Route } from "preact-iso/router";
import { HomePage } from "~/features/home";
import { ProjectsPage } from "~/features/projects";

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
        </IsoRouter>
      </main>
    </>
  );
}