import Link from "next/link";

import { ProjectCard } from "@/components/ProjectCard";
import { projects } from "@/lib/projects";

// A Server Component with no client JavaScript of its own. The chat's code is
// only fetched when someone opens it.
export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-4xl font-medium">Michael Ringdal</h1>

      <Link href="/chat" className="mt-4 inline-block">
        I want to talk to support!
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
