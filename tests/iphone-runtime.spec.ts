import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

async function hydrated(page: Page) {
  await page.goto("/");
  // A hidden server-rendered loader does not prove that React hydrated.
  await expect(page.locator(".contact-form")).toHaveAttribute(
    "data-ready",
    "true",
    { timeout: 15000 },
  );
  await expect(page.locator("html")).toHaveAttribute("data-motion", "running");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 5000 });
  await page.evaluate(() => document.fonts.ready);
}

test("touch-only motion initializes after hydration, including LAN dev bootstrap", async ({
  page,
}) => {
  const errors: string[] = [];
  let hmrMessages = 0;
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("websocket", (socket) => {
    if (socket.url().includes("/_next/hmr")) {
      socket.on("framereceived", () => hmrMessages++);
      socket.on("socketerror", (error) => errors.push(String(error)));
    }
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await hydrated(page);
  await expect(page.locator("html")).toHaveAttribute("data-motion", "running");
  await expect(page.locator(".principle-grid")).toHaveAttribute(
    "data-stack-mode",
    "stacked",
  );
  await expect(page.locator(".project-grid")).toHaveAttribute(
    "data-stack-mode",
    "stacked",
  );
  await expect(page.locator(".principle-card").first()).toHaveCSS(
    "position",
    "sticky",
  );
  const canvas = page.locator("#home canvas");
  await expect
    .poll(() => canvas.evaluate((el) => (el as HTMLCanvasElement).width))
    .toBeGreaterThan(300);
  const frame = await canvas.evaluate((el) =>
    (el as HTMLCanvasElement).toDataURL(),
  );
  await expect
    .poll(() => canvas.evaluate((el) => (el as HTMLCanvasElement).toDataURL()))
    .not.toBe(frame);
  await expect
    .poll(() =>
      page
        .locator(".roll-track")
        .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42),
    )
    .toBeLessThan(-10);
  if (process.env.PORTFOLIO_DEV_TEST === "1")
    await expect.poll(() => hmrMessages).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test("motion stays active while the device preference changes without reload", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await hydrated(page);
  for (const mode of ["no-preference", "reduce", "no-preference"] as const) {
    await page.emulateMedia({ reducedMotion: mode });
    await expect(page.locator("html")).toHaveAttribute(
      "data-motion",
      "running",
    );
    for (const selector of [".principle-grid", ".project-grid"]) {
      await expect(page.locator(selector)).toHaveAttribute(
        "data-stack-mode",
        "stacked",
      );
      await expect(page.locator(`${selector} .stack-card`).first()).toHaveCSS(
        "position",
        "sticky",
      );
    }
    const canvas = page.locator("#home canvas");
    const first = await canvas.evaluate((el) =>
      (el as HTMLCanvasElement).toDataURL(),
    );
    await expect
      .poll(() =>
        canvas.evaluate((el) => (el as HTMLCanvasElement).toDataURL()),
      )
      .not.toBe(first);
  }
});

test("toolbar viewport changes preserve section geometry and first-forward footer position", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await hydrated(page);
  // Freeze svh/lvh as on a physical phone while only its browser chrome changes.
  await page.evaluate(() => {
    document.documentElement.style.setProperty("--scene-height", "844px");
    (document.querySelector(".hero") as HTMLElement).style.minHeight = "844px";
    (document.querySelector(".portrait") as HTMLElement).style.setProperty(
      "--portrait-photo-height",
      "216px",
    );
  });
  await page.waitForTimeout(150);
  await page.evaluate(() =>
    scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "instant",
    }),
  );
  await expect(
    page.getByRole("button", { name: "Reset the wordmark" }),
  ).toBeInViewport();
  const snapshot = () =>
    page.locator(".scene:not(#footer)").evaluateAll((els) =>
      els.map((el) => ({
        origin: (el as HTMLElement).dataset.origin,
        h: el.getBoundingClientRect().height,
      })),
    );
  const before = await snapshot();
  const layouts = await page
    .locator("html")
    .getAttribute("data-motion-layouts");
  for (const height of [924, 844]) {
    await page.setViewportSize({ width: 390, height });
    await expect
      .poll(() =>
        page
          .locator("#footer")
          .evaluate(
            (el, h) => Math.abs(el.getBoundingClientRect().bottom - h),
            height,
          ),
      )
      .toBeLessThanOrEqual(1);
    expect(await snapshot()).toEqual(before);
    await expect(page.locator("html")).toHaveAttribute(
      "data-motion-layouts",
      layouts!,
    );
  }
  // Release the end anchor with a genuine touch outside the letters.
  await page.locator(".footer-strip").tap();
  const end = await page.evaluate(() => scrollY);
  await page.evaluate(() => scrollBy({ top: -160, behavior: "instant" }));
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(end - 100);
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
});

test("portrait caption and employment metadata do not overlap on phones", async ({
  page,
}) => {
  await hydrated(page);
  await page.locator("#about").evaluate((el) => {
    const section = el as HTMLElement;
    scrollTo({
      top:
        Number(section.dataset.origin) -
        parseFloat(section.style.getPropertyValue("--pin")),
      behavior: "instant",
    });
  });
  await expect(page.locator(".portrait")).toHaveCSS(
    "clip-path",
    "inset(0% round 12px)",
  );
  const portrait = await page.locator(".portrait").evaluate((el) => {
    const image = el.querySelector("img")!.getBoundingClientRect();
    const caption = el.querySelector("small")!.getBoundingClientRect();
    return {
      photoHeight: image.height,
      photoBottom: image.bottom,
      captionTop: caption.top,
    };
  });
  expect(portrait.photoHeight).toBeGreaterThanOrEqual(184);
  expect(portrait.photoBottom).toBeLessThanOrEqual(portrait.captionTop + 1);
  for (const row of await page.locator(".experience-row").all()) {
    const gap = await row.evaluate(
      (el) =>
        el.querySelector("div > span")!.getBoundingClientRect().top -
        el.querySelector("small")!.getBoundingClientRect().bottom,
    );
    expect(gap).toBeGreaterThanOrEqual(3);
  }
});
