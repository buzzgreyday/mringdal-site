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

      <main className="page shell-sides">
        <div className="first-screen">
          <div className="first-rows">
            <div className="first-top">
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
