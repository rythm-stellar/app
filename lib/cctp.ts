import { StrKey } from "@stellar/stellar-sdk";
import { bytesToHex } from "viem";

/**
 * Pure helpers for burning USDC toward Stellar. These belong in
 * `@cctp-sdk/core` as a source-side Stellar helper; they live here until the
 * SDK ships one, then this file should be deleted.
 */

const HEADER_LEN = 28; // 24 reserved bytes + 4-byte version, all zero

/**
 * hookData for Circle's Stellar CctpForwarder with plain delivery: the
 * forwarder mints, then transfers the USDC to `forwardTo` (a G... account or
 * C... contract). Layout: 24B reserved | 4B version | 4B BE length | ascii strkey.
 */
export function encodeForwardHookData(forwardTo: string): `0x${string}` {
  if (!StrKey.isValidEd25519PublicKey(forwardTo) && !StrKey.isValidContract(forwardTo)) {
    throw new Error("Stellar recipient must be a G... account or C... contract address");
  }
  const ascii = new TextEncoder().encode(forwardTo);
  const out = new Uint8Array(HEADER_LEN + 4 + ascii.length);
  new DataView(out.buffer).setUint32(HEADER_LEN, ascii.length, false);
  out.set(ascii, HEADER_LEN + 4);
  return bytesToHex(out);
}

/** A Soroban contract id (C...) as the bytes32 CCTP uses for mintRecipient/destinationCaller. */
export function contractIdToBytes32(contractId: string): `0x${string}` {
  return bytesToHex(StrKey.decodeContract(contractId));
}

/** minFinalityThreshold values: 1000 or below is the fast lane, 2000 is standard (finalized). */
export const FINALITY = { fast: 1000, standard: 2000 } as const;

/**
 * Circle quotes the fast-transfer fee in basis points (1 = 0.01%) of the
 * amount. Returns the fee cap in USDC base units, rounded up.
 */
export function fastFee(amount: bigint, feeBps: number): bigint {
  if (feeBps <= 0) return 0n;
  // Work in hundredths of a basis point so fractional quotes like 1.3 stay exact.
  const centiBps = BigInt(Math.round(feeBps * 100));
  return (amount * centiBps + 999_999n) / 1_000_000n;
}

/** Stellar USDC has 7 decimals; CCTP messages carry 6. */
export const toStellarUnits = (usdc6: bigint) => usdc6 * 10n;

export async function quoteFastFeeBps(irisUrl: string, sourceDomain: number, destDomain: number): Promise<number> {
  const res = await fetch(`${irisUrl}/v2/burn/USDC/fees/${sourceDomain}/${destDomain}`);
  if (!res.ok) throw new Error(`Circle fee quote failed (${res.status})`);
  const entries: { finalityThreshold: number; minimumFee: number }[] = await res.json();
  const fast = entries.find((e) => e.finalityThreshold <= FINALITY.fast);
  return fast?.minimumFee ?? 0;
}
