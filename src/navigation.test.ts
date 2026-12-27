import { expect, test } from "vitest";
import { currentPage } from "./navigation";

test("opening a saved destination or an invalid link always selects a page", () => {
  expect(currentPage("#library")).toBe("library");
  expect(currentPage("#unknown")).toBe("home");
  expect(currentPage("")).toBe("home");
});
