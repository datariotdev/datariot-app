import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Week, WeekState } from '../../lib/supabase/hooks/useCreatorWeek';
import type { Post } from '../../lib/supabase/hooks/usePosts';

type Props = {
    week: WeekState;
    posts: Pick<Post, 'id' | 'comments'>[];
    postsLoading: boolean;
    postsError: boolean;
    clipCount?: number;
    onInsights: () => void;
    onShareClip?: () => void;
    onTheses: () => void;
    onCreate: () => void;
    onRetry: () => void;
    onRetryPosts: () => void;
};

const ice = '#CCDEFF';
const muted = '#A7B3C6';
const lock = ['01110', '01010', '11111', '11011', '11111'];

function PixelLock() {
    return <View accessible={false}>{lock.map((row, index) => <View key={index} style={s.pixelRow}>
        {[...row].map((cell, x) => <View key={x} style={{ width: 2, height: 2, backgroundColor: cell === '1' ? ice : 'transparent' }} />)}
    </View>)}</View>;
}

function WeekChart({ week }: { week: Week }) {
    const peak = Math.max(1, ...week.days.map(d => d.views));
    return <View accessible accessibilityLabel={week.days.map(d => d.day + ': ' + d.views + ' views').join(', ')} style={s.chart}>
        {week.days.map((day, i) => {
            const cells = Math.ceil(day.views / peak * 7);
            return <View key={day.day} style={s.column}>
                {Array.from({ length: 7 }, (_, y) => <View key={y} style={[s.cell, {
                    backgroundColor: 7 - y <= cells ? (i === 6 ? '#FFFFFF' : '#A9C8FC') : '#303946',
                }]} />)}
            </View>;
        })}
    </View>;
}

export function CreatorActivityCard({ week, posts, postsLoading, postsError, clipCount, onInsights, onTheses, onCreate, onRetry, onRetryPosts, onShareClip }: Props) {
    const data = week.status === 'ready' ? week.week : null;
    const delta = data ? data.total - data.previous : 0;
    const comparison = delta === 0 ? 'Same as last week' : (delta > 0 ? '+' : '−') + Math.abs(delta).toLocaleString('en') + ' vs last week';
    const firstClip = clipCount === 0;
    const answered = posts.filter(post => post.comments > 0).length;
    const replies = posts.reduce((sum, post) => sum + post.comments, 0);
    const conversation = postsError ? 'Couldn’t load theses. Retry →' : postsLoading ? 'Loading theses…' : !posts.length
        ? 'Start your first thesis →' : posts.length + (posts.length === 1 ? ' thesis' : ' theses') + ' · ' +
            (replies ? replies.toLocaleString('en') + (replies === 1 ? ' reply' : ' replies') : 'Awaiting a first reply');
    let clipAction = onInsights;
    if (firstClip) clipAction = onCreate;
    else if (week.status === 'error') clipAction = onRetry;
    else if (data?.total === 0 && onShareClip) clipAction = onShareClip;
    return <View testID="creator-activity" style={s.panel}>
        <View style={s.heading}><Text accessibilityRole="header" style={s.title}>Creator activity</Text>
            <View style={s.privacy}><PixelLock /><Text style={s.meta}>Only you</Text></View></View>
        <Pressable accessibilityRole="button" onPress={clipAction}
            style={({ pressed }) => [s.section, pressed && s.pressed]}>
            <View style={s.heading}><Text style={s.eyebrow}>Clip insights</Text><Text style={s.meta}>Last 7 days</Text></View>
            {firstClip ? <Text style={s.prompt}>Publish your first clip →</Text> : data ? <>
                <View style={s.figures}><View style={s.metric}>
                    {data.total > 0 ? <><Text style={s.number}>{data.total.toLocaleString('en')}</Text><Text style={s.meta}>views</Text></>
                        : <Text style={s.prompt}>{onShareClip ? 'Share your latest clip →' : 'Explore clip insights →'}</Text>}
                </View><WeekChart week={data} /></View>
                {(data.total > 0 || data.previous > 0) && <Text style={s.change}>{comparison}</Text>}
            </> : <Text style={s.prompt}>{week.status === 'error' ? 'Weekly views unavailable. Retry →' : 'Loading weekly views…'}</Text>}
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={'Conversations. ' + conversation + (posts.length && !postsLoading && !postsError ? '. ' + answered + ' theses answered.' : '')}
            onPress={postsError ? onRetryPosts : onTheses} style={({ pressed }) => [s.section, s.conversations, pressed && s.pressed]}>
            <Text style={s.eyebrow}>Conversations</Text><Text style={s.prompt}>{conversation}</Text>
            {!postsError && !postsLoading && posts.length > 0 && <><View style={s.strip}>{posts.map(post => <View key={post.id} style={[s.square, post.comments > 0 && s.filled]} />)}</View>
                <Text style={s.meta}>{answered} of {posts.length} answered</Text></>}
        </Pressable>
    </View>;
}
const s = StyleSheet.create({
    panel: { width: 342, maxWidth: '100%', backgroundColor: '#1B212A', borderRadius: 19, paddingHorizontal: 19, paddingTop: 17, paddingBottom: 3 },
    heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
    privacy: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    pixelRow: { flexDirection: 'row' },
    title: { fontSize: 18, fontWeight: '700', color: '#F6F8FC', letterSpacing: -0.6 },
    meta: { fontSize: 12, color: muted },
    section: { paddingVertical: 15, gap: 8, borderRadius: 4 },
    conversations: { borderTopWidth: 1, borderColor: '#38414D' },
    eyebrow: { fontSize: 13, fontWeight: '600', color: ice },
    figures: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
    metric: { flex: 1, minWidth: 0 },
    number: { fontSize: 35, fontWeight: '700', color: '#FFFFFF', letterSpacing: -1.4, fontVariant: ['tabular-nums'] },
    chart: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
    column: { gap: 2 }, cell: { width: 8, height: 4 },
    change: { color: ice, fontSize: 12 },
    prompt: { fontSize: 15, color: '#EDF2FB', lineHeight: 21 },
    strip: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
    square: { width: 9, height: 9, borderWidth: 1, borderColor: '#8191A6' },
    filled: { backgroundColor: ice, borderColor: ice },
    pressed: { opacity: 0.75 },
});
