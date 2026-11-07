import type {} from "react";

/**
 * <workchat-chat>, as TypeScript sees it.
 *
 * Hand-written on purpose: the element ships from another deployment with no
 * types to install, so this file is the site's copy of that contract. If it
 * drifts from workchat's EMBED.md, this is the file that is wrong.
 */
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "workchat-chat": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      > & {
        "api-url"?: string;
        about?: string;
        claim?: string;
        // The chat reads its owner from the environment during its own server
        // render. Embedded there is no server render, so this is the only
        // channel — omitted here because the default is already this owner.
        // The GitHub and LinkedIn links are not part of the element (0.8.0):
        // this page has its own.
        "owner-name"?: string;
        // "none" hides the chat's header, for a frame with one of its own.
        header?: "none";
        // "page" drops the card, for a host that gives the chat a band of
        // its own (workchat, after 0.9.1). Unknown to an older element,
        // which ignores it and keeps the card.
        frame?: "page";
        // "none" hides the conversation's scrollbar, in every browser,
        // older WebKit and the web views apps are built on included
        // (workchat, after 0.14.0). An older element ignores it, and a
        // `scrollbar-width: none` on its transcript part is all there is.
        scrollbar?: "none";
      };
    }
  }
}

/**
 * The element's one state, which the site selects in CSS rather than
 * listening for: `workchat-chat:state(working)` while the chat is busy —
 * opening its session, or writing a reply — as its typing dots show
 * (workchat, after 0.13.7). An older element sets none, and nothing
 * that selects it matches.
 */
export type WorkchatState = "working";

/**
 * The element's parts, which the site styles with `::part()` (workchat,
 * after 0.13.7): `composer`, the box the question is typed in — exactly the
 * field's size, positioned, its corners the field's — for the page to draw
 * on with ::before and ::after; `transcript`, the scrolling conversation;
 * every message a `bubble`, and a `user-bubble` or a `bot-bubble`; `send`,
 * the send button, for its shape; and `jump`, the button to the end of the
 * conversation (after 0.14.0). An older element has none, and nothing that
 * selects them matches.
 */
export type WorkchatPart =
  | "composer"
  | "transcript"
  | "bubble"
  | "user-bubble"
  | "bot-bubble"
  | "send"
  | "jump";

export interface WorkchatUsage {
  used: number;
  remaining: number;
  max: number;
}
