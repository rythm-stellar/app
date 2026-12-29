import type { Metadata } from "next";
import Link from "next/link";
import { STELLAR } from "../../lib/networks";

export const metadata: Metadata = {
  title: "Docs: Rythm",
  description: "How Rythm moves USDC between Stellar and other chains, how to connect a wallet, fees, safety and the roadmap.",
};

const sections = [
  ["overview", "Overview"],
  ["how-it-works", "How a transfer works"],
  ["wallets", "Connecting a wallet"],
  ["testnet", "Trying it on testnet"],
  ["fees", "Fees and timing"],
  ["safety", "Safety and trust"],
  ["architecture", "How it's built"],
  ["relayer-api", "Relayer API"],
  ["addresses", "Contracts and networks"],
  ["faq", "FAQ"],
  ["roadmap", "Roadmap"],
  ["contributing", "Contributing"],
] as const;

const GH = "https://github.com/rythm-stellar";

const domains = [
  ["Ethereum", "0"],
  ["Avalanche", "1"],
  ["Optimism", "2"],
  ["Arbitrum", "3"],
  ["Base", "6"],
  ["Polygon PoS", "7"],
  ["Stellar", "27"],
];

const addresses = [
  ["CctpForwarder", STELLAR.cctpForwarder, "Mints inbound USDC and forwards it to the recipient named in the message."],
  ["MessageTransmitter", STELLAR.messageTransmitter!, "Checks Circle's attestations and records used nonces."],
  ["TokenMessengerMinter", STELLAR.tokenMessengerMinter!, "Burns outbound USDC (deposit_for_burn) and mints inbound USDC."],
  ["USDC (Stellar Asset Contract)", STELLAR.usdc!, `Circle's testnet USDC, issuer ${STELLAR.usdcIssuer}.`],
];

export default function Docs() {
  return (
    <main className="page">
      <header className="top">
        <Link href="/" className="brand">
          rythm
        </Link>
        <nav className="top-actions">
          <Link href="/docs" aria-current="page">
            Docs
          </Link>
          <a href={GH}>GitHub</a>
          <Link href="/" className="secondary">
            Open the app
          </Link>
        </nav>
      </header>

      <div className="docs">
        <nav className="toc" aria-label="On this page">
          <p className="toc-title">On this page</p>
          <ol>
            {sections.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`}>{label}</a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="prose">
          <h1>Rythm docs</h1>
          <p className="lede">
            Everything about how Rythm moves USDC between Stellar and other chains: what happens during a transfer,
            how to connect a wallet, what it costs, and how the pieces fit together.
          </p>
          <p className="callout">
            Rythm is pre-alpha and runs on testnets only. Wallet connection works today; transfers are being built in
            the open. Sections describe how Rythm works by design and say where a part isn&rsquo;t built yet.
          </p>

          <section id="overview">
            <h2>Overview</h2>
            <p>
              Rythm is a Stellar-first app for cross-chain USDC. It lets you send USDC from Stellar to Ethereum, Base,
              Arbitrum and other chains, and bring USDC from those chains to Stellar, using the Stellar wallet you
              already have.
            </p>
            <p>
              It runs on Circle&rsquo;s{" "}
              <a href="https://developers.circle.com/cctp">Cross-Chain Transfer Protocol (CCTP V2)</a>. CCTP doesn&rsquo;t
              lock tokens in a bridge or swap them through a pool. USDC is burned on the chain it leaves and minted by
              Circle on the chain it arrives at, so what you receive is native USDC, the same asset Circle issues on that
              chain.
            </p>
            <p>Rythm adds what a Stellar user needs around that engine:</p>
            <ul>
              <li>Connection to any Stellar wallet, in the browser or on a phone.</li>
              <li>A relayer that finishes each transfer and pays the network fees, so you don&rsquo;t need gas tokens.</li>
              <li>Checks that stop common mistakes, such as receiving USDC without a trustline.</li>
            </ul>
          </section>

          <section id="how-it-works">
            <h2>How a transfer works</h2>
            <p>
              Every CCTP transfer has three stages: a burn on the source chain, an attestation from Circle, and a mint on
              the destination chain.
            </p>

            <h3>Sending from Stellar</h3>
            <ol className="steps">
              <li>
                <strong>You sign one Stellar transaction.</strong> It calls <code>deposit_for_burn</code> on
                Circle&rsquo;s TokenMessengerMinter on Stellar, which burns your USDC and records a message: the amount,
                the destination chain and the recipient address there.
              </li>
              <li>
                <strong>Circle attests.</strong> Circle&rsquo;s attestation service watches for the burn and signs the
                message. On the fast lane this usually takes seconds.
              </li>
              <li>
                <strong>The relayer delivers.</strong> Rythm&rsquo;s relayer submits the message and attestation to
                Circle&rsquo;s MessageTransmitter on the destination chain, which mints USDC to your recipient. The
                relayer pays the destination gas.
              </li>
            </ol>
            <p className="aside">Status: planned. Tracked in app #1 and #2 and relayer #1.</p>

            <h3>Bringing USDC to Stellar</h3>
            <ol className="steps">
              <li>
                <strong>You burn on the source chain</strong> with an EVM wallet. The burn names Circle&rsquo;s
                CctpForwarder on Stellar as the mint recipient, and carries your Stellar address in its hook data, the
                part of the message reserved for instructions.
              </li>
              <li>
                <strong>Circle attests</strong> the whole message, your Stellar address included.
              </li>
              <li>
                <strong>The relayer delivers on Stellar</strong> by calling <code>mint_and_forward</code> on the
                forwarder. The forwarder mints the USDC and passes it to your account. The relayer pays the XLM fee.
              </li>
            </ol>
            <p className="aside">
              Status: the relayer side is built and tested against simulated networks; the app side is planned (app #3).
            </p>

            <h3>Why nobody can redirect a transfer</h3>
            <p>
              The recipient is part of the message Circle signs. If anyone changed it, the attestation would no longer
              match and Circle&rsquo;s contracts would reject it. The relayer can only carry the message as it is. Delivery
              is also permissionless: if Rythm&rsquo;s relayer were offline, anyone could submit the same message and
              attestation and the transfer would complete.
            </p>
          </section>

          <section id="wallets">
            <h2>Connecting a wallet</h2>
            <p>
              Rythm uses <a href="https://stellarwalletskit.dev">Stellar Wallets Kit</a>, so one Connect button covers
              most Stellar wallets. Rythm only reads your public address. Your wallet asks you to approve anything it
              signs.
            </p>
            <h3>Browser extension</h3>
            <ol>
              <li>Install a Stellar wallet extension, such as Varial (formerly Freighter), xBull, LOBSTR, Rabet or Hana.</li>
              <li>Switch the wallet to testnet.</li>
              <li>
                On Rythm, select <strong>Connect wallet</strong>, choose your wallet and approve the request.
              </li>
            </ol>
            <h3>Phone wallet</h3>
            <ol>
              <li>
                On a computer, select <strong>Connect wallet</strong> and choose <strong>WalletConnect</strong>.
              </li>
              <li>Scan the QR code with a Stellar wallet app that supports WalletConnect, such as LOBSTR.</li>
              <li>Approve the connection on your phone. Later signing requests appear on the phone too.</li>
            </ol>
            <p className="aside">
              Phone wallets need a WalletConnect project id on the deployment. If the wallet panel says phone wallets
              aren&rsquo;t configured, the site owner hasn&rsquo;t set it yet.
            </p>
            <h3>Disconnecting</h3>
            <p>
              Select <strong>Disconnect</strong> in the header. Rythm forgets the address; to revoke access fully,
              remove the site in your wallet&rsquo;s connected-sites settings.
            </p>
          </section>

          <section id="testnet">
            <h2>Trying it on testnet</h2>
            <ol className="steps">
              <li>
                <strong>Create or pick a testnet account</strong> in your wallet.
              </li>
              <li>
                <strong>Fund it with test XLM.</strong> Connect on Rythm; if the account doesn&rsquo;t exist yet, the
                wallet panel links to friendbot, Stellar&rsquo;s testnet faucet.
              </li>
              <li>
                <strong>Add a USDC trustline.</strong> In your wallet, add the asset USDC issued by{" "}
                <code className="break">{STELLAR.usdcIssuer}</code>. A trustline is your account&rsquo;s permission to
                hold an asset.
              </li>
              <li>
                <strong>Get test USDC</strong> from <a href="https://faucet.circle.com">Circle&rsquo;s faucet</a> by
                choosing Stellar testnet.
              </li>
            </ol>
            <p>Reconnect or reload and the panel shows your USDC and XLM balances.</p>
          </section>

          <section id="fees">
            <h2>Fees and timing</h2>
            <dl className="defs">
              <div>
                <dt>Circle&rsquo;s fast-transfer fee</dt>
                <dd>
                  Circle quotes it in basis points of the amount, per route (1 basis point is 0.01%). Some routes are
                  free. The app shows the live quote before you send.
                </dd>
              </div>
              <div>
                <dt>Standard transfers</dt>
                <dd>No Circle fee. Slower, because Circle waits for the source chain to finalize the burn.</dd>
              </div>
              <div>
                <dt>Network fees</dt>
                <dd>
                  Stellar fees are a fraction of a cent. Rythm&rsquo;s relayer pays the fee on the chain where USDC
                  arrives. Paying the Stellar fee for your outbound burn too, through fee-bump transactions, is planned
                  (relayer #2).
                </dd>
              </div>
              <div>
                <dt>Rythm&rsquo;s own fee</dt>
                <dd>None during the testnet phase. Any future service fee will be shown before you sign.</dd>
              </div>
            </dl>
            <h3>A note on decimals</h3>
            <p>
              USDC has 7 decimals on Stellar and 6 in CCTP messages and on EVM chains. Rythm converts between them, so 1
              USDC is 1 USDC on both sides. The amount that arrives is the amount sent minus any Circle fee.
            </p>
          </section>

          <section id="safety">
            <h2>Safety and trust</h2>
            <ul>
              <li>
                <strong>Non-custodial.</strong> Rythm never holds your funds. Circle&rsquo;s contracts burn and mint the
                USDC.
              </li>
              <li>
                <strong>Attested recipient.</strong> The destination address is signed by Circle, so neither Rythm nor
                the relayer can change it.
              </li>
              <li>
                <strong>No single point of failure.</strong> Anyone can deliver an attested message, not only
                Rythm&rsquo;s relayer.
              </li>
              <li>
                <strong>What you do trust:</strong> Circle, as issuer of USDC and operator of CCTP, and the code of this
                app to build the transaction you approve. Check the details your wallet shows before signing.
              </li>
              <li>
                <strong>Unaudited.</strong> The SDK&rsquo;s Soroban contracts haven&rsquo;t had an external audit. Use
                testnet only.
              </li>
            </ul>
          </section>

          <section id="architecture">
            <h2>How it&rsquo;s built</h2>
            <p>Rythm is three open-source repositories:</p>
            <dl className="defs">
              <div>
                <dt>
                  <a href={`${GH}/cctp_sdk`}>cctp_sdk</a>
                </dt>
                <dd>
                  The engine. A TypeScript SDK for CCTP V2 (<code>@cctp-sdk/core</code> for EVM chains,{" "}
                  <code>@cctp-sdk/stellar</code> for the Stellar side) plus Soroban contracts for receiving USDC on
                  Stellar. It is deliberately chain-neutral so any team can use it.
                </dd>
              </div>
              <div>
                <dt>
                  <a href={`${GH}/app`}>app</a>
                </dt>
                <dd>This website: Next.js, Stellar Wallets Kit, viem. Everything Stellar-specific lives here.</dd>
              </div>
              <div>
                <dt>
                  <a href={`${GH}/relayer`}>relayer</a>
                </dt>
                <dd>
                  A Node service built on the SDK&rsquo;s <code>StellarRelayer</code>. It waits for attestations,
                  delivers transfers and pays fees.
                </dd>
              </div>
            </dl>
            <p>
              When the app needs something every SDK user would benefit from, it builds it locally first and records it
              in <a href={`${GH}/cctp_sdk/blob/main/SDK_IMPROVEMENTS.md`}>SDK_IMPROVEMENTS.md</a>.
            </p>
          </section>

          <section id="relayer-api">
            <h2>Relayer API</h2>
            <p>The relayer exposes a small HTTP API. The app calls it after you sign a burn.</p>
            <table>
              <thead>
                <tr>
                  <th scope="col">Request</th>
                  <th scope="col">What it does</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>GET /health</code>
                  </td>
                  <td>Network and the fee-paying account.</td>
                </tr>
                <tr>
                  <td>
                    <code>POST /relays</code>
                  </td>
                  <td>
                    Body <code>{"{ burnTxHash, sourceDomain }"}</code>. Starts delivery and returns the job. Safe to call
                    again: it returns the existing job, or retries a failed one.
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>GET /relays/:burnTxHash</code>
                  </td>
                  <td>
                    Job status: <code>queued</code>, <code>relaying</code>, <code>complete</code> or <code>failed</code>
                    , with transaction hashes and any error.
                  </td>
                </tr>
              </tbody>
            </table>
            <p>
              <code>sourceDomain</code> is the CCTP domain of the chain where the burn happened:
            </p>
            <table className="narrow">
              <thead>
                <tr>
                  <th scope="col">Chain</th>
                  <th scope="col">Domain</th>
                </tr>
              </thead>
              <tbody>
                {domains.map(([c, d]) => (
                  <tr key={c}>
                    <td>{c}</td>
                    <td className="num">{d}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section id="addresses">
            <h2>Contracts and networks</h2>
            <p>Circle&rsquo;s CCTP contracts on Stellar testnet, as used by Rythm:</p>
            <dl className="defs">
              {addresses.map(([name, id, what]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>
                    <a className="break" href={`${STELLAR.explorer}/contract/${id}`}>
                      <code>{id}</code>
                    </a>
                    <br />
                    {what}
                  </dd>
                </div>
              ))}
            </dl>
            <p>Mainnet addresses will be listed here after they are verified on-chain.</p>
          </section>

          <section id="faq">
            <h2>FAQ</h2>
            <h3>Is this a wrapped token?</h3>
            <p>No. CCTP burns USDC on one chain and Circle mints native USDC on the other.</p>
            <h3>Do I need XLM or ETH?</h3>
            <p>
              To bring USDC in, you pay gas for the burn on the source chain, and Rythm pays the Stellar side. To send
              out, you currently need a little XLM for the Stellar transaction; fee sponsorship will remove that.
            </p>
            <h3>What if a transfer gets stuck?</h3>
            <p>
              Once Circle has attested a burn, it can always be delivered. Resubmit it from your transfer history (planned,
              app #6), or anyone can deliver it with the burn hash.
            </p>
            <h3>Can I send to an exchange deposit address?</h3>
            <p>
              Not yet. Exchange deposits on Stellar usually need a memo, which isn&rsquo;t supported. Send to your own
              wallet first.
            </p>
            <h3>Which chains are supported?</h3>
            <p>
              The testnets of Ethereum, Base, Arbitrum, Optimism, Avalanche and Polygon, to and from Stellar testnet.
              CCTP supports more chains, which can be added later.
            </p>
            <h3>Is Rythm affiliated with Circle or the Stellar Development Foundation?</h3>
            <p>No. Rythm is an independent open-source project built on their public infrastructure.</p>
          </section>

          <section id="roadmap">
            <h2>Roadmap</h2>
            <ol className="steps">
              <li>
                <strong>Send from Stellar, on testnet.</strong> Transfer form, Stellar burn through your wallet, relayer
                delivery to EVM chains.
              </li>
              <li>
                <strong>Bring to Stellar.</strong> EVM wallet burn, trustline setup with sponsored reserves, delivery on
                Stellar.
              </li>
              <li>
                <strong>Swaps at either end.</strong> Start from XLM; choose to receive XLM.
              </li>
              <li>
                <strong>Mainnet</strong>, after an external audit, with anchor on- and off-ramps and a mobile app.
              </li>
            </ol>
          </section>

          <section id="contributing">
            <h2>Contributing</h2>
            <p>
              Rythm is open source under MIT and is applying to the <a href="https://www.drips.network">Drips</a> Stellar
              Wave. Every planned piece of work is an issue with acceptance criteria:
            </p>
            <ul>
              <li>
                <a href={`${GH}/app/issues`}>App issues</a>: transfer screens, wallets, tracker, accessibility.
              </li>
              <li>
                <a href={`${GH}/relayer/issues`}>Relayer issues</a>: outbound delivery, fee sponsorship, persistence.
              </li>
              <li>
                <a href={`${GH}/cctp_sdk/issues`}>SDK issues</a>: chain-neutral improvements to the engine.
              </li>
            </ul>
            <p>
              Pick an issue, comment that you&rsquo;re taking it, and open a pull request that links it. Keep pull
              requests focused, with tests for logic changes. Issues labelled <em>good first issue</em> are a gentle
              place to start.
            </p>
          </section>
        </article>
      </div>

      <footer className="foot">
        <p>Open source under MIT. Rythm is independent and not affiliated with Circle or the Stellar Development Foundation.</p>
      </footer>
    </main>
  );
}
