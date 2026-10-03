import { expect, type Page, test } from "@playwright/test";

import { serveChat } from "./support/chat";

/**
 * The story: content/story/01.mdx, its one part, in place of the first
 * screen once About in the bar is pressed. Written against however many
 * pages the part runs to — it counts them rather than reading them — so
 * changing the words never breaks it.
 */

/**
 * Presses About in the bar, which swaps the first screen for the story — from
 * the menu on a phone, where the bar's links are behind it.
 */
async function openAbout(page: Page) {
  const menu = page.getByRole("button", { name: "Menu" });

  if (await menu.isVisible()) {
    await menu.click();
  }

  await page.getByRole("link", { name: "About" }).click();
  await expect(page.getByRole("region", { name: "Story" })).toBeVisible();
}

test.describe("the story", () => {
  test("takes the first screen's place when About is pressed", async ({ page }) => {
    await serveChat(page);
    await page.goto("/");

    // The first box ends exactly at the fold, whatever padding it has at
    // this width, and the story is not shown.
    const fold = await page.evaluate(() => innerHeight);
    const firstScreen = page.locator("main > div").first();
    const region = page.getByRole("region", { name: "Story" });
    const first = await firstScreen.boundingBox();

    expect(Math.round(first!.y + first!.height)).toBe(fold);
    await expect(region).toBeHidden();

    // About swaps the one for the other: the story in the first screen's
    // place, its foot one padding above the fold, nothing to scroll to.
    await openAbout(page);
    await expect(firstScreen).toBeHidden();

    const story = await region.boundingBox();
    const pad = await page.evaluate(() =>
      parseFloat(
        getComputedStyle(document.querySelector("main")!).getPropertyValue(
          "--first-pad",
        ),
      ) * parseFloat(getComputedStyle(document.documentElement).fontSize),
    );

    expect(Math.round(story!.y + story!.height + pad)).toBe(fold);
    expect(await page.evaluate(() => scrollY)).toBe(0);

    // The name in the bar brings the first screen back.
    await page.getByRole("link", { name: "Michael Ringdal" }).click();
    await expect(firstScreen).toBeVisible();
    await expect(region).toBeHidden();
  });

  test("shows the one part whole, a page at a time", async ({ page }) => {
    await serveChat(page);
    await page.goto("/");
    await openAbout(page);

    const story = page.getByRole("region", { name: "Story" });
    const part = story.locator(".story-part[data-part]");
    const back = story.getByRole("button", { name: "Back" });
    const next = story.getByRole("button", { name: "Next" });

    // One part, and nothing before it.
    await expect(part).toHaveAttribute("data-part", "0");
    await expect(back).toHaveAttribute("aria-disabled", "true");

    let pages = 0;

    for (;;) {
      // There at once, nothing fading in.
      await expect(part.locator(".w:not([data-gone])").first()).toBeVisible();
      await expect(part.locator(".w").first()).toHaveCSS("opacity", "1");

      if ((await next.getAttribute("aria-disabled")) === "true") {
        break;
      }

      // Longer than the box on a wide screen: Next turns its page, and it
      // is still the one part.
      const before = await part.innerText();

      await next.click();
      pages += 1;

      await expect(part).toHaveAttribute("data-part", "0");
      await expect(part).toHaveCount(1);
      expect(await part.innerText()).not.toBe(before);
    }

    // At the end, Next is still there but goes nowhere — and, pressed to
    // get there, keeps the focus it had rather than dropping it to the page.
    await expect(next).toHaveAttribute("aria-disabled", "true");

    if (pages > 0) {
      await expect(next).toBeFocused();
    }

    const last = await part.innerText();

    // Forced: Playwright waits for an aria-disabled button to be enabled.
    await next.click({ force: true });
    await expect(part).toHaveAttribute("data-part", "0");
    expect(await part.innerText()).toBe(last);
  });

  test("on a phone, goes on over pages rather than scrolling", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await serveChat(page);
    await page.goto("/");
    await openAbout(page);

    const story = page.getByRole("region", { name: "Story" });
    const part = story.locator(".story-part[data-part]");
    const next = story.getByRole("button", { name: "Next" });

    // Every word shown ends inside the column; nothing runs past its foot to
    // be scrolled to. (Its top is not asked: the headings' tight leading
    // lets their glyph boxes stand above the first line, by design.) How
    // many are shown, too.
    const shown = () =>
      part.evaluate((element) => {
        const column = element.parentElement!.getBoundingClientRect();
        const words = Array.from(element.querySelectorAll<HTMLElement>(".w"))
          .map((word) => word.getBoundingClientRect())
          .filter((box) => box.height > 0);

        return {
          count: words.length,
          inside: words.every((box) => box.bottom <= column.bottom + 1),
        };
      });

    let pages = 1;
    let seen = 0;

    for (;;) {
      const now = await shown();

      expect(now.count).toBeGreaterThan(0);
      expect(now.inside).toBe(true);
      seen += now.count;

      if ((await next.getAttribute("aria-disabled")) === "true") {
        break;
      }

      const before = await part.innerText();

      await next.click();
      await expect.poll(() => part.innerText()).not.toBe(before);
      pages += 1;
    }

    // The story is longer than a phone's box, so it took more than one
    // page — and between them, every word once.
    expect(pages).toBeGreaterThan(1);
    expect(seen).toBe(await part.locator(".w").count());
  });

  test("goes nowhere with Back from the start of the part", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/");
    await openAbout(page);

    const story = page.getByRole("region", { name: "Story" });
    const part = story.locator(".story-part[data-part]");
    const back = story.getByRole("button", { name: "Back" });
    const next = story.getByRole("button", { name: "Next" });

    const first = await part.innerText();

    // Nothing before the start.
    await expect(back).toHaveAttribute("aria-disabled", "true");
    // Forced: Playwright waits for an aria-disabled button to be enabled.
    await back.click({ force: true });
    await expect(part).toHaveAttribute("data-part", "0");
    expect(await part.innerText()).toBe(first);

    // A part longer than the box: Back from its next page brings the first
    // back as it was.
    if ((await next.getAttribute("aria-disabled")) !== "true") {
      await next.click();
      await expect(back).not.toHaveAttribute("aria-disabled");

      await back.click();
      await expect(back).toHaveAttribute("aria-disabled", "true");
      expect(await part.innerText()).toBe(first);
    }
  });

  test("spans Back and Next across the box, the one last pressed at 60%", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await serveChat(page);
    await page.goto("/");
    await openAbout(page);

    const story = page.getByRole("region", { name: "Story" });
    const part = story.locator(".story-part[data-part]");
    const back = story.getByRole("button", { name: "Back" });
    const next = story.getByRole("button", { name: "Next" });
    const text = story.locator(".story");

    const share = async () => {
      const area = (await text.boundingBox())!;
      const b = (await back.boundingBox())!;
      const n = (await next.boundingBox())!;

      return {
        // The two fill the box inside its padding, edge to edge.
        left: Math.round(b.x - area.x),
        right: Math.round(area.x + area.width - (n.x + n.width)),
        next: n.width / (b.width + n.width),
      };
    };

    const atEnd = async () =>
      (await next.getAttribute("aria-disabled")) === "true";
    const go = async (button: typeof next) => {
      const from = await part.innerText();

      await button.click();
      await expect.poll(() => part.innerText()).not.toBe(from);
    };

    // The start: Next, the only way on, has the larger share — unless the
    // part fits one page, and the start is the end too: then the end wins,
    // and Back has it.
    let now = await share();

    expect(now.left).toBe(0);
    expect(now.right).toBe(0);
    expect(now.next).toBeCloseTo((await atEnd()) ? 0.4 : 0.6, 2);

    // Forward a page at a time, Next keeps it — to the last page, where
    // Back, the only way on, takes it.
    let pages = 0;

    while (!(await atEnd())) {
      await go(next);
      pages += 1;

      expect((await share()).next).toBeCloseTo((await atEnd()) ? 0.4 : 0.6, 2);
    }

    now = await share();
    expect(now.left).toBe(0);
    expect(now.right).toBe(0);

    // Back, Back keeps it — until the first page, where Next takes it.
    while ((await back.getAttribute("aria-disabled")) !== "true") {
      await go(back);

      const first = (await back.getAttribute("aria-disabled")) === "true";

      expect((await share()).next).toBeCloseTo(first ? 0.6 : 0.4, 2);
    }

    // And after going back, Next pressed again takes it again — wherever
    // that lands short of the end.
    if (pages >= 2) {
      await go(next);
      expect((await share()).next).toBeCloseTo(0.6, 2);
    }
  });

  test("puts Back and Next in coral at the foot of the gold box", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/");
    await openAbout(page);

    const story = page.getByRole("region", { name: "Story" });
    const box = (await story.boundingBox())!;

    for (const name of ["Back", "Next"]) {
      const button = story.getByRole("button", { name });
      const place = (await button.boundingBox())!;

      // --action: #e0876a, with the navy on it.
      await expect(button).toHaveCSS("background-color", "rgb(224, 135, 106)");
      await expect(button).toHaveCSS("color", "rgb(27, 46, 66)");
      // Inside the box, in its bottom quarter.
      expect(place.y + place.height).toBeLessThanOrEqual(box.y + box.height);
      expect(place.y).toBeGreaterThan(box.y + box.height * 0.75);
    }
  });

  test("is pale gold with black text, the same height throughout", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/");
    await openAbout(page);

    const story = page.getByRole("region", { name: "Story" });
    const height = (await story.boundingBox())!.height;

    // The identity gold, --identity: #e0cea1.
    await expect(story).toHaveCSS("background-color", "rgb(224, 206, 161)");
    await expect(story).toHaveCSS("color", "rgb(0, 0, 0)");

    await story.scrollIntoViewIfNeeded();

    const part = story.locator(".story-part[data-part]");

    for (;;) {
      const box = (await story.boundingBox())!;

      expect(Math.abs(box.height - height)).toBeLessThan(1);

      const next = story.getByRole("button", { name: "Next" });

      if ((await next.getAttribute("aria-disabled")) === "true") {
        break;
      }

      // The part's next page.
      const before = await part.innerText();

      await next.click();
      await expect.poll(() => part.innerText()).not.toBe(before);
    }
  });

  test("sets its headings like the headline: as large, as bold, in steel blue italic", async ({
    page,
  }) => {
    await serveChat(page);

    // Desktop, tablet landscape and portrait, and two phones: the headline
    // is sized by its cell's width and height both, and on a phone by a
    // different rule, so each is a different case.
    const screens: Array<[number, number]> = [
      [1440, 900],
      [1024, 768],
      [820, 1180],
      [390, 844],
      [360, 640],
    ];

    for (const [width, height] of screens) {
      await page.setViewportSize({ width, height });
      await page.goto("/");

      // Measured before About: hidden behind the story, the headline's cell
      // has no size to set it by.
      const headline = await page
        .getByRole("heading", { level: 1 })
        .evaluate((h1) => parseFloat(getComputedStyle(h1).fontSize));

      await openAbout(page);

      const story = page.getByRole("region", { name: "Story" });
      const heading = story.locator(".story-part :is(h2, h3)").first();
      const next = story.getByRole("button", { name: "Next" });

      // Whichever page has the first heading.
      while (
        (await heading.count()) === 0 &&
        (await next.getAttribute("aria-disabled")) !== "true"
      ) {
        await next.click();
      }

      const size = await heading.evaluate((h) =>
        parseFloat(getComputedStyle(h).fontSize),
      );

      expect(
        Math.abs(size - headline),
        `${width}×${height}: heading ${size}px, headline ${headline}px`,
      ).toBeLessThan(0.5);

      // And set like it, but its own: bold and italic, in the bar's steel
      // blue (--frame: #547792) on the story's gold.
      await expect(heading).toHaveCSS("font-weight", "800");
      await expect(heading).toHaveCSS("font-style", "italic");
      await expect(heading).toHaveCSS("color", "rgb(84, 119, 146)");
    }
  });

  test("is as wide as the first screen it replaces", async ({ page }) => {
    await serveChat(page);
    await page.goto("/");

    const first = await page.locator("main > div").first().boundingBox();

    await openAbout(page);

    const story = await page.getByRole("region", { name: "Story" }).boundingBox();

    expect(story!.x).toBe(first!.x);
    expect(story!.width).toBe(first!.width);
  });
});
