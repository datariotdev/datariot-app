import React, { memo } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

/**
 * Clean, neutral loading skeleton & fallback poster for clips.
 * Replaces old rainbow/multi-color placeholders with a calm, premium neutral slate aesthetic.
 */

if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const styleId = 'datariot-skeleton-style';
    if (!document.getElementById(styleId)) {
        const styleEl = document.createElement('style');
        styleEl.id = styleId;
        styleEl.textContent = `
            @keyframes dr-skeleton-shimmer {
                0% { transform: translateX(-100%); }
                100% { transform: translateX(100%); }
            }
        `;
        document.head.appendChild(styleEl);
    }
}

interface PosterArtProps {
    seed?: string;
    isDark?: boolean;
    /** A faint play mark in the middle; off where something else sits there */
    glyph?: boolean;
    style?: any;
}

export const PosterArt = memo(({ isDark = true, glyph = true, style }: PosterArtProps) => {
    // Sleek neutral dark slate or neutral light slate
    const baseColors: [string, string] = isDark ? ['#131822', '#0C0F17'] : ['#EEF2F6', '#E2E8F0'];
    const ink = isDark ? '255, 255, 255' : '15, 23, 42';

    return (
        <View style={[StyleSheet.absoluteFill, styles.container, style]} pointerEvents="none">
            <LinearGradient
                colors={baseColors}
                start={{ x: 0.1, y: 0 }}
                end={{ x: 0.9, y: 1 }}
                style={StyleSheet.absoluteFill}
            />
            {/* Subtle neutral top highlight */}
            <LinearGradient
                colors={[
                    `rgba(${ink}, ${isDark ? 0.05 : 0.3})`,
                    `rgba(${ink}, 0)`,
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0.6, y: 0.6 }}
                style={StyleSheet.absoluteFill}
            />
            {/* Soft skeleton shimmer sweep on web */}
            {Platform.OS === 'web' && (
                <div
                    aria-hidden="true"
                    style={{
                        position: 'absolute',
                        inset: 0,
                        overflow: 'hidden',
                        pointerEvents: 'none',
                    }}
                >
                    <div
                        style={{
                            position: 'absolute',
                            inset: 0,
                            background: isDark
                                ? 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.035) 50%, transparent 100%)'
                                : 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.45) 50%, transparent 100%)',
                            animation: 'dr-skeleton-shimmer 1.8s ease-in-out infinite',
                        }}
                    />
                </div>
            )}
            {glyph ? (
                <View style={styles.center}>
                    <View style={[styles.ring, {
                        borderColor: `rgba(${ink}, ${isDark ? 0.12 : 0.10})`,
                        backgroundColor: `rgba(${ink}, ${isDark ? 0.03 : 0.04})`,
                    }]}>
                        <Ionicons
                            name="play"
                            size={18}
                            color={`rgba(${ink}, ${isDark ? 0.35 : 0.25})`}
                            style={{ marginLeft: 2 }}
                        />
                    </View>
                </View>
            ) : null}
        </View>
    );
});
PosterArt.displayName = 'PosterArt';

const styles = StyleSheet.create({
    container: {
        overflow: 'hidden',
    },
    center: {
        ...(StyleSheet.absoluteFill as any),
        alignItems: 'center',
        justifyContent: 'center',
    },
    ring: {
        width: 48,
        height: 48,
        borderRadius: 24,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
