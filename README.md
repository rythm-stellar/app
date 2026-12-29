# Rythm

**Move USDC between Stellar and other chains from any Stellar wallet, without holding XLM.**

Rythm is a Stellar-first app for cross-chain USDC. Send USDC from Stellar to Ethereum, Base or Arbitrum, or
bring it in from those chains to Stellar, with the wallet you already use, on desktop or phone. Under the hood
it runs on Circle's Cross-Chain Transfer Protocol (CCTP V2), so the USDC that arrives is native USDC issued by
Circle. It isn't a wrapped token, and there's no liquidity pool in the middle.

> **Status: pre-alpha, testnet only.** Rythm is in active development and isn't ready for real funds. See
> [Where things stand](#where-things-stand).

## Why

Moving USDC *within* Stellar costs a fraction of a cent and settles in seconds. Getting USDC *onto* or *off*
Stellar is harder:

- **Centralized exchanges** mean an account, a withdrawal fee and waiting on someone else.
- **Wrapped-token bridges** hand you an IOU instead of USDC, and their pools can be drained.
- **Gas on both sides.** Most bridges assume you hold the gas token of every chain you touch. A Stellar user
  sending to Base needs ETH there; someone arriving from Base needs XLM, plus a USDC trustline, before they can
  receive anything.

Circle's CCTP fixes the first two: USDC is burned on one chain and minted, by Circle, on the other. Rythm
fixes the third, and wraps the whole thing in something a Stellar user recognizes.

## How a transfer works

**Sending out (Stellar to another chain)**

1. You connect your Stellar wallet, choose a destination chain, and enter the address and amount.
2. You sign one transaction on Stellar. It burns your USDC through Circle's contract on Stellar.
3. Circle sees the burn and signs an attestation, typically within seconds on the fast lane.
4. Rythm's relayer submits that attestation on the destination chain, where Circle's contract mints the USDC to
   the address you entered. The relayer pays the destination gas.

**Bringing in (another chain to Stellar)**

1. You connect an EVM wallet on the source chain and pick the Stellar account to receive.
2. You sign the burn on the source chain. The Stellar recipient is written into the message Circle attests.
3. Circle attests the burn.
4. The relayer delivers it on Stellar through Circle's forwarder contract, paying the Stellar fee. If the account
   has no USDC trustline yet, Rythm helps set one up first.

In both directions **the relayer can't change where the money goes**. The recipient is part of the message
Circle signs. The relayer only pays fees to move it along, and delivery is permissionless, so if Rythm's
relayer were offline anyone could finish the transfer.

## Built for Stellar

The cross-chain engine is the same for every ecosystem. What makes Rythm worth using on Stellar is everything
around it:

- **Any Stellar wallet, desktop or mobile.** Varial (formerly Freighter), xBull, Albedo, LOBSTR, Hana and Rabet
  through Stellar Wallets Kit, and phone wallets through WalletConnect: scan a QR code with your phone and approve
  the transfer there. SEP-7 payment links are a fallback for wallets without WalletConnect.
- **No XLM required.** Stellar has tools other chains don't. Rythm wraps your outbound burn in a *fee-bump
  transaction*, so the relayer pays the network fee. For new users arriving on Stellar, *sponsored reserves*
  let Rythm cover the trustline reserve, or create the account.
- **Start from what you hold.** Holding XLM instead of USDC? Swap on Stellar's built-in exchange and send in one
  flow. Arriving on Stellar? Choose to receive XLM instead of USDC. *(Planned.)*
- **Stellar addresses as people use them.** Federation names such as `name*lobstr.co`, and memos for exchange
  deposits. *(Planned.)*
- **Bank to any chain.** Through Stellar anchors (SEP-24): deposit from a bank account into USDC on Stellar, then
  send it anywhere CCTP reaches. *(Later.)*

## What this means for Stellar

Every chain wants USDC to flow *to* it. Rythm makes Stellar a good place to *start* from: hold USDC where it's
cheapest to move, and reach other ecosystems from there in one step. Each transfer that begins or ends on Stellar
is native USDC moving through Stellar's own CCTP contracts, with no wrapped asset to trust.

## How it's built

Rythm is split into three open-source repos under [`rythm-stellar`](https://github.com/rythm-stellar):

| Repo | What it does |
|---|---|
| [`cctp_sdk`](https://github.com/rythm-stellar/cctp_sdk) | The engine: a TypeScript SDK for CCTP V2 (`@cctp-sdk/core`, `@cctp-sdk/stellar`) and Soroban contracts for receiving USDC on Stellar. It is deliberately **not** Stellar-specific, so any app on any chain can use it. |
| **`app`** (this repo) | The Stellar-first website, and later a mobile app. Wallets, sending, tracking and every Stellar-specific feature live here. |
| [`relayer`](https://github.com/rythm-stellar/relayer) | The backend that completes transfers in both directions and pays network fees, so users don't need gas tokens. |

The SDK stays neutral; the app carries the Stellar experience. Where the app needs something the SDK should
offer every integrator, it builds it locally first and records the request in the SDK's
[`SDK_IMPROVEMENTS.md`](https://github.com/rythm-stellar/cctp_sdk/blob/main/SDK_IMPROVEMENTS.md).

A small contracts repo is planned too. A Soroban transaction can make only one contract call, so collecting a
service fee and burning, or swapping and burning, in a single signature needs a router contract of our own.

## Safety

- **Non-custodial.** Rythm never holds your funds. USDC is burned by Circle's contract on one chain and minted by
  Circle's contract on the other.
- **The recipient is attested.** It's part of the message Circle signs, so neither the relayer nor Rythm can
  redirect a transfer.
- **Nothing depends on Rythm's relayer.** Anyone can deliver an attested message.
- **Unaudited.** The SDK's Soroban contracts haven't had an external audit. Don't use real funds yet.

## Where things stand

| Piece | Status |
|---|---|
| CCTP SDK (EVM to EVM transfers) | Working, published on npm |
| SDK: receiving on Stellar (parsing, relaying, receiver contract) | Pre-alpha, tested against mocks; not yet run on a live network |
| Relayer: delivering into Stellar | Working service with tests; not yet run end to end on testnet |
| Relayer: delivering out to EVM chains | Planned |
| App: landing page and Stellar wallet connection (extensions and WalletConnect), balances and trustline check | Done, on testnet |
| App: burn encoding and fee maths for transfers into Stellar | Done, tested |
| App: send screens, tracker, history | Planned |

## Roadmap

1. **Send out, on testnet.** Stellar Wallets Kit and WalletConnect, a fee-bumped burn on Stellar, the relayer
   minting on Base, Arbitrum and Ethereum testnets.
2. **Bring in.** EVM wallet burn, trustline check with sponsored reserves, the relayer delivering on Stellar.
3. **Swaps at either end.** Start with XLM; receive XLM.
4. **Mainnet**, after an audit, plus anchor on- and off-ramps and a mobile app.

## Contributing

Rythm is applying to the [Drips](https://www.drips.network) Stellar Wave. Issues that are funded through the
Wave will carry its label. Good places to start:

- Read the [How a transfer works](#how-a-transfer-works) section above, then the
  [SDK's README](https://github.com/rythm-stellar/cctp_sdk#readme).
- Pick an open issue, say you're taking it, and open a pull request that links it.
- Keep pull requests small and focused. Include tests for logic changes.

### Run it locally

Requires Node 20+ and pnpm.

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm test
pnpm typecheck
```

Phone wallets connect over WalletConnect, which needs a free project id from
[Reown](https://cloud.reown.com). Set it as `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` (in `.env.local` locally, or in
the Vercel project's environment variables). Without it, browser-extension wallets still work and the page says
phone wallets aren't configured.

Rythm is an independent project. It is not affiliated with Circle or the Stellar Development Foundation.

## License

MIT
