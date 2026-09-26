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
      {usage.remaining} / {usage.max} questions left
    </span>
  );
}
