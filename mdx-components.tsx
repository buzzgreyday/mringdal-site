import { Children } from "react";
import type { MDXComponents } from "mdx/types";

/**
 * How the story's MDX renders — required by @next/mdx, which reads this file
 * by its name at the project root.
 *
 * Every piece of text is split into words as it renders on the server, each
 * word a `<span class="w">`. The words are what StoryReader measures to run
 * a part on from one column to the next, and what it hides on either side of
 * a column's run. The spaces stay plain text between them, so the text wraps
 * and copies exactly as the sentence would. Bold, italics and links split the
 * same way, so they run on like any other text.
 */
function words(children: React.ReactNode): React.ReactNode {
  return Children.map(children, (child) => {
    if (typeof child === "string") {
      return child
        .split(/(\s+)/)
        .map((part, index) =>
          part === "" || /^\s+$/.test(part) ? (
            part
          ) : (
            <span key={index} className="w">
              {part}
            </span>
          ),
        );
    }

    // Elements have been through these components already — bold, a link —
    // and have split their own text.
    return child;
  });
}

const components: MDXComponents = {
  p: ({ children }) => <p>{words(children)}</p>,
  h2: ({ children }) => <h2>{words(children)}</h2>,
  h3: ({ children }) => <h3>{words(children)}</h3>,
  // The bullet is a word too, so it arrives with its line (see `.bullet` in
  // styles/story.css); hidden from screen readers, which announce the list anyway.
  li: ({ children }) => (
    <li>
      <span className="w bullet" aria-hidden="true">
        •
      </span>
      {words(children)}
    </li>
  ),
  strong: ({ children }) => <strong>{words(children)}</strong>,
  em: ({ children }) => <em>{words(children)}</em>,
  a: ({ children, href }) => <a href={href}>{words(children)}</a>,
  // One word, whatever it holds: code must not break mid-token.
  code: ({ children }) => (
    <code className="w">{children}</code>
  ),
};

export function useMDXComponents(): MDXComponents {
  return components;
}
