import { defineConfig, devices } from "@playwright/test";

const testPort = process.env.PORTFOLIO_TEST_PORT ?? "3000";
const testUrl = `http://${process.env.PORTFOLIO_TEST_HOST ?? "127.0.0.1"}:${testPort}`;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  reporter: "html",
  use: {
    baseURL: testUrl,
    trace: "on-first-retry",
  },
  // Explicitly opt into testing the running LAN development server. Production
  // tests still launch an isolated server with contact delivery disabled.
  webServer:
    process.env.PORTFOLIO_DEV_TEST === "1"
      ? undefined
      : {
          command: `npm run start -- --hostname 127.0.0.1 --port ${testPort}`,
          url: testUrl,
          reuseExistingServer: false,
          env: {
            BREVO_API_KEY: "",
            CONTACT_TO_EMAIL: "",
            CONTACT_FROM_EMAIL: "",
            CONTACT_FROM_NAME: "",
          },
        },
  projects: [
    ...(process.env.PORTFOLIO_CROSS_BROWSER === "1"
      ? (["webkit", "firefox"] as const).map((browserName) => ({
          name: `mobile-${browserName}`,
          use: {
            browserName,
            viewport: { width: 390, height: 844 },
            hasTouch: true,
            ...(browserName === "webkit" ? { isMobile: true } : {}),
          },
        }))
      : []),
    ...(process.env.PORTFOLIO_WEBKIT === "1"
      ? [
          {
            name: "mobile-webkit",
            use: { ...devices["iPhone 13"], browserName: "webkit" as const },
          },
        ]
      : []),
    {
      name: "mobile-320",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 320, height: 700 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: "mobile-375",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 375, height: 812 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: "mobile-390",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: "mobile-430",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 430, height: 932 },
      },
    },
    {
      name: "tablet-768",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 768, height: 1024 },
      },
    },
    {
      name: "desktop-1024",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1024, height: 900 },
      },
    },
    {
      name: "desktop-1440",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
    },
  ],
});
