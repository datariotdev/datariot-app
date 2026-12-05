import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { OrvelisMark } from '../UI/OrvelisMark';
import type { ClipAnalysis, Source } from '../../lib/ai/client';
import { clipStamp } from '../../lib/ai/clipContext';
import { MomentMark } from './OrvelisClipStage';

const ICE = '#7DA5D9';

export type FollowUpItem = {
    label: string;
    prompt: string;
};

type Props = {
    content: string;
    error?: boolean;
    dark: boolean;
    showFollowUps: boolean;
    followUps: readonly FollowUpItem[];
    onSelectFollowUp: (prompt: string) => void;
    sources?: Source[];
    onOpenSource?: (url: string) => void;
};

function splitSections(text: string): { lead: string; cards: string[] } {
    const blocks = text
        .split(/\n{2,}/)
        .map(part => part.trim())
        .filter(Boolean);
    if (blocks.length <= 1) {
        return { lead: text.trim(), cards: [] };
    }
    return { lead: blocks[0], cards: blocks.slice(1, 5) };
}

/** Renders an Orvelis assistant message as a structured card with follow-up questions. */
export function OrvelisResponseCard({
    content,
    error,
    dark,
    showFollowUps,
    followUps,
    onSelectFollowUp,
    sources,
    onOpenSource,
}: Props) {
    const ink = dark ? '#F2F5FA' : '#17202B';
    const muted = dark ? '#9AA6B6' : '#6B798B';
    const surface = dark ? '#1B212B' : '#FFFFFF';
    const subCard = dark ? '#141922' : '#F4F7FC';
    const border = dark ? '#303D4E' : '#E2E8F2';
    const accent = dark ? '#AAC8EF' : '#4B709F';

    const { lead, cards } = error ? { lead: content, cards: [] } : splitSections(content);

    return (
        <View style={styles.wrap}>
            <View style={[styles.card, { backgroundColor: surface, borderColor: border }]}>
                <View style={styles.labelRow}>
                    <OrvelisMark size={17} color={ICE} />
                    <Text style={[styles.labelText, { color: muted }]}>ORVELIS</Text>
                </View>

                <Text selectable style={[styles.leadText, { color: ink }]}>
                    {lead}
                </Text>

                {cards.length > 0 && (
                    <View style={styles.subCards}>
                        {cards.map((block, index) => (
                            <View
                                key={index}
                                style={[styles.subCard, { backgroundColor: subCard, borderColor: border }]}
                            >
                                <Text selectable style={[styles.subCardText, { color: ink }]}>
                                    {block}
                                </Text>
                            </View>
                        ))}
                    </View>
                )}

                {!!sources?.length && (
                    <View style={styles.sources}>
                        {sources.slice(0, 4).map((source, index) => (
                            <TouchableOpacity key={source.url} accessibilityRole="link" onPress={() => onOpenSource?.(source.url)}
                                style={[styles.source, { borderColor: border }]}>
                                <View style={[styles.sourceNum, { backgroundColor: dark ? '#263447' : '#EAF2FD' }]}><Text style={[styles.sourceNumText, { color: ink }]}>{index + 1}</Text></View>
                                <Text numberOfLines={1} style={[styles.sourceText, { color: ink }]}>{source.title}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
            </View>

            {showFollowUps && (
                <View style={styles.followUps}>
                    <Text style={[styles.followUpHeading, { color: muted }]}>NEXT QUESTIONS</Text>
                    <View style={styles.followUpRow}>
                        {followUps.map(item => (
                            <TouchableOpacity
                                key={item.label}
                                accessibilityRole="button"
                                onPress={() => onSelectFollowUp(item.prompt)}
                                style={[styles.followUpChip, { backgroundColor: surface, borderColor: border }]}
                            >
                                <Text style={[styles.followUpText, { color: ink }]}>{item.label}</Text>
                                <Feather name="arrow-up-right" size={13} color={accent} />
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            )}
        </View>
    );
}

const REASONING: Record<ClipAnalysis['reasoning'], string> = {
    supported_in_clip: 'Evidence shown in the clip',
    needs_context: 'Needs outside context',
    opinion: 'Opinion or interpretation',
    no_checkable_claim: 'No factual claim to check',
};

type ClipProps = {
    analysis: ClipAnalysis;
    title: string;
    dark: boolean;
    selected: number | null;
    onSelectMoment: (seconds: number) => void;
    showFollowUps: boolean;
    onSelectFollowUp: (prompt: string) => void;
};

/** First message in a clip conversation: the moments Orvelis marked, numbered like the timeline. */
export function OrvelisClipCard({ analysis, title, dark, selected, onSelectMoment, showFollowUps, onSelectFollowUp }: ClipProps) {
    const ink = dark ? '#F2F5FA' : '#07080C';
    const muted = dark ? '#9AA6B6' : '#6B7080';
    const surface = dark ? '#1B212B' : '#FFFFFF';
    const border = dark ? '#303D4E' : 'rgba(7, 8, 12, 0.1)';
    const mark = dark ? '#D8E7FA' : '#07080C';
    const rows = [
        { label: 'The claim', kind: 'claim' as const, text: analysis.claim },
        { label: 'What the clip shows', kind: 'concept' as const, text: analysis.evidence },
        { label: 'What’s missing', kind: 'context' as const, text: analysis.missingContext },
    ].filter(r => r.text && r.text.trim());
    return (
        <View style={styles.wrap}>
            <View style={[styles.card, { backgroundColor: surface, borderColor: border }]}>
                <View style={styles.labelRow}>
                    <OrvelisMark size={17} color={mark} />
                    <Text style={[styles.labelText, { color: muted }]}>ORVELIS · {title}</Text>
                </View>
                <Text selectable style={[styles.leadText, { color: ink }]}>{analysis.summary}</Text>

                {analysis.moments.length > 0 && (
                    <View style={styles.subCards}>
                        <Text style={[styles.blockTitle, { color: ink }]}>Moments I marked</Text>
                        {analysis.moments.map((m, i) => {
                            const on = selected === m.seconds;
                            return (
                                <TouchableOpacity key={`${m.seconds}-${i}`} accessibilityRole="button" accessibilityLabel={`Moment ${i + 1} at ${clipStamp(m.seconds)}`}
                                    onPress={() => onSelectMoment(m.seconds)}
                                    style={[styles.moment, { borderColor: on ? ink : border, borderWidth: on ? 1.5 : 1 }]}>
                                    <View style={[styles.momentNum, { backgroundColor: ink }]}><Text style={[styles.momentNumText, { color: surface }]}>{i + 1}</Text></View>
                                    <View style={{ flex: 1, minWidth: 0 }}>
                                        <Text style={[styles.momentStamp, { color: muted }]}>{clipStamp(m.seconds)}</Text>
                                        <Text selectable style={[styles.subCardText, { color: ink }]}>{m.text}</Text>
                                    </View>
                                    <MomentMark kind={m.kind} color={mark} />
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}

                {rows.length > 0 && (
                    <View style={styles.subCards}>
                        {rows.map(r => (
                            <View key={r.label} style={[styles.checkRow, { borderColor: border }]}>
                                <View style={styles.checkHead}><MomentMark kind={r.kind} color={mark} /><Text style={[styles.checkLabel, { color: muted }]}>{r.label}</Text></View>
                                <Text selectable style={[styles.subCardText, { color: ink }]}>{r.text}</Text>
                            </View>
                        ))}
                        <Text style={[styles.reasoning, { color: muted }]}>{REASONING[analysis.reasoning]}</Text>
                    </View>
                )}
            </View>

            {showFollowUps && analysis.questions.length > 0 && (
                <View style={styles.followUps}>
                    <Text style={[styles.followUpHeading, { color: muted }]}>ASK NEXT</Text>
                    <View style={styles.followUpRow}>
                        {analysis.questions.slice(0, 3).map(q => (
                            <TouchableOpacity key={q} accessibilityRole="button" onPress={() => onSelectFollowUp(q)}
                                style={[styles.followUpChip, { backgroundColor: surface, borderColor: border }]}>
                                <Text style={[styles.followUpText, { color: ink }]}>{q}</Text>
                                <Feather name="arrow-up-right" size={13} color={muted} />
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    blockTitle: { fontSize: 13, fontWeight: '700', marginBottom: 2 },
    moment: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, paddingHorizontal: 12, paddingVertical: 10 },
    momentNum: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
    momentNumText: { fontSize: 12, fontWeight: '700' },
    momentStamp: { fontSize: 11.5, fontWeight: '600', marginBottom: 2 },
    checkRow: { borderTopWidth: 1, paddingTop: 10, gap: 4 },
    checkHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    checkLabel: { fontSize: 12, fontWeight: '700' },
    reasoning: { fontSize: 12, fontWeight: '600', marginTop: 2 },
    sources: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
    source: { flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 5, maxWidth: 260 },
    sourceNum: { width: 16, height: 16, alignItems: 'center', justifyContent: 'center' },
    sourceNumText: { fontSize: 10, fontWeight: '700' },
    sourceText: { fontSize: 12, fontWeight: '600', flexShrink: 1 },
    wrap: {
        gap: 10,
    },
    card: {
        borderRadius: 18,
        borderWidth: 1,
        padding: 16,
        gap: 10,
    },
    labelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
    },
    labelText: {
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 1.2,
    },
    leadText: {
        fontSize: 14.5,
        lineHeight: 22,
    },
    subCards: {
        gap: 8,
        marginTop: 2,
    },
    subCard: {
        borderRadius: 12,
        borderWidth: 1,
        paddingHorizontal: 13,
        paddingVertical: 10,
    },
    subCardText: {
        fontSize: 13.5,
        lineHeight: 20,
    },
    followUps: {
        gap: 7,
        paddingLeft: 2,
    },
    followUpHeading: {
        fontSize: 9.5,
        fontWeight: '700',
        letterSpacing: 1.4,
    },
    followUpRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 7,
    },
    followUpChip: {
        minHeight: 34,
        borderRadius: 17,
        borderWidth: 1,
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    followUpText: {
        fontSize: 12,
        fontWeight: '500',
    },
});

