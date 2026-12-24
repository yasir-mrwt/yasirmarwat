import { expect, test } from "@playwright/test";

test("the complete page remains readable without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  await expect(page.locator(".scene").first()).toHaveCSS(
    "position",
    "relative",
  );
  await expect(
    page.getByRole("heading", { name: "InflowAPM", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".loader")).toBeHidden();
  await context.close();
});

test("an open mobile menu closes when resizing to desktop", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await expect(page.locator("#mobile-navigation")).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator("#mobile-navigation")).toBeHidden();
  await expect(page.locator("body")).not.toHaveClass(/menu-open/);
});
