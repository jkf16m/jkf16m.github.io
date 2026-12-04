/**
 * Contact.tsx — Contact section for the home page
 *
 * Closing block with email/GitHub/LinkedIn links from content.profile.links.
 * No contact form (static site). Semantic links with proper kinds.
 * Dependencies: preact, ~/content, ~/shared (Section, Reveal), ./home.css
 */

import { h } from "preact";
import { Section, Reveal } from "~/shared";
import { content } from "~/content";
import "./home.css";

interface ContactProps {
  className?: string;
}

export function Contact({ className = "" }: ContactProps) {
  const { profile } = content;

  // Filter to only public contact links (github, linkedin, email)
  const contactLinks = profile.links.filter((link) =>
    ["github", "linkedin", "email"].includes(link.kind)
  );

  return (
    <Section
      id="contact"
      className={`contact ${className}`.trim()}
      lede="Open to discussing technical leadership, AI tooling, or interesting engineering challenges."
      aria-labelledby="contact-title"
    >
      <Reveal>
        <div class="contact">
          <h2 id="contact-title" class="contact-title">
            Let's build something
          </h2>
          <p class="contact-lede">
            {profile.summary.split(". ")[0]}. Reach out via any channel below.
          </p>
          <div class="contact-links" role="list" aria-label="Contact links">
            {contactLinks.map((link) => (
              <a
                key={link.kind}
                href={link.href}
                class="contact-link"
                role="listitem"
                target={link.kind === "email" ? undefined : "_blank"}
                rel={link.kind === "email" ? undefined : "noopener noreferrer"}
                aria-label={link.label}
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </Reveal>
    </Section>
  );
}