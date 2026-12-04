import type { Store } from "@starknet-io/get-starknet-discovery";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GetStarknetProvider } from "../src/provider";
import { WalletList } from "../src/wallet-list";

const emptyStore: Store = {
  getWallets: () => [],
  subscribe: () => () => {},
  _refreshInjectedWallets: () => {},
};

describe("server rendering", () => {
  it("renders the wallet list without a window", () => {
    expect(typeof window).toBe("undefined");

    const html = renderToString(
      <GetStarknetProvider store={emptyStore}>
        <WalletList>
          {(wallet) => <span key={wallet.name}>{wallet.name}</span>}
        </WalletList>
      </GetStarknetProvider>,
    );

    expect(html).toContain("Braavos");
  });
});
