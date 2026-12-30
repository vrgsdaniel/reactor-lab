import { test, expect } from "@playwright/test";

test("resume the interrupted comparison from Home and Learn", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto("/");
  const click = (name: string) =>
    page.getByText(name, { exact: true }).press("Enter");
  await click("Explore lessons");
  await page.reload();
  await click("Start lesson · 5–10 min");
  await click("Make a prediction");
  await click("Carbon with a larger mass number");
  await click("Add a neutron");
  await expect(page.getByRole("status")).toContainText(
    "Your prediction matches",
  );
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Compare the nuclei" }),
  ).toBeFocused();
  await click("Home");
  await page.reload();
  await expect(page.getByText(/Step 3 of 5/)).toBeVisible();
  await click("Resume lesson");
  await expect(page.getByRole("status")).toContainText(
    "Your prediction matches",
  );
  await click("Remove a neutron");
  await expect(page.getByRole("status")).toContainText("Both nuclei");
  await click("Back to Learn");
  await expect(page.getByText("Resume lesson")).toBeFocused();
  await page.reload();
  await click("Resume lesson");
  await expect(page.getByRole("status")).toContainText("Both nuclei");
});

test("finish after restarting at the challenge and keep credit during review", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.reload();
  await expect(page.getByText("Not started")).toBeVisible();
  await expect(page.getByText("Available reactors · None yet")).toBeVisible();
  for (const name of [
    "Explore lessons",
    "Start lesson · 5–10 min",
    "Make a prediction",
    "A different element",
    "Add a neutron",
    "Explain the pattern",
    "Try a new pair",
    "7 protons, 9 neutrons",
  ]) {
    await page.getByText(name, { exact: true }).click();
  }
  await expect(page.getByRole("status")).toContainText("nitrogen");
  await page.close();
  const next = await context.newPage();
  await next.setViewportSize({ width: 680, height: 320 });
  await next.goto("/");
  await next.getByText("Resume lesson").click();
  await expect(next.getByRole("status")).toContainText("nitrogen");
  await next.getByText("8 protons, 10 neutrons").click();
  await expect(next.getByRole("status")).toContainText("Oxygen-18");
  await next.reload();
  const home = await context.newPage();
  await home.goto("/");
  await expect(home.getByText(/Step 5 of 5/)).toBeVisible();
  await next.getByText("Finish lesson").press("Enter");
  await expect(next.getByText("Review lesson")).toBeFocused();
  await expect(home.getByText("Lesson complete")).toBeVisible();
  await next.reload();
  await expect(next.getByText("Lesson complete")).toBeVisible();
  await next.getByText("Review lesson").click();
  await expect(
    next.getByRole("heading", { name: "Inside carbon-12" }),
  ).toBeVisible();
  await next.getByRole("navigation").getByText("Home").click();
  await next.reload();
  await expect(next.getByText("Lesson complete")).toBeVisible();
  await expect(
    next.getByText(/Next challenge · Try Control Rods/),
  ).toBeVisible();
  await expect(next.getByText(/Step 1 of 5/)).toBeVisible();
});

test("continue in memory when IndexedDB is disabled", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "indexedDB", { value: undefined }),
  );
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText("this session");
  for (const name of [
    "Explore lessons",
    "Start lesson · 5–10 min",
    "Make a prediction",
    "Home",
    "Resume lesson",
  ]) {
    await page.getByText(name, { exact: true }).click();
  }
  await expect(
    page.getByRole("heading", { name: "What will change?" }),
  ).toBeVisible();
});
