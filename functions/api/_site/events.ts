// Cloudflare Pages Function: POST /api/_site/events
// Stores Shipsite browser events in the Worker's DB D1 table `shipsite_events`.
// Insert-only: no deletes, triggers or retention cleanup happen here.

interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  run(): Promise<unknown>;
}

interface D1Database {
  prepare(query: string): D1Statement;
}

interface Env {
  DB?: D1Database;
}

interface EventContext {
  request: Request;
  env: Env;
}

const EVENT_NAME_RE = /^[a-z][a-z0-9_]{1,39}$/;
const SID_RE = /^[a-f0-9]{16}$/;
const PROP_KEY_RE = /^[a-zA-Z][a-zA-Z0-9_]{0,39}$/;
const MAX_BODY_BYTES = 16 * 1024;
const MAX_PROPS_KEYS = 24;
const MAX_PROP_STRING = 200;
const MAX_PATH = 512;

// Only the Worker's own server code may write these names, using evs_ ids.
const SERVER_ONLY_EVENTS = new Set([
  "checkout_started",
  "checkout_completed",
  "checkout_expired",
  "checkout_error",
  "purchase",
  "refund",
  "paid_task",
  "payment_failed",
]);

// Best-effort per-isolate rate limiting. No visitor identifiers are persisted.
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 300;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function json(
  status: number,
  body: Record<string, unknown>,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...extraHeaders,
    },
  });
}

function rateLimitKey(request: Request): string {
  const qa = request.headers.get("x-shipsite-qa-visit");
  if (qa && qa.trim()) return `qa:${qa.trim().slice(0, 128)}`;
  const ip = request.headers.get("cf-connecting-ip");
  if (ip && ip.trim()) return `ip:${ip.trim().slice(0, 128)}`;
  return "";
}

function isRateLimited(key: string): boolean {
  const now = Date.now();
  if (rateBuckets.size > 5000) {
    for (const [bucketKey, bucket] of rateBuckets) {
      if (bucket.resetAt <= now) rateBuckets.delete(bucketKey);
    }
  }
  const current = rateBuckets.get(key);
  if (!current || current.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  current.count += 1;
  return current.count > RATE_LIMIT;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sanitizeProps(
  value: unknown,
): Record<string, string | number | boolean> | null {
  if (value === undefined || value === null) return {};
  if (!isPlainObject(value)) return null;

  const out: Record<string, string | number | boolean> = {};
  let count = 0;

  for (const [key, raw] of Object.entries(value)) {
    if (count >= MAX_PROPS_KEYS) break;
    if (!PROP_KEY_RE.test(key)) continue;

    if (typeof raw === "string") {
      out[key] = raw.slice(0, MAX_PROP_STRING);
      count += 1;
    } else if (typeof raw === "number") {
      if (Number.isFinite(raw)) {
        out[key] = raw;
        count += 1;
      }
    } else if (typeof raw === "boolean") {
      out[key] = raw;
      count += 1;
    } else if (raw !== null) {
      // Props are short scalars only; nested data is a malformed payload.
      return null;
    }
  }

  return out;
}

function sanitizePath(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return "/";
  if (typeof value !== "string") return null;

  let path = value.trim();
  if (path === "") return "/";

  if (path.startsWith("http://") || path.startsWith("https://")) {
    try {
      path = new URL(path).pathname || "/";
    } catch {
      return "/";
    }
  }

  let cut = path.length;
  const queryAt = path.indexOf("?");
  const hashAt = path.indexOf("#");
  if (queryAt >= 0 && queryAt < cut) cut = queryAt;
  if (hashAt >= 0 && hashAt < cut) cut = hashAt;
  path = path.slice(0, cut);

  if (!path.startsWith("/")) path = `/${path}`;
  return path.slice(0, MAX_PATH);
}

function newEventId(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let hex = "";
  for (const byte of bytes) {
    hex += byte.toString(16).padStart(2, "0");
  }
  return `evt_${hex}`;
}

function readSid(value: unknown): string {
  if (typeof value !== "string") return "";
  const sid = value.trim();
  return SID_RE.test(sid) ? sid : "";
}

export async function onRequestPost(context: EventContext): Promise<Response> {
  const { request, env } = context;

  const limitKey = rateLimitKey(request);
  if (limitKey && isRateLimited(limitKey)) {
    return json(429, { ok: false, error: "rate_limited" }, { "retry-after": "60" });
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength && Number(contentLength) > MAX_BODY_BYTES) {
    return json(400, { ok: false, error: "invalid_body" });
  }

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return json(400, { ok: false, error: "invalid_body" });
  }

  if (raw.length === 0 || raw.length > MAX_BODY_BYTES) {
    return json(400, { ok: false, error: "invalid_body" });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, error: "invalid_json" });
  }

  if (!isPlainObject(payload)) {
    return json(400, { ok: false, error: "invalid_body" });
  }

  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  if (!EVENT_NAME_RE.test(name)) {
    return json(400, { ok: false, error: "invalid_name" });
  }
  if (SERVER_ONLY_EVENTS.has(name)) {
    return json(400, { ok: false, error: "server_only_event" });
  }

  const path = sanitizePath(payload.path);
  if (path === null) {
    return json(400, { ok: false, error: "invalid_path" });
  }

  const props = sanitizeProps(payload.props);
  if (props === null) {
    return json(400, { ok: false, error: "invalid_props" });
  }

  const sid = readSid(payload.sid);

  const db = env.DB;
  if (!db || typeof db.prepare !== "function") {
    return json(503, { ok: false, error: "events_storage_unavailable" });
  }

  const event = {
    id: newEventId(),
    name,
    path,
    props: JSON.stringify(props),
    occurred_at: new Date().toISOString(),
    sid,
  };

  try {
    await db
      .prepare(
        "INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)",
      )
      .bind(
        event.id,
        event.name,
        event.path,
        event.props,
        event.occurred_at,
        event.sid,
      )
      .run();
  } catch {
    return json(503, { ok: false, error: "events_storage_failed" });
  }

  return new Response(null, {
    status: 204,
    headers: { "cache-control": "no-store" },
  });
}
