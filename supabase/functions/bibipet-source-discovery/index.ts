import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-worker-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const BOT_QUERIES = [
  { bot: "census-revenue", query: "Bibipet village Nizamabad Kamareddy Census 1951 1961 1981 population houses revenue" },
  { bot: "historical-geography", query: "Bibipet Kamareddy Domakonda taluk tahsil mandal administrative village codes history" },
  { bot: "cross-checking", query: "Bibipet Nizamabad district census gazetteer historical records cross check" },
  { bot: "maps-boundaries", query: "Bibipet Kamareddy village map survey settlement map boundaries Telangana" },
  { bot: "inscriptions", query: "Bibipet inscriptions Telangana Nizamabad Kamareddy epigraphy" },
  { bot: "district-history", query: "Bibipet Kamareddy district formation 2016 government order history" },
  { bot: "family-records", query: "Bibipet schools community institutions endowments public records Kamareddy" },
  { bot: "chapter-drafting", query: "Bibipet village history old newspaper reports local records Telangana" },
  { bot: "citation-extraction", query: "Bibipet Nizamabad census handbook gazetteer source bibliography page references" },
  { bot: "telugu-editor", query: "Bibipet Telugu local history Bonalu Gangamma Sallanna pandiri terminology" },
  { bot: "tanks-water", query: "Bibipet Bhavani chervu Bhavanai cheruvu tank ayacut irrigation records" },
  { bot: "quality-auditor", query: "Bibipet history evidence contradictions source reliability Nizamabad census" },
  { bot: "gazetteer-archives", query: "Bibipet 1909 Imperial Gazetteer 1973 Nizamabad Gazetteer Telangana archives" },
  { bot: "source-verification", query: "Bibipet Telangana official census government newspaper sources" },
  { bot: "temples-heritage", query: "Bibipet temples Nagareshwara Swamy Hanuman Venu Gopala Endowments records" },
  { bot: "oral-history", query: "Bibipet Chandbibi Chevuru Thamalapākula Peta local folklore oral history" },
];

function hostOf(url: string): string {
  try { return new URL(url).hostname.toLowerCase(); } catch { return ""; }
}
function sourceType(url: string): string {
  const host = hostOf(url);
  if (/censusindia\.gov\.in|endowments\.ts\.nic\.in|mcrhrdi\.gov\.in|tgarchives\.org|tgrac\.telangana\.gov\.in/.test(host)) return "primary_official";
  if (/\.gov\.in$|telangana\.gov\.in$/.test(host)) return "official_secondary";
  if (/thehindu\.com|eenadu\.net|sakshi\.com|telanganatoday\.com|deccanchronicle\.com|newindianexpress\.com|timesofindia\.indiatimes\.com|hansindia\.com/.test(host)) return "newspaper";
  return "secondary";
}
function toIsoDate(value: any): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}
function cleanUrl(value: string): string {
  try { const u = new URL(value); u.hash = ""; return u.toString(); } catch { return value; }
}
async function tavilySearch(apiKey: string, query: string) {
  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      query,
      search_depth: "basic",
      max_results: 3,
      topic: "general",
      include_published_date: true,
      include_raw_content: false,
      include_usage: true,
      safe_search: false,
    }),
    signal: AbortSignal.timeout(30000),
  });
  const data = await response.json();
  if (!response.ok) throw new Error("Tavily search HTTP " + response.status + ": " + JSON.stringify(data).slice(0, 700));
  return data;
}
async function tavilyExtract(apiKey: string, urls: string[]) {
  if (!urls.length) return { results: [], failed_results: [] };
  const response = await fetch("https://api.tavily.com/extract", {
    method: "POST",
    headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      urls,
      extract_depth: "basic",
      format: "markdown",
      timeout: 45,
      include_published_date: true,
      include_usage: true,
    }),
    signal: AbortSignal.timeout(60000),
  });
  const data = await response.json();
  if (!response.ok) throw new Error("Tavily extract HTTP " + response.status + ": " + JSON.stringify(data).slice(0, 700));
  return data;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return Response.json({ error: "POST required" }, { status: 405, headers: cors });
  const workerSecret = Deno.env.get("BIBIPET_WORKER_SECRET");
  if (!workerSecret || req.headers.get("x-worker-secret") !== workerSecret) return Response.json({ error: "Worker secret missing or invalid." }, { status: 401, headers: cors });
  const tavilyKey = Deno.env.get("TAVILY_API_KEY");
  if (!tavilyKey) return Response.json({
    error: "TAVILY_API_KEY is not configured. Add the free Tavily API key as a Supabase Edge Function secret named TAVILY_API_KEY.",
    setup_url: "https://app.tavily.com"
  }, { status: 503, headers: cors });
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) return Response.json({ error: "Supabase server environment is incomplete." }, { status: 500, headers: cors });

  const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
  const runDate = new Date().toISOString().slice(0, 10);
  const { data: prior } = await db.from("bibipet_discovery_runs").select("id,status").eq("run_date", runDate).maybeSingle();
  if (prior?.status === "completed") return Response.json({ ok: true, skipped: true, reason: "Daily discovery already completed.", run_id: prior.id }, { headers: cors });
  const { data: run, error: runError } = await db.from("bibipet_discovery_runs")
    .upsert({ run_date: runDate, status: "running", started_at: new Date().toISOString(), error_message: null }, { onConflict: "run_date" })
    .select("id").single();
  if (runError || !run) return Response.json({ error: runError?.message ?? "Could not create discovery run." }, { status: 500, headers: cors });

  const errors: string[] = [];
  const queryLogs: any[] = [];
  const candidates = new Map<string, any>();
  let tasksCreated = 0, pageMatches = 0;
  try {
    const searchRuns = await Promise.allSettled(BOT_QUERIES.map(async item => {
      const data = await tavilySearch(tavilyKey, item.query);
      queryLogs.push({ bot: item.bot, query: item.query, result_count: (data.results ?? []).length, credits: data.usage?.credits ?? null });
      for (const result of data.results ?? []) {
        const text = (result.title ?? "") + " " + (result.content ?? "");
        const mentionsBibipet = /bibipet/i.test(text);
        const hasRelevantRegion = /kamareddy|telangana|domakonda|nizamabad/i.test(text);
        const appearsToBeDifferentVillage = /kalher|medak district/i.test(text) && !/kamareddy|bibipet mandal/i.test(text);
        if (!mentionsBibipet || !hasRelevantRegion || appearsToBeDifferentVillage) continue;
        const url = cleanUrl(result.url);
        if (!/^https?:\/\//i.test(url)) continue;
        const old = candidates.get(url);
        const candidate = {
          bot: item.bot, query: item.query, title: result.title ?? url, url,
          publisher: hostOf(url), published_date: result.published_date ?? null,
          snippet: result.content ?? "", score: result.score ?? null,
          source_type: sourceType(url),
        };
        if (!old || (candidate.score ?? 0) > (old.score ?? 0)) candidates.set(url, candidate);
      }
    }));
    for (const result of searchRuns) if (result.status === "rejected") errors.push(String(result.reason));

    const selected = [...candidates.values()].slice(0, 16);
    const extracted = await tavilyExtract(tavilyKey, selected.map(s => s.url));
    const extractedByUrl = new Map<string, any>((extracted.results ?? []).map((r: any) => [cleanUrl(r.url), r]));
    const failedExtracts = extracted.failed_results ?? [];
    for (const failure of failedExtracts) errors.push("Extract " + failure.url + ": " + failure.error);

    for (const candidate of selected) {
      const extractedItem = extractedByUrl.get(candidate.url);
      const excerpt = (extractedItem?.raw_content || candidate.snippet || "").trim();
      if (excerpt.length < 30 || !/bibipet/i.test(candidate.title + " " + excerpt)) continue;
      const publicationDate = toIsoDate(candidate.published_date);
      const { error: sourceError } = await db.from("bibipet_sources").upsert({
        title: candidate.title,
        publisher: candidate.publisher,
        source_url: candidate.url,
        source_type: candidate.source_type,
        publication_date: publicationDate,
        relevant_excerpt: excerpt.slice(0, 12000),
        research_notes: "Daily Tavily search + extract. Query: " + candidate.query + ". Search score: " + (candidate.score ?? "not supplied") + ". Full extracted page is saved when available; human review required before publication.",
        review_status: "needs_review",
        confidence: "unassessed",
      }, { onConflict: "source_url", ignoreDuplicates: true });
      if (sourceError) throw new Error("Source save failed: " + sourceError.message);

      const discoveryKey = runDate + ":" + candidate.bot + ":" + candidate.url;
      const { data: existing } = await db.from("bibipet_research_tasks").select("id")
        .contains("input_data", { discovery_key: discoveryKey }).limit(1).maybeSingle();
      if (!existing && excerpt.length >= 150) {
        const { error: taskError } = await db.from("bibipet_research_tasks").insert({
          bot_id: candidate.bot,
          task: "Review this newly discovered Bibipet source. Verify publisher, date, exact context and page references; distinguish direct evidence from context and do not invent missing details.",
          status: "queued",
          attempt_count: 0,
          max_attempts: 5,
          input_data: {
            discovery_key: discoveryKey,
            source_discovery: true,
            sources: [{
              title: candidate.title,
              url: candidate.url,
              publisher: candidate.publisher,
              source_class: candidate.source_type,
              publication_date: candidate.published_date,
              note: excerpt.slice(0, 10000),
            }],
          },
        });
        if (taskError) throw new Error("Research task creation failed: " + taskError.message);
        tasksCreated++;
      }

      const pageAnchor = candidate.url.match(/#page=(\d+)/i);
      const pageMarker = excerpt.match(/(?:\[page\s*|page\s+)(\d{1,4})\]?/i);
      const pageNumber = pageAnchor ? Number(pageAnchor[1]) : (pageMarker ? Number(pageMarker[1]) : null);
      if (/\.pdf(?:$|\?)/i.test(candidate.url) && pageNumber && /bibipet/i.test(excerpt)) {
        const { error: pageError } = await db.from("bibipet_pdf_page_checks").upsert({
          source_url: candidate.url,
          pdf_page_number: pageNumber,
          printed_page_label: null,
          page_text: excerpt.slice(0, 12000),
          matched_terms: ["Bibipet"],
          verification_status: "tavily_pdf_page_hint_needs_visual_review",
          checked_at: new Date().toISOString(),
        }, { onConflict: "source_url,pdf_page_number" });
        if (pageError) throw new Error("PDF page hint save failed: " + pageError.message);
        pageMatches++;
      }
    }

    const completedAt = new Date().toISOString();
    const status = errors.length ? "completed_with_warnings" : "completed";
    await db.from("bibipet_discovery_runs").update({
      status,
      search_queries: queryLogs,
      discovered_count: candidates.size,
      verified_pdf_pages: pageMatches,
      tasks_created: tasksCreated,
      error_message: errors.slice(0, 20).join("\n") || null,
      completed_at: completedAt,
    }).eq("id", run.id);
    await db.from("bibipet_bot_activity").insert({
      bot_id: "source-verification",
      event_type: "daily_source_discovery",
      message: "Daily Tavily research: " + candidates.size + " source candidates, " + pageMatches + " PDF page hints, " + tasksCreated + " tasks created.",
      metadata: { run_id: run.id, queries: queryLogs, extract_failures: failedExtracts.length, errors: errors.slice(0, 10) },
    });
    return Response.json({
      ok: true, run_id: run.id, status,
      searches: queryLogs.length,
      source_candidates: candidates.size,
      extracted_sources: extractedByUrl.size,
      pdf_page_hints: pageMatches,
      research_tasks_created: tasksCreated,
      errors: errors.slice(0, 10),
    }, { headers: cors });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await db.from("bibipet_discovery_runs").update({ status: "failed", error_message: message, completed_at: new Date().toISOString() }).eq("id", run.id);
    return Response.json({ error: message, run_id: run.id }, { status: 500, headers: cors });
  }
});