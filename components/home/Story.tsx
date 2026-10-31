import { loadStory } from "@/lib/story";

import { StoryReader } from "./StoryReader";

/**
 * The box below the first screen: the story, a part at a time.
 *
 * A server component. Every part is rendered here, at build time, and handed
 * to StoryReader as finished markup — the browser only decides how many of
 * them to show. Its words arrive already split
 * (mdx-components.tsx), so nothing is parsed in the browser either.
 *
 * Pale gold, with black text, in place of the first screen: as wide, and the
 * screen's height under the bar less the same padding. `svh`, the screen
 * with a phone's toolbars showing, so the box keeps its height as they come
 * and go; a part longer than the box goes on over pages (StoryReader).
 *
 * Not shown until About in the bar is pressed: that link is `#about`, and
 * the box shows only while it is the page's target (`:target`), the first
 * screen hidden meanwhile (`.first-screen` in styles/story.css). The browser
 * scrolls a target to the top; the margin above it is the bar and the
 * padding, so it stops at the top of the page, the bar still in view.
 */
export async function Story() {
  const parts = await loadStory();

  if (parts.length === 0) {
    return null;
  }

  return (
    <section
      id="about"
      aria-label="Story"
      className="my-(--first-pad) hidden scroll-mt-[calc(var(--bar-height)+var(--first-pad))] h-[calc(100svh-var(--bar-height)-2*var(--first-pad))] w-full target:block rounded-bubble bg-identity px-5 py-6 text-black shadow-[0_1px_3px_rgb(0_0_0/0.1)] sm:px-10 sm:py-10"
    >
      <StoryReader parts={parts.map((Part, index) => <Part key={index} />)} />
    </section>
  );
}
