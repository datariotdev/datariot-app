import React, { useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePalette } from '../../design-system/palette';
import type { Post } from '../../lib/supabase/hooks/usePosts';

type Topic = {
    title: string; description: string; icon: ComponentProps<typeof Ionicons>['name']; match: RegExp; tint?: string;
};
const categories: Record<string, string> = {
    'earth-outline': 'Energy & society',
    'planet-outline': 'Space & civilization',
    'logo-bitcoin': 'Markets & value',
};
const count = (value: unknown) => typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;

function TopicBanner({ topic, onSelect, compact = false }: { topic: Topic; onSelect: (topic: Topic) => void; compact?: boolean }) {
    const p = usePalette();
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const active = hovered || focused;
    const ink = p.isDark ? '#BCD0ED' : '#5B779F';
    return <Pressable accessibilityRole="button" accessibilityLabel={`Explore ${topic.title}. ${topic.description}`} onPress={() => onSelect(topic)}
        onHoverIn={() => setHovered(true)} onHoverOut={() => setHovered(false)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={({ pressed }) => [compact ? s.focusItem : s.topic, { backgroundColor: active ? p.cardHigh : compact ? 'transparent' : p.card, opacity: pressed ? 0.72 : 1 }]}>
        {compact ? <>
            <Ionicons name={topic.icon} size={18} color={ink} />
            <View style={s.copy}><Text style={{ color: p.text, fontFamily: p.fonts.medium, fontSize: 13, lineHeight: 19 }}>{topic.title}</Text>
                <Text style={{ color: p.sub, fontFamily: p.fonts.regular, fontSize: 11, lineHeight: 17 }}>{topic.description}</Text></View>
            <Ionicons name="arrow-forward" size={14} color={active ? p.text : p.faint} />
        </> : <>
            <View style={s.topicHeader}><Ionicons name={topic.icon} size={17} color={ink} />
                <Text style={{ flex: 1, color: p.sub, fontFamily: p.fonts.medium, fontSize: 10, lineHeight: 16 }}>{categories[topic.icon] || 'Explore a perspective'}</Text>
                <Ionicons name="arrow-forward" size={14} color={active ? p.text : p.faint} /></View>
            <View style={s.copy}>
                <Text style={{ color: p.text, fontFamily: p.fonts.semibold, fontSize: 18, lineHeight: 23, letterSpacing: -0.5 }}>{topic.title}</Text>
                <Text style={{ color: p.sub, fontFamily: p.fonts.regular, fontSize: 12, lineHeight: 19 }}>{topic.description}</Text>
            </View>
        </>}
    </Pressable>;
}

export function DiscoverSpotlight({ featured, loading, focusTopics, onOpen, onBrowse, onSelectTopic }: {
    featured?: Post; loading: boolean; focusTopics: Topic[]; onOpen: (id: string) => void;
    onBrowse: () => void; onSelectTopic: (topic: Topic) => void;
}) {
    const p = usePalette();
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const forScore = count(featured?.logicStats?.forScore);
    const againstScore = count(featured?.logicStats?.againstScore);
    const total = forScore + againstScore;
    const ink = p.isDark ? '#C4D5F0' : '#5376A6';
    return <View style={s.spotlight}>
        <View style={[s.hero, { backgroundColor: p.isDark ? '#1B293E' : '#EBF1FB' }]}>
            <View style={s.heroTop}>
                <View style={s.label}><View style={[s.labelMark, { backgroundColor: ink }]} />
                    <Text style={{ color: ink, fontFamily: p.fonts.medium, fontSize: 11 }}>{loading ? 'Updating debates…' : featured ? 'Featured debate' : 'Discover a perspective'}</Text></View>
                <Pressable accessibilityRole="button" accessibilityLabel="Browse all debates" onPress={onBrowse} style={s.browse}>
                    <Text style={{ color: p.sub, fontFamily: p.fonts.regular, fontSize: 11 }}>Browse debates</Text>
                    <Ionicons name="arrow-down" size={13} color={p.sub} />
                </Pressable>
            </View>
            <Text accessibilityRole="header" aria-level={2} style={{ color: p.text, fontFamily: p.fonts.semibold, fontSize: 29, lineHeight: 36, letterSpacing: -1.1 }}>
                {loading && !featured ? 'Loading the conversation…' : featured?.content.trim() || 'What are people debating?'}
            </Text>
            <View style={s.heroBottom}>
                <View style={s.footer}>
                    <View style={{ flex: 1, gap: 9 }}>
                        {featured && total > 0 ? <>
                            <View accessibilityLabel={`Argument scores: ${forScore} for, ${againstScore} against`} style={s.scores}>
                                <Text style={{ color: p.text, fontFamily: p.fonts.semibold, fontSize: 16 }}>{forScore}<Text style={{ color: p.sub, fontFamily: p.fonts.regular, fontSize: 11 }}> For</Text></Text>
                                <Text style={{ color: p.text, fontFamily: p.fonts.semibold, fontSize: 16 }}>{againstScore}<Text style={{ color: p.sub, fontFamily: p.fonts.regular, fontSize: 11 }}> Against</Text></Text>
                            </View>
                            <View aria-hidden style={[s.balance, { backgroundColor: p.isDark ? '#3A4D68' : '#CBD8EB' }]}>
                                <View style={{ height: 3, width: `${forScore / total * 100}%`, backgroundColor: ink, borderRadius: 2 }} />
                            </View>
                        </> : <Text style={{ color: p.sub, fontFamily: p.fonts.regular, fontSize: 11, lineHeight: 18 }}>{loading ? 'Fetching published debates' : featured ? 'No argument scores yet' : 'Explore the questions below'}</Text>}
                    </View>
                    <Pressable accessibilityRole="button" accessibilityLabel={featured ? 'Open featured debate' : 'Browse debates'} onPress={() => featured ? onOpen(featured.id) : onBrowse()}
                        onHoverIn={() => setHovered(true)} onHoverOut={() => setHovered(false)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
                        style={({ pressed }) => [s.action, { backgroundColor: hovered || focused ? p.isDark ? '#BCD0EF' : '#304869' : p.isDark ? '#D9E4FF' : '#182940', opacity: pressed ? 0.75 : 1 }]}>
                        <Text style={{ color: p.isDark ? '#17263F' : '#F7FAFF', fontFamily: p.fonts.medium, fontSize: 12 }}>{featured ? 'Join the conversation' : 'Browse debates'}</Text>
                        <Ionicons name="arrow-forward" size={14} color={p.isDark ? '#17263F' : '#F7FAFF'} />
                    </Pressable>
                </View>
            </View>
        </View>
        <View style={s.focus}>
            <View style={s.focusHeading}><Text accessibilityRole="header" style={{ color: p.text, fontFamily: p.fonts.semibold, fontSize: 16, letterSpacing: -0.4 }}>In focus</Text>
                <Text style={{ color: p.sub, fontFamily: p.fonts.regular, fontSize: 10 }}>Explore a topic</Text></View>
            {focusTopics.map((topic, index) => <View key={topic.title} style={index > 0 ? { borderTopWidth: StyleSheet.hairlineWidth, borderColor: p.border } : undefined}>
                <TopicBanner topic={topic} onSelect={onSelectTopic} compact />
            </View>)}
        </View>
    </View>;
}

export function DiscoverTopicBanners({ topics, onSelect }: { topics: Topic[]; onSelect: (topic: Topic) => void }) {
    return <View style={s.topics}>{topics.map(topic => <TopicBanner key={topic.title} topic={topic} onSelect={onSelect} />)}</View>;
}

const s = StyleSheet.create({
    spotlight: { flexDirection: 'row', flexWrap: 'wrap', gap: 24, alignItems: 'stretch' },
    hero: { flexGrow: 2, flexBasis: 480, minWidth: 0, padding: 24, borderRadius: 20, gap: 25, justifyContent: 'space-between' },
    heroTop: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
    label: { flexDirection: 'row', alignItems: 'center', gap: 7 },
    labelMark: { width: 4, height: 13, borderRadius: 2 },
    browse: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 32 },
    heroBottom: { paddingTop: 2 },
    footer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 24 },
    scores: { flexDirection: 'row', alignItems: 'baseline', gap: 18 },
    balance: { height: 3, width: 100, borderRadius: 2, overflow: 'hidden' },
    action: { minHeight: 42, borderRadius: 10, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', gap: 10 },
    focus: { flexGrow: 1, flexBasis: 240, minWidth: 0, paddingTop: 16, paddingHorizontal: 4, paddingBottom: 8, justifyContent: 'center' },
    focusHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 8, marginBottom: 6 },
    focusItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8, paddingVertical: 17, minHeight: 72, borderRadius: 10 },
    copy: { flex: 1, minWidth: 0, gap: 5 },
    topics: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    topic: { flexBasis: '30%', flexGrow: 1, minWidth: 160, minHeight: 140, borderRadius: 16, padding: 18, gap: 22, justifyContent: 'space-between' },
    topicHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
