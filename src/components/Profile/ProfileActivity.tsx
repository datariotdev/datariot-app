import React, { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePalette } from '../../design-system/palette';
import type { Video } from '../../lib/supabase/hooks/useVideos';
import type { Post } from '../../lib/supabase/hooks/usePosts';
import { activityCount, formatActivity, rankActivity, summarizeActivity, type ActivitySort } from '../../lib/utils/creatorActivity';
import { ProfilePreview } from './ProfilePreview';

type Props = {
    visible: boolean; onClose: () => void; videos: Video[]; posts: Post[]; loading: boolean; hasMore: boolean;
    error?: string | null; onRetry: () => void; onLoadMore: () => void; onVideo: (id: string) => void;
    onTheses: () => void; onCreate: () => void;
};
const sorts = [{ key: 'views', label: 'Views' }, { key: 'comments', label: 'Replies' }, { key: 'saved', label: 'Saves' }] as const;

export function ProfileActivity({ visible, onClose, videos, posts, loading, hasMore, error, onRetry, onLoadMore, onVideo, onTheses, onCreate }: Props) {
    const p = usePalette();
    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const compact = width < 620;
    const [sort, setSort] = useState<ActivitySort>('views');
    const totals = summarizeActivity(videos, posts);
    const ranked = rankActivity(videos, sort);
    const sortLabel = sorts.find(item => item.key === sort)!.label;
    const highest = ranked.length ? activityCount(ranked[0][sort]) : 0;
    const unavailable = loading || !!error;
    const ink = p.isDark ? '#D9E4FF' : '#3E5E92';
    const number = (value: number) => unavailable ? '—' : value.toLocaleString('en');
    const hoverStyle = ({ hovered, pressed }: any) => ({ opacity: pressed ? 0.65 : 1, backgroundColor: hovered ? p.soft : 'transparent' });

    return <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
        <View style={[s.backdrop, { paddingTop: Math.max(insets.top, 16), paddingBottom: Math.max(insets.bottom, 16) }]}>
            <Pressable accessibilityRole="button" accessibilityLabel="Close creator activity" onPress={onClose} style={StyleSheet.absoluteFill} />
            <View accessibilityViewIsModal style={[s.panel, { backgroundColor: p.card }]}>
                <View style={[s.header, { paddingHorizontal: compact ? 20 : 28 }]}>
                    <View style={{ flex: 1, gap: 6 }}>
                        <View style={s.titleRow}><Ionicons name="pulse-outline" size={22} color={ink} />
                            <Text accessibilityRole="header" style={{ color: p.text, fontFamily: p.fonts.semibold, fontSize: compact ? 22 : 26, letterSpacing: -0.7 }}>Creator activity</Text></View>
                        <Text style={{ color: p.sub, fontFamily: p.fonts.regular, fontSize: 12 }}>See what people watch, save and talk about.</Text>
                    </View>
                    <Pressable accessibilityRole="button" accessibilityLabel="Close activity" onPress={onClose} style={({ hovered, pressed }: any) => [s.close, { backgroundColor: hovered ? p.soft : p.cardHigh, opacity: pressed ? 0.7 : 1 }]}>
                        <Ionicons name="close" size={20} color={p.text} />
                    </Pressable>
                </View>
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: compact ? 20 : 28, paddingTop: 22 }}>
                    <View style={[s.overview, { backgroundColor: p.isDark ? '#192334' : '#EEF3FC', padding: compact ? 20 : 24 }]}>
                        <View style={s.overviewHeading}>
                            <Text style={{ color: ink, fontFamily: p.fonts.medium, fontSize: 12 }}>YOUR CONTENT AT A GLANCE</Text>
                            <View style={s.titleRow}><Ionicons name="lock-closed-outline" size={12} color={p.sub} /><Text style={{ color: p.sub, fontFamily: p.fonts.regular, fontSize: 11 }}>Only you</Text></View>
                        </View>
                        <Text style={{ color: p.text, fontFamily: p.fonts.semibold, fontSize: compact ? 42 : 54, letterSpacing: -2, marginTop: 16 }}>{number(totals.views)}</Text>
                        <Text style={{ color: p.sub, fontFamily: p.fonts.regular, fontSize: 13 }}>Video views</Text>
                        <View style={[s.metricRow, { borderColor: p.border }]}>
                            {([
                                ['Likes', totals.likes, 'heart-outline'], ['Replies', totals.replies, 'chatbubble-outline'], ['Video saves', totals.saves, 'bookmark-outline'],
                            ] as const).map(([label, value, icon]) => <View key={label} style={s.metric}>
                                <Ionicons name={icon} size={17} color={ink} />
                                <Text style={{ color: p.text, fontFamily: p.fonts.semibold, fontSize: compact ? 22 : 27, letterSpacing: -0.5 }}>{number(value)}</Text>
                                <Text style={{ color: p.sub, fontFamily: p.fonts.regular, fontSize: 11 }}>{label}</Text>
                            </View>)}
                        </View>
                    </View>
                    <View style={s.scope}>
                        <Ionicons name="information-circle-outline" size={14} color={p.faint} />
                        <Text style={{ flex: 1, color: p.sub, fontFamily: p.fonts.regular, fontSize: 11, lineHeight: 17 }}>
                            {error ? 'Clip activity could not be updated. Retry to see current totals.' : loading ? 'Updating your activity…' : `Lifetime counts for ${videos.length} loaded ${videos.length === 1 ? 'clip' : 'clips'} and ${posts.length} published ${posts.length === 1 ? 'thesis' : 'theses'}.`}
                            {!error && hasMore ? ' More clips are available below.' : ''}
                        </Text>
                        {loading && <ActivityIndicator size="small" color={ink} />}
                    </View>
                    {!!error && <Pressable accessibilityRole="button" disabled={loading} onPress={onRetry} style={[s.loadMore, { backgroundColor: p.cardHigh }]}>
                        <Ionicons name="refresh-outline" size={16} color={ink} /><Text style={{ color: ink, fontFamily: p.fonts.medium }}>Retry activity</Text>
                    </Pressable>}
                    <View style={s.sectionHead}>
                        <View style={{ gap: 4 }}><Text accessibilityRole="header" style={{ color: p.text, fontFamily: p.fonts.semibold, fontSize: 18 }}>Your clips</Text>
                            <Text style={{ color: p.sub, fontFamily: p.fonts.regular, fontSize: 12 }}>{ranked.length ? `Top ${ranked.length} by ${sortLabel.toLowerCase()}` : 'Your clip performance'}</Text></View>
                        <View accessibilityRole="tablist" style={[s.sorts, { backgroundColor: p.cardHigh }]}>
                            {sorts.map(item => <Pressable key={item.key} accessibilityRole="tab" accessibilityState={{ selected: sort === item.key }} onPress={() => setSort(item.key)}
                                style={({ hovered, pressed }: any) => [s.sort, { backgroundColor: sort === item.key ? p.card : hovered ? p.soft : 'transparent', opacity: pressed ? 0.7 : 1 }]}>
                                <Text style={{ color: sort === item.key ? p.text : p.sub, fontFamily: sort === item.key ? p.fonts.semibold : p.fonts.regular, fontSize: 12 }}>{item.label}</Text>
                            </Pressable>)}
                        </View>
                    </View>
                    {ranked.map((video, index) => <Pressable key={video.id} accessibilityRole="button" accessibilityLabel={`Play ${video.title}, ${activityCount(video[sort]).toLocaleString('en')} ${sortLabel.toLowerCase()}`} onPress={() => onVideo(video.id)}
                        style={state => [s.clip, { borderBottomColor: p.border }, hoverStyle(state)]}>
                        {!compact && <Text style={{ color: p.faint, fontFamily: p.fonts.medium, fontSize: 12, width: 18 }}>{String(index + 1).padStart(2, '0')}</Text>}
                        <View style={s.preview}><ProfilePreview thumbnail={video.thumbnailUrl} videoUrl={video.videoUrl} title={video.title} /></View>
                        <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
                            <Text numberOfLines={1} style={{ color: p.text, fontFamily: p.fonts.medium, fontSize: 14 }}>{video.title}</Text>
                            <Text numberOfLines={1} style={{ color: p.sub, fontFamily: p.fonts.regular, fontSize: 11 }}>{formatActivity(video.views)} views · {formatActivity(video.comments)} replies · {formatActivity(video.saved)} saves</Text>
                            <View style={[s.track, { backgroundColor: p.soft }]}>
                                <View style={{ height: '100%', width: `${highest ? activityCount(video[sort]) / highest * 100 : 0}%`, backgroundColor: p.isDark ? '#AEC5EF' : '#95B2E4', borderRadius: 2 }} />
                            </View>
                        </View>
                        <View style={s.rowValue}><Text style={{ color: p.text, fontFamily: p.fonts.semibold, fontSize: 17 }}>{unavailable ? '—' : formatActivity(video[sort])}</Text>
                            <Text style={{ color: p.sub, fontFamily: p.fonts.regular, fontSize: 10 }}>{sortLabel.toLowerCase()}</Text></View>
                        <Ionicons name="chevron-forward" size={15} color={p.faint} />
                    </Pressable>)}
                    {!ranked.length && !loading && !error && <View style={[s.empty, { backgroundColor: p.cardHigh }]}>
                        <View style={[s.emptyIcon, { backgroundColor: p.card }]}><Ionicons name="play-outline" size={24} color={ink} /></View>
                        <Text style={{ color: p.text, fontFamily: p.fonts.semibold, fontSize: 18 }}>Make your first move.</Text>
                        <Text style={{ color: p.sub, fontFamily: p.fonts.regular, lineHeight: 20, fontSize: 13, textAlign: 'center' }}>Publish a clip. Its views, replies and saves will appear here.</Text>
                        <Pressable accessibilityRole="button" onPress={onCreate} style={[s.primary, { backgroundColor: p.accent }]}>
                            <Ionicons name="add" size={17} color={p.onAccent} /><Text style={{ color: p.onAccent, fontFamily: p.fonts.medium, fontSize: 13 }}>Create a clip</Text>
                        </Pressable>
                    </View>}
                    {hasMore && !error && <Pressable accessibilityRole="button" accessibilityState={{ disabled: loading }} disabled={loading} onPress={onLoadMore} style={[s.loadMore, { backgroundColor: p.cardHigh }]}>
                        <Ionicons name="add-outline" size={16} color={ink} /><Text style={{ color: ink, fontFamily: p.fonts.medium, fontSize: 12 }}>{loading ? 'Loading…' : 'Include more clips in your activity'}</Text>
                    </Pressable>}
                    <Pressable accessibilityRole="button" onPress={onTheses} style={state => [s.conversations, { borderTopColor: p.border }, hoverStyle(state)]}>
                        <View style={[s.conversationIcon, { backgroundColor: p.cardHigh }]}><Ionicons name="chatbubbles-outline" size={22} color={ink} /></View>
                        <View style={{ flex: 1, gap: 5 }}>
                            <Text style={{ color: p.text, fontFamily: p.fonts.semibold, fontSize: 15 }}>Beyond the clip</Text>
                            <Text style={{ color: p.sub, fontFamily: p.fonts.regular, fontSize: 12 }}>{loading ? 'Updating theses…' : `${posts.length} ${posts.length === 1 ? 'thesis' : 'theses'} · ${totals.thesisReplies.toLocaleString('en')} replies`}</Text>
                        </View>
                        {!compact && <Text style={{ color: ink, fontFamily: p.fonts.medium, fontSize: 12 }}>View theses</Text>}
                        <Ionicons name="arrow-forward" size={17} color={ink} />
                    </Pressable>
                </ScrollView>
            </View>
        </View>
    </Modal>;
}
const s = StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: 'rgba(17,27,45,0.28)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 12 },
    panel: { width: '100%', maxWidth: 800, maxHeight: '100%', borderRadius: 24, overflow: 'hidden' },
    header: { flexDirection: 'row', alignItems: 'center', paddingTop: 26, gap: 12 },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
    close: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
    overview: { borderRadius: 20 },
    overviewHeading: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
    metricRow: { flexDirection: 'row', gap: 12, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 18, marginTop: 22 },
    metric: { flex: 1, minWidth: 0, gap: 6 },
    scope: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 12 },
    sectionHead: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, marginTop: 28, marginBottom: 10 },
    sorts: { flexDirection: 'row', padding: 4, borderRadius: 11, gap: 2 },
    sort: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 8 },
    clip: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderRadius: 8 },
    preview: { width: 48, height: 62, borderRadius: 8, overflow: 'hidden' },
    track: { height: 3, borderRadius: 2, marginTop: 3, overflow: 'hidden', width: '100%' },
    rowValue: { minWidth: 36, alignItems: 'flex-end', gap: 4 },
    empty: { padding: 26, borderRadius: 18, gap: 12, marginTop: 8, alignItems: 'center' },
    emptyIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    primary: { minHeight: 42, paddingHorizontal: 18, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 4 },
    loadMore: { flexDirection: 'row', minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 14, paddingHorizontal: 12 },
    conversations: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 22, paddingBottom: 6, marginTop: 24, borderTopWidth: StyleSheet.hairlineWidth },
    conversationIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
