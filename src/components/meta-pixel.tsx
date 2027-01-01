"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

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
  const pixel: Pixel = Object.assign(function (...args: unknown[]) {
    if (pixel.callMethod) pixel.callMethod(...args);
    else pixel.queue.push(args);
  }, { queue: [] as unknown[][], loaded: true, version: "2.0" }) as Pixel;
  pixel.push = pixel;
  window.fbq = window._fbq = pixel;
  pixel("set", "autoConfig", false, pixelId);
  pixel("init", pixelId);
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
}

export default function MetaPixel() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);
  useEffect(() => {
    initialize();
    window.fbq?.("consent", "grant");
    function contact(event: MouseEvent) {
      const link = event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (link && (link.protocol === "tel:" || link.hostname === "wa.me")) {
        window.fbq?.("track", "Contact");
      }
    }
    function lead() {
      window.fbq?.("track", "Lead");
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
    window.fbq?.("track", "PageView");
    if (pathname.startsWith("/services/") || pathname === "/portfolio") {
      window.fbq?.("track", "ViewContent", { content_name: pathname });
    }
  }, [pathname]);
  return null;
}
