import { services } from "@/data/site";

export const marketingCookie = "bw_marketing";
export type PublicEvent = "PageView" | "ViewContent" | "Contact";
export const contentPaths = new Set([
  "/portfolio",
  ...services.map(({ slug }) => "/services/" + slug),
]);
export const trackedPaths = new Set([
  "/",
  "/about",
  "/services",
  "/commercials",
  "/contact",
  "/process",
  "/terms",
  "/privacy-policy",
  ...contentPaths,
]);
