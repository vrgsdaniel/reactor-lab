import { expect, test } from "vitest";
import { decay } from "./model";

test("equal half-lives halve the expectation while individual outcomes vary", () => {
  const draws = [0.1, 0.2, 0.3, 0.8];
  expect([0, 1, 2, 3].map((time) => decay(time, draws).expected)).toEqual([
    1, 0.5, 0.25, 0.125,
  ]);
  expect(decay(2, draws).remaining).toEqual([true, true, false, false]);
});
