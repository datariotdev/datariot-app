import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { OrvelisMark } from '../UI/OrvelisMark';
import type { ClipAnalysis } from '../../lib/ai/client';
import { clipStamp, loadRecentClips, type OrvelisClip } from '../../lib/ai/clipContext';

const STAGE = '#0B0C11';
const PANEL = '#14161E';
const ICE = '#D8E7FA';
const INK = '#F1F4FA';
const SUB = '#8E90A0';
const LINE = 'rgba(216, 231, 250, 0.12)';

type ButtonState = { pressed: boolean; hovered?: boolean; focused?: boolean };

type StagePalette = { stage: string; panel: string; accent: string; ink: string; sub: string; sub2: string; line: string; lineStrong: string; track: string; wash: string; action: string };
/** Light: a white card with graphite ink, so it sits calmly next to the chat. Dark: graphite and ice. */
const LIGHT: StagePalette = { stage: '#FFFFFF', panel: '#F6F8FC', accent: '#07080C', ink: '#07080C', sub: '#6B7080', sub2: '#3B4050', line: 'rgba(7, 8, 12, 0.1)', lineStrong: 'rgba(7, 8, 12, 0.55)', track: 'rgba(7, 8, 12, 0.1)', wash: '#E9F1FB', action: '#233A54' };
const DARK: StagePalette = { stage: STAGE, panel: PANEL, accent: ICE, ink: INK, sub: SUB, sub2: '#C9D3E2', line: LINE, lineStrong: 'rgba(216, 231, 250, 0.45)', track: 'rgba(216, 231, 250, 0.18)', wash: '#263449', action: '#CCE0F6' };

export type Moment = ClipAnalysis['moments'][number];

/** Square markers, same language as the site: claim = solid, concept = half, context = hollow. */
export function MomentMark({ kind, color = ICE, size = 9 }: { kind: Moment['kind']; color?: string; size?: number }) {
    if (kind === 'claim') return <View style={{ width: size, height: size, backgroundColor: color }} />;
    if (kind === 'concept') return (
        <View style={{ width: size, height: size, borderWidth: 1.5, borderColor: color, flexDirection: 'row' }}>
            <View style={{ flex: 1, backgroundColor: color }} /><View style={{ flex: 1 }} />
        </View>
    );
    return <View style={{ width: size, height: size, borderWidth: 1.5, borderColor: color }} />;
}

const KIND_LABEL: Record<Moment['kind'], string> = { claim: 'Claim', concept: 'Idea', context: 'Context' };

const STEPS = [
    ['Drop', 'Open a clip, or tap “Unpack this clip” in the feed'],
    ['Ask', 'Or tap a moment on the timeline'],
    ['Read', 'Numbered points, with sources'],
    ['Go on', 'Follow up, or reply with a clip'],
] as const;

type Props = {
    clip: OrvelisClip | null;
    analysis: ClipAnalysis | null;
    analysisState: 'idle' | 'loading' | 'ready' | 'error';
    selected: number | null;
    onSelectMoment: (seconds: number) => void;
    onFindClip: () => void;
    onClearClip: () => void;
    onPickClip: (id: string) => void;
    thinking?: boolean;
    dark?: boolean;
};

/** "Orvelis is watching" panel: the clip, its moments on a timeline, and how to use Orvelis. */
export function OrvelisClipStage({ clip, analysis, analysisState, selected, onSelectMoment, onFindClip, onClearClip, onPickClip, thinking, dark = false }: Props) {
    const p = dark ? DARK : LIGHT;
    const styles = useMemo(() => makeStyles(p), [p]);
    const videoRef = useRef<any>(null);
    const [now, setNow] = useState(0);
    const [length, setLength] = useState(0);
    const moments = analysis?.moments ?? [];
    const duration = length || clip?.duration || (moments.length ? moments[moments.length - 1].seconds + 5 : 0);
    const active = selected != null ? moments.findIndex(m => m.seconds === selected) : -1;

    useEffect(() => { setNow(0); setLength(0); }, [clip?.id]);
    const [recent, setRecent] = useState<OrvelisClip[] | null>(null);
    useEffect(() => {
        if (clip || recent) return;
        let alive = true;
        loadRecentClips(4).then(list => { if (alive) setRecent(list); }).catch(() => { if (alive) setRecent([]); });
        return () => { alive = false; };
    }, [clip, recent]);

    useEffect(() => {
        const video = videoRef.current;
        if (video && video.readyState >= 1 && selected != null) {
            video.currentTime = selected;
        }
    }, [selected, clip?.id]);

    const seek = (seconds: number) => {
        const v = videoRef.current;
        if (v && typeof v.currentTime === 'number') {
            try { v.currentTime = seconds; v.play?.().catch?.(() => {}); } catch { /* ignore */ }
        }
        onSelectMoment(seconds);
    };

    return (
        <ScrollView style={styles.stage} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.top}>
                <View style={styles.liveDot} />
                <Text style={styles.topText}>{clip ? 'Orvelis is watching' : 'Orvelis'}</Text>
                {clip && <Text numberOfLines={1} style={styles.topRight}>{clipStamp(now)}{duration ? ' / ' + clipStamp(duration) : ''}</Text>}
                {clip && (
                    <Pressable accessibilityRole="button" accessibilityLabel="Stop using this clip" onPress={onClearClip} hitSlop={6}
                        style={({ hovered, focused, pressed }: ButtonState) => [styles.clear, (hovered || focused || pressed) && styles.controlOn]}>
                        <Feather name="x" size={14} color={p.sub} />
                    </Pressable>
                )}
            </View>

            {clip ? (
                <>
                    <View style={styles.frame}>
                        {Platform.OS === 'web' && clip.videoUrl ? (
                            React.createElement('video', {
                                ref: videoRef,
                                src: clip.videoUrl,
                                poster: clip.thumbnailUrl,
                                muted: true,
                                loop: true,
                                autoPlay: true,
                                playsInline: true,
                                controls: false,
                                onTimeUpdate: (e: any) => setNow(e.currentTarget.currentTime || 0),
                                onLoadedMetadata: (e: any) => {
                                    const video = e.currentTarget;
                                    setLength(video.duration || 0);
                                    if (selected != null) video.currentTime = selected;
                                },
                                style: { width: '100%', height: '100%', objectFit: 'cover', display: 'block', background: '#0B0C11' },
                                'aria-label': clip.title,
                            })
                        ) : clip.thumbnailUrl ? (
                            <Image source={{ uri: clip.thumbnailUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                        ) : (
                            <View style={[StyleSheet.absoluteFill, styles.noPoster]}><OrvelisMark size={40} color={p.accent} /></View>
                        )}
                        {thinking && <View pointerEvents="none" style={styles.scan} />}
                        {active > -1 && (
                            <View pointerEvents="none" style={styles.pin}>
                                <View style={styles.pinNum}><Text style={styles.pinNumText}>{active + 1}</Text></View>
                                <Text numberOfLines={2} style={styles.pinText}>{moments[active].text}</Text>
                            </View>
                        )}
                        <View pointerEvents="none" style={styles.caption}>
                            <Text numberOfLines={1} style={styles.captionTitle}>{clip.title}</Text>
                        </View>
                    </View>

                    <View style={styles.timeline}>
                        <View style={styles.track}>
                            <View style={[styles.trackFill, { width: duration ? `${Math.min(100, (now / duration) * 100)}%` : '0%' }]} />
                        </View>
                        {duration > 0 && moments.map((m, i) => (
                            <Pressable key={`${m.seconds}-${i}`} accessibilityRole="button"
                                accessibilityLabel={`Moment ${i + 1} at ${clipStamp(m.seconds)}: ${m.text}`}
                                onPress={() => seek(m.seconds)} hitSlop={3} accessibilityState={{ selected: i === active }}
                                style={({ hovered, focused, pressed }: ButtonState) => [styles.marker, { left: `${Math.min(98, (m.seconds / duration) * 100)}%` }, (hovered || focused || pressed) && styles.controlOn, i === active && styles.markerOn]}>
                                <Text style={[styles.markerText, i === active && { color: p.stage }]}>{i + 1}</Text>
                            </Pressable>
                        ))}
                    </View>
                    <View style={styles.timeLabels}><Text style={styles.timeLabel}>0:00</Text><Text style={styles.timeLabel}>{duration ? clipStamp(duration) : ''}</Text></View>

                    {analysisState === 'loading' && (
                        <View style={styles.status}><ActivityIndicator size="small" color={p.accent} /><Text style={styles.statusText}>Watching the clip and marking moments…</Text></View>
                    )}
                    {analysisState === 'error' && (
                        <View style={styles.status}><Feather name="alert-circle" size={14} color={p.sub} /><Text style={styles.statusText}>Couldn’t mark moments for this clip. You can still ask about it.</Text></View>
                    )}
                    {moments.length > 0 && (
                        <View style={styles.moments}>
                            {moments.map((m, i) => (
                                <Pressable key={`${m.seconds}-${i}-row`} accessibilityRole="button" onPress={() => seek(m.seconds)}
                                    accessibilityState={{ selected: i === active }}
                                    style={({ hovered, focused, pressed }: ButtonState) => [styles.momentRow, (i === active || hovered || focused || pressed) && styles.controlOn]}>
                                    <View style={[styles.num, i === active && styles.numOn]}><Text style={[styles.numText, i === active && { color: p.stage }]}>{i + 1}</Text></View>
                                    <View style={{ flex: 1, minWidth: 0 }}>
                                        <View style={styles.momentMeta}>
                                            <MomentMark kind={m.kind} color={p.accent} />
                                            <Text style={styles.momentKind}>{KIND_LABEL[m.kind]} · {clipStamp(m.seconds)}</Text>
                                        </View>
                                        <Text numberOfLines={2} style={styles.momentText}>{m.text}</Text>
                                    </View>
                                </Pressable>
                            ))}
                        </View>
                    )}
                </>
            ) : (
                <View style={styles.empty}>
                    <View style={styles.emptyHead}>
                        <OrvelisMark size={34} color={p.ink} coreColor={p.accent} />
                        <Text style={styles.emptyKicker}>Watch together</Text>
                    </View>
                    <Text style={styles.emptyTitle}>Pick a clip.{'\n'}I'll watch it with you.</Text>
                    <Text style={styles.emptyText}>I mark the moments that matter, check what it claims and answer questions about any second of it.</Text>
                    {recent === null ? (
                        <View style={styles.status}><ActivityIndicator size="small" color={p.accent} /><Text style={styles.statusText}>Finding clips…</Text></View>
                    ) : recent.length > 0 ? (
                        <View style={styles.picks}>
                            {recent.map(c => (
                                <Pressable key={c.id} accessibilityRole="button" accessibilityLabel={`Watch ${c.title} with Orvelis`} onPress={() => onPickClip(c.id)}
                                    style={({ hovered, pressed, focused }: ButtonState) => [styles.pick, (hovered || focused) && styles.pickOn, pressed && styles.pressed]}>
                                    <Image source={{ uri: c.thumbnailUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                                    <LinearGradient pointerEvents="none" colors={['transparent', 'rgba(9,15,23,0.10)', 'rgba(9,15,23,0.90)']} locations={[0, 0.42, 1]} style={StyleSheet.absoluteFill} />
                                    <View pointerEvents="none" style={styles.playBadge}><Feather name="play" size={13} color="#FFFFFF" /></View>
                                    <Text numberOfLines={2} style={styles.pickTitle}>{c.title}</Text>
                                </Pressable>
                            ))}
                        </View>
                    ) : null}
                    <Pressable accessibilityRole="button" onPress={onFindClip} style={({ hovered, focused, pressed }: ButtonState) => [styles.findClip, (hovered || focused) && styles.findClipOn, pressed && styles.pressed]}>
                        <Text style={styles.findClipText}>{recent?.length ? 'More clips in the feed' : 'Find a clip'}</Text>
                        <Feather name="arrow-right" size={15} color={p.stage} />
                    </Pressable>
                </View>
            )}

            <View style={styles.guide}>
                <View style={styles.guideHead}><Text style={styles.guideTitle}>How to use Orvelis</Text><Text style={styles.guideMeta}>4 steps</Text></View>
                <View style={styles.steps}>
                    {STEPS.map(([title, text], i) => (
                        <View key={title} style={styles.step}>
                            <View style={styles.stepTop}><View style={styles.stepNum}><Text style={styles.stepNumText}>{i + 1}</Text></View><Text style={styles.stepTitle}>{title}</Text></View>
                            <Text style={styles.stepText}>{text}</Text>
                        </View>
                    ))}
                </View>
                <View style={styles.note}><View style={styles.noteDot} /><Text style={styles.noteText}>Orvelis can be wrong. Open a source before you share.</Text></View>
            </View>
        </ScrollView>
    );
}

function makeStyles(p: StagePalette) { return StyleSheet.create({
    stage: { width: 420, maxWidth: 420, backgroundColor: p.stage, margin: 14, marginLeft: 0, borderWidth: 1, borderColor: p.line, borderRadius: 22, overflow: 'hidden' },
    content: { padding: 22, gap: 14, flexGrow: 1 },
    top: { flexDirection: 'row', alignItems: 'center', gap: 9 },
    liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: p.accent },
    topText: { color: p.sub2, fontSize: 13, fontWeight: '600' },
    topRight: { marginLeft: 'auto', color: p.sub, fontSize: 12.5, fontVariant: ['tabular-nums'] },
    clear: { width: 32, height: 32, borderRadius: 16, backgroundColor: p.panel, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: p.line },
    frame: { alignSelf: 'center', width: '82%', maxWidth: 320, aspectRatio: 9 / 16, borderRadius: 18, overflow: 'hidden', backgroundColor: p.panel, borderWidth: 1, borderColor: p.line },
    noPoster: { alignItems: 'center', justifyContent: 'center' },
    scan: { position: 'absolute', left: 0, right: 0, top: '58%', height: 2, backgroundColor: '#D8E7FA', shadowColor: '#D8E7FA', shadowOpacity: .8, shadowRadius: 10 },
    pin: { position: 'absolute', left: 10, right: 10, top: 10, flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 8, borderRadius: 14, backgroundColor: p.accent },
    pinNum: { width: 20, height: 20, borderRadius: 10, backgroundColor: p.stage, alignItems: 'center', justifyContent: 'center' },
    pinNumText: { color: p.accent, fontSize: 11, fontWeight: '700' },
    pinText: { flex: 1, color: p.stage, fontSize: 12.5, lineHeight: 17, fontWeight: '700' },
    caption: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 12, paddingTop: 28, paddingBottom: 12, backgroundColor: 'rgba(11, 12, 17, 0.55)' },
    captionTitle: { color: '#F1F4FA', fontSize: 13, fontWeight: '600' },
    timeline: { height: 26, justifyContent: 'center', marginTop: 4 },
    track: { height: 4, borderRadius: 2, backgroundColor: p.track },
    trackFill: { height: 4, borderRadius: 2, backgroundColor: p.accent },
    marker: { position: 'absolute', top: 2, width: 22, height: 22, borderRadius: 11, marginLeft: -11, backgroundColor: p.stage, borderWidth: 1, borderColor: p.lineStrong, alignItems: 'center', justifyContent: 'center' },
    markerOn: { backgroundColor: p.accent },
    markerText: { color: p.accent, fontSize: 9.5, fontWeight: '700' },
    timeLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -6 },
    timeLabel: { color: p.sub, fontSize: 11.5, fontWeight: '600' },
    status: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 6 },
    statusText: { flex: 1, color: p.sub, fontSize: 12.5, lineHeight: 18 },
    moments: { gap: 6 },
    momentRow: { flexDirection: 'row', gap: 11, paddingVertical: 10, paddingHorizontal: 13, borderRadius: 18, backgroundColor: p.panel },
    controlOn: { backgroundColor: p.wash },
    num: { width: 24, height: 24, borderRadius: 12, backgroundColor: p.stage, alignItems: 'center', justifyContent: 'center' },
    numOn: { backgroundColor: p.accent },
    numText: { color: p.accent, fontSize: 11, fontWeight: '700' },
    momentMeta: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 3 },
    momentKind: { color: p.sub, fontSize: 11.5, fontWeight: '600' },
    momentText: { color: p.ink, fontSize: 13, lineHeight: 18 },
    empty: { alignItems: 'stretch', gap: 12, paddingTop: 10 },
    emptyHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    emptyKicker: { color: p.sub, fontSize: 12.5, fontWeight: '600' },
    emptyTitle: { color: p.ink, fontSize: 26, lineHeight: 30, fontWeight: '700', letterSpacing: -0.7, marginTop: 4 },
    picks: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
    pick: { width: '48%', aspectRatio: 4 / 5, borderRadius: 18, overflow: 'hidden', backgroundColor: '#243042', justifyContent: 'flex-end', padding: 12 },
    pickOn: { opacity: .92 },
    pressed: { opacity: .82 },
    playBadge: { position: 'absolute', top: 9, right: 9, width: 28, height: 28, borderRadius: 14, paddingLeft: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(10,18,28,.68)' },
    pickTitle: { color: '#F1F4FA', fontSize: 13, lineHeight: 17, fontWeight: '700' },
    emptyText: { color: p.sub2, fontSize: 13.5, lineHeight: 20 },
    findClip: { alignSelf: 'flex-start', borderRadius: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, minHeight: 40, paddingHorizontal: 17, backgroundColor: p.action },
    findClipOn: { backgroundColor: p.accent },
    findClipText: { color: p.stage, fontSize: 13.5, fontWeight: '700' },
    guide: { marginTop: 'auto', borderTopWidth: 1, borderTopColor: p.line, paddingTop: 14, gap: 12 },
    guideHead: { flexDirection: 'row', justifyContent: 'space-between' },
    guideTitle: { color: p.ink, fontSize: 13, fontWeight: '700' },
    guideMeta: { color: p.sub, fontSize: 12.5 },
    steps: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    step: { width: '47%', gap: 4 },
    stepTop: { flexDirection: 'row', alignItems: 'center', gap: 7 },
    stepNum: { width: 20, height: 20, borderRadius: 10, backgroundColor: p.accent, alignItems: 'center', justifyContent: 'center' },
    stepNumText: { color: p.stage, fontSize: 11, fontWeight: '700' },
    stepTitle: { color: p.ink, fontSize: 12.5, fontWeight: '700' },
    stepText: { color: p.sub2, fontSize: 12, lineHeight: 17 },
    note: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
    noteDot: { width: 6, height: 6, borderRadius: 3, marginTop: 5, backgroundColor: p.sub },
    noteText: { flex: 1, color: p.sub, fontSize: 11.5, lineHeight: 16 },
}); }
