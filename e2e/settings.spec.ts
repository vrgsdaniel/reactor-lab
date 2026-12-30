import { test, expect } from "@playwright/test";

test("profile remembers each combination of feedback preferences", async ({ page }) => {
  await page.goto("/#home");
  const profile = page.getByRole("button", { name: "Profile settings" });
  const sound = page.getByRole("switch", { name: "Sound effects" });
  const haptics = page.getByRole("switch", { name: "Haptics" });
  await profile.click();
  for (const [audio, touch] of [[true, false], [true, true], [false, true], [false, false]]) {
    await sound.setChecked(audio);
    await haptics.setChecked(touch);
    await page.reload();
    await profile.click();
    await expect(sound).toBeChecked({ checked: audio });
    await expect(haptics).toBeChecked({ checked: touch });
  }
});

test("tab feedback follows each preference even when vibration fails", async ({ page }) => {
  const effects: string[] = [];
  const errors: Error[] = [];
  page.on("pageerror", error => errors.push(error));
  page.on("console", message => {
    if (message.text().startsWith("effect:")) effects.push(message.text());
  });
  await page.addInitScript(() => {
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when) {
      console.log("effect:sound");
      start.call(this, when);
    };
    navigator.vibrate = () => {
      console.log("effect:haptics");
      throw new DOMException("Unavailable", "NotSupportedError");
    };
  });
  await page.goto("/#home");
  for (const [tab, option, expected] of [
    ["Learn", "Sound effects", ["effect:sound"]],
    ["Lab", "Haptics", ["effect:haptics", "effect:sound"]],
    ["Library", "Sound effects", ["effect:haptics"]],
    ["Home", "Haptics", []],
  ] as const) {
    await page.getByRole("button", { name: "Profile settings" }).click();
    const toggle = page.getByRole("switch", { name: option });
    effects.length = 0;
    await toggle.click();
    if (await toggle.isChecked()) {
      await expect.poll(() => effects).toEqual([option === "Haptics" ? "effect:haptics" : "effect:sound"]);
    }
    await page.getByRole("button", { name: "Close" }).click();
    effects.length = 0;
    const link = page.getByRole("navigation").getByRole("link", { name: tab, exact: true });
    await link.click();
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect.poll(() => effects.slice().sort()).toEqual(expected);
    expect(errors).toEqual([]);
  }
});

test("blocked storage keeps preferences usable until reload", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Storage blocked", "SecurityError");
      },
    });
  });
  await page.goto("/#home");
  const profile = page.getByRole("button", { name: "Profile settings" });
  const sound = page.getByRole("switch", { name: "Sound effects" });
  await profile.click();
  await expect(sound).not.toBeChecked();
  await sound.click();
  await expect(page.getByRole("status")).toHaveText("Changes only apply until you reload.");
  await page.getByRole("button", { name: "Close" }).click();
  await profile.click();
  await expect(sound).toBeChecked();
  await page.reload();
  await profile.click();
  await expect(sound).not.toBeChecked();
  await expect(page.getByRole("status")).toHaveCount(0);
});
