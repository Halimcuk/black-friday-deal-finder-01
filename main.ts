// Real Deal Finder — Black Friday 2026 (make.fun black-friday-deal-finder-01).
// Node 22, standard library only. The site is the static files in app/ next
// to this file: index.html plus its own CSS and JS, deals embedded in its
// data.js, nothing fetched over the network at run time.
//
// Running this file hands the site in: it copies app/ and screenshots/ into
// the output directory and writes dossier.json there with the vendored
// make.fun library, so the dossier is byte for byte what the scorer's own
// copy of that library writes from the same files.
//
// The output directory is a mount point in the grader, so it is never
// removed itself: it is created if missing, then its contents are deleted
// one entry at a time before the fresh copy goes in. Outside the grader,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}

if (!existsSync(join(here, "app"))) {
  throw new Error("app/ directory is missing next to main.ts; cannot build the site");
}

cpSync(join(here, "app"), join(out, "app"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the bytes; the others
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files and directories in app/ or 16 MiB of
// app files).
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log("Built Real Deal Finder into " + out);
