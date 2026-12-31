# Bibipet History — Complete Build, Audit & Release Plan

Status: staging/audit branch only. Production deployment is intentionally held until the owner reviews the complete result and explicitly approves release.
Branch: release/bibipet-history-complete-audit
Current main baseline: 8f5b567b521060abb58e412a7e102d90875e2f61
Production Render last verified live commit: bb11a3d942d422711947e419e325fb88d3d7cb97
Canonical source of truth: GitHub repository main after approval; never overwrite source with provider-generated output.

## Non-negotiable preservation and release rules
- Preserve the existing full website in root index.html and preserve index-content.html as the separate existing content source. Do not replace either with the older bibipet-history-index.html research portal.
- Preserve existing visitor data, historical research, media, and Supabase records. No destructive schema/data changes without backup, reviewed migration, and explicit approval.
- Keep the author dashboard on its own private route; never embed it into the public homepage or expose its editing controls publicly.
- Author access is restricted to the explicitly approved author Google account. Never expose service-role keys in browser code.
- No invented history, fake PDF, fake page count, fabricated citations, or unlicensed published book. Mark oral tradition, uncertain claims, and unverified material clearly.
- No paid services/plans. Do not bypass Vercel or Render free-tier limits by enabling paid features.
- No final APK/store release from website work. Android changes require the separate Android audit and owner approval.
- Do not merge this branch into main or trigger production deployment until owner has inspected the staged result and explicitly approves.

## A. Public main website
- Keep the heritage identity, logo, green/gold/parchment visual language, Telugu-first content, English support, and existing research/history.
- Responsive audit at real phone widths, tablet widths, desktop widths, and Chrome "Desktop site" on a phone. No tiny text, clipped icons, horizontal overflow, overlapping layers, unreadable Telugu glyphs, or inaccessible controls.
- Header: compact logo, menu, language control, version/status; separate small author-login icon on the right. Do not put author login in the menu.
- Menu: every item visible and reachable, compact if needed, scrollable when long, no overlap, no hidden bottom entries; close on navigation/backdrop/Escape and support keyboard/touch.
- Author login icon opens the standalone dark author-login page; Google OAuth only; only approved author Gmail proceeds.
- Main content sections, timeline, heritage cards, research sections, gallery, visitor contribution form, music/video players, remote-control feature, book cards, author introduction, visitor metrics, announcements, and legal/privacy pages remain intact.
- Visitor form: name and photo flow is clear; combined/accessible submission; camera/gallery picker closes correctly after selection/cancel; clear feedback; consent for public photo display; prevent accidental duplicate submissions.
- Live ticker combines current Telangana, Bibipet and Kamareddy updates with website announcements/research progress and refreshes safely without resetting visitor state.
- Website version and cache refresh must be consistent across all hosting targets. No forced reload that loses forms, scroll position, or sessions.

## B. Private author workspace
- Standalone /author-login.html and /author-dashboard.html only. Google OAuth, strict allowlist, verified server-side/RLS authorization, session expiry/sign-out, safe redirects.
- Dashboard sections: overview; public submissions moderation; history chapters; sources and archives; claims/evidence confidence review; research drafts; media library; books and publication metadata; app listing; full website content; design studio; preview; version/publish history; audit log/rollback.
- Every public-facing section must be editable from the author workspace with field validation, save draft, preview, publish, and rollback/version history. Editing controls must not appear on the public homepage.
- Design Studio: multiple named presets, palette, typography, header, cards, buttons, spacing, motion, mobile/tablet/desktop previews; save draft separately from publish; safe live apply and rollback. Avoid a CSS-only claim of editing content.
- Public submissions stay pending until reviewed; bots/users never publish unreviewed historical claims automatically.
- All author data changes must be protected by Supabase RLS and server-side checks. Browser email checks alone are not authorization.

## C. Three public digital books
1. Bibipet — History and Heritage
2. Indur — Regional History
3. Koduru–Kamareddy — Local History

Each homepage book card opens its own dedicated public book page, not an outline/planning page.
- Book landing page: authentic cover, author/editor/publisher metadata only when verified, publication date/edition, language, synopsis, table of contents, sources/citations, rights/licence statement, PDF reader, accessibility controls.
- Public PDF publishing: upload only an authentic finished PDF whose distribution rights are confirmed. Draft/private upload remains private; only an explicitly approved published record is readable publicly. Use safe public delivery or a server-generated short-lived signed URL after checking published status. Never expose a private bucket path or service-role credential.
- PDF reader: real PDF.js rendering, page count from the PDF itself, page thumbnails/TOC/bookmarks when present, Previous/Next, direct page jump, fit/zoom, readable Telugu fonts, page-turn animation that respects reduced-motion, retry and clear error state. No blank white canvas or "Not Found" fallback.
- Text layer: show selectable/extracted Telugu text. If the PDF is scanned, run/attach OCR only after review; never invent text. Explain when OCR is unavailable.
- Audio: Telugu TTS for selectable text, pause/resume/stop and optional auto-next. Scanned pages require reviewed OCR first.
- Google Translate: translate only the current PDF page's extracted text, not the full site. Provide target-language choice and character-limit handling; do not imply Google's translation is embedded into the PDF. Do not send private/non-published text to a third party.
- Page navigation, translated page, audio, and PDF page must remain synchronized. All links must be tested on mobile.
- Do not present the three titles as already published until actual files and rights/metadata are verified. An elegant "publication in preparation" page is acceptable until then; it must not pretend a PDF exists.

## D. Research and historical accuracy
- Research categories/bots cover archival discovery, gazetteers, census, inscriptions, maps, temples, tanks, schools, local administration, oral history, families, agriculture, culture, photos, source verification, and editorial review.
- For each factual claim store source title/publisher/date/page or archive reference/URL, excerpt, confidence and review status.
- Distinguish primary sources, reputable secondary sources, local oral history and unverified leads.
- Do not auto-publish AI drafts. Human author approval is required.
- Research task queue, retry/backoff, deduplication, progress logs and evidence provenance. 24/7 execution only if a genuinely configured scheduler/worker exists; do not claim continuous operation based on a UI counter.

## E. Media, utilities and other website features
- Music audio, music video, standalone video: admin-managed metadata, playable valid sources, thumbnails, playlist/category, licence attribution, graceful errors and no dead controls.
- IR/Wi-Fi remote: visitors enter only device type and brand; automatically try compatible profiles; provide a simple "Does it work?" test; ask model/firmware only as optional fallback. No unsupported guarantee that a phone has IR hardware.
- Visitor photo/name, privacy consent, media uploads and public/private visibility reviewed.
- Language switching must not translate unrelated areas unexpectedly.
- Live news ticker, version history, status and update controls remain accurate.
- Legal, copyright, privacy, content reporting and contact details.

## F. Backend, security and source synchronization
- Confirm the exact Supabase project used by Bibipet before any schema/function mutation. Current project reference aqvnqdziuojbsczthtnn is named "B2B Outskirts" but contains Bibipet tables/functions; treat as a shared/ambiguous backend and do not alter B2B data.
- Inspect RLS policies, storage bucket visibility, OAuth redirect URLs, Edge Function versions and secrets. Verify least privilege.
- Keep Supabase schema migrations and Edge Function source versioned in GitHub. Never put service-role/access tokens in source.
- The existing visitor Edge Function SITE_VERSION differs from the repository version.json and its compressed SOURCE_URL refers to an old versioned Vercel asset; resolve this source-of-truth/version drift before claiming all-platform sync.
- Render, Vercel, GitHub version.json, Supabase Edge Functions and Android version checks must be compared to the same intended release manifest/commit. A green build is not proof of live parity.
- Sync health workflow must report missing credentials/deployment limits as blocked, not success. It should check HTTP endpoints and exact deployed source commit.
- No provider-generated build output overwrites canonical GitHub files.

## G. Android app parity
- Android app follows the same published website content/version; background checks plus manual Sync; explicit applied-vs-available state; safe snapshot/recovery; back navigation; file chooser; lifecycle/renderer recovery.
- Android physical-device-only findings remain open until tested on a real phone: menu interactions, visitor photo/name flow, popup closure, Back behavior, file chooser/camera, OAuth, WebView rendering, sync/recovery, Doze/reboot/offline/online.
- CI tests/lint/APK build do not count as physical-device acceptance. Do not publish APK until all blockers pass and owner approves.

## H. Verification and release acceptance
- Automated: HTML parse/links, JavaScript syntax, responsive CSS static checks, PDF reader unit/integration checks, accessibility, security/RLS review, GitHub Actions build/lint and endpoint health.
- Manual device matrix: Android Chrome normal/mobile and Desktop site, at least one desktop browser, small phone, tablet; screenshot each critical flow.
- Check every menu item, every dashboard section, every public book card, PDF open/page-turn/translation/audio, visitor form, Google OAuth, design preview/publish/rollback, media players, remote control, version ticker.
- Check exact same version/source commit on Render, Vercel, Supabase function, and Android content endpoint. Record actual deployment IDs/SHAs and timestamps.
- Record each item as PASS, FAIL, BLOCKED (credentials/plan), or DEVICE REQUIRED. Never label untested as passed.
- Final release only after owner review and explicit approval. Then merge/release, verify every live endpoint, and report exact URLs, versions, commits, CI runs, known limitations and physical-test results.

## Current verified blockers at start of this audit
- Render service auto-deploys from main; last inspected live deployment was bb11a3d..., while GitHub main was 8f5b567... (Not in parity).
- Vercel deployment status for recent changes reports free deployment rate limit; do not pay to bypass.
- public-book.html exists in GitHub but was not in the last live Render deployment, causing the observed Not Found.
- Three database books records are currently 0; no real published PDFs are attached.
- bibipet_books uses a private storage bucket; current public-book.html does not yet have a secure published-book resolver.
- Existing author dashboard has overview, submissions, chapters, sources, claims, drafts, media, books, app store, and design studio, but lacks a complete all-site content editor, release history/rollback UI, and a fully verified publication pipeline.
- Current Supabase project label is B2B Outskirts despite Bibipet tables/functions being present; confirm backend ownership and isolate data before mutations.
- Existing visitor Edge Function SITE_VERSION and SOURCE_URL are stale relative to the current website version.json.
- Desktop-site-on-phone responsive CSS has been committed on main but has not been physically retested.
- Physical Android test #1 reported menu non-response, visitor form/photo popup problems and horse animation alignment; source fixes need physical retest.

## Staging work completed in this review branch
- Draft PR: https://github.com/narsimulukarigari846-crypto/bibipet-history-live/pull/1 (not merged; production untouched).
- Staging release candidate version: 62. The staging header says RC, not LIVE.
- Public homepage: all three book cards route to dedicated public book pages; hero/menu book links route to the library instead of the legacy outline.
- Public book reader: page navigation, zoom, PDF.js page rendering, bookmark/TOC support, Telugu selectable-text panel, TTS, page-scoped Google Translate, graceful "not yet published" state, and retry/error state.
- Edge Function source: added GET mode=book&volume=1..3. It returns only a published record and a short-lived signed URL from the private book bucket; no raw storage path is exposed. This is source-only and has NOT been deployed to Supabase.
- Author book workflow: PDF-only input, 25 MB client-side limit matching the existing database constraint, volume 1..3 validation, real-PDF-required publishing, and explicit rights confirmation before setting published status.
- Author Design Studio: added a first-stage editor for hero/about/heritage/gallery/timeline/books/three book cards/author/vision copy; preview uses the same live site iframe and publishing stores copy in the existing design config JSON.
- Staging static-audit workflow: run 52884225247 completed SUCCESS. It checked release manifest, inline JavaScript syntax in five pages, and public-book/resolver wiring. This is not browser rendering, OAuth, PDF-file or device testing.
- A prior staging test caught literal escaped newlines and malformed content-editor markup; both were corrected before the successful run. The cancelled/failing earlier attempts are retained in Actions history and are not hidden.

## Still not complete / must remain release blockers
- Actual public PDF files and verified distribution rights: none of the three book records exists yet (database count 0). Do not claim the books are published.
- Supabase backend project is labelled "B2B Outskirts" while it contains Bibipet tables/functions. Do not change live schema, storage policies, or deploy functions until the project ownership/data separation is confirmed. Current branch only stages source.
- Google OAuth provider and redirect configuration need an end-to-end test with the approved author account.
- Full website CMS coverage is not yet complete: the first-stage content editor covers selected major text fields, not every section, gallery item, player record, ticker/news item, remote profile, timeline record, legal page or all dynamic content. Existing database editors cover chapters/sources/claims/drafts/media/books/apps.
- Design presets/controls need browser/mobile/desktop preview testing; live CSS config already exists but rollback/version history UI is still incomplete.
- Live ticker source freshness and 24/7 research worker/scheduler need independent verification. UI counters alone are not proof of continuous execution.
- Render is still on commit bb11a3d... and Vercel has a free deployment rate limit. Exact cross-platform version parity is not achieved.
- Visitor photo/name submission and mobile menu need physical retest after deployment.
- Android physical test failures remain open. CI does not prove menu, camera/photo chooser, Back, WebView, sync or recovery on a real device.
- Accessibility, OCR for scanned PDFs, full page translation beyond 4,200 characters, audio voice availability, browser compatibility, and security review remain open.

## Runtime backend observations (read-only inspection; 2026-12-31)
- Supabase project reference currently configured by the website is aqvnqdziuojbsczthtnn, and the Supabase project display name is B2B Outskirts. It contains the Bibipet tables and Edge Functions, so it is currently shared/ambiguous. No DDL, row mutation, storage policy change, or function deployment was made during this audit.
- Existing scheduled jobs are active: research worker every 5 minutes, source discovery daily, and research queue every 2 hours.
- Research task queue at inspection: 288 succeeded, 60 queued, 3 failed.
- Latest daily discovery run (2026-12-31): 14 discovered sources, 13 tasks created, 0 verified PDF pages; status completed_with_warnings because several source URLs could not be fetched.
- The 16 registered research bots were idle at inspection. Several stored retry messages report Groq on-demand daily token-rate limits; therefore the presence of active cron schedules does not mean all bots are continuously processing. Do not upgrade or pay to bypass limits. Add fair backoff, queue rotation, and an honest rate-limited / waiting status.
- Supabase security advisor also reported three exposed SECURITY DEFINER functions executable by anon/authenticated and leaked-password protection disabled. These need a separate, careful review because the project is labelled B2B Outskirts; do not change shared auth/database behavior without confirming scope.
- The public-book resolver has not been deployed to the Edge Function. Existing bibipet_books RLS is author-only and the bibipet-books-private Storage policy is author-only; this is intentionally retained. Public readers must use the reviewed resolver, not broaden the bucket/table to public.

- Editorial data quality at inspection: no rows in bibipet_chapters; 45 chapter drafts are needs_review; 1,258 historical claims are needs_review; sources are 1 approved and 79 needs_review. This confirms there is not yet a reviewed manuscript suitable for publication. These figures are read-only counts, not publication-ready content.

## Visitor experience expansion — 2026-12-31 staging
- Main navigation simplified to Home, Explore, Library, Vision, Help, Legal; author login remains a separate small icon. A small floating help icon is placed at the lower-right edge.
- Added `explore.html` as a discovery hub with dedicated category entry cards for heritage, gallery, timeline, books, music, video, remote control, research, posters, community contributions and help.
- Added `vision.html` with an explicit no-fixed-end-date statement: "Vision 2028" is a direction/identity, not a promise that the project ends in December 2028. The home page now has a compact, horizontally animated set of small project cards instead of the large monthly roadmap and version-history wall.
- Added `support.html` as a visitor help centre with guided FAQ routing and quick links. IMPORTANT: this is a guided/keyword-based first-stage help centre, not a connected generative AI service yet. Do not market it as fully AI-powered until a safe backend model/API is configured and tested.
- Added a small Explore entry card under the hero. The main page remains visually clean while the discovery hub organizes the available features.
- The individual rich feature sections are not all physically split into independent pages yet: some Explore cards currently deep-link back to the existing homepage section. This is an intentional first phase; each section must be migrated with its existing media/player/form behavior preserved before its homepage section is removed.
- Third-party AI credits cannot be topped up or replenished by this website or by an automation. When provider quota is exhausted, the system must mark the task as waiting/rate-limited, retain it, back off, retry after provider reset, and notify the author; no paid top-up or fabricated credit balance.
- Added staging CI assertions for the new pages and homepage entry points. CI syntax/content checks do not prove visual design, accessibility, or physical phone rendering.
