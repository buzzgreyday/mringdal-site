import Link from "next/link";

import type { Project } from "@/lib/projects";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article
      id={project.slug}
      className="scroll-mt-6 rounded-lg border border-[var(--line)] p-5">
      <h3 className="text-lg font-medium">
        {project.href ? (
          <a href={project.href}>{project.title}</a>
        ) : (
          project.title
        )}
      </h3>
      <p className="mt-1 text-[var(--muted)]">{project.summary}</p>
      {/* A plain link, and that is the whole integration: clicked here it is a
          soft navigation, which @modal/(.)chat turns into the chat window. */}
      <Link
        href={`/chat?about=${project.slug}`}
        className="mt-3 inline-block"
      >
        Ask about this
      </Link>
    </article>
  );
}
