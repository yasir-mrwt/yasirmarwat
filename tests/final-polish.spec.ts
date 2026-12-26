import { expect, test } from "@playwright/test";

test("opening plays on refresh, ignores stale storage and runs for either motion preference", async ({
  page,
}) => {
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem("ym-final-open", "1");
    } catch {}
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const loader = page.locator(".loader");
  await expect(loader).toBeVisible();
  await expect(loader.locator(".brand-logo")).toBeVisible();
  await expect(loader.locator(".sweep")).toHaveCSS(
    "animation-name",
    page.viewportSize()!.width <= 700 ? "ymSweepMobile" : "ymSweep",
  );
  await expect(loader).toBeHidden({ timeout: 4000 });
  await page
    .locator('.nav-actions a[href="#contact"]')
    .evaluate((link: HTMLAnchorElement) => link.click());
  await expect(loader).toBeHidden();
  await page.reload();
  await expect(loader).toBeVisible();
  await expect(loader).toBeHidden({ timeout: 4000 });
  await page.addInitScript(() =>
    Object.defineProperty(window, "sessionStorage", {
      get() {
        throw new DOMException("Storage unavailable", "SecurityError");
      },
    }),
  );
  await page.reload();
  await expect(loader).toBeVisible();
  await expect(loader).toBeHidden({ timeout: 4000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(loader).toBeHidden();
});

test("released footer letters settle, remain displaced and reset", async ({
  page,
  browserName,
}, testInfo) => {
  await page.goto("/");
  await expect(page.locator(".contact-form")).toHaveAttribute(
    "data-ready",
    "true",
  );
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  await page.evaluate(() =>
    scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "instant",
    }),
  );
  const letter = page.locator(".letter").nth(3);
  await expect(letter).toBeInViewport();
  const box = (await letter.boundingBox())!;
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  if (
    testInfo.project.name.startsWith("mobile") &&
    browserName === "chromium"
  ) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: x + 28, y: y - 8 }],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
  } else {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 28, y - 8, { steps: 4 });
    await page.mouse.up();
  }
  await page.waitForTimeout(800);
  const settled = await letter.getAttribute("style");
  expect(settled).not.toContain("translate(0px,0px)");
  await page.waitForTimeout(400);
  expect(await letter.getAttribute("style")).toBe(settled);
  await expect(page.locator(".footer-wordmark")).toHaveCSS(
    "overflow",
    "visible",
  );
  await expect(letter).toHaveCSS("touch-action", "none");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(0);
  await page.getByRole("button", { name: "Reset the wordmark" }).click();
  await expect
    .poll(() => letter.evaluate((el) => getComputedStyle(el).transform))
    .toBe("matrix(1, 0, 0, 1, 0, 0)");
});

test("contact form keeps readable compact mobile controls", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".contact-form")).toHaveAttribute(
    "data-ready",
    "true",
  );
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  if (page.viewportSize()!.width <= 700) {
    await expect(page.locator(".contact-form")).toHaveCSS("padding", "16px");
    await expect(page.locator("#contact-message")).toHaveCSS("height", "92px");
    await expect(page.locator("#contact-email")).toHaveCSS("font-size", "16px");
  } else {
    expect(
      await page
        .locator("#contact-message")
        .evaluate((el) => el.getBoundingClientRect().height),
    ).toBeGreaterThanOrEqual(130);
  }
});
