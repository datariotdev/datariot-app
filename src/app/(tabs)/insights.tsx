import React, { useEffect, useRef, useState } from 'react';
import type { ComponentProps } from 'react';
import {
    Image, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { EvidenceMark, EvidenceMix } from '@components/Insights/EvidenceBadge';
import { OrvelisMark } from '@components/UI/OrvelisMark';
import { InsightCard } from '@components/Insights/InsightCard';
import { useInsightColors } from '@components/Insights/insightTheme';
import { UserSearchResults } from '@components/Discovery/UserSearchResults';
import { SafeAreaView } from '@components/UI/SafeAreaView';
import { DiscoverRightPanel } from '@components/Web/DiscoverRightPanel';
import {
    CATEGORY_LABELS, EVIDENCE_LABELS, INSIGHTS, INSIGHTS_TAGLINE, activeCategories, citationOrder, evidenceCounts, readMinutes, searchInsights,
    type EvidenceLevel, type InsightCategoryId,
} from '@lib/insights';
import { useAuth } from '@lib/supabase/hooks/useAuth';
import { useRecommendedUsers } from '@lib/supabase/hooks/useRecommendedUsers';
import type { RecommendedUser } from '@lib/supabase/hooks/useRecommendedUsers';
import { useUserSearch } from '@lib/supabase/hooks/useUserSearch';

type IconName = ComponentProps<typeof Ionicons>['name'];

const CATEGORY_ICONS: Record<InsightCategoryId, IconName> = {
    health: 'fitness-outline',
    neuroscience: 'git-network-outline',
    sport: 'stopwatch-outline',
    psychology: 'bulb-outline',
    economics: 'trending-up-outline',
    technology: 'hardware-chip-outline',
    science: 'flask-outline',
};

function CreatorAvatar({ creator, backgroundColor, color }: { creator: RecommendedUser; backgroundColor: string; color: string }) {
    const [imageFailed, setImageFailed] = useState(false);
    return (
        <View style={[styles.avatar, { backgroundColor }]}>
            {creator.avatarUrl && !imageFailed ? (
                <Image source={{ uri: creator.avatarUrl }} style={styles.avatarImage} onError={() => setImageFailed(true)} />
            ) : (
                <Text style={[styles.avatarInitial, { color }]}>{creator.displayName.charAt(0).toUpperCase()}</Text>
            )}
        </View>
    );
}

export default function InsightsScreen() {
    const c = useInsightColors();
    const router = useRouter();
    const { width } = useWindowDimensions();
    const desktop = Platform.OS === 'web' && width > 768;
    const wide = desktop && width >= 900;
    const showCompanion = desktop && width >= 1220;
    const { q } = useLocalSearchParams<{ q?: string }>();
    const routeQuery = typeof q === 'string' ? q : '';
    const [searchQuery, setSearchQuery] = useState(routeQuery);
    const [appliedRouteQuery, setAppliedRouteQuery] = useState(routeQuery);
    const [searchFocused, setSearchFocused] = useState(false);
    const [category, setCategory] = useState<InsightCategoryId | null>(null);
    const scroll = useRef<React.ElementRef<typeof ScrollView>>(null);
    const { user } = useAuth();
    const { users: creators, toggleFollowUser } = useRecommendedUsers();

    const query = searchQuery.trim();
    const isUserSearch = query.startsWith('@');
    const browsing = !query && !category;
    const userSearch = useUserSearch(query, user?.id);
    const featured = INSIGHTS[0];
    const categories = activeCategories();
    const columns = width >= 1400 ? 3 : wide ? 2 : 1;

    // A search submitted from the feed header arrives as ?q=; adopt it once per new value.
    if (routeQuery !== appliedRouteQuery) {
        setAppliedRouteQuery(routeQuery);
        if (routeQuery) {
            setCategory(null);
            setSearchQuery(routeQuery);
        }
    }
    useEffect(() => {
        if (routeQuery) scroll.current?.scrollTo({ y: 0, animated: false });
    }, [routeQuery]);

    function changeSearch(value: string) {
        setSearchQuery(value);
        if (routeQuery) router.setParams({ q: undefined });
    }

    const filtered = isUserSearch ? [] : searchInsights(query, category ? INSIGHTS.filter(item => item.category === category) : INSIGHTS);
    const grid = browsing ? filtered.filter(item => item !== featured) : filtered;
    const openFeatured = () => router.push({ pathname: '/insights/[slug]', params: { slug: featured.slug } });
    const panelTopics = categories.map(id => ({
        title: CATEGORY_LABELS[id],
        description: (count => `${count} ${count === 1 ? 'article' : 'articles'}`)(INSIGHTS.filter(item => item.category === id).length),
        icon: CATEGORY_ICONS[id],
    }));

    const featuredStat = featured.stats[0];
    const featuredSources = citationOrder(featured).slice(0, 3)
        .map(id => featured.sources.find(source => source.id === id))
        .filter((source): source is NonNullable<typeof source> => !!source);
    const levels = Object.keys(EVIDENCE_LABELS) as EvidenceLevel[];

    return (
        <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
            <View style={[styles.pageWrapper, desktop && styles.pageWrapperDesktop]}>
                <ScrollView ref={scroll} style={styles.mainColumn} contentContainerStyle={styles.content}
                    keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                    <View style={[styles.masthead, desktop && styles.mastheadDesktop]}>
                        <View style={styles.brand}>
                            <Text style={[styles.eyebrow, { color: c.muted }]}>Datariot Editorial</Text>
                            <Text accessibilityRole="header" aria-level={1} style={[styles.title, desktop && styles.titleDesktop, { color: c.text }]}>Insights</Text>
                            <Text style={[styles.tagline, { color: c.muted }]}>{INSIGHTS_TAGLINE}</Text>
                        </View>
                        <View style={[styles.search, desktop && styles.searchDesktop, { backgroundColor: c.card, borderColor: searchFocused ? c.text : c.line }]}>
                            <Ionicons name="search-outline" size={19} color={c.muted} />
                            <TextInput
                                testID="insights-search-input"
                                style={[styles.searchInput, { color: c.text }]}
                                accessibilityLabel="Search articles, or people by @username"
                                placeholder="Search articles or @username"
                                placeholderTextColor={c.muted}
                                value={searchQuery}
                                onChangeText={changeSearch}
                                onFocus={() => setSearchFocused(true)}
                                onBlur={() => setSearchFocused(false)}
                                autoCapitalize="none"
                                autoCorrect={false}
                                returnKeyType="search"
                            />
                            {!!searchQuery && (
                                <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => changeSearch('')} hitSlop={10}>
                                    <Ionicons name="close-circle-outline" size={20} color={c.muted} />
                                </Pressable>
                            )}
                        </View>
                    </View>

                    {browsing && (
                        <View style={[styles.legendStrip, wide && styles.legendStripWide, { backgroundColor: c.surface, borderColor: c.line }]}>
                            <Text style={[styles.rowTitle, { color: c.text }]}>How to read us</Text>
                            <View style={styles.legendMarks}>
                                {levels.map(level => (
                                    <View key={level} style={styles.legendMark} accessible accessibilityLabel={`${EVIDENCE_LABELS[level].label}: ${EVIDENCE_LABELS[level].description}`}>
                                        <EvidenceMark level={level} color={c.text} />
                                        <Text style={[styles.legendText, { color: c.text }]}>{EVIDENCE_LABELS[level].label}</Text>
                                    </View>
                                ))}
                            </View>
                            <Text style={[styles.rowDetail, wide && styles.legendNote, { color: c.muted }]}>Every claim links its study · Ask Orvelis about any article</Text>
                        </View>
                    )}

                    {browsing && (
                        <View style={[styles.feature, wide && styles.featureWide, { backgroundColor: c.surface, borderColor: c.line }]}>
                            <View style={[styles.featureMain, wide && styles.featureMainWide]}>
                                <View style={styles.tagRow}>
                                    <View style={[styles.tagPlate, { backgroundColor: c.text }]}><Text style={[styles.tagPlateText, { color: c.surface }]}>Featured</Text></View>
                                    <Text style={[styles.rowTitle, { color: c.text }]}>{CATEGORY_LABELS[featured.category]}</Text>
                                </View>
                                <Pressable accessibilityRole="link" accessibilityLabel={`Featured: ${featured.title}`} onPress={openFeatured} style={({ pressed }) => pressed && styles.pressed}>
                                    <Text accessibilityRole="header" aria-level={2} style={[styles.featureTitle, wide && styles.featureTitleWide, { color: c.text }]}>{featured.title}</Text>
                                </Pressable>
                                <Text style={[styles.featureDek, { color: c.muted }]}>{featured.dek}</Text>
                                <View style={styles.featureActions}>
                                    <Pressable accessibilityRole="link" onPress={openFeatured} style={({ pressed }) => [styles.primary, { backgroundColor: c.text }, pressed && styles.pressed]}>
                                        <Text style={[styles.primaryText, { color: c.surface }]}>Read · {readMinutes(featured)} min</Text>
                                        <Ionicons name="arrow-forward" size={15} color={c.surface} />
                                    </Pressable>
                                    <Pressable accessibilityRole="button" accessibilityLabel={`Ask Orvelis about ${featured.title}`}
                                        onPress={() => router.push({ pathname: '/ai', params: { insight: featured.slug } })}
                                        style={({ pressed }) => [styles.secondary, { borderColor: c.text }, pressed && styles.pressed]}>
                                        <OrvelisMark size={15} color={c.text} />
                                        <Text style={[styles.secondaryText, { color: c.text }]}>Ask Orvelis</Text>
                                    </Pressable>
                                    <Text style={[styles.rowDetail, { color: c.muted }]}>{featured.sources.length} sources</Text>
                                </View>
                            </View>
                            <View style={[styles.featureSide, wide && styles.featureSideWide, { backgroundColor: c.quiet, borderColor: c.line }]}>
                                <View style={[styles.box, { backgroundColor: c.surface, borderColor: c.line }]}>
                                    <View style={styles.boxHead}><EvidenceMark level="established" color={c.text} size={9} /><Text style={[styles.boxLabel, { color: c.muted }]}>The short answer</Text></View>
                                    <Text style={[styles.boxText, { color: c.text }]}>{featured.shortAnswer}</Text>
                                </View>
                                {featuredStat && (
                                    <View style={[styles.box, { backgroundColor: c.surface, borderColor: c.line }]}>
                                        <Text style={[styles.statValue, { color: c.text }]}>{featuredStat.value}</Text>
                                        <Text style={[styles.rowDetail, { color: c.muted }]}>{featuredStat.label}</Text>
                                    </View>
                                )}
                                <View style={styles.sideBlock}>
                                    <Text style={[styles.boxLabel, { color: c.muted }]}>What the article rests on</Text>
                                    <EvidenceMix counts={evidenceCounts(featured)} ink={c.text} muted={c.muted} line={c.line} />
                                </View>
                                <View style={styles.sourceRow}>
                                    {featuredSources.map((source, index) => (
                                        <View key={source.id} style={[styles.sourceChip, { backgroundColor: c.surface, borderColor: c.line }]}>
                                            <View style={[styles.sourceNum, { backgroundColor: c.iconFill }]}><Text style={[styles.sourceNumText, { color: c.text }]}>{index + 1}</Text></View>
                                            <Text numberOfLines={1} style={[styles.sourceText, { color: c.text }]}>{source.authors.split(',')[0].trim()} {source.year} · {source.kind}</Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        </View>
                    )}

                    {!!query && isUserSearch && <UserSearchResults {...userSearch} onRetry={userSearch.retry} />}

                    {!isUserSearch && (
                        <View style={styles.section}>
                            <View style={[styles.sectionHead, { borderColor: c.line }]}>
                                <Text accessibilityRole="header" aria-level={2} style={[styles.sectionTitle, { color: c.text }]}>
                                    {query ? 'Search results' : category ? CATEGORY_LABELS[category] : 'Latest'}
                                </Text>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
                                    {[null, ...categories].map(id => {
                                        const active = category === id;
                                        return (
                                            <Pressable key={id ?? 'all'} accessibilityRole="button" aria-selected={active}
                                                onPress={() => setCategory(id)}
                                                style={({ pressed }) => [
                                                    styles.pill,
                                                    { borderColor: active ? c.text : c.line, backgroundColor: active ? c.text : c.surface },
                                                    pressed && styles.pressed,
                                                ]}>
                                                <Text style={[styles.pillLabel, { color: active ? c.surface : c.text }]}>{id ? CATEGORY_LABELS[id] : 'All'}</Text>
                                            </Pressable>
                                        );
                                    })}
                                </ScrollView>
                            </View>
                            {grid.length ? (
                                <View style={styles.grid}>
                                    {grid.map(item => <InsightCard key={item.slug} insight={item} columns={columns} />)}
                                </View>
                            ) : (
                                <View style={[styles.empty, { backgroundColor: c.card, borderColor: c.line }]}>
                                    <Text style={[styles.rowDetail, { color: c.muted }]}>No articles match yet. New pieces are on the way.</Text>
                                </View>
                            )}
                        </View>
                    )}


                    {browsing && !showCompanion && creators.length > 0 && (
                        <View style={styles.section}>
                            <Text accessibilityRole="header" style={[styles.sectionTitle, styles.inset, { color: c.text }]}>People to discover</Text>
                            <View style={[styles.creators, wide && styles.creatorsWide]}>
                                {creators.slice(0, 3).map(creator => (
                                    <View key={creator.id} style={[styles.creatorCard, wide && styles.flex, { backgroundColor: c.card, borderColor: c.line }]}>
                                        <Pressable accessibilityRole="button" accessibilityLabel={`View @${creator.username} profile`}
                                            onPress={() => router.push({ pathname: '/user/[id]', params: { id: creator.id } })}
                                            style={({ pressed }) => [styles.creatorProfile, pressed && styles.pressed]}>
                                            <CreatorAvatar key={creator.avatarUrl} creator={creator} backgroundColor={c.iconFill} color={c.accent} />
                                            <View style={styles.flex}>
                                                <Text numberOfLines={1} style={[styles.rowTitle, { color: c.text }]}>{creator.displayName}</Text>
                                                <Text numberOfLines={1} style={[styles.rowDetail, { color: c.muted }]}>@{creator.username}</Text>
                                            </View>
                                        </Pressable>
                                        {user && (
                                            <Pressable accessibilityRole="button"
                                                accessibilityLabel={`${creator.isFollowing ? 'Unfollow' : 'Follow'} @${creator.username}`}
                                                onPress={() => toggleFollowUser(creator.id)}
                                                style={({ pressed }) => [styles.follow, { backgroundColor: c.iconFill }, pressed && styles.pressed]}>
                                                <Ionicons name={creator.isFollowing ? 'checkmark' : 'person-add-outline'} size={17} color={c.accent} />
                                            </Pressable>
                                        )}
                                    </View>
                                ))}
                            </View>
                        </View>
                    )}
                </ScrollView>

                {showCompanion && (
                    <ScrollView style={styles.companionSlot} contentContainerStyle={styles.companionContent} showsVerticalScrollIndicator={false}>
                        <DiscoverRightPanel
                            topicsTitle="Topics"
                            topics={panelTopics}
                            activeTopic={category ? CATEGORY_LABELS[category] : null}
                            onSelectTopic={(topic: { title: string }) => {
                                const id = categories.find(key => CATEGORY_LABELS[key] === topic.title) ?? null;
                                setCategory(current => (current === id ? null : id));
                                scroll.current?.scrollTo({ y: 0, animated: true });
                            }}
                            creators={creators}
                        />
                    </ScrollView>
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, minHeight: 0 },
    pageWrapper: { flex: 1, minHeight: 0 },
    pageWrapperDesktop: { flexDirection: 'row', maxWidth: 1600, width: '100%', alignSelf: 'center', paddingHorizontal: 24, gap: 28 },
    mainColumn: { flex: 1, minWidth: 0, minHeight: 0 },
    companionSlot: { width: 310, flexGrow: 0, flexShrink: 0 },
    companionContent: { paddingTop: 25, paddingBottom: 40 },
    content: { paddingBottom: 110, gap: 26 },
    flex: { flex: 1, minWidth: 0 },
    pressed: { opacity: 0.8 },
    inset: { marginHorizontal: 16 },
    masthead: { marginHorizontal: 16, paddingTop: 14, gap: 14 },
    mastheadDesktop: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingTop: 25, gap: 24 },
    brand: { gap: 2 },
    eyebrow: { fontFamily: 'Inter_600SemiBold', fontSize: 13 },
    title: { fontFamily: 'Outfit_700Bold', fontSize: 35, lineHeight: 42, letterSpacing: -1.5 },
    titleDesktop: { fontSize: 48, lineHeight: 54, letterSpacing: -2.4 },
    tagline: { fontFamily: 'Inter_500Medium', fontSize: 14, lineHeight: 20 },
    search: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 15, borderRadius: 4, borderWidth: 1 },
    searchDesktop: { flex: 1, maxWidth: 380, marginBottom: 4 },
    searchInput: { flex: 1, minWidth: 0, minHeight: 46, padding: 0, fontFamily: 'Inter_400Regular', fontSize: 14, ...(Platform.OS === 'web' ? { outlineWidth: 0 } : {}) },
    legendStrip: { marginHorizontal: 16, marginTop: -8, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 12, gap: 10 },
    legendStripWide: { flexDirection: 'row', alignItems: 'center', gap: 22 },
    legendMarks: { flexDirection: 'row', flexWrap: 'wrap', gap: 18 },
    legendMark: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    legendText: { fontFamily: 'Inter_600SemiBold', fontSize: 13 },
    legendNote: { marginLeft: 'auto' },
    feature: { marginHorizontal: 16, borderWidth: 1, overflow: 'hidden' },
    featureWide: { flexDirection: 'row', alignItems: 'stretch' },
    featureMain: { padding: 20, gap: 14 },
    featureMainWide: { flex: 1.25, minWidth: 0, padding: 28, justifyContent: 'center' },
    tagRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    tagPlate: { paddingHorizontal: 8, paddingVertical: 4 },
    tagPlateText: { fontFamily: 'Inter_600SemiBold', fontSize: 11.5 },
    featureTitle: { fontFamily: 'Outfit_700Bold', fontSize: 30, lineHeight: 33, letterSpacing: -1 },
    featureTitleWide: { fontSize: 40, lineHeight: 43, letterSpacing: -1.6 },
    featureDek: { fontFamily: 'Inter_400Regular', fontSize: 15, lineHeight: 23, maxWidth: 560 },
    featureActions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginTop: 4 },
    primary: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 42, paddingHorizontal: 16 },
    primaryText: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
    secondary: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 42, paddingHorizontal: 14, borderWidth: 1 },
    secondaryText: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
    featureSide: { padding: 18, gap: 12, borderTopWidth: 1 },
    featureSideWide: { flex: 1, minWidth: 0, borderTopWidth: 0, borderLeftWidth: 1, padding: 22 },
    box: { borderWidth: 1, padding: 14, gap: 6 },
    boxHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    boxLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
    boxText: { fontFamily: 'Inter_500Medium', fontSize: 14, lineHeight: 21 },
    statValue: { fontFamily: 'Outfit_700Bold', fontSize: 30, lineHeight: 34, letterSpacing: -1 },
    sideBlock: { gap: 8 },
    sourceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    sourceChip: { flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 5, maxWidth: '100%' },
    sourceNum: { width: 16, height: 16, alignItems: 'center', justifyContent: 'center' },
    sourceNumText: { fontFamily: 'Inter_600SemiBold', fontSize: 10 },
    sourceText: { fontFamily: 'Inter_500Medium', fontSize: 12, flexShrink: 1 },
    spotlight: { marginHorizontal: 16, gap: 12 },
    spotlightWide: { flexDirection: 'row', alignItems: 'stretch', gap: 14 },
    hero: { minHeight: 290, borderRadius: 20, overflow: 'hidden', padding: 20, justifyContent: 'space-between', gap: 18, backgroundColor: '#111B29' },
    heroWide: { flex: 2.2, minWidth: 0, minHeight: 320, paddingHorizontal: 24, paddingVertical: 20 },
    heroLabel: { color: '#BFD9F4', fontFamily: 'Inter_600SemiBold', fontSize: 12, lineHeight: 17 },
    heroCopy: { gap: 10, maxWidth: 560 },
    heroTitle: { color: '#F5F8FC', fontFamily: 'Outfit_600SemiBold', fontSize: 29, lineHeight: 32, letterSpacing: -0.9 },
    heroTitleWide: { fontSize: 37, lineHeight: 39, letterSpacing: -1.35 },
    heroDek: { color: '#C9D6E6', fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 21 },
    heroFooter: { borderTopWidth: 1, borderTopColor: '#394959', paddingTop: 11, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
    heroMeta: { color: '#B7C6D7', fontFamily: 'Inter_500Medium', fontSize: 12 },
    heroAction: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 10, paddingHorizontal: 12, minHeight: 40, backgroundColor: '#D5E6FA' },
    heroActionLabel: { color: '#132A43', fontFamily: 'Inter_600SemiBold', fontSize: 13 },
    standards: { borderRadius: 23, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 13 },
    standardsWide: { flex: 1, minWidth: 0, justifyContent: 'center', paddingHorizontal: 17, paddingVertical: 16 },
    standardsTitle: { fontFamily: 'Outfit_600SemiBold', fontSize: 22, letterSpacing: -0.35, marginBottom: 5 },
    standard: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 11 },
    divider: { borderTopWidth: 1 },
    standardIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
    rowTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 13, lineHeight: 19 },
    rowDetail: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 18 },
    section: { gap: 14 },
    sectionHead: { marginHorizontal: 16, gap: 10, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, paddingTop: 16 },
    sectionTitle: { fontFamily: 'Outfit_600SemiBold', fontSize: 26, lineHeight: 31, letterSpacing: -0.6 },
    pills: { gap: 8 },
    pill: { minHeight: 34, paddingHorizontal: 13, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
    pillLabel: { fontFamily: 'Inter_500Medium', fontSize: 13 },
    grid: { marginHorizontal: 7, flexDirection: 'row', flexWrap: 'wrap' },
    empty: { alignItems: 'center', marginHorizontal: 16, paddingVertical: 26, paddingHorizontal: 12, borderWidth: 1, borderRadius: 17 },
    legend: { marginHorizontal: 16, borderWidth: 1, borderRadius: 20, padding: 16, gap: 12 },
    legendRow: { gap: 12 },
    legendRowWide: { flexDirection: 'row', gap: 18 },
    legendItem: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
    creators: { marginHorizontal: 16, gap: 8 },
    creatorsWide: { flexDirection: 'row', gap: 12 },
    creatorCard: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 67, borderWidth: 1, borderRadius: 17, paddingHorizontal: 10, paddingVertical: 8 },
    creatorProfile: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 9, minWidth: 0 },
    avatar: { width: 39, height: 39, borderRadius: 14, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
    avatarImage: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
    avatarInitial: { fontFamily: 'Outfit_600SemiBold', fontSize: 18 },
    follow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 13 },
});
