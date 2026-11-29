import React, { useEffect, useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
    cancelAnimation,
    Easing,
    interpolate,
    ReduceMotion,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';
import { usePalette } from '../../design-system/palette';
import type { Video } from '../../lib/supabase/hooks/useVideos';

const TOPIC_PRESETS = [
    { label: 'All circles', value: null, icon: 'aperture' },
    { label: 'Space', value: 'Space', icon: 'moon' },
    { label: 'Engineering', value: 'Engineering', icon: 'tool' },
    { label: 'Our planet', value: 'Earth Science', icon: 'globe' },
    { label: 'Education', value: 'Education', icon: 'book-open' },
] as const;

interface CircleBannerProps {
    desktop?: boolean;
    availableWidth: number;
    creators: Video[];
    videos: Video[];
    selectedCategory: string | null;
    onSelectCategory: (category: string | null) => void;
    onSelectVideo: (video: Video) => void;
    onCreateClip: () => void;
}

/**
 * Animated Pulse Beacon
 */
function PulseBeacon({ isDark }: { isDark: boolean }) {
    const pulse = useSharedValue(0);

    useEffect(() => {
        pulse.value = withRepeat(
            withTiming(1, { duration: 2200, easing: Easing.out(Easing.ease), reduceMotion: ReduceMotion.System }),
            -1,
            false,
            undefined,
            ReduceMotion.System
        );
        return () => cancelAnimation(pulse);
    }, [pulse]);

    const ringStyle = useAnimatedStyle(() => ({
        transform: [{ scale: interpolate(pulse.value, [0, 1], [0.8, 2.4]) }],
        opacity: interpolate(pulse.value, [0, 0.4, 1], [0.8, 0.4, 0]),
    }));

    const dotColor = isDark ? '#38BDF8' : '#2563EB';

    return (
        <View style={styles.beaconWrap}>
            <Animated.View style={[styles.beaconRing, { borderColor: dotColor }, ringStyle]} />
            <View style={[styles.beaconDot, { backgroundColor: dotColor }]} />
        </View>
    );
}

/**
 * Kinetic Thought Nexus - High-Tech Animated Radar & Satellite Cards
 */
function KineticThoughtNexus({
    isDark,
    selectedCategory,
    onSelectCategory,
}: {
    isDark: boolean;
    selectedCategory: string | null;
    onSelectCategory: (category: string | null) => void;
}) {
    const rotOuter = useSharedValue(0);
    const rotInner = useSharedValue(0);
    const sonarWave = useSharedValue(0);
    const floatOffset = useSharedValue(0);

    useEffect(() => {
        rotOuter.value = withRepeat(
            withTiming(360, { duration: 42000, easing: Easing.linear, reduceMotion: ReduceMotion.System }),
            -1,
            false,
            undefined,
            ReduceMotion.System
        );
        rotInner.value = withRepeat(
            withTiming(-360, { duration: 32000, easing: Easing.linear, reduceMotion: ReduceMotion.System }),
            -1,
            false,
            undefined,
            ReduceMotion.System
        );
        sonarWave.value = withRepeat(
            withTiming(1, { duration: 2600, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.System }),
            -1,
            false,
            undefined,
            ReduceMotion.System
        );
        floatOffset.value = withRepeat(
            withSequence(
                withTiming(6, { duration: 2800, easing: Easing.inOut(Easing.sin), reduceMotion: ReduceMotion.System }),
                withTiming(-6, { duration: 2800, easing: Easing.inOut(Easing.sin), reduceMotion: ReduceMotion.System })
            ),
            -1,
            true,
            undefined,
            ReduceMotion.System
        );

        return () => {
            cancelAnimation(rotOuter);
            cancelAnimation(rotInner);
            cancelAnimation(sonarWave);
            cancelAnimation(floatOffset);
        };
    }, [rotOuter, rotInner, sonarWave, floatOffset]);

    const outerRingStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${rotOuter.value}deg` }],
    }));

    const innerRingStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${rotInner.value}deg` }],
    }));

    const sonarStyle = useAnimatedStyle(() => ({
        transform: [{ scale: interpolate(sonarWave.value, [0, 1], [0.6, 2.2]) }],
        opacity: interpolate(sonarWave.value, [0, 0.3, 1], [0.7, 0.35, 0]),
    }));

    const floatStyle1 = useAnimatedStyle(() => ({
        transform: [{ translateY: floatOffset.value }],
    }));

    const floatStyle2 = useAnimatedStyle(() => ({
        transform: [{ translateY: -floatOffset.value * 0.8 }],
    }));

    const stroke = isDark ? 'rgba(56, 189, 248, 0.28)' : 'rgba(37, 99, 235, 0.22)';
    const coreColor = isDark ? '#38BDF8' : '#2563EB';

    return (
        <View pointerEvents="box-none" style={styles.nexusContainer}>
            {/* Ambient Background Glow Blobs */}
            <View
                style={[
                    styles.nexusGlow,
                    {
                        backgroundColor: isDark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(37, 99, 235, 0.1)',
                    },
                ]}
            />

            {/* Sonar Radar Wave */}
            <Animated.View
                style={[
                    styles.sonarWave,
                    { borderColor: isDark ? 'rgba(56, 189, 248, 0.5)' : 'rgba(37, 99, 235, 0.4)' },
                    sonarStyle,
                ]}
            />

            {/* Outer Gyroscopic Ring */}
            <Animated.View style={[styles.orbitRingOuter, { borderColor: stroke }, outerRingStyle]}>
                <View style={[styles.celestialNode, { top: -6, left: 140, backgroundColor: coreColor }]} />
                <View
                    style={[
                        styles.celestialNode,
                        { bottom: 20, right: 30, backgroundColor: isDark ? '#A78BFA' : '#6366F1' },
                    ]}
                />
            </Animated.View>

            {/* Inner Tilted Gyroscopic Ring */}
            <Animated.View style={[styles.orbitRingInner, { borderColor: stroke }, innerRingStyle]}>
                <View
                    style={[
                        styles.celestialNode,
                        { top: 40, right: -4, backgroundColor: isDark ? '#34D399' : '#059669' },
                    ]}
                />
            </Animated.View>

            {/* Center Core: Nexus Hub */}
            <View
                style={[
                    styles.nexusCore,
                    {
                        backgroundColor: isDark ? 'rgba(15, 23, 42, 0.85)' : 'rgba(255, 255, 255, 0.92)',
                        borderColor: isDark ? 'rgba(56, 189, 248, 0.45)' : 'rgba(37, 99, 235, 0.35)',
                    },
                ]}
            >
                <LinearGradient
                    colors={isDark ? ['#1E293B', '#0F172A'] : ['#FFFFFF', '#EFF6FF']}
                    style={StyleSheet.absoluteFill}
                />
                <Feather name="aperture" size={26} color={coreColor} />
            </View>

            {/* Satellite Card 1: Space (Top Right) */}
            <Animated.View style={[styles.satelliteCardWrap, { top: 18, right: 10 }, floatStyle1]}>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Explore Space circle"
                    onPress={() => onSelectCategory('Space')}
                    style={({ hovered }: { hovered?: boolean }) => [
                        styles.satelliteCard,
                        {
                            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.88)' : 'rgba(255, 255, 255, 0.95)',
                            borderColor:
                                selectedCategory === 'Space'
                                    ? coreColor
                                    : hovered
                                    ? isDark
                                        ? 'rgba(56, 189, 248, 0.6)'
                                        : 'rgba(37, 99, 235, 0.5)'
                                    : isDark
                                    ? 'rgba(255, 255, 255, 0.12)'
                                    : 'rgba(0, 0, 0, 0.08)',
                            transform: [{ scale: hovered ? 1.04 : 1 }],
                        },
                    ]}
                >
                    <View
                        style={[
                            styles.satelliteIconBox,
                            { backgroundColor: isDark ? 'rgba(56, 189, 248, 0.15)' : 'rgba(37, 99, 235, 0.1)' },
                        ]}
                    >
                        <Feather name="moon" size={13} color={coreColor} />
                    </View>
                    <View>
                        <Text style={[styles.satelliteTitle, { color: isDark ? '#F1F5F9' : '#0F172A' }]}>Space & Cosmos</Text>
                        <Text style={[styles.satelliteSub, { color: isDark ? '#94A3B8' : '#64748B' }]}>Orbital mechanics</Text>
                    </View>
                </Pressable>
            </Animated.View>

            {/* Satellite Card 2: Engineering (Bottom Left) */}
            <Animated.View style={[styles.satelliteCardWrap, { bottom: 26, left: 0 }, floatStyle2]}>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Explore Engineering circle"
                    onPress={() => onSelectCategory('Engineering')}
                    style={({ hovered }: { hovered?: boolean }) => [
                        styles.satelliteCard,
                        {
                            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.88)' : 'rgba(255, 255, 255, 0.95)',
                            borderColor:
                                selectedCategory === 'Engineering'
                                    ? coreColor
                                    : hovered
                                    ? isDark
                                        ? 'rgba(56, 189, 248, 0.6)'
                                        : 'rgba(37, 99, 235, 0.5)'
                                    : isDark
                                    ? 'rgba(255, 255, 255, 0.12)'
                                    : 'rgba(0, 0, 0, 0.08)',
                            transform: [{ scale: hovered ? 1.04 : 1 }],
                        },
                    ]}
                >
                    <View
                        style={[
                            styles.satelliteIconBox,
                            { backgroundColor: isDark ? 'rgba(167, 139, 250, 0.15)' : 'rgba(99, 102, 241, 0.1)' },
                        ]}
                    >
                        <Feather name="tool" size={13} color={isDark ? '#A78BFA' : '#6366F1'} />
                    </View>
                    <View>
                        <Text style={[styles.satelliteTitle, { color: isDark ? '#F1F5F9' : '#0F172A' }]}>Engineering</Text>
                        <Text style={[styles.satelliteSub, { color: isDark ? '#94A3B8' : '#64748B' }]}>Hardware & systems</Text>
                    </View>
                </Pressable>
            </Animated.View>

            {/* Satellite Card 3: Earth Science (Bottom Right) */}
            <Animated.View style={[styles.satelliteCardWrap, { bottom: 12, right: 6 }, floatStyle1]}>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Explore Our Planet circle"
                    onPress={() => onSelectCategory('Earth Science')}
                    style={({ hovered }: { hovered?: boolean }) => [
                        styles.satelliteCard,
                        {
                            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.88)' : 'rgba(255, 255, 255, 0.95)',
                            borderColor:
                                selectedCategory === 'Earth Science'
                                    ? coreColor
                                    : hovered
                                    ? isDark
                                        ? 'rgba(56, 189, 248, 0.6)'
                                        : 'rgba(37, 99, 235, 0.5)'
                                    : isDark
                                    ? 'rgba(255, 255, 255, 0.12)'
                                    : 'rgba(0, 0, 0, 0.08)',
                            transform: [{ scale: hovered ? 1.04 : 1 }],
                        },
                    ]}
                >
                    <View
                        style={[
                            styles.satelliteIconBox,
                            { backgroundColor: isDark ? 'rgba(52, 211, 153, 0.15)' : 'rgba(5, 150, 105, 0.1)' },
                        ]}
                    >
                        <Feather name="globe" size={13} color={isDark ? '#34D399' : '#059669'} />
                    </View>
                    <View>
                        <Text style={[styles.satelliteTitle, { color: isDark ? '#F1F5F9' : '#0F172A' }]}>Our Planet</Text>
                        <Text style={[styles.satelliteSub, { color: isDark ? '#94A3B8' : '#64748B' }]}>Earth ecosystems</Text>
                    </View>
                </Pressable>
            </Animated.View>

            {/* Bottom HUD Caption */}
            <View
                style={[
                    styles.nexusCaption,
                    {
                        backgroundColor: isDark ? 'rgba(15, 23, 42, 0.85)' : 'rgba(255, 255, 255, 0.92)',
                        borderColor: isDark ? 'rgba(56, 189, 248, 0.25)' : 'rgba(37, 99, 235, 0.2)',
                    },
                ]}
            >
                <Feather name="activity" size={11} color={coreColor} />
                <Text style={[styles.nexusCaptionText, { color: coreColor }]}>
                    LIVE NEXUS · REAL-TIME PERSPECTIVES
                </Text>
            </View>
        </View>
    );
}

export function CircleBanner({
    desktop = false,
    availableWidth,
    creators,
    videos,
    selectedCategory,
    onSelectCategory,
    onSelectVideo,
    onCreateClip,
}: CircleBannerProps) {
    const p = usePalette();
    const [surpriseHovered, setSurpriseHovered] = useState(false);
    const [shareHovered, setShareHovered] = useState(false);

    const isDark = p.isDark;
    const accentCyan = isDark ? '#38BDF8' : '#2563EB';
    const accentIndigo = isDark ? '#818CF8' : '#4F46E5';

    // Random clip surprise handler
    const handleSurpriseMe = () => {
        if (videos && videos.length > 0) {
            const randomIndex = Math.floor(Math.random() * videos.length);
            onSelectVideo(videos[randomIndex]);
        } else {
            // Pick a random category if no videos currently loaded
            const categories = ['Space', 'Engineering', 'Education', 'Earth Science', 'Nature'];
            const randomCat = categories[Math.floor(Math.random() * categories.length)];
            onSelectCategory(randomCat);
        }
    };

    const isWide = availableWidth > 860;

    return (
        <View
            style={[
                styles.container,
                {
                    borderColor: isDark ? 'rgba(217, 228, 255, 0.12)' : 'rgba(37, 99, 235, 0.15)',
                    shadowColor: isDark ? '#000000' : '#2563EB',
                },
                !desktop && styles.containerMobile,
            ]}
        >
            {/* Background Rich Gradient */}
            <LinearGradient
                colors={
                    isDark
                        ? ['#0B101D', '#111827', '#0A0D16']
                        : ['#F6FAFF', '#EBF3FE', '#E0EDFA']
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
            />

            {/* Glowing Accent Mesh Orbs */}
            <View
                pointerEvents="none"
                style={[
                    styles.glowOrbTopRight,
                    {
                        backgroundColor: isDark ? 'rgba(56, 189, 248, 0.18)' : 'rgba(37, 99, 235, 0.12)',
                    },
                ]}
            />
            <View
                pointerEvents="none"
                style={[
                    styles.glowOrbBottomLeft,
                    {
                        backgroundColor: isDark ? 'rgba(99, 102, 241, 0.14)' : 'rgba(99, 102, 241, 0.08)',
                    },
                ]}
            />

            {/* Subtle Tech Corner Accents */}
            <View style={[styles.cornerBracket, styles.bracketTL, { borderColor: isDark ? 'rgba(56, 189, 248, 0.35)' : 'rgba(37, 99, 235, 0.3)' }]} />
            <View style={[styles.cornerBracket, styles.bracketBR, { borderColor: isDark ? 'rgba(56, 189, 248, 0.35)' : 'rgba(37, 99, 235, 0.3)' }]} />

            {/* Inner Content Area */}
            <View style={[styles.contentRow, !isWide && styles.contentColumn]}>
                {/* Left Side: Typography, Badges & Interactive Actions */}
                <View style={[styles.heroCopy, isWide && { maxWidth: '58%' }]}>
                    {/* Top Signal Pill */}
                    <View style={styles.topBadgeRow}>
                        <View
                            style={[
                                styles.livePill,
                                {
                                    backgroundColor: isDark ? 'rgba(56, 189, 248, 0.1)' : 'rgba(37, 99, 235, 0.08)',
                                    borderColor: isDark ? 'rgba(56, 189, 248, 0.25)' : 'rgba(37, 99, 235, 0.18)',
                                },
                            ]}
                        >
                            <PulseBeacon isDark={isDark} />
                            <Text style={[styles.livePillText, { color: accentCyan }]}>
                                CURATED THOUGHT NETWORK
                            </Text>
                        </View>
                        <View
                            style={[
                                styles.versionPill,
                                {
                                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
                                    borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
                                },
                            ]}
                        >
                            <Text style={[styles.versionPillText, { color: p.faint }]}>
                                HIGH SIGNAL ONLY
                            </Text>
                        </View>
                    </View>

                    {/* Punchy Editorial Headline */}
                    <Text
                        style={[
                            styles.headline,
                            {
                                color: isDark ? '#F8FAFC' : '#0F172A',
                                fontSize: desktop ? 44 : 32,
                                lineHeight: desktop ? 48 : 36,
                            },
                        ]}
                    >
                        Good ideas find{' '}
                        <Text
                            style={{
                                color: accentCyan,
                                textShadowColor: isDark ? 'rgba(56, 189, 248, 0.45)' : 'transparent',
                                textShadowRadius: 12,
                            }}
                        >
                            their people.
                        </Text>
                    </Text>

                    {/* Subtitle / Description */}
                    <Text
                        style={[
                            styles.description,
                            {
                                color: isDark ? '#94A3B8' : '#475569',
                                fontSize: desktop ? 13 : 12,
                                lineHeight: desktop ? 21 : 19,
                            },
                        ]}
                    >
                        The anti-noise feed. Follow sharp minds, challenge assumptions, and turn
                        short clips into high-signal conversations.
                    </Text>

                    {/* Quick Topic Sparks Strip */}
                    <View style={styles.topicSparksRow}>
                        {TOPIC_PRESETS.map((preset) => {
                            const isSelected = selectedCategory === preset.value;
                            return (
                                <Pressable
                                    key={preset.label}
                                    accessibilityRole="button"
                                    accessibilityLabel={`Filter by ${preset.label}`}
                                    onPress={() => onSelectCategory(preset.value)}
                                    style={({ hovered }: { hovered?: boolean }) => [
                                        styles.sparkPill,
                                        {
                                            backgroundColor: isSelected
                                                ? isDark
                                                    ? 'rgba(56, 189, 248, 0.22)'
                                                    : 'rgba(37, 99, 235, 0.15)'
                                                : isDark
                                                ? 'rgba(255, 255, 255, 0.04)'
                                                : 'rgba(255, 255, 255, 0.7)',
                                            borderColor: isSelected
                                                ? accentCyan
                                                : hovered
                                                ? isDark
                                                    ? 'rgba(217, 228, 255, 0.25)'
                                                    : 'rgba(37, 99, 235, 0.3)'
                                                : isDark
                                                ? 'rgba(255, 255, 255, 0.08)'
                                                : 'rgba(0, 0, 0, 0.06)',
                                        },
                                    ]}
                                >
                                    <Feather
                                        name={preset.icon}
                                        size={11}
                                        color={isSelected ? accentCyan : isDark ? '#94A3B8' : '#64748B'}
                                    />
                                    <Text
                                        style={[
                                            styles.sparkPillText,
                                            {
                                                color: isSelected
                                                    ? isDark
                                                        ? '#F8FAFC'
                                                        : '#1E3A8A'
                                                    : isDark
                                                    ? '#94A3B8'
                                                    : '#64748B',
                                                fontFamily: isSelected
                                                    ? 'Inter_600SemiBold'
                                                    : 'Inter_500Medium',
                                            },
                                        ]}
                                    >
                                        {preset.label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>

                    {/* Action Buttons & Social Proof */}
                    <View style={styles.actionSection}>
                        <View style={styles.buttonsRow}>
                            {/* Surprise Me (Interactive Random Clip) */}
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel="Surprise me with a random clip"
                                onPress={handleSurpriseMe}
                                onHoverIn={() => setSurpriseHovered(true)}
                                onHoverOut={() => setSurpriseHovered(false)}
                                style={[
                                    styles.surpriseBtn,
                                    {
                                        backgroundColor: accentCyan,
                                        transform: [{ scale: surpriseHovered ? 1.03 : 1 }],
                                        shadowColor: accentCyan,
                                        shadowOpacity: isDark ? 0.35 : 0.2,
                                    },
                                ]}
                            >
                                <Feather name="zap" size={14} color="#FFFFFF" />
                                <Text style={styles.surpriseBtnText}>Surprise me</Text>
                            </Pressable>

                            {/* Share a Clip */}
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel="Share a clip in Circle"
                                onPress={onCreateClip}
                                onHoverIn={() => setShareHovered(true)}
                                onHoverOut={() => setShareHovered(false)}
                                style={[
                                    styles.shareBtn,
                                    {
                                        backgroundColor: isDark
                                            ? 'rgba(255, 255, 255, 0.08)'
                                            : 'rgba(255, 255, 255, 0.85)',
                                        borderColor: isDark
                                            ? 'rgba(255, 255, 255, 0.15)'
                                            : 'rgba(37, 99, 235, 0.2)',
                                        transform: [{ scale: shareHovered ? 1.03 : 1 }],
                                    },
                                ]}
                            >
                                <Feather name="plus" size={14} color={isDark ? '#F1F5F9' : '#1E293B'} />
                                <Text
                                    style={[
                                        styles.shareBtnText,
                                        { color: isDark ? '#F1F5F9' : '#1E293B' },
                                    ]}
                                >
                                    Share perspective
                                </Text>
                            </Pressable>
                        </View>

                        {/* Creator Avatars & Community Pulse Proof */}
                        <View style={styles.creatorsPulse}>
                            <View style={styles.avatarStack}>
                                {creators.slice(0, 3).map((creator, i) => (
                                    <View
                                        key={creator.authorId || i}
                                        style={[
                                            styles.stackedAvatar,
                                            {
                                                marginLeft: i === 0 ? 0 : -9,
                                                borderColor: isDark ? '#0F172A' : '#FFFFFF',
                                            },
                                        ]}
                                    >
                                        {creator.avatarUrl ? (
                                            <Image
                                                source={{ uri: creator.avatarUrl }}
                                                style={styles.avatarImg}
                                            />
                                        ) : (
                                            <View
                                                style={[
                                                    styles.avatarFallback,
                                                    {
                                                        backgroundColor: isDark
                                                            ? '#1E293B'
                                                            : '#E2E8F0',
                                                    },
                                                ]}
                                            >
                                                <Text
                                                    style={[
                                                        styles.avatarInitial,
                                                        { color: accentCyan },
                                                    ]}
                                                >
                                                    {(creator.author || 'C').charAt(0).toUpperCase()}
                                                </Text>
                                            </View>
                                        )}
                                    </View>
                                ))}
                                <View
                                    style={[
                                        styles.stackedAvatar,
                                        styles.plusBadge,
                                        {
                                            marginLeft: -9,
                                            backgroundColor: isDark ? '#1E293B' : '#E2E8F0',
                                            borderColor: isDark ? '#0F172A' : '#FFFFFF',
                                        },
                                    ]}
                                >
                                    <Text style={[styles.plusBadgeText, { color: accentCyan }]}>
                                        +2k
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.pulseCopy}>
                                <Text style={[styles.pulseHeading, { color: isDark ? '#CBD5E1' : '#334155' }]}>
                                    Curated by independent thinkers
                                </Text>
                                <Text style={[styles.pulseSub, { color: isDark ? '#64748B' : '#94A3B8' }]}>
                                    Verified logic & active debates
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Right Side: Futuristic Animated Thought Nexus */}
                {isWide && (
                    <KineticThoughtNexus
                        isDark={isDark}
                        selectedCategory={selectedCategory}
                        onSelectCategory={onSelectCategory}
                    />
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        borderRadius: 24,
        overflow: 'hidden',
        minHeight: 290,
        paddingHorizontal: 32,
        paddingVertical: 28,
        borderWidth: 1,
        position: 'relative',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.1,
        shadowRadius: 28,
        elevation: 6,
    },
    containerMobile: {
        paddingHorizontal: 20,
        paddingVertical: 22,
        minHeight: 260,
    },
    contentRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 2,
    },
    contentColumn: {
        flexDirection: 'column',
        alignItems: 'flex-start',
    },
    heroCopy: {
        zIndex: 3,
        flexShrink: 0,
        width: '100%',
    },
    topBadgeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 14,
        flexWrap: 'wrap',
    },
    livePill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 20,
        borderWidth: 1,
    },
    livePillText: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 9.5,
        letterSpacing: 1.2,
    },
    versionPill: {
        paddingVertical: 4,
        paddingHorizontal: 9,
        borderRadius: 20,
        borderWidth: 1,
    },
    versionPillText: {
        fontFamily: 'Inter_500Medium',
        fontSize: 9,
        letterSpacing: 0.8,
    },
    beaconWrap: {
        width: 10,
        height: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    beaconDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    beaconRing: {
        position: 'absolute',
        width: 10,
        height: 10,
        borderRadius: 5,
        borderWidth: 1,
    },
    headline: {
        fontFamily: 'Outfit_600SemiBold',
        letterSpacing: -1.4,
        marginBottom: 8,
    },
    description: {
        fontFamily: 'Inter_400Regular',
        maxWidth: 510,
        marginBottom: 16,
    },
    topicSparksRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 6,
        marginBottom: 20,
    },
    sparkPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 14,
        borderWidth: 1,
        ...(Platform.OS === 'web' ? { cursor: 'pointer', transition: 'all 0.18s ease' } : {}),
    },
    sparkPillText: {
        fontSize: 10.5,
    },
    actionSection: {
        gap: 16,
    },
    buttonsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        flexWrap: 'wrap',
    },
    surpriseBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 12,
        elevation: 3,
        ...(Platform.OS === 'web' ? { cursor: 'pointer', transition: 'all 0.18s ease' } : {}),
    },
    surpriseBtnText: {
        color: '#FFFFFF',
        fontFamily: 'Inter_600SemiBold',
        fontSize: 12,
        letterSpacing: -0.2,
    },
    shareBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1,
        ...(Platform.OS === 'web' ? { cursor: 'pointer', transition: 'all 0.18s ease' } : {}),
    },
    shareBtnText: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 12,
        letterSpacing: -0.2,
    },
    creatorsPulse: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginTop: 2,
    },
    avatarStack: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    stackedAvatar: {
        width: 26,
        height: 26,
        borderRadius: 13,
        borderWidth: 2,
        overflow: 'hidden',
    },
    avatarImg: {
        width: '100%',
        height: '100%',
    },
    avatarFallback: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarInitial: {
        fontSize: 11,
        fontFamily: 'Inter_600SemiBold',
    },
    plusBadge: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    plusBadgeText: {
        fontSize: 8,
        fontFamily: 'Inter_600SemiBold',
    },
    pulseCopy: {
        gap: 1,
    },
    pulseHeading: {
        fontFamily: 'Inter_500Medium',
        fontSize: 10.5,
    },
    pulseSub: {
        fontFamily: 'Inter_400Regular',
        fontSize: 9.5,
    },

    /* Kinetic Thought Nexus Styles */
    nexusContainer: {
        width: 330,
        height: 250,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    nexusGlow: {
        position: 'absolute',
        width: 220,
        height: 220,
        borderRadius: 110,
        ...(Platform.OS === 'web' ? { filter: 'blur(45px)' } : { opacity: 0.6 }),
    },
    sonarWave: {
        position: 'absolute',
        width: 140,
        height: 140,
        borderRadius: 70,
        borderWidth: 1.5,
    },
    orbitRingOuter: {
        position: 'absolute',
        width: 260,
        height: 140,
        borderRadius: 130,
        borderWidth: 1.2,
        transform: [{ rotate: '25deg' }],
    },
    orbitRingInner: {
        position: 'absolute',
        width: 210,
        height: 110,
        borderRadius: 105,
        borderWidth: 1.2,
        transform: [{ rotate: '-35deg' }],
    },
    celestialNode: {
        position: 'absolute',
        width: 10,
        height: 10,
        borderRadius: 5,
        shadowColor: '#38BDF8',
        shadowOpacity: 0.8,
        shadowRadius: 8,
    },
    nexusCore: {
        width: 58,
        height: 58,
        borderRadius: 29,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        zIndex: 5,
        shadowColor: '#38BDF8',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 16,
    },
    satelliteCardWrap: {
        position: 'absolute',
        zIndex: 10,
    },
    satelliteCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 10,
        paddingVertical: 7,
        borderRadius: 12,
        borderWidth: 1,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 10,
        elevation: 3,
        ...(Platform.OS === 'web' ? { cursor: 'pointer', transition: 'all 0.2s ease' } : {}),
    },
    satelliteIconBox: {
        width: 24,
        height: 24,
        borderRadius: 7,
        alignItems: 'center',
        justifyContent: 'center',
    },
    satelliteTitle: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 10.5,
        lineHeight: 13,
    },
    satelliteSub: {
        fontFamily: 'Inter_400Regular',
        fontSize: 8.5,
        lineHeight: 11,
    },
    nexusCaption: {
        position: 'absolute',
        bottom: -2,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 14,
        borderWidth: 1,
        zIndex: 12,
    },
    nexusCaptionText: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 8.5,
        letterSpacing: 0.9,
    },

    /* Ambient Glow Blobs */
    glowOrbTopRight: {
        position: 'absolute',
        top: -40,
        right: -40,
        width: 280,
        height: 280,
        borderRadius: 140,
        ...(Platform.OS === 'web' ? { filter: 'blur(55px)' } : { opacity: 0.5 }),
    },
    glowOrbBottomLeft: {
        position: 'absolute',
        bottom: -50,
        left: -30,
        width: 240,
        height: 240,
        borderRadius: 120,
        ...(Platform.OS === 'web' ? { filter: 'blur(50px)' } : { opacity: 0.5 }),
    },

    /* Tech Corner Brackets */
    cornerBracket: {
        position: 'absolute',
        width: 14,
        height: 14,
        borderWidth: 2,
    },
    bracketTL: {
        top: 10,
        left: 10,
        borderBottomWidth: 0,
        borderRightWidth: 0,
    },
    bracketBR: {
        bottom: 10,
        right: 10,
        borderTopWidth: 0,
        borderLeftWidth: 0,
    },
});
