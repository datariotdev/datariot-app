/** @jsxImportSource react */
import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import { usePalette } from '../../design-system/palette';
import { OrvelisMark } from '../UI/OrvelisMark';

const COLLAPSED_KEY = '@datariot/platform-notes/activity-hub-v1';
const STYLE_ID = 'datariot-platform-updates-css';

const UPDATES_CSS = `
[data-testid="platform-pillar-tab"],
[data-testid="platform-cta"],
[data-testid="platform-collapse"],
[data-testid="platform-release-toggle"] {
    transition: background-color 160ms cubic-bezier(0.23, 1, 0.32, 1),
                border-color 160ms cubic-bezier(0.23, 1, 0.32, 1),
                transform 140ms cubic-bezier(0.23, 1, 0.32, 1);
}
[data-testid="platform-pillar-tab"]:active,
[data-testid="platform-cta"]:active {
    transform: scale(0.98);
}
[data-testid="platform-cta-arrow"] {
    transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1);
}
@keyframes dr-dispatch-swap {
    from { opacity: 0.4; transform: translateY(4px); }
    to   { opacity: 1; transform: translateY(0); }
}
[data-testid="platform-spotlight-copy"] {
    animation: dr-dispatch-swap 190ms cubic-bezier(0.23, 1, 0.32, 1);
}
@media (hover: hover) and (pointer: fine) {
    [role="tab"][data-testid="platform-pillar-tab"]:hover,
    [role="button"][data-testid="platform-cta"]:hover,
    [role="button"][data-testid="platform-collapse"]:hover,
    [role="button"][data-testid="platform-release-toggle"]:hover {
        filter: none;
    }
    [data-testid="platform-cta"]:hover [data-testid="platform-cta-arrow"] {
        transform: translateX(3px);
    }
}
@media (prefers-reduced-motion: reduce) {
    [data-testid="platform-pillar-tab"],
    [data-testid="platform-cta"],
    [data-testid="platform-collapse"],
    [data-testid="platform-release-toggle"],
    [data-testid="platform-cta-arrow"] {
        transition: opacity 140ms ease, background-color 140ms ease, border-color 140ms ease !important;
        transform: none !important;
    }
    [data-testid="platform-spotlight-copy"] {
        animation: dr-dispatch-fade 140ms ease !important;
    }
    @keyframes dr-dispatch-fade {
        from { opacity: 0.7; }
        to   { opacity: 1; }
    }
}
`;

export interface PlatformPillar {
    readonly key: 'watch' | 'question' | 'connect';
    readonly label: string;
    readonly icon: 'play' | 'orvelis' | 'message-circle';
    readonly title: string;
    readonly body: string;
    readonly ctaLabel: string;
    readonly route: Href;
}

export const PLATFORM_PILLARS: readonly PlatformPillar[] = [
    {
        key: 'watch',
        label: 'Watch',
        icon: 'play',
        title: 'Find your next rabbit hole',
        body: 'Explore short clips across Engineering, Education, and AI. Follow creators who make you pause and think.',
        ctaLabel: 'Open Feed',
        route: '/',
    },
    {
        key: 'question',
        label: 'Question',
        icon: 'orvelis',
        title: 'Go beyond the clip',
        body: 'Ask Orvelis AI for historical context, technical breakdowns, or a second perspective on what you just watched.',
        ctaLabel: 'Ask Orvelis AI',
        route: '/ai',
    },
    {
        key: 'connect',
        label: 'Connect',
        icon: 'message-circle',
        title: 'Keep the conversation going',
        body: 'Test arguments in Arena, share notes with your Circle, or go deeper with sourced articles in Insights.',
        ctaLabel: 'Open Insights',
        route: '/insights',
    },
] as const;

export function PlatformUpdates() {
    const p = usePalette();
    const router = useRouter();
    const [collapsed, setCollapsed] = useState(false);
    const [activeKey, setActiveKey] = useState<PlatformPillar['key']>('watch');
    const [showRelease, setShowRelease] = useState(false);

    useEffect(() => {
        if (Platform.OS !== 'web' || typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
        const el = document.createElement('style');
        el.id = STYLE_ID;
        el.textContent = UPDATES_CSS;
        document.head.appendChild(el);
    }, []);

    useEffect(() => {
        let alive = true;
        void AsyncStorage.getItem(COLLAPSED_KEY)
            .then(value => {
                if (alive && value === '1') setCollapsed(true);
            })
            .catch(() => {});
        return () => { alive = false; };
    }, []);

    const toggleCollapsed = () => {
        const next = !collapsed;
        setCollapsed(next);
        if (next) setShowRelease(false);
        void AsyncStorage.setItem(COLLAPSED_KEY, next ? '1' : '0').catch(() => {});
    };

    const activePillar = PLATFORM_PILLARS.find(item => item.key === activeKey) ?? PLATFORM_PILLARS[0];
    const ink = p.isDark ? '#D9E4FF' : '#25466D';
    const softInk = p.isDark ? '#BDD1F1' : '#3D5F8A';
    const pillBg = p.isDark ? '#1A2638' : '#EBF2FC';
    const pillActiveBg = p.isDark ? '#253449' : '#FFFFFF';
    const pillActiveBorder = p.isDark ? 'rgba(217, 228, 255, 0.25)' : '#C4D7F0';
    const stageBg = p.isDark ? '#121926' : '#F4F8FE';
    const ctaBg = p.isDark ? '#D9E4FF' : '#182940';
    const ctaText = p.isDark ? '#101928' : '#F7FAFF';

    if (collapsed) {
        return (
            <Pressable
                testID="platform-collapse"
                accessibilityRole="button"
                accessibilityLabel="Expand Datariot platform notes"
                accessibilityState={{ expanded: false }}
                onPress={toggleCollapsed}
                style={({ pressed }) => [
                    styles.collapsedCard,
                    { backgroundColor: p.card, borderColor: p.border, opacity: pressed ? 0.78 : 1 },
                ]}
            >
                <View style={[styles.miniMark, { backgroundColor: pillBg }]}>
                    <OrvelisMark size={18} color={ink} coreColor={softInk} />
                </View>
                <View style={styles.collapsedCopy}>
                    <Text style={[styles.collapsedTitle, { color: p.text }]}>What’s new at Datariot</Text>
                    <Text style={[styles.collapsedHint, { color: p.sub }]}>Watch · Question · Connect</Text>
                </View>
                <Feather aria-hidden name="chevron-down" size={16} color={p.sub} />
            </Pressable>
        );
    }

    return (
        <View testID="platform-updates-card" style={[styles.card, { backgroundColor: p.card, borderColor: p.border }]}>
            <View style={styles.topRow}>
                <View style={styles.brandRow}>
                    <OrvelisMark size={20} color={p.text} coreColor={softInk} />
                    <Text accessibilityRole="header" aria-level={2} style={[styles.brandLabel, { color: p.text }]}>
                        What’s new
                    </Text>
                </View>
                <Pressable
                    testID="platform-collapse"
                    accessibilityRole="button"
                    accessibilityLabel="Collapse platform notes"
                    accessibilityState={{ expanded: true }}
                    hitSlop={8}
                    onPress={toggleCollapsed}
                    style={({ pressed }) => [
                        styles.collapseIconBtn,
                        {
                            backgroundColor: p.isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(7, 8, 12, 0.04)',
                            opacity: pressed ? 0.7 : 1,
                        },
                    ]}
                >
                    <Feather aria-hidden name="chevron-up" size={15} color={p.sub} />
                </Pressable>
            </View>

            <View style={styles.heroCopy}>
                <Text style={[styles.heroTitle, { color: p.text }]}>
                    One idea.{'\n'}
                    <Text style={{ color: softInk }}>A new direction.</Text>
                </Text>
                <Text style={[styles.heroSub, { color: p.sub }]}>
                    Clips worth your time. Conversations worth keeping.
                </Text>
            </View>

            <View accessibilityRole="tablist" style={[styles.pillarTabs, { backgroundColor: pillBg }]}>
                {PLATFORM_PILLARS.map(pillar => {
                    const selected = pillar.key === activePillar.key;
                    return (
                        <Pressable
                            key={pillar.key}
                            testID="platform-pillar-tab"
                            accessibilityRole="tab"
                            accessibilityState={{ selected }}
                            accessibilityLabel={pillar.label}
                            onPress={() => setActiveKey(pillar.key)}
                            onHoverIn={() => setActiveKey(pillar.key)}
                            style={({ pressed }) => [
                                styles.pillarTab,
                                {
                                    backgroundColor: selected ? pillActiveBg : 'transparent',
                                    borderColor: selected ? pillActiveBorder : 'transparent',
                                    opacity: pressed ? 0.8 : 1,
                                },
                            ]}
                        >
                            {pillar.icon === 'orvelis' ? (
                                <OrvelisMark
                                    size={14}
                                    color={selected ? ink : p.sub}
                                    coreColor={softInk}
                                    animated={selected}
                                />
                            ) : (
                                <Feather
                                    aria-hidden
                                    name={pillar.icon}
                                    size={13}
                                    color={selected ? ink : p.sub}
                                />
                            )}
                            <Text
                                numberOfLines={1}
                                style={[
                                    styles.pillarTabLabel,
                                    {
                                        color: selected ? ink : p.sub,
                                        fontFamily: selected ? p.fonts.semibold : p.fonts.medium,
                                    },
                                ]}
                            >
                                {pillar.label}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>

            <View style={[styles.spotlight, { backgroundColor: stageBg, borderColor: p.border }]}>
                <View key={activePillar.key} testID="platform-spotlight-copy" style={styles.spotlightCopy}>
                    <Text style={[styles.spotlightTitle, { color: p.text }]}>{activePillar.title}</Text>
                    <Text style={[styles.spotlightBody, { color: p.sub }]}>{activePillar.body}</Text>
                </View>

                <Pressable
                    testID="platform-cta"
                    accessibilityRole="button"
                    accessibilityLabel={activePillar.ctaLabel}
                    onPress={() => router.push(activePillar.route)}
                    style={({ pressed }) => [
                        styles.ctaButton,
                        { backgroundColor: ctaBg, opacity: pressed ? 0.82 : 1 },
                    ]}
                >
                    <Text style={[styles.ctaLabel, { color: ctaText }]}>{activePillar.ctaLabel}</Text>
                    <View testID="platform-cta-arrow">
                        <Feather aria-hidden name="arrow-right" size={14} color={ctaText} />
                    </View>
                </Pressable>
            </View>

            <View style={[styles.footer, { borderTopColor: p.border }]}>
                <Pressable
                    testID="platform-release-toggle"
                    accessibilityRole="button"
                    accessibilityState={{ expanded: showRelease }}
                    onPress={() => setShowRelease(prev => !prev)}
                    style={({ pressed }) => [styles.releaseToggle, { opacity: pressed ? 0.72 : 1 }]}
                >
                    <Text style={[styles.releaseToggleText, { color: softInk }]}>
                        {showRelease ? 'Hide release note' : 'About this activity hub'}
                    </Text>
                    <Feather aria-hidden name={showRelease ? 'chevron-up' : 'chevron-down'} size={13} color={softInk} />
                </Pressable>

                {showRelease && (
                    <Text style={[styles.releaseNoteBody, { color: p.sub }]}>
                        Your personal notifications now stay front and center, paired with ranked community uploads and quick links across Feed, Discover, and Orvelis AI.
                    </Text>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        borderWidth: 1,
        borderRadius: 18,
        padding: 16,
        gap: 14,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
    },
    brandRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    brandLabel: {
        fontFamily: 'Outfit_600SemiBold',
        fontSize: 15,
        letterSpacing: -0.2,
    },
    collapseIconBtn: {
        width: 28,
        height: 28,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    heroCopy: {
        gap: 6,
    },
    heroTitle: {
        fontFamily: 'Outfit_600SemiBold',
        fontSize: 27,
        lineHeight: 30,
        letterSpacing: -0.85,
    },
    heroSub: {
        fontFamily: 'Inter_400Regular',
        fontSize: 12.5,
        lineHeight: 18,
    },
    pillarTabs: {
        flexDirection: 'row',
        borderRadius: 12,
        padding: 4,
        gap: 4,
    },
    pillarTab: {
        flex: 1,
        minHeight: 34,
        borderRadius: 9,
        borderWidth: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5,
        paddingHorizontal: 6,
    },
    pillarTabLabel: {
        fontSize: 12,
    },
    spotlight: {
        borderWidth: 1,
        borderRadius: 13,
        padding: 13,
        gap: 12,
    },
    spotlightCopy: {
        gap: 5,
        minHeight: 74,
    },
    spotlightTitle: {
        fontFamily: 'Outfit_600SemiBold',
        fontSize: 16,
        lineHeight: 20,
        letterSpacing: -0.3,
    },
    spotlightBody: {
        fontFamily: 'Inter_400Regular',
        fontSize: 12.5,
        lineHeight: 18,
    },
    ctaButton: {
        minHeight: 38,
        borderRadius: 10,
        paddingHorizontal: 13,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
    },
    ctaLabel: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 12.5,
    },
    footer: {
        borderTopWidth: StyleSheet.hairlineWidth,
        paddingTop: 10,
        gap: 8,
    },
    releaseToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: 24,
    },
    releaseToggleText: {
        fontFamily: 'Inter_500Medium',
        fontSize: 12,
    },
    releaseNoteBody: {
        fontFamily: 'Inter_400Regular',
        fontSize: 12,
        lineHeight: 18,
    },
    collapsedCard: {
        borderWidth: 1,
        borderRadius: 16,
        padding: 14,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    miniMark: {
        width: 34,
        height: 34,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    collapsedCopy: {
        flex: 1,
        minWidth: 0,
        gap: 2,
    },
    collapsedTitle: {
        fontFamily: 'Outfit_600SemiBold',
        fontSize: 14,
        letterSpacing: -0.2,
    },
    collapsedHint: {
        fontFamily: 'Inter_400Regular',
        fontSize: 11.5,
    },
});
