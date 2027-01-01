import type { Page } from "@playwright/test";

export async function place(page: Page, count: number) {
  await page.getByText("Placement test", { exact: true }).press("Enter");
  for (const name of [
    "Same proton count",
    "Half remains",
    "Energy",
    "A nucleus splits",
  ].slice(0, count)) {
    await page.getByRole("button", { name, exact: true }).press("Enter");
  }
  await page.getByText("Placement test", { exact: true }).press("Enter");
}
