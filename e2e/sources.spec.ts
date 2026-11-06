import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { expect, test } from "@playwright/test";

import { projects } from "../lib/projects";

/**
 * Each project in `lib/projects.ts` names the workchat file the chat answers
 * it from.
 *
 * The two repos share no content on purpose, so this is the one place a fact
 * about a project is tied to its other copy. It reads workchat's checkout and
 * nothing else, and skips where there is none — CI has only this repo.
 * `WORKCHAT_DIR` overrides where it looks, as it does for `dev:stack`.
 */
const workchat = resolve(
  process.env.WORKCHAT_DIR ?? join(__dirname, "..", "..", "workchat"),
);
const resources = join(workchat, "backend", "resources");

test.describe("the projects", () => {
  test.skip(!existsSync(resources), `no workchat checkout at ${workchat}`);

  for (const project of projects.filter((p) => p.source)) {
    test(`${project.slug} names a project the chat knows`, () => {
      const file = join(resources, `${project.source}.md`);

      expect(existsSync(file), `${file} is missing`).toBe(true);
      expect(readFileSync(file, "utf8")).toMatch(/^type:\s*project\s*$/m);
    });
  }
});
