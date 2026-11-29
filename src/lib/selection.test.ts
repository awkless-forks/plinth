// @ts-expect-error bun's built-in test module; run with `bun test src/lib` (no @types/bun installed)
import { describe, expect, test } from "bun:test";
import { fitSel, stepSel } from "./selection";

describe("fitSel", () => {
  test("nothing selected stays nothing selected", () => {
    expect(fitSel(-1, 5)).toBe(-1);
    expect(fitSel(-1, 0)).toBe(-1);
  });
  test("a selected row past the end comes back onto the list", () => {
    expect(fitSel(4, 5)).toBe(4);
    expect(fitSel(9, 5)).toBe(4);
    expect(fitSel(0, 5)).toBe(0);
    expect(fitSel(2, 0)).toBe(-1);
  });
});

describe("stepSel", () => {
  test("down and up step one row and stop at the ends", () => {
    expect(stepSel(1, 3, "down")).toBe(2);
    expect(stepSel(1, 3, "up")).toBe(0);
    expect(stepSel(2, 3, "down")).toBe(2);
    expect(stepSel(0, 3, "up")).toBe(0);
  });
  test("home and end jump to the first and last row", () => {
    expect(stepSel(1, 3, "home")).toBe(0);
    expect(stepSel(1, 3, "end")).toBe(2);
  });
  test("the first press with nothing selected lands on a row", () => {
    expect(stepSel(-1, 3, "down")).toBe(0);
    expect(stepSel(-1, 3, "up")).toBe(2);
    expect(stepSel(-1, 3, "home")).toBe(0);
    expect(stepSel(-1, 3, "end")).toBe(2);
  });
  test("an empty list has nothing to select", () => {
    expect(stepSel(-1, 0, "down")).toBe(-1);
    expect(stepSel(0, 0, "end")).toBe(-1);
  });
});
