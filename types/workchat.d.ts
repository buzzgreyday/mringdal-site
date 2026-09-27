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
      };
    }
  }
}

export interface WorkchatUsage {
  used: number;
  remaining: number;
  max: number;
}
