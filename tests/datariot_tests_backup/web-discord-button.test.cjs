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

function flattenStyle(style) {
    if (!style) return {};
    if (Array.isArray(style)) {
        return Object.assign({}, ...style.map(flattenStyle));
    }
    if (typeof style === 'function') {
        return flattenStyle(style({ pressed: false }));
    }
    return typeof style === 'object' ? style : {};
}

function loadDiscordButton({ isDark = false, hovered = false, openedUrls = [] } = {}) {
    const code = transpileFile('src/components/Web/WebDiscordFloatingButton.tsx');
    const moduleObject = { exports: {} };
    let stateIndex = 0;

    vm.runInNewContext(code, {
        module: moduleObject,
        exports: moduleObject.exports,
        console,
        window: {
            open: (url, target, features) => openedUrls.push({ url, target, features }),
        },
        require: (specifier) => {
            if (specifier === 'react') {
                return {
                    default: {},
                    useState: (init) => {
                        const idx = stateIndex++;
                        return [idx === 0 ? hovered : init, () => {}];
                    },
                    useEffect: () => {},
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
                    Linking: { openURL: async () => {} },
                    Pressable: 'Pressable',
                    StyleSheet: { create: (s) => s },
                    Text: 'Text',
                    View: 'View',
                };
            }
            if (specifier === '@expo/vector-icons') {
                return { Feather: 'Feather', FontAwesome5: 'FontAwesome5' };
            }
            if (specifier === '../../design-system/palette') {
                return {
                    usePalette: () => ({
                        isDark,
                        card: isDark ? '#0E1017' : '#FFFFFF',
                        border: isDark ? 'rgba(217, 228, 255, 0.09)' : 'rgba(7, 8, 12, 0.07)',
                        text: isDark ? '#F1F2F5' : '#07080C',
                        sub: isDark ? 'rgba(241, 242, 245, 0.62)' : 'rgba(7, 8, 12, 0.62)',
                    }),
                };
            }
            return {};
        },
    });

    return moduleObject.exports;
}

test('WebDiscordFloatingButton renders platform-matched card, ice badge, arrow chip, and opens Discord link', () => {
    const openedUrls = [];
    const { WebDiscordFloatingButton, DISCORD_FEEDBACK_URL } = loadDiscordButton({ isDark: false, openedUrls });
    const tree = WebDiscordFloatingButton();

    const pill = findAll(tree, n => n.props && n.props.testID === 'discord-feedback-pill')[0];
    const badge = findAll(tree, n => n.props && n.props.testID === 'discord-feedback-badge')[0];
    const arrowChip = findAll(tree, n => n.props && n.props.testID === 'discord-feedback-arrow-chip')[0];

    assert.ok(pill, 'Floating pill renders');
    assert.ok(badge, 'Discord badge renders');
    assert.ok(arrowChip, 'Arrow chip renders');

    assert.equal(pill.props.accessibilityRole, 'link');
    assert.equal(pill.props.accessibilityLabel, 'Leave feedback on Discord');
    assert.deepEqual(collectText(pill), ['Feedback', 'Discord']);

    const pillStyle = flattenStyle(pill.props.style);
    const badgeStyle = flattenStyle(badge.props.style);
    assert.equal(pillStyle.backgroundColor, '#FFFFFF');
    assert.equal(pillStyle.borderRadius, 14);
    assert.equal(badgeStyle.backgroundColor, '#EAF2FD');
    assert.equal(badgeStyle.borderRadius, 9);

    pill.props.onPress();
    assert.deepEqual(openedUrls, [{
        url: DISCORD_FEEDBACK_URL,
        target: '_blank',
        features: 'noopener,noreferrer',
    }]);
});

test('WebDiscordFloatingButton uses dark ice palette and fills arrow chip on hover in dark mode', () => {
    const { WebDiscordFloatingButton } = loadDiscordButton({ isDark: true, hovered: true });
    const tree = WebDiscordFloatingButton();

    const pill = findAll(tree, n => n.props && n.props.testID === 'discord-feedback-pill')[0];
    const arrowChip = findAll(tree, n => n.props && n.props.testID === 'discord-feedback-arrow-chip')[0];

    const pillStyle = flattenStyle(pill.props.style);
    const chipStyle = flattenStyle(arrowChip.props.style);
    assert.equal(pillStyle.backgroundColor, '#172132');
    assert.equal(pillStyle.borderColor, '#3B5276');
    assert.equal(chipStyle.backgroundColor, '#D9E4FF');
});
