"use client";

import { useEffect, useState } from "react";
import { STELLAR_CCTP_DOMAIN } from "@cctp-sdk/stellar";
import { EVM_CHAINS, IRIS_URL } from "../lib/networks";
import { quoteFastFeeBps } from "../lib/cctp";
import { Flap } from "./Flap";

type Tab = "departures" | "arrivals";

/** "OP Sepolia" becomes "Optimism", "Base Sepolia" becomes "Base": the board names the chain, not the testnet. */
const displayName = (name: string) =>
  name.replace(/ (Sepolia|Fuji|Amoy)$/, "").replace(/^OP$/, "Optimism");

/** Circle quotes in basis points; show them as a percentage of the amount. */
const feeLabel = (bps: number | undefined) =>
  bps === undefined ? "…" : bps === 0 ? "Free" : `${(bps / 100).toFixed(3).replace(/0+$/, "")}%`;

/**
 * Live board of every route Rythm offers, with Circle's current fast-lane
 * fee for each. Departures leave Stellar; arrivals come to it.
 */
export function Board() {
  const [tab, setTab] = useState<Tab>("departures");
  const [fees, setFees] = useState<Record<string, number>>({});
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let live = true;
    const routes = EVM_CHAINS.flatMap((c) => [
      [`out-${c.key}`, STELLAR_CCTP_DOMAIN, c.domain] as const,
      [`in-${c.key}`, c.domain, STELLAR_CCTP_DOMAIN] as const,
    ]);
    Promise.allSettled(routes.map(([, s, d]) => quoteFastFeeBps(IRIS_URL, s, d))).then((res) => {
      if (!live) return;
      const next: Record<string, number> = {};
      res.forEach((r, i) => r.status === "fulfilled" && (next[routes[i][0]] = r.value));
      setFees(next);
      setOffline(res.every((r) => r.status === "rejected"));
    });
    return () => {
      live = false;
    };
  }, []);

  const out = tab === "departures";

  return (
    <section className="board" aria-label="Routes and live fees">
      <div className="board-head">
        <div className="board-tabs" role="tablist" aria-label="Direction">
          <button role="tab" aria-selected={out} onClick={() => setTab("departures")}>
            Departures
          </button>
          <button role="tab" aria-selected={!out} onClick={() => setTab("arrivals")}>
            Arrivals
          </button>
        </div>
        <p className="board-meta">{out ? "Leaving Stellar testnet" : "Arriving on Stellar testnet"}</p>
      </div>

      <table>
        <thead>
          <tr>
            <th scope="col">{out ? "To" : "From"}</th>
            <th scope="col">Fast fee</th>
            <th scope="col" className="hide-sm">
              Standard fee
            </th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody key={tab}>
          {EVM_CHAINS.map((c, i) => {
            const bps = fees[`${out ? "out" : "in"}-${c.key}`];
            return (
              <tr key={c.key}>
                <td>
                  <Flap text={displayName(c.name)} delay={i * 90} />
                </td>
                <td>
                  <Flap text={offline ? "n/a" : feeLabel(bps)} delay={i * 90 + 80} />
                </td>
                <td className="hide-sm">
                  <Flap text="Free" delay={i * 90 + 120} />
                </td>
                <td className="status">Opens soon</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="board-foot">
        Fees are Circle&rsquo;s live testnet quotes for the fast lane, as a share of the amount sent. Network fees are
        paid by Rythm.
      </p>
    </section>
  );
}
