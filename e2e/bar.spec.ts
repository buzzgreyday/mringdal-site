import { expect, test } from "@playwright/test";

import { serveChat } from "./support/chat";

/**
 * The homepage's bar: held at the top of the screen, slid out of the way as
 * the page scrolls down and brought back as it scrolls up.
 */
test.describe("the bar", () => {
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
});
