"use client";

import { useEffect, useState } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/**
 * Text that settles like a split-flap display: each character cycles through
 * glyphs, then lands on its letter, left to right. Shows the final text at once
 * when the user prefers reduced motion. Screen readers get the final text only.
 */
export function Flap({ text, delay = 0 }: { text: string; delay?: number }) {
  const [shown, setShown] = useState(text);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(text);
      return;
    }
    let frame = 0;
    let timer: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      timer = setInterval(() => {
        frame++;
        const settled = Math.floor(frame / 2);
        setShown(
          text
            .split("")
            .map((ch, i) => (i < settled || ch === " " ? ch : GLYPHS[(frame * 7 + i * 13) % GLYPHS.length]))
            .join(""),
        );
        if (settled >= text.length) clearInterval(timer);
      }, 32);
    }, delay);
    return () => {
      clearTimeout(start);
      clearInterval(timer);
    };
  }, [text, delay]);

  return (
    <span className="flap" aria-label={text}>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}
