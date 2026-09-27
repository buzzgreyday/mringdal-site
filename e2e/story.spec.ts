import { expect, test } from "@playwright/test";

import { serveChat } from "./support/chat";

/**
 * The story below the first screen: content/story/*.mdx, a part at a time.
 * Written against whatever parts are there — it counts them rather than
 * reading them — so changing the words never breaks it.
 */
test.describe("the story", () => {
  test("leaves the first screen exactly one screen tall", async ({ page }) => {
    await serveChat(page);
    await page.goto("/");

    // The first box ends exactly at the fold, whatever padding it has at
    // this width; the story starts below it.
    const fold = await page.evaluate(() => innerHeight);
    const first = await page.locator("main > div").first().boundingBox();
    const story = await page.getByRole("region", { name: "Story" }).boundingBox();

    expect(Math.round(first!.y + first!.height)).toBe(fold);
    expect(story!.y).toBeGreaterThanOrEqual(fold);
  });

  test("streams each part in when it is shown, one at a time", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/");

    const story = page.getByRole("region", { name: "Story" });
    const part = story.locator(".story-part");
    const next = story.getByRole("button", { name: "Next" });

    // Below the first screen, the first part waits to be seen before it
    // streams, rather than finishing where nobody is looking.
    await expect(part).toHaveAttribute("data-part", "0");
    await expect(part).toHaveAttribute("data-phase", "waiting");

    await story.scrollIntoViewIfNeeded();
    await expect(part).toHaveAttribute("data-phase", "streaming");

    let index = 0;

    for (;;) {
      // Streamed to the end: every word on, and the part done.
      await expect(part).toHaveAttribute("data-done", "", { timeout: 20_000 });
      await expect(part.locator(".w:not([data-on])")).toHaveCount(0);
      await expect(part.locator(".w").last()).toHaveCSS("opacity", "1");

      if ((await next.getAttribute("aria-disabled")) === "true") {
        break;
      }

      const before = await part.innerText();

      await next.click();
      index += 1;

      // The part before fades out and is gone; the next streams in its place.
      await expect(part).toHaveAttribute("data-part", String(index));
      await expect(part).toHaveCount(1);
      await expect(part).toHaveAttribute("data-phase", "streaming");
      expect(await part.innerText()).not.toBe(before);
    }

    // All of them. At the last, Next is still there but goes nowhere, and
    // keeps the focus it had rather than dropping it to the page.
    expect(index).toBeGreaterThan(0);
    await expect(next).toHaveAttribute("aria-disabled", "true");
    await expect(next).toBeFocused();
    // Forced: Playwright waits for an aria-disabled button to be enabled.
    await next.click({ force: true });
    await expect(part).toHaveAttribute("data-part", String(index));
  });

  test("goes back a part with Back, which the first part does not have", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/");

    const story = page.getByRole("region", { name: "Story" });
    const part = story.locator(".story-part");
    const back = story.getByRole("button", { name: "Back" });
    const next = story.getByRole("button", { name: "Next" });

    await story.scrollIntoViewIfNeeded();

    // Nothing before the first part.
    await expect(back).toHaveAttribute("aria-disabled", "true");
    // Forced: Playwright waits for an aria-disabled button to be enabled.
    await back.click({ force: true });
    await expect(part).toHaveAttribute("data-part", "0");

    const first = await part.innerText();

    await next.click();
    await expect(part).toHaveAttribute("data-part", "1");
    await expect(back).not.toHaveAttribute("aria-disabled");

    // Back again, and the first part streams in anew.
    await back.click();
    await expect(part).toHaveAttribute("data-part", "0");
    await expect(part).toHaveAttribute("data-phase", "streaming");
    await expect(part).toHaveAttribute("data-done", "", { timeout: 20_000 });
    expect(await part.innerText()).toBe(first);
    await expect(back).toHaveAttribute("aria-disabled", "true");
  });

  test("spans Back and Next across the box, the one last pressed at 60%", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await serveChat(page);
    await page.goto("/");

    const story = page.getByRole("region", { name: "Story" });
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

    const at = async () =>
      Number(await story.locator(".story-part").getAttribute("data-part"));
    const go = async (button: typeof next) => {
      const from = await at();

      await button.click();
      await expect(story.locator(".story-part")).not.toHaveAttribute(
        "data-part",
        String(from),
      );
    };

    // The first part: Next, the only way on, has the larger share.
    let now = await share();

    expect(now.left).toBe(0);
    expect(now.right).toBe(0);
    expect(now.next).toBeCloseTo(0.6, 2);

    // Forward, Next keeps it — to the last part, where Back, the only way on,
    // takes it.
    while ((await next.getAttribute("aria-disabled")) !== "true") {
      await go(next);

      const last = (await next.getAttribute("aria-disabled")) === "true";

      expect((await share()).next).toBeCloseTo(last ? 0.4 : 0.6, 2);
    }

    const lastPart = await at();

    now = await share();
    expect(now.left).toBe(0);
    expect(now.right).toBe(0);

    // Back, Back keeps it — until the first part, where Next takes it.
    while ((await back.getAttribute("aria-disabled")) !== "true") {
      await go(back);

      const first = (await at()) === 0;

      expect((await share()).next).toBeCloseTo(first ? 0.6 : 0.4, 2);
    }

    // And after going back, Next pressed again takes it again — wherever
    // that lands short of the end.
    if (lastPart >= 2) {
      await go(next);
      expect((await share()).next).toBeCloseTo(0.6, 2);
    }
  });

  test("puts Back and Next in coral at the foot of the gold box", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/");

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

  test("is pale gold with black text, 60% of the screen's height throughout", async ({
    page,
  }) => {
    await serveChat(page);
    await page.goto("/");

    const story = page.getByRole("region", { name: "Story" });
    const screen = await page.evaluate(() => innerHeight);

    // The identity gold, --identity: #e0cea1.
    await expect(story).toHaveCSS("background-color", "rgb(224, 206, 161)");
    await expect(story).toHaveCSS("color", "rgb(0, 0, 0)");

    await story.scrollIntoViewIfNeeded();

    for (let index = 0; ; index += 1) {
      const box = (await story.boundingBox())!;

      expect(Math.abs(box.height - screen * 0.6)).toBeLessThan(1);

      const next = story.getByRole("button", { name: "Next" });

      if ((await next.getAttribute("aria-disabled")) === "true") {
        break;
      }

      await next.click();
      await expect(story.locator(".story-part")).toHaveAttribute(
        "data-part",
        String(index + 1),
      );
    }
  });

  test("with reduced motion, nothing streams: the next part simply replaces the last", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await serveChat(page);
    await page.goto("/");

    const story = page.getByRole("region", { name: "Story" });
    const part = story.locator(".story-part");

    await story.scrollIntoViewIfNeeded();
    await expect(part).toHaveAttribute("data-phase", "still");
    await expect(part.locator(".w").last()).toHaveCSS("opacity", "1");

    await story.getByRole("button", { name: "Next" }).click();

    await expect(part).toHaveAttribute("data-part", "1");
    await expect(part).toHaveAttribute("data-phase", "still");
    await expect(part.locator(".w").first()).toHaveCSS("opacity", "1");
    await expect(part.locator(".w").last()).toHaveCSS("opacity", "1");
  });

  test("sets its headings like the headline: as large, as bold, in the page's navy", async ({
    page,
  }) => {
    // Reduced motion, so each part is whole at once: this is about size.
    await page.emulateMedia({ reducedMotion: "reduce" });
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

      const story = page.getByRole("region", { name: "Story" });
      const heading = story.locator(".story-part :is(h2, h3)").first();
      const next = story.getByRole("button", { name: "Next" });

      // Whichever part has the first heading.
      while (
        (await heading.count()) === 0 &&
        (await next.getAttribute("aria-disabled")) !== "true"
      ) {
        await next.click();
      }

      const headline = await page
        .getByRole("heading", { level: 1 })
        .evaluate((h1) => parseFloat(getComputedStyle(h1).fontSize));
      const size = await heading.evaluate((h) =>
        parseFloat(getComputedStyle(h).fontSize),
      );

      expect(
        Math.abs(size - headline),
        `${width}×${height}: heading ${size}px, headline ${headline}px`,
      ).toBeLessThan(0.5);

      // And set like it, turned around: bold, in the page's navy
      // (--bg: #1b2e42) on the story's gold.
      await expect(heading).toHaveCSS("font-weight", "800");
      await expect(heading).toHaveCSS("color", "rgb(27, 46, 66)");
    }
  });

  test("is as wide as the first screen above it", async ({ page }) => {
    await serveChat(page);
    await page.goto("/");

    const first = await page.locator("main > div").first().boundingBox();
    const story = await page.getByRole("region", { name: "Story" }).boundingBox();

    expect(story!.x).toBe(first!.x);
    expect(story!.width).toBe(first!.width);
  });
});
