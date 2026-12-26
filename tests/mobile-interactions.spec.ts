import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".contact-form")).toHaveAttribute(
    "data-ready",
    "true",
  );
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
});

test("mobile CTAs preserve hero proportions and capability controls are centered", async ({
  page,
}) => {
  const buttons = page.locator(
    ".hero-actions .pill,.about-links .pill,.experience-head .pill,.form-footer .pill,.footer-intro .pill",
  );
  await expect(buttons).toHaveCount(5);
  for (const button of await buttons.all()) {
    const hero = await button.evaluate((el) => Boolean(el.closest(".hero")));
    await expect(button).toHaveCSS("font-size", hero ? "11px" : "12px");
    await expect(button.locator(".arrow")).toHaveCSS(
      "width",
      hero ? "24px" : "28px",
    );
    expect(
      await button.evaluate((el) => el.getBoundingClientRect().height),
    ).toBeGreaterThanOrEqual(44);
  }
  const leftAligned = await page
    .locator(".footer-intro .pill")
    .evaluate((el) => {
      const b = el.getBoundingClientRect(),
        p = el.parentElement!.getBoundingClientRect();
      return Math.abs(b.left - p.left);
    });
  expect(leftAligned).toBeLessThan(1);
  const row = page.locator(".capability-row").first();
  await expect(row.locator(".circle-arrow")).toHaveCSS("width", "28px");
  expect(
    await row.evaluate((el) => {
      const r = el.getBoundingClientRect(),
        c = el.querySelector(".circle-arrow")!.getBoundingClientRect();
      return Math.abs(r.top + r.height / 2 - c.top - c.height / 2);
    }),
  ).toBeLessThan(1);
});

test("letter touch drag blocks scroll locally and releases scrolling", async ({
  page,
  browserName,
}) => {
  await page.evaluate(() =>
    scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "instant",
    }),
  );
  const letter = page.locator(".letter").nth(3),
    box = (await letter.boundingBox())!;
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2,
    start = await page.evaluate(() => scrollY);
  await expect(letter).toHaveCSS("touch-action", "none");
  if (browserName === "chromium") {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }],
    });
    for (let i = 1; i <= 4; i++) {
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: x + 4 * i, y: y + 10 * i }],
      });
      await page.waitForTimeout(30);
    }
    expect(await page.evaluate(() => scrollY)).toBe(start);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: 6, y: 220 }],
    });
    for (let i = 1; i <= 4; i++) {
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: 6, y: 220 + 30 * i }],
      });
      await page.waitForTimeout(30);
    }
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect
      .poll(() => page.evaluate(() => scrollY))
      .toBeLessThan(start - 20);
  } else {
    const current = (await letter.boundingBox())!;
    const x = current.x + current.width / 2,
      y = current.y + current.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 16, y + 35);
    expect(await page.evaluate(() => scrollY)).toBe(start);
    await page.mouse.up();
    // Playwright does not expose swipe/wheel input for mobile WebKit.
    await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
    await page.evaluate(() => scrollBy(0, -120));
    await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(start);
  }
});
