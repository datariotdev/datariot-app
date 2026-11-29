/** @jsxImportSource react */
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Platform,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    useWindowDimensions,
    View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useFocusEffect, useRouter, type Href } from 'expo-router';
import { SafeAreaView } from '../components/UI/SafeAreaView';
import { ResponsiveLayout } from '../components/Layout/ResponsiveLayout';
import { usePalette } from '../design-system/palette';
import { useNotifications } from '../components/Notifications/NotificationsProvider';
import { useAuth } from '../lib/supabase/hooks/useAuth';
import { ActivityNotification, notificationTarget, notificationTime } from '../lib/supabase/notifications';
import { PlatformUpdates } from '../components/Notifications/PlatformUpdates';

const STYLE_ID = 'datariot-notifications-screen-css';
const NOTIFICATIONS_CSS = `
[data-testid="notification-row"],
[data-testid="notification-shortcut"],
[data-testid="notification-mark-read"],
[data-testid="notification-filter-tab"] {
    transition: background-color 160ms cubic-bezier(0.23, 1, 0.32, 1),
                border-color 160ms cubic-bezier(0.23, 1, 0.32, 1),
                transform 140ms cubic-bezier(0.23, 1, 0.32, 1);
}
[data-testid="notification-row"]:active,
[data-testid="notification-shortcut"]:active,
[data-testid="notification-mark-read"]:active {
    transform: scale(0.99);
}
[data-testid="notification-row-arrow"],
[data-testid="notification-shortcut-arrow"] {
    transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1), opacity 160ms ease;
}
@media (hover: hover) and (pointer: fine) {
    [role="button"][data-testid="notification-row"]:hover,
    [role="link"][data-testid="notification-shortcut"]:hover,
    [role="button"][data-testid="notification-mark-read"]:hover,
    [role="tab"][data-testid="notification-filter-tab"]:hover {
        filter: none;
    }
    [data-testid="notification-row"]:hover [data-testid="notification-row-arrow"],
    [data-testid="notification-shortcut"]:hover [data-testid="notification-shortcut-arrow"] {
        transform: translate3d(2px, -2px, 0);
    }
}
@media (prefers-reduced-motion: reduce) {
    [data-testid="notification-row"],
    [data-testid="notification-shortcut"],
    [data-testid="notification-mark-read"],
    [data-testid="notification-filter-tab"],
    [data-testid="notification-row-arrow"],
    [data-testid="notification-shortcut-arrow"] {
        transition: opacity 140ms ease, background-color 140ms ease, border-color 140ms ease !important;
        transform: none !important;
    }
}
`;

const EVENT_ICONS: Record<string, React.ComponentProps<typeof Feather>['name']> = {
    follow: 'user-plus',
    video_like: 'heart',
    post_like: 'heart',
    comment_like: 'heart',
    comment: 'message-circle',
    reply: 'corner-up-left',
    message: 'mail',
};

const QUICK_SHORTCUTS: readonly {
    label: string;
    detail: string;
    icon: React.ComponentProps<typeof Feather>['name'];
    route: Href;
}[] = [
    { label: 'Inbox', detail: 'Direct conversations', icon: 'message-square', route: '/inbox' },
    { label: 'Saved clips', detail: 'Your bookmarked library', icon: 'bookmark', route: '/profile?tab=saved' },
    { label: 'Discover', detail: 'Active debates & topics', icon: 'compass', route: '/discover' },
];

export function NotificationRow({
    item,
    disabled,
    onPress,
}: {
    item: ActivityNotification;
    disabled: boolean;
    onPress: () => void;
}) {
    const p = usePalette();
    const [imageFailed, setImageFailed] = useState(false);
    const [hovered, setHovered] = useState(false);
    const name = item.actor?.display_name || item.actor?.username || 'Someone';
    const action = item.title || 'New activity';
    const ink = p.isDark ? '#D9E4FF' : '#25466D';
    const softInk = p.isDark ? '#BDD1F1' : '#3D5F8A';
    const unreadBg = p.isDark ? '#152132' : '#EDF4FD';
    const unreadBorder = p.isDark ? '#2D4360' : '#C4D7F0';
    const hoverBorder = p.isDark ? 'rgba(217, 228, 255, 0.22)' : 'rgba(37, 70, 109, 0.22)';
    const dotColor = p.isDark ? '#9CC0FF' : '#3B66A8';

    return (
        <Pressable
            testID="notification-row"
            accessibilityRole="button"
            accessibilityLabel={`${name} ${action}${item.is_read ? '' : ', unread'}`}
            disabled={disabled}
            onPress={onPress}
            onHoverIn={() => setHovered(true)}
            onHoverOut={() => setHovered(false)}
            style={({ pressed }) => [
                styles.row,
                {
                    backgroundColor: !item.is_read
                        ? unreadBg
                        : hovered
                            ? p.cardHigh
                            : p.card,
                    borderColor: !item.is_read
                        ? unreadBorder
                        : hovered
                            ? hoverBorder
                            : p.border,
                    opacity: pressed ? 0.78 : 1,
                },
            ]}
        >
            <View style={[styles.avatar, { backgroundColor: p.isDark ? '#1D293B' : '#E5EEFB' }]}>
                {item.actor?.avatar_url && !imageFailed ? (
                    <Image source={{ uri: item.actor.avatar_url }} style={styles.avatarImage} onError={() => setImageFailed(true)} />
                ) : (
                    <Text style={[styles.initial, { color: ink }]}>{name.charAt(0).toUpperCase()}</Text>
                )}
                <View style={[styles.eventIcon, { backgroundColor: p.card, borderColor: p.border }]}>
                    <Feather aria-hidden name={EVENT_ICONS[item.type] || 'bell'} size={11} color={softInk} />
                </View>
            </View>

            <View style={styles.rowContent}>
                <View style={styles.rowTopLine}>
                    <Text style={[styles.rowText, { color: p.text }]}>
                        <Text style={styles.name}>{name}</Text> {action}
                    </Text>
                </View>
                {!!item.body && (
                    <Text numberOfLines={2} style={[styles.preview, { color: p.sub }]}>
                        {item.body}
                    </Text>
                )}
                <Text style={[styles.time, { color: p.faint }]}>{notificationTime(item.created_at)}</Text>
            </View>

            <View style={styles.rowTrailing}>
                {!item.is_read && <View style={[styles.unreadDot, { backgroundColor: dotColor }]} />}
                <View testID="notification-row-arrow" style={{ opacity: hovered || !item.is_read ? 1 : 0.45 }}>
                    <Feather aria-hidden name="arrow-up-right" size={14} color={hovered || !item.is_read ? ink : p.faint} />
                </View>
            </View>
        </Pressable>
    );
}

function QuickShortcuts() {
    const p = usePalette();
    const router = useRouter();
    const [hoveredRoute, setHoveredRoute] = useState<string | null>(null);
    const ink = p.isDark ? '#D9E4FF' : '#25466D';
    const softInk = p.isDark ? '#BDD1F1' : '#3D5F8A';
    const tileBg = p.isDark ? '#172131' : '#EDF3FC';
    const tileHoverBg = p.isDark ? '#253449' : '#DCE9FA';

    return (
        <View style={[styles.shortcutsCard, { backgroundColor: p.card, borderColor: p.border }]}>
            <Text accessibilityRole="header" aria-level={2} style={[styles.shortcutsTitle, { color: p.text }]}>
                Jump back in
            </Text>
            <View style={styles.shortcutsList}>
                {QUICK_SHORTCUTS.map((entry, idx) => {
                    const key = String(entry.route);
                    const active = hoveredRoute === key;
                    return (
                        <Pressable
                            key={entry.label}
                            testID="notification-shortcut"
                            accessibilityRole="link"
                            accessibilityLabel={`${entry.label}. ${entry.detail}`}
                            onPress={() => router.push(entry.route)}
                            onHoverIn={() => setHoveredRoute(key)}
                            onHoverOut={() => setHoveredRoute(prev => (prev === key ? null : prev))}
                            style={({ pressed }) => [
                                styles.shortcutRow,
                                idx > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: p.border },
                                {
                                    backgroundColor: active ? (p.isDark ? 'rgba(217, 228, 255, 0.045)' : 'rgba(61, 95, 138, 0.035)') : 'transparent',
                                    opacity: pressed ? 0.75 : 1,
                                },
                            ]}
                        >
                            <View style={[styles.shortcutIcon, { backgroundColor: active ? tileHoverBg : tileBg }]}>
                                <Feather aria-hidden name={entry.icon} size={15} color={active ? ink : softInk} />
                            </View>
                            <View style={styles.shortcutCopy}>
                                <Text style={[styles.shortcutLabel, { color: p.text }]}>{entry.label}</Text>
                                <Text numberOfLines={1} style={[styles.shortcutDetail, { color: p.sub }]}>{entry.detail}</Text>
                            </View>
                            <View testID="notification-shortcut-arrow">
                                <Feather aria-hidden name="arrow-up-right" size={13} color={active ? ink : p.faint} />
                            </View>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
}

export default function NotificationsScreen() {
    const p = usePalette();
    const router = useRouter();
    const { width } = useWindowDimensions();
    const desktop = Platform.OS === 'web' && width >= 960;
    const { user, loading: authLoading } = useAuth();
    const activity = useNotifications();
    const { refresh } = activity;

    useEffect(() => {
        if (Platform.OS !== 'web' || typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
        const el = document.createElement('style');
        el.id = STYLE_ID;
        el.textContent = NOTIFICATIONS_CSS;
        document.head.appendChild(el);
    }, []);

    useFocusEffect(useCallback(() => {
        void refresh();
    }, [refresh]));

    const refreshAll = () => { void refresh(); };

    const openNotification = async (item: ActivityNotification) => {
        const target = notificationTarget(item);
        if (!target) {
            Alert.alert('Content unavailable', 'This content or account is no longer available.');
            await activity.markRead(item.id);
            return;
        }
        const marked = await activity.markRead(item.id);
        if (marked) router.push(target);
    };

    const ink = p.isDark ? '#D9E4FF' : '#25466D';
    const softInk = p.isDark ? '#BDD1F1' : '#3D5F8A';
    const unreadDotColor = p.isDark ? '#9CC0FF' : '#3B66A8';
    const unreadPillBg = p.isDark ? '#1A273B' : '#E8F0FC';
    const filterTrackBg = p.isDark ? '#121823' : '#EEF3FA';
    const canMarkRead = !!user && activity.unreadCount > 0 && activity.items.length > 0 && !activity.markingRead && !activity.loading;

    const filterTabs = !!user && (
        <View accessibilityRole="tablist" style={[styles.filters, { backgroundColor: filterTrackBg, borderColor: p.border }]}>
            {(['all', 'unread'] as const).map(filter => {
                const selected = activity.filter === filter;
                return (
                    <Pressable
                        key={filter}
                        testID="notification-filter-tab"
                        accessibilityRole="tab"
                        accessibilityState={{ selected }}
                        disabled={activity.markingRead}
                        onPress={() => activity.setFilter(filter)}
                        style={[
                            styles.filter,
                            selected && { backgroundColor: p.card, borderColor: p.border },
                        ]}
                    >
                        <Text
                            style={[
                                styles.filterLabel,
                                {
                                    color: selected ? p.text : p.sub,
                                    fontFamily: selected ? p.fonts.semibold : p.fonts.medium,
                                },
                            ]}
                        >
                            {filter === 'all' ? 'All activity' : 'Unread'}
                        </Text>
                        {filter === 'unread' && activity.unreadCount > 0 && (
                            <View style={[styles.filterBadge, { backgroundColor: unreadPillBg }]}>
                                <Text style={[styles.filterBadgeText, { color: ink }]}>{activity.unreadCount}</Text>
                            </View>
                        )}
                    </Pressable>
                );
            })}
        </View>
    );

    const empty = (
        <View style={[styles.empty, { backgroundColor: p.card, borderColor: p.border }]}>
            <View style={[styles.emptyIcon, { backgroundColor: unreadPillBg }]}>
                <Feather
                    aria-hidden
                    name={activity.filter === 'unread' ? 'check' : 'bell'}
                    size={19}
                    color={softInk}
                />
            </View>
            <Text style={[styles.emptyTitle, { color: p.text }]}>
                {!user ? 'Your activity, in one place' : activity.filter === 'unread' ? 'You’re all caught up' : 'Make the first connection'}
            </Text>
            <Text style={[styles.emptyText, { color: p.sub }]}>
                {!user
                    ? 'Sign in to see replies, likes, and new followers.'
                    : activity.filter === 'unread'
                        ? 'You’ve seen every update. Explore new clips and debates while you’re here.'
                        : 'Follow a creator, leave a thought, or start a conversation. Your replies will land here.'}
            </Text>
            {!!user ? (
                <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push('/discover')}
                    style={[styles.emptyAction, { backgroundColor: p.isDark ? '#1E2C40' : '#E6EFFC' }]}
                >
                    <Text style={[styles.emptyActionLabel, { color: ink }]}>Find your people</Text>
                    <Feather aria-hidden name="arrow-right" size={14} color={ink} />
                </Pressable>
            ) : (
                <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push('/auth/login')}
                    style={[styles.emptyAction, { backgroundColor: p.isDark ? '#D9E4FF' : '#182940' }]}
                >
                    <Text style={[styles.emptyActionLabel, { color: p.isDark ? '#101928' : '#F7FAFF' }]}>Sign in</Text>
                    <Feather aria-hidden name="arrow-right" size={14} color={p.isDark ? '#101928' : '#F7FAFF'} />
                </Pressable>
            )}
        </View>
    );

    const activitySection = (
        <View style={styles.forYouSection}>
            <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionTitleGroup}>
                    <Text accessibilityRole="header" aria-level={2} style={[styles.sectionTitle, { color: p.text }]}>
                        For you
                    </Text>
                    <Text style={[styles.sectionHint, { color: p.sub }]}>
                        {activity.filter === 'unread' ? 'Unread notifications' : 'Replies, reactions & follows'}
                    </Text>
                </View>
                {!desktop && filterTabs}
            </View>

            {activity.loading || authLoading ? (
                <View style={[styles.loadingBox, { backgroundColor: p.card, borderColor: p.border }]}>
                    <ActivityIndicator color={softInk} />
                </View>
            ) : activity.items.length > 0 ? (
                <View style={styles.rowsList}>
                    {activity.items.map(item => (
                        <NotificationRow
                            key={`${item.id}:${item.actor?.avatar_url}`}
                            item={item}
                            disabled={activity.markingRead}
                            onPress={() => { void openNotification(item); }}
                        />
                    ))}
                </View>
            ) : !activity.error ? empty : null}

            {activity.hasMore && (
                <Pressable
                    accessibilityRole="button"
                    disabled={activity.loadingMore || activity.refreshing}
                    onPress={() => { void activity.loadMore(); }}
                    style={[styles.loadMore, { backgroundColor: p.card, borderColor: p.border }]}
                >
                    {activity.loadingMore ? (
                        <ActivityIndicator color={softInk} />
                    ) : (
                        <Text style={[styles.loadMoreLabel, { color: ink }]}>Load older notifications</Text>
                    )}
                </Pressable>
            )}
        </View>
    );

    return (
        <ResponsiveLayout>
            <SafeAreaView edges={['top', 'bottom']} style={[styles.screen, desktop && styles.screenDesktop, { backgroundColor: p.bg }]}>
                <View style={[styles.header, desktop && styles.headerDesktop, { borderBottomColor: p.border }]}>
                    <View style={styles.headerLeft}>
                        {!desktop && (
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel="Go back"
                                style={[styles.back, { backgroundColor: p.isDark ? '#151B26' : '#EFF3FA' }]}
                                onPress={() => router.canGoBack() ? router.back() : router.replace('/')}
                            >
                                <Feather aria-hidden name="chevron-left" size={20} color={p.text} />
                            </Pressable>
                        )}
                        <View style={styles.heading}>
                            <View style={styles.titleRow}>
                                <Text accessibilityRole="header" aria-level={1} style={[styles.title, desktop && styles.titleDesktop, { color: p.text }]}>
                                    Notifications
                                </Text>
                                {activity.unreadCount > 0 && (
                                    <View style={[styles.unreadPill, { backgroundColor: unreadPillBg }]}>
                                        <View style={[styles.unreadPillDot, { backgroundColor: unreadDotColor }]} />
                                        <Text accessibilityLiveRegion="polite" style={[styles.unreadPillText, { color: ink }]}>
                                            {activity.unreadCount} unread
                                        </Text>
                                    </View>
                                )}
                            </View>
                            {!activity.unreadCount && (
                                <Text accessibilityLiveRegion="polite" style={[styles.subtitle, { color: p.sub }]}>
                                    Your people and recent activity
                                </Text>
                            )}
                        </View>
                    </View>

                    <View style={styles.headerRight}>
                        {desktop && filterTabs}
                        {!!user && (
                            <Pressable
                                testID="notification-mark-read"
                                accessibilityRole="button"
                                accessibilityLabel="Mark all notifications as read"
                                disabled={!canMarkRead}
                                onPress={() => { void activity.markRead(); }}
                                style={({ pressed }) => [
                                    styles.markReadBtn,
                                    {
                                        backgroundColor: canMarkRead ? (p.isDark ? '#1B273A' : '#EAF1FC') : 'transparent',
                                        borderColor: canMarkRead ? (p.isDark ? '#2E4360' : '#C9DAF2') : p.border,
                                        opacity: !canMarkRead ? 0.42 : pressed ? 0.75 : 1,
                                    },
                                ]}
                            >
                                {activity.markingRead ? (
                                    <ActivityIndicator size="small" color={softInk} />
                                ) : (
                                    <Feather aria-hidden name="check" size={14} color={canMarkRead ? ink : p.sub} />
                                )}
                                {desktop && (
                                    <Text style={[styles.markReadLabel, { color: canMarkRead ? ink : p.sub }]}>
                                        Mark all read
                                    </Text>
                                )}
                            </Pressable>
                        )}
                    </View>
                </View>

                {!!(activity.error || activity.actionError) && (
                    <View style={[styles.errorBanner, desktop && styles.errorBannerDesktop, { backgroundColor: p.card, borderColor: p.border }]}>
                        <Text accessibilityRole="alert" style={[styles.errorText, { color: p.sub }]}>
                            {activity.actionError || activity.error}
                        </Text>
                        {!!activity.error && (
                            <Pressable accessibilityRole="button" onPress={() => { void refresh(); }} style={styles.retry}>
                                <Text style={[styles.retryText, { color: ink }]}>Try again</Text>
                            </Pressable>
                        )}
                    </View>
                )}

                <ScrollView
                    style={styles.scroll}
                    contentContainerStyle={[styles.scrollContent, desktop && styles.scrollContentDesktop]}
                    showsVerticalScrollIndicator={false}
                    refreshControl={<RefreshControl refreshing={activity.refreshing && !activity.loading} onRefresh={refreshAll} tintColor={softInk} />}
                >
                    {desktop ? (
                        <View style={styles.desktopColumns}>
                            <View style={styles.primaryColumn}>
                                {activitySection}
                            </View>
                            <View style={styles.companionColumn}>
                                <PlatformUpdates />
                                <QuickShortcuts />
                            </View>
                        </View>
                    ) : (
                        <View style={styles.mobileStack}>
                            {activitySection}
                            <PlatformUpdates />
                        </View>
                    )}
                </ScrollView>
            </SafeAreaView>
        </ResponsiveLayout>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, width: '100%', maxWidth: 860, alignSelf: 'center' },
    screenDesktop: { maxWidth: 1160 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 14,
        gap: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    headerDesktop: {
        paddingHorizontal: 28,
        paddingTop: 22,
        paddingBottom: 18,
    },
    headerLeft: {
        flex: 1,
        minWidth: 0,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        flexShrink: 0,
    },
    back: {
        width: 38,
        height: 38,
        borderRadius: 11,
        alignItems: 'center',
        justifyContent: 'center',
    },
    heading: { flex: 1, minWidth: 0, gap: 3 },
    titleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10 },
    title: { fontFamily: 'Outfit_600SemiBold', fontSize: 25, lineHeight: 30, letterSpacing: -0.6 },
    titleDesktop: { fontSize: 30, lineHeight: 34, letterSpacing: -0.8 },
    subtitle: { fontFamily: 'Inter_400Regular', fontSize: 12.5 },
    unreadPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        borderRadius: 999,
        paddingHorizontal: 10,
        paddingVertical: 4,
    },
    unreadPillDot: { width: 6, height: 6, borderRadius: 3 },
    unreadPillText: { fontFamily: 'SpaceGrotesk_500Medium', fontSize: 11.5, fontVariant: ['tabular-nums'] },

    markReadBtn: {
        minHeight: 36,
        minWidth: 36,
        borderRadius: 10,
        borderWidth: 1,
        paddingHorizontal: 11,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
    markReadLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },

    filters: {
        flexDirection: 'row',
        padding: 3,
        borderRadius: 11,
        borderWidth: 1,
        gap: 3,
    },
    filter: {
        minHeight: 30,
        paddingHorizontal: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'transparent',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
    filterLabel: { fontSize: 12 },
    filterBadge: {
        minWidth: 18,
        height: 18,
        borderRadius: 9,
        paddingHorizontal: 5,
        alignItems: 'center',
        justifyContent: 'center',
    },
    filterBadgeText: { fontFamily: 'SpaceGrotesk_500Medium', fontSize: 10.5, fontVariant: ['tabular-nums'] },

    scroll: { flex: 1 },
    scrollContent: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 48 },
    scrollContentDesktop: { paddingHorizontal: 28, paddingTop: 24, paddingBottom: 56 },
    desktopColumns: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 28,
    },
    primaryColumn: { flex: 1, minWidth: 0, gap: 30 },
    companionColumn: { width: 336, flexShrink: 0, gap: 16 },
    mobileStack: { gap: 26 },

    forYouSection: { gap: 14 },
    sectionHeaderRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
    },
    sectionTitleGroup: { gap: 2 },
    sectionTitle: { fontFamily: 'Outfit_600SemiBold', fontSize: 19, letterSpacing: -0.35 },
    sectionHint: { fontFamily: 'Inter_400Regular', fontSize: 12.5 },

    rowsList: { gap: 8 },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
        gap: 13,
        borderRadius: 16,
        borderWidth: 1,
        minHeight: 74,
    },
    avatar: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    avatarImage: { width: 42, height: 42, borderRadius: 14 },
    initial: { fontFamily: 'Outfit_600SemiBold', fontSize: 16 },
    eventIcon: {
        position: 'absolute',
        bottom: -4,
        right: -4,
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    rowContent: { flex: 1, minWidth: 0, gap: 3 },
    rowTopLine: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    rowText: { fontFamily: 'Inter_400Regular', fontSize: 13.5, lineHeight: 19 },
    name: { fontFamily: 'Outfit_600SemiBold' },
    preview: { fontFamily: 'Inter_400Regular', fontSize: 12.5, lineHeight: 18 },
    time: { fontFamily: 'SpaceGrotesk_400Regular', fontSize: 11, marginTop: 2, fontVariant: ['tabular-nums'] },
    rowTrailing: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 0 },
    unreadDot: { width: 7, height: 7, borderRadius: 3.5 },

    empty: {
        borderWidth: 1,
        borderRadius: 18,
        paddingVertical: 28,
        paddingHorizontal: 20,
        alignItems: 'center',
        gap: 8,
    },
    emptyIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
    emptyTitle: { fontFamily: 'Outfit_600SemiBold', fontSize: 16, textAlign: 'center', letterSpacing: -0.2 },
    emptyText: { fontFamily: 'Inter_400Regular', textAlign: 'center', fontSize: 12.5, lineHeight: 19, maxWidth: 340 },
    emptyAction: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        paddingHorizontal: 15,
        paddingVertical: 9,
        borderRadius: 10,
        marginTop: 8,
    },
    emptyActionLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 12.5 },

    loadingBox: { borderWidth: 1, borderRadius: 16, paddingVertical: 28, alignItems: 'center' },
    loadMore: {
        borderWidth: 1,
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadMoreLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 12.5 },

    errorBanner: {
        marginHorizontal: 16,
        marginTop: 14,
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
    },
    errorBannerDesktop: { marginHorizontal: 28 },
    errorText: { fontFamily: 'Inter_400Regular', fontSize: 12.5, flex: 1 },
    retry: { paddingVertical: 4, paddingHorizontal: 8 },
    retryText: { fontFamily: 'Inter_600SemiBold', fontSize: 12.5 },

    shortcutsCard: {
        borderWidth: 1,
        borderRadius: 18,
        padding: 14,
        gap: 8,
    },
    shortcutsTitle: {
        fontFamily: 'Outfit_600SemiBold',
        fontSize: 15,
        letterSpacing: -0.2,
        paddingHorizontal: 4,
    },
    shortcutsList: { gap: 2 },
    shortcutRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 10,
        paddingHorizontal: 6,
        borderRadius: 10,
    },
    shortcutIcon: {
        width: 32,
        height: 32,
        borderRadius: 9,
        alignItems: 'center',
        justifyContent: 'center',
    },
    shortcutCopy: { flex: 1, minWidth: 0, gap: 1 },
    shortcutLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 12.5 },
    shortcutDetail: { fontFamily: 'Inter_400Regular', fontSize: 11 },
});
