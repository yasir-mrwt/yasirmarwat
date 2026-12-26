import { expect, test } from "@playwright/test";

const sizes = [
  [320, 700],
  [375, 812],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 900],
  [1440, 900],
] as const;

for (const [width, height] of sizes) {
  test(`stable overlapping scenes, idle comet and letters at ${width}px`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(page.locator(".loader")).toBeHidden({ timeout: 5000 });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("#intro")).toHaveAttribute("data-origin", /\d/);

    const canvas = page.locator("#home canvas");
    await expect(canvas).toHaveCSS("z-index", "0");
    const pixels = () =>
      canvas.evaluate((el) => {
        const c = el as HTMLCanvasElement;
        const ctx = c.getContext("2d")!;
        const data = ctx.getImageData(0, 0, c.width, c.height * 0.75).data;
        let bright = 0;
        for (let i = 3; i < data.length; i += 4) if (data[i] > 100) bright++;
        return bright;
      });
    await expect.poll(pixels).toBeGreaterThan(20);
    const before = await canvas.evaluate((el) =>
      (el as HTMLCanvasElement).toDataURL(),
    );
    await expect
      .poll(() =>
        canvas.evaluate((el) => (el as HTMLCanvasElement).toDataURL()),
      )
      .not.toBe(before);
    await expect(page.locator(".roll")).toHaveCSS("overflow", "hidden");
    const rows = await page
      .locator(".roll-track > span")
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
    expect(Math.max(...rows) - Math.min(...rows)).toBeLessThan(0.1);
    await expect(page.locator(".roll-track")).not.toHaveCSS(
      "transform",
      "none",
    );
    const text = await page.locator("main,header").allTextContents();
    expect(text.join("")).not.toMatch(/[↗↘↓↑×↺]/);
    expect(await page.locator("svg.action-icon").count()).toBeGreaterThan(20);

    for (const id of [
      "intro",
      "principles",
      "work",
      "expertise",
      "about",
      "experience",
      "contact",
    ]) {
      const state = await page.locator(`#${id}`).evaluate((el) => {
        const e = el as HTMLElement;
        return {
          origin: Number(e.dataset.origin),
          pin: parseFloat(e.style.getPropertyValue("--pin")),
          hold: parseFloat(e.style.marginBottom) || 0,
        };
      });
      const resting = state.origin - state.pin + state.hold;
      for (const delta of [0, height * 0.3, 0]) {
        await page.evaluate(
          (y) => scrollTo({ top: y, behavior: "instant" }),
          resting + delta,
        );
        await expect
          .poll(() =>
            page
              .locator(`#${id}`)
              .evaluate(
                (el, pin) => Math.abs(el.getBoundingClientRect().top - pin),
                state.pin,
              ),
          )
          .toBeLessThanOrEqual(1);
      }
      if (width <= 1024 && (id === "principles" || id === "work")) {
        const group = page.locator(
          `#${id} .${id === "work" ? "project" : "principle"}-grid`,
        );
        if (!(await group.evaluate((el) => el.classList.contains("unstack")))) {
          const cards = group.locator(".stack-card");
          const positions = await cards.evaluateAll((els) =>
            els.map((el) => ({
              top: el.getBoundingClientRect().top,
              target: parseFloat(getComputedStyle(el).top),
              h: el.getBoundingClientRect().height,
            })),
          );
          for (const card of positions)
            expect(Math.abs(card.top - card.target)).toBeLessThanOrEqual(1);
          expect(
            Math.max(...positions.map((p) => p.h)) -
              Math.min(...positions.map((p) => p.h)),
          ).toBeLessThan(1);
        }
      }
    }

    await page.evaluate(() =>
      scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: "instant",
      }),
    );
    const footer = page.locator("#footer");
    const settled = await footer.evaluate((el) => ({
      top: el.getBoundingClientRect().top,
      bottom: el.getBoundingClientRect().bottom,
      h: (el as HTMLElement).offsetHeight,
      nav: document.querySelector("header")!.clientHeight,
    }));
    expect(Math.abs(settled.bottom - height)).toBeLessThanOrEqual(1);
    expect(
      Math.abs(settled.top - Math.min(settled.nav, height - settled.h)),
    ).toBeLessThanOrEqual(1);
    await expect(
      page.getByRole("button", { name: "Reset the wordmark" }),
    ).toBeInViewport();
    await expect
      .poll(() =>
        page
          .locator("#footer canvas")
          .evaluate((el) => (el as HTMLCanvasElement).width),
      )
      .toBeGreaterThan(0);
    const letter = page.locator(".letter").nth(3);
    await letter.tap();
    await expect
      .poll(() =>
        letter.evaluate(
          (el) => new DOMMatrix(getComputedStyle(el).transform).m42,
        ),
      )
      .toBeLessThan(-10);
    await expect
      .poll(() =>
        letter.evaluate(
          (el) => new DOMMatrix(getComputedStyle(el).transform).m42,
        ),
      )
      .toBeCloseTo(0, 1);
    await page.getByRole("button", { name: "Reset the wordmark" }).click();
    await expect(letter).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(1);

    // Simulate viewport changes; this does not emulate physical Safari toolbar behavior.
    await page.setViewportSize({ width, height: height + 80 });
    await page.evaluate(() =>
      scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: "instant",
      }),
    );
    await expect
      .poll(() =>
        footer.evaluate(
          (el, h) => Math.abs(el.getBoundingClientRect().bottom - h),
          height + 80,
        ),
      )
      .toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
}

test("device motion preferences retain the full animation experience", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".loader")).toBeHidden();
  await expect(page.locator("#home")).toHaveCSS("position", "sticky");
  const canvas = page.locator("#home canvas");
  await expect
    .poll(() => canvas.evaluate((el) => (el as HTMLCanvasElement).width))
    .toBeGreaterThan(0);
  const frame = await canvas.evaluate((el) =>
    (el as HTMLCanvasElement).toDataURL(),
  );
  await expect
    .poll(() => canvas.evaluate((el) => (el as HTMLCanvasElement).toDataURL()))
    .not.toBe(frame);
  await page.locator("#footer").evaluate((el) => el.scrollIntoView());
  await expect(
    page.getByRole("button", { name: "Reset the wordmark" }),
  ).toBeInViewport();
});
