import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

const BUCKET = "bibipet-books-private";
const OBJECT = "9b424e39-f2c4-45bd-bbbe-6c35df026689/1798815551129-Bibipet_Mahonatha_Charitra_Thesis_Expanded_2026.pdf";
const FILE_NAME = "Bibipet_Mahonatha_Charitra_Thesis_Expanded_2026.pdf";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "GET") return Response.json({ ok: false, error: "GET required" }, { status: 405, headers: cors });

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return Response.json({ ok: false, error: "PDF link is temporarily unavailable" }, { status: 503, headers: cors });

  try {
    const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await db.storage.from(BUCKET).createSignedUrl(OBJECT, 86400, { download: FILE_NAME });
    if (error || !data?.signedUrl) throw error ?? new Error("Signed PDF URL was not returned");
    return Response.json({
      ok: true,
      book_key: "bibipet",
      file_name: FILE_NAME,
      pdf_url: data.signedUrl,
      expires_in_seconds: 86400,
    }, { headers: { ...cors, "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ ok: false, error: "PDF link is temporarily unavailable" }, { status: 503, headers: { ...cors, "Cache-Control": "no-store" } });
  }
});