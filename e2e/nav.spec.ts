import { test, expect } from "@playwright/test";
test("navigate the four destinations and restore the active page", async ({
  page,
}) => {
  await page.goto("/#home");
  const nav = page.getByRole("navigation");
  for (const name of ["Home", "Learn", "Lab", "Library"]) {
    await nav.getByRole("link", { name, exact: true }).click();
    await expect(nav.locator("[aria-current=page]")).toHaveAccessibleName(name);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    ).toBe(true);
  }
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Library", exact: true }),
  ).toBeVisible();
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "Lab", exact: true }),
  ).toBeVisible();
});

test("the launch background stays navy before and after the app loads", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.route("**/*.js", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("html")).toHaveCSS("background-color", "rgb(8, 19, 33)");
  await page.unroute("**/*.js");
  await page.reload();
  await expect(page.getByRole("button", { name: "Try Control Rods" })).toBeVisible();
  await expect(page.locator("html")).toHaveCSS("background-color", "rgb(8, 19, 33)");
});
