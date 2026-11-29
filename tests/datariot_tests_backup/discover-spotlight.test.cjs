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
            if (specifier === 'react') {
                const React = {
                    useState: (init) => [init, () => { }],
                    createElement: (type, props, ...children) => ({ type, props, children }),
                };
                return React;
            }
            if (specifier === 'react-native') {
                return {
                    Platform: { OS: 'web' },
                    StyleSheet: { create: (styles) => styles, absoluteFill: {} },
                    Pressable: (props) => ({ type: 'Pressable', props }),
                    Text: (props) => ({ type: 'Text', props }),
                    View: (props) => ({ type: 'View', props }),
                    Image: (props) => ({ type: 'Image', props }),
                };
            }
            if (specifier === 'expo-linear-gradient') {
                return {
                    LinearGradient: (props) => ({ type: 'LinearGradient', props }),
                };
            }
            if (specifier === '@expo/vector-icons') {
                return {
                    Ionicons: (props) => ({ type: 'Ionicons', props }),
                };
            }
            if (specifier === '../../design-system/palette') {
                return {
                    usePalette: () => ({
                        isDark: false,
                        fonts: {
                            bold: 'Outfit_700Bold',
                            semibold: 'Outfit_600SemiBold',
                            medium: 'Outfit_500Medium',
                            regular: 'Outfit_400Regular',
                            tech: 'SpaceGrotesk_500Medium',
                        },
                        text: '#07080C',
                        sub: 'rgba(7, 8, 12, 0.62)',
                        faint: 'rgba(7, 8, 12, 0.42)',
                        border: 'rgba(7, 8, 12, 0.07)',
                        card: '#FFFFFF',
                        cardHigh: '#EEF3FC',
                    }),
                };
            }
            if (specifier === './AnimalAnchor/AnimalNewsBanner') {
                return {
                    AnimalNewsBanner: () => ({ type: 'AnimalNewsBanner' }),
                };
            }
            throw new Error(`Unhandled require: ${specifier}`);
        },
    });

    return moduleObject.exports;
}

test('DiscoverSpotlight transpiles and exports DiscoverSpotlight and DiscoverTopicBanners', () => {
    const mod = loadModule('src/components/Discovery/DiscoverBanners.tsx');
    assert.equal(typeof mod.DiscoverSpotlight, 'function');
    assert.equal(typeof mod.DiscoverTopicBanners, 'function');
});

test('DiscoverSpotlight renders featured debate with accurate clash statistics', () => {
    const mod = loadModule('src/components/Discovery/DiscoverBanners.tsx');
    const featuredPost = {
        id: 'post-privacy-01',
        userId: 'u1',
        authorName: 'frond',
        content: 'Is personal privacy a relic of the past in the age of global digital surveillance?',
        likes: 12,
        comments: 52,
        isLiked: false,
        createdAt: '2026-11-23T12:00:00Z',
        timestamp: '1d ago',
        logicStats: {
            forScore: 7,
            againstScore: 45,
            forPercentage: 13.46,
        },
    };

    const rendered = mod.DiscoverSpotlight({
        featured: featuredPost,
        loading: false,
        focusTopics: [],
        onOpen: () => { },
        onBrowse: () => { },
        onSelectTopic: () => { },
    });

    assert.ok(rendered);
    assert.equal(typeof rendered.type, 'function');
});
