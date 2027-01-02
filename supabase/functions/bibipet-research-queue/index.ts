import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-worker-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const BOT_SCOPES: Record<string, string[]> = {
  "census-revenue": ["census", "revenue", "population", "households", "village profile"],
  "historical-geography": ["taluk", "tahsil", "mandal", "administrative", "boundary", "village code"],
  "cross-checking": ["census", "gazetteer", "history", "record", "bibipet"],
  "maps-boundaries": ["map", "survey", "boundary", "settlement", "village map", "topo"],
  "inscriptions": ["inscription", "epigraphy", "yadaram", "stone inscription", "kakatiya", "chalukya"],
  "district-history": ["kamareddy", "nizamabad", "domakonda", "district", "telangana"],
  "family-records": ["school", "community", "foundation", "family", "institution"],
  "chapter-drafting": ["school", "education", "temple", "tank", "cheruvu", "census", "village directory", "festival", "bridge", "agriculture", "community", "fort", "buruj", "inscription", "phc", "health", "water"],
  "citation-extraction": ["census", "gazetteer", "pdf", "page", "bibliography"],
  "telugu-editor": ["bonalu", "gangamma", "sallanna", "jatara", "festival"],
  "tanks-water": ["bhavani", "cheruvu", "tank", "irrigation", "ayacut", "water"],
  "quality-auditor": ["claim", "source", "evidence", "contradiction", "history"],
  "gazetteer-archives": ["gazetteer", "archive", "imperial", "district handbook"],
  "source-verification": ["official", "government", "publisher", "source", "census"],
  "temples-heritage": ["temple", "hanuman", "nagareswara", "venugopala", "shrine", "deity"],
  "oral-history": ["oral", "folklore", "chandbibi", "chevuru", "thamalapākula", "tradition"]
};


const CHAPTER_TITLES: Record<string, string> = {
  "introduction-and-geography": "బీబీపేట్ పరిచయం, భౌగోళిక స్వరూపం",
  "ancient-regional-history": "ప్రాచీన ప్రాంతీయ చరిత్ర",
  "buruj-and-built-heritage": "బీబీపేట్ బురుజు మరియు నిర్మాణ వారసత్వం",
  "tanks-and-irrigation": "చెరువులు, కాలువలు మరియు సాగునీటి వ్యవస్థ",
  "agriculture-and-betel-leaf": "వ్యవసాయం, తమలపాకు మరియు గ్రామ ఆర్థిక జీవితం",
  "floods-and-waterways": "వరదలు, వాగులు, వంతెనలు మరియు ప్రజా జ్ఞాపకాలు",
  "village-records-and-identity": "జనగణన, రెవెన్యూ మరియు గ్రామ పరిపాలనా రికార్డులు",
  "education-history": "బీబీపేట్ విద్యా చరిత్ర",
  "health-services": "బీబీపేట్ ఆరోగ్య సేవల చరిత్ర",
  "temples-and-religious-heritage": "దేవాలయాలు మరియు ఆధ్యాత్మిక వారసత్వం",
  "festivals-and-folk-culture": "పండుగలు, జాతరలు మరియు జానపద సంస్కృతి",
  "community-contributors": "గ్రామ సేవకులు మరియు సమాజానికి తోడ్పడిన వ్యక్తులు",
  "literature-and-oral-memories": "సాహిత్యం, మౌఖిక చరిత్ర మరియు ప్రజల జ్ఞాపకాలు"
};
function inferChapterKey(botId: string, source: any): string | null {
  const title = String(source?.title ?? "").toLowerCase();
  const excerpt = String(source?.relevant_excerpt ?? "").slice(0,700).toLowerCase();
  const titleRules: Array<[string[],string]> = [
    [["mpps","zphs","school","education","teacher","student"],"education-history"],
    [["hospital","health","phc","unani","dispensary","medical"],"health-services"],
    [["temple","hanuman","nagareswara","venugopala","shiva temple","endowment"],"temples-and-religious-heritage"],
    [["tank","cheruvu","irrigation","ayacut","dam","canal","bhavani","edlakatla"],"tanks-and-irrigation"],
    [["flood","bridge","stream","mattadi","alugu","vagu"],"floods-and-waterways"],
    [["betel","agriculture","farmer","crop","beedi"],"agriculture-and-betel-leaf"],
    [["bonalu","gangamma","sallanna","jatara","festival"],"festivals-and-folk-culture"],
    [["foundation","community","ambulance","service","contributor"],"community-contributors"],
    [["buruj","fort","fortification"],"buruj-and-built-heritage"],
    [["inscription","epigraph","yadaram","kakatiya","chalukya","satavahana","buddhist"],"ancient-regional-history"],
    [["map","survey","boundary","topo","geography","coordinates","drainage"],"introduction-and-geography"],
    [["census","population","household","village directory","revenue","taluk","mandal","village code","administrative"],"village-records-and-identity"]
  ];
  for (const [terms,key] of titleRules) if(terms.some(term=>title.includes(term))) return key;
  const defaults: Record<string,string> = {
    "census-revenue":"village-records-and-identity",
    "historical-geography":"introduction-and-geography",
    "maps-boundaries":"introduction-and-geography",
    "inscriptions":"ancient-regional-history",
    "district-history":"village-records-and-identity",
    "gazetteer-archives":"village-records-and-identity",
    "tanks-water":"tanks-and-irrigation",
    "telugu-editor":"festivals-and-folk-culture",
    "temples-heritage":"temples-and-religious-heritage",
    "oral-history":"literature-and-oral-memories"
  };
  if(defaults[botId]) return defaults[botId];
  const excerptRules: Array<[string[],string]> = [
    [["mpps","zphs","school","education","teacher","student"],"education-history"],
    [["hospital","health","phc","unani","dispensary","medical"],"health-services"],
    [["temple","hanuman","nagareswara","venugopala","shiva temple"],"temples-and-religious-heritage"],
    [["tank","cheruvu","irrigation","ayacut","dam","canal","bhavani","edlakatla"],"tanks-and-irrigation"],
    [["flood","bridge","stream","mattadi","alugu","vagu"],"floods-and-waterways"],
    [["betel","agriculture","farmer","crop","beedi"],"agriculture-and-betel-leaf"],
    [["bonalu","gangamma","sallanna","jatara","festival"],"festivals-and-folk-culture"],
    [["foundation","community","ambulance","service","contributor"],"community-contributors"],
    [["buruj","fort","fortification"],"buruj-and-built-heritage"],
    [["inscription","epigraph","yadaram","kakatiya","chalukya","satavahana","buddhist"],"ancient-regional-history"],
    [["census","population","household","village directory","revenue","taluk","mandal","village code","administrative"],"village-records-and-identity"],
    [["map","survey","boundary","topo","geography","coordinates","drainage"],"introduction-and-geography"],
    [["oral","folklore","memory","tradition","chevuru","chandbibi","thamalap"],"literature-and-oral-memories"]
  ];
  if (botId === "chapter-drafting" || botId === "family-records") {
    for (const [terms,key] of excerptRules) if(terms.some(term=>excerpt.includes(term))) return key;
  }
  return null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return Response.json({ error: "POST required" }, { status: 405, headers: cors });

  const workerSecret = Deno.env.get("BIBIPET_WORKER_SECRET");
  if (!workerSecret || req.headers.get("x-worker-secret") !== workerSecret) {
    return Response.json({ error: "Worker secret missing or invalid." }, { status: 401, headers: cors });
  }

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return Response.json({ error: "Supabase server environment is incomplete." }, { status: 500, headers: cors });
  const db = createClient(url, serviceKey, { auth: { persistSession: false } });

  const body = await req.json().catch(() => ({}));
  const dryRun = body.dry_run === true;
  const now = new Date();
  const slot = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), Math.floor(now.getUTCHours() / 6) * 6)).toISOString();
  const { data: bots, error: botError } = await db.from("bibipet_bot_registry").select("id,bot_name,specialty").order("id");
  if (botError) return Response.json({ error: botError.message }, { status: 500, headers: cors });
  const { data: sources, error: sourceError } = await db.from("bibipet_sources")
    .select("id,title,publisher,source_url,source_type,publication_date,relevant_excerpt")
    .not("source_url", "is", null).order("created_at", { ascending: false }).limit(150);
  if (sourceError) return Response.json({ error: sourceError.message }, { status: 500, headers: cors });
  if (!sources?.length) return Response.json({ ok: true, slot, created: 0, reason: "No saved Bibipet sources to research yet." }, { headers: cors });

  let created = 0;
  const skipped: string[] = [];
  const errors: string[] = [];
  const planned: Array<{ bot_id: string; source_id: string; chapter_key: string | null; title: string }> = [];
  const reuseSince = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
  for (const bot of bots ?? []) {
    if (bot.id === "quality-auditor" || bot.id === "telugu-editor") {
      skipped.push(bot.id + ": runs after research drafts exist, not as a source-discovery task");
      continue;
    }
    const terms = BOT_SCOPES[bot.id] ?? ["bibipet", "history"];
    const score = (item: any) => {
      const titleHay = String(item.title ?? "").toLowerCase();
      const excerptHay = String(item.relevant_excerpt ?? "").slice(0,700).toLowerCase();
      return terms.reduce((n, term) => n + (titleHay.includes(term.toLowerCase()) ? 4 : excerptHay.includes(term.toLowerCase()) ? 1 : 0), 0);
    };
    const { data: recentTasks, error: recentError } = await db.from("bibipet_research_tasks")
      .select("input_data").eq("bot_id", bot.id).gte("created_at", reuseSince).limit(250);
    if (recentError) { errors.push(bot.id + ": recent-source lookup failed: " + recentError.message); continue; }
    const recentlyUsed = new Set((recentTasks ?? []).map((task: any) => String(task.input_data?.source_id ?? "")).filter(Boolean));
    const candidates = [...(sources ?? [])].map((item: any) => ({ item, score: score(item) }))
      .filter((candidate: any) => candidate.score > 0 && candidate.item?.source_url && String(candidate.item?.relevant_excerpt ?? "").trim().length >= 30)
      .filter((candidate: any) => bot.id !== "chapter-drafting" || inferChapterKey(bot.id, candidate.item) !== null)
      .sort((a: any, b: any) => b.score - a.score);
    const chosenCandidate = candidates.find((candidate: any) => !recentlyUsed.has(candidate.item.id));
    const chosen = chosenCandidate?.item;
    if (!chosen) { skipped.push(bot.id + ": no new source matching specialty in the last 7 days"); continue; }
    const chapterKey = inferChapterKey(bot.id, chosen);
    if (bot.id === "chapter-drafting" && !chapterKey) { skipped.push(bot.id + ": source does not map safely to a Vol-01 chapter"); continue; }
    const key = "scheduled-research:" + slot + ":" + bot.id + ":" + chosen.id;
    planned.push({ bot_id: bot.id, source_id: chosen.id, chapter_key: chapterKey, title: chosen.title });
    if (dryRun) continue;
    const { data: existing, error: lookupError } = await db.from("bibipet_research_tasks").select("id")
      .contains("input_data", { discovery_key: key }).limit(1).maybeSingle();
    if (lookupError) { errors.push(bot.id + ": " + lookupError.message); continue; }
    if (existing) { skipped.push(bot.id + ": already queued for slot"); continue; }
    const { error: insertError } = await db.from("bibipet_research_tasks").insert({
      bot_id: bot.id,
      task: "Scheduled continuous research cycle: expand this saved Bibipet evidence with fresh web research, verify the exact source context and date, find independent corroboration or contradictions, and report only claims supported by cited sources. Keep unverified oral traditions clearly labelled.",
      status: "queued",
      attempt_count: 0,
      max_attempts: 5,
      input_data: {
        discovery_key: key,
        scheduled_cycle: true,
        source_id: chosen.id,
        chapter_key: chapterKey,
        chapter_title: chapterKey ? (CHAPTER_TITLES[chapterKey] ?? null) : null,
        sources: [{
          title: chosen.title,
          url: chosen.source_url,
          publisher: chosen.publisher,
          source_class: chosen.source_type,
          publication_date: chosen.publication_date,
          note: String(chosen.relevant_excerpt).slice(0, 8000)
        }]
      }
    });
    if (insertError) errors.push(bot.id + ": " + insertError.message);
    else created++;
  }

  const completedAt = new Date().toISOString();
  await db.from("bibipet_bot_activity").insert({
    bot_id: "source-verification",
    event_type: "scheduled_research_cycle",
    message: "Scheduled research cycle " + slot + ": " + created + " bot tasks queued.",
    metadata: { slot, created, skipped, errors }
  });
  return Response.json({ ok: errors.length === 0, dry_run: dryRun, slot, registered_bots: bots?.length ?? 0, created, planned, skipped, errors }, { headers: cors });
});