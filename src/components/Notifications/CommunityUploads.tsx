/** @jsxImportSource react */
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { usePalette } from '../../design-system/palette';
import { VideoThumbnail } from '../VideoFeed/VideoThumbnail';
import type { CommunityUpload } from '../../lib/supabase/communityActivity';
import { notificationTime } from '../../lib/supabase/notifications';

const STYLE_ID = 'datariot-community-uploads-css';
const COMMUNITY_CSS = `
[data-testid="community-clip-thumb"] {
    transition: transform 220ms cubic-bezier(0.23, 1, 0.32, 1);
}
[data-testid="community-clip-card"],
[data-testid="community-discover-link"] {
    transition: opacity 150ms ease, transform 140ms cubic-bezier(0.23, 1, 0.32, 1);
}
[data-testid="community-clip-card"]:active {
    transform: scale(0.985);
}
@media (hover: hover) and (pointer: fine) {
    [role="button"][data-testid="community-clip-card"]:hover,
    [role="button"][data-testid="community-discover-link"]:hover {
        filter: none;
    }
    [data-testid="community-clip-card"]:hover [data-testid="community-clip-thumb"] {
        transform: scale(1.03);
    }
}
@media (prefers-reduced-motion: reduce) {
    [data-testid="community-clip-thumb"],
    [data-testid="community-clip-card"],
    [data-testid="community-discover-link"] {
        transition: opacity 140ms ease !important;
        transform: none !important;
    }
}
`;

function formatUploadMetric(item: CommunityUpload): string {
    if (item.views > 0) {
        return `${Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(item.views)} views`;
    }
    if (item.likes > 0) {
        return `${item.likes} ${item.likes === 1 ? 'like' : 'likes'}`;
    }
    return '';
}

function UploadCard({ item, columns }: { item: CommunityUpload; columns: number }) {
    const p = usePalette();
    const router = useRouter();
    const [avatarFailed, setAvatarFailed] = useState(false);
    const openClip = () => router.push({ pathname: '/video-player', params: { videoId: item.id, initialVideoId: item.id } });
    const openAuthor = () => router.push({ pathname: '/user/[id]', params: { id: item.authorId } });
    const metric = formatUploadMetric(item);
    const timeLabel = notificationTime(item.createdAt);

    return (
        <View style={[s.cell, { width: columns === 2 ? '50%' : '100%' }]}>
            <View style={s.card}>
                <Pressable
                    testID="community-clip-card"
                    accessibilityRole="button"
                    accessibilityLabel={`Watch ${item.title} by ${item.author}`}
                    onPress={openClip}
                    style={({ pressed }) => [s.coverPress, { opacity: pressed ? 0.85 : 1 }]}
                >
                    <View style={[s.coverFrame, { backgroundColor: p.isDark ? '#141B27' : '#E7EEF8', borderColor: p.border }]}>
                        <View testID="community-clip-thumb" style={StyleSheet.absoluteFill}>
                            <VideoThumbnail
                                thumbnailUrl={item.thumbnailUrl}
                                videoUrl={item.videoUrl}
                                title={item.title}
                                style={StyleSheet.absoluteFill}
                            />
                        </View>
                        <LinearGradient
                            pointerEvents="none"
                            colors={['rgba(7, 10, 16, 0)', 'rgba(7, 10, 16, 0.58)']}
                            locations={[0.45, 1]}
                            style={StyleSheet.absoluteFill}
                        />
                        <View style={s.coverOverlay}>
                            {metric ? (
                                <View style={s.metricBadge}>
                                    <Text style={s.metricBadgeText}>{metric}</Text>
                                </View>
                            ) : <View />}
                            <View style={s.playPill}>
                                <Ionicons aria-hidden name="play" size={13} color="#FFFFFF" style={{ marginLeft: 1 }} />
                            </View>
                        </View>
                    </View>
                    <Text numberOfLines={2} style={[s.clipTitle, { color: p.text }]}>{item.title}</Text>
                </Pressable>

                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`View ${item.author}'s profile`}
                    onPress={openAuthor}
                    style={({ pressed }) => [s.authorRow, { opacity: pressed ? 0.7 : 1 }]}
                >
                    <View style={[s.avatar, { backgroundColor: p.isDark ? '#212D40' : '#E4EEFC' }]}>
                        {!!item.avatarUrl && !avatarFailed ? (
                            <Image source={{ uri: item.avatarUrl }} style={s.avatarImage} onError={() => setAvatarFailed(true)} />
                        ) : (
                            <Text style={[s.initial, { color: p.isDark ? '#BDD1F1' : '#3D5F8A' }]}>
                                {item.author.charAt(0).toUpperCase()}
                            </Text>
                        )}
                    </View>
                    <Text numberOfLines={1} style={[s.authorName, { color: p.sub }]}>
                        {item.author}
                    </Text>
                    {!!timeLabel && (
                        <Text style={[s.timeText, { color: p.faint }]}>· {timeLabel}</Text>
                    )}
                </Pressable>
            </View>
        </View>
    );
}

export function CommunityUploads({
    items,
    loading,
    error,
    onRetry,
}: {
    items: CommunityUpload[];
    loading: boolean;
    error: boolean;
    onRetry: () => void;
}) {
    const p = usePalette();
    const router = useRouter();
    const { width } = useWindowDimensions();
    const columns = width >= 620 ? 2 : 1;
    const accent = p.isDark ? '#BDD1F1' : '#3D5F8A';

    useEffect(() => {
        if (Platform.OS !== 'web' || typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
        const el = document.createElement('style');
        el.id = STYLE_ID;
        el.textContent = COMMUNITY_CSS;
        document.head.appendChild(el);
    }, []);

    return (
        <View style={s.section}>
            <View style={s.sectionHeader}>
                <View style={s.sectionHeaderCopy}>
                    <Text accessibilityRole="header" aria-level={2} style={[s.sectionTitle, { color: p.text }]}>
                        From the community
                    </Text>
                    <Text style={[s.sectionHint, { color: p.sub }]}>
                        Fresh clips ranked by engagement and recency.
                    </Text>
                </View>
                <Pressable
                    testID="community-discover-link"
                    accessibilityRole="button"
                    accessibilityLabel="Discover more community clips"
                    onPress={() => router.push('/discover')}
                    style={({ pressed }) => [
                        s.discoverPill,
                        {
                            backgroundColor: p.isDark ? '#1A2536' : '#ECF2FC',
                            borderColor: p.border,
                            opacity: pressed ? 0.72 : 1,
                        },
                    ]}
                >
                    <Text style={[s.discoverLabel, { color: accent }]}>Discover</Text>
                    <Feather aria-hidden name="arrow-up-right" size={13} color={accent} />
                </Pressable>
            </View>

            {items.length > 0 ? (
                <View style={s.grid}>
                    {items.map(item => (
                        <UploadCard key={`${item.id}:${item.thumbnailUrl}:${item.avatarUrl}`} item={item} columns={columns} />
                    ))}
                </View>
            ) : (
                <View style={[s.stateCard, { backgroundColor: p.card, borderColor: p.border }]}>
                    {loading ? (
                        <View style={s.stateInner}>
                            <ActivityIndicator color={accent} />
                            <Text style={[s.stateText, { color: p.sub }]}>Finding fresh community clips…</Text>
                        </View>
                    ) : (
                        <View style={s.stateInner}>
                            <Feather aria-hidden name={error ? 'wifi-off' : 'film'} size={22} color={accent} />
                            <Text style={[s.stateText, { color: p.sub }]}>
                                {error ? 'Community clips couldn’t load.' : 'The next good idea is one clip away.'}
                            </Text>
                            <Pressable
                                accessibilityRole="button"
                                onPress={error ? onRetry : () => router.push('/discover')}
                                style={[s.stateAction, { backgroundColor: p.isDark ? '#1E2C40' : '#E6EFFC' }]}
                            >
                                <Text style={[s.stateActionText, { color: accent }]}>
                                    {error ? 'Try again' : 'Explore Discover'}
                                </Text>
                            </Pressable>
                        </View>
                    )}
                </View>
            )}

            {items.length > 0 && error && (
                <Pressable accessibilityRole="button" onPress={onRetry} style={s.retryRow}>
                    <Text style={[s.retryText, { color: p.sub }]}>Couldn’t refresh community clips. Tap to retry.</Text>
                </Pressable>
            )}
        </View>
    );
}

const s = StyleSheet.create({
    section: { gap: 14 },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
    sectionHeaderCopy: { flex: 1, minWidth: 0, gap: 2 },
    sectionTitle: { fontFamily: 'Outfit_600SemiBold', fontSize: 19, letterSpacing: -0.35 },
    sectionHint: { fontFamily: 'Inter_400Regular', fontSize: 12.5, lineHeight: 17 },
    discoverPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        borderWidth: 1,
        borderRadius: 999,
        paddingHorizontal: 11,
        paddingVertical: 6,
        minHeight: 30,
    },
    discoverLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },

    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginHorizontal: -7,
    },
    cell: {
        paddingHorizontal: 7,
        marginBottom: 16,
    },
    card: {
        gap: 7,
    },
    coverPress: {
        gap: 8,
    },
    coverFrame: {
        aspectRatio: 16 / 9,
        borderRadius: 14,
        borderWidth: 1,
        overflow: 'hidden',
        justifyContent: 'flex-end',
    },
    coverOverlay: {
        position: 'relative',
        zIndex: 2,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 10,
        paddingBottom: 9,
    },
    metricBadge: {
        backgroundColor: 'rgba(10, 14, 22, 0.72)',
        borderRadius: 6,
        paddingHorizontal: 7,
        paddingVertical: 3,
    },
    metricBadgeText: {
        fontFamily: 'SpaceGrotesk_500Medium',
        fontSize: 11,
        color: '#F1F5F9',
        fontVariant: ['tabular-nums'],
    },
    playPill: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: 'rgba(10, 14, 22, 0.72)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.35)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    clipTitle: {
        fontFamily: 'Outfit_600SemiBold',
        fontSize: 15,
        lineHeight: 20,
        letterSpacing: -0.2,
    },
    authorRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        minHeight: 24,
    },
    avatar: {
        width: 22,
        height: 22,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    avatarImage: {
        width: 22,
        height: 22,
    },
    initial: {
        fontFamily: 'Outfit_600SemiBold',
        fontSize: 11,
    },
    authorName: {
        fontFamily: 'Inter_500Medium',
        fontSize: 12,
        flexShrink: 1,
    },
    timeText: {
        fontFamily: 'SpaceGrotesk_400Regular',
        fontSize: 11,
        fontVariant: ['tabular-nums'],
    },

    stateCard: {
        borderWidth: 1,
        borderRadius: 16,
        padding: 24,
    },
    stateInner: {
        alignItems: 'center',
        gap: 10,
    },
    stateText: {
        fontFamily: 'Inter_400Regular',
        fontSize: 13,
        textAlign: 'center',
    },
    stateAction: {
        borderRadius: 9,
        paddingHorizontal: 14,
        paddingVertical: 8,
        marginTop: 2,
    },
    stateActionText: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 12.5,
    },
    retryRow: {
        paddingVertical: 6,
    },
    retryText: {
        fontFamily: 'Inter_400Regular',
        fontSize: 12,
    },
});
