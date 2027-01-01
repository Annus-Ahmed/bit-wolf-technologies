import { z } from "zod";
import { contentPaths, trackedPaths } from "@/lib/marketing";
import {
  allowMarketing,
  consentId,
  revokeMarketing,
  sameOrigin,
  scheduleConversion,
} from "@/lib/meta-capi";

const schema = z.union([
  z.strictObject({ revoke: z.uuidv4() }),
  z
    .strictObject({
      name: z.enum(["PageView", "ViewContent", "Contact"]),
      path: z.string().refine((path) => trackedPaths.has(path)),
      id: z.uuidv4(),
    })
    .refine(
      (event) => event.name !== "ViewContent" || contentPaths.has(event.path),
    ),
]);
const empty = (status: number) => new Response(null, { status });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return empty(403);
  if (
    request.headers.get("content-type")?.split(";")[0].trim() !==
    "application/json"
  )
    return empty(415);
  if (Number(request.headers.get("content-length")) > 1024) return empty(413);
  const reader = request.body?.getReader();
  if (!reader) return empty(400);
  let body: unknown;
  try {
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 1024) {
        await reader.cancel();
        return empty(413);
      }
      chunks.push(value);
    }
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return empty(400);
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return empty(400);
  const event = parsed.data;
  if (!("revoke" in event) && !consentId(request)) return empty(403);
  try {
    if (!(await allowMarketing(request, "revoke" in event))) return empty(429);
    if ("revoke" in event) await revokeMarketing(event.revoke);
    else scheduleConversion(request, event);
    return empty(204);
  } catch {
    return empty(503);
  }
}
