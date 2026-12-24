import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("ym-final-open", "1"));
  await page.goto("/");
  await expect(page.locator(".intro-stage")).toHaveAttribute(
    "data-hold",
    /true|false/,
  );
});

async function jump(page: Page, id: string) {
  await page.evaluate((id) => {
    let top = 0;
    for (const child of Array.from(
      document.querySelector("main")!.children,
    ) as HTMLElement[]) {
      if (child.id === id || child.querySelector(`#${id}`)) break;
      top +=
        child.offsetHeight -
        (parseFloat(child.style.getPropertyValue("--overlap-room")) || 0);
    }
    window.scrollTo({
      top: top - document.querySelector("header")!.clientHeight,
      behavior: "instant",
    });
  }, id);
}

test("intro fills only during its reversible viewport hold", async ({
  page,
}) => {
  const info = await page.locator(".intro-stage").evaluate((el) => ({
    top: el.getBoundingClientRect().top + scrollY,
    hold: parseFloat(
      (el as HTMLElement).style.getPropertyValue("--hold-distance"),
    ),
    nav: document.querySelector("header")!.clientHeight,
  }));
  expect(info.hold).toBeGreaterThan(0);
  await page.evaluate(
    ({ top, nav }) => scrollTo({ top: top - nav, behavior: "instant" }),
    info,
  );
  await expect(page.locator(".statement span").first()).toHaveCSS(
    "color",
    "rgb(104, 115, 100)",
  );
  await page.evaluate(
    ({ top, nav, hold }) =>
      scrollTo({ top: top - nav + hold * 0.5, behavior: "instant" }),
    info,
  );
  await expect(page.locator(".statement span").first()).toHaveCSS(
    "color",
    "rgb(16, 21, 18)",
  );
  await expect(page.locator(".statement span").last()).toHaveCSS(
    "color",
    "rgb(104, 115, 100)",
  );
  expect(
    await page
      .locator("#principles")
      .evaluate((el) => el.getBoundingClientRect().top),
  ).toBeGreaterThanOrEqual(page.viewportSize()!.height - 1);
  await page.evaluate(
    ({ top, nav, hold }) =>
      scrollTo({ top: top - nav + hold, behavior: "instant" }),
    info,
  );
  await expect(page.locator(".statement span").last()).toHaveCSS(
    "color",
    "rgb(16, 21, 18)",
  );
  expect(
    await page
      .locator("#intro")
      .evaluate((el) => el.getBoundingClientRect().top),
  ).toBeCloseTo(info.nav, 0);
  await page.evaluate(
    ({ top, nav }) => scrollTo({ top: top - nav, behavior: "instant" }),
    info,
  );
  await expect(page.locator(".statement span").last()).toHaveCSS(
    "color",
    "rgb(104, 115, 100)",
  );
});

test("capabilities restore the reference fill and exclusive expansion", async ({
  page,
}, testInfo) => {
  await jump(page, "expertise");
  const rows = page.locator(".capability-row"),
    first = rows.nth(0),
    second = rows.nth(1);
  if (testInfo.project.name.startsWith("mobile")) {
    await first.tap();
    await expect(first).toHaveClass(/ is-active/);
    await first.tap();
    await expect(page.locator(".capability-row.is-active")).toHaveCount(0);
    await second.tap();
  } else {
    await first.hover();
    await expect(first).toHaveClass(/ is-active/);
    await second.hover();
  }
  await expect(second).toHaveClass(/ is-active/);
  await expect(first).toHaveAttribute("aria-expanded", "false");
  await expect(second.locator(".stack")).toBeVisible();
  await expect(second).toHaveCSS("color", "rgb(16, 21, 18)");
});

test("principles, portrait and footer retain complete compositions", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await jump(page, "principles");
  if (page.viewportSize()!.width > 1024) {
    await expect(page.locator(".principles-stage")).toHaveAttribute(
      "data-hold",
      "true",
    );
  }
  await jump(page, "about");
  await expect(page.locator(".portrait")).toHaveCSS(
    "clip-path",
    "inset(0% round 12px)",
  );
  await page.screenshot({ path: testInfo.outputPath("about.png") });
  await page.evaluate(() =>
    scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "instant",
    }),
  );
  await expect(
    page.getByRole("button", { name: "Reset the wordmark" }),
  ).toBeInViewport();
  if (page.viewportSize()!.width > 1024) {
    expect(
      await page
        .locator("#footer")
        .evaluate((el) => el.getBoundingClientRect().height),
    ).toBe(page.viewportSize()!.height);
  }
  await expect(page.locator("#footer")).not.toContainText("Built with Next.js");
  await page.screenshot({ path: testInfo.outputPath("footer.png") });
  expect(errors).toEqual([]);
});
