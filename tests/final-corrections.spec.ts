import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".principles-stage")).toHaveAttribute(
    "data-hold",
    "true",
  );
});

test("principles remain stationary while projects cover them, in both directions", async ({
  page,
}) => {
  const state = await page.locator(".principles-stage").evaluate((stage) => {
    const el = stage as HTMLElement;
    return {
      top: Number((el.firstElementChild as HTMLElement).dataset.origin),
      pin: parseFloat(el.style.getPropertyValue("--stage-pin")),
      hold: parseFloat(el.style.getPropertyValue("--hold-distance")),
      height: innerHeight,
    };
  });
  const start = state.top - state.pin + state.hold;
  for (const delta of [0, state.height * 0.35, 0]) {
    await page.evaluate(
      (y) => scrollTo({ top: y, behavior: "instant" }),
      start + delta,
    );
    await expect
      .poll(() =>
        page
          .locator("#principles")
          .evaluate((el) => Math.round(el.getBoundingClientRect().top)),
      )
      .toBe(Math.round(state.pin));
    const nextTop = await page
      .locator("#work")
      .evaluate((el) => el.getBoundingClientRect().top);
    expect(Math.abs(nextTop - (state.height - delta))).toBeLessThanOrEqual(1);
  }
});

test("phone compositions fit and project screenshots always use desktop assets", async ({
  page,
}) => {
  const usable = await page.evaluate(
    () => innerHeight - document.querySelector("header")!.clientHeight,
  );
  if (page.viewportSize()!.width <= 700) {
    expect(
      await page.locator("#about").evaluate((el) => el.scrollHeight),
    ).toBeLessThanOrEqual(usable + 1);
    expect(
      await page.locator("#footer").evaluate((el) => el.scrollHeight),
    ).toBeLessThanOrEqual(usable + 1);
  }
  await expect(page.locator(".project-cover source")).toHaveCount(0);
  await expect(page.locator(".project-cover img")).toHaveCount(5);
  const sources = await page
    .locator(".project-cover img")
    .evaluateAll((images) => images.map((el) => (el as HTMLImageElement).src));
  expect(
    sources.every((src) => decodeURIComponent(src).includes("-web.webp")),
  ).toBe(true);
  expect(
    await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue(
        "--font-manrope",
      ),
    ),
  ).not.toBe("");
});

test("mobile portrait, footer CTA and third principle card settle correctly", async ({
  page,
}) => {
  test.skip(page.viewportSize()!.width > 700, "Phone-only refinement");
  await expect(page.locator(".portrait img")).toHaveCSS(
    "object-fit",
    "contain",
  );
  const cta = page.locator(".footer-intro .pill");
  await expect(cta).toHaveCSS("font-size", "12px");
  expect(
    await cta.evaluate((el) => el.getBoundingClientRect().height),
  ).toBeGreaterThanOrEqual(44);
  const cards = page.locator(".principle-card");
  const state = await cards.nth(2).evaluate((el) => ({
    natural: el.getBoundingClientRect().top + scrollY,
    target: parseFloat(getComputedStyle(el).top),
  }));
  await page.evaluate(
    (y) => scrollTo({ top: y, behavior: "instant" }),
    state.natural - state.target,
  );
  await expect
    .poll(() =>
      cards.nth(2).evaluate((el) => Math.round(el.getBoundingClientRect().top)),
    )
    .toBe(Math.round(state.target));
  expect(
    await cards
      .nth(1)
      .evaluate((el) => Math.round(el.getBoundingClientRect().top)),
  ).toBe(Math.round(state.target - 8));
  expect(
    await cards.nth(2).evaluate((el) => {
      const r = el.getBoundingClientRect();
      return el.contains(
        document.elementFromPoint(r.left + r.width / 2, r.top + 20),
      );
    }),
  ).toBe(true);
  expect(
    await page
      .locator("#work")
      .evaluate((el) => el.getBoundingClientRect().top),
  ).toBeGreaterThanOrEqual(page.viewportSize()!.height - 1);
});
