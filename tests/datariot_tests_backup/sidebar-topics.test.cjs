const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

function loadModule(filePath) {
    const raw = fs.readFileSync(filePath, 'utf8');
    const code = ts.transpileModule(raw, {
        compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            target: ts.ScriptTarget.ES2022,
            jsx: ts.JsxEmit.React,
        },
    }).outputText;

    const moduleObject = { exports: {} };
    vm.runInNewContext(code, {
        module: moduleObject,
        exports: moduleObject.exports,
        require: (specifier) => {
            if (specifier === './categories') {
                return loadModule('src/lib/constants/categories.ts');
            }
            if (specifier === './TopicArtwork') {
                return loadModule('src/components/Web/TopicArtwork.tsx');
            }
            if (specifier === '../../lib/constants/sidebarTopics') {
                return loadModule('src/lib/constants/sidebarTopics.ts');
            }
            if (specifier === '../../design-system/palette') {
                return {
                    usePalette: () => ({
                        isDark: true,
                        fonts: {
                            medium: 'Outfit_500Medium',
                            semibold: 'Outfit_600SemiBold',
                            regular: 'Outfit_400Regular',
                            mono: 'SpaceGrotesk_400Regular',
                        },
                        text: '#F1F2F5',
                        sub: 'rgba(241, 242, 245, 0.62)',
                        faint: 'rgba(241, 242, 245, 0.38)',
                        border: 'rgba(217, 228, 255, 0.09)',
                        card: '#0E1017',
                    }),
                };
            }
            if (specifier === 'expo-router') {
                return {
                    useRouter: () => ({ push: () => { } }),
                    usePathname: () => '/',
                    useGlobalSearchParams: () => ({}),
                };
            }
            if (specifier === 'react') {
                return {
                    useState: (init) => [init, () => { }],
                    createElement: (type, props, ...children) => ({ type, props, children }),
                };
            }
            if (specifier === 'react-native') {
                return {
                    View: 'View',
                    Text: 'Text',
                    Pressable: 'Pressable',
                    StyleSheet: { create: (s) => s },
                };
            }
            if (specifier === '@expo/vector-icons') {
                return { Feather: 'Feather' };
            }
            return {};
        },
        console,
    });
    return moduleObject.exports;
}

const jsonEqual = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);

const { SIDEBAR_TOPICS, resolveFeedTopic } = loadModule('src/lib/constants/sidebarTopics.ts');
const { VIDEO_CATEGORIES } = loadModule('src/lib/constants/categories.ts');

test('SIDEBAR_TOPICS contains valid and complete metadata for featured hubs', () => {
    assert.ok(Array.isArray(SIDEBAR_TOPICS), 'SIDEBAR_TOPICS must be an array');
    assert.equal(SIDEBAR_TOPICS.length, 4, 'Must have 4 primary curated topics');

    const expectedKeys = ['Engineering', 'Education', 'AI', 'Debate'];
    const keys = SIDEBAR_TOPICS.map(t => t.key);
    jsonEqual(keys, expectedKeys);

    for (const item of SIDEBAR_TOPICS) {
        assert.ok(VIDEO_CATEGORIES.includes(item.key), `Topic key "${item.key}" must be in VIDEO_CATEGORIES`);
        assert.ok(typeof item.label === 'string' && item.label.length > 0, `Topic "${item.key}" must have a label`);
        assert.ok(typeof item.detail === 'string' && item.detail.length > 0, `Topic "${item.key}" must have details`);
        assert.ok(['engineering', 'education', 'ai', 'debate'].includes(item.artwork), `Topic "${item.key}" has valid artwork`);
        assert.ok(typeof item.tag === 'string' && item.tag.length > 0, `Topic "${item.key}" has a tech tag badge`);
        assert.match(item.accent, /^#[0-9A-Fa-f]{6}$/, `Topic "${item.key}" accent must be a valid 6-char hex`);
        assert.ok(item.glow.startsWith('rgba('), `Topic "${item.key}" glow must be an rgba color string`);
        assert.ok(typeof item.pulse === 'number' && item.pulse >= 0 && item.pulse <= 100, `Topic "${item.pulse}" has valid pulse telemetry`);
    }
});

test('resolveFeedTopic resolves single string categories correctly', () => {
    assert.equal(resolveFeedTopic('Engineering'), 'Engineering');
    assert.equal(resolveFeedTopic('Education'), 'Education');
    assert.equal(resolveFeedTopic('AI'), 'AI');
    assert.equal(resolveFeedTopic('Debate'), 'Debate');
    assert.equal(resolveFeedTopic('Sport'), 'Sport');
});

test('resolveFeedTopic is case-insensitive and whitespace-tolerant', () => {
    assert.equal(resolveFeedTopic('engineering'), 'Engineering');
    assert.equal(resolveFeedTopic('ai'), 'AI');
    assert.equal(resolveFeedTopic('  Education  '), 'Education');
    assert.equal(resolveFeedTopic('debate'), 'Debate');
});

test('resolveFeedTopic handles array search parameters from Expo router', () => {
    assert.equal(resolveFeedTopic(['Engineering']), 'Engineering');
    assert.equal(resolveFeedTopic(['ai', 'unexpected_param']), 'AI');
    assert.equal(resolveFeedTopic(['  Debate  ']), 'Debate');
});

test('resolveFeedTopic returns null for invalid or missing inputs', () => {
    assert.equal(resolveFeedTopic(undefined), null);
    assert.equal(resolveFeedTopic(null), null);
    assert.equal(resolveFeedTopic(''), null);
    assert.equal(resolveFeedTopic([]), null);
    assert.equal(resolveFeedTopic('NonExistentTopic123'), null);
    assert.equal(resolveFeedTopic(['Invalid']), null);
});

test('TopicArtwork transpile and SVG rendering contract holds', () => {
    const { TopicArtwork } = loadModule('src/components/Web/TopicArtwork.tsx');
    assert.equal(typeof TopicArtwork, 'function', 'TopicArtwork must export a component');

    for (const kind of ['engineering', 'education', 'ai', 'debate']) {
        const renderedDark = TopicArtwork({ kind, dark: true, accent: '#38BDF8', engaged: true });
        assert.ok(renderedDark, `Should render artwork for ${kind} (dark)`);
        assert.equal(renderedDark.type, 'svg');

        const renderedLight = TopicArtwork({ kind, dark: false, engaged: false });
        assert.ok(renderedLight, `Should render artwork for ${kind} (light)`);
        assert.equal(renderedLight.type, 'svg');
    }
});

test('TopicNavigation transpile and rendering contract holds', () => {
    const { TopicNavigation } = loadModule('src/components/Web/TopicNavigation.tsx');
    assert.equal(typeof TopicNavigation, 'function', 'TopicNavigation must export a component');

    const fullRender = TopicNavigation({ compact: false });
    assert.ok(fullRender, 'Should render full TopicNavigation');

    const compactRender = TopicNavigation({ compact: true });
    assert.ok(compactRender, 'Should render compact TopicNavigation');
});
