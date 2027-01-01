"use client";

import Link from "next/link";
import { marketingCookie } from "@/lib/marketing";
import { useEffect, useRef, useState, type ReactNode } from "react";

const key = "bitwolf.marketing.v1";
type Choice = "accepted" | "declined";

function syncCookie(accepted: boolean) {
  try {
    const previous = document.cookie
      .split("; ")
      .find((c) => c.startsWith(marketingCookie + "="))
      ?.split("=")[1];
    const value = accepted ? previous || crypto.randomUUID() : "";
    document.cookie =
      marketingCookie +
      "=" +
      value +
      "; Path=/; SameSite=Lax; Max-Age=" +
      (accepted ? 15552000 : 0) +
      (location.protocol === "https:" ? "; Secure" : "");
    if (!accepted && previous) {
      void fetch("/api/marketing", {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revoke: previous }),
      }).catch(() => {});
    }
  } catch {
    /* Unavailable cookies disable server tracking. */
  }
}

export default function MarketingConsent({
  children,
}: {
  children: ReactNode;
}) {
  const [choice, setChoice] = useState<Choice | null>();
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    function sync() {
      let value = null;
      try {
        value = localStorage.getItem(key);
      } catch {
        /* Storage is optional. */
      }
      syncCookie(value === "accepted");
      setChoice(value === "accepted" || value === "declined" ? value : null);
      setOpen(value !== "accepted" && value !== "declined");
    }
    function settings() {
      setOpen(true);
      requestAnimationFrame(() => panel.current?.focus());
    }
    function storage(event: StorageEvent) {
      if (event.key === key || event.key === null) sync();
    }
    sync();
    window.addEventListener("storage", storage);
    window.addEventListener("bitwolf:cookie-settings", settings);
    return () => {
      window.removeEventListener("storage", storage);
      window.removeEventListener("bitwolf:cookie-settings", settings);
    };
  }, []);

  useEffect(() => {
    if (choice === undefined || choice === "accepted") return;
    window.fbq?.("consent", "revoke");
    for (const name of ["_fbp", "_fbc"]) {
      for (const domain of [
        "",
        "; Domain=" + location.hostname,
        "; Domain=bitwolftechnologies.com",
      ]) {
        document.cookie = name + "=; Max-Age=0; Path=/" + domain;
      }
    }
  }, [choice]);

  function choose(value: Choice) {
    syncCookie(value === "accepted");
    try {
      localStorage.setItem(key, value);
    } catch {
      /* Keep the choice in memory. */
    }
    setChoice(value);
    setOpen(false);
  }

  return (
    <>
      {choice === "accepted" && children}
      {open && (
        <aside
          className="cookie-panel"
          aria-label="Marketing cookies"
          ref={panel}
          tabIndex={-1}
        >
          <strong>Marketing cookies</strong>
          <p>
            With your permission, Meta Pixel and our server share page visits,
            contact clicks and successful enquiry events with Meta to measure
            and improve ads. This uses cookies, your IP address and browser
            information. Change your choice in the footer.{" "}
            <Link href="/privacy-policy#marketing">Privacy policy</Link>
          </p>
          <div>
            <button type="button" onClick={() => choose("declined")}>
              Decline
            </button>
            <button type="button" onClick={() => choose("accepted")}>
              Accept
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
