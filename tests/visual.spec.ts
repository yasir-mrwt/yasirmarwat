import { expect, test } from "@playwright/test";
import { pathToFileURL } from "node:url";
import path from "node:path";

test("aligned reference and implementation visual evidence", async ({
  browser,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-1440",
    "Capture the complete matrix once",
  );
  test.setTimeout(180000);
  const sizes = [
    [320, 568],
    [375, 812],
    [390, 844],
    [430, 932],
    [768, 1024],
    [820, 1180],
    [1024, 768],
    [1280, 900],
    [1440, 900],
    [1920, 1080],
    [844, 390],
  ];
  for (const [width, height] of sizes) {
    for (const target of ["reference", "implementation"]) {
      const page = await browser.newPage({ viewport: { width, height } });
      await page.addInitScript(() =>
        sessionStorage.setItem("ym-final-open", "1"),
      );
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(
        target === "reference"
          ? pathToFileURL(
              path.join(process.cwd(), "reference/portfolio-final.html"),
            ).href
          : String(testInfo.project.use.baseURL),
      );
      await page.waitForTimeout(350);
      for (const id of [
        "home",
        "intro",
        "principles",
        "work",
        "expertise",
        "about",
        "experience",
        "contact",
        "footer",
      ]) {
        await page.evaluate((id) => {
          const scenes = Array.from(
            document.querySelectorAll<HTMLElement>(".scene"),
          );
          let top = 0;
          for (const scene of scenes) {
            if (scene.id === id) break;
            const stage = scene.parentElement!;
            top += stage.classList.contains("scroll-stage")
              ? stage.offsetHeight -
                (parseFloat(stage.style.getPropertyValue("--overlap-room")) ||
                  0)
              : scene.offsetHeight;
          }
          window.scrollTo({
            top: Math.max(
              0,
              top -
                (id === "home"
                  ? 0
                  : document.querySelector("header,nav")!.clientHeight),
            ),
            behavior: "instant",
          });
        }, id);
        await page.waitForTimeout(80);
        await page.screenshot({
          path: testInfo.outputPath(`${target}-${width}x${height}-${id}.png`),
        });
      }
      if (target === "implementation") {
        await page
          .locator(".fast")
          .evaluate((button: HTMLButtonElement) => button.click());
        await page.locator("dialog[open]").screenshot({
          path: testInfo.outputPath(`recruiter-${width}x${height}.png`),
        });
        await page.keyboard.press("Escape");
        expect(errors).toEqual([]);
        expect(
          await page.evaluate(
            () =>
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth,
          ),
        ).toBeLessThanOrEqual(1);
        await page.evaluate(() => {
          document.documentElement.style.zoom = "1.25";
        });
        await page.screenshot({
          path: testInfo.outputPath(`zoom-125-${width}x${height}.png`),
        });
      }
      await page.close();
    }
  }
});
