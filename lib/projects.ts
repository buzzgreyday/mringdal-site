/**
 * The projects, in one place. Nothing on the homepage shows them now; what
 * they still do is turn `?about=<slug>` into that project's question.
 *
 * The chat does not read them: it answers from workchat's
 * `backend/resources/`, so a fact changed here has to be changed there too.
 * `source` names that file, so the two are easy to find from each other, and
 * `e2e/sources.spec.ts` checks it still exists when workchat is checked out.
 * Swap this for MDX files once the entries grow past a paragraph.
 */
export interface Project {
  slug: string;
  title: string;
  summary: string;
  /** What `?about=<slug>` puts in the composer. */
  question: string;
  href?: string;
  /**
   * The file in workchat's `backend/resources/` the chat answers this project
   * from, without `.md`. Every real project has one; only a placeholder may
   * leave it out.
   */
  source?: string;
}

export const projects: Project[] = [
  {
    slug: "workchat",
    title: "workchat",
    summary:
      "A chatbot that answers questions about my work, with single-use claim links, per-link allowances and streamed replies.",
    question: "Tell me about workchat. How is it built?",
    href: "https://github.com/buzzgreyday/workchat",
    source: "ai-cv-chat-app",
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
export function seedFor(about: string | undefined): string | undefined {
  if (about === undefined) {
    return undefined;
  }

  return findProject(about)?.question ?? about;
}

export function findProject(
  slug: string | undefined,
): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
