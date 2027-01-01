import "server-only";
import { createHash } from "node:crypto";
import { isIP } from "node:net";
import { after } from "next/server";
import { z } from "zod";
import { marketingCookie, type PublicEvent } from "./marketing";

type Conversion = { name: PublicEvent | "Lead"; id: string; path: string };

export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return (
    origin === new URL(request.url).origin &&
    (!process.env.VERCEL ||
      origin === "https://bitwolftechnologies.com" ||
      origin === "https://www.bitwolftechnologies.com" ||
      origin === "https://" + process.env.VERCEL_URL)
  );
}

function ipAddress(request: Request) {
  if (process.env.VERCEL !== "1") return;
  const ip = (
    request.headers.get("x-vercel-forwarded-for") ??
    request.headers.get("x-forwarded-for")
  )
    ?.split(",")[0]
    .trim();
  return ip && isIP(ip) ? ip : undefined;
}

function cookie(request: Request, key: string) {
  return request.headers
    .get("cookie")
    ?.split(/; */)
    .find((part) => part.startsWith(key + "="))
    ?.slice(key.length + 1);
}

export function consentId(request: Request) {
  return z.uuidv4().safeParse(cookie(request, marketingCookie)).data;
}

async function redis(command: (string | number)[]) {
  const custom = process.env.UPSTASH_REDIS_REST_URL;
  const url = custom || process.env.KV_REST_API_URL;
  const token = custom
    ? process.env.UPSTASH_REDIS_REST_TOKEN
    : process.env.KV_REST_API_TOKEN;
  if (!url || !token) throw new Error("Rate limiter unavailable");
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(2000),
  });
  if (!response.ok) throw new Error("Rate limiter unavailable");
  const body = await response.json();
  if (body.error || !("result" in body))
    throw new Error("Rate limiter unavailable");
  return body.result;
}

export async function allowMarketing(request: Request, revoke: boolean) {
  const hash = createHash("sha256")
    .update(ipAddress(request) ?? "unknown")
    .digest("hex");
  const count = await redis([
    "EVAL",
    "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],60) end; return n",
    1,
    "bw:" + (revoke ? "withdraw:" : "events:") + hash,
  ]);
  return typeof count === "number" && count <= (revoke ? 20 : 120);
}

export async function revokeMarketing(id: string) {
  // Cover requests still running when the consent cookie was removed.
  await redis(["SET", "bw:revoked:" + id, "1", "EX", 300]);
}

export function scheduleConversion(request: Request, event: Conversion) {
  try {
    const consent = consentId(request);
    const pixel = process.env.META_PIXEL_ID?.trim();
    const token = process.env.META_CAPI_ACCESS_TOKEN?.trim();
    if (
      !consent ||
      !sameOrigin(request) ||
      !pixel ||
      !/^\d+$/.test(pixel) ||
      !token
    )
      return;
    const fbp = cookie(request, "_fbp");
    const fbc = cookie(request, "_fbc");
    const payload = {
      event_name: event.name,
      event_id: event.id,
      event_time: Math.floor(Date.now() / 1000),
      action_source: "website",
      event_source_url: new URL(request.url).origin + event.path,
      user_data: {
        client_user_agent:
          request.headers.get("user-agent")?.slice(0, 512) || undefined,
        client_ip_address: ipAddress(request),
        fbp: fbp && /^fb\.\d\.\d{13}\.\d{1,32}$/.test(fbp) ? fbp : undefined,
        fbc:
          fbc && /^fb\.\d\.\d{13}\.[\w-]{1,500}$/.test(fbc) ? fbc : undefined,
      },
      custom_data:
        event.name === "ViewContent" ? { content_name: event.path } : undefined,
    };
    after(async () => {
      try {
        const send = await redis([
          "EVAL",
          "if redis.call('EXISTS',KEYS[1])==1 then return 0 end; if redis.call('SET',KEYS[2],'1','NX','EX',172800) then return 1 end; return 0",
          2,
          "bw:revoked:" + consent,
          "bw:event:" + event.name + ":" + event.id,
        ]);
        if (send !== 1) return;
        const result = await fetch(
          "https://graph.facebook.com/v27.0/" + pixel + "/events",
          {
            method: "POST",
            cache: "no-store",
            redirect: "error",
            signal: AbortSignal.timeout(4500),
            headers: {
              Authorization: "Bearer " + token,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              data: [payload],
              test_event_code:
                process.env.META_TEST_EVENT_CODE?.trim() || undefined,
            }),
          },
        );
        if (!result.ok || (await result.json()).events_received !== 1)
          console.warn("Meta conversion was not acknowledged");
      } catch {
        console.warn("Meta conversion delivery unavailable");
      }
    });
  } catch {
    /* Optional analytics must never change the enquiry response. */
  }
}
