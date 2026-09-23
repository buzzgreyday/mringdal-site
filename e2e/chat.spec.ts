import { expect, test } from "@playwright/test";

import { CHAT_ORIGIN } from "./support/origins";
import {
  breakElement,
  REPLY,
  serveChat,
  serveElement,
  USAGE,
} from "./support/chat";

const SEED = "What did he do at the ingest layer?";

const composer = 'workchat-chat textarea[aria-label="Your question"]';

/**
 * The site's half of a contract it cannot pin a version of.
 *
 * Everything asserted here is something this repo does — loading the script,
 * gating on `whenDefined`, forwarding attributes, subscribing to the event,
 * handing over the palette, falling back when the script never lands. The
 * element itself is a stand-in unless `CHAT_EMBED_JS` names a real bundle.
 */
test.describe("the chat, as a visitor gets it", () => {
  test("seeds the composer from ?about=", async ({ page }) => {
    await serveChat(page);
    await page.goto(`/chat?about=${encodeURIComponent(SEED)}`);

    await expect(page.locator(composer)).toHaveValue(SEED);
  });

  test("hands the site's palette to the element", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/chat");
    await page.locator("workchat-chat").waitFor();

    const palette = await page.evaluate(() => {
      const element = document.querySelector("workchat-chat")!;
      const inside = element.shadowRoot!.querySelector("*")!;
      const site = getComputedStyle(document.documentElement);

      const read = (style: CSSStyleDeclaration, name: string) =>
        style.getPropertyValue(name).trim();

      return {
        bg: read(getComputedStyle(inside), "--chat-bg"),
        panel: read(getComputedStyle(inside), "--chat-panel"),
        surface: read(site, "--surface"),
        siteBg: read(site, "--bg"),
      };
    });

    // Set on the element in globals.css, not on :root. Inherited values lose
    // to the element's own `:host` declarations, so a palette handed over from
    // `:root` would arrive and change nothing.
    expect(palette.bg).toBe(palette.surface);
    expect(palette.panel).toBe(palette.siteBg);
  });

  test("leaves this document's height alone", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/chat");
    await page.locator(composer).waitFor();

    // Standalone the chat measures the visual viewport and publishes
    // `--app-height` on its own <html>. Embedded it must not touch ours.
    await expect
      .poll(() =>
        page.evaluate(() =>
          document.documentElement.style.getPropertyValue(
            "--app-height",
          ),
        ),
      )
      .toBe("");
  });

  test("answers a question", async ({ page }) => {
    await serveChat(page);
    await page.goto("/chat");

    await page.locator(composer).fill("What did he build?");
    await page.locator(composer).press("Enter");

    await expect(
      page.locator("workchat-chat").getByText(REPLY),
    ).toBeVisible();
  });

  test("falls back to a link when the script never lands", async ({
    page,
  }) => {
    await breakElement(page);
    await page.goto("/chat");

    await expect(
      page.getByText("The chat didn't load"),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "chat.mringdal.com" }),
    ).toHaveAttribute("href", CHAT_ORIGIN);
  });
});

/**
 * /chat reached from inside the site, which is a different route: the `@modal`
 * slot intercepts it and renders the drawer over whatever was underneath.
 */
test.describe("the drawer", () => {
  test("opens over the page it was opened from", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/");
    await page.getByRole("link", { name: "Ask about my work" }).click();

    await expect(page).toHaveURL(/\/chat$/);
    await expect(page.locator("dialog.chat-drawer")).toBeVisible();

    // The homepage is still there behind it — that is the whole point of
    // intercepting rather than navigating.
    await expect(
      page.getByRole("heading", { name: "Michael Ringdal" }),
    ).toBeAttached();
  });

  test("shows what the element reports about the allowance", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/");
    await page.getByRole("link", { name: "Ask about my work" }).click();

    // The one event, crossing the shadow boundary and reaching site code.
    await expect(
      page.getByText(`${USAGE.remaining} questions left`),
    ).toBeVisible();
  });

  test("closes on Escape and goes back", async ({ page }) => {
    await serveChat(page);
    await page.goto("/");
    await page.getByRole("link", { name: "Ask about my work" }).click();
    await expect(page.locator("dialog.chat-drawer")).toBeVisible();

    // Escape reaches the host's <dialog> because the chat runs in this
    // document rather than a frame. Nothing forwards it.
    await page.keyboard.press("Escape");

    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("dialog.chat-drawer")).toBeHidden();
  });
});

test("loads the element once, from the chat's own origin", async ({
  page,
}) => {
  const requested: string[] = [];

  page.on("request", (request) => {
    if (request.url().endsWith("/embed.js")) {
      requested.push(request.url());
    }
  });

  await serveElement(page);
  await page.goto("/chat");
  await page.locator("workchat-chat").waitFor();

  expect(requested).toEqual([`${CHAT_ORIGIN}/embed.js`]);
});
