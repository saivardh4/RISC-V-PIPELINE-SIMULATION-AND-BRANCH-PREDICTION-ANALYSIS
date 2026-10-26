import { describe, it, expect } from "vitest";
import { bestFor, classifyProgram, recommend } from "./bp-data";

describe("branch predictor advisor", () => {
  it("picks tournament for loop trace (lowest CPI)", () => {
    expect(bestFor("loop")).toBe("tournament");
  });
  it("classifies recursion as fib profile", () => {
    expect(classifyProgram("a recursive fibonacci function").fib).toBe(1);
  });
  it("tight hardware budget favours cheaper predictors over tournament", () => {
    const r = recommend(classifyProgram("matrix multiply"), 0);
    expect(r.ranking[0]!.p).not.toBe("tournament");
  });
});
