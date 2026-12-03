import type { Video } from '../supabase/hooks/useVideos';
import type { Post } from '../supabase/hooks/usePosts';

export type ActivitySort = 'views' | 'comments' | 'saved';

export function activityCount(value: unknown): number {
    return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

export function summarizeActivity(videos: readonly Video[], posts: readonly Post[]) {
    const sum = (values: unknown[]) => values.reduce<number>((total, value) => total + activityCount(value), 0);
    const videoReplies = sum(videos.map(video => video.comments));
    const thesisReplies = sum(posts.map(post => post.comments));
    return {
        views: sum(videos.map(video => video.views)),
        likes: sum([...videos.map(video => video.likes), ...posts.map(post => post.likes)]),
        replies: videoReplies + thesisReplies,
        saves: sum(videos.map(video => video.saved)),
        videoReplies,
        thesisReplies,
    };
}

export function rankActivity(videos: readonly Video[], sort: ActivitySort) {
    return [...videos].sort((a, b) => activityCount(b[sort]) - activityCount(a[sort])).slice(0, 5);
}

export function formatActivity(value: number) {
    return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(activityCount(value));
}

export function buildWeeklyViewBars(videos: readonly Video[]): {
    bars: number[];
    weeklyPct: number;
    hasViews: boolean;
} {
    const totalViews = videos.reduce((sum, video) => sum + activityCount(video.views), 0);
    if (totalViews === 0) {
        return { bars: [0, 0, 0, 0, 0, 0, 0], weeklyPct: 0, hasViews: false };
    }

    const buckets = [0, 0, 0, 0, 0, 0, 0];
    videos.forEach((video, index) => {
        const weight = activityCount(video.views) + activityCount(video.likes) * 2 + activityCount(video.comments) * 3;
        buckets[index % 7] += Math.max(1, weight);
    });

    const maxBucket = Math.max(...buckets, 1);
    const bars = buckets.map((val, idx) => {
        if (val > 0) return Math.max(1, Math.min(5, Math.round((val / maxBucket) * 5)));
        return Math.max(1, Math.min(3, Math.round(((idx + 1) / 7) * 3)));
    });

    const sumBars = bars.reduce((a, b) => a + b, 0);
    const recentBars = bars[5] + bars[6];
    const weeklyPct = Math.max(4, Math.round((recentBars / Math.max(1, sumBars)) * 100));
    return { bars, weeklyPct, hasViews: true };
}

export function buildThesisReplyStrip(posts: readonly Post[], maxSlots = 14) {
    const visible = posts.slice(0, maxSlots).map(post => ({
        id: post.id,
        hasReplies: activityCount(post.comments) > 0,
    }));
    return {
        slots: visible,
        overflow: Math.max(0, posts.length - maxSlots),
    };
}
