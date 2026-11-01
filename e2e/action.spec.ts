import { expect, test } from "@playwright/test";

/**
 * The coral button's looks live in `.button`, not in its components, so they
 * are checked here on the two places it is used.
 */
test.describe("the action button", () => {
  test("fills its row on the homepage, in the headline's face", async ({
    page,
  }) => {
    await page.goto("/");
    const button = page.getByRole("button", {
      name: "I want to talk with support",
    });

    await expect(button).toHaveCSS("border-radius", "14px");
    await expect(button).toHaveCSS("cursor", "pointer");
    await expect(button).toHaveCSS("font-weight", "800");
    await expect(button).toHaveCSS("font-family", /bebas/i);

    const row = (await button.locator("..").boundingBox())!;
    const box = (await button.boundingBox())!;
    expect(box.width).toBe(row.width);
  });

  test("fades where there is nowhere to go, and takes no hover", async ({
    page,
  }) => {
    await page.goto("/#about");
    const back = page.getByRole("button", { name: "Back" });

    await expect(back).toHaveAttribute("aria-disabled", "true");
    await expect(back).toHaveCSS("opacity", "0.4");
    await expect(back).toHaveCSS("cursor", "default");

    await back.hover();
    await expect(back).toHaveCSS("filter", "none");
  });
});
