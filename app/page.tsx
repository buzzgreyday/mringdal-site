import Link from "next/link";

import { ProjectCard } from "@/components/ProjectCard";
import { projects } from "@/lib/projects";

// A Server Component with no client JavaScript of its own. The chat's code is
// only fetched when someone opens it.
export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-4xl font-medium">Michael Ringdal</h1>
      <p className="mt-2 max-w-prose text-[var(--muted)]">
        Backend engineer. Short on time? Ask the chat instead of reading the
        page.
      </p>
      <Link href="/chat" className="mt-4 inline-block">
        Ask about my work
      </Link>

      <h2 className="mt-14 text-2xl font-medium">Projects</h2>
      <div className="mt-4 grid gap-4">
        {projects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </main>
  );
}
