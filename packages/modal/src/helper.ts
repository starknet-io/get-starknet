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

// Used when storage can't be read or written, so the order stays the same
// across renders.
let fallbackSortSeed: number | undefined;

function newSortSeed(): number {
  return Math.floor(Math.random() * 1_000_00);
}

export function getOrInitSortSeed(): number {
  const storage = getStorage();
  if (!storage) {
    fallbackSortSeed ??= newSortSeed();
    return fallbackSortSeed;
  }

  let stored: string | null;
  try {
    stored = storage.getItem(SORT_SEED_KEY);
  } catch {
    fallbackSortSeed ??= newSortSeed();
    return fallbackSortSeed;
  }

  const now = Math.floor(Date.now() / 1000);
  const expirationSeconds = 600; // 10 minutes

  let seed: number | undefined;
  if (stored) {
    const [seedStr, tsStr] = stored.split(":");
    const storedSeed = Number(seedStr);
    const ts = Number(tsStr);
    if (
      Number.isFinite(storedSeed) &&
      Number.isFinite(ts) &&
      now - ts <= expirationSeconds
    ) {
      seed = storedSeed;
    }
  }
  // A seed that could not be saved earlier is reused, so that a storage that
  // rejects writes (e.g. full) doesn't give a new order on every render.
  seed ??= fallbackSortSeed ?? newSortSeed();

  try {
    storage.setItem(SORT_SEED_KEY, `${seed}:${now}`);
  } catch {
    fallbackSortSeed = seed;
  }
  return seed;
}
