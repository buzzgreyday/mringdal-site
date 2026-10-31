import { GoldBox } from "@/components/home/GoldBox";
import { NothingHere } from "@/components/home/NothingHere";
import { Story } from "@/components/home/Story";
import { SupportButton } from "@/components/home/SupportButton";
import { SiteFooter, SiteHeader } from "@/components/SiteFrame";

// A Server Component. The story's parts are rendered here at build time; the
// only client JavaScript is the button that carries a claim and the reader
// that streams the next part in. The chat's code is only fetched when someone
// opens it.
//
// Two views, one at a time. The first is exactly one screen under the bar —
// the headline beside a gold box, then the button — and each of its parts is
// its own component, knowing nothing about the others or this layout. About
// in the bar swaps it for the story, the same size (`.first-screen` in
// styles/story.css); the name in the bar swaps it back.
export default function Home() {
  return (
    <>
      <SiteHeader />

      {/* A container, so the story's headings can be sized from this width
          the way the headline is sized from its cell (`.headline-size` and
          `.story-part h2` in styles/type.css). */}
      <main className="@container shell-sides flex flex-col">
        {/* The first screen: the viewport less the bar, so it fills the
            screen exactly as the page did before the story was added. `svh`,
            not `dvh`: on a phone, `dvh` changes as the toolbars slide away
            while the page scrolls, and the first screen — and the headline
            sized from it — would resize mid-scroll. A flex column, so the
            grid inside has a definite height to share. */}
        <div className="first-screen flex min-h-[calc(100svh-var(--bar-height))] flex-col py-(--first-pad)">
          <div className="grid flex-1 grid-rows-[1fr_1fr] gap-(--first-gap)">
            {/* The top row: the headline in exactly 60% of it, the gold box
                in the rest, after the gap. */}
            <div className="grid min-h-0 grid-cols-[60%_1fr] gap-(--first-gap)">
              <NothingHere />
              <GoldBox />
            </div>
            <SupportButton />
          </div>
        </div>

        <Story />
      </main>

      <SiteFooter />
    </>
  );
}
