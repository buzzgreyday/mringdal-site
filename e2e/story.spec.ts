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
    const next = story.getByRole("button", { name: "Continue" });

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

      if (!(await next.isVisible())) {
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

    // All of them, and no button once there is nothing more. Focus went to
    // the last part rather than back to the page with the button.
    expect(index).toBeGreaterThan(0);
    await expect(next).toHaveCount(0);
    await expect(part).toBeFocused();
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

      const next = story.getByRole("button", { name: "Continue" });

      if (!(await next.isVisible())) {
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

    await story.getByRole("button", { name: "Continue" }).click();

    await expect(part).toHaveAttribute("data-part", "1");
    await expect(part).toHaveAttribute("data-phase", "still");
    await expect(part.locator(".w").first()).toHaveCSS("opacity", "1");
    await expect(part.locator(".w").last()).toHaveCSS("opacity", "1");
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
