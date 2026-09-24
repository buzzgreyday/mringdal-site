import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import type { Page, Route } from "@playwright/test";

import { API_ORIGIN, CHAT_ORIGIN } from "./origins";

/** Two unsent questions of five, which the element reports to the page. */
export const USAGE = { used: 3, remaining: 2, max: 5 };

export const REPLY =
  "He spent two years on the ingest pipeline.";

/**
 * Unsigned, and that is fine: the chat decodes this token, it does not verify
 * it — that is the backend's job, and the backend is a mock here.
 */
const TOKEN = [
  btoa(JSON.stringify({ alg: "none", typ: "JWT" })),
  btoa(JSON.stringify({ sub: "Tester", tid: "grant-1" })),
  "",
].join(".");

/**
 * CORS as the real backend has to do it, not as a wildcard.
 *
 * The chat sends `credentials: "include"` so the refresh cookie travels, and a
 * browser rejects `Access-Control-Allow-Origin: *` on a credentialed request —
 * the origin has to be echoed. Getting this wrong here failed exactly the way
 * it fails in production: the session call throws, the allowance never
 * arrives, and everything else looks fine.
 */
const cors = (route: Route) => ({
  "access-control-allow-origin":
    route.request().headers().origin ?? "*",
  "access-control-allow-credentials": "true",
  "access-control-allow-headers": "authorization,content-type",
  "access-control-allow-methods": "GET,POST,OPTIONS",
});

/**
 * `Authorization` is not a simple header, so every authenticated call is
 * preflighted. The stand-in element does not send one; the real bundle does,
 * and without this it never gets past the first request.
 */
const isPreflight = (route: Route) =>
  route.request().method() === "OPTIONS";

const json = (route: Route, body: unknown) =>
  isPreflight(route)
    ? route.fulfill({ status: 204, headers: cors(route) })
    : route.fulfill({
        status: 200,
        contentType: "application/json",
        headers: cors(route),
        body: JSON.stringify(body),
      });

/**
 * The element, served from its own origin.
 *
 * The stand-in in `e2e/fixtures` by default; the real bundle when
 * `CHAT_EMBED_JS` names one. Either way it arrives cross-origin with CORS,
 * because a module script without `Access-Control-Allow-Origin` is blocked
 * before it runs and that is a failure worth reproducing rather than
 * engineering around.
 */
export async function serveElement(page: Page) {
  const file =
    process.env.CHAT_EMBED_JS ??
    resolve(__dirname, "../fixtures/workchat-chat.js");

  await page.route(`${CHAT_ORIGIN}/embed.js`, (route) =>
    route.fulfill({
      status: 200,
      contentType: "text/javascript",
      headers: { "access-control-allow-origin": "*" },
      body: readFileSync(file, "utf8"),
    }),
  );
}

/** The script never arrives, which is the site's own fallback path. */
export async function breakElement(page: Page) {
  await page.route(`${CHAT_ORIGIN}/embed.js`, (route) =>
    route.abort("failed"),
  );
}

/**
 * A backend that answers, so a turn can be driven end to end.
 *
 * Every route the chat knows is mocked, including the ones the fixture never
 * calls: running the real bundle against this has to work too, and a missing
 * route there would look like the site's bug.
 */
export async function serveBackend(page: Page) {
  const session = {
    access_token: TOKEN,
    token_type: "bearer",
    expires_in: 900,
    refresh_expires_in: 604800,
  };

  await page.route(`${API_ORIGIN}/v2/auth/refresh`, (route) =>
    json(route, session),
  );

  await page.route(`${API_ORIGIN}/v2/auth/claim`, (route) =>
    json(route, session),
  );

  await page.route(`${API_ORIGIN}/session`, (route) =>
    json(route, {
      subject: "Tester",
      version: 2,
      usage: USAGE,
      expires_at: new Date(Date.now() + 9e5).toISOString(),
      session_id: "session-1",
    }),
  );

  await page.route(`${API_ORIGIN}/chat/stream`, (route) => {
    if (isPreflight(route)) {
      return route.fulfill({ status: 204, headers: cors(route) });
    }

    const frame = (event: unknown) =>
      `data: ${JSON.stringify(event)}\n\n`;

    return route.fulfill({
      status: 200,
      contentType: "text/event-stream",
      headers: cors(route),
      body:
        frame({ type: "token", value: REPLY }) +
        frame({
          type: "done",
          history: [
            { role: "assistant", content: REPLY },
          ],
          usage: { ...USAGE, used: 4, remaining: 1 },
          conversation_id: "conversation-1",
        }),
    });
  });
}

/** Everything the chat needs, which is the usual starting point. */
export async function serveChat(page: Page) {
  await serveElement(page);
  await serveBackend(page);
}
