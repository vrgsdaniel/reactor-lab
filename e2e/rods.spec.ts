import { test, expect } from "@playwright/test";

test("predict and compare from raised rods", async ({ page }) => {
  await page.goto("/#home");
  await page.getByRole("navigation").getByText("Lab").click();
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Try Control Rods").click();
  await expect(button("Deep")).toHaveCount(0);
  await button("It falls").click();
  await expect(page.getByText("Fission heating · baseline")).toBeVisible();
  await expect(button("Deep")).toBeDisabled();
  const diagram = page.getByRole("img", { name: /rod\./ });
  await expect(
    page.getByRole("link", { name: "NRC glossary · Control rod" }),
  ).toBeVisible();
  await expect(page.getByText("Neutron absorption · least")).toBeVisible();
  const raised = await diagram.screenshot();
  await button("Partway").click();
  await expect(page.getByText("Neutron absorption · more")).toBeVisible();
  const partway = await diagram.screenshot();
  expect(partway.equals(raised)).toBe(false);
  await expect(
    page.getByText("Fission heating · lower", { exact: true }),
  ).toBeVisible();
  await button("Deep").click();
  const deep = await diagram.screenshot();
  expect(deep.equals(partway)).toBe(false);
  expect(deep.equals(raised)).toBe(false);
  await expect(page.getByText("Fission heating · lowest")).toBeVisible();
});

for (const [width, height] of [
  [320, 640],
  [740, 360],
]) {
  test(`feedback, free comparison and reset at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/#home");
    await page.getByRole("navigation").getByText("Lab").click();
    const click = async (name: string) => {
      const control = page.getByRole("button", { name, exact: true });
      await control.scrollIntoViewIfNeeded();
      expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await control.click();
      expect(
        await page.evaluate(() => document.body.scrollWidth),
      ).toBeLessThanOrEqual(width);
    };
    await click("Try Control Rods");
    await click("It rises");
    await click("Partway");
    await expect(page.getByText(/Revisit your prediction/)).toBeVisible();
    await click("Deep");
    await expect(page.getByText("Neutron absorption · most")).toBeVisible();
    await click("Raised");
    await expect(page.getByText("Fission heating · baseline")).toBeVisible();
    await click("Deep");
    await click("Yes");
    await expect(
      page.getByRole("link", { name: "NRC glossary · Decay heat" }),
    ).toBeVisible();
    await expect(page.getByText(/Think again/)).toBeVisible();
    await click("No");
    await expect(page.getByText(/Correct.*decay heat/)).toBeVisible();
    await click("Reset");
    await expect(page.getByText(/decay heat/)).toHaveCount(0);
    await click("It falls");
    await expect(page.getByRole("img", { name: /Raised rod/ })).toBeVisible();
    await click("Partway");
    await expect(page.getByText(/You predicted correctly/)).toBeVisible();
  });
}
