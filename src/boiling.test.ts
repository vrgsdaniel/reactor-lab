import { expect, test } from "vitest";
import { compareWater } from "./boiling";

test("90 °C water can boil at 50 kPa", () => {
  expect(compareWater(90, 50)).toEqual({ boilingC: 81.3, relation: "above" });
});

test("at standard atmosphere 90 °C is below saturation and 100 °C meets the rounded threshold", () => {
  expect(compareWater(90, 101.325)).toEqual({
    boilingC: 100,
    relation: "below",
  });
  expect(compareWater(100, 101.325).relation).toBe("at");
});

test("105 °C can remain liquid at 200 kPa", () => {
  expect(compareWater(105, 200)).toEqual({
    boilingC: 120.2,
    relation: "below",
  });
});
