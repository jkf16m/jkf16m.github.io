#!/usr/bin/env node
/**
 * Minimal md -> PDF adapter around the repo's md-to-pdf dependency.
 *
 * Usage: node generate/md2pdf.js <input.md> <dest.pdf> [stylesheet.css]
 *
 * Resolves md-to-pdf from the repo root node_modules (this file lives in
 * builder/generate/, so Node walks up to <repo>/node_modules).
 */
const { mdToPdf } = require('md-to-pdf');

const [input, dest, stylesheet] = process.argv.slice(2);
if (!input || !dest) {
  console.error('usage: md2pdf.js <input.md> <dest.pdf> [stylesheet.css]');
  process.exit(2);
}

// Same browser resolution as tools/render-cv.js: env override, then the
// system Chromium this repo is documented to use.
const executablePath =
  process.env.PUPPETEER_EXECUTABLE_PATH ||
  process.env.CHROME_PATH ||
  '/usr/bin/chromium';

(async () => {
  try {
    const config = {
      dest,
      stylesheet: stylesheet ? [stylesheet] : [],
      launch_options: { executablePath },
      pdf_options: {
        format: 'A4',
        printBackground: true,
        margin: { top: '0.45in', bottom: '0.45in', left: '0.55in', right: '0.55in' },
      },
    };
    const result = await mdToPdf({ path: input }, config);
    if (!result) {
      console.error('md-to-pdf produced no output');
      process.exit(1);
    }
  } catch (err) {
    console.error(err && err.stack ? err.stack : err);
    process.exit(1);
  }
})();
