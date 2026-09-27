/**
 * The projects, in one place, for both readers.
 *
 * The homepage renders them, and `scripts/export-knowledge.ts` hands the same
 * list to the chat backend, so the site and the bot cannot drift apart. Swap
 * this for MDX files once the entries grow past a paragraph; the export script
 * is the only other thing that would need to change.
 */
export interface Project {
  slug: string;
  title: string;
  summary: string;
  /** What "Ask about this" puts in the composer. */
  question: string;
  href?: string;
}

export const projects: Project[] = [
  {
    slug: "workchat",
    title: "workchat",
    summary:
      "A chatbot that answers questions about my work, with single-use claim links, per-link allowances and streamed replies.",
    question: "Tell me about workchat. How is it built?",
    href: "https://github.com/buzzgreyday/workchat",
  },
  {
    slug: "example",
    title: "Another project",
    summary: "Replace with a real one.",
    question: "Tell me about this project.",
  },
];

/**
 * What `?about=` puts in the composer: a project's question when it names a
 * project, and the text as given otherwise.
 */
export function seedFor(
  about: string | string[] | undefined,
): string | undefined {
  if (typeof about !== "string") {
    return undefined;
  }

  return findProject(about)?.question ?? about;
}

export function findProject(
  slug: string | undefined,
): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
