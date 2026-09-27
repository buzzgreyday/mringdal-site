import Link from "next/link";

import { ProjectCard } from "@/components/ProjectCard";
import { SiteFooter, SiteHeader } from "@/components/SiteFrame";
import { owner } from "@/lib/owner";
import { projects } from "@/lib/projects";

// A Server Component with no client JavaScript of its own. The chat's code is
// only fetched when someone opens it.
export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />

      <main className="shell-sides flex-1">
        <section className="mx-auto max-w-read pt-16 pb-14 sm:pt-24 sm:pb-20">
          <p className="flex items-center gap-2 text-sm text-identity">
            {/* The chat's avatar dot: the identity colour, and nothing else. */}
            <span aria-hidden="true" className="size-2 rounded-full bg-identity" />
            {owner.role}
          </p>
          <h1 className="mt-3 font-display text-6xl leading-[0.95] text-identity sm:text-8xl">
            {owner.name}
          </h1>
          <p className="mt-6 max-w-xl text-lg">
            Rather than read my CV, ask it. The chat answers from my work
            history, with the record each answer came from.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link href="/chat" className="action">
              Ask about my work
            </Link>
            <span className="text-sm text-ink-muted">
              A handful of questions, answered by workchat.
            </span>
          </div>
        </section>

        <section
          id="projects"
          aria-labelledby="projects-heading"
          className="mx-auto max-w-read scroll-mt-6 border-t border-line pt-12 pb-20"
        >
          <h2
            id="projects-heading"
            className="font-display text-4xl leading-none text-identity"
          >
            Projects
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {projects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
