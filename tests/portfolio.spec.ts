import { expect, test, type Page } from "@playwright/test";
import { createBrevoEmailPayload } from "../lib/server/email-payload";

async function showContactAction(page: Page) {
  await expect(page.locator(".contact-form")).toHaveAttribute(
    "data-ready",
    "true",
  );
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  await page.evaluate(() => document.fonts.ready);
  await expect
    .poll(async () => {
      await page.evaluate(() => {
        const scenes = Array.from(
          document.querySelectorAll<HTMLElement>(".scene"),
        );
        let top = 0;
        for (const scene of scenes) {
          if (scene.id === "contact") {
            window.scrollTo({
              top: top + scene.offsetHeight - window.innerHeight,
              behavior: "instant",
            });
            break;
          }
          const stage = scene.parentElement!;
          top += stage.classList.contains("scroll-stage")
            ? stage.offsetHeight -
              (parseFloat(stage.style.getPropertyValue("--overlap-room")) || 0)
            : scene.offsetHeight;
        }
      });
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );
      return page
        .locator('.contact-form button[type="submit"]')
        .evaluate((el) => {
          const r = el.getBoundingClientRect();
          return el.contains(
            document.elementFromPoint(
              r.left + r.width / 2,
              r.top + r.height / 2,
            ),
          );
        });
    })
    .toBe(true);
}

async function sendMessage(page: Page) {
  const button = page.getByRole("button", { name: /send message/i });
  if (await page.evaluate(() => navigator.maxTouchPoints > 0))
    await button.tap();
  else await button.click();
}

test("homepage presents the personal portfolio in recruiter order", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  await expect(
    page.getByRole("heading", { level: 1, name: /Building.*with purpose/ }),
  ).toBeVisible();
  await expect(page.locator(".hero-name")).toHaveText("Yasir Marwat");
  await expect(page.locator(".hero-identity")).toContainText(
    "Full-stack engineer · Backend-leaning",
  );
  await expect(page.locator("body")).not.toContainText(
    /professionally known|also known as/i,
  );
  const order = await page
    .locator("main section.scene")
    .evaluateAll((sections) => sections.map((section) => section.id));
  expect(order).toEqual([
    "home",
    "intro",
    "principles",
    "work",
    "expertise",
    "about",
    "experience",
    "contact",
  ]);
  await expect(page.locator("main > footer")).toHaveAttribute("id", "footer");
  await expect(page.locator("body")).not.toContainText("TODO");
  await expect(page.locator("body")).not.toContainText("QUESTIONS_I_ASK");
});

test("navigation follows the page sequence", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  if (page.viewportSize()!.width > 1024) {
    const navigation = page.getByRole("navigation", {
      name: "Main navigation",
    });
    await expect(
      navigation.getByRole("link").allTextContents(),
    ).resolves.toEqual(["Work", "Expertise", "About", "Experience"]);
    await navigation.getByRole("link", { name: "Work" }).click();
  } else {
    await page.getByRole("button", { name: /menu/i }).click();
    await page
      .getByRole("navigation", { name: "Mobile navigation" })
      .getByRole("link", { name: "Selected work" })
      .click();
  }
  await expect(page).toHaveURL(/#work$/);
  await expect(page.locator("#work")).toBeInViewport();
});

test("mobile menu closes with Escape and restores focus", async ({ page }) => {
  test.skip(page.viewportSize()!.width > 1024, "Mobile-only behavior");
  await page.goto("/");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  const trigger = page.getByRole("button", { name: /menu/i });
  const mobileMenu = page.locator("#mobile-navigation");
  await trigger.click();
  await expect(mobileMenu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(mobileMenu).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("experience uses the verified companies and junior-level scope", async ({
  page,
}) => {
  await page.goto("/#experience");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  const experience = page.locator("#experience");
  await expect(experience.getByText("Arch Technologies")).toBeVisible();
  await expect(experience.getByText("Testsolz")).toBeVisible();
  await expect(experience).toContainText("Islamabad, Pakistan");
  await expect(experience).toContainText("Remote");
  await expect(experience).toContainText("Peshawar, Pakistan");
  await expect(experience).toContainText("On-site · Paid");
  await expect(experience).toContainText("November 2025 — January 2026");
  await expect(experience).toContainText("January 2026 — July 2026");
  await expect(experience).not.toContainText(
    /senior|led architecture|revenue/i,
  );
});

test("selected work presents five real products with responsive art direction", async ({
  page,
}) => {
  await page.goto("/#work");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  await expect(page.locator("#work")).not.toContainText(
    "Each case study will show the problem",
  );
  await expect(page.locator(".project-card")).toHaveCount(5);
  for (const name of [
    "InflowAPM",
    "Socially AI",
    "AutoCore",
    "UniBro",
    "CodeLoop",
  ]) {
    await expect(
      page.getByRole("heading", { name, exact: true }),
    ).toBeVisible();
  }
  await expect(page.locator("#work")).not.toContainText(
    /placeholder|content slot/i,
  );
  const projectImages = page.locator(".project-cover img");
  for (let index = 0; index < (await projectImages.count()); index += 1) {
    const image = projectImages.nth(index);
    await image.scrollIntoViewIfNeeded();
    await image.evaluate(
      (element) =>
        (element as HTMLImageElement).complete ||
        new Promise((resolve) =>
          element.addEventListener("load", resolve, { once: true }),
        ),
    );
  }
  const imageSources = await projectImages.evaluateAll((images) =>
    images.map((image) => (image as HTMLImageElement).currentSrc),
  );
  expect(
    imageSources.every((source) =>
      decodeURIComponent(source).includes("-web.webp"),
    ),
  ).toBe(true);
  await page.getByRole("button", { name: /InflowAPM/ }).focus();
  await page.getByRole("button", { name: /InflowAPM/ }).press("Enter");
  await expect(
    page.getByRole("dialog").getByRole("link", { name: /Visit project/ }),
  ).toHaveAttribute("href", "https://inflowapm.vercel.app/");
});

test("tablet and mobile projects use the approved vertical stack", async ({
  page,
}) => {
  test.skip(
    page.viewportSize()!.width > 1024,
    "The vertical stack is responsive-only",
  );
  await page.goto("/#work");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  const position = await page
    .locator(".project-card")
    .first()
    .evaluate((el) => getComputedStyle(el).position);
  expect(["sticky", "relative"]).toContain(position);
  await expect(page.locator(".project-grid")).not.toHaveCSS(
    "overflow-x",
    "auto",
  );
});

test("recruiter fast view is polished and keyboard dismissible", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  const trigger = page.getByRole("button", { name: "Recruiter overview ↗" });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Yasir Marwat", { exact: true })).toBeVisible();
  await expect(
    dialog.getByText(/Full-stack product engineering/),
  ).toBeVisible();
  await expect(dialog).not.toContainText("TODO");
  await expect(dialog.getByRole("link", { name: /GitHub/ })).toHaveAttribute(
    "href",
    "https://github.com/yasir-mrwt",
  );
  await expect(
    dialog.getByRole("link", { name: "View résumé" }),
  ).toHaveAttribute("href", "/muhammad_yasir.pdf");
  const close = dialog.getByRole("button", {
    name: "Close recruiter overview",
  });
  await expect(close).toBeFocused();
  if (testInfo.project.name.startsWith("desktop")) {
    const viewport = page.viewportSize();
    expect(viewport).not.toBeNull();
    await expect
      .poll(async () => {
        const box = await dialog.boundingBox();
        return box
          ? Math.abs(box.x + box.width / 2 - viewport!.width / 2)
          : Number.POSITIVE_INFINITY;
      })
      .toBeLessThan(3);
    await expect
      .poll(async () => {
        const box = await dialog.boundingBox();
        return box
          ? Math.abs(box.y + box.height / 2 - viewport!.height / 2)
          : Number.POSITIVE_INFINITY;
      })
      .toBeLessThan(3);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test("resume PDF and verified social actions resolve", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  await expect(
    page.getByRole("link", { name: /GitHub/ }).first(),
  ).toHaveAttribute("href", "https://github.com/yasir-mrwt");
  await expect(
    page.getByRole("link", { name: /LinkedIn/ }).first(),
  ).toHaveAttribute(
    "href",
    "https://www.linkedin.com/in/muhammad-yasir-50b240315/",
  );
  const resume = page.getByRole("link", { name: /Résumé/ }).first();
  await expect(resume).toHaveAttribute("href", "/muhammad_yasir.pdf");
  await expect(resume).toHaveAttribute("target", "_blank");
  const pdf = await request.get("/muhammad_yasir.pdf");
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
});

test("contact form validates and preserves values when Brevo rejects delivery", async ({
  page,
}) => {
  await page.route("**/api/contact", (route) =>
    route.fulfill({
      status: 502,
      contentType: "application/json",
      body: JSON.stringify({
        message:
          "The message could not be delivered. Your text is still here so you can try again.",
      }),
    }),
  );
  await page.goto("/#contact");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  await expect(page.locator(".contact-form")).toHaveAttribute(
    "data-ready",
    "true",
  );
  await showContactAction(page);
  await sendMessage(page);
  await expect(page.getByText("Enter at least 2 characters.")).toBeVisible();
  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  await page.getByLabel("Name").fill("Test Sender");
  await page.getByLabel("Email").fill("sender@example.com");
  await page
    .getByLabel("Message")
    .fill("This is a valid test message for the portfolio contact form.");
  await showContactAction(page);
  await sendMessage(page);
  await expect(page.getByText(/message could not be delivered/i)).toBeVisible();
  await expect(page.getByLabel("Message")).toHaveValue(
    "This is a valid test message for the portfolio contact form.",
  );
  await expect(page.locator(".success-signal")).toHaveCount(0);
});

test("contact form shows success only after a successful server response", async ({
  page,
}) => {
  await page.route("**/api/contact", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ message: "Message delivered." }),
    }),
  );
  await page.goto("/#contact");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  await expect(page.locator(".contact-form")).toHaveAttribute(
    "data-ready",
    "true",
  );
  await page.getByLabel("Name").fill("Test Sender");
  await page.getByLabel("Email").fill("sender@example.com");
  await page
    .getByLabel("Message")
    .fill("This request receives a controlled successful response.");
  await showContactAction(page);
  await sendMessage(page);
  await expect(page.getByText("Message sent.", { exact: true })).toBeVisible();
  await expect(page.locator(".contact-form")).toHaveAttribute(
    "data-status",
    "success",
  );
  await expect(page.getByLabel("Message")).toHaveValue("");
});

test("contact API rejects invalid submissions", async ({ request }) => {
  const response = await request.post("/api/contact", {
    data: { name: "", email: "bad", message: "short" },
  });
  expect(response.status()).toBe(400);
  await expect(response.json()).resolves.toMatchObject({
    message: "Please correct the highlighted fields.",
  });
});

test("contact API reports missing server configuration without false success", async ({
  request,
}) => {
  const response = await request.post("/api/contact", {
    data: {
      name: "Test Sender",
      email: "sender@example.com",
      message:
        "This valid request must not report success without configuration.",
      website: "",
    },
  });
  expect(response.status()).toBe(503);
  await expect(response.json()).resolves.toMatchObject({
    code: "CONTACT_NOT_CONFIGURED",
  });
});

test("Brevo payload uses visitor Reply-To and escapes message HTML", () => {
  const payload = createBrevoEmailPayload(
    {
      name: "Sarah Ahmed",
      email: "sarah@company.com",
      message: "Hello <script>alert('unsafe')</script> from the hiring team.",
      website: "",
    },
    {
      fromName: "Yasir Marwat",
      fromEmail: "contact@yasirmarwat.site",
      toEmail: "portfolio@example.com",
    },
  );

  expect(payload.sender).toEqual({
    name: "Yasir Marwat",
    email: "contact@yasirmarwat.site",
  });
  expect(payload.replyTo).toEqual({
    name: "Sarah Ahmed",
    email: "sarah@company.com",
  });
  expect(payload.to).toEqual([{ email: "portfolio@example.com" }]);
  expect(payload.htmlContent).not.toContain("<script>");
  expect(payload.htmlContent).toContain("&lt;script&gt;");
});

test("identity metadata and crawler endpoints are available", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://www.yasirmarwat.site/",
  );
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    "content",
    "https://www.yasirmarwat.site/",
  );
  const schema = await page
    .locator('script[type="application/ld+json"]')
    .textContent();
  const structuredData = JSON.parse(schema!);
  const graph = structuredData["@graph"] as Array<Record<string, unknown>>;
  const person = graph.find((node) => node["@type"] === "Person");
  const profilePage = graph.find((node) => node["@type"] === "ProfilePage");
  expect(graph.some((node) => node["@type"] === "WebSite")).toBe(true);
  expect(person).toMatchObject({
    name: "Yasir Marwat",
    givenName: "Yasir",
    familyName: "Marwat",
    additionalName: "Muhammad",
    alternateName: [
      "Muhammad Yasir",
      "Yasir Muhammad",
      "Muhammad Yasir Marwat",
    ],
    url: "https://www.yasirmarwat.site/",
  });
  expect(profilePage).toMatchObject({
    isPartOf: { "@id": "https://www.yasirmarwat.site/#website" },
    mainEntity: { "@id": "https://www.yasirmarwat.site/#person" },
  });
  expect(
    graph.filter((node) => node["@type"] === "SoftwareApplication"),
  ).toHaveLength(5);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /Yasir Marwat \(Muhammad Yasir\).*InflowAPM and AutoCore/,
  );
  await expect(page.locator('meta[name="keywords"]')).toHaveAttribute(
    "content",
    /Muhammad Yasir.*Yasir Muhammad.*InflowAPM/,
  );
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("User-Agent: *");
  expect(robots).toContain("Allow: /");
  expect(robots).toContain("https://www.yasirmarwat.site/sitemap.xml");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("<loc>https://www.yasirmarwat.site/</loc>");
  expect(sitemap.match(/<loc>/g)).toHaveLength(1);
  expect(sitemap).not.toContain("<loc>https://yasirmarwat.site");
  expect(sitemap).not.toContain("case-study-template");
});

test("reduced motion preserves the complete story", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  await expect(
    page.getByRole("heading", { name: /Selected projects/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /From interface.*infrastructure/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /Let's make.*worth building/ }),
  ).toBeVisible();
});

test("capabilities are grouped and keyboard or touch interactive", async ({
  page,
}) => {
  await page.goto("/#expertise");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  await expect(page.locator(".contact-form")).toHaveAttribute(
    "data-ready",
    "true",
  );
  const capabilities = page.locator(".capability-list");
  await expect(capabilities.getByRole("button")).toHaveCount(6);
  const trigger = capabilities.getByRole("button", {
    name: /Reliable systems/,
  });
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(trigger).toContainText("Asynchronous workloads");
  await trigger.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("about uses the supplied portrait and verified profile copy", async ({
  page,
}) => {
  await page.goto("/#about");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  const about = page.locator("#about");
  await expect(about.getByAltText("Portrait of Yasir Marwat")).toBeVisible();
  await expect(about).toContainText("full-stack developer based in Peshawar");
  await expect(about).not.toContainText(/university|degree/i);
});

test("smooth scrolling is declared and the browser console stays clean", async ({
  page,
}) => {
  const issues: string[] = [];
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) {
      issues.push(message.text());
    }
  });
  page.on("pageerror", (error) => issues.push(error.message));
  await page.goto("/");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  await expect(page.locator("html")).toHaveAttribute(
    "data-scroll-behavior",
    "smooth",
  );
  await expect(page.locator(".contact-form")).toHaveAttribute(
    "data-ready",
    "true",
  );
  const pdf = await page.request.get("/muhammad_yasir.pdf");
  expect(pdf.status()).toBe(200);
  expect(issues).toEqual([]);
});

test("page has no obvious horizontal overflow", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".loader")).toBeHidden({ timeout: 4000 });
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});
