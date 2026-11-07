import { expect, test } from "@playwright/test";

import { serveChat } from "./support/chat";

/**
 * The bar's links: in a row on a wide screen, behind a menu button on a phone.
 */
test.describe("the menu", () => {
  test("is a row of links in the bar on a wide screen", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await serveChat(page);
    await page.goto("/");

    const bar = page.locator("header").first();

    await expect(bar.getByRole("link", { name: "About" })).toBeVisible();

    // In the name's pale gold (--identity: #e0cea1).
    for (const item of [
      bar.getByRole("link", { name: "About" }),
      bar.getByRole("button", { name: "Support", exact: true }),
    ]) {
      await expect(item).toHaveCSS("color", "rgb(224, 206, 161)");
    }
    await expect(bar.getByRole("button", { name: "Support", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Menu" })).toBeHidden();
  });

  test("is behind a button on a phone, which drops the links down", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await serveChat(page);
    await page.goto("/");

    const menu = page.getByRole("button", { name: "Menu" });
    const about = page.getByRole("link", { name: "About" });

    // Closed: the button, and no links to see.
    await expect(menu).toBeVisible();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(about).toBeHidden();

    // Open: the links, under the bar, the bar's width.
    await menu.click();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    await expect(about).toBeVisible();
    await expect(page.getByRole("button", { name: "Support", exact: true })).toBeVisible();

    const bar = (await page.locator("header").first().boundingBox())!;
    const panel = (await page.locator(`#${await menu.getAttribute("aria-controls")}`.replace(/:/g, "\\:")).boundingBox())!;

    expect(Math.round(panel.y)).toBe(Math.round(bar.y + bar.height));
    expect(Math.round(panel.width)).toBe(390);

    // A link goes where it says, and closes the menu behind it.
    await about.click();
    await expect(page.getByRole("region", { name: "Story" })).toBeVisible();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(about).toBeHidden();
  });

  test("on a phone, closes on Escape, the button and a press elsewhere", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await serveChat(page);
    await page.goto("/");

    const menu = page.getByRole("button", { name: "Menu" });

    await menu.click();
    await page.keyboard.press("Escape");
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toBeFocused();

    await menu.click();
    await menu.click();
    await expect(menu).toHaveAttribute("aria-expanded", "false");

    // Elsewhere is the headline, below the open panel: plain text. At
    // (195, 600) the press landed on the support button and opened the chat
    // as well, which this test is not about.
    await menu.click();
    await page.mouse.click(195, 300);
    await expect(menu).toHaveAttribute("aria-expanded", "false");
  });

  test("on a phone, opens the chat from Support", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await serveChat(page);
    await page.goto("/");

    await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("button", { name: "Support", exact: true }).click();

    await expect(page.locator("dialog.chat-dialog")).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  });
});
