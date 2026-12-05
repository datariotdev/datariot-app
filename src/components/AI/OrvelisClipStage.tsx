import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
};

/** Dark "Orvelis is watching" panel: the clip, its moments on a timeline, and how to use Orvelis. */
export function OrvelisClipStage({ clip, analysis, analysisState, selected, onSelectMoment, onFindClip, onClearClip, onPickClip, thinking }: Props) {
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
                    <Pressable accessibilityRole="button" accessibilityLabel="Stop using this clip" onPress={onClearClip} hitSlop={8} style={styles.clear}>
                        <Feather name="x" size={14} color={SUB} />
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
                                onLoadedMetadata: (e: any) => setLength(e.currentTarget.duration || 0),
                                style: { width: '100%', height: '100%', objectFit: 'cover', display: 'block', background: STAGE },
                                'aria-label': clip.title,
                            })
                        ) : clip.thumbnailUrl ? (
                            <Image source={{ uri: clip.thumbnailUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                        ) : (
                            <View style={[StyleSheet.absoluteFill, styles.noPoster]}><OrvelisMark size={40} color={ICE} /></View>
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
                                onPress={() => seek(m.seconds)}
                                style={[styles.marker, { left: `${Math.min(98, (m.seconds / duration) * 100)}%` }, i === active && styles.markerOn]}>
                                <Text style={[styles.markerText, i === active && { color: STAGE }]}>{i + 1}</Text>
                            </Pressable>
                        ))}
                    </View>
                    <View style={styles.timeLabels}><Text style={styles.timeLabel}>0:00</Text><Text style={styles.timeLabel}>{duration ? clipStamp(duration) : ''}</Text></View>

                    {analysisState === 'loading' && (
                        <View style={styles.status}><ActivityIndicator size="small" color={ICE} /><Text style={styles.statusText}>Watching the clip and marking moments…</Text></View>
                    )}
                    {analysisState === 'error' && (
                        <View style={styles.status}><Feather name="alert-circle" size={14} color={SUB} /><Text style={styles.statusText}>Couldn’t mark moments for this clip. You can still ask about it.</Text></View>
                    )}
                    {moments.length > 0 && (
                        <View style={styles.moments}>
                            {moments.map((m, i) => (
                                <Pressable key={`${m.seconds}-${i}-row`} accessibilityRole="button" onPress={() => seek(m.seconds)}
                                    style={({ hovered }: any) => [styles.momentRow, (i === active || hovered) && styles.momentRowOn]}>
                                    <View style={[styles.num, i === active && styles.numOn]}><Text style={[styles.numText, i === active && { color: STAGE }]}>{i + 1}</Text></View>
                                    <View style={{ flex: 1, minWidth: 0 }}>
                                        <View style={styles.momentMeta}>
                                            <MomentMark kind={m.kind} />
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
                        <OrvelisMark size={34} color={INK} coreColor={ICE} />
                        <Text style={styles.emptyKicker}>Watch together</Text>
                    </View>
                    <Text style={styles.emptyTitle}>Pick a clip.{'\n'}I'll watch it with you.</Text>
                    <Text style={styles.emptyText}>I mark the moments that matter, check what it claims and answer questions about any second of it.</Text>
                    {recent === null ? (
                        <View style={styles.status}><ActivityIndicator size="small" color={ICE} /><Text style={styles.statusText}>Finding clips…</Text></View>
                    ) : recent.length > 0 ? (
                        <View style={styles.picks}>
                            {recent.map(c => (
                                <Pressable key={c.id} accessibilityRole="button" accessibilityLabel={`Watch ${c.title} with Orvelis`} onPress={() => onPickClip(c.id)}
                                    style={({ hovered, pressed }: any) => [styles.pick, (hovered || pressed) && styles.pickOn]}>
                                    <Image source={{ uri: c.thumbnailUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                                    <View style={styles.pickShade} />
                                    <View style={styles.pickBadge}><MomentMark kind="claim" color={STAGE} size={7} /><Text style={styles.pickBadgeText}>Unpack</Text></View>
                                    <Text numberOfLines={2} style={styles.pickTitle}>{c.title}</Text>
                                </Pressable>
                            ))}
                        </View>
                    ) : null}
                    <Pressable accessibilityRole="button" onPress={onFindClip} style={({ pressed }) => [styles.findClip, { opacity: pressed ? .7 : 1 }]}>
                        <Text style={styles.findClipText}>{recent?.length ? 'More clips in the feed' : 'Find a clip'}</Text>
                        <Feather name="arrow-right" size={15} color={STAGE} />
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

const styles = StyleSheet.create({
    stage: { width: 420, maxWidth: 420, backgroundColor: STAGE },
    content: { padding: 22, gap: 14, flexGrow: 1 },
    top: { flexDirection: 'row', alignItems: 'center', gap: 9 },
    liveDot: { width: 8, height: 8, backgroundColor: ICE },
    topText: { color: '#C9D3E2', fontSize: 13, fontWeight: '600' },
    topRight: { marginLeft: 'auto', color: SUB, fontSize: 12.5, fontVariant: ['tabular-nums'] },
    clear: { width: 26, height: 26, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: LINE },
    frame: { alignSelf: 'center', width: '82%', maxWidth: 320, aspectRatio: 9 / 16, overflow: 'hidden', backgroundColor: PANEL, borderWidth: 1, borderColor: LINE },
    noPoster: { alignItems: 'center', justifyContent: 'center' },
    scan: { position: 'absolute', left: 0, right: 0, top: '58%', height: 2, backgroundColor: ICE, shadowColor: ICE, shadowOpacity: .8, shadowRadius: 10 },
    pin: { position: 'absolute', left: 10, right: 10, top: 10, flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 8, backgroundColor: ICE },
    pinNum: { width: 20, height: 20, backgroundColor: STAGE, alignItems: 'center', justifyContent: 'center' },
    pinNumText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
    pinText: { flex: 1, color: STAGE, fontSize: 12.5, lineHeight: 17, fontWeight: '700' },
    caption: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 12, paddingTop: 28, paddingBottom: 12, backgroundColor: 'rgba(11, 12, 17, 0.55)' },
    captionTitle: { color: INK, fontSize: 13, fontWeight: '600' },
    timeline: { height: 26, justifyContent: 'center', marginTop: 4 },
    track: { height: 4, backgroundColor: 'rgba(216, 231, 250, 0.18)' },
    trackFill: { height: 4, backgroundColor: ICE },
    marker: { position: 'absolute', top: 4, width: 18, height: 18, marginLeft: -9, backgroundColor: STAGE, borderWidth: 2, borderColor: ICE, alignItems: 'center', justifyContent: 'center' },
    markerOn: { backgroundColor: ICE },
    markerText: { color: ICE, fontSize: 9.5, fontWeight: '700' },
    timeLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -6 },
    timeLabel: { color: SUB, fontSize: 11.5, fontWeight: '600' },
    status: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 6 },
    statusText: { flex: 1, color: SUB, fontSize: 12.5, lineHeight: 18 },
    moments: { gap: 6 },
    momentRow: { flexDirection: 'row', gap: 11, padding: 10, borderWidth: 1, borderColor: LINE, backgroundColor: PANEL },
    momentRowOn: { borderColor: 'rgba(216, 231, 250, 0.45)' },
    num: { width: 22, height: 22, borderWidth: 1.5, borderColor: ICE, alignItems: 'center', justifyContent: 'center' },
    numOn: { backgroundColor: ICE },
    numText: { color: ICE, fontSize: 11, fontWeight: '700' },
    momentMeta: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 3 },
    momentKind: { color: SUB, fontSize: 11.5, fontWeight: '600' },
    momentText: { color: INK, fontSize: 13, lineHeight: 18 },
    empty: { alignItems: 'stretch', gap: 12, paddingTop: 10 },
    emptyHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    emptyKicker: { color: SUB, fontSize: 12.5, fontWeight: '600' },
    emptyTitle: { color: INK, fontSize: 26, lineHeight: 30, fontWeight: '700', letterSpacing: -0.7, marginTop: 4 },
    picks: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
    pick: { width: '48%', aspectRatio: 4 / 5, overflow: 'hidden', backgroundColor: PANEL, borderWidth: 1, borderColor: LINE, justifyContent: 'flex-end', padding: 10 },
    pickOn: { borderColor: ICE },
    pickShade: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(11, 12, 17, 0.35)' },
    pickBadge: { position: 'absolute', top: 8, left: 8, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 7, paddingVertical: 4, backgroundColor: ICE },
    pickBadgeText: { color: STAGE, fontSize: 11, fontWeight: '700' },
    pickTitle: { color: INK, fontSize: 13, lineHeight: 17, fontWeight: '700' },
    emptyText: { color: '#C9D3E2', fontSize: 13.5, lineHeight: 20 },
    findClip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 42, paddingHorizontal: 16, backgroundColor: ICE },
    findClipText: { color: STAGE, fontSize: 13.5, fontWeight: '700' },
    guide: { marginTop: 'auto', borderTopWidth: 1, borderTopColor: LINE, paddingTop: 14, gap: 12 },
    guideHead: { flexDirection: 'row', justifyContent: 'space-between' },
    guideTitle: { color: INK, fontSize: 13, fontWeight: '700' },
    guideMeta: { color: SUB, fontSize: 12.5 },
    steps: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    step: { width: '47%', gap: 4 },
    stepTop: { flexDirection: 'row', alignItems: 'center', gap: 7 },
    stepNum: { width: 20, height: 20, backgroundColor: ICE, alignItems: 'center', justifyContent: 'center' },
    stepNumText: { color: STAGE, fontSize: 11, fontWeight: '700' },
    stepTitle: { color: INK, fontSize: 12.5, fontWeight: '700' },
    stepText: { color: '#C9D3E2', fontSize: 12, lineHeight: 17 },
    note: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
    noteDot: { width: 6, height: 6, marginTop: 5, backgroundColor: SUB },
    noteText: { flex: 1, color: SUB, fontSize: 11.5, lineHeight: 16 },
});
