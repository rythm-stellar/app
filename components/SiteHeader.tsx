import Link from "next/link";
import type { ReactNode } from "react";

/** Top bar shared by every page. `action` is the right-most control (wallet button or app link). */
export function SiteHeader({ current, action }: { current?: "docs"; action: ReactNode }) {
  return (
    <header className="top">
      <Link href="/" className="brand" aria-label="Rythm home">
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <path d="M8 40c7 0 7-16 14-16s7 16 14 16 7-16 14-16" />
        </svg>
        rythm
      </Link>
      <nav className="top-actions" aria-label="Main">
        <Link href="/docs" aria-current={current === "docs" ? "page" : undefined}>
          Docs
        </Link>
        <a href="https://github.com/rythm-stellar" className="hide-sm">
          GitHub
        </a>
        {action}
      </nav>
    </header>
  );
}
