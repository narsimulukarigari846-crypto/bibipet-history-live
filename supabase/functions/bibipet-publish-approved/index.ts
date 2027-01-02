import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-worker-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const VALID_CHAPTER_KEYS = new Set([
  "introduction-and-geography","ancient-regional-history","buruj-and-built-heritage",
  "tanks-and-irrigation","agriculture-and-betel-leaf","floods-and-waterways",
  "village-records-and-identity","education-history","health-services",
  "temples-and-religious-heritage","festivals-and-folk-culture",
  "community-contributors","literature-and-oral-memories"
]);

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return Response.json({ ok: false, error: "POST required" }, { status: 405, headers: cors });

  const expectedSecret = Deno.env.get("BIBIPET_WORKER_SECRET");
  if (!expectedSecret || req.headers.get("x-worker-secret") !== expectedSecret) {
    return Response.json({ ok: false, error: "Worker secret missing or invalid" }, { status: 401, headers: cors });
  }

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return Response.json({ ok: false, error: "Server configuration unavailable" }, { status: 503, headers: cors });

  const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const now = new Date().toISOString();
  const { data: drafts, error: draftError } = await db
    .from("bibipet_chapter_drafts")
    .select("id,chapter_key,title,draft_body,source_ids,status")
    .eq("status", "approved")
    .order("created_at", { ascending: true })
    .limit(25);
  if (draftError) return Response.json({ ok: false, error: draftError.message }, { status: 500, headers: cors });

  const published: string[] = [];
  const skipped: Array<{ draft_id: string; reason: string }> = [];

  for (const draft of drafts ?? []) {
    const sourceIds = Array.isArray(draft.source_ids) ? [...new Set(draft.source_ids)] : [];
    if (!VALID_CHAPTER_KEYS.has(String(draft.chapter_key ?? ""))) {
      skipped.push({ draft_id: draft.id, reason: "Draft chapter key is not one of the approved Vol-01 chapters" });
      continue;
    }
    if (!draft.chapter_key || !draft.title || typeof draft.draft_body !== "string" || draft.draft_body.trim().length < 300) {
      skipped.push({ draft_id: draft.id, reason: "Draft is incomplete or too short" });
      continue;
    }
    if (!sourceIds.length) {
      skipped.push({ draft_id: draft.id, reason: "Draft has no linked sources" });
      continue;
    }

    const { data: sources, error: sourceError } = await db
      .from("bibipet_sources")
      .select("id,review_status")
      .in("id", sourceIds);
    if (sourceError) {
      skipped.push({ draft_id: draft.id, reason: "Could not verify linked sources: " + sourceError.message });
      continue;
    }
    if ((sources ?? []).length !== sourceIds.length || (sources ?? []).some((s: any) => s.review_status !== "approved")) {
      skipped.push({ draft_id: draft.id, reason: "Every linked source must be approved first" });
      continue;
    }

    const { data: claims, error: claimError } = await db
      .from("bibipet_claims")
      .select("id,source_ids,review_status")
      .eq("chapter_key", draft.chapter_key)
      .eq("review_status", "approved")
      .limit(200);
    if (claimError) {
      skipped.push({ draft_id: draft.id, reason: "Could not verify approved claims: " + claimError.message });
      continue;
    }
    const linkedClaims = (claims ?? []).filter((claim: any) =>
      Array.isArray(claim.source_ids) && claim.source_ids.some((id: string) => sourceIds.includes(id))
    );
    if (!linkedClaims.length) {
      skipped.push({ draft_id: draft.id, reason: "No approved claim is linked to this draft's sources" });
      continue;
    }

    const claimSourceIds = [...new Set(linkedClaims.flatMap((claim: any) => claim.source_ids ?? []))];
    const { data: claimSources, error: claimSourceError } = await db
      .from("bibipet_sources")
      .select("id,review_status")
      .in("id", claimSourceIds);
    if (claimSourceError || (claimSources ?? []).length !== claimSourceIds.length || (claimSources ?? []).some((s: any) => s.review_status !== "approved")) {
      skipped.push({ draft_id: draft.id, reason: "An approved claim has a source that is not approved" });
      continue;
    }

    const marker = "<!-- bibipet-draft:" + draft.id + " -->";
    const { data: existing, error: existingError } = await db
      .from("bibipet_chapters")
      .select("chapter_key,title,body,status")
      .eq("chapter_key", draft.chapter_key)
      .maybeSingle();
    if (existingError) {
      skipped.push({ draft_id: draft.id, reason: "Could not read existing chapter: " + existingError.message });
      continue;
    }

    if (existing?.body?.includes(marker)) {
      const { error: markError } = await db.from("bibipet_chapter_drafts")
        .update({ status: "published", reviewed_at: now })
        .eq("id", draft.id).eq("status", "approved");
      if (markError) skipped.push({ draft_id: draft.id, reason: "Already appended; draft status update failed: " + markError.message });
      else published.push(draft.id);
      continue;
    }

    const updateBlock = "### పరిశోధన నవీకరణ — " + now.slice(0, 10) + "\n\n" + draft.title + "\n\n" + draft.draft_body.trim() + "\n\n" + marker;
    let writeError: any = null;
    if (existing) {
      const base = String(existing.body ?? "");
      const appended = (base.trim() ? base.trim() + "\n\n---\n\n" : "") + updateBlock;
      const { error } = await db.from("bibipet_chapters")
        .update({ body: appended, status: "published", updated_at: now })
        .eq("chapter_key", draft.chapter_key);
      writeError = error;
    } else {
      const { error } = await db.from("bibipet_chapters").insert({
        chapter_key: draft.chapter_key,
        title: draft.title,
        body: updateBlock,
        status: "published",
        updated_at: now,
      });
      writeError = error;
    }
    if (writeError) {
      skipped.push({ draft_id: draft.id, reason: "Chapter append failed: " + writeError.message });
      continue;
    }

    const { error: markError } = await db.from("bibipet_chapter_drafts")
      .update({ status: "published", reviewed_at: now })
      .eq("id", draft.id).eq("status", "approved");
    if (markError) {
      skipped.push({ draft_id: draft.id, reason: "Chapter appended but draft status update failed: " + markError.message });
      continue;
    }
    published.push(draft.id);
  }

  return Response.json({
    ok: skipped.length === 0,
    book_key: "bibipet",
    published_count: published.length,
    published_draft_ids: published,
    skipped,
    checked_at: now,
    note: "Only author-approved drafts with approved source records and matching approved claims are appended. Existing chapter text is preserved.",
  }, { headers: { ...cors, "Cache-Control": "no-store" } });
});