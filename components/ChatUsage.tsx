import type { WorkchatUsage } from "@/types/workchat";

/**
 * The questions left, in whatever header frames the chat.
 *
 * The chat is told `header="none"` wherever this site shows it, so its own
 * badge is gone; this is that number, from `workchat-usage`, said once for the
 * dialog and the /chat page alike.
 */
export function ChatUsage({
  usage,
}: {
  usage: WorkchatUsage | null;
}) {
  if (!usage) {
    return null;
  }

  return (
    <span className="chat-usage">
      {usage.remaining} / {usage.max}{" "}
      {/* Said in full everywhere; shown in full where there is room. On a
          phone the bar also holds the logo, the title and the close button. */}
      <span className="max-sm:sr-only">questions </span>left
    </span>
  );
}
