import Link from "next/link";
import { Home } from "../components/Home";

const legs = [
  {
    title: "Sign once on Stellar",
    body: "Your wallet burns the USDC through Circle’s contract on Stellar. One approval, no other wallet needed.",
  },
  {
    title: "Circle attests",
    body: "Circle signs the burn, recipient included, usually within seconds on the fast lane.",
  },
  {
    title: "Arrival",
    body: "Rythm’s relayer submits the attestation and pays the gas. Native USDC lands at your address.",
  },
];

const reasons = [
  {
    title: "Any Stellar wallet",
    body: "Extensions and phone wallets through one picker. You never need an EVM wallet to send from Stellar.",
  },
  {
    title: "No gas tokens",
    body: "Rythm pays the fee where your USDC lands. Fee-bump sponsorship on Stellar is coming next.",
  },
  {
    title: "Nobody in the middle",
    body: "Circle attests the recipient, so the relayer can’t redirect a transfer, and anyone can complete one.",
  },
];

export default function Page() {
  return (
    <main>
      <Home>
        <h2>The journey</h2>
        <ol className="legs">
          {legs.map((l) => (
            <li key={l.title}>
              <h3>{l.title}</h3>
              <p>{l.body}</p>
            </li>
          ))}
        </ol>
        <p className="note">
          Coming to Stellar works the same way in reverse: burn with an EVM wallet, Circle attests, Rythm delivers on
          Stellar. <Link href="/docs#how-it-works">Read how it works</Link>.
        </p>
      </Home>

      <section className="wrap reasons" aria-labelledby="why">
        <h2 id="why">Made for people who live on Stellar</h2>
        <ul>
          {reasons.map((r) => (
            <li key={r.title}>
              <h3>{r.title}</h3>
              <p>{r.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <footer className="wrap foot">
        <p>
          Pre-alpha on Stellar testnet. The contracts are unaudited, so don&rsquo;t use real funds. Read the{" "}
          <Link href="/docs">docs</Link> or the code on <a href="https://github.com/rythm-stellar">GitHub</a>.
        </p>
        <p>Open source under MIT. Independent and not affiliated with Circle or the Stellar Development Foundation.</p>
      </footer>
    </main>
  );
}
