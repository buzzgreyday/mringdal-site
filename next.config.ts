import createMDX from "@next/mdx";
import type { NextConfig } from "next";

/**
 * The e2e run builds with the test origins baked in — a different build from
 * the one somebody has running in the next terminal along, and one `next dev`
 * would refuse to start beside it. So it gets its own directory and is served
 * by `next start`, which cannot serve a standalone build.
 *
 * Standalone is a deployment concern. What the tests drive is the client
 * bundle, and that is the same build either way.
 */
const e2e = process.env.E2E === "1";

// No dependency on the chat: not a package, not a workspace, not a build step.
// The site points a URL at it and the browser does the rest.
const nextConfig: NextConfig = {
  output: e2e ? undefined : "standalone",
  distDir: e2e ? ".next-e2e" : ".next",

  // `next dev` refuses its dev-only assets and hot-reload socket to any host
  // but the one it started on, so a phone opening this machine by its LAN
  // address gets a page that never hydrates — every link a hard navigation,
  // and the chat stuck on "Opening the chat…". Set by `dev:stack --lan`;
  // unset, this is empty and changes nothing. A production build ignores it.
  allowedDevOrigins: process.env.LAN_IP ? [process.env.LAN_IP] : [],

  // The chat has no address of its own any more: it is a window over the
  // homepage (components/ChatProvider). /chat lives on only for the links
  // already sent — claim links in inboxes — and sends them home with the chat
  // open: `?chat`, and their own query (the claim) carried along. Temporary,
  // so no browser remembers it should the address ever be used again.
  async redirects() {
    return [
      { source: "/chat", destination: "/?chat=1", permanent: false },
    ];
  },
};

// `.mdx` files import as components — the story's parts, in content/story/.
// No remark or rehype plugins: splitting the text into words is done by the
// components in mdx-components.tsx, which Turbopack needs no plugin for.
const withMDX = createMDX({});

export default withMDX(nextConfig);
