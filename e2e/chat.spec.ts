import { expect, type Page, test } from "@playwright/test";

import { API_ORIGIN, CHAT_ORIGIN } from "./support/origins";
import {
  breakElement,
  REPLY,
  serveChat,
  serveElement,
  USAGE,
} from "./support/chat";

const SEED = "What did he do at the ingest layer?";

const composer = 'workchat-chat textarea[aria-label="Your question"]';

// The homepage's way into the chat: the one button in the page's content.
const openChat = (page: Page) => page.locator("main button").first().click();

// The homepage with the chat open on arrival — what the old /chat address
// redirects to (next.config.ts), and the shortest way to the chat in a test.
const CHAT = "/?chat=1";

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
    await page.goto(`/?about=${encodeURIComponent(SEED)}`);

    await expect(page.locator(composer)).toHaveValue(SEED);
  });

  test("hands the site's palette to the element", async ({ page }) => {
    await serveChat(page);
    await page.goto(CHAT);
    await page.locator("workchat-chat").waitFor();

    const palette = await page.evaluate(() => {
      const element = document.querySelector("workchat-chat")!;
      const inside = element.shadowRoot!.querySelector("*")!;
      const site = getComputedStyle(document.documentElement);

      const read = (style: CSSStyleDeclaration, name: string) =>
        style.getPropertyValue(name).trim();

      return {
        text: read(getComputedStyle(inside), "--chat-text"),
        bg: read(getComputedStyle(inside), "--chat-bg"),
        panel: read(getComputedStyle(inside), "--chat-panel"),
        siteText: read(site, "--text"),
      };
    });

    // Set on the element in styles/chat.css, not on :root. Inherited values lose
    // to the element's own `:host` declarations, so a palette handed over from
    // `:root` would arrive and change nothing.
    expect(palette.text).toBe(palette.siteText);
    // Its box and card let the window's glass and the glow under it through
    // (styles/chat.css), rather than painting a navy of their own.
    expect(palette.bg).toBe("transparent");
    expect(palette.panel).toBe("transparent");
  });

  test("is in the site's font, which it was never told", async ({ page }) => {
    await serveChat(page);
    await page.goto(CHAT);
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

  test("asks for the page frame: a band of its own, no card", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/");
    await openChat(page);
    await expect(page.locator(composer)).toBeVisible();

    await expect(
      page.locator("dialog.chat-dialog workchat-chat"),
    ).toHaveAttribute("frame", "page");
  });

  test("has no address of its own: /chat sends old links home, chat open, claim and all", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/chat?claim=OLD-LINK");

    // Home, the chat open over it, the claim handed over — and the address
    // clean of all of it.
    await expect(
      page.locator("dialog.chat-dialog workchat-chat"),
    ).toHaveAttribute("claim", "OLD-LINK");
    await expect(page).toHaveURL(/\/$/);
    await expect(
      page.getByRole("heading", { name: /nothing here/i }),
    ).toBeAttached();
  });

  test("leaves this document's height alone", async ({ page }) => {
    await serveChat(page);
    await page.goto(CHAT);
    await page.locator(composer).waitFor();

    // Standalone the chat measures the visual viewport and publishes
    // `--app-height` on its own <html>. Embedded it must not touch ours.
    await expect
      .poll(() =>
        page.evaluate(() =>
          document.documentElement.style.getPropertyValue("--app-height"),
        ),
      )
      .toBe("");
  });

  test("answers a question", async ({ page }) => {
    await serveChat(page);
    await page.goto(CHAT);

    await page.locator(composer).fill("What did he build?");
    await page.locator(composer).press("Enter");

    await expect(page.locator("workchat-chat").getByText(REPLY)).toBeVisible();
  });

  test("offers questions to start with, until the first is asked", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto(CHAT);

    // One press asks it, and then none are offered.
    const starters = page.locator('workchat-chat [part~="starter"]:visible');
    await starters.first().click();

    await expect(page.locator("workchat-chat").getByText(REPLY)).toBeVisible();
    await expect(starters).toHaveCount(0);
  });

  test("is working while it opens its session and writes a reply, and not otherwise", async ({
    page,
  }) => {
    await serveChat(page);

    // The reply held back until the test says, so there is a moment to look
    // at the element while it waits. Registered after serveChat, so it is
    // asked first, and hands the request on to the usual reply when let go.
    let release = () => {};
    const held = new Promise<void>((done) => (release = done));
    await page.route(`${API_ORIGIN}/chat/stream`, async (route) => {
      if (route.request().method() !== "OPTIONS") await held;
      await route.fallback();
    });

    await page.goto(CHAT);
    await page.locator(composer).waitFor();

    // The page selects the state in CSS (workchat's EMBED.md); this asks the
    // element the same question.
    const working = () =>
      page.evaluate(() =>
        document.querySelector("workchat-chat")!.matches(":state(working)"),
      );

    // Busy for a moment as it opens its session — the greeting's typing
    // dots — and then not, until something is asked. Waited for rather than
    // read once: how long the session takes is the element's business.
    await expect.poll(working).toBe(false);

    await page.locator(composer).fill("What did he build?");
    await page.locator(composer).press("Enter");
    await expect.poll(working).toBe(true);

    release();
    await expect(page.locator("workchat-chat").getByText(REPLY)).toBeVisible();
    await expect.poll(working).toBe(false);
  });

  test("lets the page draw round the box the question is typed in", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto(CHAT);
    await page.locator(composer).waitFor();

    // The element's one part (workchat's EMBED.md): the field's box, the
    // field's size and positioned, so what the page draws on it with
    // ::before lies on the field. And the page does draw on it: the ring
    // round the box (styles/chat.css).
    const box = await page.evaluate(() => {
      const root = document.querySelector("workchat-chat")!.shadowRoot!;
      const part = root.querySelector<HTMLElement>('[part~="composer"]');
      const field = root.querySelector("textarea")!;
      if (!part) return null;
      const a = part.getBoundingClientRect();
      const b = field.getBoundingClientRect();
      return {
        holdsField: part.contains(field),
        sameSize:
          Math.abs(a.width - b.width) < 1 && Math.abs(a.height - b.height) < 1,
        positioned: getComputedStyle(part).position !== "static",
        ring: getComputedStyle(part, "::before").content,
      };
    });

    expect(box).toEqual({
      holdsField: true,
      sameSize: true,
      positioned: true,
      ring: '""',
    });
  });

  test("sets a reply as text and raises the question, with no scrollbar", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto(CHAT);

    await page.locator(composer).fill("What did he build?");
    await page.locator(composer).press("Enter");
    await expect(page.locator("workchat-chat").getByText(REPLY)).toBeVisible();

    // Told to have no scrollbar, which reaches browsers `scrollbar-width`
    // does not (components/ChatDialog).
    await expect(page.locator("workchat-chat")).toHaveAttribute(
      "scrollbar",
      "none",
    );

    // Drawn on the element's parts (workchat's EMBED.md, styles/chat.css).
    const look = await page.evaluate(() => {
      const root = document.querySelector("workchat-chat")!.shadowRoot!;
      const style = (part: string) => {
        const all = root.querySelectorAll<HTMLElement>(`[part~="${part}"]`);
        return all.length ? getComputedStyle(all[all.length - 1]!) : null;
      };
      const reply = style("bot-bubble");
      const question = style("user-bubble");
      const transcript = style("transcript");
      return {
        replyPadding: reply?.paddingLeft,
        replyBackground: reply?.backgroundColor,
        questionEdge: question?.boxShadow,
        margin: transcript?.paddingLeft,
      };
    });

    expect(look).toEqual({
      replyPadding: "0px",
      replyBackground: "rgba(0, 0, 0, 0)",
      questionEdge: expect.stringContaining("inset"),
      margin: "16px",
    });
  });

  test("falls back to a link when the script never lands", async ({ page }) => {
    await breakElement(page);
    await page.goto(CHAT);

    await expect(page.getByText("The chat didn't load")).toBeVisible();
    await expect(
      page.getByRole("link", { name: "chat.mringdal.com" }),
    ).toHaveAttribute("href", CHAT_ORIGIN);
  });
});

/**
 * The chat window: state on the page, opened over whatever is showing, with
 * nothing in the address bar or the history.
 */
test.describe("the chat window", () => {
  test("opens over the page it was opened from", async ({ page }) => {
    await serveChat(page);
    await page.goto("/");
    await openChat(page);

    await expect(page.locator("dialog.chat-dialog")).toBeVisible();
    await expect(page).toHaveURL(/\/$/);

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
    await openChat(page);

    // The one event, crossing the shadow boundary and reaching the page.
    await expect
      .poll(() =>
        page.evaluate(() => (window as unknown as { usage: unknown }).usage),
      )
      .toEqual(USAGE);

    // And the dialog shows it, since the chat's own badge is left out.
    await expect(
      page
        .locator("dialog.chat-dialog")
        .getByText(`${USAGE.remaining} / ${USAGE.max} questions left`),
    ).toBeVisible();
  });

  test("has one header, the dialog's", async ({ page }) => {
    await serveChat(page);
    await page.goto("/");
    await openChat(page);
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
    await openChat(page);
    await expect(page.locator(composer)).toBeVisible();

    // Edge to edge, top to foot, once it has risen.
    await expect
      .poll(() => page.locator("dialog.chat-dialog").boundingBox())
      .toEqual({ x: 0, y: 0, width: 390, height: 844 });
  });

  test("opens with no ring on its way out, which Tab then reaches", async ({
    page,
  }) => {
    await serveChat(page);
    // By its address: no press first, which is when a browser shows the ring.
    await page.goto(CHAT);
    await expect(page.locator(composer)).toBeVisible();

    const dialog = page.locator("dialog.chat-dialog");
    const close = dialog.getByRole("button", { name: "Close chat" });

    await expect(dialog).toBeFocused();
    await expect(dialog).toHaveCSS("outline-style", "none");
    await expect(close).not.toBeFocused();

    await page.keyboard.press("Tab");
    await expect(close).toBeFocused();
    await expect(close.locator("span").first()).toHaveCSS(
      "outline-style",
      "solid",
    );
  });

  test("has a bare bar: the window's glass, no title to see", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/");
    await openChat(page);
    await expect(page.locator(composer)).toBeVisible();

    const header = page.locator("dialog.chat-dialog header");

    // No navy of its own: it is on the window's, the page's navy
    // (--bg: #1b2e42, styles/chat.css).
    await expect(header).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(page.locator("dialog.chat-dialog")).toHaveCSS(
      "background-color",
      "rgb(27, 46, 66)",
    );
    await expect(header.getByText("Support")).toHaveClass(/visually-hidden/);

    // What is left: the questions, and the way out.
    await expect(
      header.getByText(`${USAGE.remaining} / ${USAGE.max} questions left`),
    ).toBeVisible();
    await expect(
      header.getByRole("button", { name: "Close chat" }),
    ).toBeVisible();
  });

  test("on a phone, holds the page still under it, so the browser's toolbars do not move it", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await serveChat(page);
    await page.goto("/");

    const root = () =>
      page.evaluate(() => getComputedStyle(document.documentElement).overflow);

    expect(await root()).not.toBe("hidden");

    await openChat(page);
    const dialog = page.locator("dialog.chat-dialog");
    await expect(dialog).toBeVisible();

    // The page cannot scroll while the chat covers it, and a scroll that runs
    // out inside the chat stops there instead of carrying on into the page.
    expect(await root()).toBe("hidden");
    await expect(dialog).toHaveCSS("overscroll-behavior-y", "contain");

    // Held by its edges: it fills whatever is visible, taller or shorter.
    for (const height of [700, 844]) {
      await page.setViewportSize({ width: 390, height });
      await expect
        .poll(() => dialog.boundingBox())
        .toEqual({ x: 0, y: 0, width: 390, height });
    }

    // Closed, the page scrolls again.
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    expect(await root()).not.toBe("hidden");
  });

  test("on a wide screen, leaves the page scrolling under the corner window", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await serveChat(page);
    await page.goto("/");
    await openChat(page);
    await expect(page.locator("dialog.chat-dialog")).toBeVisible();

    expect(
      await page.evaluate(
        () => getComputedStyle(document.documentElement).overflow,
      ),
    ).not.toBe("hidden");
  });

  test("on a wide screen, rises as a window in the corner, the page still in use", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await serveChat(page);
    await page.goto("/");
    await openChat(page);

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

    await openChat(page);

    // The chat is where it is exchanged.
    await expect(
      page.locator("dialog.chat-dialog workchat-chat"),
    ).toHaveAttribute("claim", "CLAIM-1");

    await page.getByRole("button", { name: "Close chat" }).click();
    await expect(page.locator("dialog.chat-dialog")).toBeHidden();

    // Once. Spent by now, handing it over again would make the chat report
    // the link as used rather than resume the session it left behind.
    await openChat(page);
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

    await openChat(page);
    await expect(
      page.locator("dialog.chat-dialog workchat-chat"),
    ).not.toHaveAttribute("claim", /.*/);
  });

  test("closes on Escape", async ({ page }) => {
    await serveChat(page);
    await page.goto("/");
    await openChat(page);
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

    await openChat(page);
    await expect(page.locator("dialog.chat-dialog")).toBeVisible();
    await expect(footer).toBeHidden();

    await page.keyboard.press("Escape");
    await expect(footer).toBeVisible();
  });

  test("closes leaving the visitor where they were, on the page as they left it", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await serveChat(page);
    await page.goto("/");
    await openChat(page);

    const dialog = page.locator("dialog.chat-dialog");

    await expect(dialog).toBeVisible();

    // The corner window leaves the page in use: About, under the open chat.
    await page.getByRole("link", { name: "About" }).click();
    await expect(page).toHaveURL(/\/#about$/);

    // Closing changes nothing but the chat: the story stays, and so does the
    // address. Back from here is About's own entry, not the chat's.
    await page.getByRole("button", { name: "Close chat" }).click();

    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/#about$/);
    await expect(page.getByRole("region", { name: "Story" })).toBeVisible();

    // And it opens again from the story, from the bar's Support.
    await page
      .locator("header")
      .getByRole("button", { name: "Support", exact: true })
      .click();
    await expect(dialog).toBeVisible();
    await expect(page.getByRole("region", { name: "Story" })).toBeVisible();
  });

  test("closes from its button", async ({ page }) => {
    await serveChat(page);
    await page.goto("/");
    await openChat(page);
    await expect(page.locator("dialog.chat-dialog")).toBeVisible();

    await page.getByRole("button", { name: "Close chat" }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("dialog.chat-dialog")).toBeHidden();
  });
});

test("loads the element once, from the chat's own origin", async ({ page }) => {
  const requested: string[] = [];

  page.on("request", (request) => {
    if (request.url().endsWith("/embed.js")) {
      requested.push(request.url());
    }
  });

  await serveElement(page);
  await page.goto(CHAT);
  await page.locator("workchat-chat").waitFor();

  expect(requested).toEqual([`${CHAT_ORIGIN}/embed.js`]);
});
