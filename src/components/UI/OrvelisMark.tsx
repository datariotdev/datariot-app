import React from 'react';
import {
    Platform,
    View,
    Animated as RNAnimated,
    Easing as RNEasing,
    type StyleProp,
    type ViewStyle,
} from 'react-native';
import Animated, {
    interpolate,
    useAnimatedStyle,
    type SharedValue,
} from 'react-native-reanimated';
import { useTheme } from '../Theme/ThemeProvider';

export type OrvelisMarkMode = 'ambient' | 'thinking' | 'static';

export interface OrvelisMarkProps {
    size?: number;
    color?: string;
    coreColor?: string;
    style?: StyleProp<ViewStyle>;
    mode?: OrvelisMarkMode;
    thinking?: boolean;
    animated?: boolean;
    pressProgress?: SharedValue<number>;
    accessibilityLabel?: string;
}

/**
 * Orvelis motion mark: precision two-arc rotating direction.
 *
 * - Ambient: one eased rotation with a rest (6.4s loop).
 * - Thinking: continuous linear spin (1.4s loop).
 * - Static: still state (honors prefers-reduced-motion).
 *
 * Light palette: Ink #31435E / Ice #A5BCDF
 * Dark palette:  Ink #D9E4FF / Ice #809CC6
 */
export function OrvelisMark({
    size = 24,
    color,
    coreColor,
    style,
    mode,
    thinking,
    animated = true,
    pressProgress,
    accessibilityLabel,
}: OrvelisMarkProps) {
    let isDark = false;
    try {
        const themeCtx = useTheme();
        isDark = themeCtx.mode === 'dark';
    } catch {
        // Safe fallback if used outside ThemeProvider
    }

    const defaultInk = isDark ? '#D9E4FF' : '#31435E';
    const defaultIce = isDark ? '#809CC6' : '#A5BCDF';

    const ink = color ?? defaultInk;
    const ice = (coreColor && coreColor !== color)
        ? coreColor
        : (color
            ? (color === '#D9E4FF' || color === '#FFFFFF' ? '#809CC6' : '#A5BCDF')
            : defaultIce);

    const effectiveMode: OrvelisMarkMode = !animated
        ? 'static'
        : (thinking ? 'thinking' : (mode ?? 'ambient'));

    const pressStyle = useAnimatedStyle(() => {
        if (!pressProgress) return {};
        return {
            transform: [
                { scale: interpolate(pressProgress.value, [0, 0.45, 1], [0.88, 1.06, 1]) },
                { rotate: `${interpolate(pressProgress.value, [0, 1], [-18, 0])}deg` },
            ],
        };
    });

    const label = accessibilityLabel ?? 'Orvelis AI';

    return (
        <Animated.View
            accessible={false}
            pointerEvents="none"
            style={[
                {
                    width: size,
                    height: size,
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                },
                pressProgress ? pressStyle : undefined,
                style,
            ]}
        >
            {Platform.OS === 'web' ? (
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 128 128"
                    fill="none"
                    data-orvelis-mode={effectiveMode}
                    role="img"
                    aria-label={label}
                    style={{
                        width: size,
                        height: size,
                        display: 'block',
                        ['--orvelis-ink' as any]: ink,
                        ['--orvelis-ice' as any]: ice,
                    }}
                >
                    <title>{label}</title>
                    <style>{`
                        .orv-ink { stroke: var(--orvelis-ink, ${ink}); }
                        .orv-ice { stroke: var(--orvelis-ice, ${ice}); }
                        .orv-motion {
                            transform-origin: 64px 64px;
                            animation: orvelis-orbit 6.4s cubic-bezier(.77,0,.175,1) infinite;
                        }
                        @keyframes orvelis-orbit {
                            0%, 18% { transform: rotate(0deg); }
                            75%, 100% { transform: rotate(360deg); }
                        }
                        svg[data-orvelis-mode="thinking"] .orv-motion {
                            animation: orvelis-spin 1.4s linear infinite;
                        }
                        svg[data-orvelis-mode="static"] .orv-motion {
                            animation: none;
                        }
                        @keyframes orvelis-spin {
                            to { transform: rotate(360deg); }
                        }
                        @media (prefers-reduced-motion: reduce) {
                            .orv-motion { animation: none !important; }
                        }
                    `}</style>
                    <g transform="rotate(38 64 64)">
                        <g
                            className="orv-motion"
                            strokeWidth={12}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path
                                className="orv-ink"
                                stroke={ink}
                                d="M 57.9223 108.3163 A 35 45 0 0 1 57.9223 19.6837"
                            />
                            <path
                                className="orv-ice"
                                stroke={ice}
                                d="M 70.0777 19.6837 A 35 45 0 0 1 70.0777 108.3163"
                            />
                        </g>
                    </g>
                </svg>
            ) : (
                <NativeOrvelisMark
                    size={size}
                    ink={ink}
                    ice={ice}
                    mode={effectiveMode}
                />
            )}
        </Animated.View>
    );
}

function NativeOrvelisMark({
    size,
    ink,
    ice,
    mode,
}: {
    size: number;
    ink: string;
    ice: string;
    mode: OrvelisMarkMode;
}) {
    const spinAnim = React.useRef(new RNAnimated.Value(0)).current;

    React.useEffect(() => {
        if (mode === 'static') {
            spinAnim.setValue(0);
            return;
        }
        const duration = mode === 'thinking' ? 1400 : 6400;
        const animation = RNAnimated.loop(
            RNAnimated.timing(spinAnim, {
                toValue: 1,
                duration,
                easing: mode === 'thinking' ? RNEasing.linear : RNEasing.bezier(0.77, 0, 0.175, 1),
                useNativeDriver: true,
            })
        );
        animation.start();
        return () => animation.stop();
    }, [mode, spinAnim]);

    const rotate = spinAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    const w = size * (70 / 128);
    const h = size * (90 / 128);
    const stroke = Math.max(1.5, size * (12 / 128));

    return (
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ transform: [{ rotate: '38deg' }] }}>
                <RNAnimated.View style={{ width: w, height: h, transform: [{ rotate }] }}>
                    <View
                        style={{
                            position: 'absolute',
                            left: 0,
                            top: 0,
                            width: w,
                            height: h,
                            borderWidth: stroke,
                            borderColor: ink,
                            borderRightColor: 'transparent',
                            borderRadius: h / 2,
                        }}
                    />
                    <View
                        style={{
                            position: 'absolute',
                            left: 0,
                            top: 0,
                            width: w,
                            height: h,
                            borderWidth: stroke,
                            borderColor: ice,
                            borderLeftColor: 'transparent',
                            borderRadius: h / 2,
                        }}
                    />
                </RNAnimated.View>
            </View>
        </View>
    );
}
