import { ChatDialog } from "@/components/ChatDialog";
import { seedFor } from "@/lib/projects";

/**
 * /chat, intercepted.
 *
 * `(.)chat` matches the `chat` route at the same level — slots like `@modal`
 * are not route segments, so that is the app root. It only catches soft
 * navigations: a link clicked inside the site. Typing the URL, reloading, or
 * following a claim link is a hard navigation and gets `app/chat/page.tsx`.
 */
export default async function InterceptedChat({
  searchParams,
}: {
  searchParams: Promise<{
    about?: string | string[];
    claim?: string | string[];
  }>;
}) {
  const { about, claim } = await searchParams;

  return (
    <ChatDialog
      about={seedFor(about)}
      claim={typeof claim === "string" ? claim : undefined}
    />
  );
}
