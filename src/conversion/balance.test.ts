import { expect, test } from "vitest";
import { balance, checkInput } from "./balance";

test("100 J at 40% splits into electricity and rejected heat", () => {
  expect(balance(40)).toEqual({ electricity: 40, rejected: 60 });
});

test("only 200 J at half efficiency delivers the requested 100 J", () => {
  expect(checkInput(50)).toEqual({ output: 25, correct: false });
  expect(checkInput(100)).toEqual({ output: 50, correct: false });
  expect(checkInput(200)).toEqual({ output: 100, correct: true });
});
