/**
 * Router.tsx — Client-side router
 *
 * Uses preact-iso for routing with prerendering support.
 */

import { LocationProvider, Router as IsoRouter, Route } from "preact-iso/router";
import { Home } from "~/features/home";
import { Projects } from "~/features/projects";
import { SmallProjects } from "~/features/smallprojects";
import { EightBallPage } from "~/features/smallprojects/8ball";

export function Router() {
  return (
    <LocationProvider>
      <IsoRouter>
        <Route path="/" component={Home} />
        <Route path="/smallprojects" component={SmallProjects} />
        <Route path="/smallprojects/8ball" component={EightBallPage} />
        <Route path="/projects" component={Projects} />
      </IsoRouter>
    </LocationProvider>
  );
}
