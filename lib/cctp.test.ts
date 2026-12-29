import { describe, expect, it } from "vitest";
import { hexToBytes } from "viem";
import { parseAttributedHookData, STELLAR_TESTNET, encodeAttributedHookData } from "@cctp-sdk/stellar";
import { contractIdToBytes32, encodeForwardHookData, fastFee } from "./cctp";

const G = "GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN7";

describe("encodeForwardHookData", () => {
  it("matches the forwarder section of the SDK's attributed encoding", () => {
    const plain = hexToBytes(encodeForwardHookData(G));
    const attributed = encodeAttributedHookData({ forwardTo: G, recipient: G, minOut: 0n });
    // The attributed layout is Circle's forwarder format plus a trailing section.
    expect(Array.from(attributed.subarray(0, plain.length))).toEqual(Array.from(plain));
    expect(parseAttributedHookData(attributed).forwardTo).toBe(G);
  });

  it("rejects a non-Stellar recipient", () => {
    expect(() => encodeForwardHookData("0x0000000000000000000000000000000000000001")).toThrow();
    expect(() => encodeForwardHookData(G.slice(0, -1) + "A")).toThrow();
  });
});

describe("contractIdToBytes32", () => {
  it("encodes the forwarder as 32 bytes", () => {
    expect(contractIdToBytes32(STELLAR_TESTNET.cctpForwarder)).toMatch(/^0x[0-9a-f]{64}$/);
  });
});

describe("fastFee", () => {
  it("treats Circle's quote as basis points and rounds up", () => {
    expect(fastFee(10_000_000n, 1.3)).toBe(1_300n); // 10 USDC at 1.3 bps = 0.0013 USDC
    expect(fastFee(1n, 1.3)).toBe(1n);
    expect(fastFee(10_000_000n, 0)).toBe(0n);
  });
});
