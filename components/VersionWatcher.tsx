"use client";

import { useEffect, useRef } from "react";

// The build id this page was LOADED with (baked at build time).
const LOADED_BUILD = process.env.NEXT_PUBLIC_BUILD_ID ?? "dev";

// How often to check for a newer deploy while the tab is open.
const POLL_MS = 60_000;

/**
 * Keeps a long-lived tab from running stale code after a deploy.
 *
 * Next.js serves content-hashed JS, but a tab opened before a deploy keeps the
 * OLD bundle in memory until a FULL reload — so centres can keep clicking an
 * out-of-date app (e.g. an old version of the 3–5 music & fitness routing)
 * without ever seeing the fix. This polls /api/version (which reports the
 * currently deployed build) and, when it differs from the build this tab is
 * running, reloads once to pick up the new code.
 *
 * Safe by design: it never reloads while the tab is hidden or while the
 * educator is typing (so a half-written mark-today note is never lost), and it
 * reloads at most once.
 */
export function VersionWatcher() {
  const reloaded = useRef(false);

  useEffect(() => {
    // In dev the build id is a per-start stamp; still harmless to run.
    let cancelled = false;

    const isTyping = () => {
      const el = document.activeElement as HTMLElement | null;
      return (
        !!el &&
        (el.tagName === "INPUT" ||
          el.tagName === "TEXTAREA" ||
          el.isContentEditable)
      );
    };

    const check = async () => {
      if (
        cancelled ||
        reloaded.current ||
        document.visibilityState !== "visible" ||
        isTyping()
      ) {
        return;
      }
      try {
        const res = await fetch("/api/version", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { version?: string };
        if (data.version && data.version !== LOADED_BUILD) {
          reloaded.current = true;
          window.location.reload();
        }
      } catch {
        // Offline or transient — try again on the next tick.
      }
    };

    const timer = setInterval(check, POLL_MS);
    // Re-check whenever the educator returns to the tab — the most common
    // moment a new version has shipped since they last looked.
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    // One check shortly after load, in case a deploy landed moments ago.
    const first = setTimeout(check, 4000);

    return () => {
      cancelled = true;
      clearInterval(timer);
      clearTimeout(first);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, []);

  return null;
}
