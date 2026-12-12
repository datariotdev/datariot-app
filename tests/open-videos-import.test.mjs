import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SOURCES, cleanTitle, parseFeed, parsePage, pickFile, render, run } from '../scripts/open-videos-lib.mjs';

const feed = await readFile(new URL('./fixtures/eso-feed.xml', import.meta.url), 'utf8');
const page = await readFile(new URL('./fixtures/eso-page.html', import.meta.url), 'utf8');

test('the ESO feed gives ids, links, titles and durations', () => {
    const items = parseFeed(feed);
    assert.deepEqual(items.map(i => i.id), ['eso2615a', 'eso2615b', 'dome-paranal']);
    assert.equal(items[0].seconds, 75);
    assert.equal(cleanTitle(items[0].title), 'Why did this galaxy stop forming stars?');
});

test('a clip page gives a summary and the full credit, not the one in a script', () => {
    const { summary, credit } = parsePage(page);
    assert.match(summary, /^This video zooms into RUBIES-UDS-QG-z7/);
    assert.ok(summary.length <= 301);
    assert.equal(credit, 'ESO/L. Calçada/N. Risinger (skysurvey.org)/Digitized Sky Survey 2/ALMA (ESO/NAOJ/NRAO)/F. Valentino et al. Music: Azul Cobalto');
});

test('the preferred landscape preview is picked, never the 4K one', () => {
    assert.equal(pickFile(page, SOURCES.eso, 'eso2615b'), 'https://cdn.eso.org/videos/hd_and_apple/eso2615b.m4v');
    assert.equal(pickFile(page, SOURCES.eso, 'eso9999z'), null);
});

test('rendering puts 16:9 footage in the editorial band of a 1080×1920 frame', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'open-test-'));
    try {
        const src = join(dir, 'src.mp4'), out = join(dir, 'out.mp4');
        await run('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=0x3366cc:s=1920x1080:d=3', '-f', 'lavfi', '-i', 'sine=d=3', '-shortest', '-c:v', 'libx264', '-c:a', 'aac', src]);
        const duration = await render(src, out, 3, 120);
        assert.equal(duration, 3);
        const { stdout } = await run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', out]);
        assert.equal(stdout.trim(), '1080,1920');
        // a row in the band is blue, rows above and below it are black
        const px = async y => (await run('ffmpeg', ['-v', 'error', '-i', out, '-frames:v', '1', '-vf', `crop=2:2:540:${y}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { encoding: 'buffer' })).stdout;
        assert.ok((await px(960))[2] > 150, 'band is footage');
        assert.ok((await px(300))[2] < 20 && (await px(1700))[2] < 20, 'outside the band is black');
    } finally { await rm(dir, { recursive: true, force: true }); }
});
