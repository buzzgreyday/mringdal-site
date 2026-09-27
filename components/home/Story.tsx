import { loadStory } from "@/lib/story";

import { StoryReader } from "./StoryReader";

/**
 * The box below the first screen: the story, a part at a time.
 *
 * A server component. Every part is rendered here, at build time, and handed
 * to StoryReader as finished markup — the browser only decides how many of
 * them to show, and streams each new one in. Its words arrive already split
 * (mdx-components.tsx), so nothing is parsed in the browser either.
 *
 * Pale gold, with black text, as wide as the first screen above it and 60%
 * of the screen's height. `svh`, the screen with a phone's toolbars showing, so
 * the box keeps its height while the page scrolls and they come and go; a
 * part longer than the box scrolls inside it.
 */
export async function Story() {
  const parts = await loadStory();

  if (parts.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Story"
      className="h-[60svh] w-full rounded-bubble bg-identity px-5 py-6 text-black shadow-[0_1px_3px_rgb(0_0_0/0.1)] sm:px-10 sm:py-10"
    >
      <StoryReader parts={parts.map((Part, index) => <Part key={index} />)} />
    </section>
  );
}
