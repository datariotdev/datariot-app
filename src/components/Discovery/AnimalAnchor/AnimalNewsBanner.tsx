import React from 'react';
import {
    Pressable,
    StyleSheet,
    Text,
    View,
    useWindowDimensions,
} from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { usePalette } from '../../../design-system/palette';
import { AnimalAvatar } from './AnimalAvatar';
import {
    ANIMAL_PROFILES,
    type AnimalId,
} from './animalNewsData';
import { useAnimalSpeech } from './useAnimalSpeech';

const ANIMALS_LIST: AnimalId[] = ['capybara', 'cat', 'peacock', 'chicken'];

export interface AnimalNewsBannerProps {
    onSwitchToDebate?: () => void;
}

export function AnimalNewsBanner({ onSwitchToDebate }: AnimalNewsBannerProps) {
    const p = usePalette();
    const { width } = useWindowDimensions();
    const isNarrow = width < 720;

    const {
        animal,
        setAnimal,
        story,
        storyIndex,
        totalStories,
        isPlaying,
        isSpeaking,
        mouthOpen,
        isBlinking,
        speechEnabled,
        toggleSpeech,
        play,
        pause,
        nextStory,
    } = useAnimalSpeech('capybara');

    const profile = ANIMAL_PROFILES[animal];
    const cardBg = p.isDark ? '#141E2E' : '#EEF4FD';
    const activeChipBg = p.isDark ? '#263750' : '#FFFFFF';
    const borderCol = p.isDark ? 'rgba(217, 228, 255, 0.12)' : 'rgba(30, 58, 138, 0.1)';

    return (
        <View
            style={[
                styles.container,
                {
                    backgroundColor: cardBg,
                    borderColor: borderCol,
                },
            ]}
        >
            {/* Top Bar: Live on-air indicator & Animal Selector */}
            <View style={styles.topBar}>
                <View style={styles.liveBadge}>
                    <View style={styles.liveDot} />
                    <Text style={styles.liveText}>В ЭФИРЕ</Text>
                    <Text style={[styles.channelText, { color: p.sub }]}>· REAL-TIME AI NEWS</Text>
                </View>

                {/* Animal Switcher Chips */}
                <View style={styles.animalSelector}>
                    {ANIMALS_LIST.map((id) => {
                        const item = ANIMAL_PROFILES[id];
                        const isSelected = id === animal;
                        return (
                            <Pressable
                                key={id}
                                accessibilityRole="button"
                                accessibilityLabel={`Выбрать ведущего: ${item.name}`}
                                onPress={() => setAnimal(id)}
                                style={({ pressed }) => [
                                    styles.animalChip,
                                    {
                                        backgroundColor: isSelected ? activeChipBg : 'transparent',
                                        borderColor: isSelected ? profile.accentColor : 'transparent',
                                        opacity: pressed ? 0.75 : 1,
                                    },
                                ]}
                            >
                                <Text style={styles.chipEmoji}>{item.emoji}</Text>
                                {!isNarrow && (
                                    <Text
                                        style={[
                                            styles.chipName,
                                            {
                                                color: isSelected ? p.text : p.sub,
                                                fontFamily: isSelected ? p.fonts.semibold : p.fonts.regular,
                                            },
                                        ]}
                                    >
                                        {item.name}
                                    </Text>
                                )}
                            </Pressable>
                        );
                    })}
                </View>

                {onSwitchToDebate && (
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Переключиться на дискуссию дня"
                        onPress={onSwitchToDebate}
                        style={({ pressed }) => [
                            styles.switchModeButton,
                            { backgroundColor: p.cardHigh, opacity: pressed ? 0.7 : 1 },
                        ]}
                    >
                        <Feather name="message-square" size={12} color={p.sub} />
                        <Text style={[styles.switchModeText, { color: p.sub }]}>Дискуссия</Text>
                    </Pressable>
                )}
            </View>

            {/* Main Stage: News Content & Animated Character Rig */}
            <View style={[styles.mainStage, isNarrow && styles.mainStageNarrow]}>
                {/* News Copy */}
                <View style={styles.newsContent}>
                    <View style={styles.categoryRow}>
                        <View style={[styles.categoryTag, { backgroundColor: profile.glowColor }]}>
                            <Text style={[styles.categoryText, { color: profile.accentColor }]}>
                                {story.category}
                            </Text>
                        </View>
                        <Text style={[styles.timeText, { color: p.sub }]}>{story.time}</Text>
                        <Text style={[styles.sourceText, { color: p.sub }]}>· {story.source}</Text>
                    </View>

                    <Text
                        accessibilityRole="header"
                        aria-level={2}
                        style={[
                            styles.headline,
                            {
                                color: p.text,
                                fontFamily: p.fonts.semibold,
                            },
                        ]}
                    >
                        {story.headline}
                    </Text>

                    <Text
                        style={[
                            styles.summary,
                            {
                                color: p.sub,
                                fontFamily: p.fonts.regular,
                            },
                        ]}
                    >
                        {story.summary}
                    </Text>

                    {/* Commentary Box from currently speaking animal */}
                    <View
                        style={[
                            styles.commentaryBox,
                            {
                                borderColor: profile.accentColor,
                                backgroundColor: p.isDark ? '#1C2B3F' : '#F7FAFF',
                            },
                        ]}
                    >
                        <Text style={styles.commentaryEmoji}>{profile.emoji}</Text>
                        <View style={{ flex: 1, gap: 2 }}>
                            <Text style={[styles.commentaryAuthor, { color: profile.accentColor }]}>
                                {profile.name} ({profile.badge})
                            </Text>
                            <Text style={[styles.commentaryText, { color: p.text }]}>
                                «{story.commentary[animal]}»
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Animated Character Avatar */}
                <View style={styles.avatarStation}>
                    <View
                        style={[
                            styles.avatarHalo,
                            {
                                borderColor: isSpeaking ? profile.accentColor : 'transparent',
                                backgroundColor: p.isDark ? '#182538' : '#DFECFC',
                            },
                        ]}
                    >
                        <AnimalAvatar
                            animal={animal}
                            size={isNarrow ? 120 : 155}
                            isSpeaking={isSpeaking}
                            mouthOpen={mouthOpen}
                            isBlinking={isBlinking}
                        />
                    </View>

                    {/* Anchor Plate */}
                    <View style={[styles.anchorPlate, { backgroundColor: p.cardHigh }]}>
                        <View style={[styles.speakingDot, { backgroundColor: isSpeaking ? '#22C55E' : '#94A3B8' }]} />
                        <Text style={[styles.anchorPlateText, { color: p.text }]}>
                            {profile.name} · {isSpeaking ? 'Говорит…' : 'В эфире'}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Bottom Controls Bar */}
            <View style={styles.bottomBar}>
                <View style={styles.controlsLeft}>
                    {/* Play/Pause Button */}
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={isPlaying ? 'Остановить воспроизведение' : 'Слушать выпуск'}
                        onPress={isPlaying ? pause : play}
                        style={({ pressed }) => [
                            styles.playButton,
                            {
                                backgroundColor: isPlaying
                                    ? (p.isDark ? '#334155' : '#E2E8F0')
                                    : (p.isDark ? '#D9E4FF' : '#1E293B'),
                                opacity: pressed ? 0.78 : 1,
                            },
                        ]}
                    >
                        <Ionicons
                            name={isPlaying ? 'pause' : 'play'}
                            size={16}
                            color={isPlaying ? p.text : (p.isDark ? '#0F172A' : '#FFFFFF')}
                        />
                        <Text
                            style={[
                                styles.playButtonText,
                                {
                                    color: isPlaying ? p.text : (p.isDark ? '#0F172A' : '#FFFFFF'),
                                    fontFamily: p.fonts.medium,
                                },
                            ]}
                        >
                            {isPlaying ? 'Пауза' : 'Слушать выпуск'}
                        </Text>
                    </Pressable>

                    {/* Next Story Button */}
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Следующая новость"
                        onPress={nextStory}
                        style={({ pressed }) => [
                            styles.nextButton,
                            {
                                backgroundColor: p.cardHigh,
                                borderColor: borderCol,
                                opacity: pressed ? 0.7 : 1,
                            },
                        ]}
                    >
                        <Text style={[styles.nextButtonText, { color: p.text, fontFamily: p.fonts.regular }]}>
                            Следующая новость
                        </Text>
                        <Feather name="arrow-right" size={14} color={p.sub} />
                    </Pressable>
                </View>

                {/* Story counter & Mute Toggle */}
                <View style={styles.controlsRight}>
                    <Text style={[styles.counterText, { color: p.sub }]}>
                        {storyIndex + 1} из {totalStories}
                    </Text>

                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={speechEnabled ? 'Отключить звук' : 'Включить звук'}
                        onPress={toggleSpeech}
                        style={({ pressed }) => [
                            styles.soundToggle,
                            {
                                backgroundColor: speechEnabled ? profile.glowColor : p.cardHigh,
                                opacity: pressed ? 0.7 : 1,
                            },
                        ]}
                    >
                        <Feather
                            name={speechEnabled ? 'volume-2' : 'volume-x'}
                            size={15}
                            color={speechEnabled ? profile.accentColor : p.sub}
                        />
                    </Pressable>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 2,
        flexBasis: 480,
        minWidth: 0,
        padding: 22,
        borderRadius: 22,
        borderWidth: 1,
        gap: 18,
        justifyContent: 'space-between',
        boxShadow: '0 8px 30px rgba(0,0,0,0.06)',
    },
    topBar: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
    },
    liveBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
    },
    liveDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#EF4444',
    },
    liveText: {
        color: '#EF4444',
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 0.8,
    },
    channelText: {
        fontSize: 11,
        fontWeight: '600',
        letterSpacing: 0.5,
    },
    animalSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        padding: 3,
        backgroundColor: 'rgba(0,0,0,0.04)',
        borderRadius: 14,
    },
    animalChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 10,
        borderWidth: 1,
    },
    switchModeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 10,
    },
    switchModeText: {
        fontSize: 11,
        fontWeight: '500',
    },
    chipEmoji: {
        fontSize: 15,
    },
    chipName: {
        fontSize: 12,
    },
    mainStage: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 24,
    },
    mainStageNarrow: {
        flexDirection: 'column-reverse',
        alignItems: 'stretch',
    },
    newsContent: {
        flex: 1,
        minWidth: 0,
        gap: 10,
    },
    categoryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
    },
    categoryTag: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    categoryText: {
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 0.8,
    },
    timeText: {
        fontSize: 11,
    },
    sourceText: {
        fontSize: 11,
    },
    headline: {
        fontSize: 22,
        lineHeight: 28,
        letterSpacing: -0.6,
    },
    summary: {
        fontSize: 13,
        lineHeight: 20,
    },
    commentaryBox: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 10,
        padding: 12,
        borderRadius: 12,
        borderLeftWidth: 3,
        marginTop: 4,
    },
    commentaryEmoji: {
        fontSize: 20,
        marginTop: 2,
    },
    commentaryAuthor: {
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
    commentaryText: {
        fontSize: 12,
        lineHeight: 18,
        fontStyle: 'italic',
    },
    avatarStation: {
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
    },
    avatarHalo: {
        padding: 8,
        borderRadius: 9999,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    anchorPlate: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    speakingDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    anchorPlateText: {
        fontSize: 11,
        fontWeight: '600',
    },
    bottomBar: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 14,
        paddingTop: 4,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: 'rgba(0,0,0,0.06)',
    },
    controlsLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    playButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
    },
    playButtonText: {
        fontSize: 13,
    },
    nextButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1,
    },
    nextButtonText: {
        fontSize: 12,
    },
    controlsRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    counterText: {
        fontSize: 12,
    },
    soundToggle: {
        width: 34,
        height: 34,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
