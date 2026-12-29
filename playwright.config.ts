import { defineConfig, devices } from "@playwright/test";
const previewURL = process.env.PREVIEW_URL || undefined;
export default defineConfig({
  testDir: "e2e",
  webServer: previewURL ? undefined : {
    command: "vite preview --bypass-lock --host 127.0.0.1 --port 4173 --strictPort",
    url: "http://127.0.0.1:4173",
  },
  use: {
    baseURL: previewURL ?? "http://127.0.0.1:4173",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  projects: [
    {
      name: "phone",
      use: previewURL ? devices["Pixel 5"] : { viewport: { width: 375, height: 812 }, hasTouch: true },
    },
    { name: "desktop" },
  ],
});
