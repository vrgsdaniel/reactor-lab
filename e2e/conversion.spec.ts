import { place } from "./placement";
import { test, expect } from "@playwright/test";

test("account for heat and work backward offline", async ({
  page,
  context,
}, info) => {
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const use = (name: string) =>
    info.project.name === "phone"
      ? button(name).tap()
      : button(name).press("Enter");
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  await use("Try Control Rods");
  await page.getByRole("navigation").getByText("Learn").click();
  await place(page, 4);
  await use("Start From Heat to Electricity");
  await use("Make a prediction");
  await use("It rises");
  await expect(page.getByText(/You predicted/)).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Trace 100 joules" }),
  ).toBeFocused();
  await page.reload();
  await context.setOffline(true);
  await expect(page.getByText(/You predicted/)).toBeVisible();
  await use("40%");
  await expect(page.getByText(/40 J electrical.*60 J rejected/)).toBeVisible();
  await page.setViewportSize({ width: 640, height: 320 });
  await expect(button("Explain the split")).toBeEnabled();
  await use("Explain the split");
  await use("Try the challenge");
  await use("100 J");
  await expect(page.getByRole("status")).toContainText("Try again");
  await expect(button("Finish lesson")).toBeDisabled();
  await use("200 J");
  await expect(page.getByRole("status")).toContainText("100 J ÷ 0.50 = 200 J");
  await expect(button("Finish lesson")).toBeEnabled();
  await use("Finish lesson");
  await page.getByRole("navigation").getByText("Lab").click();
  await page.getByText("Open Energy Conversion").click();
  await use("It falls");
  await expect(button("30%")).toHaveAttribute("aria-pressed", "true");
  await use("40%");
  await use("Free exploration");
  await expect(
    page.getByRole("heading", { name: "Free exploration" }),
  ).toBeFocused();
  await use("60%");
  await expect(page.getByText(/60 J electrical/)).toBeVisible();
  await use("Reset conversion");
  await expect(button("It falls")).toBeVisible();
  await use("It falls");
  await expect(button("30%")).toHaveAttribute("aria-pressed", "true");
  await context.setOffline(false);
  await page.goto("/#learn");
  await page.reload();
  await expect(button("Review From Heat to Electricity")).toBeVisible();
});
