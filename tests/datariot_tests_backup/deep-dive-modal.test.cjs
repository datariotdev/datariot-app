const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

function collectText(node, out = []) {
    if (node == null || typeof node === 'boolean') return out;
    if (typeof node === 'string' || typeof node === 'number') {
        out.push(String(node));
        return out;
    }
    if (Array.isArray(node)) {
        for (const child of node) collectText(child, out);
        return out;
    }
    if (typeof node === 'object') {
        if (typeof node.type === 'function') {
            try {
                collectText(node.type(node.props || {}), out);
            } catch {
                // Skip nested stateful hooks in shallow test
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

function loadDeepDive({ stateOverrides = [], isDark = false } = {}) {
    const raw = fs.readFileSync('src/components/VideoFeed/DeepDiveModal.tsx', 'utf8');
    const code = ts.transpileModule(raw, {
        compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            target: ts.ScriptTarget.ES2022,
            jsx: ts.JsxEmit.React,
        },
    }).outputText;

    let stateCursor = 0;
    const moduleObject = { exports: {} };
    vm.runInNewContext(code, {
        module: moduleObject,
        exports: moduleObject.exports,
        setInterval: () => 1,
        clearInterval: () => {},
        require: (specifier) => {
            if (specifier === 'react/jsx-runtime') {
                const jsx = (type, props) => ({ type, props: props || {} });
                return { jsx, jsxs: jsx, Fragment: 'Fragment' };
            }
            if (specifier === 'react') {
                return {
                    useState: (init) => {
                        const idx = stateCursor++;
                        const val = idx < stateOverrides.length ? stateOverrides[idx] : init;
                        return [val, () => {}];
                    },
                    useEffect: () => {},
                    useRef: (init) => ({ current: init }),
                    createElement: (type, props, ...children) => ({ type, props: { ...(props || {}), children } }),
                    Fragment: 'Fragment',
                };
            }
            if (specifier === 'react-native') {
                const AnimatedValue = class {
                    constructor(v) { this.v = v; }
                    setValue(v) { this.v = v; }
                    interpolate() { return 0; }
                };
                return {
                    AccessibilityInfo: {
                        isReduceMotionEnabled: () => Promise.resolve(false),
                        addEventListener: () => ({ remove: () => {} }),
                    },
                    ActivityIndicator: 'ActivityIndicator',
                    Animated: {
                        Value: AnimatedValue,
                        View: 'Animated.View',
                        loop: () => ({ start: () => {}, stop: () => {} }),
                        sequence: () => ({}),
                        timing: () => ({}),
                    },
                    Easing: { inOut: (f) => f, ease: (x) => x },
                    FlatList: 'FlatList',
                    KeyboardAvoidingView: 'KeyboardAvoidingView',
                    Linking: { openURL: () => Promise.resolve() },
                    Modal: 'Modal',
                    Platform: { OS: 'web' },
                    Pressable: 'Pressable',
                    ScrollView: 'ScrollView',
                    StyleSheet: {
                        create: (s) => s,
                        hairlineWidth: 1,
                        absoluteFill: {},
                    },
                    Text: 'Text',
                    TextInput: 'TextInput',
                    useWindowDimensions: () => ({ width: 390, height: 844 }),
                    View: 'View',
                };
            }
            if (specifier === '@expo/vector-icons') {
                return { Ionicons: 'Ionicons' };
            }
            if (specifier === 'react-native-safe-area-context') {
                return { useSafeAreaInsets: () => ({ top: 20, bottom: 16, left: 0, right: 0 }) };
            }
            if (specifier === 'expo-router') {
                return { useRouter: () => ({ push: () => {} }) };
            }
            if (specifier === 'react-native-webview') {
                return { WebView: 'WebView' };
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
                            tech: 'SpaceGrotesk_500Medium',
                            mono: 'SpaceGrotesk_400Regular',
                        },
                        bg: isDark ? '#08090D' : '#FFFFFF',
                        card: isDark ? '#0E1017' : '#FFFFFF',
                        cardHigh: isDark ? '#171A23' : '#EEF3FC',
                        border: isDark ? 'rgba(217, 228, 255, 0.09)' : 'rgba(7, 8, 12, 0.07)',
                        text: isDark ? '#F1F2F5' : '#07080C',
                        sub: isDark ? 'rgba(241, 242, 245, 0.62)' : 'rgba(7, 8, 12, 0.62)',
                        faint: isDark ? 'rgba(241, 242, 245, 0.38)' : 'rgba(7, 8, 12, 0.42)',
                        accent: isDark ? '#D9E4FF' : '#07080C',
                        onAccent: isDark ? '#07080C' : '#DAE6F7',
                        soft: isDark ? 'rgba(217, 228, 255, 0.10)' : 'rgba(7, 8, 12, 0.06)',
                        danger: '#F0616D',
                    }),
                };
            }
            if (specifier === '../UI/OrvelisMark') {
                return { OrvelisMark: (props) => ({ type: 'OrvelisMark', props }) };
            }
            if (specifier === '../../lib/ai/client') {
                return {
                    askAboutClip: async () => ({ content: 'ok' }),
                    chatWithVideo: async () => 'ok',
                    getClipAnalysis: async () => ({}),
                    OrvelisError: class extends Error { constructor(c) { super(c); this.code = c; } },
                    orvelisErrorMessage: () => 'Error',
                };
            }
            throw new Error(`Unhandled require: ${specifier}`);
        },
    });
    return moduleObject.exports;
}

test('DeepDiveModal removes AI-slop copy and renders clean skeleton loading state', () => {
    // useState order in DeepDiveModal: tab, analysis, loading, error, signIn, errorCode, contextMode, retry, history, input, sending, chatError, answer, moment
    const mod = loadDeepDive({ stateOverrides: ['understand', null, true] });
    const tree = mod.DeepDiveModal({
        visible: true,
        video: { id: 'vid-1', title: 'datariot' },
        onClose: () => {},
        seconds: 0,
    });

    const texts = collectText(tree).join('\n');
    assert.match(texts, /Orvelis/);
    assert.match(texts, /datariot/);
    assert.match(texts, /Summary/);
    assert.match(texts, /Claims/);
    assert.match(texts, /Ask/);
    assert.match(texts, /Listening to audio & reading frames/);
    assert.match(texts, /Ask about 0:00 while analysis finishes/);

    // Ensure old AI-cliche artifacts are completely gone
    assert.doesNotMatch(texts, /More behind the moment/i);
    assert.doesNotMatch(texts, /Your video companion/i);
    assert.doesNotMatch(texts, /THREE WAYS TO GO DEEPER/i);
    assert.doesNotMatch(texts, /A CLOSER LOOK/i);
    assert.doesNotMatch(texts, /Deconstructing clip arguments/i);
    assert.doesNotMatch(texts, /ARGUMENT EXTRACTION/i);
});

test('DeepDiveModal renders loaded Summary and Claims tabs cleanly in dark mode', () => {
    const sampleAnalysis = {
        context: 'video',
        summary: 'Privacy laws lag behind automated surveillance infrastructure.',
        learningValue: 'Distinguishes passive metadata collection from targeted warrants.',
        claim: 'Metadata alone exposes daily patterns without reading message content.',
        evidence: 'Cites cell-tower ping frequency logs.',
        missingContext: 'Does not account for end-to-end encrypted metadata relays.',
        reasoning: 'needs_context',
        moments: [{ seconds: 14, kind: 'claim', text: 'Cell logs reconstruct movement.' }],
        keyTerms: [{ term: 'Metadata', definition: 'Routing and timing data around a message.' }],
        questions: ['How do relays mask metadata?'],
        replyOutline: ['Acknowledge cell logs', 'Introduce onion routing'],
        quiz: {
            question: 'What does metadata reveal?',
            options: ['Message body', 'Timing and routing'],
            correctIndex: 1,
            explanation: 'Metadata tracks who, when, and where.',
        },
    };

    const summaryMod = loadDeepDive({ stateOverrides: ['understand', sampleAnalysis, false], isDark: true });
    const summaryText = collectText(summaryMod.DeepDiveModal({
        visible: true,
        video: { id: 'vid-1', title: 'Privacy clip' },
        onClose: () => {},
    })).join('\n');
    assert.match(summaryText, /Privacy laws lag behind automated surveillance infrastructure/);
    assert.match(summaryText, /0:14/);
    assert.match(summaryText, /QUICK CHECK/);

    const claimsMod = loadDeepDive({ stateOverrides: ['examine', sampleAnalysis, false], isDark: true });
    const claimsText = collectText(claimsMod.DeepDiveModal({
        visible: true,
        video: { id: 'vid-1', title: 'Privacy clip' },
        onClose: () => {},
    })).join('\n');
    assert.match(claimsText, /Needs external context/);
    assert.match(claimsText, /Metadata alone exposes daily patterns/);
    assert.match(claimsText, /Check sources with search/);
});

