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
            // Skip nested components with unsupported hooks if any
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
                // Ignore child component errors during shallow walk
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

function loadWebRightPanel({ isDark = false, stateOverrides = [], routerPush = () => {} } = {}) {
    const code = transpileFile('src/components/Web/WebRightPanel.tsx');
    let stateCursor = 0;
    const setters = [];

    const moduleObject = { exports: {} };
    vm.runInNewContext(code, {
        module: moduleObject,
        exports: moduleObject.exports,
        console,
        require: (specifier) => {
            if (specifier === 'react') {
                return {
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
                    useMemo: (fn) => fn(),
                    useRef: (init) => ({ current: init }),
                    createElement: (type, props, ...children) => ({
                        type,
                        props: { ...(props || {}), children: children.length === 1 ? children[0] : children },
                    }),
                };
            }
            if (specifier === 'react/jsx-runtime') {
                const jsx = (type, props) => ({ type, props: props || {} });
                return { jsx, jsxs: jsx, Fragment: 'Fragment' };
            }
            if (specifier === 'react-native') {
                return {
                    Platform: { OS: 'web' },
                    Pressable: 'Pressable',
                    StyleSheet: { create: (s) => s, hairlineWidth: 1 },
                    Text: 'Text',
                    View: 'View',
                };
            }
            if (specifier === '@expo/vector-icons') {
                return { Feather: 'Feather', Ionicons: 'Ionicons' };
            }
            if (specifier === 'expo-router') {
                return { useRouter: () => ({ push: routerPush }) };
            }
            if (specifier === '../UI/OrvelisMark') {
                return { OrvelisMark: (props) => ({ type: 'OrvelisMark', props }) };
            }
            if (specifier === '../../design-system/palette') {
                return {
                    usePalette: () => ({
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
                    }),
                };
            }
            if (specifier === '../../lib/ai/featuredPrompt') {
                return {
                    FEATURED_PROMPT: {
                        id: 'misleading-chart',
                        question: 'How can a chart mislead you if all the numbers are right?',
                    },
                };
            }
            if (specifier === '../../lib/constants/categories') {
                const catMod = { exports: {} };
                vm.runInNewContext(transpileFile('src/lib/constants/categories.ts'), {
                    module: catMod,
                    exports: catMod.exports,
                    require: () => ({}),
                });
                return catMod.exports;
            }
            if (specifier === '../../lib/curated/reels') {
                const selection = JSON.parse(fs.readFileSync('src/lib/curated/selection.json', 'utf8'));
                return { BUNDLED_REELS: selection };
            }
            throw new Error(`Unhandled require: ${specifier}`);
        },
    });

    return { ...moduleObject.exports, setters };
}

test('formatClipDuration formats positive durations and rejects invalid values', () => {
    const { formatClipDuration } = loadWebRightPanel();
    assert.equal(formatClipDuration(141), '2:21');
    assert.equal(formatClipDuration(48), '0:48');
    assert.equal(formatClipDuration(60), '1:00');
    assert.equal(formatClipDuration(null), null);
    assert.equal(formatClipDuration(undefined), null);
    assert.equal(formatClipDuration(0), null);
    assert.equal(formatClipDuration(-5), null);
});

test('WebRightPanel renders Orvelis AI, 3 interactive topics with SVG art, and real clip preview', () => {
    const { WebRightPanel } = loadWebRightPanel({ isDark: true });
    const tree = WebRightPanel({
        activeCategory: null,
        onSelectCategory: () => {},
    });

    const texts = collectText(tree).join('\n');
    assert.match(texts, /Orvelis AI/);
    assert.match(texts, /Explore topics/);
    assert.match(texts, /58 clips/);
    assert.match(texts, /Engineering/);
    assert.match(texts, /Education/);
    assert.match(texts, /AI/);
    assert.match(texts, /How a computer works/);
    assert.match(texts, /Charles Zheng · 2:21/);
    assert.match(texts, /Explore 19 Engineering clips/);
    assert.match(texts, /All 12 topics/);

    const topicIcons = findAll(tree, n => n.props && n.props.testID === 'right-topic-icon')
        .map(box => box.props.children.props.name);
    assert.deepEqual(topicIcons, ['layers', 'book-open', 'cpu']);

    const rows = findAll(tree, n => n.props && n.props.testID === 'right-topic-row');
    assert.equal(rows.length, 3, 'Should render 3 topic rows');
    assert.equal(rows[0].props['aria-pressed'], false);
});

test('WebRightPanel toggles category selection on click and supports Clear button', () => {
    const selectedCalls = [];
    const { WebRightPanel } = loadWebRightPanel({ isDark: false });

    const unselectedTree = WebRightPanel({
        activeCategory: null,
        onSelectCategory: (cat) => selectedCalls.push(cat),
    });
    const rows = findAll(unselectedTree, n => n.props && n.props.testID === 'right-topic-row');
    rows[2].props.onPress(); // AI
    assert.deepEqual(selectedCalls, ['AI']);

    const selectedCalls2 = [];
    const selectedTree = WebRightPanel({
        activeCategory: 'AI',
        onSelectCategory: (cat) => selectedCalls2.push(cat),
    });
    const selectedTexts = collectText(selectedTree).join('\n');
    assert.match(selectedTexts, /What happens when you message an LLM/);
    assert.match(selectedTexts, /Active in feed/);
    assert.match(selectedTexts, /Clear/);

    const selectedRows = findAll(selectedTree, n => n.props && n.props.testID === 'right-topic-row');
    assert.equal(selectedRows[2].props['aria-pressed'], true);
    selectedRows[2].props.onPress(); // Clicking active AI row clears filter
    assert.deepEqual(selectedCalls2, [null]);

    const clearBtn = findAll(selectedTree, n => n.props && n.props.testID === 'right-topic-clear')[0];
    assert.ok(clearBtn, 'Clear button must appear when a featured topic is active');
    clearBtn.props.onPress();
    assert.deepEqual(selectedCalls2, [null, null]);
});

test('WebRightPanel shuffle cycles clips and handles empty reels safely', () => {
    const { WebRightPanel, setters } = loadWebRightPanel({
        // stateOverrides: hoveredTopic, focusedTopic, inspected, clipOffsets
        stateOverrides: [null, null, { topic: 'AI', forCategory: null }, { Engineering: 0, Education: 0, AI: 1 }],
    });

    const tree = WebRightPanel({
        activeCategory: null,
        onSelectCategory: () => {},
    });
    const texts = collectText(tree).join('\n');
    assert.match(texts, /Vector search explained/);
    assert.match(texts, /Saleh Hashemi · 2:14/);

    const shuffleBtn = findAll(tree, n => n.props && n.props.testID === 'right-topic-shuffle')[0];
    assert.ok(shuffleBtn, 'Shuffle button should render when topic has multiple clips');
    shuffleBtn.props.onPress();
    const updater = setters[3];
    assert.equal(typeof updater, 'function');
    const nextOffsets = updater({ Engineering: 0, Education: 0, AI: 1 });
    assert.equal(nextOffsets.AI, 2);

    const emptyMod = loadWebRightPanel();
    const emptyTree = emptyMod.WebRightPanel({
        activeCategory: null,
        onSelectCategory: () => {},
        reels: [],
    });
    const emptyTexts = collectText(emptyTree).join('\n');
    assert.match(emptyTexts, /0 clips curated/);
    assert.match(emptyTexts, /Explore Engineering/);
    assert.equal(findAll(emptyTree, n => n.props && n.props.testID === 'right-topic-shuffle').length, 0);
});

test('WebRightPanel navigates to Discover from footer link', () => {
    const pushed = [];
    const { WebRightPanel } = loadWebRightPanel({ routerPush: (dest) => pushed.push(dest) });
    const tree = WebRightPanel({
        activeCategory: null,
        onSelectCategory: () => {},
    });
    const discoverLink = findAll(tree, n => n.props && n.props.testID === 'right-topic-discover')[0];
    assert.ok(discoverLink, 'Discover link must exist');
    discoverLink.props.onPress();
    assert.deepEqual(pushed, ['/discover']);
});
