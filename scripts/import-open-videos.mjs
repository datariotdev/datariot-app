#!/usr/bin/env node
/**
 * Imports short, openly licensed science clips into the Datariot feed as editorial videos.
 *
 * Sources (both CC BY 4.0, credit must be clear and visible):
 *   eso        European Southern Observatory   https://www.eso.org/public/copyright/
 *   esahubble  ESA/Hubble                      https://esahubble.org/copyright/
 *
 * For each new clip in a source's video feed it reads the clip page (title, summary, full credit),
 * downloads a 1080p preview, renders it in the editorial layout the feed already knows (16:9 footage
 * centred in a 1080×1920 frame), uploads it to the `videos` bucket under editorial/open/<source>/,
 * and inserts a `videos` row whose description ends with "Footage: <full credit> · CC BY 4.0".
 * Clips already imported (same source page) are skipped, so it is safe to run again.
 *
 * Needs Node 18+ and ffmpeg/ffprobe on PATH. No npm packages.
 *
 *   SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… DATARIOT_EDITORIAL_USER_ID=… \
 *     node scripts/import-open-videos.mjs --source eso --limit 5 [--dry-run] [--max-seconds 120]
 *
 * --source eso | esahubble | all   (default all)
 * --limit N        new clips per source (default 5)
 * --max-seconds S  skip clips longer than this (default 120); shorter than 12 s are skipped too
 * --dry-run        list what would be imported; downloads and writes nothing
 */
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { LICENSE, SOURCES, cleanTitle, get, parseFeed, parsePage, pickFile, render, run } from './open-videos-lib.mjs';

// ---------------------------------------------------------------- args & env
const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, all) => {
    if (a.startsWith('--')) acc.push([a.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : true]);
    return acc;
}, []));
const DRY = !!args['dry-run'];
const LIMIT = Math.max(1, Number(args.limit ?? 5));
const MAX_SECONDS = Number(args['max-seconds'] ?? 120);
const which = (args.source ?? 'all') === 'all' ? Object.keys(SOURCES) : String(args.source).split(',');
for (const s of which) if (!SOURCES[s]) { console.error(`Unknown source "${s}". Use: ${Object.keys(SOURCES).join(', ')}, all`); process.exit(1); }

const SUPABASE_URL = (process.env.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const EDITOR = process.env.DATARIOT_EDITORIAL_USER_ID || '';
if (!SUPABASE_URL || (!DRY && (!KEY || !EDITOR))) {
    console.error('Set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and DATARIOT_EDITORIAL_USER_ID (the Datariot Editorial profile id).');
    process.exit(1);
}

async function supa(path, init = {}) {
    const res = await fetch(`${SUPABASE_URL}${path}`, { ...init, headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, ...(init.headers || {}) } });
    const text = await res.text();
    if (!res.ok) throw new Error(`${res.status} ${path}: ${text.slice(0, 300)}`);
    return text ? JSON.parse(text) : null;
}
async function alreadyImported(link) {
    if (!KEY) return false;
    const rows = await supa(`/rest/v1/videos?select=id&upload_metadata->>source_url=eq.${encodeURIComponent(link)}&limit=1`);
    return rows.length > 0;
}
async function upload(path, body, type) {
    await supa(`/storage/v1/object/videos/${path}`, { method: 'POST', body, headers: { 'Content-Type': type, 'x-upsert': 'true', 'Cache-Control': '31536000' } });
    return `${SUPABASE_URL}/storage/v1/object/public/videos/${path}`;
}

// ---------------------------------------------------------------- main
let imported = 0, planned = 0, skipped = 0, failed = 0;
for (const key of which) {
    const src = SOURCES[key];
    console.log(`\n== ${src.label} ==`);
    let items;
    // OPEN_VIDEOS_FEED_<SOURCE> points a source at another feed (a mirror, or a local copy for testing)
    const feedUrl = process.env[`OPEN_VIDEOS_FEED_${key.toUpperCase()}`] || src.feed;
    try { items = parseFeed(await get(feedUrl)); } catch (e) { console.error(`  feed failed: ${e.message}`); failed++; continue; }
    let done = 0;
    for (const it of items) {
        if (done >= LIMIT) break;
        const title = cleanTitle(it.title);
        const why = (it.seconds && (it.seconds < 12 || it.seconds > MAX_SECONDS)) ? `${it.seconds}s long`
            : /fulldome|360|\bvr\b|b-roll|broll|footage reel|compilation/i.test(title) ? 'not a short' : '';
        if (why) { console.log(`  skip ${it.id}: ${why}`); skipped++; continue; }
        try {
            if (await alreadyImported(it.link)) { console.log(`  skip ${it.id}: already in the feed`); skipped++; continue; }
            const html = await get(it.link);
            const { summary, credit } = parsePage(html);
            const file = pickFile(html, src, it.id);
            if (!credit) { console.log(`  skip ${it.id}: no credit line found (licence needs it)`); skipped++; continue; }
            if (!file) { console.log(`  skip ${it.id}: no landscape preview file`); skipped++; continue; }
            const description = `${summary || title}\nFootage: ${credit} · ${LICENSE.name}`;
            if (DRY) { console.log(`  would import ${it.id}: ${title}\n    ${file}\n    ${description.replace(/\n/g, '\n    ')}`); planned++; done++; continue; }

            const dir = await mkdtemp(join(tmpdir(), 'dr-open-'));
            try {
                const raw = join(dir, 'in'), out = join(dir, 'out.mp4'), thumb = join(dir, 'thumb.jpg');
                await writeFile(raw, await get(file, 'buffer'));
                const duration = await render(raw, out, it.seconds, MAX_SECONDS);
                await run('ffmpeg', ['-v', 'error', '-y', '-ss', String(Math.min(2, duration / 3)), '-i', out, '-frames:v', '1', '-q:v', '3', thumb]);
                const base = `editorial/open/${key}/${it.id}`;
                const url = await upload(`${base}.mp4`, await readFile(out), 'video/mp4');
                let thumbUrl = null;
                try { thumbUrl = await upload(`${base}.jpg`, await readFile(thumb), 'image/jpeg'); } catch { /* bucket may only take video */ }
                const row = {
                    id: randomUUID(), user_id: EDITOR, title, description, url, category: 'Space', duration, hashtags: src.tags,
                    upload_metadata: {
                        source: key, source_url: it.link, credit, license: LICENSE.name, license_url: LICENSE.url,
                        terms_url: src.copyright, original_file: file, imported_at: new Date().toISOString(),
                        moderation: 'editorial_import', rights_confirmed: true,
                    },
                };
                const insert = body => supa('/rest/v1/videos', { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' } });
                try { await insert(thumbUrl ? { ...row, thumbnail_url: thumbUrl } : row); }
                catch (e) { if (thumbUrl && /thumbnail_url/.test(e.message)) await insert(row); else throw e; }
                console.log(`  imported ${it.id}: ${title} (${duration}s)`);
                imported++; done++;
            } finally { await rm(dir, { recursive: true, force: true }); }
        } catch (e) {
            console.error(`  failed ${it.id}: ${e.message}`); failed++;
        }
    }
}
console.log(`\n${DRY ? `Would import ${planned}` : `Imported ${imported}`} · skipped ${skipped} · failed ${failed}`);
process.exit(failed && !imported && !DRY ? 1 : 0);
