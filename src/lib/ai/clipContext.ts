import { supabase } from '../supabase/client';
import { encodeVideoUrl } from '../utils/url';
import { isDatariotVideoUrl } from '../utils/feed';

/** The clip an Orvelis conversation is about. */
export interface OrvelisClip {
    id: string;
    title: string;
    videoUrl: string | null;
    thumbnailUrl?: string;
    duration?: number;
}

/** Loads the clip a conversation is opened with (`/ai?clip=<id>`). Returns null when it can't be found. */
export async function loadOrvelisClip(id: string): Promise<OrvelisClip | null> {
    if (!supabase || !id) return null;
    const { data, error } = await supabase.from('videos').select('*').eq('id', id).maybeSingle();
    if (error || !data) return null;
    const playable = [data.url?.trim(), data.s3_url?.trim()].find((url: string | undefined) => url && isDatariotVideoUrl(url));
    return {
        id: String(data.id),
        title: data.title || 'Untitled clip',
        videoUrl: encodeVideoUrl(playable) || null,
        thumbnailUrl: data.thumbnail_url || data.thumbnail || undefined,
        duration: typeof data.duration === 'number' && data.duration > 0 ? data.duration : undefined,
    };
}

export const clipStamp = (seconds: number) => {
    const s = Math.max(0, Math.floor(seconds));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** A few recent clips with a poster, to start a conversation from. */
export async function loadRecentClips(limit = 6): Promise<OrvelisClip[]> {
    if (!supabase) return [];
    const { data, error } = await supabase.from('videos').select('*').order('created_at', { ascending: false }).limit(limit * 3);
    if (error || !data) return [];
    return data
        .map((v: any) => ({
            id: String(v.id),
            title: v.title || 'Untitled clip',
            videoUrl: encodeVideoUrl([v.url?.trim(), v.s3_url?.trim()].find((url: string | undefined) => url && isDatariotVideoUrl(url))) || null,
            thumbnailUrl: v.thumbnail_url || v.thumbnail || undefined,
            duration: typeof v.duration === 'number' && v.duration > 0 ? v.duration : undefined,
        }))
        .filter((c: OrvelisClip) => c.thumbnailUrl && c.videoUrl)
        .slice(0, limit);
}
