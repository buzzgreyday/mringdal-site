import Link from "next/link";

/**
 * The homepage's second row: the one coral thing on the page, filling its row
 * edge to edge. A plain link — clicked here it is a soft navigation, which
 * @modal/(.)chat turns into the chat window.
 *
 * The text follows the row's width (`cqi`), like the headline above it, in
 * the same face.
 */
export function SupportButton() {
  return (
    <div className="@container flex">
      <Link
        href="/chat"
        className="action w-full justify-center px-6 py-8 text-center font-display text-[clamp(2rem,7cqi,7rem)] leading-[0.95] font-extrabold"
      >
        I want to talk with a supporter
      </Link>
    </div>
  );
}
