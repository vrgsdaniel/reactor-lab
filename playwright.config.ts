import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "e2e",
  webServer: process.env.PREVIEW_URL ? undefined : {
    command: "vite preview --bypass-lock --host 127.0.0.1 --port 4173 --strictPort",
    url: "http://127.0.0.1:4173",
  },
  use: {
    baseURL: process.env.PREVIEW_URL ?? "http://127.0.0.1:4173",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  projects: [
    {
      name: "phone",
      use: { viewport: { width: 375, height: 812 }, hasTouch: true },
    },
    { name: "desktop" },
  ],
});
