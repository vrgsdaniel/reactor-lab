import { expect, test } from "@playwright/test";

test("predict, explore and repeat Boiling Point", async ({ page }) => {
  await page.goto("/#home");
  await page.getByRole("navigation").getByText("Lab", { exact: true }).click();
  await page.getByText("Open Boiling Point").click();
  const lab = page.getByRole("region", { name: "Boiling Point" });
  await expect(lab).toContainText("90 °C is below");
  await lab.getByText("It stays liquid").click();
  await expect(lab).toContainText("90 °C is above");
  await expect(lab).toContainText("81.3 °C");
  await expect(
    lab.getByRole("link", { name: /Phase Change and Latent Heat/ }),
  ).toBeVisible();
  await lab.getByText("Explore freely").click();
  await lab.getByLabel("Absolute pressure").selectOption("200");
  await expect(lab).toContainText("120.2 °C");
  await lab.getByText("Yes", { exact: true }).click();
  await expect(lab).toContainText("Correct");
  await lab.getByText("Reset").click();
  await expect(lab).toContainText("90 °C is below");
  await expect(lab.getByText("It stays liquid")).toBeVisible();
  await expect(lab).not.toContainText("Correct");
});

test("exploration retains the selected conditions through rotation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/#lab");
  await page.getByText("Open Boiling Point").click();
  const lab = page.getByRole("region", { name: "Boiling Point" });
  await lab.getByText("It can boil").click();
  await lab.getByText("Explore freely").click();
  const slider = lab.getByRole("slider");
  await slider.press("Home");
  await expect(lab).toContainText("70 °C is below the boiling point at 50 kPa");
  await lab.getByLabel("Absolute pressure").selectOption("200");
  await slider.press("End");
  await expect(lab).toContainText(
    "130 °C is above the boiling point at 200 kPa",
  );
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBe(320);
  await page.setViewportSize({ width: 640, height: 320 });
  await expect(lab).toContainText(
    "130 °C is above the boiling point at 200 kPa",
  );
  await lab.getByText("Reset").click();
  await expect(lab).toContainText(
    "90 °C is below the boiling point at 101.325 kPa",
  );
});
