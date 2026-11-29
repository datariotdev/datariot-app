const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

const moduleObject = { exports: {} };
const code = ts.transpileModule(fs.readFileSync('src/lib/utils/creatorActivity.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
}).outputText;
vm.runInNewContext(code, { module: moduleObject, exports: moduleObject.exports, Intl });
const { activityCount, summarizeActivity, rankActivity, formatActivity } = moduleObject.exports;
const jsonEqual = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);

test('activityCount sanitizes non-numeric and negative values', () => {
    assert.equal(activityCount(10), 10);
    assert.equal(activityCount(10.7), 10);
    assert.equal(activityCount(-5), 0);
    assert.equal(activityCount(NaN), 0);
    assert.equal(activityCount(Infinity), 0);
    assert.equal(activityCount(null), 0);
    assert.equal(activityCount(undefined), 0);
    assert.equal(activityCount('100'), 0);
});

test('summarizeActivity aggregates views, likes, replies and saves correctly', () => {
    const videos = [
        { id: 'v1', views: 1200, likes: 150, comments: 25, saved: 40 },
        { id: 'v2', views: 800, likes: 50, comments: 10, saved: 15 },
    ];
    const posts = [
        { id: 'p1', likes: 30, comments: 5 },
        { id: 'p2', likes: 20, comments: 12 },
    ];

    const summary = summarizeActivity(videos, posts);
    assert.equal(summary.views, 2000);
    assert.equal(summary.likes, 250);
    assert.equal(summary.videoReplies, 35);
    assert.equal(summary.thesisReplies, 17);
    assert.equal(summary.replies, 52);
    assert.equal(summary.saves, 55);
});

test('rankActivity sorts by criteria and takes top 5', () => {
    const videos = [
        { id: 'v1', views: 100, comments: 50, saved: 10 },
        { id: 'v2', views: 500, comments: 10, saved: 40 },
        { id: 'v3', views: 300, comments: 80, saved: 5 },
        { id: 'v4', views: 200, comments: 20, saved: 90 },
        { id: 'v5', views: 400, comments: 30, saved: 15 },
        { id: 'v6', views: 50, comments: 5, saved: 2 },
    ];

    const byViews = rankActivity(videos, 'views');
    jsonEqual(byViews.map(v => v.id), ['v2', 'v5', 'v3', 'v4', 'v1']);

    const byReplies = rankActivity(videos, 'comments');
    jsonEqual(byReplies.map(v => v.id), ['v3', 'v1', 'v5', 'v4', 'v2']);

    const bySaved = rankActivity(videos, 'saved');
    jsonEqual(bySaved.map(v => v.id), ['v4', 'v2', 'v5', 'v1', 'v3']);
});

test('formatActivity formats numbers with compact notation', () => {
    assert.equal(formatActivity(0), '0');
    assert.equal(formatActivity(950), '950');
    assert.equal(formatActivity(1200), '1.2K');
    assert.equal(formatActivity(1500000), '1.5M');
});
