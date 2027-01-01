import { test, expect, type Page } from "@playwright/test";

async function openPrediction(page: Page) {
  await page.getByRole("link", { name: "Explore lessons" }).click();
  await page.getByRole("button", { name: "Start lesson · 5–10 min" }).click();
  await page.getByRole("button", { name: "Make a prediction" }).click();
}

test("resume the interrupted comparison from Home and Learn", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto("/#home");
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
  await page.goto("/#home");
  await page.reload();
  await expect(page.getByText("Not started")).toBeVisible();
  await expect(page.getByText("Available reactors · None yet")).toBeVisible();
  await openPrediction(page);
  for (const name of [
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
  await next.goto("/#home");
  await next.getByText("Resume lesson").click();
  await expect(next.getByRole("status")).toContainText("nitrogen");
  await next.getByText("8 protons, 10 neutrons").click();
  await expect(next.getByRole("status")).toContainText("Oxygen-18");
  await next.reload();
  const home = await context.newPage();
  await home.goto("/#home");
  await expect(home.getByText(/Step 5 of 5/)).toBeVisible();
  await expect(home.getByText(/^0 XP/)).toBeVisible();
  await next.getByText("Finish lesson").press("Enter");
  await expect(next.getByText("Review lesson")).toBeFocused();
  await expect(home.getByText("Lesson complete")).toBeVisible();
  await expect(home.getByText(/^1 XP/)).toBeVisible();
  await expect(next.getByText("Start Radioactivity")).toBeVisible();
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
  await page.goto("/#home");
  await expect(page.getByRole("alert")).toContainText("this session");
  await openPrediction(page);
  for (const name of ["Home", "Resume lesson"]) {
    await page.getByText(name, { exact: true }).click();
  }
  await expect(
    page.getByRole("heading", { name: "What will change?" }),
  ).toBeVisible();
});

test("first launch through Control Rods resumes the saved Atom comparison on return", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Try Control Rods" }).press("Enter");
  await expect(page.getByText(/When rods absorb more neutrons/)).toBeFocused();
  await page.getByRole("button", { name: "It falls" }).click();
  await expect(page.getByText("Fission heating · baseline")).toBeVisible();
  await page.getByRole("navigation").getByText("Home").click();
  await page.getByRole("link", { name: "Explore lessons" }).click();
  for (const name of [
    "Start lesson · 5–10 min",
    "Make a prediction",
    "Carbon with a larger mass number",
    "Add a neutron",
  ]) {
    await page.getByRole("button", { name, exact: true }).click();
  }
  await expect(page.getByRole("status")).toContainText(
    "Your prediction matches",
  );
  await page.close();

  const reopened = await context.newPage();
  await reopened.setViewportSize({ width: 680, height: 320 });
  await reopened.goto("/");
  await expect(reopened.getByText(/Step 3 of 5/)).toBeVisible();
  await expect(
    reopened.getByRole("button", { name: "Try Control Rods" }),
  ).toHaveCount(0);
  await reopened.getByRole("link", { name: "Resume lesson" }).press("Enter");
  await expect(reopened).toHaveURL(/#learn\/inside-the-atom$/);
  await expect(
    reopened.getByRole("heading", { name: "Compare the nuclei" }),
  ).toBeFocused();
  await expect(
    reopened.getByRole("heading", { name: "Carbon-13" }),
  ).toBeVisible();
  await expect(reopened.getByRole("status")).toContainText(
    "Your prediction matches",
  );
  await reopened.getByRole("button", { name: "Remove a neutron" }).click();
  await expect(reopened.getByRole("status")).toContainText("Both nuclei");
});

test("a pending IndexedDB open does not delay the first experiment", async ({
  page,
}) => {
  await page.addInitScript(() => {
    // Simulate a browser that never dispatches success or error.
    Object.defineProperty(indexedDB, "open", {
      value: () => new EventTarget(),
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Try Control Rods" }).click();
  await expect(page.getByText(/When rods absorb more neutrons/)).toBeFocused({
    timeout: 2000,
  });
});

// Hold the write lock until the learner has taken a second action. Leave the
// checkpoint untouched and check the result only through the rendered app.
async function finishUnderContention(page: Page, otherTab?: Page) {
  await page.goto("/#home");
  await openPrediction(page);
  for (const name of [
    "A different element",
    "Add a neutron",
    "Explain the pattern",
    "Try a new pair",
    "8 protons, 10 neutrons",
  ]) {
    await page.getByRole("button", { name, exact: true }).click();
  }
  const finish = page.getByRole("button", { name: "Finish lesson" });
  await expect(finish).toBeEnabled();
  if (otherTab) {
    await otherTab.goto(page.url());
    await expect(otherTab.getByText("Finish lesson")).toBeVisible();
  }
  const release = await page.evaluateHandle(
    () =>
      new Promise<() => void>((resolve, reject) => {
        const request = indexedDB.open("reactor-lab");
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          const tx = db.transaction("lessons", "readwrite");
          const store = tx.objectStore("lessons");
          let held = true;
          tx.oncomplete = () => db.close();
          tx.onabort = () => reject(tx.error);
          function keepAlive() {
            if (held) store.count().onsuccess = keepAlive;
          }
          store.count().onsuccess = () => {
            keepAlive();
            resolve(() => {
              held = false;
            });
          };
        };
      }),
  );
  await finish.click();
  return () => release.evaluate((unlock) => unlock());
}

test("slow finish respects navigation to Home", async ({ page }) => {
  const release = await finishUnderContention(page);
  await page.getByRole("navigation").getByText("Home").click();
  await expect(page.getByText(/Step 5 of 5/)).toBeVisible();
  await release();
  await expect(page.getByText("Lesson complete")).toBeVisible();
  await expect(page).toHaveURL(/#home$/);
  await page.reload();
  await expect(page.getByText("Lesson complete")).toBeVisible();
});

test("slow finish locks the challenge until credit is committed", async ({
  page,
}) => {
  const release = await finishUnderContention(page);
  const wrong = page.getByRole("button", { name: "7 protons, 9 neutrons" });
  // A normal Playwright click would wait for the button to become enabled.
  await wrong.evaluate((button: HTMLButtonElement) => button.click());
  await expect(wrong).toBeDisabled();
  await expect(page.getByText("Finish lesson")).toBeDisabled();
  await release();
  await expect(page.getByText("Lesson complete")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Review lesson")).toBeVisible();
  await expect(page.getByText(/Step 5 of 5/)).toHaveCount(0);
});

test("slow finish rejects a stale answer queued in another tab", async ({
  page,
  context,
}) => {
  const other = await context.newPage();
  const release = await finishUnderContention(page, other);
  await other.getByRole("button", { name: "7 protons, 9 neutrons" }).click();
  await release();
  await expect(page.getByText("Review lesson")).toBeVisible();
  await other.goto("/#home");
  await expect(other.getByText("Lesson complete")).toBeVisible();
  await expect(other.getByText("Resume lesson")).toHaveCount(0);
});
