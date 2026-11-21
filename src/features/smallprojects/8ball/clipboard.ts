/**
 * clipboard.ts — Clipboard helper for the 8-Ball dev panels
 *
 * Copies text with the async Clipboard API and falls back to a transient
 * textarea + `execCommand("copy")` when the API is unavailable (permissions
 * or a non-secure context). No dependencies; used by `./tuner.tsx` and
 * `./rotator.tsx`.
 */

export async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Clipboard API can be unavailable (permissions / non-secure context);
    // fall back to a transient textarea so copy still works.
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
}
