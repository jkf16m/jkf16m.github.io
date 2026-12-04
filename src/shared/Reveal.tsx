/**
 * Reveal.tsx — Scroll reveal animation primitive
 *
 * Wraps children, adds .is-in class once on first intersection using IntersectionObserver.
 * The only animation in the site (opacity + 12px translate, 400ms).
 * Disabled under prefers-reduced-motion: reduce.
 * SSR-safe — no window access at module scope.
 * Dependencies: preact, preact/hooks
 */

import type { ComponentChildren } from "preact";
import { useEffect, useRef } from "preact/hooks";

interface RevealProps {
  className?: string;
  children: ComponentChildren;
  once?: boolean;
}

export function Reveal({ className = "", children, once = true }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const hasTriggered = useRef(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // Check reduced motion preference
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      element.classList.add("is-in");
      return;
    }

    // If already triggered and once=true, don't re-observe
    if (hasTriggered.current && once) {
      element.classList.add("is-in");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            hasTriggered.current = true;
            if (once) {
              observer.unobserve(entry.target);
            }
          } else if (!once) {
            entry.target.classList.remove("is-in");
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [once]);

  return <div ref={ref} class={`reveal ${className}`.trim()}>{children}</div>;
}