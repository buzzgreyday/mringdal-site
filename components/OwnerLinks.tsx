import { owner } from "@/lib/owner";

function GithubIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.38-1.85 3.61 0 4.28 2.38 4.28 5.47v6.27zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z" />
    </svg>
  );
}

const link =
  "flex items-center gap-1.5 text-ink no-underline hover:underline";

/**
 * GitHub and LinkedIn, the way chat.mringdal.com's footer shows them. The
 * layout is the caller's: a row in a footer, a column in a tile.
 *
 * `labels="wide"` shows the names only from `sm` up, icons alone below it —
 * for a bar that is short of room on a phone. The names stay for screen
 * readers either way.
 */
export function OwnerLinks({
  className = "flex items-center gap-5 text-sm",
  labels = "always",
}: {
  className?: string;
  labels?: "always" | "wide";
}) {
  const label = labels === "wide" ? "max-sm:sr-only" : undefined;

  return (
    <nav aria-label={`${owner.name} elsewhere`} className={className}>
      <a href={owner.githubUrl} target="_blank" rel="noopener noreferrer" className={link}>
        <GithubIcon />
        <span className={label}>GitHub</span>
      </a>
      <a href={owner.linkedinUrl} target="_blank" rel="noopener noreferrer" className={link}>
        <LinkedinIcon />
        <span className={label}>LinkedIn</span>
      </a>
    </nav>
  );
}
