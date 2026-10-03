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

  test("/chat has one header, the chat's bar, with the allowance in it", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/chat");
    await page.locator(composer).waitFor();

    const header = page.locator("main > header");

    await expect(
      header.getByRole("heading", { name: "Support" }),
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

  test("asks for the page frame, on /chat and in the window alike", async ({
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

    // The window is the whole screen under the site's bar, so no card there
    // either.
    await expect(
      page.locator("dialog.chat-dialog workchat-chat"),
    ).toHaveAttribute("frame", "page");
  });

  test("/chat has the homepage's bar, and its way out goes home", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/");
    const home = await page.locator("header").first().boundingBox();
    const homeLogo = await page.locator("header .logo").first().boundingBox();

    await page.goto("/chat");
    await page.locator(composer).waitFor();

    // Arrived at directly, the chat looks as it does opened from the page:
    // the same bar, the same height, the logo in the same place.
    expect((await page.locator("main > header").boundingBox())?.height).toBe(
      home?.height,
    );
    expect(await page.locator("main > header .logo").boundingBox()).toEqual(
      homeLogo,
    );

    await page.getByRole("link", { name: "Close chat" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(
      page.getByRole("heading", { name: /nothing here/i }),
    ).toBeVisible();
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
      page.getByRole("heading", { name: /nothing here/i }),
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

    // Named for a screen reader, though not shown.
    await expect(
      page
        .locator("dialog.chat-dialog")
        .getByRole("heading", { name: "Support" }),
    ).toHaveCount(1);

    // `header="none"`: the element renders no title of its own under it.
    await expect(
      page.locator("workchat-chat").getByRole("heading"),
    ).toHaveCount(0);
  });

  test("on a phone, fills the screen", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await serveChat(page);
    await page.goto("/");
    await page.locator(chatLink).click();
    await expect(page.locator(composer)).toBeVisible();

    // Edge to edge, top to foot, once it has risen.
    await expect
      .poll(() => page.locator("dialog.chat-dialog").boundingBox())
      .toEqual({ x: 0, y: 0, width: 390, height: 844 });
  });

  test("has a bare bar: no steel blue, no logo, no title to see", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/");
    await page.locator(chatLink).click();
    await expect(page.locator(composer)).toBeVisible();

    const header = page.locator("dialog.chat-dialog header");

    // On the chat's own navy, which the bar shows through.
    await expect(header).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(header.locator(".logo")).toHaveCount(0);
    await expect(header.getByText("Support")).toHaveClass(/sr-only/);

    // What is left: the questions, and the way out.
    await expect(
      header.getByText(`${USAGE.remaining} / ${USAGE.max} questions left`),
    ).toBeVisible();
    await expect(
      header.getByRole("button", { name: "Close chat" }),
    ).toBeVisible();
  });

  test("on a wide screen, rises as a window in the corner, the page still in use", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await serveChat(page);
    await page.goto("/");
    await page.locator(chatLink).click();

    const dialog = page.locator("dialog.chat-dialog");

    await expect(page.locator(composer)).toBeVisible();

    // Settled in the bottom right corner once it has risen, a gap from both
    // edges, much smaller than the screen.
    await expect
      .poll(async () => {
        const box = (await dialog.boundingBox())!;
        return Math.round(box.y + box.height);
      })
      .toBeLessThan(900);

    const box = (await dialog.boundingBox())!;

    expect(Math.round(box.x + box.width)).toBeLessThan(1440);
    expect(box.width).toBeLessThan(720);
    expect(box.height).toBeLessThan(900);

    // Not modal: the page around it still takes a press — About still swaps
    // in the story — and the chat stays open.
    await page.getByRole("link", { name: "About" }).click();
    await expect(page.getByRole("region", { name: "Story" })).toBeVisible();
    await expect(dialog).toBeVisible();
  });

  test("takes a claim link that lands on the homepage, and hands it over once", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/?claim=CLAIM-1");

    // The homepage, as any visit shows it, with the credential out of the
    // address bar straight away.
    await expect(
      page.getByRole("heading", { name: /nothing here/i }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/$/);

    const button = page.locator('main a[href^="/chat"]');

    await expect(button).toHaveAttribute("href", "/chat?claim=CLAIM-1");
    await button.click();

    // The chat is where it is exchanged.
    await expect(
      page.locator("dialog.chat-dialog workchat-chat"),
    ).toHaveAttribute("claim", "CLAIM-1");

    await page.getByRole("button", { name: "Close chat" }).click();
    await expect(page.locator("dialog.chat-dialog")).toBeHidden();

    // Once. Spent by now, handing it over again would make the chat report
    // the link as used rather than resume the session it left behind.
    await expect(button).toHaveAttribute("href", "/chat");
    await button.click();
    await expect(page.locator(composer)).toBeVisible();
    await expect(
      page.locator("dialog.chat-dialog workchat-chat"),
    ).not.toHaveAttribute("claim", /.*/);
  });

  test("clears an empty ?claim= from the homepage's address", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/?claim=&x=1");

    // Nothing to hand on, but no dangling `?claim=` left behind either, and
    // anything else in the address kept.
    await expect(page).toHaveURL(/\/\?x=1$/);
    await expect(page.locator('main a[href^="/chat"]')).toHaveAttribute(
      "href",
      "/chat",
    );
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

  test("on a phone, hides the page's footer while it is open", async ({
    page,
  }) => {
    // On a wide screen the chat is a window in the corner, and the footer
    // stays with the rest of the page.
    await page.setViewportSize({ width: 390, height: 844 });
    await serveChat(page);
    await page.goto("/");

    const footer = page.locator("footer.site-footer");

    await expect(footer).toBeVisible();

    await page.locator(chatLink).click();
    await expect(page.locator("dialog.chat-dialog")).toBeVisible();
    await expect(footer).toBeHidden();

    await page.keyboard.press("Escape");
    await expect(footer).toBeVisible();
  });

  test("closes to the page, not to /chat, after a link on the page was followed", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await serveChat(page);
    await page.goto("/");
    await page.locator(chatLink).click();

    const dialog = page.locator("dialog.chat-dialog");

    await expect(dialog).toBeVisible();

    // The corner window leaves the page in use: About, an entry of its own
    // in the history, under the open chat.
    await page.getByRole("link", { name: "About" }).click();
    await expect(page).toHaveURL(/\/chat#about$/);

    // Closing leaves for the page — where About took it — rather than going
    // back one entry, which would only undo About and stay on /chat.
    await page.getByRole("button", { name: "Close chat" }).click();

    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/#about$/);
    await expect(page.getByRole("region", { name: "Story" })).toBeVisible();

    // And, from the first screen again, the chat opens as before.
    await page.getByRole("link", { name: "Michael Ringdal" }).click();
    await page.locator(chatLink).click();
    await expect(dialog).toBeVisible();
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
