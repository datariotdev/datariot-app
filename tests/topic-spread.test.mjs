import test from 'node:test';
import assert from 'node:assert/strict';
import { spreadTopics, footageSource } from '../src/lib/utils/topicSpread.ts';

const keys = v => ({ topic: v.c, source: v.s });
const v = (id, c, s = null) => ({ id, c, s });

test('the same topic does not play twice in a row when there is a choice', () => {
    const feed = [v(1, 'Space'), v(2, 'Space'), v(3, 'Space'), v(4, 'Sport'), v(5, 'Nature'), v(6, 'Space')];
    const out = spreadTopics(feed, keys);
    for (let i = 1; i < out.length - 1; i++) assert.notEqual(out[i].c, out[i - 1].c, out.map(x => x.c).join(','));
});

test('nothing is lost or duplicated, and order is kept when topics already vary', () => {
    const feed = [v(1, 'A'), v(2, 'B'), v(3, 'C'), v(4, 'A'), v(5, 'B')];
    const out = spreadTopics(feed, keys);
    assert.deepEqual(out.map(x => x.id), [1, 2, 3, 4, 5]);
    const many = Array.from({ length: 40 }, (_, i) => v(i, ['Space', 'Space', 'Earth', 'Sport'][i % 4]));
    assert.deepEqual(spreadTopics(many, keys).map(x => x.id).sort((a, b) => a - b), many.map(x => x.id));
});

test('with one topic left, it alternates the source instead', () => {
    const feed = [v(1, 'Space', 'NASA'), v(2, 'Space', 'NASA'), v(3, 'Space', 'ESO'), v(4, 'Space', 'NASA'), v(5, 'Space', 'ESO')];
    assert.deepEqual(spreadTopics(feed, keys).map(x => x.s), ['NASA', 'ESO', 'NASA', 'ESO', 'NASA']);
});

test('a new page continues from the last items already shown', () => {
    const out = spreadTopics([v(1, 'Space'), v(2, 'Sport')], keys, [{ topic: 'Space' }]);
    assert.equal(out[0].c, 'Sport');
});

test('footageSource reads the organisation from the Footage line', () => {
    assert.equal(footageSource('A comet.\nFootage: ESO/L. Calçada · CC BY 4.0'), 'ESO');
    assert.equal(footageSource('A test firing.\\nFootage: NASA Marshall Space Flight Center'), 'NASA');
    assert.equal(footageSource('No credit line'), null);
});
