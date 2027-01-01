"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  contentPaths,
  trackedPaths,
  marketingCookie,
  type PublicEvent,
} from "@/lib/marketing";
import { services } from "@/data/site";

const pixelId = "985057801210234";
type Pixel = {
  (...args: unknown[]): void;
  queue: unknown[][];
  callMethod?: (...args: unknown[]) => void;
  push: Pixel;
  loaded: boolean;
  version: string;
};
declare global {
  interface Window {
    fbq?: Pixel;
    _fbq?: Pixel;
  }
}

function initialize() {
  if (window.fbq) return;
  const pixel: Pixel = Object.assign(
    function (...args: unknown[]) {
      if (pixel.callMethod) pixel.callMethod(...args);
      else pixel.queue.push(args);
    },
    { queue: [] as unknown[][], loaded: true, version: "2.0" },
  ) as Pixel;
  pixel.push = pixel;
  window.fbq = window._fbq = pixel;
  pixel("set", "autoConfig", false, pixelId);
  pixel("init", pixelId);
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
}

// The browser Pixel reads location.href itself. Keep only known public parameters.
function cleanLocation() {
  const url = new URL(location.href);
  const safe = new URLSearchParams();
  const service = url.searchParams.get("service");
  if (service && services.some((s) => s.slug === service))
    safe.set("service", service);
  const click = url.searchParams.get("fbclid");
  if (click && /^[A-Za-z0-9_-]{10,500}$/.test(click)) safe.set("fbclid", click);
  url.search = safe.toString();
  if (url.hash && !document.getElementById(url.hash.slice(1))) url.hash = "";
  if (url.href !== location.href)
    history.replaceState(history.state, "", url.href);
}

function track(name: PublicEvent | "Lead", path: string, leadId?: string) {
  try {
    if (
      !trackedPaths.has(path) ||
      !document.cookie
        .split("; ")
        .some((c) => c.startsWith(marketingCookie + "="))
    )
      return;
    const id = leadId ?? crypto.randomUUID();
    if (name !== "Lead") {
      void fetch("/api/marketing", {
        method: "POST",
        keepalive: true,
        referrerPolicy: "origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, path, id }),
      }).catch(() => {});
    }
    cleanLocation();
    window.fbq?.(
      "track",
      name,
      name === "ViewContent" ? { content_name: path } : {},
      { eventID: id },
    );
  } catch {
    /* Tracking must not interfere with site actions. */
  }
}

export default function MetaPixel() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);
  useEffect(() => {
    try {
      cleanLocation();
      initialize();
      window.fbq?.("consent", "grant");
    } catch {
      /* A blocked Pixel must not disable server events. */
    }
    function contact(event: MouseEvent) {
      const link =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>("a[href]")
          : null;
      if (link && (link.protocol === "tel:" || link.hostname === "wa.me")) {
        track("Contact", location.pathname);
      }
    }
    function lead(event: Event) {
      if (event instanceof CustomEvent && typeof event.detail === "string")
        track("Lead", "/contact", event.detail);
    }
    document.addEventListener("click", contact, true);
    window.addEventListener("bitwolf:enquiry-sent", lead);
    return () => {
      document.removeEventListener("click", contact, true);
      window.removeEventListener("bitwolf:enquiry-sent", lead);
    };
  }, []);
  useEffect(() => {
    if (!pathname || lastPath.current === pathname) return;
    lastPath.current = pathname;
    track("PageView", pathname);
    if (contentPaths.has(pathname)) track("ViewContent", pathname);
  }, [pathname]);
  return null;
}
