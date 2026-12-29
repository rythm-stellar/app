"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { connectStellarWallet, disconnectStellarWallet, mobileWalletsEnabled } from "../lib/wallet";
import { fetchStellarAccount, formatAmount, shortAddress, type StellarAccount } from "../lib/stellar";
import { STELLAR } from "../lib/networks";
import { SiteHeader } from "./SiteHeader";
import { Board } from "./Board";

const STORAGE_KEY = "rythm:stellar-address";

/** Hero band with the live board, then the wallet panel beside `children` (the journey). */
export function Home({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [account, setAccount] = useState<StellarAccount | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [copied, setCopied] = useState(false);

  // Remember the connected address between visits; the wallet still approves every transaction.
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

  const headerAction = address ? (
    <button className="pill pill-light" onClick={disconnect}>
      Disconnect {shortAddress(address)}
    </button>
  ) : (
    <button className="pill pill-light" onClick={connect} disabled={connecting}>
      Connect wallet
    </button>
  );

  return (
    <>
      <div className="band">
        <div className="wrap">
          <SiteHeader action={headerAction} />
          <section className="hero">
            <h1>
              Departures
              <br />
              from Stellar.
            </h1>
            <p className="lede">
              Send USDC from Stellar to Ethereum, Base, Arbitrum and more, or bring it home, with the Stellar wallet you
              already use. Built on Circle&rsquo;s CCTP: native USDC on arrival, no wrapped tokens, no pools.
            </p>
          </section>
          <Board />
        </div>
      </div>

      <div className="wrap split">
        <section className="wallet" aria-labelledby="wallet-title" aria-live="polite">
          {!address ? (
            <>
              <h2 id="wallet-title">Board with your Stellar wallet</h2>
              <dl className="ways">
                <div>
                  <dt>Browser extension</dt>
                  <dd>Varial (formerly Freighter), xBull, LOBSTR, Rabet, Hana and others.</dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>
                    {mobileWalletsEnabled
                      ? "LOBSTR and other WalletConnect wallets: scan the QR code and approve on your phone."
                      : "WalletConnect isn’t configured on this deployment yet."}
                  </dd>
                </div>
              </dl>
              <button className="pill pill-solid" onClick={connect} disabled={connecting}>
                {connecting ? "Waiting for your wallet…" : "Connect wallet"}
              </button>
              <p className="note">Rythm only reads your address. Your wallet asks before it signs anything.</p>
            </>
          ) : (
            <>
              <h2 id="wallet-title">Your Stellar wallet</h2>
              <p className="address">
                <code title={address}>{shortAddress(address)}</code>
                <button className="link" onClick={copy}>
                  {copied ? "Copied" : "Copy"}
                </button>
                <a href={`${STELLAR.explorer}/account/${address}`} target="_blank" rel="noreferrer">
                  stellar.expert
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
              <p className="note">Connected to {STELLAR.name}. Transfers open in the first testnet release.</p>
            </>
          )}
          {error && <p className="problem">{error}</p>}
        </section>

        <div className="journey">{children}</div>
      </div>
    </>
  );
}
