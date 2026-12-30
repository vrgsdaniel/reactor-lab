import { expect, test } from "vitest";
import { observe } from "./rods";

test("insertion increases absorption and reduces fission heating from the raised baseline", () => {
  expect(observe("raised")).toEqual({
    absorption: "least",
    heating: "baseline",
  });
  expect(observe("partway")).toEqual({ absorption: "more", heating: "lower" });
  expect(observe("deep")).toEqual({ absorption: "most", heating: "lowest" });
});
