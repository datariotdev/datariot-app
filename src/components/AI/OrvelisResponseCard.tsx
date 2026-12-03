import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { OrvelisMark } from '../UI/OrvelisMark';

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

const styles = StyleSheet.create({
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

