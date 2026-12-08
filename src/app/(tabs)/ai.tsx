import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, Modal, Pressable, ScrollView, KeyboardAvoidingView, Platform, StyleSheet, ActivityIndicator, Keyboard, Linking, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import Animated, { cancelAnimation, Easing, interpolate, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { OrvelisGuide, OrvelisWelcome } from '../../components/AI/OrvelisWelcome';
import { OrvelisClipCard, OrvelisResponseCard } from '../../components/AI/OrvelisResponseCard';
import { OrvelisClipStage } from '../../components/AI/OrvelisClipStage';
import { OrvelisMark } from '../../components/UI/OrvelisMark';
import { useTheme } from '../../components/Theme/ThemeProvider';
import { askAboutClip, chatWithAI, getClipAnalysis, orvelisErrorMessage, type ClipAnalysis, type Source, type VideoAction } from '../../lib/ai/client';
import { clipStamp, loadOrvelisClip, type OrvelisClip } from '../../lib/ai/clipContext';
import { FEATURED_PROMPT } from '../../lib/ai/featuredPrompt';
import { getInsight, orvelisContext, type Insight } from '../../lib/insights';

type HeaderPressState = { pressed: boolean; hovered?: boolean; focused?: boolean };
/** `prompt` is what the model saw when it differs from what the reader typed (article context). */
type Message = { id: string; role: 'user' | 'assistant'; content: string; prompt?: string; error?: boolean; sources?: Source[]; kind?: 'clip' };
let counter = 0;
const makeId = () => String(Date.now()) + '-' + ++counter;
const ICE = '#7DA5D9';
const FOLLOW_UPS = [
  { label: 'Make it simpler', prompt: 'Explain your last answer more simply, without losing the important details.' },
  { label: 'Give me an example', prompt: 'Give me a concrete, everyday example of the idea in your last answer.' },
  { label: 'Quiz me', prompt: 'Check my understanding of what we just discussed. Ask one question at a time and wait for my answer before explaining.' },
] as const;
/** What a question about a clip should do. Maps to the clip chat `action`. */
const MODES: { value: VideoAction; label: string }[] = [
  { value: 'ask', label: 'Ask' },
  { value: 'explain', label: 'Explain' },
  { value: 'check', label: 'Check' },
  { value: 'reply', label: 'Reply' },
];

export default function AIScreen() {
  const router = useRouter();
  const { starter, insight: insightParam, ask, clip: clipParam, t: clipTime } = useLocalSearchParams<{ starter?: string; insight?: string; ask?: string; clip?: string; t?: string }>();
  const { mode } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const input = useRef<React.ElementRef<typeof TextInput>>(null);
  const [inputFocused, setInputFocused] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const dark = mode === 'dark';
  const bg = dark ? '#101318' : '#FAFBFD';
  const ink = dark ? '#F2F5FA' : '#17202B';
  const muted = dark ? '#9AA6B6' : '#89939F';
  const surface = dark ? '#1B212B' : '#FFFFFF';
  const border = dark ? '#303A49' : '#EDF0F4';
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [deepThink, setDeepThink] = useState(false);
  const [history, setHistory] = useState<Message[][]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [article, setArticle] = useState<Insight | null>(null);
  const [clip, setClip] = useState<OrvelisClip | null>(null);
  const [analysis, setAnalysis] = useState<ClipAnalysis | null>(null);
  const [analysisState, setAnalysisState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [moment, setMoment] = useState<number | null>(null);
  const [action, setAction] = useState<VideoAction>('ask');
  const clipRequest = useRef(0);
  const messagesRef = useRef<Message[]>([]);
  messagesRef.current = messages;
  const welcomeScroll = useRef<React.ElementRef<typeof ScrollView>>(null);
  const toolHighlight = dark ? '#304056' : '#E1EAF6';
  const newChatInk = dark ? '#182536' : '#FFFFFF';
  const isWelcome = !showHistory && messages.length === 0 && !clip;
  const list = useRef<FlatList<Message>>(null);
  const busy = useRef(false);
  const arrival = useSharedValue(1);

  useFocusEffect(useCallback(() => {
    arrival.set(0);
    arrival.set(withTiming(1, { duration: 720, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System }));
    return () => cancelAnimation(arrival);
  }, [arrival]));

  useFocusEffect(useCallback(() => {
    if (starter !== FEATURED_PROMPT.id) return;
    setDraft(FEATURED_PROMPT.question);
    setShowHistory(false);
    router.setParams({ starter: undefined });
    input.current?.focus();
  }, [router, starter]));

  // Opened from an Insights article: start a fresh chat that carries the article as context.
  useFocusEffect(useCallback(() => {
    const opened = getInsight(typeof insightParam === 'string' ? insightParam : undefined);
    if (!opened) return;
    if (messagesRef.current.length) setHistory(prev => [messagesRef.current, ...prev]);
    setMessages([]);
    setArticle(opened);
    setDraft(typeof ask === 'string' ? ask.slice(0, 500) : '');
    setShowHistory(false);
    router.setParams({ insight: undefined, ask: undefined });
    input.current?.focus();
  }, [router, insightParam, ask]));

  // Opened on a clip (`/ai?clip=<id>&t=<seconds>`): Orvelis watches it and marks its moments.
  useFocusEffect(useCallback(() => {
    const id = typeof clipParam === 'string' ? clipParam : '';
    if (!id) return;
    const request = ++clipRequest.current;
    const startAt = Number(clipTime);
    if (messagesRef.current.length) setHistory(prev => [messagesRef.current, ...prev]);
    setMessages([]);
    setArticle(null);
    setAnalysis(null);
    setAction('ask');
    setMoment(Number.isFinite(startAt) && startAt > 0 ? Math.floor(startAt) : null);
    setShowHistory(false);
    setAnalysisState('loading');
    router.setParams({ clip: undefined, t: undefined });
    loadOrvelisClip(id).then(found => {
      if (request !== clipRequest.current) return;
      setClip(found ?? { id, title: 'Selected clip', videoUrl: null });
      return getClipAnalysis(id);
    }).then(result => {
      if (request !== clipRequest.current || !result) return;
      setAnalysis(result);
      setAnalysisState('ready');
      setMessages(prev => [{ id: makeId(), role: 'assistant', content: result.summary, kind: 'clip' }, ...prev]);
    }).catch(() => {
      if (request === clipRequest.current) setAnalysisState('error');
    });
  }, [router, clipParam, clipTime]));

  const clearClip = useCallback(() => {
    clipRequest.current++;
    setClip(null);
    setAnalysis(null);
    setAnalysisState('idle');
    setMoment(null);
    setMessages(prev => prev.filter(m => m.kind !== 'clip'));
  }, []);

  const welcomeMotion = useAnimatedStyle(() => ({
    opacity: interpolate(arrival.value, [0, .45, 1], [0, 1, 1]),
    transform: [{ translateY: interpolate(arrival.value, [0, 1], [18, 0]) }],
  }));
  const composerMotion = useAnimatedStyle(() => ({
    opacity: interpolate(arrival.value, [0, .2, 1], [.4, .65, 1]),
    transform: [{ translateY: interpolate(arrival.value, [0, 1], [24, 0]) }],
  }));

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => setKeyboardOpen(true)
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardOpen(false)
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const bottomTabHeight = 52 + Math.max(insets.bottom, 8);
  const wide = width >= 900;
  const showToolLabels = wide && (!clip || width >= 1100);
  const bottomComposerMargin = Platform.OS === 'web' && width > 768 ? 16 : keyboardOpen ? 8 : bottomTabHeight + 8;

  const newChat = useCallback(() => {
    if (messages.length) setHistory(prev => [messages, ...prev]);
    setMessages([]);
    setDraft('');
    setArticle(null);
    clipRequest.current++;
    setClip(null);
    setAnalysis(null);
    setAnalysisState('idle');
    setMoment(null);
    setShowHistory(false);
  }, [messages]);

  const send = useCallback(async (suggestion?: string) => {
    const question = (suggestion ?? draft).trim();
    if (!question || busy.current) return;
    busy.current = true;
    setDraft('');
    const previous = messages.filter(m => !m.error).map(m => ({ role: m.role, content: m.prompt ?? m.content }));
    const withContext = article && !messages.some(m => m.prompt) ? `Reader's question: ${question}\n\n${orvelisContext(article)}` : undefined;
    setMessages(prev => [...prev, { id: makeId(), role: 'user', content: question, prompt: withContext }]);
    setLoading(true);
    try {
      const prompt = withContext ?? question;
      const asked = deepThink ? 'Think carefully and examine the reasoning. ' + prompt : prompt;
      if (clip) {
        const result = await askAboutClip(clip.id, asked, previous, moment ?? 0, action);
        setMessages(prev => [...prev, { id: makeId(), role: 'assistant', content: result.content, sources: result.sources }]);
      } else {
        const answer = await chatWithAI(asked, previous);
        setMessages(prev => [...prev, { id: makeId(), role: 'assistant', content: answer }]);
      }
    } catch (error) {
      setDraft(question);
      setMessages(prev => [...prev, { id: makeId(), role: 'assistant', content: orvelisErrorMessage(error), error: true }]);
    } finally {
      busy.current = false;
      setLoading(false);
      setTimeout(() => list.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [draft, messages, deepThink, article, clip, moment, action]);

  const choosePrompt = (prompt: string) => {
    setDraft(prompt);
    input.current?.focus();
    welcomeScroll.current?.scrollTo({ y: 0, animated: true });
  };
  const composer = (
    <Animated.View style={[styles.composer, { backgroundColor: surface, borderColor: inputFocused ? ICE : border, shadowOpacity: inputFocused ? 0.14 : 0.06 }, composerMotion]}>
      {article && <View style={[styles.context, { backgroundColor: dark ? '#202A38' : '#EEF4FB' }]}>
        <Feather name="file-text" size={14} color={ICE} />
        <Text numberOfLines={1} style={[styles.contextText, { color: ink }]}>Discussing: {article.title}</Text>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Stop using the article as context" hitSlop={10} onPress={() => setArticle(null)}>
          <Feather name="x" size={15} color={muted} />
        </TouchableOpacity>
      </View>}
      {clip && <View style={[styles.context, { backgroundColor: dark ? '#202A38' : '#EEF4FB' }]}>
        <Feather name="film" size={14} color={dark ? ICE : '#07080C'} />
        <Text numberOfLines={1} style={[styles.contextText, { color: ink }]}>Asking about: {clip.title}{moment != null ? ' · ' + clipStamp(moment) : ''}</Text>
        {moment != null && <TouchableOpacity accessibilityRole="button" accessibilityLabel="Ask about the whole clip" hitSlop={10} onPress={() => setMoment(null)}>
          <Feather name="x" size={15} color={muted} />
        </TouchableOpacity>}
      </View>}
      <TextInput ref={input} testID="orvelis-composer-input" accessibilityLabel="Message Orvelis" onFocus={() => setInputFocused(true)} onBlur={() => setInputFocused(false)} multiline value={draft} onChangeText={setDraft} placeholder={clip ? (moment != null ? 'Ask about this moment…' : 'Ask about the clip, or tap a moment…') : 'What made you curious?'} placeholderTextColor={muted}
        style={[styles.input, { color: ink }]} textAlignVertical="top" />
      <View style={styles.composerActions}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Deep Think" accessibilityHint="Ask Orvelis to examine reasoning and trade-offs more carefully" accessibilityState={{ selected: deepThink }} onPress={() => setDeepThink(v => !v)} style={[styles.deepThink, { backgroundColor: deepThink ? (dark ? '#263B55' : '#E7F0FC') : (dark ? '#262B33' : '#F4F6F9') }]}>
          <Feather name="sliders" size={15} color={deepThink ? ICE : ink} />
          <Text style={{ fontSize: 12, color: deepThink ? ICE : ink, fontWeight: '600' }}>Deep Think</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Send message" accessibilityState={{ disabled: !draft.trim() || loading }} disabled={!draft.trim() || loading} onPress={() => send()} style={[styles.send, { backgroundColor: draft.trim() ? (dark ? '#D8E7FA' : '#07080C') : (dark ? '#303946' : '#EFF2F6') }]}>
          <Feather name="arrow-up" size={19} color={draft.trim() ? (dark ? '#07080C' : '#FFFFFF') : muted} />
        </TouchableOpacity>
      </View>
      {deepThink && <Text style={[styles.composerHint, { color: muted }]}>A closer look at the reasoning and trade-offs.</Text>}
    </Animated.View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={styles.header}>
          <View style={styles.brand}>
            <OrvelisMark size={29} color={ink} coreColor={ICE} thinking={loading} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[styles.brandName, { color: ink }]}>orvelis</Text>
              <Text numberOfLines={1} style={[styles.brandCaption, { color: muted }]}>Ideas, with a little more context.</Text>
            </View>
          </View>
          {clip && wide && (
            <View accessibilityRole="tablist" style={[styles.modes, { backgroundColor: surface, borderColor: border }]}>
              {MODES.map(m => (
                <TouchableOpacity key={m.value} accessibilityRole="tab" accessibilityState={{ selected: action === m.value }} onPress={() => setAction(m.value)}
                  style={[styles.mode, action === m.value && { backgroundColor: ink }]}>
                  <Text style={[styles.modeText, { color: action === m.value ? bg : ink }]}>{m.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
          <View style={styles.actions}>
            <View style={[styles.toolGroup, { backgroundColor: dark ? '#1C2531' : '#EFF3F8' }]}>
              {([
                { label: 'Guide', name: 'book-open', hint: 'How to use Orvelis', selected: showGuide, disabled: false, run: () => setShowGuide(true) },
                { label: 'History', name: 'clock', hint: 'Chat history', selected: showHistory, disabled: loading, run: () => setShowHistory(v => !v) },
              ] as const).map(tool => (
                <Pressable key={tool.label} accessibilityRole="button" accessibilityLabel={tool.hint}
                  accessibilityState={{ disabled: tool.disabled, expanded: tool.selected }} disabled={tool.disabled} onPress={tool.run}
                  style={({ pressed, hovered, focused }: HeaderPressState) => [
                    styles.headerTool, showToolLabels && styles.labeledTool,
                    { backgroundColor: tool.selected || hovered || focused || pressed ? toolHighlight : 'transparent', opacity: tool.disabled ? .45 : 1 },
                  ]}>
                  <Feather name={tool.name} size={16} color={ink} />
                  {showToolLabels && <Text style={[styles.toolLabel, { color: ink }]}>{tool.label}</Text>}
                </Pressable>
              ))}
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="New chat" accessibilityState={{ disabled: loading }} disabled={loading} onPress={newChat}
              style={({ pressed, hovered, focused }: HeaderPressState) => [
                styles.newChat, showToolLabels && styles.labeledTool,
                { backgroundColor: hovered || focused || pressed ? (dark ? '#EFF6FF' : '#314E70') : (dark ? '#CFE1F6' : '#1C324C'), opacity: loading ? .45 : 1 },
              ]}>
              <Feather name="plus" size={18} color={newChatInk} />
              {showToolLabels && <Text style={[styles.toolLabel, { color: newChatInk }]}>New chat</Text>}
            </Pressable>
          </View>
        </View>

        <View style={[styles.workspace, wide && styles.workspaceWide]}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={[styles.mainCol, { paddingBottom: showHistory ? 0 : bottomComposerMargin }]}>
            {showHistory ? (
              <FlatList
                style={styles.body}
                data={history}
                keyExtractor={(_, i) => String(i)}
                contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 20 }}
                ListHeaderComponent={<Text style={[styles.sectionTitle, { color: muted }]}>RECENT CONVERSATIONS</Text>}
                ListEmptyComponent={<Text style={{ color: muted, marginTop: 24 }}>Your conversations will appear here.</Text>}
                renderItem={({ item, index }) => (
                  <TouchableOpacity style={[styles.historyRow, { borderBottomColor: border }]} onPress={() => { if (messages.length) setHistory(prev => [messages, ...prev.filter((_, i) => i !== index)]); else setHistory(prev => prev.filter((_, i) => i !== index)); setMessages(item); setShowHistory(false); }}>
                    <Feather name="message-circle" size={17} color={ICE} />
                    <Text numberOfLines={1} style={{ color: ink, flex: 1, fontSize: 14 }}>{item.find(m => m.role === 'user')?.content ?? 'Conversation'}</Text>
                    <Feather name="chevron-right" size={16} color={muted} />
                  </TouchableOpacity>
                )}
              />
            ) : isWelcome ? (
              <ScrollView ref={welcomeScroll} style={styles.body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
                contentContainerStyle={styles.welcomeContent}>
                <Animated.View style={welcomeMotion}>
                  <OrvelisWelcome dark={dark} compact={keyboardOpen} arrival={arrival} showInlineGuide={!wide}
                    onChoosePrompt={choosePrompt} onExploreFeed={() => router.push('/')} onShowGuide={() => setShowGuide(true)} />
                </Animated.View>
              </ScrollView>
            ) : (
              <FlatList ref={list} style={styles.body} data={messages} keyExtractor={m => m.id} contentContainerStyle={styles.chatList}
                onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
                renderItem={({ item, index }) => item.role === 'user' ? (
                  <View style={[styles.message, { alignSelf: 'flex-end', backgroundColor: dark ? '#263447' : '#EDF3FA', borderRadius: 18, padding: 13, maxWidth: '87%' }]}>
                    <Text selectable style={{ color: ink, fontSize: 14, lineHeight: 22 }}>{item.content}</Text>
                  </View>
                ) : item.kind === 'clip' && analysis ? (
                  <View style={styles.message}>
                    <OrvelisClipCard analysis={analysis} title={clip?.title ?? 'This clip'} dark={dark} selected={moment}
                      onSelectMoment={setMoment} showFollowUps={!loading && index === messages.length - 1} onSelectFollowUp={choosePrompt} />
                  </View>
                ) : (
                  <View style={styles.message}>
                    <OrvelisResponseCard
                      content={item.content}
                      error={item.error}
                      dark={dark}
                      showFollowUps={!loading && index === messages.length - 1 && !item.error}
                      followUps={FOLLOW_UPS}
                      onSelectFollowUp={choosePrompt}
                      sources={item.sources}
                      onOpenSource={url => { Linking.openURL(url).catch(() => {}); }}
                    />
                  </View>
                )}
                ListEmptyComponent={clip && analysisState === 'loading' ? <View style={styles.thinking}><OrvelisMark size={18} thinking color={ICE} /><Text style={{ color: muted, fontSize: 12 }}>Watching “{clip.title}” and marking the moments that matter…</Text></View> : clip && analysisState === 'error' ? <Text style={{ color: muted, fontSize: 13, marginTop: 8 }}>I couldn’t break this clip down right now. You can still ask me about it below.</Text> : undefined}
                ListFooterComponent={loading ? <View accessibilityRole="progressbar" accessibilityLabel="Orvelis is thinking" style={styles.thinking}><OrvelisMark size={18} thinking color={ICE} /><Text style={{ color: muted, fontSize: 12 }}>{deepThink ? 'Looking a little deeper…' : 'Thinking it through…'}</Text></View> : undefined}
              />
            )}

            {!showHistory && (
              <View style={[styles.composerDock, { borderTopColor: border, backgroundColor: bg }]}>
                {composer}
              </View>
            )}
          </KeyboardAvoidingView>

          {wide && !showHistory && (
            <OrvelisClipStage dark={dark} clip={clip} analysis={analysis} analysisState={analysisState} selected={moment}
              onSelectMoment={seconds => { setMoment(seconds); input.current?.focus(); }}
              onFindClip={() => router.push('/')} onClearClip={clearClip} onPickClip={id => router.setParams({ clip: id, t: undefined })} thinking={loading || analysisState === 'loading'} />
          )}
        </View>
      </SafeAreaView>
      <Modal visible={showGuide} transparent animationType="fade" onRequestClose={() => setShowGuide(false)}>
        <View style={[styles.guideBackdrop, { paddingTop: Math.max(insets.top, 24), paddingBottom: Math.max(insets.bottom, 24) }]}>
          <Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel="Close guide" onPress={() => setShowGuide(false)} />
          <View accessibilityViewIsModal style={[styles.guideSheet, { backgroundColor: surface, borderColor: border }]}>
            <View style={styles.guideHeader}>
              <Text accessibilityRole="header" style={[styles.guideTitle, { color: ink }]}>A good place to start.</Text>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel="Close guide" onPress={() => setShowGuide(false)} style={styles.roundButton}>
                <Feather name="x" size={22} color={ink} />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.guideScroll}><OrvelisGuide dark={dark} /></ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}
const styles = StyleSheet.create({
  header: { height: 76, paddingHorizontal: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 11, flex: 1, minWidth: 0, marginRight: 12 },
  brandName: { fontSize: 23, fontFamily: 'Outfit_500Medium', letterSpacing: -.8 },
  brandCaption: { fontSize: 10, letterSpacing: .2, marginTop: 1 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 0 },
  toolGroup: { flexDirection: 'row', alignItems: 'center', padding: 3, borderRadius: 24 },
  headerTool: { minWidth: 38, minHeight: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, borderRadius: 20 },
  labeledTool: { paddingHorizontal: 13 },
  newChat: { minWidth: 42, minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 24 },
  toolLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 12.5, lineHeight: 18 },
  roundButton: { width: 41, height: 41, borderRadius: 21, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  workspace: { flex: 1, minHeight: 0 },
  workspaceWide: { flexDirection: 'row' },
  mainCol: { flex: 1, minWidth: 0, minHeight: 0 },
  body: { flex: 1, minHeight: 0 },
  welcomeContent: { paddingHorizontal: 22, paddingTop: 10, paddingBottom: 22 },
  composerDock: { borderTopWidth: 1, paddingTop: 10 },
  guideSidebar: { width: 308, maxWidth: 308, borderLeftWidth: 1 },
  modes: { flexDirection: 'row', borderWidth: 1, padding: 3, gap: 2, marginRight: 12 },
  mode: { paddingHorizontal: 12, paddingVertical: 7 },
  modeText: { fontSize: 13, fontWeight: '600' },
  guideSidebarContent: { padding: 20, gap: 14 },
  guideSidebarHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  guideSidebarTitle: { fontFamily: 'Outfit_500Medium', fontSize: 17, letterSpacing: -0.3 },
  composerHint: { fontSize: 11, lineHeight: 17, marginTop: 10 },
  context: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', maxWidth: '100%', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, marginBottom: 10 },
  contextText: { flexShrink: 1, fontSize: 12, fontWeight: '600' },
  followUps: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, paddingHorizontal: 18, paddingBottom: 10 },
  followUp: { minHeight: 36, borderRadius: 18, borderWidth: 1, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 7 },
  guideBackdrop: { flex: 1, backgroundColor: 'rgba(15, 25, 40, .28)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 18 },
  guideSheet: { width: '100%', maxWidth: 520, maxHeight: '90%', borderRadius: 24, borderWidth: 1, overflow: 'hidden' },
  guideHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 22, paddingRight: 14, paddingTop: 14, paddingBottom: 8 },
  guideTitle: { fontFamily: 'Outfit_500Medium', fontSize: 23, letterSpacing: -.6, flexShrink: 1 },
  guideScroll: { paddingHorizontal: 22, paddingBottom: 22 },
  assistantLabel: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 10 },
  thinking: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 16 },
  sectionTitle: { fontSize: 10, letterSpacing: 2, fontWeight: '700', marginBottom: 11 },

  historyRow: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 14, borderBottomWidth: 1 },
  chatList: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 20, gap: 14 },
  message: { marginBottom: 6 },
  composer: { shadowColor: '#07080C', shadowOffset: { width: 0, height: 10 }, shadowRadius: 24, borderWidth: 1, borderRadius: 6, marginHorizontal: 14, paddingHorizontal: 16, paddingTop: 13, paddingBottom: 11, minHeight: 113 },
  input: { minHeight: 42, maxHeight: 130, fontSize: 15, padding: 0, ...(Platform.OS === 'web' ? { outlineWidth: 0 } : {}) },
  composerActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  deepThink: { height: 32, borderRadius: 4, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 8 },
  send: { width: 36, height: 36, borderRadius: 4, justifyContent: 'center', alignItems: 'center' }
});
