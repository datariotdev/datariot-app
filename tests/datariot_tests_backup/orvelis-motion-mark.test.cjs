const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');

function loadOrvelisMark(mockMode = 'light') {
    const raw = fs.readFileSync('src/components/UI/OrvelisMark.tsx', 'utf8');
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
            if (specifier === 'react') return React;
            if (specifier === 'react-native') {
                return {
                    Platform: { OS: 'web' },
                    View: 'View',
                    StyleSheet: { create: (s) => s },
                    Animated: { Value: class { constructor() {} }, timing: () => ({ start: () => {} }), loop: () => ({ start: () => {}, stop: () => {} }) },
                    Easing: { linear: 'linear', bezier: () => 'bezier' },
                };
            }
            if (specifier === 'react-native-reanimated') {
                return {
                    default: {
                        View: (props) => React.createElement('div', { 'data-testid': 'animated-view', ...props }),
                    },
                    interpolate: () => 1,
                    useAnimatedStyle: (fn) => fn(),
                };
            }
            if (specifier === '../Theme/ThemeProvider') {
                return {
                    useTheme: () => ({ mode: mockMode }),
                };
            }
            throw new Error(`Unexpected require: ${specifier}`);
        },
        console,
    });

    return moduleObject.exports.OrvelisMark;
}

test('OrvelisMark renders web SVG with proper viewBox and data-orvelis-mode', () => {
    const OrvelisMark = loadOrvelisMark('light');
    const element = OrvelisMark({ size: 32 });
    assert.ok(element);
    const svg = element.props.children;
    assert.equal(svg.type, 'svg');
    assert.equal(svg.props.viewBox, '0 0 128 128');
    assert.equal(svg.props['data-orvelis-mode'], 'ambient');
    assert.equal(svg.props['role'], 'img');
});

test('OrvelisMark uses light mode colors by default', () => {
    const OrvelisMark = loadOrvelisMark('light');
    const element = OrvelisMark({ size: 24 });
    const svg = element.props.children;
    assert.equal(svg.props.style['--orvelis-ink'], '#31435E');
    assert.equal(svg.props.style['--orvelis-ice'], '#A5BCDF');
});

test('OrvelisMark uses dark mode colors when dark theme is active', () => {
    const OrvelisMark = loadOrvelisMark('dark');
    const element = OrvelisMark({ size: 24 });
    const svg = element.props.children;
    assert.equal(svg.props.style['--orvelis-ink'], '#D9E4FF');
    assert.equal(svg.props.style['--orvelis-ice'], '#809CC6');
});

test('OrvelisMark switches to thinking mode when thinking prop is true', () => {
    const OrvelisMark = loadOrvelisMark('light');
    const element = OrvelisMark({ size: 24, thinking: true });
    const svg = element.props.children;
    assert.equal(svg.props['data-orvelis-mode'], 'thinking');
});

test('OrvelisMark respects static mode and animated=false', () => {
    const OrvelisMark = loadOrvelisMark('light');
    const elStatic = OrvelisMark({ size: 24, mode: 'static' });
    assert.equal(elStatic.props.children.props['data-orvelis-mode'], 'static');

    const elNoAnim = OrvelisMark({ size: 24, animated: false });
    assert.equal(elNoAnim.props.children.props['data-orvelis-mode'], 'static');
});

test('OrvelisMark preserves custom color and coreColor overrides', () => {
    const OrvelisMark = loadOrvelisMark('light');
    const element = OrvelisMark({ size: 24, color: '#FF0000', coreColor: '#00FF00' });
    const svg = element.props.children;
    assert.equal(svg.props.style['--orvelis-ink'], '#FF0000');
    assert.equal(svg.props.style['--orvelis-ice'], '#00FF00');
});
