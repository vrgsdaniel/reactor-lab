import { expect, test } from "vitest";
import { balance } from "./balance";

test("100 J at 40% splits into electricity and rejected heat", () => {
  expect(balance(40)).toEqual({ electricity: 40, rejected: 60 });
});
