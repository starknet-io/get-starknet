import { describe, expect, it } from "vitest";
import { MersenneTwister, shuffle } from "../src/random";

type WithRawOutput = { randomNumber: () => number };

describe("MersenneTwister", () => {
  it("returns values in [0, 1)", () => {
    const rng = new MersenneTwister(42);
    // Force the largest 32-bit output the generator can produce.
    (rng as unknown as WithRawOutput).randomNumber = () => 0xffffffff;
    expect(rng.random()).toBeLessThan(1);
  });

  it("returns 0 for the smallest output", () => {
    const rng = new MersenneTwister(42);
    (rng as unknown as WithRawOutput).randomNumber = () => 0;
    expect(rng.random()).toBe(0);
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
    const raw = Object.getOwnPropertyDescriptor(
      MersenneTwister.prototype,
      "randomNumber",
    );
    Object.defineProperty(MersenneTwister.prototype, "randomNumber", {
      configurable: true,
      value: () => 0xffffffff,
    });
    try {
      const input = ["a", "b", "c"];
      const shuffled = shuffle(1, input);
      expect(shuffled).toHaveLength(input.length);
      expect([...shuffled].sort()).toEqual(input);
    } finally {
      if (raw) {
        Object.defineProperty(MersenneTwister.prototype, "randomNumber", raw);
      }
    }
  });
});
