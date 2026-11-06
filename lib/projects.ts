/**
 * The projects `?about=<slug>` can name, each with the question it puts in
 * the composer. Nothing on the homepage shows them.
 *
 * The chat does not read them: it answers from workchat's
 * `backend/resources/`. `source` names that file, so the two are easy to find
 * from each other, and `e2e/sources.spec.ts` checks it still exists when
 * workchat is checked out.
 */
export interface Project {
  slug: string;
  /** What `?about=<slug>` puts in the composer. */
  question: string;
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
    question: "Tell me about workchat. How is it built?",
    source: "ai-cv-chat-app",
  },
  {
    slug: "example",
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

  return projects.find((project) => project.slug === about)?.question ?? about;
}
