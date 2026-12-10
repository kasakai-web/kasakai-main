// "Something we cache changed — stop serving the old copy." Called by the backend.
//
// passes: the public /passes page reads the catalogue through a ten-minute cache,
// the right trade for a price list nobody is editing and the wrong one for the ten
// minutes right after an admin edits one. The backend calls this from the same
// three places it drops its own copy (`passService.bustCatalogue()` — create,
// edit, status change).
//
// seo: the public city, locality, venue and home pages read games through the
// same kind of cache, so a player who has just booked saw the old spot count for
// up to ten minutes. The backend calls this after every roster change (the Game
// model's `rosterChanged`).
//
// Only the tag is expired, not a path: the caches this invalidates are the ones
// on the tagged fetches, and expiring a tag also drops every page built from it.

import { revalidateTag } from "next/cache";
import { timingSafeEqual } from "node:crypto";

import { PASS_CATALOGUE_TAG } from "@/utils/passCatalogue";

// URL segment → cache tag. Anything else is a 404, so a caller can only ever
// expire these.
const TAGS: Record<string, string> = {
  passes: PASS_CATALOGUE_TAG,
  seo: "seo", // the tag on every fetch in utils/seoData.ts
};

/**
 * Compare without leaking the answer in the timing.
 *
 * `timingSafeEqual` throws on a length mismatch, which would leak the length, so
 * the lengths are checked first and a mismatch is reported as a plain failure.
 */
function secretMatches(given: string, expected: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ tag: string }> },
): Promise<Response> {
  const { tag: name } = await params;
  const tag = Object.hasOwn(TAGS, name) ? TAGS[name] : null;
  if (!tag) {
    return Response.json({ revalidated: false, error: "unknown_tag" }, { status: 404 });
  }

  const expected = process.env.REVALIDATE_SECRET?.trim();

  // Fails CLOSED. An unset secret means this deployment was not configured for
  // this, not that anybody may call it — an open revalidation endpoint is a free
  // way to make us re-fetch as fast as it can be requested.
  if (!expected) {
    console.error("[REVALIDATE] REVALIDATE_SECRET is not set — refusing");
    return Response.json(
      { revalidated: false, error: "not_configured" },
      { status: 503 },
    );
  }

  const given = request.headers.get("x-revalidate-secret") || "";
  if (!secretMatches(given, expected)) {
    return Response.json(
      { revalidated: false, error: "unauthorized" },
      { status: 401 },
    );
  }

  // `{ expire: 0 }` rather than the "max" profile: max marks the tag stale and
  // serves the stale copy to whoever asks next, which is exactly the behaviour
  // this endpoint exists to fix. An external system asking for immediate
  // expiration is the documented case for expire: 0 — the next reader waits for
  // the real data.
  revalidateTag(tag, { expire: 0 });

  return Response.json({ revalidated: true, tag });
}
