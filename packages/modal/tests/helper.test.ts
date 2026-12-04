import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getLastConnectedWalletId,
  getOrInitSortSeed,
  setLastConnectedWalletId,
} from "../src/helper";

afterEach(() => {
  vi.unstubAllGlobals();
});

/** A window whose `localStorage` getter throws, as browsers do when storage is blocked. */
function stubBlockedStorage() {
  const blockedWindow = {};
  Object.defineProperty(blockedWindow, "localStorage", {
    get() {
      throw new DOMException("The operation is insecure.", "SecurityError");
    },
  });
  vi.stubGlobal("window", blockedWindow);
}

describe("storage helpers", () => {
  it("work without a window", () => {
    expect(typeof window).toBe("undefined");

    expect(getLastConnectedWalletId()).toBeNull();
    expect(() => setLastConnectedWalletId("braavos")).not.toThrow();
    expect(Number.isInteger(getOrInitSortSeed())).toBe(true);
  });

  it("work when the browser blocks storage", () => {
    stubBlockedStorage();

    expect(getLastConnectedWalletId()).toBeNull();
    expect(() => setLastConnectedWalletId("braavos")).not.toThrow();
    expect(() => setLastConnectedWalletId(null)).not.toThrow();
    expect(Number.isInteger(getOrInitSortSeed())).toBe(true);
  });

  it("keep the same sort seed across calls without storage", () => {
    stubBlockedStorage();

    expect(getOrInitSortSeed()).toBe(getOrInitSortSeed());
  });

  it("keep the same sort seed when reading storage throws", () => {
    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => {
          throw new DOMException("The operation is insecure.", "SecurityError");
        },
        setItem: () => {},
        removeItem: () => {},
      },
    });

    expect(getOrInitSortSeed()).toBe(getOrInitSortSeed());
  });

  it("keep the same sort seed when writing to storage throws", () => {
    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => null,
        setItem: () => {
          throw new DOMException(
            "The quota has been exceeded.",
            "QuotaExceededError",
          );
        },
        removeItem: () => {},
      },
    });

    expect(getOrInitSortSeed()).toBe(getOrInitSortSeed());
  });
});
