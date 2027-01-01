import { test, expect } from "@playwright/test";
import { place } from "./placement";

test("placement only unlocks matching prerequisites", async ({ page }) => {
  await page.goto("/#learn");
  await expect(
    page.getByText("Locked · Need Inside the Atom (1 XP)", { exact: true }),
  ).toBeVisible();
  await page.getByText("Placement test", { exact: true }).click();
  await page.getByText("Same neutron count").click();
  await expect(page.getByText(/Try again/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/^0 XP/)).toBeVisible();
  await place(page, 1);
  await expect(page.getByText("Start Radioactivity")).toBeVisible();
  await expect(
    page.getByText("Locked · Need Radioactivity (1 XP)", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByText(/^1 XP/)).toBeVisible();
  await expect(page.getByText("Start lesson · 5–10 min")).toBeVisible();
});

test("placement survives an interrupted lesson and repeated reviews without extra XP", async ({
  page,
  context,
}, info) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/#learn");
  const activate = async (name: string) => {
    const target = page.getByText(name, { exact: true });
    await expect(target).toBeEnabled();
    return info.project.name === "phone" ? target.tap() : target.press("Enter");
  };
  await activate("Start lesson · 5–10 min");
  await activate("Make a prediction");
  await activate("Back to Learn");
  const home = await context.newPage();
  await home.goto("/#home");
  await page.bringToFront();
  await expect(home.getByText(/^0 XP/)).toBeVisible();
  await context.setOffline(true);
  await activate("Placement test");
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBe(true);
  await activate("Same proton count");
  await expect(home.getByText(/^1 XP/)).toBeVisible();
  await expect(home.getByText("Resume lesson")).toBeVisible();
  for (const tab of [page, home]) {
    const steps = tab.getByRole("progressbar", { name: "Inside the Atom" });
    await expect(steps).toHaveAttribute("value", "1");
    await expect(steps).toHaveAttribute("max", "5");
  }
  await context.setOffline(false);
  await page.reload();
  await activate("Resume lesson");
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt) {
      await activate("Review lesson");
      await activate("Make a prediction");
    }
    for (const name of [
      "A different element",
      "Add a neutron",
      "Explain the pattern",
      "Try a new pair",
      "7 protons, 9 neutrons",
    ])
      await activate(name);
    await expect(page.getByRole("status")).toContainText("nitrogen");
    await expect(page.getByText("Finish lesson")).toHaveCount(0);
    await page.setViewportSize({ width: 680, height: 320 });
    await activate("8 protons, 10 neutrons");
    await activate("Finish lesson");
    await expect(page.getByText("Review lesson")).toBeFocused();
    await page.reload();
    await expect(page.getByText(/^1 XP/)).toBeVisible();
    await expect(home.getByText("Inside the Atom · Completed")).toBeVisible();
    await expect(home.getByText(/^1 XP/)).toBeVisible();
  }
});
