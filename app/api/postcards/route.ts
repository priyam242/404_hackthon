import { NextResponse } from "next/server";

export type StampStyle = "strawberry" | "brass" | "clover";

export interface PostcardRecord {
  id: string;
  author: string;
  message: string;
  broken_path: string;
  stamp_style: StampStyle;
  created_at: string;
}

const VALID_STAMPS: ReadonlySet<string> = new Set([
  "strawberry",
  "brass",
  "clover",
]);

const PROFANITY_RE =
  /\b(fuck|shit|bitch|asshole|bastard|dick|cunt|slut|whore|kill yourself|kys|nigger|faggot)\b/i;

const IP_COOLDOWN_MS = 3500;
const recentIpTimestamps = new Map<string, number>();

const fallbackStore: PostcardRecord[] = [
  {
    id: "seed-pipal-1",
    author: "Postmaster Chip",
    message: "Left warm butter toast by the chute for anyone arriving from /moon-cheese.",
    broken_path: "/moon-cheese",
    stamp_style: "strawberry",
    created_at: "2026-11-29T10:15:00.000Z",
  },
  {
    id: "seed-pipal-2",
    author: "Mina from Desk 02",
    message: "Typed /archve instead of /archive again — at least the rubber stamp sounds cozy.",
    broken_path: "/archve",
    stamp_style: "clover",
    created_at: "2026-11-29T09:40:00.000Z",
  },
];

function normalizeEnvValue(raw: string | undefined): string {
  return (raw ?? "").trim().replace(/^["']|["']$/g, "").trim();
}

function getSupabaseConfig(): { url: string; key: string } | null {
  const rawUrl = normalizeEnvValue(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = normalizeEnvValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  if (!rawUrl || !key || !/^https?:\/\//i.test(rawUrl)) return null;
  try {
    const parsed = new URL(rawUrl);
    return { url: parsed.origin, key };
  } catch {
    return null;
  }
}

function sanitizeField(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/<[^>]*>/g, " ")
    .replace(/https?:\/\/\S+|www\.\S+/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function sanitizePath(raw: unknown): string {
  if (typeof raw !== "string") return "/lost-letter";
  const cleaned = raw
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, "")
    .trim();
  if (!cleaned) return "/lost-letter";
  const prefixed = cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
  return prefixed.slice(0, 80);
}

function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) {
    return fwd.split(",")[0].trim() || "local";
  }
  return request.headers.get("x-real-ip")?.trim() || "local";
}

function cleanPostcards(rows: PostcardRecord[]): PostcardRecord[] {
  const seen = new Set<string>();
  const cleaned: PostcardRecord[] = [];
  for (const row of rows) {
    if (!row || typeof row.author !== "string" || typeof row.message !== "string") continue;
    const dedupeKey = `${row.author.trim().toLowerCase()}\0${row.message.trim().toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    cleaned.push(row);
    if (cleaned.length >= 18) break;
  }
  return cleaned;
}

function parseExactCount(contentRange: string | null, fallbackCount: number): number {
  if (!contentRange) return fallbackCount;
  const slashIdx = contentRange.lastIndexOf("/");
  if (slashIdx === -1) return fallbackCount;
  const rawTotal = contentRange.slice(slashIdx + 1).trim();
  const parsed = Number.parseInt(rawTotal, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallbackCount;
}

export async function GET() {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    const cleaned = cleanPostcards(fallbackStore);
    return NextResponse.json(
      { postcards: cleaned, totalCount: cleaned.length, source: "fallback" },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const endpoint = `${cfg.url}/rest/v1/postcards?select=id,author,message,broken_path,stamp_style,created_at&order=created_at.desc&limit=36`;
    const res = await fetch(endpoint, {
      method: "GET",
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        Accept: "application/json",
        Prefer: "count=exact",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      const cleaned = cleanPostcards(fallbackStore);
      return NextResponse.json(
        { postcards: cleaned, totalCount: cleaned.length, source: "fallback" },
        { status: 200, headers: { "Cache-Control": "no-store" } },
      );
    }

    const rows = (await res.json()) as PostcardRecord[];
    const cleaned = Array.isArray(rows) ? cleanPostcards(rows) : [];
    const totalCount = parseExactCount(
      res.headers.get("content-range"),
      Array.isArray(rows) ? rows.length : cleaned.length,
    );
    return NextResponse.json(
      { postcards: cleaned, totalCount, source: "supabase" },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    const cleaned = cleanPostcards(fallbackStore);
    return NextResponse.json(
      { postcards: cleaned, totalCount: cleaned.length, source: "fallback" },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  }
}

function isDuplicateSubmission(
  latest: PostcardRecord | undefined,
  author: string,
  message: string,
): latest is PostcardRecord {
  if (!latest) return false;
  return (
    latest.author.trim().toLowerCase() === author.toLowerCase() &&
    latest.message.trim().toLowerCase() === message.toLowerCase()
  );
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const now = Date.now();
  const prev = recentIpTimestamps.get(ip) ?? 0;
  if (now - prev < IP_COOLDOWN_MS) {
    return NextResponse.json(
      { error: "Please let the ink dry for a few seconds before pinning another postcard." },
      { status: 429 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid postcard payload." }, { status: 400 });
  }

  const author = sanitizeField(body.author);
  const message = sanitizeField(body.message);
  const brokenPath = sanitizePath(body.broken_path);
  const rawStamp = typeof body.stamp_style === "string" ? body.stamp_style.trim() : "strawberry";
  const stampStyle: StampStyle = VALID_STAMPS.has(rawStamp)
    ? (rawStamp as StampStyle)
    : "strawberry";

  if (author.length < 1 || author.length > 32) {
    return NextResponse.json(
      { error: "Author name must be between 1 and 32 characters." },
      { status: 400 },
    );
  }

  if (message.length < 1 || message.length > 140) {
    return NextResponse.json(
      { error: "Postcard message must be between 1 and 140 characters (links removed)." },
      { status: 400 },
    );
  }

  if (PROFANITY_RE.test(author) || PROFANITY_RE.test(message)) {
    return NextResponse.json(
      { error: "Keep Counter 404 friendly and whimsical — avoid hostile language." },
      { status: 400 },
    );
  }

  recentIpTimestamps.set(ip, now);

  const cfg = getSupabaseConfig();
  if (!cfg) {
    if (isDuplicateSubmission(fallbackStore[0], author, message)) {
      return NextResponse.json(
        { postcard: fallbackStore[0], deduplicated: true, source: "fallback" },
        { status: 200 },
      );
    }
    const localCard: PostcardRecord = {
      id: `local-${now}`,
      author,
      message,
      broken_path: brokenPath,
      stamp_style: stampStyle,
      created_at: new Date(now).toISOString(),
    };
    fallbackStore.unshift(localCard);
    if (fallbackStore.length > 36) fallbackStore.pop();
    return NextResponse.json(
      { postcard: localCard, source: "fallback" },
      { status: 201 },
    );
  }

  try {
    // Check latest row to prevent duplicate consecutive identical submissions
    const latestRes = await fetch(
      `${cfg.url}/rest/v1/postcards?select=id,author,message,broken_path,stamp_style,created_at&order=created_at.desc&limit=1`,
      {
        method: "GET",
        headers: {
          apikey: cfg.key,
          Authorization: `Bearer ${cfg.key}`,
          Accept: "application/json",
        },
        cache: "no-store",
      },
    );
    if (latestRes.ok) {
      const latestRows = (await latestRes.json()) as PostcardRecord[];
      if (Array.isArray(latestRows) && isDuplicateSubmission(latestRows[0], author, message)) {
        return NextResponse.json(
          { postcard: latestRows[0], deduplicated: true, source: "supabase" },
          { status: 200 },
        );
      }
    }

    const endpoint = `${cfg.url}/rest/v1/postcards`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify({
        author,
        message,
        broken_path: brokenPath,
        stamp_style: stampStyle,
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      if (isDuplicateSubmission(fallbackStore[0], author, message)) {
        return NextResponse.json(
          { postcard: fallbackStore[0], deduplicated: true, source: "fallback" },
          { status: 200 },
        );
      }
      const localCard: PostcardRecord = {
        id: `local-${now}`,
        author,
        message,
        broken_path: brokenPath,
        stamp_style: stampStyle,
        created_at: new Date(now).toISOString(),
      };
      fallbackStore.unshift(localCard);
      return NextResponse.json(
        { postcard: localCard, source: "fallback" },
        { status: 201 },
      );
    }

    const inserted = (await res.json()) as PostcardRecord[];
    const postcard = Array.isArray(inserted) && inserted[0] ? inserted[0] : null;
    if (!postcard) {
      return NextResponse.json(
        { error: "Postcard saved, but confirmation could not be read." },
        { status: 201 },
      );
    }

    return NextResponse.json(
      { postcard, source: "supabase" },
      { status: 201 },
    );
  } catch {
    if (isDuplicateSubmission(fallbackStore[0], author, message)) {
      return NextResponse.json(
        { postcard: fallbackStore[0], deduplicated: true, source: "fallback" },
        { status: 200 },
      );
    }
    const localCard: PostcardRecord = {
      id: `local-${now}`,
      author,
      message,
      broken_path: brokenPath,
      stamp_style: stampStyle,
      created_at: new Date(now).toISOString(),
    };
    fallbackStore.unshift(localCard);
    return NextResponse.json(
      { postcard: localCard, source: "fallback" },
      { status: 201 },
    );
  }
}
