const steps = [
  { title: "Sign on Stellar", body: "One transaction from your Stellar wallet burns the USDC. No XLM needed." },
  { title: "Circle attests", body: "Circle signs the burn, usually within seconds on the fast lane." },
  { title: "Arrives on the other chain", body: "Our relayer submits it and pays the gas. Native USDC lands at your address." },
];

export default function Home() {
  return (
    <main className="page">
      <header className="top">
        <span className="brand">rythm</span>
        <a href="https://github.com/rythm-stellar">GitHub</a>
      </header>

      <section className="hero">
        <h1>
          USDC from Stellar
          <br />
          to anywhere.
        </h1>
        <p className="lede">
          Send USDC from Stellar to Ethereum, Base or Arbitrum, or bring it in, from the Stellar wallet you already
          use. Built on Circle&rsquo;s CCTP, so what arrives is native USDC.
        </p>
        <p className="status">In development. Testnet only, not ready for real funds.</p>
      </section>

      <section aria-labelledby="how">
        <h2 id="how">How sending out works</h2>
        <ol className="track">
          {steps.map((s) => (
            <li key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <footer className="foot">
        Open source under MIT. Rythm is independent and not affiliated with Circle or the Stellar Development
        Foundation.
      </footer>
    </main>
  );
}
