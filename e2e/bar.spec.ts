import { expect, type Page, test } from "@playwright/test";

import { serveChat } from "./support/chat";

// A gesture's direction, dispatched rather than performed, so the page itself
// stays put — what is under test is which way the visitor means.
const wheel = (page: Page, deltaY: number) =>
  page.evaluate(
    (deltaY) =>
      document.body.dispatchEvent(
        new WheelEvent("wheel", { deltaY, bubbles: true }),
      ),
    deltaY,
  );

const swipe = (page: Page, from: number, to: number) =>
  page.evaluate(
    ({ from, to }) => {
      const at = (y: number) =>
        new Touch({ identifier: 1, target: document.body, clientX: 100, clientY: y });

      document.body.dispatchEvent(
        new TouchEvent("touchstart", { touches: [at(from)], bubbles: true }),
      );
      document.body.dispatchEvent(
        new TouchEvent("touchmove", { touches: [at(to)], bubbles: true }),
      );
    },
    { from, to },
  );

// Until the bar is as asked: a gesture made before the page has hydrated is
// heard by nobody, so it is made again until something is listening.
const until = (
  page: Page,
  gesture: () => Promise<unknown>,
  hidden: boolean,
) =>
  expect
    .poll(async () => {
      await gesture();
      return page.locator(".hiding-bar").getAttribute("data-hidden");
    })
    .toBe(hidden ? "true" : null);

/**
 * The homepage's bar: held at the top of the screen, slid out of the way as
 * the page scrolls down and brought back as it scrolls up.
 */
test.describe("the bar", () => {
  test("still hides after the menu was opened and closed by touch", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();

    await serveChat(page);
    await page.goto("/");

    const bar = page.locator(".hiding-bar");
    const menu = page.getByRole("button", { name: "Menu" });

    // Opened, then closed by a touch on the page: on the headline, plain
    // text, rather than on the support button, which opened the chat too.
    await menu.tap();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    await page.touchscreen.tap(195, 300);
    await expect(menu).toHaveAttribute("aria-expanded", "false");

    // The tap left the menu button focused. A swipe up still slides the bar
    // away: a focus no keyboard put there is no reason to keep it.
    await until(page, () => swipe(page, 600, 300), true);
    await expect
      .poll(async () => (await bar.boundingBox())!.y)
      .toBeLessThan(-(await bar.boundingBox())!.height + 1);

    await context.close();
  });

  test("hides scrolling down and comes back scrolling up", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/");

    const bar = page.locator(".hiding-bar");
    const top = async () => (await bar.boundingBox())!.y;

    // At the top, there.
    expect(await top()).toBe(0);

    // Down past the first screen, to the footer: slid up out of sight.
    await page.mouse.wheel(0, 400);
    await expect.poll(() => top()).toBeLessThanOrEqual(
      -(await bar.boundingBox())!.height + 1,
    );

    // Up a little, still short of the top: back in full.
    await page.evaluate(() => window.scrollBy(0, -10));
    await expect.poll(() => top()).toBe(0);
  });

  test("floats on the page's navy: no band of its own, no line under it", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/");

    const bar = page.locator("header").first();
    const navy = "rgb(27, 46, 66)";

    await expect(bar).toHaveCSS("background-color", navy);
    await expect(page.locator("body")).toHaveCSS("background-color", navy);
    await expect(bar).toHaveCSS("border-bottom-width", "0px");

    // Not drawn under a status bar or notch: DuckDuckGo on Android reports
    // the status bar as a top inset even with the page below it, which
    // padded a blank row above the bar.
    await expect(page.locator('meta[name="viewport"]')).not.toHaveAttribute(
      "content",
      /viewport-fit/,
    );

    // And the phone's toolbar follows it.
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
      "content",
      "#1b2e42",
    );
  });

  test("carries the name, not the mark, which is the browser tab's alone", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/");

    await expect(page.locator("header").first()).toContainText(/michael ringdal/i);
    await expect(page.locator(".logo")).toHaveCount(0);

    // The mark, as the tab's icon: an SVG, and no default favicon beside it.
    const icon = page.locator('link[rel="icon"]');

    await expect(icon).toHaveCount(1);
    await expect(icon).toHaveAttribute("type", "image/svg+xml");

    const response = await page.request.get((await icon.getAttribute("href"))!);

    expect(response.ok()).toBe(true);
    expect(await response.text()).toContain("#e0876a");
  });

  test("comes back for a keyboard's focus", async ({ page }) => {
    await serveChat(page);
    await page.goto("/");

    const bar = page.locator(".hiding-bar");

    await until(page, () => wheel(page, 100), true);
    await expect.poll(async () => (await bar.boundingBox())!.y).toBeLessThan(0);

    // Tab lands on the name, the bar's first link: the bar slides back so
    // the focus is never out of sight.
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Michael Ringdal" })).toBeFocused();
    await expect.poll(async () => (await bar.boundingBox())!.y).toBe(0);
  });

  test("follows the way the visitor scrolls, where the page cannot move", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/");

    await until(page, () => wheel(page, 100), true);
    await until(page, () => wheel(page, -100), false);

    // A finger up the screen scrolls down; down the screen, up.
    await until(page, () => swipe(page, 500, 300), true);
    await until(page, () => swipe(page, 300, 500), false);

    expect(await page.evaluate(() => scrollY)).toBe(0);
  });
});
