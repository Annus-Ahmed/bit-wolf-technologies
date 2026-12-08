import assert from "node:assert/strict";
import { allowContact } from "../src/lib/rate-limit.ts";

const keys = ["NODE_ENV", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "KV_REST_API_URL", "KV_REST_API_TOKEN"];
const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
const originalFetch = globalThis.fetch;

try {
  process.env.NODE_ENV = "production";
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
  process.env.KV_REST_API_URL = "https://redis.example";
  process.env.KV_REST_API_TOKEN = "test-write-token";

  let count = 1;
  let expectedUrl = "https://redis.example";
  let expectedToken = "test-write-token";
  globalThis.fetch = async (url, options) => {
    assert.equal(url, expectedUrl, "JSON command must be posted to the REST root");
    assert.equal(options.headers.Authorization, `Bearer ${expectedToken}`);
    const [command, script, numberOfKeys, key] = JSON.parse(options.body);
    assert.equal(command, "EVAL", "REST body must start with the Redis command");
    assert.equal(typeof script, "string");
    assert.equal(numberOfKeys, 1);
    assert.match(key, /^bitwolf:contact:[a-f0-9]{64}$/);
    return Response.json({ result: count });
  };

  assert.equal(await allowContact("192.0.2.1"), true);
  count = 5;
  assert.equal(await allowContact("192.0.2.1"), true);
  count = 6;
  assert.equal(await allowContact("192.0.2.1"), false);

  process.env.UPSTASH_REDIS_REST_URL = expectedUrl = "https://custom-redis.example";
  process.env.UPSTASH_REDIS_REST_TOKEN = expectedToken = "custom-test-token";
  count = 1;
  assert.equal(await allowContact("192.0.2.2"), true);

  globalThis.fetch = async () => Response.json({ error: "unavailable" }, { status: 503 });
  await assert.rejects(() => allowContact("192.0.2.1"));
  globalThis.fetch = async () => Response.json({ error: "invalid command" });
  await assert.rejects(() => allowContact("192.0.2.1"));
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
  await assert.rejects(() => allowContact("192.0.2.1"));
  console.log("Verified Redis REST command format, credential aliases, threshold, hashed keys, and fail-closed errors. No external requests made.");
} finally {
  globalThis.fetch = originalFetch;
  for (const key of keys) {
    if (previous[key] === undefined) delete process.env[key];
    else process.env[key] = previous[key];
  }
}
