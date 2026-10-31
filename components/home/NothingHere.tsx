/**
 * The homepage's headline, in the title's face — Bebas at 800, the identity
 * gold, as the header and chat.mringdal.com set theirs.
 *
 * Sized by its own width (`cqi`), not the window's, so it fills whatever share
 * of the row it is given, in one of two shapes:
 *
 *   wide    two balanced lines. Each half measures about 4.55em in this face,
 *           so 21cqi spans the width with a little to spare.
 *   narrow  one word to a line, "..." riding with "But" — a phone, where two
 *           lines would leave the words small. The widest, "Nothing", is
 *           2.61em, so 37.5cqi spans the width with it.
 *
 * Each is also capped by the row's height (`cqh`), so a short screen — a
 * small phone, or one on its side — gets smaller words rather than words
 * spilling out of the row: two lines of 0.9 leading are 1.8em, so 52cqh;
 * four are 3.6em, so 26cqh. The width then goes a little unfilled, which is
 * the better failure. That is why this is a size container, not only an
 * inline-size one: the row's height has to be something it can ask about.
 *
 * Measured, so change the words and those numbers change with them. The
 * switch is the column's width, 28rem: under it is a phone; a tablet, or a
 * phone on its side, keeps two lines.
 *
 * The size itself is `.headline-size` in styles/type.css, beside the story's
 * headings, which are set to match it at every width and height.
 *
 * Each word is its own span only so the narrow shape can stack them; they are
 * inline otherwise, and the heading reads as one sentence either way. Written
 * in normal case: Bebas draws capitals anyway, and a screen reader says the
 * words instead of spelling them out.
 */
const WORDS = ["... But", "there's", "nothing", "here!"];

export function NothingHere() {
  return (
    <div className="grid place-items-center [container-type:size]">
      <h1 className="headline-size w-full font-display leading-[0.9] font-extrabold text-balance text-identity">
        {WORDS.map((word, index) => (
          <span key={word}>
            {index > 0 && " "}
            <span className="@max-[28rem]:block">{word}</span>
          </span>
        ))}
      </h1>
    </div>
  );
}
