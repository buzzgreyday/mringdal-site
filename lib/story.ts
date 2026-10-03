import { readdirSync } from "node:fs";
import { join } from "node:path";

import type { MDXContent } from "mdx/types";

/**
 * The story's parts, in order: every `NN-anything.mdx` (or `NN.mdx`) in
 * content/story/, sorted by its number.
 *
 * Read at build time — the homepage is static, so this runs once, not per
 * visit — and each file imported as the component @next/mdx compiles it to.
 * A file without a leading number is ignored, which leaves room for notes or
 * drafts beside the parts.
 *
 * Server only: it reads the disk, which a browser bundle could not.
 */
const DIR = join(process.cwd(), "content/story");

export async function loadStory(): Promise<MDXContent[]> {
  const files = readdirSync(DIR)
    .filter((file) => /^\d+.*\.mdx$/.test(file))
    .sort((a, b) => parseInt(a, 10) - parseInt(b, 10));

  return Promise.all(
    files.map(
      async (file) =>
        (await import(`@/content/story/${file}`)).default as MDXContent,
    ),
  );
}
