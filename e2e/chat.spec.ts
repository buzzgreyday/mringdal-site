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

// The homepage's way into the chat, found by where it goes rather than what it
// says: the wording is copy, and changing it should not take five tests down.
// Exact, so the project cards' `/chat?about=` links do not match.
const chatLink = 'main a[href="/chat"]';

/**
 * The site's half of a contract it cannot pin a version of.
 *
 * Everything asserted here is something this repo does — loading the script,
 * gating on `whenDefined`, forwarding attributes, the event reaching the page,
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
        siteBg: read(site, "--bg"),
      };
    });

    // Set on the element in globals.css, not on :root. Inherited values lose
    // to the element's own `:host` declarations, so a palette handed over from
    // `:root` would arrive and change nothing.
    expect(palette.bg).toBe(palette.siteBg);
    expect(palette.panel).toBe(palette.siteBg);
  });

  test("is in the site's font, which it was never told", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/chat");
    await page.locator(composer).waitFor();

    const [chat, site] = await page.evaluate((selector) => {
      const element = document.querySelector("workchat-chat")!;
      const field = element.shadowRoot!.querySelector(
        selector.replace("workchat-chat ", ""),
      )!;

      return [
        getComputedStyle(field).fontFamily,
        getComputedStyle(document.body).fontFamily,
      ];
    }, composer);

    // Inherited, not configured: the site sets no --chat-font, and the
    // element's default is the page it sits in rather than a face of its own.
    expect(chat).toBe(site);
  });

  test("/chat has one header, the page's, with the allowance in it", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/chat");
    await page.locator(composer).waitFor();

    const header = page.locator("main > header");

    await expect(
      header.getByRole("heading", { name: "Ask about my work" }),
    ).toBeVisible();
    await expect(
      header.getByText(
        `${USAGE.remaining} / ${USAGE.max} questions left`,
      ),
    ).toBeVisible();
    await expect(
      page.locator("workchat-chat").getByRole("heading"),
    ).toHaveCount(0);
  });

  test("/chat asks for the page frame, the window for the card", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/chat");
    await page.locator(composer).waitFor();

    // A band of its own on /chat, as on chat.mringdal.com: no card.
    await expect(page.locator("workchat-chat")).toHaveAttribute(
      "frame",
      "page",
    );

    await page.goto("/");
    await page.locator(chatLink).click();
    await expect(page.locator(composer)).toBeVisible();

    // In the window, the card is the window, so the default stays.
    await expect(
      page.locator("dialog.chat-dialog workchat-chat"),
    ).not.toHaveAttribute("frame", /.*/);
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
 * slot intercepts it and renders the chat window over whatever was underneath.
 */
test.describe("the chat window", () => {
  test("opens over the page it was opened from", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/");
    await page.locator(chatLink).click();

    await expect(page).toHaveURL(/\/chat$/);
    await expect(page.locator("dialog.chat-dialog")).toBeVisible();

    // The homepage is still there behind it — that is the whole point of
    // intercepting rather than navigating.
    await expect(
      page.getByRole("heading", { name: "Michael Ringdal" }),
    ).toBeAttached();
  });

  test("hears what the element reports about the allowance", async ({
    page,
  }) => {
    // Listening from before the page loads: the element reports the
    // allowance as soon as its session opens, which can be before a listener
    // added after the click would exist.
    await page.addInitScript(() => {
      document.addEventListener("workchat-usage", (event) => {
        (window as unknown as { usage: unknown }).usage = (
          event as CustomEvent
        ).detail;
      });
    });
    await serveChat(page);
    await page.goto("/");
    await page.locator(chatLink).click();

    // The one event, crossing the shadow boundary and reaching the page.
    await expect
      .poll(() =>
        page.evaluate(
          () => (window as unknown as { usage: unknown }).usage,
        ),
      )
      .toEqual(USAGE);

    // And the dialog shows it, since the chat's own badge is left out.
    await expect(
      page.locator("dialog.chat-dialog").getByText(
        `${USAGE.remaining} / ${USAGE.max} questions left`,
      ),
    ).toBeVisible();
  });

  test("has one header, the dialog's", async ({ page }) => {
    await serveChat(page);
    await page.goto("/");
    await page.locator(chatLink).click();
    await expect(page.locator(composer)).toBeVisible();

    await expect(
      page
        .locator("dialog.chat-dialog")
        .getByRole("heading", { name: "Ask about my work" }),
    ).toBeVisible();

    // `header="none"`: the element renders no title of its own under it.
    await expect(
      page.locator("workchat-chat").getByRole("heading"),
    ).toHaveCount(0);
  });

  test("closes on Escape and goes back", async ({ page }) => {
    await serveChat(page);
    await page.goto("/");
    await page.locator(chatLink).click();
    await expect(page.locator("dialog.chat-dialog")).toBeVisible();

    // Escape reaches the host's <dialog> because the chat runs in this
    // document rather than a frame. Nothing forwards it.
    await page.keyboard.press("Escape");

    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("dialog.chat-dialog")).toBeHidden();
  });

  test("closes from its button and goes back", async ({ page }) => {
    await serveChat(page);
    await page.goto("/");
    await page.locator(chatLink).click();
    await expect(page.locator("dialog.chat-dialog")).toBeVisible();

    await page.getByRole("button", { name: "Close chat" }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("dialog.chat-dialog")).toBeHidden();
  });

  test("closes on a click outside it", async ({ page }) => {
    await serveChat(page);
    await page.goto("/");
    await page.locator(chatLink).click();
    await expect(page.locator(composer)).toBeVisible();

    // A click inside must not count: it reaches the dialog retargeted to the
    // element, and only the backdrop has the dialog itself as its target.
    await page.locator(composer).click();
    await expect(page.locator("dialog.chat-dialog")).toBeVisible();

    await page.mouse.click(5, 5);

    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("dialog.chat-dialog")).toBeHidden();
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
