import { expect, test } from "@playwright/test";

test("compare nuclei and correct a mistaken isotope identification", async ({
  page,
}) => {
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await page.getByRole("link", { name: "Explore lessons" }).click();
  await button("Start lesson · 5–10 min").press("Enter");
  await expect(
    page.getByRole("heading", { name: "Two kinds of carbon" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(button("Make a prediction")).toBeFocused();
  await page.keyboard.press("Space");
  await button("A different element").press("Enter");
  await expect(button("Explain the pattern")).toBeDisabled();
  await button("Add a neutron").press("Space");
  await expect(page.getByRole("status")).toContainText("Carbon-13");
  await expect(page.getByRole("status")).toContainText("still has six protons");
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBe(true);
  await page.setViewportSize({ width: 812, height: 375 });
  await button("Remove a neutron").click();
  await expect(button("Remove a neutron")).toBeDisabled();
  await button("Explain the pattern").click();
  await page.getByText("Working backwards").click();
  await expect(page.getByText(/13 − 6 = 7/)).toBeVisible();
  await button("Try a new pair").click();
  await button("7 protons, 9 neutrons").click();
  await expect(page.getByRole("status")).toContainText("nitrogen");
  await button("8 protons, 10 neutrons").click();
  await expect(page.getByRole("status")).toContainText("Oxygen-18");
  await button("Finish lesson").click();
  await expect(button("Start lesson · 5–10 min")).toBeFocused();
});

test("read feedback above the phone navigation with a keyboard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto("/");
  await page.getByRole("navigation").getByText("Learn").press("Enter");
  for (const name of [
    "Start lesson · 5–10 min",
    "Make a prediction",
    "Carbon with a larger mass number",
    "Add a neutron",
  ]) {
    await page.getByRole("button", { name, exact: true }).press("Enter");
  }
  const result = page.getByRole("status");
  await expect(result).toContainText("Carbon-13");
  const nav = await page.getByRole("navigation").boundingBox();
  await expect
    .poll(
      async () => {
        const box = await result.boundingBox();
        return box!.y + box!.height;
      },
      { timeout: 1500 },
    )
    .toBeLessThanOrEqual(nav!.y);
});
