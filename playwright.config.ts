import { defineConfig, devices } from "@playwright/test";

import { API_ORIGIN, CHAT_ORIGIN } from "./e2e/support/origins";

const PORT = 3210;

/**
 * What a visitor gets, which is the only place the chat is real.
 *
 * The element ships from another deployment and this repo has no build step in
 * common with it, so nothing here can typecheck the integration. These tests
 * are the substitute: they drive the site against a stand-in element that
 * implements the documented contract, and against the real bundle when
 * `CHAT_EMBED_JS` points at one.
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  // Built and served, not `next dev`: the origins below are baked into the
  // client bundle at build time, and this is the bundle a visitor gets. `E2E`
  // sends that build to its own directory, so a run cannot overwrite the build
  // somebody else is using — see `next.config.ts`.
  webServer: {
    command: `npm run build && npm start -- --port ${PORT}`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: false,
    timeout: 240_000,
    env: {
      NEXT_PUBLIC_CHAT_ORIGIN: CHAT_ORIGIN,
      NEXT_PUBLIC_API_URL: API_ORIGIN,
      E2E: "1",
    },
  },
});
