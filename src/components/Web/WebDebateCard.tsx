import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { usePalette } from '@design-system/palette';
import type { Post } from '@lib/supabase/hooks/usePosts';

export function WebDebateCard({ item }: { item: Post }) {
    const p = usePalette();
    const { width } = useWindowDimensions();
    const isMobile = width < 600;
    const [hovered, setHovered] = useState(false);
    const accent = p.isDark ? '#BFD9FF' : '#355D89';
    const highlight = p.isDark ? '#1A2A3E' : '#EAF2FC';
    const panel = p.isDark ? '#151D2B' : '#F1F5FB';
    const emphasis = p.isDark ? '#3B5371' : '#B7CAE0';
    const title = item.content.trim() || (item.videoUrl ? 'Video debate' : 'Debate');
    const date = new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const { forScore = 0, againstScore = 0, forPercentage = 0 } = item.logicStats ?? {};
    const hasVotes = forScore + againstScore > 0;

    return (
        <Link href={{ pathname: '/debate/[id]', params: { id: item.id } }} asChild>
            <Pressable accessibilityRole="link" onHoverIn={() => setHovered(true)} onHoverOut={() => setHovered(false)}
                style={StyleSheet.flatten([styles.card, isMobile && styles.cardMobile, {
                    backgroundColor: p.card,
                    borderColor: hovered ? emphasis : p.border,
                }])}>
                <View style={styles.content}>
                    <View style={styles.titleRow}>
                        {item.imageUrl && (
                            <Image accessible={false} source={{ uri: item.imageUrl }}
                                style={[styles.thumbnail, isMobile && styles.thumbnailMobile, { backgroundColor: panel }]} resizeMode="cover" />
                        )}
                        <View style={styles.copy}>
                            <Text numberOfLines={3} style={[styles.title, isMobile && styles.titleMobile, { color: p.text }]}>{title}</Text>
                            <View style={styles.author}>
                                {item.authorAvatar && <Image accessible={false} source={{ uri: item.authorAvatar }} style={styles.avatar} />}
                                <Text numberOfLines={1} style={[styles.authorName, { color: p.sub }]}>{item.authorName}</Text>
                                <Text style={[styles.meta, { color: p.sub }]}>· {date}</Text>
                            </View>
                        </View>
                    </View>

                    <View style={[styles.metadata, isMobile && styles.metadataMobile]}>
                        <View style={styles.detail}>
                            <Feather aria-hidden name="message-circle" size={isMobile ? 12 : 14} color={accent} />
                            <Text style={[styles.meta, isMobile && styles.metaMobile, { color: p.sub }]}>
                                {item.comments} {item.comments === 1 ? 'argument' : 'arguments'}
                            </Text>
                        </View>
                        <View style={styles.detail}>
                            <Feather aria-hidden name="thumbs-up" size={isMobile ? 12 : 14} color={accent} />
                            <Text style={[styles.meta, isMobile && styles.metaMobile, { color: p.sub }]}>{item.likes} rep</Text>
                        </View>
                        {item.videoUrl && (
                            <View style={styles.detail}>
                                <Feather aria-hidden name="video" size={isMobile ? 12 : 14} color={accent} />
                                <Text style={[styles.meta, isMobile && styles.metaMobile, { color: p.sub }]}>Video</Text>
                            </View>
                        )}
                        {item.isAiAssisted && (
                            <View style={styles.detail}>
                                <Feather aria-hidden name="zap" size={isMobile ? 12 : 14} color={accent} />
                                <Text style={[styles.meta, isMobile && styles.metaMobile, { color: p.sub }]}>AI</Text>
                            </View>
                        )}
                    </View>
                </View>

                <View style={[styles.tally, isMobile && styles.tallyMobile, { backgroundColor: panel }]}>
                    {hasVotes ? (
                        <>
                            <View style={styles.scores}>
                                <View>
                                    <Text style={[styles.score, isMobile && styles.scoreMobile, { color: accent }]}>{forScore}</Text>
                                    <Text style={[styles.meta, isMobile && styles.metaMobile, { color: p.sub }]}>For</Text>
                                </View>
                                <View style={styles.against}>
                                    <Text style={[styles.score, isMobile && styles.scoreMobile, { color: p.text }]}>{againstScore}</Text>
                                    <Text style={[styles.meta, isMobile && styles.metaMobile, { color: p.sub }]}>Against</Text>
                                </View>
                            </View>
                            <View style={[styles.track, { backgroundColor: p.isDark ? '#526780' : '#2F4158' }]}>
                                <View style={{ width: `${forPercentage}%`, height: '100%', backgroundColor: p.isDark ? '#A9CBF2' : '#81ADD9' }} />
                            </View>
                        </>
                    ) : (
                        <View style={styles.emptyVotes}>
                            <Feather aria-hidden name="bar-chart-2" size={isMobile ? 13 : 16} color={accent} />
                            <Text style={[styles.meta, isMobile && styles.metaMobile, { color: p.sub }]}>No votes</Text>
                        </View>
                    )}
                </View>

                {!isMobile && (
                    <View style={[styles.arrow, { backgroundColor: hovered ? highlight : panel }]}>
                        <Feather aria-hidden name="arrow-up-right" size={19} color={accent} />
                    </View>
                )}
            </Pressable>
        </Link>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, marginHorizontal: 16,
        marginBottom: 8, borderWidth: 1, borderRadius: 17,
    },
    cardMobile: {
        padding: 12, gap: 10, marginHorizontal: 12, borderRadius: 14,
    },
    content: { flex: 1, minWidth: 0, gap: 13 },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    thumbnail: { width: 58, height: 58, borderRadius: 10 },
    thumbnailMobile: { width: 44, height: 44, borderRadius: 8 },
    copy: { flex: 1, minWidth: 0, gap: 5 },
    title: { fontFamily: 'Outfit_600SemiBold', fontSize: 24, lineHeight: 28, letterSpacing: -0.5 },
    titleMobile: { fontSize: 16, lineHeight: 20, letterSpacing: -0.25 },
    author: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    avatar: { width: 19, height: 19, borderRadius: 10 },
    authorName: { flexShrink: 1, fontFamily: 'Inter_500Medium', fontSize: 12, lineHeight: 17 },
    metadata: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 6 },
    metadataMobile: { columnGap: 8, rowGap: 3 },
    detail: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    meta: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 17 },
    metaMobile: { fontSize: 11, lineHeight: 15 },
    tally: { width: 138, minHeight: 72, justifyContent: 'center', borderRadius: 12, padding: 10, gap: 6 },
    tallyMobile: { width: 92, minHeight: 56, padding: 6, gap: 4, borderRadius: 10 },
    scores: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
    against: { alignItems: 'flex-end' },
    score: { fontFamily: 'Outfit_600SemiBold', fontSize: 22, lineHeight: 24, fontVariant: ['tabular-nums'] },
    scoreMobile: { fontSize: 16, lineHeight: 18 },
    track: { height: 4, borderRadius: 2, overflow: 'hidden' },
    emptyVotes: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
    arrow: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
});
