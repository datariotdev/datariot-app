import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { OrvelisMark } from '@components/UI/OrvelisMark';
import { CATEGORY_LABELS, evidenceCounts, readMinutes, type Insight } from '@lib/insights';
import { EvidenceMix } from './EvidenceBadge';
import { COVER_TINTS, useInsightColors } from './insightTheme';

/**
 * An article card: the article's headline number on a quiet tinted cover, then the title,
 * how its claims split by evidence level, and two clear actions.
 */
export function InsightCard({ insight, columns }: { insight: Insight; columns: number }) {
    const c = useInsightColors();
    const router = useRouter();
    const [hovered, setHovered] = useState(false);
    const open = () => router.push({ pathname: '/insights/[slug]', params: { slug: insight.slug } });
    const stat = insight.stats[0];
    const tint = COVER_TINTS[insight.category][c.isDark ? 1 : 0];
    return (
        <View style={[styles.cell, { width: `${100 / columns}%` }]}>
            <View style={[styles.card, { backgroundColor: c.surface, borderColor: hovered ? c.text : c.line }]}>
                <Pressable
                    accessibilityRole="link"
                    accessibilityLabel={`${insight.title}. ${CATEGORY_LABELS[insight.category]}, ${readMinutes(insight)} minute read`}
                    onPress={open}
                    onHoverIn={() => setHovered(true)}
                    onHoverOut={() => setHovered(false)}
                    style={({ pressed }) => pressed && styles.pressed}
                >
                    <View style={[styles.cover, { backgroundColor: tint, borderColor: c.line }]}>
                        <View style={styles.coverTop}>
                            <Text style={[styles.category, { color: c.text }]}>{CATEGORY_LABELS[insight.category]}</Text>
                            <View style={[styles.readTag, { backgroundColor: c.text }]}>
                                <Text style={[styles.readTagText, { color: c.surface }]}>{readMinutes(insight)} min</Text>
                            </View>
                        </View>
                        {stat ? (
                            <View style={styles.statWrap}>
                                <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.statValue, { color: c.text }]}>{stat.value}</Text>
                                <Text numberOfLines={2} style={[styles.statLabel, { color: c.muted }]}>{stat.label}</Text>
                            </View>
                        ) : (
                            <Ionicons name={insight.icon as any} size={34} color={c.text} />
                        )}
                    </View>
                    <View style={styles.details}>
                        <Text style={[styles.title, { color: c.text }]}>{insight.title}</Text>
                        <Text numberOfLines={1} style={[styles.meta, { color: c.muted }]}>Datariot Editorial · {insight.sources.length} sources</Text>
                        <Text numberOfLines={2} style={[styles.dek, { color: c.muted }]}>{insight.dek}</Text>
                        <View style={styles.mix}>
                            <EvidenceMix counts={evidenceCounts(insight)} ink={c.text} muted={c.muted} line={c.line} />
                        </View>
                    </View>
                </Pressable>
                <View style={[styles.footer, { borderTopColor: c.line }]}>
                    <Pressable accessibilityRole="button" accessibilityLabel={`Discuss ${insight.title} with Orvelis`}
                        onPress={() => router.push({ pathname: '/ai', params: { insight: insight.slug } })}
                        style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
                        <OrvelisMark size={15} color={c.text} />
                        <Text style={[styles.actionText, { color: c.text }]}>Discuss with Orvelis</Text>
                    </Pressable>
                    <Pressable accessibilityRole="link" accessibilityLabel={`Read ${insight.title}`} onPress={open}
                        style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
                        <Text style={[styles.actionText, { color: c.text }]}>Read</Text>
                        <Ionicons name="arrow-forward" size={15} color={c.text} />
                    </Pressable>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    cell: { paddingHorizontal: 8, marginBottom: 16 },
    card: { flex: 1, borderWidth: 1, overflow: 'hidden' },
    pressed: { opacity: 0.8 },
    cover: { minHeight: 168, padding: 16, justifyContent: 'space-between', borderBottomWidth: 1, gap: 18 },
    coverTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
    category: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
    readTag: { paddingHorizontal: 8, paddingVertical: 4 },
    readTagText: { fontFamily: 'Inter_600SemiBold', fontSize: 11 },
    statWrap: { gap: 4 },
    statValue: { fontFamily: 'Outfit_700Bold', fontSize: 38, lineHeight: 42, letterSpacing: -1.4 },
    statLabel: { fontFamily: 'Inter_500Medium', fontSize: 12.5, lineHeight: 17, maxWidth: 300 },
    details: { padding: 16, paddingBottom: 14, gap: 6 },
    title: { fontFamily: 'Outfit_600SemiBold', fontSize: 19, lineHeight: 24, letterSpacing: -0.3 },
    meta: { fontFamily: 'Inter_500Medium', fontSize: 12, lineHeight: 17 },
    dek: { fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 19 },
    mix: { marginTop: 8 },
    footer: { marginTop: 'auto', borderTopWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 11 },
    action: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 28 },
    actionText: { fontFamily: 'Inter_600SemiBold', fontSize: 12.5 },
});
