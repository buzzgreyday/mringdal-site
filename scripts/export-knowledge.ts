/**
 * Hand the site's content to the chat backend.
 *
 * Run before deploying the backend (`pnpm --filter web export:knowledge`).
 * The bot then answers from the same text the homepage shows, and can link
 * back to it by slug.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { projects } from "../lib/projects";

const here = dirname(fileURLToPath(import.meta.url));
const target = resolve(
  here,
  "../../backend/knowledge/projects.json",
);

mkdirSync(dirname(target), { recursive: true });
writeFileSync(
  target,
  JSON.stringify(
    projects.map((project) => ({
      ...project,
      url: `https://mringdal.com/#${project.slug}`,
    })),
    null,
    2,
  ) + "\n",
);

console.log(`Wrote ${projects.length} projects to ${target}`);
