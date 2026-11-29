import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import {
    ANIMAL_PROFILES,
    NEWS_STORIES,
    type AnimalId,
    type NewsStory,
} from './animalNewsData';

export interface UseAnimalSpeechReturn {
    animal: AnimalId;
    setAnimal: (id: AnimalId) => void;
    story: NewsStory;
    storyIndex: number;
    totalStories: number;
    isPlaying: boolean;
    isSpeaking: boolean;
    mouthOpen: number;
    isBlinking: boolean;
    speechEnabled: boolean;
    toggleSpeech: () => void;
    play: () => void;
    pause: () => void;
    nextStory: () => void;
    prevStory: () => void;
    currentBroadcastText: string;
}

export function useAnimalSpeech(initialAnimal: AnimalId = 'capybara'): UseAnimalSpeechReturn {
    const [animal, setAnimalState] = useState<AnimalId>(initialAnimal);
    const [storyIndex, setStoryIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [mouthOpen, setMouthOpen] = useState(0);
    const [isBlinking, setIsBlinking] = useState(false);
    const [speechEnabled, setSpeechEnabled] = useState(true);

    const mouthAnimRef = useRef<number | null>(null);
    const mouthIntervalRef = useRef<any>(null);
    const blinkTimeoutRef = useRef<any>(null);
    const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

    const story = NEWS_STORIES[storyIndex] || NEWS_STORIES[0];
    const profile = ANIMAL_PROFILES[animal];

    // Compute the full broadcast script: greeting + headline + summary + character commentary
    const currentBroadcastText = `${story.headline}. ${story.summary} ${story.commentary[animal]}`;

    // Natural blink cycle
    useEffect(() => {
        let mounted = true;
        const scheduleBlink = () => {
            const nextDelay = 2600 + Math.random() * 2400;
            blinkTimeoutRef.current = setTimeout(() => {
                if (!mounted) return;
                setIsBlinking(true);
                setTimeout(() => {
                    if (!mounted) return;
                    setIsBlinking(false);
                    scheduleBlink();
                }, 140);
            }, nextDelay);
        };

        scheduleBlink();
        return () => {
            mounted = false;
            if (blinkTimeoutRef.current) clearTimeout(blinkTimeoutRef.current);
        };
    }, []);

    // Simulated syllable rhythmic lip-sync (runs during speech)
    const startMouthRhythm = useCallback(() => {
        if (mouthIntervalRef.current) clearInterval(mouthIntervalRef.current);

        let phase = 0;
        mouthIntervalRef.current = setInterval(() => {
            phase = (phase + 1) % 10;
            // Introduce pauses between phrase cadences
            if (phase === 4 || phase === 9) {
                setMouthOpen(0.05);
            } else {
                const amount = 0.35 + Math.random() * 0.65;
                setMouthOpen(amount);
            }
        }, 110);
    }, []);

    const stopMouthRhythm = useCallback(() => {
        if (mouthIntervalRef.current) {
            clearInterval(mouthIntervalRef.current);
            mouthIntervalRef.current = null;
        }
        setMouthOpen(0);
    }, []);

    // Browser Speech Synthesis
    const stopSpeechSynthesis = useCallback(() => {
        if (Platform.OS === 'web' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
            try {
                window.speechSynthesis.cancel();
            } catch {
                // Ignore cancel errors
            }
        }
        currentUtteranceRef.current = null;
        stopMouthRhythm();
        setIsSpeaking(false);
    }, [stopMouthRhythm]);

    const speakBroadcast = useCallback((text: string) => {
        stopSpeechSynthesis();
        setIsPlaying(true);
        setIsSpeaking(true);
        startMouthRhythm();

        if (
            speechEnabled &&
            Platform.OS === 'web' &&
            typeof window !== 'undefined' &&
            'speechSynthesis' in window
        ) {
            try {
                const utterance = new SpeechSynthesisUtterance(text);
                utterance.lang = 'ru-RU';
                utterance.pitch = profile.voicePitch;
                utterance.rate = profile.voiceRate;

                utterance.onstart = () => {
                    setIsSpeaking(true);
                };

                utterance.onend = () => {
                    stopMouthRhythm();
                    setIsSpeaking(false);
                    setIsPlaying(false);
                };

                utterance.onerror = () => {
                    stopMouthRhythm();
                    setIsSpeaking(false);
                    setIsPlaying(false);
                };

                currentUtteranceRef.current = utterance;
                window.speechSynthesis.speak(utterance);
                return;
            } catch {
                // If speech synthesis fails, visual animation fallback takes over
            }
        }

        // Visual simulation fallback timer when audio is muted or speech API is absent
        const simulatedDurationMs = Math.max(4000, Math.min(18000, text.length * 75));
        setTimeout(() => {
            stopMouthRhythm();
            setIsSpeaking(false);
            setIsPlaying(false);
        }, simulatedDurationMs);
    }, [speechEnabled, profile, startMouthRhythm, stopMouthRhythm, stopSpeechSynthesis]);

    const play = useCallback(() => {
        speakBroadcast(currentBroadcastText);
    }, [speakBroadcast, currentBroadcastText]);

    const pause = useCallback(() => {
        setIsPlaying(false);
        stopSpeechSynthesis();
    }, [stopSpeechSynthesis]);

    const nextStory = useCallback(() => {
        stopSpeechSynthesis();
        setStoryIndex((prev) => (prev + 1) % NEWS_STORIES.length);
        setIsPlaying(false);
    }, [stopSpeechSynthesis]);

    const prevStory = useCallback(() => {
        stopSpeechSynthesis();
        setStoryIndex((prev) => (prev - 1 + NEWS_STORIES.length) % NEWS_STORIES.length);
        setIsPlaying(false);
    }, [stopSpeechSynthesis]);

    const setAnimal = useCallback((newAnimal: AnimalId) => {
        setAnimalState(newAnimal);
        stopSpeechSynthesis();
        // Trigger a quick intro phrase from the newly chosen animal
        const intro = ANIMAL_PROFILES[newAnimal].greeting;
        speakBroadcast(intro);
    }, [stopSpeechSynthesis, speakBroadcast]);

    const toggleSpeech = useCallback(() => {
        setSpeechEnabled((prev) => {
            const next = !prev;
            if (!next) {
                stopSpeechSynthesis();
            }
            return next;
        });
    }, [stopSpeechSynthesis]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stopSpeechSynthesis();
            if (mouthAnimRef.current) cancelAnimationFrame(mouthAnimRef.current);
            if (mouthIntervalRef.current) clearInterval(mouthIntervalRef.current);
            if (blinkTimeoutRef.current) clearTimeout(blinkTimeoutRef.current);
        };
    }, [stopSpeechSynthesis]);

    return {
        animal,
        setAnimal,
        story,
        storyIndex,
        totalStories: NEWS_STORIES.length,
        isPlaying,
        isSpeaking,
        mouthOpen,
        isBlinking,
        speechEnabled,
        toggleSpeech,
        play,
        pause,
        nextStory,
        prevStory,
        currentBroadcastText,
    };
}
