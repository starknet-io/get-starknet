const LAST_CONNECTED_WALLET_KEY = "get-starknet.last-connected-wallet";
const SORT_SEED_KEY = "get-starknet.sort-seed";

/**
 * Returns `localStorage`, or `null` when there is none: during server
 * rendering, or when the browser blocks storage (e.g. a sandboxed iframe or
 * disabled site data), where reading `window.localStorage` throws.
 */
function getStorage(): Storage | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

function readItem(key: string): string | null {
  try {
    return getStorage()?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function writeItem(key: string, value: string | null) {
  try {
    const storage = getStorage();
    if (value) {
      storage?.setItem(key, value);
    } else {
      storage?.removeItem(key);
    }
  } catch {
    // Storage is full or blocked: nothing to persist to.
  }
}

export function getLastConnectedWalletId(): string | null {
  return readItem(LAST_CONNECTED_WALLET_KEY) || null;
}

export function setLastConnectedWalletId(walletId: string | null) {
  writeItem(LAST_CONNECTED_WALLET_KEY, walletId);
}

// Used when there is no storage, so the order stays the same across renders.
let fallbackSortSeed: number | undefined;

export function getOrInitSortSeed(): number {
  if (!getStorage()) {
    fallbackSortSeed ??= Math.floor(Math.random() * 1_000_00);
    return fallbackSortSeed;
  }

  const now = Math.floor(Date.now() / 1000);
  const expirationSeconds = 600; // 10 minutes
  const stored = readItem(SORT_SEED_KEY);

  function write(seed: number, timestamp: number) {
    writeItem(SORT_SEED_KEY, `${seed}:${timestamp}`);
    return seed;
  }

  if (stored) {
    const [seedStr, tsStr] = stored.split(":");
    const seed = Number(seedStr);
    const ts = Number(tsStr);
    if (Number.isFinite(seed) && Number.isFinite(ts)) {
      if (now - ts > expirationSeconds) {
        const newSeed = Math.floor(Math.random() * 1_000_00);
        return write(newSeed, now);
      }
      return write(seed, now);
    }
  }

  const newSeed = Math.floor(Math.random() * 1_000_00);
  return write(newSeed, now);
}
