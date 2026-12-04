/**
 * main.tsx — Application entry point
 *
 * Prerendered HTML with client-side hydration using preact-iso.
 * Dependencies: preact, preact-iso, ./styles.css, ./app/App
 */

import { hydrate, prerender as ssr } from "preact-iso";
import { App } from "./app/App";
import "./styles.css";

if (typeof window !== "undefined") {
  hydrate(<App />);
}

export async function prerender(data: unknown) {
  return await ssr(<App {...(data as object)} />);
}