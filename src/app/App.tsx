/**
 * App.tsx — Root application component
 *
 * Provides the preact-iso LocationProvider and renders the Router.
 * Dependencies: preact, preact-iso, ./Router, ./styles.css (via main.tsx)
 */

import { LocationProvider } from "preact-iso";
import { Router } from "./Router";

export function App() {
  return (
    <LocationProvider>
      <Router />
    </LocationProvider>
  );
}