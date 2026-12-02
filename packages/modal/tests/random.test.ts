import { afterEach, describe, expect, it, vi } from "vitest";
import { MersenneTwister, shuffle } from "../src/random";

// `randomNumber` is private; expose it to the spy as a public method.
type WithRawOutput = { randomNumber: () => number };

/** Makes every `MersenneTwister` return `output` as its raw 32-bit draw. */
function forceRawOutput(output: number) {
  vi.spyOn(
    MersenneTwister.prototype as unknown as WithRawOutput,
    "randomNumber",
  ).mockReturnValue(output);
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("MersenneTwister", () => {
  it("returns values in [0, 1)", () => {
    // Force the largest 32-bit output the generator can produce.
    forceRawOutput(0xffffffff);
    expect(new MersenneTwister(42).random()).toBeLessThan(1);
  });

  it("returns 0 for the smallest output", () => {
    forceRawOutput(0);
    expect(new MersenneTwister(42).random()).toBe(0);
  });
});

describe("shuffle", () => {
  it("returns a permutation of the input", () => {
    const input = ["a", "b", "c", "d", "e", "f"];
    for (const seed of [0, 1, 1234, 99_999]) {
      const shuffled = shuffle(seed, input);
      expect(shuffled).toHaveLength(input.length);
      expect([...shuffled].sort()).toEqual(input);
    }
  });

  it("is deterministic for a given seed", () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8];
    expect(shuffle(7, input)).toEqual(shuffle(7, input));
  });

  it("keeps a permutation when the generator hits its largest output", () => {
    // Every draw at the top of the range: j must still stay within [0, i].
    forceRawOutput(0xffffffff);
    const input = ["a", "b", "c"];
    const shuffled = shuffle(1, input);
    expect(shuffled).toHaveLength(input.length);
    expect([...shuffled].sort()).toEqual(input);
  });
});
