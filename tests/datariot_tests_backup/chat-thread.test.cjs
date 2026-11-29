const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

const VIEW_TYPES = new Set(['View', 'SafeAreaView', 'KeyboardAvoidingView', 'Pressable']);

function loadChatThread({ messages = [], loading = false, error = null, sendErrorOverride } = {}) {
    const raw = fs.readFileSync('src/components/Chat/ChatThread.tsx', 'utf8');
    const code = ts.transpileModule(raw, {
        compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            target: ts.ScriptTarget.ES2022,
            jsx: ts.JsxEmit.React,
        },
    }).outputText;

    let stateIdx = 0;
    const moduleObject = { exports: {} };

    vm.runInNewContext(code, {
        module: moduleObject,
        exports: moduleObject.exports,
        console,
        require: (specifier) => {
            if (specifier === 'react/jsx-runtime') {
                const jsx = (type, props) => ({ type, props: props || {} });
                return { jsx, jsxs: jsx, Fragment: 'Fragment' };
            }
            if (specifier === 'react') {
                const createElement = (type, props, ...children) => ({
                    type,
                    props: { ...(props || {}), children: children.length === 1 ? children[0] : children },
                });
                const ReactObj = {
                    useState: (init) => {
                        const idx = stateIdx++;
                        const value = idx === 1 && sendErrorOverride !== undefined
                            ? sendErrorOverride
                            : (typeof init === 'function' ? init() : init);
                        return [value, () => {}];
                    },
                    useRef: (init) => ({ current: init }),
                    createElement,
                };
                return { ...ReactObj, default: ReactObj };
            }
            if (specifier === 'react-native') {
                return {
                    ActivityIndicator: 'ActivityIndicator',
                    FlatList: 'FlatList',
                    KeyboardAvoidingView: 'KeyboardAvoidingView',
                    Platform: { OS: 'web' },
                    Pressable: 'Pressable',
                    StyleSheet: { create: (styles) => styles },
                    Text: 'Text',
                    TextInput: 'TextInput',
                    View: 'View',
                };
            }
            if (specifier === 'react-native-safe-area-context') {
                return {
                    SafeAreaView: 'SafeAreaView',
                    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
                };
            }
            if (specifier === '@expo/vector-icons') {
                return { Feather: 'Feather' };
            }
            if (specifier === 'expo-image-picker') {
                return { launchImageLibraryAsync: async () => ({ canceled: true }) };
            }
            if (specifier === '../../design-system/palette') {
                return {
                    usePalette: () => ({
                        isDark: false,
                        text: '#07080C',
                        sub: '#666666',
                        bg: '#FFFFFF',
                        card: '#FFFFFF',
                        soft: '#F2F4F8',
                        border: '#E5E7EB',
                    }),
                };
            }
            if (specifier === '../../lib/supabase/hooks/useMessages') {
                return {
                    useMessages: () => ({
                        chatId: 'chat-1',
                        messages,
                        loading,
                        error,
                        retry: () => {},
                        sendMessage: async () => {},
                    }),
                };
            }
            if (specifier === '../../lib/supabase/client') {
                return { supabase: null };
            }
            if (specifier === '../UI/Avatar') {
                return { Avatar: 'Avatar' };
            }
            throw new Error(`Unhandled require: ${specifier}`);
        },
    });

    return moduleObject.exports.ChatThread;
}

function collectUnexpectedViewStrings(node, path = 'root', out = []) {
    if (node == null || typeof node !== 'object') return out;
    if (Array.isArray(node)) {
        node.forEach((child, idx) => collectUnexpectedViewStrings(child, `${path}[${idx}]`, out));
        return out;
    }

    const typeName = typeof node.type === 'string' ? node.type : (node.type?.name || 'Unknown');
    const children = node.props?.children;
    const childList = Array.isArray(children) ? children.flat(Infinity) : children !== undefined ? [children] : [];

    if (VIEW_TYPES.has(typeName)) {
        for (const child of childList) {
            if (typeof child === 'string' || typeof child === 'number') {
                out.push({ typeName, path, child });
            }
        }
    }

    for (const child of childList) {
        if (child && typeof child === 'object') {
            collectUnexpectedViewStrings(child, `${path}/${typeName}`, out);
        }
    }

    if (typeName === 'FlatList') {
        if (node.props?.ListEmptyComponent) {
            collectUnexpectedViewStrings(node.props.ListEmptyComponent, `${path}/FlatList:empty`, out);
        }
        if (typeof node.props?.renderItem === 'function' && Array.isArray(node.props?.data)) {
            node.props.data.forEach((item, idx) => {
                collectUnexpectedViewStrings(node.props.renderItem({ item, index: idx }), `${path}/FlatList:item[${idx}]`, out);
            });
        }
    }

    return out;
}

function findTexts(node, out = []) {
    if (node == null || typeof node !== 'object') return out;
    if (Array.isArray(node)) {
        node.forEach(item => findTexts(item, out));
        return out;
    }
    if (node.type === 'Text') {
        out.push(node);
    }
    if (node.props?.children !== undefined) {
        findTexts(node.props.children, out);
    }
    return out;
}

test('ChatThread never passes an empty string or raw text node to a View when sendError is empty', () => {
    const ChatThread = loadChatThread({
        messages: [
            { id: 'm1', sender: 'me', content: 'Hello', media_url: '', time: '12:00' },
            { id: 'm2', sender: 'them', content: '', media_url: 'https://example.com/clip.mp4', time: '12:01' },
        ],
    });
    const tree = ChatThread({ id: 'chat-1', name: 'Alex', onBack: () => {} });
    const unexpected = collectUnexpectedViewStrings(tree);
    assert.deepEqual(unexpected, []);
});

test('ChatThread renders sendError inside an alert Text element without raw View text nodes', () => {
    const ChatThread = loadChatThread({
        sendErrorOverride: 'Message couldn’t be sent. Tap send to try again.',
    });
    const tree = ChatThread({ id: 'chat-1', name: 'Alex' });
    const unexpected = collectUnexpectedViewStrings(tree);
    assert.deepEqual(unexpected, []);

    const alerts = findTexts(tree).filter(node => node.props?.accessibilityRole === 'alert');
    assert.equal(alerts.length, 1);
    assert.equal(alerts[0].props.children, 'Message couldn’t be sent. Tap send to try again.');
});
