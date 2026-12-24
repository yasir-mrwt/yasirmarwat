import { expect, test } from "@playwright/test";

test("CTA hierarchy stays rounded, comfortable and aligned across viewports", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".contact-form")).toHaveAttribute(
    "data-ready",
    "true",
  );
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  await page.evaluate(() => document.fonts.ready);
  const mobile = page.viewportSize()!.width <= 700;
  const hero = page.locator(".hero-actions .pill");
  await expect(hero).toHaveCSS("font-size", mobile ? "11px" : "13px");
  await expect(hero).toHaveCSS("background-image", "none");
  await expect(hero).toHaveCSS("background-color", "rgb(245, 244, 239)");
  for (const selector of [
    ".about-links .pill",
    ".experience-head .pill",
    ".form-footer .pill",
    ".footer-intro .pill",
  ]) {
    const button = page.locator(selector);
    await expect(button).toHaveCSS("font-size", mobile ? "12px" : "13px");
    await expect(button).toHaveCSS("background-image", "none");
    await expect(button.locator(".arrow")).toHaveCSS(
      "width",
      mobile ? "28px" : "34px",
    );
    expect(
      await button.evaluate((el) => el.getBoundingClientRect().height),
    ).toBeGreaterThanOrEqual(44);
    expect(
      await button.evaluate((el) =>
        parseFloat(getComputedStyle(el).borderRadius),
      ),
    ).toBeGreaterThanOrEqual(100);
  }
  for (const selector of [
    ".about-links .text-link",
    ".contact-intro .text-link",
  ]) {
    const link = page.locator(selector);
    await expect(link).toHaveCSS("background-image", "none");
    await expect(link).toHaveCSS("border-radius", "0px");
    await expect(link.locator(".mobile-cta-arrow")).toHaveCSS(
      "background-color",
      "rgba(0, 0, 0, 0)",
    );
  }
  expect(
    await page
      .locator(".footer-intro .pill")
      .evaluate((el) =>
        Math.abs(
          el.getBoundingClientRect().left -
            el.parentElement!.getBoundingClientRect().left,
        ),
      ),
  ).toBeLessThan(1);
  await expect(page.locator(".experience-head .pill")).toHaveAttribute(
    "href",
    "/muhammad_yasir.pdf",
  );
  const reset = page.locator(".footercontrols .reset");
  expect(await reset.evaluate((el) => el.getBoundingClientRect().height)).toBe(
    mobile ? 36 : 32,
  );
  expect(
    await reset.evaluate(
      (el) =>
        el.getBoundingClientRect().height -
        2 * parseFloat(getComputedStyle(el, "::after").top),
    ),
  ).toBeGreaterThanOrEqual(44);
});
