import { place } from "./placement";
import { test, expect } from "@playwright/test";

test("compare binding energies and apply the relation offline", async ({
  page,
  context,
}, info) => {
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  await button("Try Control Rods").press("Enter");
  await button("It falls").click();
  await page.getByRole("navigation").getByText("Learn").click();
  await place(page, 2);
  const start = button("Start Where Energy Comes From");
  if (info.project.name === "phone") await start.tap();
  else await start.press("Enter");
  await button("Make a prediction").click();
  await expect(page.getByText(/OpenStax|pJ/)).toHaveCount(0);
  await button("The smaller gap").press("Enter");
  await expect(page.getByRole("status")).toContainText("9 pJ");
  await button("Double the gap").click();
  await expect(page.getByRole("status")).toContainText("18 pJ");
  await page.reload();
  await expect(page.getByRole("status")).toContainText("18 pJ");
  await context.setOffline(true);
  await page.setViewportSize({ width: 640, height: 320 });
  await button("Explain the pattern").press("Enter");
  await page.locator("summary").filter({ hasText: /^c$/ }).press("Enter");
  await expect(
    page.getByText(/Speed of light in vacuum, rounded/),
  ).toBeVisible();
  await page.getByText("Work through the numbers").click();
  await expect(page.getByRole("figure")).toContainText("Bound · 8");
  await expect(page.getByText(/1.8 × 10⁻¹¹ J/)).toBeVisible();
  await button("Try a new example").click();
  await button("18 pJ").press("Enter");
  await expect(page.getByRole("status")).toContainText("two");
  await expect(button("18 pJ")).toBeFocused();
  await expect(button("18 pJ")).toBeInViewport({ ratio: 1 });
  const message = await page.getByRole("status").boundingBox();
  const navigation = await page.getByRole("navigation").boundingBox();
  expect(message!.y + message!.height).toBeLessThanOrEqual(navigation!.y);
  await expect(button("Finish lesson")).toBeDisabled();
  await button("27 pJ").press("Enter");
  await expect(page.getByRole("status")).toContainText("three");
  await button("Finish lesson").click();
  await expect(button("Review Where Energy Comes From")).toBeFocused();
  await context.setOffline(false);
  await page.reload();
  await expect(button("Review Where Energy Comes From")).toBeVisible();
});

test("session-only comparison resumes from Home", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "indexedDB", { value: undefined }),
  );
  await page.goto("/#learn");
  await place(page, 2);
  await expect(page.getByRole("alert")).toContainText("can’t be saved");
  for (const name of [
    "Start Where Energy Comes From",
    "Make a prediction",
    "The larger gap",
    "Double the gap",
  ]) {
    await page.getByRole("button", { name, exact: true }).click();
  }
  await page.getByRole("navigation").getByText("Home").click();
  await page
    .getByRole("link", { name: "Resume Where Energy Comes From" })
    .click();
  await expect(page.getByRole("status")).toContainText("That fits");
});
