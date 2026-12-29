import { TESTNET_CHAINS } from "@cctp-sdk/core";
import { STELLAR_TESTNET, IRIS_SANDBOX } from "@cctp-sdk/stellar";

/** Rythm runs on testnet only until the contracts are audited. */
export const STELLAR = {
  ...STELLAR_TESTNET,
  name: "Stellar Testnet",
  horizonUrl: "https://horizon-testnet.stellar.org",
  explorer: "https://stellar.expert/explorer/testnet",
  /** Circle's testnet USDC issuer; its contract is STELLAR_TESTNET.usdc. */
  usdcIssuer: "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5",
};

export const IRIS_URL = IRIS_SANDBOX;

/** The EVM chains offered in the app, in display order. */
const KEYS = ["base", "arbitrum", "ethereum", "optimism", "avalanche", "polygon"] as const;
export type EvmChainKey = (typeof KEYS)[number];

export const EVM_CHAINS = KEYS.map((key) => {
  const c = TESTNET_CHAINS[key];
  return { key, name: c.name, domain: c.domain, explorer: c.blockExplorer };
});

export const evmChain = (key: EvmChainKey) => EVM_CHAINS.find((c) => c.key === key)!;
