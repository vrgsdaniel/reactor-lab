import { place } from "./placement";
import { test, expect } from "@playwright/test";

test("follow a glossary entry to its equation and bibliography offline", async ({
  page,
  context,
}) => {
  await page.goto("/#library");
  const mass = page.getByRole("link", { name: "Mass number", exact: true });
  await expect(mass).toBeVisible();
  await context.setOffline(true);
  await mass.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Mass number" }),
  ).toBeFocused();
  await expect(page.getByRole("math")).toContainText("A=Z+N");
  await expect(page.getByRole("link", { name: /IUPAC/ })).toHaveAttribute(
    "href",
    "https://goldbook.iupac.org/terms/view/M03726",
  );
});

test("return to an open derivation after browsing or going back", async ({
  page,
  context,
}, info) => {
  await page.goto("/#learn");
  for (const name of [
    "Start lesson · 5–10 min",
    "Make a prediction",
    "A different element",
    "Add a neutron",
    "Explain the pattern",
    "Working backwards",
  ]) {
    await page.getByText(name, { exact: true }).click();
  }
  await context.setOffline(true);
  for (const width of [320, 740]) {
    await page.setViewportSize({ width, height: width === 320 ? 640 : 360 });
    const cite = page.getByRole("link", { name: /Library · Mass number/ });
    await cite.evaluate((node) => node.scrollIntoView({ block: "center" }));
    const y = await page.evaluate(() => scrollY);
    expect(y).toBeGreaterThan(0);
    if (info.project.name === "phone") await cite.tap();
    else await cite.press("Enter");
    await expect(
      page.getByRole("heading", { name: "Mass number" }),
    ).toBeVisible();
    if (width === 320) {
      await page.getByText("Browse all references").click();
      await page.getByText("Percentage", { exact: true }).click();
      await page.getByText("Return to lesson").press("Enter");
    } else await page.goBack();
    await expect(cite).toBeFocused();
    expect(await page.evaluate(() => scrollY)).toBe(y);
    await expect(page.getByText(/13 − 6 = 7/)).toBeVisible();

    if (width === 320) {
      // Return before the browser dispatches the pending topic hashchange.
      await cite.press("Enter");
      await page.getByText("Browse all references").click();
      const percentage = page.getByRole("link", {
        name: "Percentage",
        exact: true,
      });
      const back = page.getByRole("link", { name: "Return to lesson" });
      await percentage.evaluate(
        (topic, link) => {
          if (!(
            topic instanceof HTMLAnchorElement &&
            link instanceof HTMLAnchorElement
          ))
            throw new Error("Expected two reference links");
          topic.click();
          link.click();
        },
        await back.elementHandle(),
      );
      await expect(cite).toBeFocused();
      expect(await page.evaluate(() => scrollY)).toBe(y);

      await cite.press("Enter");
      const heading = page.getByRole("heading", { name: "Mass number" });
      await expect(heading).toBeFocused();
      await page.goBack();
      await expect(cite).toBeFocused();
      expect(await page.evaluate(() => scrollY)).toBe(y);
      await page.goForward();
      await expect(heading).toBeFocused();
      await page.getByText("Return to lesson").press("Enter");
      await expect(cite).toBeFocused();
      expect(await page.evaluate(() => scrollY)).toBe(y);
    }
  }
  await page.setViewportSize({ width: 360, height: 800 });
  const link = page.getByRole("link", { name: /Library · Mass number/ });
  await link.evaluate((node) => node.scrollIntoView({ block: "center" }));
  await link.press("Enter");
  await expect(page.getByText("Return to lesson")).toBeVisible();
  await page.setViewportSize({ width: 360, height: 320 });
  await page.getByText("Return to lesson").press("Enter");
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport({ ratio: 1 });
  const box = await link.boundingBox();
  const nav = await page.getByRole("navigation").boundingBox();
  expect(box!.y + box!.height).toBeLessThan(nav!.y);
});

test("unknown reference offers a safe route to the index", async ({ page }) => {
  await page.goto("/#library/%zz");
  await expect(page.getByRole("alert")).toContainText("Reference unavailable");
  await page.getByText("Exponent", { exact: true }).click();
  await page.reload();
  await expect(page.getByRole("link", { name: /Math Is Fun/ })).toHaveAttribute(
    "href",
    "https://www.mathsisfun.com/exponent.html",
  );
});

test("the Library tab pauses the lesson and preserves placement", async ({
  page,
}) => {
  await page.goto("/#learn");
  await place(page, 1);
  for (const name of [
    "Start Radioactivity",
    "Make a prediction",
    "Lose the same number each time",
    "Play",
  ]) {
    await page.getByRole("button", { name, exact: true }).click();
  }
  await page.getByRole("navigation").getByText("Library").click();
  await page.getByText("Return to lesson").click();
  await expect(
    page.getByRole("button", { name: "Play", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Expected · 100%")).toBeVisible();
  await page.getByRole("link", { name: /Library · Exponent/ }).click();
  await expect(page.getByRole("math")).toContainText("12×12=14");
  await page.getByText("Learn", { exact: true }).click();
  await expect(page.getByText(/^1 XP/)).toBeVisible();
});

for (const [credit, name, term, url] of [
  [
    2,
    "Where Energy Comes From",
    "Scientific notation",
    "https://www.mathsisfun.com/numbers/scientific-notation.html",
  ],
  [
    4,
    "From Heat to Electricity",
    "Percentage",
    "https://www.mathsisfun.com/percentage.html",
  ],
] as const) {
  test(name + " opens the matching classroom reference", async ({ page }) => {
    await page.goto("/#learn");
    await place(page, credit);
    await page.getByText("Start " + name, { exact: true }).click();
    await page.getByText("Library · " + term + " and source").click();
    await expect(
      page.getByRole("link", { name: /Math Is Fun/ }),
    ).toHaveAttribute("href", url);
    await page.getByText("Return to lesson").click();
    await expect(
      page.getByText("Make a prediction", { exact: true }),
    ).toBeVisible();
  });
}

test("Home describes and opens the Library", async ({ page }) => {
  await page.goto("/#home");
  const card = page.getByRole("main").getByRole("link", { name: /Library/ });
  await expect(card).toContainText("Look up terms, equations and sources.");
  await card.click();
  await expect(
    page.getByRole("heading", { name: "Glossary and equations" }),
  ).toBeVisible();
});

test("Library typesets fractions, percentage and a negative exponent after reload", async ({
  page,
}) => {
  await page.goto("/#library");
  await page.reload();
  const equations = page.getByRole("math");
  await expect(equations).toHaveCount(4);
  await expect(equations.locator("mfrac")).toHaveCount(5);
  const percent = equations.filter({ hasText: "25%" });
  await expect(percent.locator("mo")).toHaveText(["=", "÷", "="]);
  await expect(percent.locator("mfrac mn")).toHaveText(["1", "4"]);
  await expect(equations.locator("mo").filter({ hasText: "×" })).toHaveCount(2);
  await expect(equations.locator("msup").filter({ hasText: "10" })).toHaveText(
    "10−2",
  );
});
