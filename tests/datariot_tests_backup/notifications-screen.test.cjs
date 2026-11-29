const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

function transpileFile(filePath) {
    const raw = fs.readFileSync(filePath, 'utf8');
    return ts.transpileModule(raw, {
        compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            target: ts.ScriptTarget.ES2022,
            jsx: ts.JsxEmit.React,
        },
    }).outputText;
}

function findAll(node, predicate, out = []) {
    if (!node || typeof node !== 'object') return out;
    if (Array.isArray(node)) {
        for (const item of node) findAll(item, predicate, out);
        return out;
    }
    if (typeof node.type === 'function') {
        try {
            findAll(node.type(node.props || {}), predicate, out);
        } catch {
            // Skip nested stateful hooks
        }
    }
    if (predicate(node)) out.push(node);
    if (node.props && node.props.children != null) {
        findAll(node.props.children, predicate, out);
    }
    return out;
}

function collectText(node, out = []) {
    if (node == null || typeof node === 'boolean') return out;
    if (typeof node === 'string' || typeof node === 'number') {
        out.push(String(node));
        return out;
    }
    if (Array.isArray(node)) {
        for (const item of node) collectText(item, out);
        return out;
    }
    if (typeof node === 'object') {
        if (typeof node.type === 'function') {
            try {
                collectText(node.type(node.props || {}), out);
            } catch {
                // Skip nested stateful hooks
            }
            return out;
        }
        if (node.type === 'Text' && node.props && node.props.children != null) {
            const parts = [];
            collectText(node.props.children, parts);
            if (parts.length) out.push(parts.join(''));
            return out;
        }
        if (node.props && node.props.children != null) {
            collectText(node.props.children, out);
        }
    }
    return out;
}

function createPalette(isDark) {
    return {
        isDark,
        fonts: {
            regular: 'Outfit_400Regular',
            medium: 'Outfit_500Medium',
            semibold: 'Outfit_600SemiBold',
            bold: 'Outfit_700Bold',
        },
        bg: isDark ? '#08090D' : '#FAFBFE',
        card: isDark ? '#0E1017' : '#FFFFFF',
        cardHigh: isDark ? '#171A23' : '#EEF3FC',
        border: isDark ? 'rgba(217, 228, 255, 0.09)' : 'rgba(7, 8, 12, 0.07)',
        text: isDark ? '#F1F2F5' : '#07080C',
        sub: isDark ? 'rgba(241, 242, 245, 0.62)' : 'rgba(7, 8, 12, 0.62)',
        faint: isDark ? 'rgba(241, 242, 245, 0.38)' : 'rgba(7, 8, 12, 0.42)',
    };
}

function loadModule(filePath, {
    isDark = false,
    width = 1280,
    stateOverrides = [],
    routerPush = () => {},
    notificationsState = {},
} = {}) {
    let stateCursor = 0;
    const setters = [];
    const moduleObject = { exports: {} };

    const reactMock = {
        default: {},
        useState: (init) => {
            const idx = stateCursor++;
            const val = idx < stateOverrides.length
                ? stateOverrides[idx]
                : (typeof init === 'function' ? init() : init);
            const setter = (next) => { setters[idx] = next; };
            setters[idx] = val;
            return [val, setter];
        },
        useEffect: () => {},
        useCallback: (fn) => fn,
        useMemo: (fn) => fn(),
        useRef: (init) => ({ current: init }),
        createElement: (type, props, ...children) => ({
            type,
            props: { ...(props || {}), children: children.length === 1 ? children[0] : children },
        }),
    };

    const rnMock = {
        ActivityIndicator: 'ActivityIndicator',
        Alert: { alert: () => {} },
        Image: 'Image',
        Platform: { OS: 'web' },
        Pressable: 'Pressable',
        RefreshControl: 'RefreshControl',
        ScrollView: 'ScrollView',
        StyleSheet: { create: (s) => s, hairlineWidth: 1, absoluteFill: {} },
        Text: 'Text',
        View: 'View',
        useWindowDimensions: () => ({ width, height: 800 }),
    };

    const req = (specifier) => {
        if (specifier === 'react') return reactMock;
        if (specifier === 'react/jsx-runtime') {
            const jsx = (type, props) => ({ type, props: props || {} });
            return { jsx, jsxs: jsx, Fragment: 'Fragment' };
        }
        if (specifier === 'react-native') return rnMock;
        if (specifier === '@expo/vector-icons') return { Feather: 'Feather', Ionicons: 'Ionicons' };
        if (specifier === 'expo-linear-gradient') return { LinearGradient: 'LinearGradient' };
        if (specifier === '@react-native-async-storage/async-storage') {
            return { getItem: async () => null, setItem: async () => {} };
        }
        if (specifier === 'expo-router') {
            return {
                useRouter: () => ({ push: routerPush, back: () => {}, replace: () => {}, canGoBack: () => true }),
                useFocusEffect: () => {},
            };
        }
        if (specifier === '../../design-system/palette' || specifier === '../design-system/palette') {
            return { usePalette: () => createPalette(isDark) };
        }
        if (specifier === '../UI/OrvelisMark' || specifier === '../components/UI/OrvelisMark') {
            return { OrvelisMark: (props) => ({ type: 'OrvelisMark', props }) };
        }
        if (specifier === '../VideoFeed/VideoThumbnail') {
            return { VideoThumbnail: (props) => ({ type: 'VideoThumbnail', props }) };
        }
        if (specifier === '../../lib/supabase/notifications' || specifier === '../lib/supabase/notifications') {
            return {
                notificationTime: () => '2h',
                notificationTarget: (item) => item.video_id ? { pathname: '/video-player', params: { videoId: item.video_id } } : null,
            };
        }
        if (specifier === '../components/UI/SafeAreaView') return { SafeAreaView: 'SafeAreaView' };
        if (specifier === '../components/Layout/ResponsiveLayout') return { ResponsiveLayout: 'ResponsiveLayout' };
        if (specifier === '../components/Notifications/NotificationsProvider') {
            return {
                useNotifications: () => ({
                    userId: 'u-1',
                    items: [],
                    unreadCount: 0,
                    filter: 'all',
                    loading: false,
                    refreshing: false,
                    loadingMore: false,
                    markingRead: false,
                    hasMore: false,
                    error: null,
                    actionError: null,
                    refresh: async () => {},
                    loadMore: async () => {},
                    setFilter: () => {},
                    markRead: async () => true,
                    ...notificationsState,
                }),
            };
        }
        if (specifier === '../lib/supabase/hooks/useAuth') {
            return { useAuth: () => ({ user: { id: 'u-1' }, loading: false }) };
        }
        if (specifier === '../components/Notifications/PlatformUpdates') {
            return { PlatformUpdates: (props) => ({ type: 'PlatformUpdates', props }) };
        }
        if (specifier === '../components/Notifications/CommunityUploads') {
            return { CommunityUploads: (props) => ({ type: 'CommunityUploads', props }) };
        }
        if (specifier === '../lib/supabase/communityActivity') {
            return { fetchCommunityUploads: async () => [] };
        }
        if (specifier === '../lib/supabase/client') {
            return { supabase: {} };
        }
        throw new Error(`Unhandled require in ${filePath}: ${specifier}`);
    };

    vm.runInNewContext(transpileFile(filePath), {
        module: moduleObject,
        exports: moduleObject.exports,
        Intl,
        console,
        require: req,
    });

    return { ...moduleObject.exports, setters };
}

test('PlatformUpdates renders interactive 3-pillar dispatch without slop eyebrows or numbered tiles', () => {
    const pushed = [];
    // stateOverrides: collapsed, activeKey, showRelease
    const { PlatformUpdates } = loadModule('src/components/Notifications/PlatformUpdates.tsx', {
        stateOverrides: [false, 'question', false],
        routerPush: (dest) => pushed.push(dest),
    });

    const tree = PlatformUpdates();
    const texts = collectText(tree).join('\n');

    assert.match(texts, /What’s new/);
    assert.match(texts, /One idea\./);
    assert.match(texts, /A new direction\./);
    assert.match(texts, /Watch/);
    assert.match(texts, /Question/);
    assert.match(texts, /Connect/);
    assert.match(texts, /Go beyond the clip/);
    assert.match(texts, /Ask Orvelis AI/);

    assert.doesNotMatch(texts, /THE DATARIOT EDIT/);
    assert.doesNotMatch(texts, /A LITTLE MORE DATARIOT/);
    assert.doesNotMatch(texts, /\b01\b|\b02\b|\b03\b/);

    const tabs = findAll(tree, n => n.props && n.props.testID === 'platform-pillar-tab');
    assert.equal(tabs.length, 3);
    assert.equal(tabs[1].props.accessibilityState.selected, true);

    const cta = findAll(tree, n => n.props && n.props.testID === 'platform-cta')[0];
    assert.ok(cta);
    cta.props.onPress();
    assert.deepEqual(pushed, ['/ai']);
});

test('PlatformUpdates renders compact collapsed state when collapsed=true', () => {
    const { PlatformUpdates } = loadModule('src/components/Notifications/PlatformUpdates.tsx', {
        stateOverrides: [true, 'watch', false],
    });
    const tree = PlatformUpdates();
    const texts = collectText(tree).join('\n');
    assert.match(texts, /What’s new at Datariot/);
    assert.match(texts, /Watch · Question · Connect/);
});

test('CommunityUploads renders 2-column visual clip cards on desktop and navigates to clip/author', () => {
    const pushed = [];
    const { CommunityUploads } = loadModule('src/components/Notifications/CommunityUploads.tsx', {
        width: 1280,
        routerPush: (dest) => pushed.push(dest),
    });

    const items = [
        {
            id: 'v-1',
            authorId: 'a-1',
            author: 'Datariot Editorial',
            username: 'editorial',
            avatarUrl: null,
            thumbnailUrl: 'https://example.com/thumb.jpg',
            videoUrl: 'https://example.com/v1.mp4',
            title: 'How Solar Flares Affect Earth',
            createdAt: '2026-11-12T10:00:00Z',
            views: 5600,
            likes: 42,
        },
        {
            id: 'v-2',
            authorId: 'a-2',
            author: 'Fronda',
            username: 'fronda',
            avatarUrl: null,
            thumbnailUrl: null,
            videoUrl: 'https://example.com/v2.mp4',
            title: 'datariot',
            createdAt: '2026-11-23T10:00:00Z',
            views: 0,
            likes: 1,
        },
    ];

    const tree = CommunityUploads({ items, loading: false, error: false, onRetry: () => {} });
    const texts = collectText(tree).join('\n');

    assert.match(texts, /From the community/);
    assert.match(texts, /How Solar Flares Affect Earth/);
    assert.match(texts, /5\.6K views/);
    assert.match(texts, /1 like/);

    const cards = findAll(tree, n => n.props && n.props.testID === 'community-clip-card');
    assert.equal(cards.length, 2);
    cards[0].props.onPress();
    assert.deepEqual(JSON.parse(JSON.stringify(pushed[0])), {
        pathname: '/video-player',
        params: { videoId: 'v-1', initialVideoId: 'v-1' },
    });
});

test('NotificationsScreen renders 2-column desktop layout with For you activity and actions', () => {
    const filterCalls = [];
    const markReadCalls = [];
    const pushed = [];
    const sampleItem = {
        id: 'n-1',
        user_id: 'u-1',
        actor_id: 'u-2',
        type: 'comment',
        title: 'replied to your clip',
        body: 'Interesting breakdown of magnetic reconnection.',
        video_id: 'v-1',
        post_id: null,
        comment_id: 'c-1',
        chat_id: null,
        created_at: '2026-11-24T20:00:00Z',
        is_read: false,
        actor: { username: 'elena', display_name: 'Elena', avatar_url: null },
    };

    const mod = loadModule('src/app/notifications.tsx', {
        width: 1280,
        routerPush: (dest) => pushed.push(dest),
        notificationsState: {
            items: [sampleItem],
            unreadCount: 1,
            filter: 'all',
            setFilter: (f) => filterCalls.push(f),
            markRead: async (id) => { markReadCalls.push(id ?? 'ALL'); return true; },
        },
    });

    const tree = mod.default();
    const texts = collectText(tree).join('\n');

    assert.match(texts, /Notifications/);
    assert.match(texts, /1 unread/);
    assert.match(texts, /Mark all read/);
    assert.match(texts, /For you/);
    assert.match(texts, /Elena replied to your clip/);
    assert.match(texts, /Jump back in/);
    assert.doesNotMatch(texts, /From the community/);
    assert.equal(findAll(tree, n => n.type === 'CommunityUploads').length, 0);

    const markAllBtn = findAll(tree, n => n.props && n.props.testID === 'notification-mark-read')[0];
    assert.ok(markAllBtn);
    markAllBtn.props.onPress();
    assert.deepEqual(markReadCalls, ['ALL']);

    const tabs = findAll(tree, n => n.props && n.props.testID === 'notification-filter-tab');
    assert.equal(tabs.length, 2);
    tabs[1].props.onPress();
    assert.deepEqual(filterCalls, ['unread']);

    const shortcuts = findAll(tree, n => n.props && n.props.testID === 'notification-shortcut');
    assert.equal(shortcuts.length, 3);
    shortcuts[0].props.onPress();
    assert.deepEqual(pushed, ['/inbox']);
});
