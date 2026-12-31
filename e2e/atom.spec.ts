import { expect, test } from "@playwright/test";

test("compare nuclei and correct a mistaken isotope identification", async ({
  page,
}) => {
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await page.goto("/#home");
  await page.getByRole("link", { name: "Explore lessons" }).click();
  await button("Start lesson · 5–10 min").press("Enter");
  await expect(
    page.getByRole("heading", { name: "Inside carbon-12" }),
  ).toBeFocused();
  await expect(page.getByText(/carbon-13/i)).toHaveCount(0);
  await page.keyboard.press("Tab");
  await expect(button("Make a prediction")).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page.getByText(/carbon-13/i)).toHaveCount(0);
  await button("A different element").press("Enter");
  await expect(button("Explain the pattern")).toBeDisabled();
  const nuclei = page.getByRole("figure");
  const original = "Carbon-12⊕⊕⊕⊕⊕⊕6 protons●●●●●●6 neutrons";
  const changed = "Carbon-13⊕⊕⊕⊕⊕⊕6 protons●●●●●●●7 neutrons";
  await expect(nuclei).toHaveText([original, original]);
  await button("Add a neutron").press("Space");
  await expect(nuclei).toHaveText([original, changed]);
  await expect(page.getByRole("status")).toContainText("Carbon-13");
  await expect(page.getByRole("status")).toContainText("still has six protons");
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBe(true);
  await page.setViewportSize({ width: 812, height: 375 });
  await button("Remove a neutron").click();
  await expect(button("Remove a neutron")).toBeDisabled();
  await expect(nuclei).toHaveText([original, original]);
  await button("Explain the pattern").click();
  await page.getByText("Working backwards").click();
  await expect(page.getByText(/13 − 6 = 7/)).toBeVisible();
  await button("Try a new pair").click();
  await page.setViewportSize({ width: 680, height: 320 });
  const wrong = button("7 protons, 9 neutrons");
  await wrong.press("Enter");
  await expect(page.getByRole("status")).toContainText("nitrogen");
  await expect(wrong).toBeFocused();
  await expect
    .poll(async () => {
      const focus = await wrong.boundingBox();
      const message = await page.getByRole("status").boundingBox();
      const nav = await page.getByRole("navigation").boundingBox();
      return focus!.y >= 6 && message!.y + message!.height <= nav!.y;
    })
    .toBe(true);
  await page.keyboard.press("Tab");
  await expect(button("8 protons, 10 neutrons")).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page.getByRole("status")).toContainText("Oxygen-18");
  await button("Finish lesson").click();
  await expect(button("Review lesson")).toBeFocused();
});

test("read feedback above the phone navigation with a keyboard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto("/#home");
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
  await expect(result).toContainText("Your prediction matches");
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
  const remove = page.getByRole("button", { name: "Remove a neutron" });
  await expect(remove).toBeFocused();
  await page.setViewportSize({ width: 680, height: 320 });
  await expect(remove).toBeFocused();
  const bottom = (await page.getByRole("navigation").boundingBox())!.y;
  for (const item of [
    remove,
    result,
    page.getByRole("button", { name: "Add a neutron" }),
    page.getByRole("heading", { name: "Carbon-12" }),
    page.getByRole("heading", { name: "Carbon-13" }),
    page.getByText("7 neutrons", { exact: true }),
  ]) {
    await expect
      .poll(
        async () => {
          const box = await item.boundingBox();
          return box && box.y >= 0 && box.y + box.height <= bottom;
        },
        { timeout: 1500 },
      )
      .toBe(true);
  }
  await page.keyboard.press("Space");
  await expect(
    page.getByRole("button", { name: "Add a neutron" }),
  ).toBeFocused();
});

test("Profile and About preserve an open lesson and its exit", async ({
  page,
}) => {
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await page.goto("/#home");
  await page.getByRole("link", { name: "Explore lessons" }).click();
  const start = button("Start lesson · 5–10 min");
  await start.click();
  await button("Profile settings").click();
  await page.getByRole("switch", { name: "Sound effects" }).check();
  await button("Close").click();
  await button("About Reactor Lab").click();
  await expect(
    page.getByRole("dialog", { name: "About Reactor Lab" }),
  ).toBeVisible();
  await button("Close").click();
  await expect(
    page.getByRole("heading", { name: "Inside carbon-12" }),
  ).toBeVisible();
  await button("Back to Learn").click();
  await expect(button("Resume lesson")).toBeFocused();
  await button("Profile settings").click();
  await expect(
    page.getByRole("switch", { name: "Sound effects" }),
  ).toBeChecked();
});

test("inspect carbon counts and compare the equation with the graph", async ({
  page,
}, testInfo) => {
  if (testInfo.project.name === "phone")
    await page.setViewportSize({ width: 680, height: 320 });
  await page.goto("/#home");
  await page.getByRole("link", { name: "Explore lessons" }).click();
  for (const name of [
    "Start lesson · 5–10 min",
    "Make a prediction",
    "Carbon with a larger mass number",
    "Add a neutron",
    "Explain the pattern",
  ])
    await page.getByRole("button", { name, exact: true }).click();

  await page.context().setOffline(true);
  await page.getByText("Explore the equation").press("Enter");
  for (const [symbol, meaning] of [
    ["A", "protons and neutrons"],
    ["Z", "protons only"],
    ["N", "neutrons only"],
  ]) {
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("button", { name: symbol, exact: true }),
    ).toBeFocused();
    await page.keyboard.press("Space");
    await expect(page.getByRole("status")).toContainText(meaning);
    await expect(page.getByRole("status")).toContainText("unitless");
    if (testInfo.project.name === "phone")
      await expect
        .poll(async () => {
          const definition = await page.getByRole("status").boundingBox();
          const nav = await page.getByRole("navigation").boundingBox();
          return definition!.y + definition!.height <= nav!.y;
        })
        .toBe(true);
  }
  const graph = page.getByRole("img", { name: /Mass number/ });
  await expect(graph).toHaveAccessibleName(/N = 7, A = 13/);
  const massBar = graph.locator("g").filter({ hasText: /^A/ });
  await expect(massBar).toHaveText("A13");
  const width = async () =>
    (await massBar.locator("rect").boundingBox())!.width;
  const before = await width();
  await page.getByRole("button", { name: "6 neutrons" }).click();
  await expect(page.locator("math").last()).toHaveText(/A=6\+6=12/);
  await expect(graph).toHaveAccessibleName(/N = 6, A = 12/);
  await expect(massBar).toHaveText("A12");
  expect((await width()) / before).toBeCloseTo(12 / 13);
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBe(true);
});
