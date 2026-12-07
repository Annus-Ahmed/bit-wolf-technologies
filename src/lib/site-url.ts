/** Resolve canonical URLs for Render, Vercel, or local development. */
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const host =
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  return new URL(
    configured ||
      process.env.RENDER_EXTERNAL_URL ||
      (host ? `https://${host}` : "http://localhost:3000"),
  ).origin;
}
