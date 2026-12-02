---
"@starknet-io/get-starknet-modal": patch
---

Keep `MersenneTwister.random()` below 1 so the wallet shuffle never adds an `undefined` entry.
