import { expect, test } from "vitest";
import { mastery } from "./mastery";

test("only distinct mastered prerequisites count, while old checkpoints remain accessible", () => {
  const result = mastery(
    {
      "inside-the-atom": { completed: true },
      "binding-energy": { completed: false, stage: "prediction" },
      "from-heat-to-electricity": { completed: true },
    },
    ["inside-the-atom", "inside-the-atom"],
  );
  expect(result.xp).toBe(2);
  expect(result.locks["binding-energy"]).toEqual([]);
  expect(result.locks["splitting-the-atom"]).toEqual([
    "radioactivity",
    "binding-energy",
  ]);
  expect(result.locks["from-heat-to-electricity"]).toEqual([]);
});

test("later placement never supplies an earlier missing prerequisite", () => {
  const result = mastery({}, ["radioactivity"]);
  expect(result.xp).toBe(1);
  expect(result.locks.radioactivity).toEqual(["inside-the-atom"]);
  expect(result.locks["binding-energy"]).toEqual(["inside-the-atom"]);
});
