import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "GET") return Response.json({ ok: false, error: "GET required" }, { status: 405, headers: cors });

  const requestedBook = new URL(req.url).searchParams.get("book") ?? "bibipet";
  if (requestedBook !== "bibipet") {
    return Response.json({ ok: false, error: "This endpoint currently serves Vol-01 only" }, { status: 404, headers: cors });
  }

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return Response.json({ ok: false, error: "Book content is temporarily unavailable" }, { status: 503, headers: cors });

  try {
    const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await db
      .from("bibipet_chapters")
      .select("chapter_key,title,body,updated_at")
      .eq("status", "published")
      .in("chapter_key", [
        "introduction-and-geography","ancient-regional-history","buruj-and-built-heritage",
        "tanks-and-irrigation","agriculture-and-betel-leaf","floods-and-waterways",
        "village-records-and-identity","education-history","health-services",
        "temples-and-religious-heritage","festivals-and-folk-culture",
        "community-contributors","literature-and-oral-memories"
      ])
      .order("updated_at", { ascending: true })
      .limit(100);
    if (error) throw error;
    return Response.json({
      ok: true,
      book_key: "bibipet",
      generated_at: new Date().toISOString(),
      chapters: data ?? [],
    }, { headers: { ...cors, "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ ok: false, error: "Book content is temporarily unavailable" }, { status: 503, headers: { ...cors, "Cache-Control": "no-store" } });
  }
});