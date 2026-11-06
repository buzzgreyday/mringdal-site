/**
 * Where the chat lives. The entire coupling between the two projects.
 *
 * Same site as this one (both under mringdal.com), so the chat's refresh
 * cookie keeps working in the embedded chat with SameSite=Lax.
 */
export const CHAT_ORIGIN =
  process.env.NEXT_PUBLIC_CHAT_ORIGIN ??
  "https://chat.mringdal.com";
