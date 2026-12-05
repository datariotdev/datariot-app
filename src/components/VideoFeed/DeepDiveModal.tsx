/** @jsxImportSource react */
import React, { useEffect, useRef, useState } from 'react';
import {
    AccessibilityInfo,
    ActivityIndicator,
    Animated,
    Easing,
    FlatList,
    KeyboardAvoidingView,
    Linking,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    useWindowDimensions,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { WebView } from 'react-native-webview';
import { usePalette } from '../../design-system/palette';
import { OrvelisMark } from '../UI/OrvelisMark';
import {
    askAboutClip,
    chatWithVideo,
    ClipAnalysis,
    DeepDiveMessage,
    getClipAnalysis,
    OrvelisError,
    orvelisErrorMessage,
    VideoAction,
} from '../../lib/ai/client';

type Tab = 'understand' | 'examine' | 'ask';
interface Props {
    visible: boolean;
    video: { id: string; title?: string } | null;
    onClose: () => void;
    seconds?: number;
    onSeek?: (seconds: number) => void;
}

const stamp = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;

const reasoningMeta: Record<ClipAnalysis['reasoning'], { label: string; icon: keyof typeof Ionicons.glyphMap; tone: 'emerald' | 'amber' | 'blue' | 'neutral' }> = {
    supported_in_clip: { label: 'Evidence shown in clip', icon: 'checkmark-circle-outline', tone: 'emerald' },
    needs_context: { label: 'Needs external context', icon: 'alert-circle-outline', tone: 'amber' },
    opinion: { label: 'Opinion or interpretation', icon: 'chatbubble-outline', tone: 'blue' },
    no_checkable_claim: { label: 'No factual claim to check', icon: 'remove-circle-outline', tone: 'neutral' },
};

const tabs: { value: Tab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { value: 'understand', label: 'Summary', icon: 'document-text-outline' },
    { value: 'examine', label: 'Claims', icon: 'shield-checkmark-outline' },
    { value: 'ask', label: 'Ask', icon: 'chatbubble-ellipses-outline' },
];

const starterQuestions = [
    'What is the main argument and evidence here?',
    'What context or counter-arguments are missing?',
    'Help me outline a 30-second video reply.',
];

const contextStarters = [
    { icon: 'document-text-outline' as const, title: 'Break down a thesis', prompt: 'Explain and break down this point: ' },
    { icon: 'shield-checkmark-outline' as const, title: 'Fact-check a claim', prompt: 'Verify this claim made in the clip: ' },
];

const isUnfilledStarter = (value: string) => contextStarters.some(({ prompt }) => prompt.trim() === value.trim());

const LOADING_STAGES = [
    'Listening to audio & reading frames…',
    'Mapping claims & key moments…',
    'Checking context & structuring notes…',
];

function useThemeColors() {
    const p = usePalette();
    return {
        ...p,
        onAccent: p.isDark ? '#07080C' : '#FFFFFF',
        sheetBg: p.isDark ? '#0D1017' : '#FFFFFF',
        surface: p.isDark ? '#141824' : '#F4F6FA',
        surfaceAlt: p.isDark ? '#181E2E' : '#F8FAFD',
        raised: p.isDark ? '#1E2538' : '#FFFFFF',
        inkSoft: p.isDark ? 'rgba(241, 242, 245, 0.78)' : 'rgba(7, 8, 12, 0.78)',
        blue: p.isDark ? '#8FB8FF' : '#2563EB',
        blueBg: p.isDark ? 'rgba(143, 184, 255, 0.12)' : 'rgba(37, 99, 235, 0.08)',
        blueBorder: p.isDark ? 'rgba(143, 184, 255, 0.22)' : 'rgba(37, 99, 235, 0.16)',
        emerald: p.isDark ? '#34D399' : '#059669',
        emeraldBg: p.isDark ? 'rgba(52, 211, 153, 0.12)' : 'rgba(5, 150, 105, 0.09)',
        amber: p.isDark ? '#FBBF24' : '#D97706',
        amberBg: p.isDark ? 'rgba(251, 191, 36, 0.12)' : 'rgba(217, 119, 6, 0.09)',
        rose: p.isDark ? '#FB7185' : '#E11D48',
        roseBg: p.isDark ? 'rgba(251, 113, 133, 0.12)' : 'rgba(225, 29, 72, 0.09)',
        skeleton: p.isDark ? 'rgba(217, 228, 255, 0.09)' : 'rgba(15, 23, 42, 0.07)',
        skeletonStrong: p.isDark ? 'rgba(217, 228, 255, 0.14)' : 'rgba(15, 23, 42, 0.11)',
    };
}

type Colors = ReturnType<typeof useThemeColors>;

function SkeletonBar({
    width,
    height = 12,
    radius = 6,
    pulse,
    color,
}: {
    width: number | `${number}%`;
    height?: number;
    radius?: number;
    pulse: Animated.Value;
    color: string;
}) {
    return (
        <Animated.View
            style={{
                width,
                height,
                borderRadius: radius,
                backgroundColor: color,
                opacity: pulse,
            }}
        />
    );
}

function AnalysisSkeleton({
    tab,
    moment,
    colors: c,
    onJumpToAsk,
}: {
    tab: Tab;
    moment: number;
    colors: Colors;
    onJumpToAsk: () => void;
}) {
    const pulse = useRef(new Animated.Value(0.55)).current;
    const [elapsed, setElapsed] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => setElapsed(s => s + 1), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        let alive = true;
        let animation: Animated.CompositeAnimation | undefined;
        const update = (reduced: boolean) => {
            animation?.stop();
            pulse.setValue(0.65);
            if (!reduced && alive) {
                animation = Animated.loop(
                    Animated.sequence([
                        Animated.timing(pulse, { toValue: 1, duration: 850, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
                        Animated.timing(pulse, { toValue: 0.45, duration: 850, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
                    ])
                );
                animation.start();
            }
        };
        AccessibilityInfo.isReduceMotionEnabled().then(v => { if (alive) update(v); }).catch(() => {});
        const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', update);
        return () => {
            alive = false;
            animation?.stop();
            sub.remove();
        };
    }, [pulse]);

    const stageText = elapsed < 3 ? LOADING_STAGES[0] : elapsed < 7 ? LOADING_STAGES[1] : LOADING_STAGES[2];

    return (
        <View style={styles.skeletonContainer}>
            {/* Compact inline progress strip matching the real app surface */}
            <View
                accessibilityLiveRegion="polite"
                style={[styles.statusStrip, { backgroundColor: c.surface, borderColor: c.border }]}
            >
                <View style={[styles.statusDot, { backgroundColor: c.blue }]} />
                <Text style={[styles.statusText, { color: c.text, fontFamily: c.fonts.medium }]} numberOfLines={1}>
                    {stageText}
                </Text>
                <Text style={[styles.statusTimer, { color: c.faint, fontFamily: c.fonts.mono }]}>
                    {stamp(elapsed)}
                </Text>
                <ActivityIndicator size="small" color={c.blue} />
            </View>

            {/* Realistic content skeleton matching the target tab */}
            {tab === 'examine' ? (
                <View style={styles.skeletonGroup}>
                    <SkeletonBar width={150} height={26} radius={99} pulse={pulse} color={c.skeletonStrong} />
                    <View style={[styles.cardBlock, { backgroundColor: c.surfaceAlt, borderColor: c.border }]}>
                        <Text style={[styles.sectionLabel, { color: c.faint, fontFamily: c.fonts.tech }]}>MAIN CLAIM</Text>
                        <SkeletonBar width="96%" height={15} pulse={pulse} color={c.skeletonStrong} />
                        <SkeletonBar width="72%" height={15} pulse={pulse} color={c.skeletonStrong} />
                    </View>
                    <View style={[styles.cardBlock, { backgroundColor: c.surfaceAlt, borderColor: c.border }]}>
                        <Text style={[styles.sectionLabel, { color: c.faint, fontFamily: c.fonts.tech }]}>EVIDENCE IN CLIP</Text>
                        <SkeletonBar width="100%" height={12} pulse={pulse} color={c.skeleton} />
                        <SkeletonBar width="88%" height={12} pulse={pulse} color={c.skeleton} />
                        <SkeletonBar width="60%" height={12} pulse={pulse} color={c.skeleton} />
                    </View>
                    <View style={[styles.cardBlock, { backgroundColor: c.surfaceAlt, borderColor: c.border }]}>
                        <Text style={[styles.sectionLabel, { color: c.faint, fontFamily: c.fonts.tech }]}>MISSING CONTEXT</Text>
                        <SkeletonBar width="92%" height={12} pulse={pulse} color={c.skeleton} />
                        <SkeletonBar width="76%" height={12} pulse={pulse} color={c.skeleton} />
                    </View>
                </View>
            ) : (
                <View style={styles.skeletonGroup}>
                    <View style={styles.skeletonLines}>
                        <Text style={[styles.sectionLabel, { color: c.faint, fontFamily: c.fonts.tech }]}>SUMMARY</Text>
                        <SkeletonBar width="100%" height={13} pulse={pulse} color={c.skeletonStrong} />
                        <SkeletonBar width="94%" height={13} pulse={pulse} color={c.skeletonStrong} />
                        <SkeletonBar width="66%" height={13} pulse={pulse} color={c.skeletonStrong} />
                    </View>

                    <View style={[styles.cardBlock, { backgroundColor: c.blueBg, borderColor: c.blueBorder }]}>
                        <Text style={[styles.sectionLabel, { color: c.blue, fontFamily: c.fonts.tech }]}>TAKEAWAY</Text>
                        <SkeletonBar width="92%" height={12} pulse={pulse} color={c.skeletonStrong} />
                        <SkeletonBar width="58%" height={12} pulse={pulse} color={c.skeleton} />
                    </View>

                    <View style={styles.skeletonChips}>
                        <SkeletonBar width={104} height={34} radius={10} pulse={pulse} color={c.skeleton} />
                        <SkeletonBar width={108} height={34} radius={10} pulse={pulse} color={c.skeleton} />
                        <SkeletonBar width={96} height={34} radius={10} pulse={pulse} color={c.skeleton} />
                    </View>

                    <View style={styles.skeletonMoments}>
                        <Text style={[styles.sectionLabel, { color: c.faint, fontFamily: c.fonts.tech }]}>TIMELINE</Text>
                        {[0, 1, 2].map(i => (
                            <View key={i} style={[styles.momentSkeletonRow, { borderColor: c.border }]}>
                                <SkeletonBar width={44} height={26} radius={8} pulse={pulse} color={c.skeletonStrong} />
                                <View style={{ flex: 1, gap: 7 }}>
                                    <SkeletonBar width={58} height={9} radius={4} pulse={pulse} color={c.skeleton} />
                                    <SkeletonBar width={i === 1 ? '86%' : '96%'} height={12} pulse={pulse} color={c.skeletonStrong} />
                                </View>
                            </View>
                        ))}
                    </View>
                </View>
            )}

            {/* Useful shortcut while loading instead of dead promotional rows */}
            <Pressable
                onPress={onJumpToAsk}
                accessibilityRole="button"
                style={({ pressed }) => [
                    styles.waitShortcut,
                    { backgroundColor: c.surface, borderColor: c.border, opacity: pressed ? 0.72 : 1 },
                ]}
            >
                <Ionicons name="chatbubble-ellipses-outline" size={16} color={c.blue} />
                <Text style={[styles.waitShortcutText, { color: c.text, fontFamily: c.fonts.medium }]}>
                    Ask about {stamp(moment)} while analysis finishes
                </Text>
                <Ionicons name="arrow-forward" size={15} color={c.sub} />
            </Pressable>
        </View>
    );
}

function AnalysisRecovery({
    error,
    unsupported,
    signIn,
    colors: c,
    onRetry,
    onDescribe,
    onClose,
}: {
    error: string;
    unsupported: boolean;
    signIn: boolean;
    colors: Colors;
    onRetry: () => void;
    onDescribe: (prompt?: string) => void;
    onClose: () => void;
}) {
    const title = signIn
        ? 'Sign in to analyze clips'
        : unsupported
            ? 'Video format not supported'
            : 'Analysis could not finish';

    return (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            <View style={[styles.recoveryCard, { backgroundColor: c.surface, borderColor: c.border }]} accessibilityRole="alert">
                <View style={[styles.recoveryIconWrap, { backgroundColor: c.blueBg, borderColor: c.blueBorder }]}>
                    <Ionicons
                        name={signIn ? 'lock-closed-outline' : unsupported ? 'film-outline' : 'alert-circle-outline'}
                        size={20}
                        color={c.blue}
                    />
                </View>
                <Text style={[styles.recoveryTitle, { color: c.text, fontFamily: c.fonts.semibold }]}>{title}</Text>
                <Text style={[styles.body, { color: c.sub, fontFamily: c.fonts.regular }]}>
                    {signIn ? error : unsupported ? 'Live clip scanning does not support this video format yet, but you can still query it manually.' : error}
                </Text>
                <View style={styles.recoveryActions}>
                    <Pressable
                        accessibilityRole="button"
                        onPress={onRetry}
                        style={({ pressed }) => [
                            styles.primaryBtn,
                            { backgroundColor: c.accent, opacity: pressed ? 0.8 : 1 },
                        ]}
                    >
                        <Ionicons name={signIn ? 'log-in-outline' : 'refresh-outline'} size={16} color={c.onAccent} />
                        <Text style={[styles.primaryBtnText, { color: c.onAccent, fontFamily: c.fonts.semibold }]}>
                            {signIn ? 'Sign in' : 'Try again'}
                        </Text>
                    </Pressable>
                    {!signIn ? (
                        <Pressable
                            accessibilityRole="button"
                            onPress={() => onDescribe()}
                            style={({ pressed }) => [
                                styles.secondaryBtn,
                                { backgroundColor: c.raised, borderColor: c.border, opacity: pressed ? 0.72 : 1 },
                            ]}
                        >
                            <Text style={[styles.secondaryBtnText, { color: c.text, fontFamily: c.fonts.medium }]}>
                                Ask manually
                            </Text>
                        </Pressable>
                    ) : (
                        <Pressable
                            accessibilityRole="button"
                            onPress={onClose}
                            style={({ pressed }) => [
                                styles.secondaryBtn,
                                { backgroundColor: c.raised, borderColor: c.border, opacity: pressed ? 0.72 : 1 },
                            ]}
                        >
                            <Text style={[styles.secondaryBtnText, { color: c.sub, fontFamily: c.fonts.medium }]}>
                                Back to clip
                            </Text>
                        </Pressable>
                    )}
                </View>
            </View>

            {!signIn && (
                <View style={{ gap: 10 }}>
                    <Text style={[styles.sectionLabel, { color: c.faint, fontFamily: c.fonts.tech }]}>OR START WITH A PROMPT</Text>
                    {contextStarters.map(starter => (
                        <Pressable
                            key={starter.title}
                            accessibilityRole="button"
                            onPress={() => onDescribe(starter.prompt)}
                            style={({ pressed }) => [
                                styles.starterRow,
                                { backgroundColor: c.surfaceAlt, borderColor: c.border, opacity: pressed ? 0.72 : 1 },
                            ]}
                        >
                            <View style={[styles.starterIconWrap, { backgroundColor: c.blueBg }]}>
                                <Ionicons name={starter.icon} size={17} color={c.blue} />
                            </View>
                            <Text style={[styles.starterRowText, { color: c.text, fontFamily: c.fonts.medium }]}>
                                {starter.title}
                            </Text>
                            <Ionicons name="arrow-forward" size={15} color={c.faint} />
                        </Pressable>
                    ))}
                </View>
            )}
        </ScrollView>
    );
}

// Search suggestions must be displayed when the provider returns grounded results.
function SearchSuggestions({ html }: { html: string }) {
    if (Platform.OS === 'web') {
        return React.createElement('iframe', {
            srcDoc: html,
            title: 'Google Search suggestions',
            sandbox: 'allow-popups allow-popups-to-escape-sandbox',
            style: { width: '100%', height: 120, border: 0 },
        });
    }
    return (
        <WebView
            originWhitelist={['*']}
            source={{ html }}
            javaScriptEnabled={false}
            style={{ height: 120, backgroundColor: 'transparent' }}
            onShouldStartLoadWithRequest={request => {
                if (request.url === 'about:blank') return true;
                if (request.url.startsWith('https://')) Linking.openURL(request.url).catch(() => {});
                return false;
            }}
        />
    );
}

export function DeepDiveModal({ visible, video, onClose, seconds = 0, onSeek }: Props) {
    const c = useThemeColors();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { width, height } = useWindowDimensions();
    const desktop = width >= 720;

    const [tab, setTab] = useState<Tab>('understand');
    const [analysis, setAnalysis] = useState<ClipAnalysis | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [signIn, setSignIn] = useState(false);
    const [errorCode, setErrorCode] = useState('');
    const [contextMode, setContextMode] = useState(false);
    const [retry, setRetry] = useState(0);
    const [history, setHistory] = useState<DeepDiveMessage[]>([]);
    const [input, setInput] = useState('');
    const [sending, setSending] = useState(false);
    const [chatError, setChatError] = useState('');
    const [answer, setAnswer] = useState<number | null>(null);
    const [moment, setMoment] = useState(seconds);

    const generation = useRef(0);
    const list = useRef<FlatList>(null);
    const busy = useRef(false);

    useEffect(() => {
        const current = ++generation.current;
        busy.current = false;
        setSending(false);
        setHistory([]);
        setInput('');
        setChatError('');
        setAnalysis(null);
        setError('');
        setErrorCode('');
        setContextMode(false);
        setAnswer(null);
        setTab('understand');
        setMoment(seconds);
        if (!visible || !video?.id) {
            setLoading(false);
            return;
        }
        setLoading(true);
        setSignIn(false);
        getClipAnalysis(video.id)
            .then(value => {
                if (generation.current === current) setAnalysis(value);
            })
            .catch(e => {
                if (generation.current === current) {
                    setError(orvelisErrorMessage(e));
                    setErrorCode(e instanceof OrvelisError ? e.code : '');
                    setSignIn(e instanceof OrvelisError && e.code === 'SIGN_IN_REQUIRED');
                }
            })
            .finally(() => {
                if (generation.current === current) setLoading(false);
            });
        return () => {
            generation.current++;
        };
    }, [visible, video?.id, retry]);

    async function send(question: string, action: VideoAction = 'ask') {
        if (!video?.id || !question.trim() || busy.current || signIn || (!contextMode && (loading || !!error)) || (contextMode && isUnfilledStarter(question))) {
            return;
        }
        const current = generation.current;
        busy.current = true;
        setSending(true);
        setChatError('');
        setTab('ask');
        setInput('');
        const previous = history;
        setHistory(h => [...h, { role: 'user', content: question }]);
        try {
            const response = contextMode
                ? { content: await chatWithVideo(video.title || 'Selected clip', '', question.trim(), previous), sources: undefined, searchEntryPoint: undefined }
                : await askAboutClip(video.id, question.trim(), previous, moment, action);
            if (generation.current === current) {
                setHistory(h => [...h, { role: 'assistant', content: response.content, sources: response.sources, searchEntryPoint: response.searchEntryPoint }]);
            }
        } catch (e) {
            if (generation.current === current) {
                setChatError(orvelisErrorMessage(e));
                setInput(question);
            }
        } finally {
            if (generation.current === current) {
                busy.current = false;
                setSending(false);
            }
        }
    }

    const describe = (prompt = '') => {
        if (!contextMode) {
            setHistory([]);
            setChatError('');
        }
        setContextMode(true);
        setTab('ask');
        setInput(prompt);
    };

    const retryAnalysis = () => {
        if (signIn) {
            onClose();
            router.push('/auth/login');
        } else {
            setRetry(v => v + 1);
        }
    };

    const sendDisabled = sending || !input.trim() || (!contextMode && loading) || (contextMode && isUnfilledStarter(input));
    const jump = (value: number) => {
        setMoment(value);
        if (onSeek) onSeek(value);
        else {
            setTab('ask');
            setInput(`Explain the moment at ${stamp(value)}.`);
        }
    };

    const actionButton = (label: string, icon: keyof typeof Ionicons.glyphMap, action: VideoAction, prompt: string) => (
        <Pressable
            key={action}
            disabled={sending || !analysis}
            onPress={() => send(prompt, action)}
            accessibilityRole="button"
            style={({ pressed }) => [
                styles.actionChip,
                { backgroundColor: c.surface, borderColor: c.border, opacity: pressed ? 0.72 : 1 },
            ]}
        >
            <Ionicons name={icon} size={15} color={c.blue} />
            <Text style={[styles.actionChipText, { color: c.text, fontFamily: c.fonts.medium }]}>{label}</Text>
        </Pressable>
    );

    const reasoning = analysis ? reasoningMeta[analysis.reasoning] : null;
    const verdictStyle = reasoning
        ? reasoning.tone === 'emerald'
            ? { bg: c.emeraldBg, fg: c.emerald }
            : reasoning.tone === 'amber'
                ? { bg: c.amberBg, fg: c.amber }
                : reasoning.tone === 'blue'
                    ? { bg: c.blueBg, fg: c.blue }
                    : { bg: c.surface, fg: c.sub }
        : null;

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={[styles.backdrop, desktop && styles.desktopBackdrop]}>
                <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close Orvelis" />
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={[
                        styles.sheet,
                        desktop && styles.desktopSheet,
                        {
                            backgroundColor: c.sheetBg,
                            borderColor: c.border,
                            width: Math.min(width, 720),
                            height: desktop ? Math.min(height - 64, 780) : height - Math.max(insets.top, 16),
                            paddingBottom: insets.bottom,
                        },
                    ]}
                >
                    {!desktop && <View style={[styles.grip, { backgroundColor: c.soft }]} />}

                    {/* Crisp, integrated header combining brand + clip context */}
                    <View style={[styles.header, { borderColor: c.border }]}>
                        <View style={styles.headerMark}>
                            <OrvelisMark
                                size={22}
                                thinking={loading && !error}
                                color={c.text}
                                coreColor={c.blue}
                            />
                        </View>
                        <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
                            <Text style={[styles.brand, { color: c.text, fontFamily: c.fonts.semibold }]}>Orvelis</Text>
                            <View style={styles.clipSubRow}>
                                <Text style={[styles.clipSubText, { color: c.sub, fontFamily: c.fonts.regular }]} numberOfLines={1}>
                                    {video?.title || 'Selected clip'}
                                </Text>
                                <Text style={[styles.clipDot, { color: c.faint }]}>·</Text>
                                <Text style={[styles.clipTime, { color: c.faint, fontFamily: c.fonts.mono }]}>{stamp(moment)}</Text>
                            </View>
                        </View>
                        {video?.id && (
                            <Pressable
                                onPress={() => { const id = video.id; onClose(); router.push({ pathname: '/ai', params: { clip: id, t: String(Math.floor(moment || 0)) } }); }}
                                accessibilityRole="button"
                                accessibilityLabel="Open this clip in the Orvelis workspace"
                                style={({ pressed }) => [styles.openWorkspace, { borderColor: c.border, opacity: pressed ? 0.65 : 1 }]}
                            >
                                <Text style={[styles.openWorkspaceText, { color: c.text, fontFamily: c.fonts.semibold }]}>Open in Orvelis</Text>
                                <Ionicons name="arrow-forward" size={14} color={c.sub} />
                            </Pressable>
                        )}
                        <Pressable
                            onPress={onClose}
                            accessibilityRole="button"
                            accessibilityLabel="Close analysis"
                            style={({ pressed }) => [
                                styles.closeBtn,
                                { backgroundColor: c.soft, opacity: pressed ? 0.65 : 1 },
                            ]}
                        >
                            <Ionicons name="close" size={18} color={c.sub} />
                        </Pressable>
                    </View>

                    {/* Clean iOS/Linear style segmented control */}
                    <View style={[styles.tabsTrack, { backgroundColor: c.surface, borderColor: c.border }]}>
                        {tabs.map(({ value, label, icon }) => {
                            const active = tab === value;
                            return (
                                <Pressable
                                    key={value}
                                    accessibilityRole="tab"
                                    accessibilityState={{ selected: active }}
                                    onPress={() => setTab(value)}
                                    style={({ pressed }) => [
                                        styles.tabItem,
                                        active && [
                                            styles.tabItemActive,
                                            {
                                                backgroundColor: c.raised,
                                                borderColor: c.isDark ? 'rgba(217, 228, 255, 0.14)' : 'rgba(15, 23, 42, 0.06)',
                                            },
                                        ],
                                        pressed && !active && { opacity: 0.7 },
                                    ]}
                                >
                                    <Ionicons name={icon} size={14} color={active ? c.text : c.sub} />
                                    <Text
                                        style={[
                                            styles.tabLabel,
                                            {
                                                color: active ? c.text : c.sub,
                                                fontFamily: active ? c.fonts.semibold : c.fonts.medium,
                                            },
                                        ]}
                                    >
                                        {label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>

                    {error && !(contextMode && tab === 'ask') ? (
                        <AnalysisRecovery
                            error={error}
                            unsupported={errorCode === 'MEDIA_UNSUPPORTED'}
                            signIn={signIn}
                            colors={c}
                            onRetry={retryAnalysis}
                            onDescribe={describe}
                            onClose={onClose}
                        />
                    ) : tab === 'ask' ? (
                        <View style={{ flex: 1 }}>
                            {contextMode && (
                                <View style={[styles.contextModeBar, { backgroundColor: c.blueBg, borderColor: c.blueBorder }]}>
                                    <Ionicons name="create-outline" size={15} color={c.blue} />
                                    <Text style={[styles.contextModeText, { color: c.text, fontFamily: c.fonts.regular }]}>
                                        Manual mode — answers use your description.
                                    </Text>
                                </View>
                            )}
                            <FlatList<DeepDiveMessage>
                                ref={list}
                                data={history}
                                keyExtractor={(_, i) => String(i)}
                                contentContainerStyle={styles.scroll}
                                onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
                                ListEmptyComponent={
                                    <View style={{ gap: 14 }}>
                                        <View style={{ gap: 6 }}>
                                            <Text style={[styles.askTitle, { color: c.text, fontFamily: c.fonts.semibold }]}>
                                                {contextMode ? 'Describe the claim or moment' : 'Ask about this clip'}
                                            </Text>
                                            <Text style={[styles.body, { color: c.sub, fontFamily: c.fonts.regular }]}>
                                                {contextMode
                                                    ? 'Paste a quote, statement, or question below.'
                                                    : loading
                                                        ? 'Draft a question while the breakdown loads — ready to send in a moment.'
                                                        : `Ask about the argument, cited sources, or timestamp ${stamp(moment)}.`}
                                            </Text>
                                        </View>
                                        <View style={{ gap: 8 }}>
                                            <Text style={[styles.sectionLabel, { color: c.faint, fontFamily: c.fonts.tech }]}>
                                                SUGGESTIONS
                                            </Text>
                                            {(contextMode
                                                ? contextStarters.map(s => s.prompt)
                                                : analysis?.questions?.length
                                                    ? analysis.questions
                                                    : starterQuestions
                                            ).map(q => (
                                                <Pressable
                                                    key={q}
                                                    onPress={() => setInput(q)}
                                                    accessibilityRole="button"
                                                    style={({ pressed }) => [
                                                        styles.promptRow,
                                                        { backgroundColor: c.surfaceAlt, borderColor: c.border, opacity: pressed ? 0.72 : 1 },
                                                    ]}
                                                >
                                                    <Text style={[styles.promptText, { color: c.text, fontFamily: c.fonts.regular }]}>
                                                        {q}
                                                    </Text>
                                                    <Ionicons name="add" size={17} color={c.blue} />
                                                </Pressable>
                                            ))}
                                        </View>
                                    </View>
                                }
                                renderItem={({ item }) => (
                                    <View
                                        style={[
                                            styles.bubble,
                                            item.role === 'user'
                                                ? [styles.userBubble, { backgroundColor: c.isDark ? '#1E293B' : '#0F172A' }]
                                                : [styles.aiBubble, { backgroundColor: c.surface, borderColor: c.border }],
                                        ]}
                                    >
                                        {item.role === 'assistant' && (
                                            <View style={styles.aiSpeakerRow}>
                                                <OrvelisMark size={13} animated={false} color={c.blue} coreColor={c.blue} />
                                                <Text style={[styles.speaker, { color: c.sub, fontFamily: c.fonts.medium }]}>
                                                    Orvelis
                                                </Text>
                                            </View>
                                        )}
                                        <Text
                                            selectable
                                            style={[
                                                styles.body,
                                                {
                                                    color: item.role === 'user' ? '#F8FAFC' : c.text,
                                                    fontFamily: c.fonts.regular,
                                                },
                                            ]}
                                        >
                                            {item.content}
                                        </Text>
                                        {!!item.sources?.length && (
                                            <View style={{ gap: 6, marginTop: 10 }}>
                                                <Text style={[styles.sectionLabel, { color: c.faint, fontFamily: c.fonts.tech }]}>
                                                    SOURCES
                                                </Text>
                                                {item.sources.map((source, i) => (
                                                    <Pressable
                                                        key={`${source.url}-${i}`}
                                                        accessibilityRole="link"
                                                        onPress={() =>
                                                            Linking.openURL(source.url).catch(() =>
                                                                setChatError('Could not open this source.')
                                                            )
                                                        }
                                                        style={[styles.sourcePill, { backgroundColor: c.raised, borderColor: c.border }]}
                                                    >
                                                        <Text style={[styles.sourceText, { color: c.blue, fontFamily: c.fonts.medium }]} numberOfLines={1}>
                                                            {i + 1}. {source.title}
                                                        </Text>
                                                        <Ionicons name="open-outline" size={12} color={c.blue} />
                                                    </Pressable>
                                                ))}
                                            </View>
                                        )}
                                        {item.searchEntryPoint && <SearchSuggestions html={item.searchEntryPoint} />}
                                    </View>
                                )}
                                ListFooterComponent={
                                    sending ? (
                                        <View style={{ paddingVertical: 14, alignItems: 'flex-start' }}>
                                            <ActivityIndicator size="small" color={c.blue} />
                                        </View>
                                    ) : undefined
                                }
                            />

                            {!!chatError && (
                                <Text accessibilityRole="alert" style={[styles.errorText, { color: c.danger, fontFamily: c.fonts.regular }]}>
                                    {chatError}
                                </Text>
                            )}

                            {loading && !contextMode && (
                                <View style={[styles.draftBanner, { backgroundColor: c.surface, borderColor: c.border }]}>
                                    <ActivityIndicator size="small" color={c.blue} />
                                    <Text style={[styles.draftText, { color: c.sub, fontFamily: c.fonts.regular }]}>
                                        Preparing clip context — you can draft your question now.
                                    </Text>
                                </View>
                            )}

                            <View style={[styles.composerWrap, { borderColor: c.border, backgroundColor: c.sheetBg }]}>
                                <View style={[styles.composerBox, { backgroundColor: c.surface, borderColor: c.border }]}>
                                    <TextInput
                                        value={input}
                                        onChangeText={setInput}
                                        placeholder={
                                            contextMode
                                                ? 'Describe the claim or moment…'
                                                : `Ask about ${stamp(moment)} or the full clip…`
                                        }
                                        placeholderTextColor={c.faint}
                                        style={[styles.input, { color: c.text, fontFamily: c.fonts.regular }]}
                                        maxLength={4000}
                                        multiline
                                        accessibilityLabel={contextMode ? 'Your description and question' : 'Question about this video'}
                                    />
                                    <Pressable
                                        disabled={sendDisabled}
                                        onPress={() => send(input)}
                                        accessibilityRole="button"
                                        accessibilityLabel="Send question"
                                        style={({ pressed }) => [
                                            styles.sendBtn,
                                            {
                                                backgroundColor: c.accent,
                                                opacity: sendDisabled ? 0.3 : pressed ? 0.8 : 1,
                                            },
                                        ]}
                                    >
                                        <Ionicons name="arrow-up" size={18} color={c.onAccent} />
                                    </Pressable>
                                </View>
                            </View>
                        </View>
                    ) : loading ? (
                        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                            <AnalysisSkeleton
                                tab={tab}
                                moment={moment}
                                colors={c}
                                onJumpToAsk={() => setTab('ask')}
                            />
                        </ScrollView>
                    ) : (
                        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                            {analysis && (
                                <>
                                    {tab === 'understand' ? (
                                        <>
                                            <View style={styles.sectionBlock}>
                                                <Text style={[styles.sectionLabel, { color: c.faint, fontFamily: c.fonts.tech }]}>
                                                    SUMMARY
                                                </Text>
                                                <Text style={[styles.summaryLead, { color: c.text, fontFamily: c.fonts.regular }]}>
                                                    {analysis.summary}
                                                </Text>
                                            </View>

                                            <View style={[styles.cardBlock, { backgroundColor: c.blueBg, borderColor: c.blueBorder }]}>
                                                <Text style={[styles.sectionLabel, { color: c.blue, fontFamily: c.fonts.tech }]}>
                                                    KEY TAKEAWAY
                                                </Text>
                                                <Text style={[styles.body, { color: c.text, fontFamily: c.fonts.regular }]}>
                                                    {analysis.learningValue}
                                                </Text>
                                            </View>

                                            <View style={styles.actionRow}>
                                                {actionButton('Explain simply', 'bulb-outline', 'explain', `Explain the moment at ${stamp(moment)} simply, with a concrete example.`)}
                                                {actionButton('Check sources', 'search-outline', 'check', 'Check the main factual claim in this clip against authoritative sources.')}
                                                {actionButton('Draft reply', 'videocam-outline', 'reply', 'Help me structure a factual 30-second video reply to this clip.')}
                                            </View>

                                            {!!analysis.moments.length && (
                                                <View style={styles.sectionBlock}>
                                                    <Text style={[styles.sectionLabel, { color: c.faint, fontFamily: c.fonts.tech }]}>
                                                        TIMELINE
                                                    </Text>
                                                    <View style={[styles.groupedList, { borderColor: c.border, backgroundColor: c.surfaceAlt }]}>
                                                        {analysis.moments.map((m, i) => (
                                                            <Pressable
                                                                key={i}
                                                                onPress={() => jump(m.seconds)}
                                                                accessibilityRole="button"
                                                                accessibilityLabel={`Explore moment at ${stamp(m.seconds)}`}
                                                                style={({ pressed }) => [
                                                                    styles.momentRow,
                                                                    i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: c.border },
                                                                    pressed && { opacity: 0.7 },
                                                                ]}
                                                            >
                                                                <View style={[styles.timePill, { backgroundColor: c.blueBg }]}>
                                                                    <Text style={[styles.timeText, { color: c.blue, fontFamily: c.fonts.mono }]}>
                                                                        {stamp(m.seconds)}
                                                                    </Text>
                                                                </View>
                                                                <View style={{ flex: 1, gap: 3 }}>
                                                                    <Text style={[styles.momentKind, { color: c.faint, fontFamily: c.fonts.tech }]}>
                                                                        {m.kind.toUpperCase()}
                                                                    </Text>
                                                                    <Text style={[styles.body, { color: c.text, fontFamily: c.fonts.regular }]}>
                                                                        {m.text}
                                                                    </Text>
                                                                </View>
                                                                <Ionicons name={onSeek ? 'play-outline' : 'chatbubble-outline'} color={c.faint} size={15} />
                                                            </Pressable>
                                                        ))}
                                                    </View>
                                                </View>
                                            )}

                                            {!!analysis.keyTerms.length && (
                                                <View style={styles.sectionBlock}>
                                                    <Text style={[styles.sectionLabel, { color: c.faint, fontFamily: c.fonts.tech }]}>
                                                        KEY TERMS
                                                    </Text>
                                                    <View style={[styles.groupedList, { borderColor: c.border, backgroundColor: c.surfaceAlt }]}>
                                                        {analysis.keyTerms.map((term, i) => (
                                                            <View
                                                                key={term.term}
                                                                style={[
                                                                    styles.termRow,
                                                                    i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: c.border },
                                                                ]}
                                                            >
                                                                <Text style={[styles.termTitle, { color: c.text, fontFamily: c.fonts.semibold }]}>
                                                                    {term.term}
                                                                </Text>
                                                                <Text style={[styles.body, { color: c.sub, fontFamily: c.fonts.regular }]}>
                                                                    {term.definition}
                                                                </Text>
                                                            </View>
                                                        ))}
                                                    </View>
                                                </View>
                                            )}

                                            <View style={[styles.cardBlock, { backgroundColor: c.surface, borderColor: c.border }]}>
                                                <Text style={[styles.sectionLabel, { color: c.faint, fontFamily: c.fonts.tech }]}>
                                                    QUICK CHECK
                                                </Text>
                                                <Text style={[styles.quizQuestion, { color: c.text, fontFamily: c.fonts.medium }]}>
                                                    {analysis.quiz.question}
                                                </Text>
                                                <View style={{ gap: 8 }}>
                                                    {analysis.quiz.options.map((option, i) => {
                                                        const picked = answer === i;
                                                        const isCorrect = i === analysis.quiz.correctIndex;
                                                        const showResult = answer !== null;
                                                        const optionBorder = showResult && isCorrect
                                                            ? c.emerald
                                                            : picked && !isCorrect
                                                                ? c.rose
                                                                : c.border;
                                                        const optionBg = showResult && isCorrect
                                                            ? c.emeraldBg
                                                            : picked && !isCorrect
                                                                ? c.roseBg
                                                                : c.raised;
                                                        return (
                                                            <Pressable
                                                                key={i}
                                                                disabled={answer !== null}
                                                                accessibilityRole="button"
                                                                accessibilityState={{ selected: picked }}
                                                                onPress={() => setAnswer(i)}
                                                                style={[
                                                                    styles.quizOption,
                                                                    { borderColor: optionBorder, backgroundColor: optionBg },
                                                                ]}
                                                            >
                                                                <Text style={[styles.body, { flex: 1, color: c.text, fontFamily: c.fonts.regular }]}>
                                                                    {option}
                                                                </Text>
                                                                {showResult && isCorrect && (
                                                                    <Ionicons name="checkmark-circle" size={17} color={c.emerald} />
                                                                )}
                                                                {showResult && picked && !isCorrect && (
                                                                    <Ionicons name="close-circle" size={17} color={c.rose} />
                                                                )}
                                                            </Pressable>
                                                        );
                                                    })}
                                                </View>
                                                {answer !== null && (
                                                    <Text
                                                        accessibilityLiveRegion="polite"
                                                        style={[styles.body, { color: c.sub, fontFamily: c.fonts.regular, marginTop: 4 }]}
                                                    >
                                                        {answer === analysis.quiz.correctIndex ? 'Correct. ' : 'Not quite. '}
                                                        {analysis.quiz.explanation}
                                                    </Text>
                                                )}
                                            </View>
                                        </>
                                    ) : (
                                        <>
                                            {reasoning && verdictStyle && (
                                                <View style={[styles.verdictPill, { backgroundColor: verdictStyle.bg }]}>
                                                    <Ionicons name={reasoning.icon} size={15} color={verdictStyle.fg} />
                                                    <Text style={[styles.verdictText, { color: verdictStyle.fg, fontFamily: c.fonts.semibold }]}>
                                                        {reasoning.label}
                                                    </Text>
                                                </View>
                                            )}

                                            <View style={[styles.cardBlock, { backgroundColor: c.surfaceAlt, borderColor: c.border }]}>
                                                <Text style={[styles.sectionLabel, { color: c.faint, fontFamily: c.fonts.tech }]}>
                                                    MAIN CLAIM
                                                </Text>
                                                <Text style={[styles.claimText, { color: c.text, fontFamily: c.fonts.medium }]}>
                                                    {analysis.claim}
                                                </Text>
                                            </View>

                                            <View style={[styles.cardBlock, { backgroundColor: c.surfaceAlt, borderColor: c.border }]}>
                                                <Text style={[styles.sectionLabel, { color: c.faint, fontFamily: c.fonts.tech }]}>
                                                    EVIDENCE IN CLIP
                                                </Text>
                                                <Text style={[styles.body, { color: c.text, fontFamily: c.fonts.regular }]}>
                                                    {analysis.evidence}
                                                </Text>
                                            </View>

                                            <View style={[styles.cardBlock, { backgroundColor: c.amberBg, borderColor: c.border }]}>
                                                <Text style={[styles.sectionLabel, { color: c.amber, fontFamily: c.fonts.tech }]}>
                                                    MISSING CONTEXT
                                                </Text>
                                                <Text style={[styles.body, { color: c.text, fontFamily: c.fonts.regular }]}>
                                                    {analysis.missingContext}
                                                </Text>
                                            </View>

                                            <Pressable
                                                disabled={sending || !analysis}
                                                onPress={() =>
                                                    send(
                                                        'Check the main factual claim in this clip against authoritative sources. Explain what is verified and what remains contested.',
                                                        'check'
                                                    )
                                                }
                                                accessibilityRole="button"
                                                style={({ pressed }) => [
                                                    styles.verifyBtn,
                                                    { backgroundColor: c.accent, opacity: pressed ? 0.8 : 1 },
                                                ]}
                                            >
                                                <Ionicons name="search-outline" size={16} color={c.onAccent} />
                                                <Text style={[styles.primaryBtnText, { color: c.onAccent, fontFamily: c.fonts.semibold }]}>
                                                    Check sources with search
                                                </Text>
                                                <Ionicons name="arrow-forward" size={15} color={c.onAccent} />
                                            </Pressable>

                                            {!!analysis.replyOutline.length && (
                                                <View style={styles.sectionBlock}>
                                                    <Text style={[styles.sectionLabel, { color: c.faint, fontFamily: c.fonts.tech }]}>
                                                        COUNTER-REPLY OUTLINE (30S)
                                                    </Text>
                                                    <View style={[styles.groupedList, { borderColor: c.border, backgroundColor: c.surfaceAlt }]}>
                                                        {analysis.replyOutline.map((line, i) => (
                                                            <View
                                                                key={i}
                                                                style={[
                                                                    styles.momentRow,
                                                                    i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: c.border },
                                                                ]}
                                                            >
                                                                <View style={[styles.timePill, { backgroundColor: c.surface }]}>
                                                                    <Text style={[styles.timeText, { color: c.sub, fontFamily: c.fonts.mono }]}>
                                                                        {i + 1}
                                                                    </Text>
                                                                </View>
                                                                <Text style={[styles.body, { flex: 1, color: c.text, fontFamily: c.fonts.regular }]}>
                                                                    {line}
                                                                </Text>
                                                            </View>
                                                        ))}
                                                    </View>
                                                    <View style={{ marginTop: 8 }}>
                                                        {actionButton('Develop reply', 'videocam-outline', 'reply', 'Help me turn this outline into a concise 30-second video reply.')}
                                                    </View>
                                                </View>
                                            )}
                                        </>
                                    )}
                                </>
                            )}
                        </ScrollView>
                    )}
                </KeyboardAvoidingView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    openWorkspace: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 32, paddingHorizontal: 10, borderWidth: 1, marginRight: 8 },
    openWorkspaceText: { fontSize: 12.5 },
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(6, 8, 14, 0.56)',
        justifyContent: 'flex-end',
        alignItems: 'center',
    },
    desktopBackdrop: {
        justifyContent: 'center',
        paddingVertical: 32,
    },
    sheet: {
        borderTopLeftRadius: 22,
        borderTopRightRadius: 22,
        overflow: 'hidden',
    },
    desktopSheet: {
        borderRadius: 22,
        borderWidth: 1,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 24 },
        shadowOpacity: 0.25,
        shadowRadius: 48,
        elevation: 24,
    },
    grip: {
        width: 36,
        height: 4,
        borderRadius: 2,
        alignSelf: 'center',
        marginTop: 8,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 14,
        paddingBottom: 12,
        gap: 12,
    },
    headerMark: {
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    brand: {
        fontSize: 17,
        lineHeight: 20,
        letterSpacing: -0.4,
    },
    clipSubRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    clipSubText: {
        fontSize: 12,
        lineHeight: 16,
        flexShrink: 1,
    },
    clipDot: {
        fontSize: 12,
    },
    clipTime: {
        fontSize: 11.5,
    },
    closeBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabsTrack: {
        flexDirection: 'row',
        padding: 3,
        marginHorizontal: 20,
        marginBottom: 12,
        borderRadius: 12,
        borderWidth: 1,
        gap: 3,
    },
    tabItem: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        minHeight: 36,
        borderRadius: 9,
        paddingHorizontal: 8,
    },
    tabItemActive: {
        borderWidth: 1,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 3,
        elevation: 1,
    },
    tabLabel: {
        fontSize: 12.5,
    },
    scroll: {
        paddingHorizontal: 20,
        paddingTop: 4,
        paddingBottom: 32,
        gap: 16,
        flexGrow: 1,
    },
    skeletonContainer: {
        gap: 18,
    },
    statusStrip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: 13,
        borderWidth: 1,
    },
    statusDot: {
        width: 7,
        height: 7,
        borderRadius: 3.5,
    },
    statusText: {
        flex: 1,
        fontSize: 13,
    },
    statusTimer: {
        fontSize: 11.5,
    },
    skeletonGroup: {
        gap: 16,
    },
    skeletonLines: {
        gap: 10,
        paddingHorizontal: 2,
    },
    skeletonChips: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    skeletonMoments: {
        gap: 4,
    },
    momentSkeletonRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    waitShortcut: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingHorizontal: 14,
        paddingVertical: 13,
        borderRadius: 13,
        borderWidth: 1,
        marginTop: 4,
    },
    waitShortcutText: {
        flex: 1,
        fontSize: 13,
    },
    sectionBlock: {
        gap: 8,
    },
    sectionLabel: {
        fontSize: 10.5,
        lineHeight: 14,
        letterSpacing: 1.1,
    },
    summaryLead: {
        fontSize: 15,
        lineHeight: 23,
    },
    body: {
        fontSize: 14,
        lineHeight: 21,
    },
    cardBlock: {
        padding: 15,
        borderRadius: 14,
        borderWidth: 1,
        gap: 8,
    },
    actionRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    actionChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 9,
        borderRadius: 10,
        borderWidth: 1,
    },
    actionChipText: {
        fontSize: 12.5,
    },
    groupedList: {
        borderRadius: 14,
        borderWidth: 1,
        overflow: 'hidden',
    },
    momentRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        padding: 14,
    },
    timePill: {
        minWidth: 44,
        paddingHorizontal: 7,
        paddingVertical: 4,
        borderRadius: 7,
        alignItems: 'center',
    },
    timeText: {
        fontSize: 11.5,
    },
    momentKind: {
        fontSize: 9.5,
        letterSpacing: 1,
    },
    termRow: {
        padding: 14,
        gap: 4,
    },
    termTitle: {
        fontSize: 14.5,
        lineHeight: 20,
    },
    quizQuestion: {
        fontSize: 14.5,
        lineHeight: 21,
    },
    quizOption: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingHorizontal: 13,
        paddingVertical: 11,
        borderRadius: 11,
        borderWidth: 1,
    },
    verdictPill: {
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        paddingHorizontal: 11,
        paddingVertical: 6,
        borderRadius: 99,
    },
    verdictText: {
        fontSize: 12,
    },
    claimText: {
        fontSize: 15.5,
        lineHeight: 23,
    },
    verifyBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 13,
        paddingHorizontal: 16,
        borderRadius: 12,
    },
    recoveryCard: {
        padding: 20,
        borderRadius: 16,
        borderWidth: 1,
        gap: 10,
    },
    recoveryIconWrap: {
        width: 40,
        height: 40,
        borderRadius: 11,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    recoveryTitle: {
        fontSize: 18,
        lineHeight: 24,
        letterSpacing: -0.3,
    },
    recoveryActions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginTop: 6,
    },
    primaryBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 7,
        paddingVertical: 11,
        paddingHorizontal: 16,
        borderRadius: 11,
        minHeight: 42,
    },
    primaryBtnText: {
        fontSize: 13,
    },
    secondaryBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 11,
        paddingHorizontal: 15,
        borderRadius: 11,
        borderWidth: 1,
        minHeight: 42,
    },
    secondaryBtnText: {
        fontSize: 13,
    },
    starterRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 13,
        borderRadius: 13,
        borderWidth: 1,
    },
    starterIconWrap: {
        width: 32,
        height: 32,
        borderRadius: 9,
        alignItems: 'center',
        justifyContent: 'center',
    },
    starterRowText: {
        flex: 1,
        fontSize: 13.5,
    },
    contextModeBar: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginHorizontal: 20,
        marginBottom: 8,
        paddingHorizontal: 12,
        paddingVertical: 9,
        borderRadius: 10,
        borderWidth: 1,
    },
    contextModeText: {
        flex: 1,
        fontSize: 12,
    },
    askTitle: {
        fontSize: 19,
        lineHeight: 24,
        letterSpacing: -0.4,
    },
    promptRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 14,
        paddingVertical: 13,
        borderRadius: 13,
        borderWidth: 1,
    },
    promptText: {
        flex: 1,
        fontSize: 13.5,
        lineHeight: 19,
    },
    bubble: {
        gap: 6,
        padding: 14,
        borderRadius: 15,
        maxWidth: '94%',
    },
    userBubble: {
        alignSelf: 'flex-end',
    },
    aiBubble: {
        alignSelf: 'flex-start',
        borderWidth: 1,
        width: '100%',
        maxWidth: '100%',
    },
    aiSpeakerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 2,
    },
    speaker: {
        fontSize: 11.5,
    },
    sourcePill: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        paddingHorizontal: 11,
        paddingVertical: 8,
        borderRadius: 9,
        borderWidth: 1,
    },
    sourceText: {
        flex: 1,
        fontSize: 12,
    },
    errorText: {
        fontSize: 12.5,
        paddingHorizontal: 20,
        paddingBottom: 6,
    },
    draftBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9,
        marginHorizontal: 20,
        marginBottom: 8,
        paddingHorizontal: 12,
        paddingVertical: 9,
        borderRadius: 10,
        borderWidth: 1,
    },
    draftText: {
        flex: 1,
        fontSize: 12,
    },
    composerWrap: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderTopWidth: StyleSheet.hairlineWidth,
    },
    composerBox: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 8,
        borderRadius: 16,
        borderWidth: 1,
        paddingLeft: 14,
        paddingRight: 6,
        paddingVertical: 6,
    },
    input: {
        flex: 1,
        minHeight: 34,
        maxHeight: 110,
        paddingVertical: 6,
        fontSize: 14,
    },
    sendBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
