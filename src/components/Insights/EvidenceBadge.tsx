import React from 'react';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EVIDENCE_LABELS, type EvidenceLevel } from '@lib/insights';
import { useInsightColors } from './insightTheme';

type IconName = ComponentProps<typeof Ionicons>['name'];

export const EVIDENCE_ICONS: Record<EvidenceLevel, IconName> = {
    established: 'checkmark-circle',
    hypothesis: 'flask-outline',
    opinion: 'chatbubble-ellipses-outline',
};

/** Icon + word, never colour alone, so the level reads in any theme and in print. */
export function EvidenceBadge({ level, count }: { level: EvidenceLevel; count?: number }) {
    const c = useInsightColors();
    return (
        <View style={[styles.badge, { backgroundColor: c.iconFill }]}>
            <Ionicons name={EVIDENCE_ICONS[level]} size={13} color={c.accent} />
            <Text style={[styles.label, { color: c.accent }]}>
                {EVIDENCE_LABELS[level].label}{count !== undefined ? ` · ${count}` : ''}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    badge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    label: { fontFamily: 'Inter_600SemiBold', fontSize: 11, lineHeight: 14, letterSpacing: 0.3, textTransform: 'uppercase' },
});

/** Square mark, the platform's language: established = solid, hypothesis = half, our view = hollow. */
export function EvidenceMark({ level, color, size = 10 }: { level: EvidenceLevel; color: string; size?: number }) {
    if (level === 'established') return <View style={{ width: size, height: size, backgroundColor: color }} />;
    if (level === 'hypothesis') return (
        <View style={{ width: size, height: size, borderWidth: 1.5, borderColor: color, flexDirection: 'row' }}>
            <View style={{ flex: 1, backgroundColor: color }} /><View style={{ flex: 1 }} />
        </View>
    );
    return <View style={{ width: size, height: size, borderWidth: 1.5, borderColor: color }} />;
}

/** How an article's claims split between established, hypothesis and our view. */
export function EvidenceMix({ counts, ink, line, muted }: { counts: Record<EvidenceLevel, number>; ink: string; line: string; muted: string }) {
    const total = counts.established + counts.hypothesis + counts.opinion;
    if (!total) return null;
    const parts: { level: EvidenceLevel; n: number; color: string }[] = [
        { level: 'established', n: counts.established, color: ink },
        { level: 'hypothesis', n: counts.hypothesis, color: muted },
        { level: 'opinion', n: counts.opinion, color: line },
    ];
    const words: Record<EvidenceLevel, [string, string]> = { established: ['established', 'established'], hypothesis: ['hypothesis', 'hypotheses'], opinion: ['view', 'views'] };
    return (
        <View style={mixStyles.wrap} accessible accessibilityLabel={parts.filter(p => p.n).map(p => `${p.n} ${words[p.level][p.n === 1 ? 0 : 1]}`).join(', ')}>
            <View style={mixStyles.bar}>
                {parts.filter(p => p.n).map(p => <View key={p.level} style={{ flex: p.n, height: 6, backgroundColor: p.color }} />)}
            </View>
            <View style={mixStyles.legend}>
                {parts.filter(p => p.n).map(p => (
                    <View key={p.level} style={mixStyles.item}>
                        <EvidenceMark level={p.level} color={ink} size={8} />
                        <Text style={[mixStyles.text, { color: muted }]}>{p.n} {words[p.level][p.n === 1 ? 0 : 1]}</Text>
                    </View>
                ))}
            </View>
        </View>
    );
}

const mixStyles = StyleSheet.create({
    wrap: { gap: 7 },
    bar: { flexDirection: 'row', gap: 3 },
    legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    item: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    text: { fontFamily: 'Inter_500Medium', fontSize: 11.5 },
});
