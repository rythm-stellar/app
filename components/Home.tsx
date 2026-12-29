"use client";

import { useCallback, useEffect, useState } from "react";
import { connectStellarWallet, disconnectStellarWallet, mobileWalletsEnabled } from "../lib/wallet";
import { fetchStellarAccount, formatAmount, shortAddress, type StellarAccount } from "../lib/stellar";
import { STELLAR } from "../lib/networks";

const STORAGE_KEY = "rythm:stellar-address";

export function Home() {
  const [address, setAddress] = useState<string | null>(null);
  const [account, setAccount] = useState<StellarAccount | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [copied, setCopied] = useState(false);

  // Remember the connected address between visits; the wallet still has to approve every transaction.
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setAddress(saved);
  }, []);

  useEffect(() => {
    if (!address) return setAccount(null);
    let live = true;
    setAccount(null);
    fetchStellarAccount(address)
      .then((a) => live && setAccount(a))
      .catch((e: Error) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [address]);

  const connect = useCallback(async () => {
    setError(null);
    setConnecting(true);
    try {
      const a = await connectStellarWallet();
      localStorage.setItem(STORAGE_KEY, a);
      setAddress(a);
    } catch (e) {
      const msg = (e as { message?: string })?.message;
      // Closing the wallet picker isn't an error worth showing.
      if (msg && !/closed|cancel|reject/i.test(msg)) setError(msg);
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    localStorage.removeItem(STORAGE_KEY);
    setAddress(null);
    setError(null);
    await disconnectStellarWallet().catch(() => {});
  }, []);

  const copy = useCallback(async () => {
    if (!address) return;
    await navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, [address]);

  return (
    <>
      <header className="top">
        <span className="brand">rythm</span>
        <nav className="top-actions">
          <a href="/docs" className="docs-link">Docs</a>
          <a href="https://github.com/rythm-stellar/app">GitHub</a>
          {address ? (
            <button className="secondary" onClick={disconnect}>
              Disconnect {shortAddress(address)}
            </button>
          ) : (
            <button className="secondary" onClick={connect} disabled={connecting}>
              Connect wallet
            </button>
          )}
        </nav>
      </header>

      <div className="layout">
        <section className="intro">
          <h1>USDC from Stellar to anywhere.</h1>
          <p className="lede">
            Send USDC from Stellar to Ethereum, Base or Arbitrum, or bring it in, from the Stellar wallet you already
            use. Built on Circle&rsquo;s CCTP, so what arrives is native USDC: no wrapped tokens, no pools.
          </p>
          <p className="status">
            Pre-alpha on Stellar testnet. Wallet connection works today; transfers come next.
          </p>
        </section>

        <section className="panel" aria-labelledby="wallet-title" aria-live="polite">
          {!address ? (
            <>
              <h2 id="wallet-title">Connect your Stellar wallet</h2>
              <ul className="ways">
                <li>
                  <h3>Browser extension</h3>
                  <p>Varial (formerly Freighter), xBull, LOBSTR, Rabet, Hana and others. Approve in the extension.</p>
                </li>
                <li>
                  <h3>Phone wallet</h3>
                  {mobileWalletsEnabled ? (
                    <p>LOBSTR and other WalletConnect wallets. Scan the QR code with your phone and approve there.</p>
                  ) : (
                    <p>WalletConnect isn&rsquo;t configured on this deployment yet.</p>
                  )}
                </li>
              </ul>
              <button className="primary" onClick={connect} disabled={connecting}>
                {connecting ? "Waiting for your wallet…" : "Connect wallet"}
              </button>
              <p className="note">Rythm only reads your address. Your wallet asks you to approve anything it signs.</p>
            </>
          ) : (
            <>
              <h2 id="wallet-title">Connected</h2>
              <p className="address">
                <code title={address}>{shortAddress(address)}</code>
                <button className="link" onClick={copy}>
                  {copied ? "Copied" : "Copy address"}
                </button>
                <a href={`${STELLAR.explorer}/account/${address}`} target="_blank" rel="noreferrer">
                  View on stellar.expert
                </a>
              </p>
              {!account ? (
                <p className="note">Loading your account…</p>
              ) : !account.exists ? (
                <p>
                  This account isn&rsquo;t on Stellar testnet yet.{" "}
                  <a href={`https://friendbot.stellar.org?addr=${address}`} target="_blank" rel="noreferrer">
                    Fund it with test XLM
                  </a>
                  , then reload.
                </p>
              ) : (
                <dl className="balances">
                  <div>
                    <dt>USDC</dt>
                    <dd>{account.usdc === null ? "No trustline" : formatAmount(account.usdc)}</dd>
                  </div>
                  <div>
                    <dt>XLM</dt>
                    <dd>{formatAmount(account.xlm)}</dd>
                  </div>
                </dl>
              )}
              {account?.exists && account.usdc === null && (
                <p className="note">
                  Add a USDC trustline in your wallet, then get test USDC from{" "}
                  <a href="https://faucet.circle.com" target="_blank" rel="noreferrer">
                    Circle&rsquo;s faucet
                  </a>
                  .
                </p>
              )}
              <p className="note">{STELLAR.name}</p>
            </>
          )}
          {error && <p className="problem">{error}</p>}
        </section>
      </div>
    </>
  );
}
