/**
 * Seo.tsx — SEO meta management component
 *
 * Sets document.title and meta description in an effect, guarded for SSR.
 * Does not render any DOM nodes.
 * Dependencies: preact, preact/hooks
 */

import { useEffect } from "preact/hooks";

interface SeoProps {
  title?: string;
  description?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogType?: "website" | "article";
  ogUrl?: string;
}

const DEFAULT_TITLE = "José Daniel Flores Morales — Fullstack Engineer";
const DEFAULT_DESCRIPTION =
  "Portfolio of José Daniel Flores Morales: fullstack engineer shipping production systems with React, .NET, Azure, and AI tooling.";

export function Seo({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  ogTitle = title,
  ogDescription = description,
  ogType = "website",
  ogUrl = "https://jkf16m.github.io/",
}: SeoProps) {
  useEffect(() => {
    // Guard for SSR
    if (typeof document === "undefined") return;

    document.title = title;

    // Update or create meta description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.setAttribute("name", "description");
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute("content", description);

    // Update Open Graph tags
    const updateMeta = (property: string, content: string) => {
      let meta = document.querySelector(`meta[property="${property}"]`);
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute("property", property);
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", content);
    };

    updateMeta("og:title", ogTitle);
    updateMeta("og:description", ogDescription);
    updateMeta("og:type", ogType);
    updateMeta("og:url", ogUrl);
  }, [title, description, ogTitle, ogDescription, ogType, ogUrl]);

  return null;
}