const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');

function loadModule(filePath, extraMocks = {}) {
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
            if (specifier === 'react') return React;
            if (specifier === 'react-native') {
                return {
                    Platform: { OS: 'web' },
                    View: (props) => React.createElement('div', props),
                    Text: (props) => React.createElement('span', props),
                    Pressable: (props) => React.createElement('button', props),
                    StyleSheet: { create: (s) => s, hairlineWidth: 1 },
                    useWindowDimensions: () => ({ width: 1024, height: 768 }),
                };
            }
            if (specifier === '@expo/vector-icons') {
                return {
                    Ionicons: () => React.createElement('i', {}),
                    Feather: () => React.createElement('i', {}),
                };
            }
            if (specifier === './animalNewsData' || specifier.endsWith('/animalNewsData')) {
                return loadModule('src/components/Discovery/AnimalAnchor/animalNewsData.ts');
            }
            if (specifier === './AnimalAvatar' || specifier.endsWith('/AnimalAvatar')) {
                return loadModule('src/components/Discovery/AnimalAnchor/AnimalAvatar.tsx');
            }
            if (specifier === './useAnimalSpeech' || specifier.endsWith('/useAnimalSpeech')) {
                return {
                    useAnimalSpeech: () => ({
                        animal: 'capybara',
                        setAnimal: () => {},
                        story: {
                            id: 'test',
                            category: 'AI',
                            headline: 'Test Headline',
                            summary: 'Test Summary',
                            commentary: { capybara: 'Chill', cat: 'Meow', peacock: 'Elegance', chicken: 'Cluck' },
                            source: 'Test Source',
                            time: 'now',
                        },
                        storyIndex: 0,
                        totalStories: 4,
                        isPlaying: false,
                        isSpeaking: false,
                        mouthOpen: 0,
                        isBlinking: false,
                        speechEnabled: true,
                        toggleSpeech: () => {},
                        play: () => {},
                        pause: () => {},
                        nextStory: () => {},
                        prevStory: () => {},
                        currentBroadcastText: 'Test text',
                    }),
                };
            }
            if (specifier === '../../../design-system/palette' || specifier.endsWith('palette')) {
                return {
                    usePalette: () => ({
                        isDark: true,
                        fonts: { medium: 'Outfit', semibold: 'Outfit', regular: 'Outfit' },
                        text: '#FFFFFF',
                        sub: '#888888',
                        card: '#111111',
                        cardHigh: '#222222',
                    }),
                };
            }
            if (extraMocks[specifier]) return extraMocks[specifier];
            throw new Error(`Unexpected require: ${specifier}`);
        },
        console,
    });

    return moduleObject.exports;
}

test('ANIMAL_PROFILES contains all 4 required animals with complete metadata', () => {
    const { ANIMAL_PROFILES } = loadModule('src/components/Discovery/AnimalAnchor/animalNewsData.ts');
    const required = ['peacock', 'cat', 'chicken', 'capybara'];
    for (const id of required) {
        assert.ok(ANIMAL_PROFILES[id], `Missing profile for ${id}`);
        assert.ok(ANIMAL_PROFILES[id].name);
        assert.ok(ANIMAL_PROFILES[id].emoji);
        assert.ok(ANIMAL_PROFILES[id].greeting);
        assert.ok(ANIMAL_PROFILES[id].commentary || ANIMAL_PROFILES[id].role);
    }
});

test('NEWS_STORIES has stories with commentaries for all 4 animals', () => {
    const { NEWS_STORIES } = loadModule('src/components/Discovery/AnimalAnchor/animalNewsData.ts');
    assert.ok(NEWS_STORIES.length >= 3, 'Must have at least 3 news stories');
    for (const story of NEWS_STORIES) {
        assert.ok(story.headline);
        assert.ok(story.summary);
        assert.ok(story.commentary.capybara);
        assert.ok(story.commentary.cat);
        assert.ok(story.commentary.peacock);
        assert.ok(story.commentary.chicken);
    }
});

test('AnimalAvatar renders SVG rig for all 4 animals', () => {
    const { AnimalAvatar } = loadModule('src/components/Discovery/AnimalAnchor/AnimalAvatar.tsx');
    for (const animal of ['capybara', 'cat', 'peacock', 'chicken']) {
        const element = AnimalAvatar({ animal, size: 120, isSpeaking: true, mouthOpen: 0.6 });
        assert.ok(element);
        const svg = element.props.children;
        assert.equal(svg.type, 'svg');
        assert.equal(svg.props.viewBox, '0 0 160 160');
    }
});

test('AnimalNewsBanner renders interactive anchor banner component', () => {
    const { AnimalNewsBanner } = loadModule('src/components/Discovery/AnimalAnchor/AnimalNewsBanner.tsx');
    const element = AnimalNewsBanner({});
    assert.ok(element);
    assert.ok(element.props.children);
});
