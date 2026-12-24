import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const implementationUrl =
  process.env.PORTFOLIO_IMPLEMENTATION_URL ?? "http://127.0.0.1:3000";
const referenceUrl = new URL(
  "../reference/portfolio-final.html",
  import.meta.url,
).href;
const outputRoot = "/tmp/portfolio-v10-baseline";

const widths = [320, 375, 390, 430, 768, 820, 1024, 1280, 1440, 1920];
const representative = new Set(widths);
const heightFor = (width) =>
  ({
    320: 568,
    375: 812,
    390: 844,
    430: 932,
    768: 1024,
    820: 1180,
    1024: 768,
    1280: 900,
    1440: 900,
    1920: 1080,
  })[width];

const targets = [
  {
    name: "reference",
    url: referenceUrl,
    sections: [
      "home",
      "intro",
      "principles",
      "work",
      "expertise",
      "about",
      "experience",
      "contact",
      "footer",
    ],
  },
  {
    name: "implementation-phase-1",
    url: implementationUrl,
    sections: [
      "home",
      "intro",
      "principles",
      "work",
      "expertise",
      "about",
      "experience",
      "contact",
      "footer",
    ],
  },
];

await mkdir(outputRoot, { recursive: true });
const browser = await chromium.launch({ headless: true });

for (const target of targets) {
  const targetRoot = `${outputRoot}/${target.name}`;
  await mkdir(targetRoot, { recursive: true });

  for (const width of widths) {
    const height = heightFor(width);
    const page = await browser.newPage({ viewport: { width, height } });
    await page.addInitScript(() => {
      try {
        sessionStorage.setItem("ym-final-open", "1");
      } catch {}
    });
    await page.goto(target.url, { waitUntil: "load" });
    await page.waitForTimeout(350);
    await page.screenshot({
      path: `${targetRoot}/${width}x${height}-hero.png`,
    });

    if (representative.has(width)) {
      for (const section of target.sections) {
        const locator = page.locator(`#${section}`);
        if ((await locator.count()) === 0) continue;
        await page.evaluate((id) => {
          const scenes = Array.from(document.querySelectorAll(".scene"));
          let top = 0;
          for (const scene of scenes) {
            if (scene.id === id) break;
            const stage = scene.parentElement;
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
                  : document.querySelector("header,nav").clientHeight),
            ),
            behavior: "instant",
          });
        }, section);
        await page.waitForTimeout(250);
        await page.screenshot({
          path: `${targetRoot}/${width}x${height}-${section}.png`,
        });
      }
    }
    await page.close();
  }
}

const motionPage = await browser.newPage({
  viewport: { width: 1440, height: 900 },
});
await motionPage.goto(referenceUrl, { waitUntil: "load" });
for (const [name, delay] of [
  ["opening-0000", 0],
  ["opening-0500", 500],
  ["opening-1100", 600],
  ["opening-2000", 900],
]) {
  if (delay) await motionPage.waitForTimeout(delay);
  await motionPage.screenshot({ path: `${outputRoot}/reference-${name}.png` });
}
await motionPage.waitForTimeout(1900);
await motionPage.screenshot({
  path: `${outputRoot}/reference-hero-word-1.png`,
});
await motionPage.waitForTimeout(2900);
await motionPage.screenshot({
  path: `${outputRoot}/reference-hero-word-2.png`,
});

await motionPage.close();
await browser.close();
