import { place } from "./placement";
import { test, expect } from "@playwright/test";

test("predict, compare two half-lives offline and apply the pattern", async ({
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
  await place(page, 1);
  const start = button("Start Radioactivity");
  if (info.project.name === "phone") await start.tap();
  else await start.press("Enter");
  await button("Make a prediction").click();
  await button("Lose the same number each time").click();
  await button("Advance one half-life").press("Enter");
  await expect(page.getByText("Expected · 50%")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Expected · 50%")).toBeVisible();
  await context.setOffline(true);
  await page.setViewportSize({ width: 680, height: 320 });
  await button("Play").click();
  await expect(page.getByText("Expected · 25%")).toBeVisible();
  await expect(
    page.getByRole("img", { name: /2 half-lives.*25%/ }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText("one quarter");
  await button("Reset").click();
  await expect(page.getByText("Expected · 100%")).toBeVisible();
  await button("Advance one half-life").click();
  await button("Advance one half-life").click();
  await button("Explain the pattern").click();
  await button("Try a new example").click();
  await button("One quarter").click();
  await expect(page.getByRole("status")).toContainText("another");
  await expect(button("Finish lesson")).toBeDisabled();
  await button("One eighth").click();
  await button("Finish lesson").click();
  await expect(button("Review Radioactivity")).toBeFocused();
  await context.setOffline(false);
  await page.reload();
  await expect(button("Review Radioactivity")).toBeVisible();
});

test("session-only trials resume separately from Atom when storage is unavailable", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "indexedDB", { value: undefined }),
  );
  await page.goto("/#learn");
  await place(page, 1);
  await expect(page.getByRole("alert")).toContainText("can’t be saved");
  for (const name of [
    "Start lesson · 5–10 min",
    "Make a prediction",
    "A different element",
    "Back to Learn",
    "Start Radioactivity",
    "Make a prediction",
    "Keep half of what remains each time",
    "Advance one half-life",
    "Back to Learn",
  ]) {
    await page.getByText(name, { exact: true }).press("Enter");
  }
  await expect(page.getByText("Resume Radioactivity")).toBeFocused();
  await page.getByText("Resume lesson").click();
  await expect(page.getByText("Add a neutron")).toBeVisible();
  await page.getByRole("navigation").getByText("Home").click();
  await page.getByText("Resume Radioactivity").click();
  await expect(page.getByText("Expected · 50%")).toBeVisible();
});
