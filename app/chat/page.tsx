import { ChatPageBody } from "@/components/ChatPageBody";
import { seedFor } from "@/lib/projects";

/**
 * /chat as a page of its own: reloads, shared URLs, claim links.
 *
 * The same element as the chat window, because it is the same document either way
 * now — one code path, and the viewport and keyboard behave here exactly as
 * they do on the chat's own site. Its header is this page's, so the chat is
 * told to leave its own out.
 */
export default async function ChatPage({
  searchParams,
}: {
  searchParams: Promise<{
    about?: string | string[];
    claim?: string | string[];
  }>;
}) {
  const { about, claim } = await searchParams;

  return (
    <main className="flex h-dvh flex-col">
      <ChatPageBody
        about={seedFor(about)}
        claim={typeof claim === "string" ? claim : undefined}
      />
    </main>
  );
}
