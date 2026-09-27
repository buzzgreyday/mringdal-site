import { GoldBox } from "@/components/home/GoldBox";
import { NothingHere } from "@/components/home/NothingHere";
import { SupportButton } from "@/components/home/SupportButton";
import { SiteHeader } from "@/components/SiteFrame";

// A Server Component with no client JavaScript of its own. The chat's code is
// only fetched when someone opens it.
//
// Two rows sharing the screen under the bar: the headline beside a gold box,
// then the button.
// Each is its own component and knows nothing about the other or about this
// layout. A tall screen gives both more room; content that needs more than
// its half still gets it, and the page scrolls instead.
export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />

      <main className="shell-sides grid flex-1 grid-rows-[1fr_1fr] gap-4 py-4 sm:gap-6 sm:py-6">
        {/* The top row: the headline in exactly 60% of it, the gold box in
            the rest, after the gap. */}
        <div className="grid min-h-0 grid-cols-[60%_1fr] gap-4 sm:gap-6">
          <NothingHere />
          <GoldBox />
        </div>
        <SupportButton />
      </main>
    </div>
  );
}
