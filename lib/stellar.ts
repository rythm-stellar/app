import { STELLAR } from "./networks";

export interface StellarAccount {
  /** False until the account has been funded with XLM. */
  exists: boolean;
  xlm: string;
  /** USDC balance, or null when the account has no USDC trustline yet. */
  usdc: string | null;
}

interface HorizonBalance {
  asset_type: string;
  asset_code?: string;
  asset_issuer?: string;
  balance: string;
}

export async function fetchStellarAccount(address: string): Promise<StellarAccount> {
  const res = await fetch(`${STELLAR.horizonUrl}/accounts/${address}`);
  if (res.status === 404) return { exists: false, xlm: "0", usdc: null };
  if (!res.ok) throw new Error(`Couldn't load the Stellar account (Horizon returned ${res.status})`);
  const { balances } = (await res.json()) as { balances: HorizonBalance[] };
  const xlm = balances.find((b) => b.asset_type === "native")?.balance ?? "0";
  const usdc = balances.find((b) => b.asset_code === "USDC" && b.asset_issuer === STELLAR.usdcIssuer);
  return { exists: true, xlm, usdc: usdc?.balance ?? null };
}

export const shortAddress = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`;

/** Trim Horizon's 7-decimal strings for display: "12.5000000" becomes "12.50". */
export function formatAmount(value: string, maxDecimals = 2): string {
  const n = Number(value);
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: Math.max(2, maxDecimals) });
}
