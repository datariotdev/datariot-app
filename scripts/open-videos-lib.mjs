/** Pure parts of the open-licence importer (feeds, pages, rendering), kept apart so they can be tested. */
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

export const run = promisify(execFile);
export const LICENSE = { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' };

export const SOURCES = {
    eso: {
        label: 'ESO',
        feed: 'https://www.eso.org/public/videos/feed/',
        copyright: 'https://www.eso.org/public/copyright/',
        // preview files on the clip page, best first (all landscape)
        formats: ['hd_and_apple', 'hd_1080p25_screen', 'medium_podcast'],
        fileRe: id => new RegExp(`https://cdn\\d?\\.eso\\.org/videos/([a-z0-9_]+)/${id}\\.(?:mp4|m4v)`, 'g'),
        tags: ['space', 'astronomy', 'eso'],
    },
    esahubble: {
        label: 'ESA/Hubble',
        feed: 'https://esahubble.org/videos/feed/',
        copyright: 'https://esahubble.org/copyright/',
        formats: ['hd_1080p25_screen', 'qhd_1440p25_screen', 'hd_and_apple', 'medium_podcast'],
        fileRe: id => new RegExp(`https://cdn\\d?\\.esahubble\\.org/archives/videos/([a-z0-9_]+)/${id}\\.(?:mp4|m4v)`, 'g'),
        tags: ['space', 'astronomy', 'hubble'],
    },
};

export const UA = { 'User-Agent': 'DatariotOpenImport/1.0 (+https://datariot.xyz)' };
export async function get(url, as = 'text') {
    const res = await fetch(url, { headers: UA, redirect: 'follow' });
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    return as === 'buffer' ? Buffer.from(await res.arrayBuffer()) : res.text();
}
// the named entities that turn up in astronomers' names and captions
const ENTITIES = { ccedil: 'ç', Ccedil: 'Ç', eacute: 'é', Eacute: 'É', egrave: 'è', ecirc: 'ê', euml: 'ë', aacute: 'á', agrave: 'à', acirc: 'â', atilde: 'ã', auml: 'ä', aring: 'å', iacute: 'í', icirc: 'î', iuml: 'ï', oacute: 'ó', ocirc: 'ô', otilde: 'õ', ouml: 'ö', oslash: 'ø', uacute: 'ú', ugrave: 'ù', ucirc: 'û', uuml: 'ü', ntilde: 'ñ', szlig: 'ß', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', ndash: '–', mdash: '—', hellip: '…', deg: '°', times: '×', middot: '·', micro: 'µ', copy: '©' };
export const decode = s => s
    .replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n] ?? m)
    .replace(/\s+/g, ' ').trim();
export const tag = (xml, name) => { const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, 'i')); return m ? decode(m[1].replace(/<!\[CDATA\[|\]\]>/g, '')) : ''; };

export function parseFeed(xml) {
    return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].map(([, it]) => {
        const link = tag(it, 'link') || tag(it, 'guid');
        const id = (link.match(/\/videos\/([a-z0-9-]+)\/?$/i) || [])[1];
        return { id, link, title: tag(it, 'title'), seconds: Number(tag(it, 'itunes:duration')) || 0 };
    }).filter(x => x.id && x.link);
}

export function cleanTitle(t) {
    return t.replace(/^["“]|["”]$/g, '').replace(/\s*\|\s*(ESO News|ESOcast.*|Hubblecast.*)$/i, '').trim();
}

// summary: the first real paragraph after the title; credit: the "Credit" block, in full
export function parsePage(html) {
    const og = (html.match(/<meta[^>]+property="og:description"[^>]+content="([^"]*)"/i) || [])[1];
    const afterH1 = html.split(/<\/h1>/i)[1] ?? '';
    const para = [...afterH1.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map(m => decode(m[1])).find(t => t.length > 60) ?? '';
    let summary = para || decode(og ?? '');
    if (summary.length > 300) summary = summary.slice(0, 300).replace(/\s+\S*$/, '').replace(/[,;:]$/, '') + '…';
    // credit: read from the page's text, from "Credit:" up to the next section, whatever the markup
    const text = decode(html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' '));
    const fromText = text.match(/\bCredit:\s*(.+?)\s+(?:About the (?:Video|Image)|Release date|Related (?:releases|announcements|images|videos)|Id:|Duration:|Frame rate:|Formats|Video Formats)\b/i);
    const creditBlock = html.match(/class="[^"]*\bcredit\b[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
    const credit = (fromText?.[1] ?? (creditBlock ? decode(creditBlock[1]) : '')).replace(/^Credit:?\s*/i, '').trim();
    return { summary, credit };
}

export function pickFile(html, src, id) {
    const found = new Map([...html.matchAll(src.fileRe(id))].map(m => [m[1], m[0]]));
    for (const f of src.formats) if (found.has(f)) return found.get(f);
    return null;
}

// 16:9 footage centred in 1080×1920 on black: the layout the feed's editorial overlay expects
export async function render(input, output, seconds, maxSeconds = 120) {
    const vf = 'scale=1080:608:force_original_aspect_ratio=decrease,pad=1080:608:(ow-iw)/2:(oh-ih)/2:black,pad=1080:1920:0:656:black,setsar=1,fps=30';
    await run('ffmpeg', ['-v', 'error', '-y', '-i', input, '-t', String(Math.min(seconds || maxSeconds, maxSeconds)),
        '-map', '0:v:0', '-map', '0:a:0?', '-vf', vf, '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-maxrate', '4M', '-bufsize', '8M',
        '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-ac', '2', '-movflags', '+faststart', output], { maxBuffer: 1 << 24 });
    const { stdout } = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', output]);
    return Math.round(Number(stdout) || seconds || 0);
}

