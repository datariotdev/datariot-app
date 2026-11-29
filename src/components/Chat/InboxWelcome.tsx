import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { usePalette } from '../../design-system/palette';

const starters = ['Saw this and thought of you.', 'How did you make that clip?'];

export function InboxWelcome({ signedIn, onCompose, onDiscover }: {
    signedIn: boolean;
    onCompose: (draft?: string) => void;
    onDiscover: () => void;
}) {
    const p = usePalette();
    const ice = p.isDark ? '#253850' : '#E7F0FD';
    const blue = p.isDark ? '#C1D8F4' : '#34577D';

    return (
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <View style={styles.content}>
                <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden style={styles.illustration}>
                    <View style={[styles.orbit, { borderColor: p.border }]} />
                    <View style={[styles.backBubble, { backgroundColor: p.cardHigh, borderColor: p.border }]}>
                        <Feather name="play" size={19} color={blue} />
                        <View style={styles.clipLines}>
                            <View style={[styles.line, { backgroundColor: p.isDark ? '#61748D' : '#C0D2E8' }]} />
                            <View style={[styles.shortLine, { backgroundColor: p.isDark ? '#445269' : '#D6E2F1' }]} />
                        </View>
                    </View>
                    <View style={[styles.frontBubble, { backgroundColor: ice, borderColor: p.card }]}>
                        <Feather name="message-circle" size={23} color={blue} />
                        <Text style={[styles.bubbleText, { color: blue }]}>This made me think of you.</Text>
                    </View>
                    <View style={[styles.spark, { backgroundColor: p.text }]}>
                        <Feather name="arrow-up-right" size={17} color={p.card} />
                    </View>
                </View>

                <Text style={[styles.eyebrow, { color: blue }]}>A CLIP IS JUST THE BEGINNING</Text>
                <Text accessibilityRole="header" aria-level={2} style={[styles.title, { color: p.text }]}>
                    Some things are{'\n'}better shared.
                </Text>
                <Text style={[styles.description, { color: p.sub }]}>
                    Send a friend something worth watching.{'\n'}Ask a creator how they made it. Start with a hello.
                </Text>

                <View style={styles.actions}>
                    <Pressable accessibilityRole="button" onPress={() => onCompose()}
                        style={({ pressed }) => [styles.primary, { backgroundColor: p.text, opacity: pressed ? 0.8 : 1 }]}>
                        <Feather name={signedIn ? 'edit-3' : 'log-in'} size={17} color={p.card} />
                        <Text style={[styles.primaryText, { color: p.card }]}>{signedIn ? 'Find a friend' : 'Sign in to say hello'}</Text>
                        <Feather name="arrow-right" size={17} color={p.card} />
                    </Pressable>
                    <Pressable accessibilityRole="button" onPress={onDiscover}
                        style={({ pressed }) => [styles.secondary, { backgroundColor: pressed ? ice : 'transparent' }]}>
                        <Text style={[styles.secondaryText, { color: blue }]}>Discover people</Text>
                        <Feather name="arrow-up-right" size={15} color={blue} />
                    </Pressable>
                </View>

                {signedIn && (
                    <View style={[styles.starters, { borderTopColor: p.border }]}>
                        <Text style={[styles.starterLabel, { color: p.sub }]}>Not sure what to say? Try one.</Text>
                        <View style={styles.starterOptions}>
                            {starters.map(draft => (
                                <Pressable key={draft} accessibilityRole="button" accessibilityLabel={`Choose a recipient for: ${draft}`}
                                    onPress={() => onCompose(draft)}
                                    style={({ pressed }) => [styles.starter, { borderColor: p.border, backgroundColor: pressed ? ice : p.card }]}>
                                    <Text style={[styles.starterText, { color: p.text }]}>{draft}</Text>
                                    <Feather name="plus" size={14} color={blue} />
                                </Pressable>
                            ))}
                        </View>
                    </View>
                )}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    scroll: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 22, paddingTop: 30, paddingBottom: 48 },
    content: { width: '100%', maxWidth: 580, alignItems: 'center' },
    illustration: { width: 290, height: 157, marginBottom: 24, alignItems: 'center', justifyContent: 'center' },
    orbit: { position: 'absolute', width: 145, height: 145, borderRadius: 73, borderWidth: 1, transform: [{ rotate: '-18deg' }] },
    backBubble: { position: 'absolute', top: 18, left: 46, width: 164, height: 62, borderRadius: 17, borderWidth: 1, flexDirection: 'row', gap: 15, alignItems: 'center', paddingHorizontal: 18, transform: [{ rotate: '-8deg' }] },
    clipLines: { gap: 8 },
    line: { width: 73, height: 6, borderRadius: 3 },
    shortLine: { width: 47, height: 6, borderRadius: 3 },
    frontBubble: { position: 'absolute', bottom: 21, right: 2, minHeight: 59, borderRadius: 18, borderBottomLeftRadius: 5, borderWidth: 3, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', gap: 10, transform: [{ rotate: '3deg' }] },
    bubbleText: { fontFamily: 'Inter_500Medium', fontSize: 11 },
    spark: { position: 'absolute', top: 13, right: 26, width: 31, height: 31, borderRadius: 12, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '12deg' }] },
    eyebrow: { fontFamily: 'Inter_600SemiBold', fontSize: 10, letterSpacing: 1.65, textAlign: 'center', marginBottom: 14 },
    title: { fontFamily: 'Outfit_600SemiBold', fontSize: 42, lineHeight: 46, letterSpacing: -1.5, textAlign: 'center' },
    description: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 23, textAlign: 'center', marginTop: 15, maxWidth: 410 },
    actions: { alignItems: 'center', marginTop: 26, gap: 7 },
    primary: { minHeight: 49, paddingHorizontal: 21, borderRadius: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
    primaryText: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
    secondary: { minHeight: 44, paddingHorizontal: 14, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 6 },
    secondaryText: { fontFamily: 'Inter_500Medium', fontSize: 12 },
    starters: { width: '100%', borderTopWidth: 1, paddingTop: 22, marginTop: 27, gap: 13, alignItems: 'center' },
    starterLabel: { fontFamily: 'Inter_400Regular', fontSize: 12 },
    starterOptions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
    starter: { minHeight: 44, paddingHorizontal: 13, paddingVertical: 10, borderRadius: 13, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 10, maxWidth: '100%' },
    starterText: { flexShrink: 1, fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 18 },
});
