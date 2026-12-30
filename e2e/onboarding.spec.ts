import { expect, test } from "@playwright/test";

test("first launch leads to a prediction, then reload opens Home", async ({ page }) => {
  await page.goto("/");
  const start = page.getByRole("button", { name: "Try Control Rods" });
  await expect(start).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(start).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText("When rods absorb more neutrons, what happens to fission heating?")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "It rises" })).toBeFocused();
  await page.reload();
  await expect(page.getByRole("heading", { name: /Nuclear physics/ })).toBeVisible();
});

test("reduced motion keeps the introduction still until activation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  const start = page.getByRole("button", { name: "Try Control Rods" });
  await expect(start).toBeInViewport();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await page.setViewportSize({ width: 640, height: 320 });
  await page.reload();
  await expect(start).toBeInViewport();
  await start.click();
  await expect(page.getByText(/When rods absorb more neutrons/)).toBeVisible();
  const choice = page.getByRole("button", { name: "It falls" });
  await expect(choice).toBeInViewport({ ratio: 1 });
  await expect(page.locator("html")).toHaveCSS("background-color", "rgb(8, 19, 33)");
});

test("blocked storage still allows predicting and reselecting Lab", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() { throw new DOMException("Storage blocked", "SecurityError"); },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Try Control Rods" }).click();
  await page.getByRole("button", { name: "It falls" }).click();
  await page.getByRole("navigation").getByText("Lab").click();
  await expect(page.getByText("Fission heating · baseline")).toBeVisible();
});
