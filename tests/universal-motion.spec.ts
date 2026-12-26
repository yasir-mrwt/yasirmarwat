import { expect, test, type Page, type Locator } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
const y = (el: Element) => new DOMMatrix(getComputedStyle(el).transform).m42;

async function tapBounce(letter: Locator, rest: number) {
  // Observe animation frames before the tap: WebKit can finish its input command
  // after the upward phase, so a later polling sample alone can miss the bounce.
  await letter.evaluate((el) => {
    const node = el as HTMLElement;
    node.dataset.bounceMin = String(
      new DOMMatrix(getComputedStyle(el).transform).m42,
    );
    el.addEventListener(
      "pointerup",
      () => {
        const started = performance.now();
        function sample() {
          node.dataset.bounceMin = String(
            Math.min(
              Number(node.dataset.bounceMin),
              new DOMMatrix(getComputedStyle(el).transform).m42,
            ),
          );
          if (performance.now() - started < 900) requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
      },
      { once: true },
    );
  });
  await letter.tap();
  await expect
    .poll(() =>
      letter.evaluate((el) => Number((el as HTMLElement).dataset.bounceMin)),
    )
    .toBeLessThan(rest - 6);
  await expect.poll(() => letter.evaluate(y)).toBeCloseTo(rest, 1);
}

async function open(page: Page) {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".loader")).toBeVisible();
  await expect(page.locator(".sweep")).toHaveCSS(
    "animation-name",
    "ymSweepMobile",
  );
  await expect(page.locator(".loader")).toBeHidden({ timeout: 5000 });
  await expect(page.locator(".contact-form")).toHaveAttribute(
    "data-ready",
    "true",
  );
  await page.evaluate(() => document.fonts.ready);
}

for (const preference of ["reduce", "no-preference"] as const) {
  test.describe(preference, () => {
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ reducedMotion: preference });
    });

    test("opening, autonomous comets, text fill and reversible full-card stacks run", async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await open(page);
      await expect(page.locator("html")).toHaveAttribute(
        "data-motion",
        "running",
      );
      const canvas = page.locator("#home canvas");
      const frame = await canvas.evaluate((el) =>
        (el as HTMLCanvasElement).toDataURL(),
      );
      await expect
        .poll(() =>
          canvas.evaluate((el) => (el as HTMLCanvasElement).toDataURL()),
        )
        .not.toBe(frame);
      const intro = await page.locator("#intro").evaluate((el) => ({
        top:
          Number((el as HTMLElement).dataset.origin) -
          parseFloat((el as HTMLElement).style.getPropertyValue("--pin")),
        hold: parseFloat((el as HTMLElement).style.marginBottom),
      }));
      await page.evaluate(
        (top) => scrollTo({ top, behavior: "instant" }),
        intro.top,
      );
      await expect(page.locator(".statement span").first()).toHaveCSS(
        "color",
        "rgb(104, 115, 100)",
      );
      await page.evaluate(
        (top) => scrollTo({ top, behavior: "instant" }),
        intro.top + intro.hold,
      );
      await expect(page.locator(".statement span").last()).toHaveCSS(
        "color",
        "rgb(16, 21, 18)",
      );
      for (const id of ["principles", "work"]) {
        const section = page.locator(`#${id}`);
        const state = await section.evaluate((el) => {
          const e = el as HTMLElement,
            pin = parseFloat(e.style.getPropertyValue("--pin"));
          return { pin, top: Number(e.dataset.origin) - pin };
        });
        for (const delta of [0, 180, 0]) {
          await page.evaluate(
            (top) => scrollTo({ top, behavior: "instant" }),
            state.top + delta,
          );
          await expect
            .poll(() =>
              section.evaluate(
                (el, pin) => Math.abs(el.getBoundingClientRect().top - pin),
                state.pin,
              ),
            )
            .toBeLessThanOrEqual(1);
          for (const card of await section.locator(".stack-card").all()) {
            await expect(card).toHaveCSS("position", "sticky");
            expect(
              await card.evaluate((el) =>
                Math.abs(
                  el.getBoundingClientRect().top -
                    parseFloat(getComputedStyle(el).top),
                ),
              ),
            ).toBeLessThanOrEqual(1);
          }
        }
      }
      await page.evaluate(() =>
        scrollTo({
          top: document.documentElement.scrollHeight,
          behavior: "instant",
        }),
      );
      const footer = page.locator("#footer canvas");
      await expect
        .poll(() => footer.evaluate((el) => (el as HTMLCanvasElement).width))
        .toBeGreaterThan(300);
      const last = await footer.evaluate((el) =>
        (el as HTMLCanvasElement).toDataURL(),
      );
      await expect
        .poll(() =>
          footer.evaluate((el) => (el as HTMLCanvasElement).toDataURL()),
        )
        .not.toBe(last);
      expect(errors).toEqual([]);
    });

    test("headline rows clip independently, align at rest and loop without layout shifts", async ({
      page,
    }) => {
      await open(page);
      const roll = page.locator(".roll"),
        track = page.locator(".roll-track");
      const row = await track
        .locator("span")
        .first()
        .evaluate((el) => el.getBoundingClientRect().height);
      expect(
        await roll.evaluate((el) => el.getBoundingClientRect().height),
      ).toBeCloseTo(row, 1);
      for (const cell of await track.locator("span").all())
        await expect(cell).toHaveCSS("overflow", "hidden");
      const headingHeight = await page
        .locator("h1")
        .evaluate((el) => el.getBoundingClientRect().height);
      for (const index of [1, 2, 0]) {
        await expect
          .poll(() => track.evaluate(y), { timeout: 4500 })
          .toBeCloseTo(-row * index, 1);
        expect(
          await page
            .locator("h1")
            .evaluate((el) => el.getBoundingClientRect().height),
        ).toBeCloseTo(headingHeight, 1);
      }
    });

    test("taps bounce home, drags remain displaced, and taps return to the new rest", async ({
      page,
      browserName,
    }) => {
      await open(page);
      await page.evaluate(() =>
        scrollTo({
          top: document.documentElement.scrollHeight,
          behavior: "instant",
        }),
      );
      const letter = page.locator(".letter").nth(4);
      await expect(letter).toHaveCSS("touch-action", "none");
      await tapBounce(letter, 0);
      const box = (await letter.boundingBox())!,
        x = box.x + box.width / 2,
        py = box.y + box.height / 2;
      const scroll = await page.evaluate(() => scrollY);
      if (browserName === "chromium") {
        const cdp = await page.context().newCDPSession(page);
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [{ x, y: py }],
        });
        for (let step = 1; step <= 4; step++)
          await cdp.send("Input.dispatchTouchEvent", {
            type: "touchMove",
            touchPoints: [{ x: x + step * 5, y: py + step * 5 }],
          });
        expect(await page.evaluate(() => scrollY)).toBe(scroll);
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
      } else {
        await page.mouse.move(x, py);
        await page.mouse.down();
        await page.mouse.move(x + 20, py + 20, { steps: 4 });
        expect(await page.evaluate(() => scrollY)).toBe(scroll);
        await page.mouse.up();
      }
      await page.waitForTimeout(600);
      const rest = await letter.evaluate(y);
      expect(rest).toBeGreaterThan(10);
      await page.waitForTimeout(150);
      expect(await letter.evaluate(y)).toBeCloseTo(rest, 1);
      await tapBounce(letter, rest);
      await page.getByRole("button", { name: "Reset the wordmark" }).click();
      await expect(letter).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
      await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
    });
  });
}
