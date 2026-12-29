import { Home } from "../components/Home";

const outSteps = [
  { title: "Sign on Stellar", body: "One transaction from your Stellar wallet burns the USDC. Rythm pays the XLM fee." },
  { title: "Circle attests", body: "Circle signs the burn, usually within seconds on the fast lane." },
  { title: "USDC arrives", body: "Rythm submits the attestation and pays the gas. Native USDC lands at your address." },
];

const inSteps = [
  { title: "Burn on the source chain", body: "Sign with your EVM wallet. Your Stellar account is written into the message." },
  { title: "Circle attests", body: "Circle signs the burn, recipient included, so nobody can redirect it." },
  { title: "USDC arrives on Stellar", body: "Rythm delivers it through Circle’s forwarder and pays the Stellar fee." },
];

const features = [
  {
    title: "Any Stellar wallet",
    body: "Varial (formerly Freighter), xBull, Albedo, LOBSTR, Hana, Rabet and more. Phone wallets connect over WalletConnect.",
  },
  {
    title: "No XLM needed",
    body: "Coming next: fee-bump transactions and sponsored reserves, so Rythm covers Stellar network fees and trustline reserves.",
  },
  {
    title: "Non-custodial",
    body: "Circle’s contracts burn and mint. The recipient is attested, and anyone can complete a transfer.",
  },
];

function Track({ steps, label }: { steps: typeof outSteps; label: string }) {
  return (
    <ol className="track" aria-label={label}>
      {steps.map((s) => (
        <li key={s.title}>
          <h3>{s.title}</h3>
          <p>{s.body}</p>
        </li>
      ))}
    </ol>
  );
}

export default function Page() {
  return (
    <main className="page">
      <Home />

      <section className="how" aria-labelledby="how">
        <h2 id="how">How a transfer works</h2>
        <h3 className="track-title">Sending from Stellar</h3>
        <Track steps={outSteps} label="Sending from Stellar" />
        <h3 className="track-title">Bringing USDC to Stellar</h3>
        <Track steps={inSteps} label="Bringing USDC to Stellar" />
      </section>

      <section className="features" aria-labelledby="built">
        <h2 id="built">Built for Stellar</h2>
        <ul>
          {features.map((f) => (
            <li key={f.title}>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <footer className="foot">
        <p>
          Pre-alpha on Stellar testnet. The contracts are unaudited; don&rsquo;t use real funds.{" "}
          <a href="/docs">Read the docs</a> or <a href="/docs#roadmap">see the roadmap</a>.
        </p>
        <p>
          Open source under MIT. Rythm is independent and not affiliated with Circle or the Stellar Development
          Foundation.
        </p>
      </footer>
    </main>
  );
}
