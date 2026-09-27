import Link from "next/link";

import type { Project } from "@/lib/projects";

// A raised surface on the navy, per design.md. The title is the project's
// name, in the body face: Bebas is kept for the page's own titles.
export function ProjectCard({ project }: { project: Project }) {
  return (
    <article
      id={project.slug}
      className="flex scroll-mt-6 flex-col rounded-bubble border border-line bg-surface p-6 shadow-[0_1px_3px_rgb(0_0_0/0.1)]"
    >
      <h3 className="text-xl font-semibold text-ink">{project.title}</h3>
      <p className="mt-2 flex-1">{project.summary}</p>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        {/* A plain link, and that is the whole integration: clicked here it is
            a soft navigation, which @modal/(.)chat turns into the chat window.
            The slug, not the question, so the URL stays readable; the chat
            routes look the question up. */}
        <Link href={`/chat?about=${project.slug}`}>
          Ask about this →
        </Link>
        {project.href && (
          <a href={project.href} className="text-ink-muted hover:text-ink">
            Source ↗
          </a>
        )}
      </div>
    </article>
  );
}
