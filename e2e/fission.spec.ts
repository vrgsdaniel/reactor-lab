import { place } from "./placement";
import { test, expect } from "@playwright/test";

test("return from Control Rods and reconsider a prediction offline", async ({
  page,
  context,
}, info) => {
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const activate = (name: string) =>
    info.project.name === "phone"
      ? button(name).tap()
      : button(name).press("Enter");
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  await activate("Try Control Rods");
  await page.getByRole("navigation").getByText("Learn").click();
  await place(page, 3);
  await activate("Start Splitting the Atom");
  await activate("Make a prediction");
  await activate("Heat triggers the next split");
  await expect(page.getByRole("status")).toContainText("A neutron");
  await page.reload();
  await context.setOffline(true);
  await activate("Open Control Rods");
  await expect(page.getByText(/When rods absorb/)).toBeVisible();
  await page.setViewportSize({ width: 640, height: 320 });
  await activate("Return to Splitting the Atom");
  await expect(
    page.getByRole("heading", { name: "Follow a neutron" }),
  ).toBeFocused();
  await expect(page.getByRole("status")).toContainText("A neutron");
  await activate("Compare heat sources");
  await activate("Try the challenge");
  await activate("New fissions");
  await expect(page.getByRole("status")).toContainText("Try again");
  await expect(button("New fissions")).toBeInViewport({ ratio: 1 });
  await expect
    .poll(async () => {
      const message = await page.getByRole("status").boundingBox();
      const nav = await page.getByRole("navigation").boundingBox();
      return message!.y + message!.height <= nav!.y;
    })
    .toBe(true);
  await expect(button("Finish lesson")).toBeDisabled();
  await activate("Radioactive decay");
  await expect(page.getByRole("status")).toContainText("Correct");
  await activate("Finish lesson");
  await context.setOffline(false);
  await expect(page).toHaveURL(/#learn$/);
  const review = button("Review Splitting the Atom");
  await expect(review).toBeFocused();
  await expect(review).toBeInViewport({ ratio: 1 });
  const box = await review.boundingBox();
  const bar = await page.getByRole("navigation").boundingBox();
  expect(box!.y + box!.height).toBeLessThanOrEqual(bar!.y);
  await page.reload();
  await expect(button("Review Splitting the Atom")).toBeVisible();
});

test("return through browser history without storage", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "indexedDB", { value: undefined }),
  );
  await page.goto("/#learn");
  await place(page, 3);
  await expect(page.getByRole("alert")).toContainText("can’t be saved");
  const press = (name: string) =>
    page.getByRole("button", { name, exact: true }).press("Enter");
  await press("Start Splitting the Atom");
  await press("Make a prediction");
  await press("A neutron triggers the next split");
  await press("Open Control Rods");
  await expect(page.getByText(/When rods absorb/)).toBeFocused();
  await page.goBack();
  await expect(page.getByRole("status")).toContainText("Yes.");
  await press("Compare heat sources");
  await press("Try the challenge");
  await press("Radioactive decay");
  await press("Finish lesson");
  await expect(
    page.getByRole("button", { name: "Review Splitting the Atom" }),
  ).toBeFocused();
});
