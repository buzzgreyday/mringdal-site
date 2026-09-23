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
        // render. Embedded there is no server render, so these are the only
        // channel — omitted here because the defaults are already this owner.
        "owner-name"?: string;
        "owner-github"?: string;
        "owner-linkedin"?: string;
      };
    }
  }
}

export interface WorkchatUsage {
  used: number;
  remaining: number;
  max: number;
}
