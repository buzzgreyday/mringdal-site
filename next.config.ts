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
};

export default nextConfig;
