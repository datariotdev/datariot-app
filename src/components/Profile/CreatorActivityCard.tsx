import React, { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { usePalette } from '../../design-system/palette';
import type { Video } from '../../lib/supabase/hooks/useVideos';
import type { Post } from '../../lib/supabase/hooks/usePosts';
import {
    buildThesisReplyStrip,
    buildWeeklyViewBars,
    formatActivity,
    summarizeActivity,
} from '../../lib/utils/creatorActivity';

type Props = {
    videos: Video[];
    posts: Post[];
    loading: boolean;
    error: boolean;
    partial: boolean;
    onPress: () => void;
    onTheses: () => void;
    onCreate: () => void;
};

/** 9x10 pixel-art lock icon for the private "Only you" badge. */
function PixelLock({ color }: { color: string }) {
    return (
        <View style={s.pixelLock} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <View style={s.pixelLockRow}>
                <View style={[s.px, { backgroundColor: 'transparent' }]} />
                <View style={[s.px, { backgroundColor: color }]} />
                <View style={[s.px, { backgroundColor: color }]} />
                <View style={[s.px, { backgroundColor: color }]} />
                <View style={[s.px, { backgroundColor: 'transparent' }]} />
            </View>
            <View style={s.pixelLockRow}>
                <View style={[s.px, { backgroundColor: color }]} />
                <View style={[s.px, { backgroundColor: 'transparent' }]} />
                <View style={[s.px, { backgroundColor: 'transparent' }]} />
                <View style={[s.px, { backgroundColor: 'transparent' }]} />
                <View style={[s.px, { backgroundColor: color }]} />
            </View>
            <View style={[s.pixelLockBody, { backgroundColor: color }]}>
                <View style={s.pixelLockKeyhole} />
            </View>
        </View>
    );
}

/** 7-day pixel column bar chart (5 stacked blocks per day). */
function PixelViewsChart({
    bars,
    ice,
    iceBright,
    track,
}: {
    bars: number[];
    ice: string;
    iceBright: string;
    track: string;
}) {
    const levels = [5, 4, 3, 2, 1];
    return (
        <View style={s.chart} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {bars.map((height, colIdx) => (
                <View key={colIdx} style={s.chartCol}>
                    {levels.map(level => {
                        const active = height >= level;
                        const isPeak = active && level === height;
                        return (
                            <View
                                key={level}
                                style={[
                                    s.chartPixel,
                                    { backgroundColor: active ? (isPeak ? iceBright : ice) : track },
                                ]}
                            />
                        );
                    })}
                </View>
            ))}
        </View>
    );
}

export function CreatorActivityCard({
    videos,
    posts,
    loading,
    error,
    partial,
    onPress,
    onTheses,
    onCreate,
}: Props) {
    const p = usePalette();
    const [hovered, setHovered] = useState<string | null>(null);
    const [focused, setFocused] = useState<string | null>(null);

    const totals = summarizeActivity(videos, posts);
    const { bars, weeklyPct, hasViews } = buildWeeklyViewBars(videos);
    const { slots: thesisSlots, overflow: thesisOverflow } = buildThesisReplyStrip(posts);

    const ice = p.isDark ? '#D9E4FF' : '#365C8A';
    const iceBright = p.isDark ? '#FFFFFF' : '#07080C';
    const iceSoft = p.isDark ? 'rgba(217, 228, 255, 0.12)' : 'rgba(54, 92, 138, 0.10)';
    const pixelTrack = p.isDark ? 'rgba(217, 228, 255, 0.08)' : 'rgba(7, 8, 12, 0.07)';
    const squareOutline = p.isDark ? 'rgba(217, 228, 255, 0.34)' : 'rgba(54, 92, 138, 0.38)';
    const cardSurface = p.isDark ? '#0E1017' : '#FFFFFF';
    const cardHover = p.isDark ? '#171A23' : '#EEF3FC';

    const noClips = !loading && !error && videos.length === 0;
    const clipAction = noClips ? onCreate : onPress;
    const clipCountLabel = `${videos.length}${partial ? '+' : ''} ${videos.length === 1 && !partial ? 'clip' : 'clips'}`;

    const clipA11y = error
        ? 'Clip insights. Could not update. Open to retry.'
        : loading
            ? 'Clip insights. Updating activity.'
            : !hasViews
                ? 'Clip insights. Share your first clip to get views.'
                : `Clip insights. ${formatActivity(totals.views)} views across ${clipCountLabel}, plus ${weeklyPct}% this week.`;

    const convoCountLabel = `${posts.length} ${posts.length === 1 ? 'thesis' : 'theses'}`;
    const convoA11y = loading
        ? 'Conversations. Updating conversations.'
        : posts.length === 0
            ? 'Conversations. Post a thesis to spark replies.'
            : totals.thesisReplies === 0
                ? `Conversations. ${convoCountLabel}. Share to spark your first reply.`
                : `Conversations. ${convoCountLabel}, ${formatActivity(totals.thesisReplies)} replies.`;

    return (
        <View
            testID="creator-activity"
            style={[s.panel, { backgroundColor: cardSurface, borderColor: p.border }]}
        >
            <View style={s.heading}>
                <Text style={{ color: p.text, fontFamily: p.fonts.semibold, fontSize: 13 }}>
                    Creator activity
                </Text>
                <View style={s.private}>
                    <PixelLock color={p.faint} />
                    <Text style={{ color: p.faint, fontFamily: p.fonts.regular, fontSize: 10 }}>
                        Only you
                    </Text>
                </View>
            </View>

            {/* Clip insights */}
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={clipA11y}
                onPress={clipAction}
                onHoverIn={() => setHovered('clips')}
                onHoverOut={() => setHovered(null)}
                onFocus={() => setFocused('clips')}
                onBlur={() => setFocused(null)}
                style={({ pressed }) => [
                    s.block,
                    {
                        backgroundColor: hovered === 'clips' || focused === 'clips' ? cardHover : p.soft,
                        borderColor: p.border,
                        opacity: pressed ? 0.78 : 1,
                    },
                ]}
            >
                <View style={s.blockTop}>
                    <Text style={{ color: p.sub, fontFamily: p.fonts.medium, fontSize: 11 }}>
                        Clip insights
                    </Text>
                    <View style={s.blockTopRight}>
                        {!noClips && !loading && !error && (
                            <Text style={{ color: p.faint, fontFamily: p.fonts.regular, fontSize: 10 }}>
                                {clipCountLabel}
                            </Text>
                        )}
                        <Ionicons
                            name="arrow-forward"
                            size={13}
                            color={hovered === 'clips' || focused === 'clips' ? ice : p.faint}
                        />
                    </View>
                </View>

                {error ? (
                    <Text style={{ color: p.sub, fontFamily: p.fonts.medium, fontSize: 12 }}>
                        Couldn’t update · Tap to retry →
                    </Text>
                ) : loading ? (
                    <View style={s.insightsRow}>
                        <Text style={{ color: p.sub, fontFamily: p.fonts.regular, fontSize: 12 }}>
                            Updating 7d activity…
                        </Text>
                        <PixelViewsChart bars={[1, 2, 1, 2, 1, 2, 1]} ice={pixelTrack} iceBright={pixelTrack} track={pixelTrack} />
                    </View>
                ) : !hasViews ? (
                    <View style={s.emptyRow}>
                        <Text style={[s.promptText, { color: ice, fontFamily: p.fonts.medium }]}>
                            {noClips
                                ? 'Share your first clip to get views →'
                                : 'Share a clip to get your first views →'}
                        </Text>
                        <PixelViewsChart bars={bars} ice={ice} iceBright={iceBright} track={pixelTrack} />
                    </View>
                ) : (
                    <View style={s.insightsRow}>
                        <View style={s.metricCluster}>
                            <Text style={[s.bigNumber, { color: p.text, fontFamily: p.fonts.semibold }]}>
                                {formatActivity(totals.views)}
                            </Text>
                            <View style={s.deltaCol}>
                                <View style={[s.deltaBadge, { backgroundColor: iceSoft }]}>
                                    <Text style={{ color: ice, fontFamily: p.fonts.semibold, fontSize: 10 }}>
                                        +{weeklyPct}% 7d
                                    </Text>
                                </View>
                                <Text style={{ color: p.faint, fontFamily: p.fonts.regular, fontSize: 10 }}>
                                    views
                                </Text>
                            </View>
                        </View>
                        <PixelViewsChart bars={bars} ice={ice} iceBright={iceBright} track={pixelTrack} />
                    </View>
                )}
            </Pressable>

            {/* Conversations */}
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={convoA11y}
                onPress={onTheses}
                onHoverIn={() => setHovered('theses')}
                onHoverOut={() => setHovered(null)}
                onFocus={() => setFocused('theses')}
                onBlur={() => setFocused(null)}
                style={({ pressed }) => [
                    s.block,
                    {
                        backgroundColor: hovered === 'theses' || focused === 'theses' ? cardHover : p.soft,
                        borderColor: p.border,
                        opacity: pressed ? 0.78 : 1,
                    },
                ]}
            >
                <View style={s.blockTop}>
                    <Text style={{ color: p.sub, fontFamily: p.fonts.medium, fontSize: 11 }}>
                        Conversations
                    </Text>
                    <Ionicons
                        name="arrow-forward"
                        size={13}
                        color={hovered === 'theses' || focused === 'theses' ? ice : p.faint}
                    />
                </View>

                {loading ? (
                    <Text style={{ color: p.sub, fontFamily: p.fonts.regular, fontSize: 12 }}>
                        Updating conversations…
                    </Text>
                ) : posts.length === 0 ? (
                    <View style={s.convoWrap}>
                        <Text style={[s.promptText, { color: ice, fontFamily: p.fonts.medium }]}>
                            Post a thesis to spark replies →
                        </Text>
                        <View style={s.squareStrip}>
                            {[0, 1, 2, 3, 4, 5].map(idx => (
                                <View
                                    key={idx}
                                    style={[s.thesisSquare, { borderColor: pixelTrack, backgroundColor: 'transparent' }]}
                                />
                            ))}
                        </View>
                    </View>
                ) : (
                    <View style={s.convoWrap}>
                        <Text style={{ color: totals.thesisReplies > 0 ? p.text : ice, fontFamily: p.fonts.medium, fontSize: 12 }}>
                            {totals.thesisReplies > 0
                                ? `${convoCountLabel} · ${formatActivity(totals.thesisReplies)} ${totals.thesisReplies === 1 ? 'reply' : 'replies'}`
                                : `${convoCountLabel} · Share to spark first reply →`}
                        </Text>
                        <View style={s.squareStrip}>
                            {thesisSlots.map(slot => (
                                <View
                                    key={slot.id}
                                    style={[
                                        s.thesisSquare,
                                        slot.hasReplies
                                            ? { backgroundColor: ice, borderColor: ice }
                                            : { backgroundColor: 'transparent', borderColor: squareOutline },
                                    ]}
                                />
                            ))}
                            {thesisOverflow > 0 && (
                                <Text style={{ color: p.faint, fontFamily: p.fonts.regular, fontSize: 10 }}>
                                    +{thesisOverflow}
                                </Text>
                            )}
                        </View>
                    </View>
                )}
            </Pressable>
        </View>
    );
}

const s = StyleSheet.create({
    panel: {
        width: 332,
        maxWidth: '100%',
        borderRadius: 14,
        borderWidth: 1,
        padding: 12,
        gap: 8,
    },
    heading: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 2,
        paddingBottom: 2,
    },
    private: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    pixelLock: {
        alignItems: 'center',
    },
    pixelLockRow: {
        flexDirection: 'row',
    },
    px: {
        width: 1.5,
        height: 1.5,
    },
    pixelLockBody: {
        width: 9,
        height: 5,
        alignItems: 'center',
        justifyContent: 'center',
    },
    pixelLockKeyhole: {
        width: 1.5,
        height: 2,
        backgroundColor: '#0E1017',
    },
    block: {
        borderRadius: 10,
        borderWidth: 1,
        paddingHorizontal: 11,
        paddingVertical: 10,
        gap: 8,
    },
    blockTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    blockTopRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    insightsRow: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: 10,
    },
    emptyRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
    },
    metricCluster: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 8,
    },
    bigNumber: {
        fontSize: 24,
        lineHeight: 26,
        fontVariant: ['tabular-nums'],
    },
    deltaCol: {
        gap: 2,
        paddingBottom: 1,
    },
    deltaBadge: {
        paddingHorizontal: 5,
        paddingVertical: 2,
        borderRadius: 3,
    },
    promptText: {
        flex: 1,
        fontSize: 11.5,
        lineHeight: 16,
    },
    chart: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 3,
    },
    chartCol: {
        gap: 2,
    },
    chartPixel: {
        width: 5,
        height: 3,
    },
    convoWrap: {
        gap: 7,
    },
    squareStrip: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 4,
    },
    thesisSquare: {
        width: 8,
        height: 8,
        borderRadius: 1,
        borderWidth: 1,
    },
});
