"use client";

/**
 * Stellar wallet connection through Stellar Wallets Kit: Varial (formerly
 * Freighter), xBull, Albedo, LOBSTR, Hana, Rabet and others, plus phone
 * wallets over WalletConnect when NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID is set.
 *
 * The kit touches `window`, so it is loaded only in the browser, on first use.
 */

/** Phone wallets need a WalletConnect (Reown) project id, set at build time. */
export const mobileWalletsEnabled = Boolean(process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID);

type Kit = typeof import("@creit.tech/stellar-wallets-kit").StellarWalletsKit;
let kitPromise: Promise<Kit> | null = null;

async function loadKit(): Promise<Kit> {
  const [mod, { defaultModules }] = await Promise.all([
    import("@creit.tech/stellar-wallets-kit"),
    import("@creit.tech/stellar-wallets-kit/modules/utils"),
  ]);
  const modules = defaultModules();

  const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID;
  if (projectId) {
    const wc = await import("@creit.tech/stellar-wallets-kit/modules/wallet-connect");
    modules.push(
      new wc.WalletConnectModule({
        projectId,
        metadata: {
          name: "Rythm",
          description: "Move USDC between Stellar and other chains",
          url: window.location.origin,
          icons: [`${window.location.origin}/icon.svg`],
        },
        allowedChains: [wc.WalletConnectTargetChain.TESTNET],
      }),
    );
  }

  mod.StellarWalletsKit.init({
    modules,
    network: mod.Networks.TESTNET,
    theme: {
      ...mod.SwkAppLightTheme,
      primary: "#2a44d4",
      "primary-foreground": "#ffffff",
      "foreground-strong": "#14211d",
      "border-radius": "10px",
      "font-family": "var(--font-body), system-ui, sans-serif",
    },
  });
  return mod.StellarWalletsKit;
}

const kit = () => (kitPromise ??= loadKit());

/** Opens the wallet picker and resolves with the chosen account's G... address. */
export async function connectStellarWallet(): Promise<string> {
  const { address } = await (await kit()).authModal();
  return address;
}

export async function disconnectStellarWallet(): Promise<void> {
  await (await kit()).disconnect();
}
