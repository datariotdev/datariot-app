/**
 * Keeps a feed from feeling samey: reorders items so the same topic (and, failing that, the same source)
 * rarely plays twice in a row, while staying close to the original order (recency, ranking).
 *
 * Greedy, with a short look-ahead: at each slot it takes the earliest of the next WINDOW items that
 * differs most from what was just shown. Nothing is dropped or duplicated.
 */
export interface SpreadKeys { topic?: string | null; source?: string | null }

const WINDOW = 8;

export function spreadTopics<T>(items: T[], keys: (item: T) => SpreadKeys, before: SpreadKeys[] = []): T[] {
    const queue = items.slice();
    const out: T[] = [];
    const recent: SpreadKeys[] = before.slice(-1);
    const norm = (v?: string | null) => (v ?? '').trim().toLowerCase();
    while (queue.length) {
        const last = recent[recent.length - 1];
        let best = 0, bestScore = Infinity;
        for (let i = 0; i < Math.min(WINDOW, queue.length); i++) {
            const k = keys(queue[i]), topic = norm(k.topic), source = norm(k.source);
            let score = 0;
            if (last && topic && topic === norm(last.topic)) score += 2;
            if (last && source && source === norm(last.source)) score += 1;
            score += i * 0.01;                                  // ties go to the earlier item
            if (score < bestScore) { bestScore = score; best = i; }
        }
        const [item] = queue.splice(best, 1);
        out.push(item);
        recent.push(keys(item));
        if (recent.length > 1) recent.shift();
    }
    return out;
}

/** Who made the footage, from the editorial "Footage: …" line (e.g. "NASA", "ESO", "ESA/Hubble"). */
export function footageSource(description?: string | null): string | null {
    const m = (description ?? '').replace(/\\n/g, '\n').match(/(?:^|\n)Footage:\s*([^\n]+)/i);
    if (!m) return null;
    return m[1].trim().split(/[\s/,·]+/)[0] || null;
}
