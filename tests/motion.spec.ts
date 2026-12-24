import { expect, test } from "@playwright/test";

test("opening runs once, rolling headline and comet remain live", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 5000 });
  await expect(page.locator(".roll-track")).not.toHaveCSS("transform", "none", {
    timeout: 5000,
  });
  const canvas = page.locator("#home canvas");
  await expect
    .poll(() =>
      canvas.evaluate((element) => (element as HTMLCanvasElement).width),
    )
    .toBeGreaterThan(0);
  const before = await canvas.evaluate((element) =>
    (element as HTMLCanvasElement).toDataURL(),
  );
  await page.mouse.move(170, 180);
  await expect
    .poll(() =>
      canvas.evaluate((element) => (element as HTMLCanvasElement).toDataURL()),
    )
    .not.toBe(before);
  await page.reload();
  await expect(page.locator(".loader")).toBeHidden();
  expect(errors).toEqual([]);
});

test("scroll surfaces, footer reset and reduced motion preserve content", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 5000 });
  await page
    .locator("#contact")
    .evaluate((element) => element.scrollIntoView());
  await expect(page.locator(".site-nav")).toHaveAttribute(
    "data-active",
    "contact",
  );
  await expect(page.locator(".site-nav")).toHaveCSS("color", "rgb(16, 21, 18)");
  await page.locator("#footer").evaluate((element) => element.scrollIntoView());
  await expect(page.locator(".site-nav")).toHaveAttribute(
    "data-active",
    "footer",
  );
  const letter = page.locator(".letter").first();
  await letter.scrollIntoViewIfNeeded();
  const box = await letter.boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(
      box.x + box.width / 2 + 25,
      box.y + box.height / 2 + 15,
    );
    await page.mouse.up();
  }
  await page.getByRole("button", { name: "Reset the wordmark" }).click();
  await expect
    .poll(() => letter.evaluate((el) => getComputedStyle(el).transform))
    .toBe("matrix(1, 0, 0, 1, 0, 0)");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.locator(".loader")).toBeHidden();
  await expect(page.locator(".scene").first()).toHaveCSS(
    "position",
    "relative",
  );
  await expect(page.locator(".statement")).toContainText("A great interface");
});
