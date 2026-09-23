/**
 * The two origins the site talks to, as the tests pretend they exist.
 *
 * Hostnames that resolve to nothing on purpose: every request to them is
 * intercepted, so a test that forgets to mock one fails loudly instead of
 * quietly reaching a real deployment. They are baked into the client bundle by
 * `next build`, so `playwright.config.ts` sets them on the dev server rather
 * than on the browser.
 */
export const CHAT_ORIGIN = "https://chat.test";
export const API_ORIGIN = "https://api.test";
