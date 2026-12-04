/**
 * Tag.tsx — Tag component primitive
 *
 * Mono uppercase pill for stack items. Uses --font-mono, --bg-elev, --line border.
 * Dependencies: preact
 */

import { ComponentChildren } from "preact";

interface TagProps {
  className?: string;
  children: ComponentChildren;
}

export function Tag({ className = "", children }: TagProps) {
  return <span class={`tag ${className}`.trim()}>{children}</span>;
}