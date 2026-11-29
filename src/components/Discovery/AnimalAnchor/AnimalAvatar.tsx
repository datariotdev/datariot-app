import React from 'react';
import { View, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import type { AnimalId } from './animalNewsData';

export interface AnimalAvatarProps {
    animal: AnimalId;
    size?: number;
    isSpeaking?: boolean;
    mouthOpen?: number; // 0 (closed) to 1 (wide open)
    isBlinking?: boolean;
    style?: StyleProp<ViewStyle>;
}

/**
 * Editorial vector rigs for the 4 Datariot AI News Anchors:
 * - Capybara (Барон): Zen calm, headset, rounded muzzle, sleepy blinking eyes.
 * - Cat (Люми): Expressive almond eyes, twitching ears, whiskers, cyber earpiece.
 * - Peacock (Аргус): Feather fan spread, royal crest, golden beak.
 * - Chicken (Клик): Bright comb, round alert eyes, rapid clacking beak.
 */
export function AnimalAvatar({
    animal,
    size = 140,
    isSpeaking = false,
    mouthOpen = 0,
    isBlinking = false,
    style,
}: AnimalAvatarProps) {
    const clampedMouth = Math.max(0, Math.min(1, mouthOpen));
    const eyeScaleY = isBlinking ? 0.1 : 1;

    return (
        <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
            <svg
                width={size}
                height={size}
                viewBox="0 0 160 160"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                role="img"
                aria-label={`${animal} news anchor`}
                style={{ width: '100%', height: '100%', display: 'block' }}
            >
                <defs>
                    <linearGradient id="capy-body" x1="80" y1="30" x2="80" y2="150" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#AF8358" />
                        <stop offset="100%" stopColor="#7E542F" />
                    </linearGradient>
                    <linearGradient id="capy-snout" x1="80" y1="80" x2="80" y2="140" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#744D29" />
                        <stop offset="100%" stopColor="#543316" />
                    </linearGradient>
                    <linearGradient id="cat-body" x1="80" y1="20" x2="80" y2="150" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#38BDF8" />
                        <stop offset="100%" stopColor="#1E3A8A" />
                    </linearGradient>
                    <linearGradient id="peacock-body" x1="80" y1="50" x2="80" y2="150" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#0284C7" />
                        <stop offset="100%" stopColor="#0F172A" />
                    </linearGradient>
                    <linearGradient id="peacock-fan" x1="20" y1="20" x2="140" y2="140" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#10B981" />
                        <stop offset="50%" stopColor="#065F46" />
                        <stop offset="100%" stopColor="#0284C7" />
                    </linearGradient>
                    <linearGradient id="chicken-body" x1="80" y1="35" x2="80" y2="150" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#FFFBEB" />
                        <stop offset="100%" stopColor="#FDE68A" />
                    </linearGradient>
                    <filter id="glow-mic" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="3" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                </defs>

                {animal === 'capybara' && (
                    <CapybaraRig
                        mouthOpen={clampedMouth}
                        eyeScaleY={eyeScaleY}
                        isSpeaking={isSpeaking}
                    />
                )}

                {animal === 'cat' && (
                    <CatRig
                        mouthOpen={clampedMouth}
                        eyeScaleY={eyeScaleY}
                        isSpeaking={isSpeaking}
                    />
                )}

                {animal === 'peacock' && (
                    <PeacockRig
                        mouthOpen={clampedMouth}
                        eyeScaleY={eyeScaleY}
                        isSpeaking={isSpeaking}
                    />
                )}

                {animal === 'chicken' && (
                    <ChickenRig
                        mouthOpen={clampedMouth}
                        eyeScaleY={eyeScaleY}
                        isSpeaking={isSpeaking}
                    />
                )}
            </svg>
        </View>
    );
}

// --------------------------------------------------------------------------
// 1. CAPYBARA RIG (Барон)
// --------------------------------------------------------------------------
function CapybaraRig({
    mouthOpen,
    eyeScaleY,
    isSpeaking,
}: {
    mouthOpen: number;
    eyeScaleY: number;
    isSpeaking: boolean;
}) {
    const mouthDrop = mouthOpen * 14;
    return (
        <g id="capybara-rig">
            {/* Ambient breathing/speaking body bob */}
            <g style={{
                transformOrigin: '80px 100px',
                transform: isSpeaking ? 'scale(1.02) translateY(-1px)' : 'scale(1)',
                transition: 'transform 120ms ease-out',
            }}>
                {/* Ears */}
                <ellipse cx="36" cy="46" rx="10" ry="8" fill="#6A4523" transform="rotate(-15 36 46)" />
                <ellipse cx="36" cy="46" rx="6" ry="5" fill="#D4A373" transform="rotate(-15 36 46)" />
                <ellipse cx="124" cy="46" rx="10" ry="8" fill="#6A4523" transform="rotate(15 124 46)" />
                <ellipse cx="124" cy="46" rx="6" ry="5" fill="#D4A373" transform="rotate(15 124 46)" />

                {/* Head Base */}
                <rect x="42" y="32" width="76" height="84" rx="36" fill="url(#capy-body)" />

                {/* Eyes */}
                <g style={{ transformOrigin: '56px 66px', transform: `scaleY(${eyeScaleY})`, transition: 'transform 80ms' }}>
                    <ellipse cx="56" cy="66" rx="4.5" ry="3.5" fill="#1C130B" />
                    <circle cx="57.5" cy="64.5" r="1.2" fill="#FFFFFF" />
                </g>
                <g style={{ transformOrigin: '104px 66px', transform: `scaleY(${eyeScaleY})`, transition: 'transform 80ms' }}>
                    <ellipse cx="104" cy="66" rx="4.5" ry="3.5" fill="#1C130B" />
                    <circle cx="105.5" cy="64.5" r="1.2" fill="#FFFFFF" />
                </g>

                {/* Zen Eyebrows */}
                <path d="M 50 59 Q 56 57 62 60" stroke="#482F18" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M 98 60 Q 104 57 110 59" stroke="#482F18" strokeWidth="2.5" strokeLinecap="round" />

                {/* Muzzle / Big Capybara Snout */}
                <rect x="50" y="72" width="60" height="48" rx="20" fill="url(#capy-snout)" />

                {/* Nostrils */}
                <ellipse cx="72" cy="85" rx="3" ry="2" fill="#2E1B0B" />
                <ellipse cx="88" cy="85" rx="3" ry="2" fill="#2E1B0B" />

                {/* Mouth cavity when speaking */}
                {mouthOpen > 0.08 && (
                    <g transform={`translate(0, 0)`}>
                        <path
                            d={`M 70 102 Q 80 ${104 + mouthDrop} 90 102 Z`}
                            fill="#991B1B"
                            stroke="#543316"
                            strokeWidth="1.5"
                        />
                        {/* Tongue */}
                        <path
                            d={`M 74 ${102 + mouthDrop * 0.5} Q 80 ${105 + mouthDrop * 0.8} 86 ${102 + mouthDrop * 0.5} Z`}
                            fill="#F87171"
                        />
                    </g>
                )}

                {/* Capybara Lip line */}
                <path
                    d={`M 71 102 Q 80 ${103 + mouthDrop * 0.3} 89 102`}
                    stroke="#2E1B0B"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                />

                {/* Glasses / Smart Chill Look */}
                <rect x="47" y="58" width="20" height="16" rx="5" fill="none" stroke="#FDE68A" strokeWidth="2.5" opacity="0.9" />
                <rect x="93" y="58" width="20" height="16" rx="5" fill="none" stroke="#FDE68A" strokeWidth="2.5" opacity="0.9" />
                <path d="M 67 66 L 93 66" stroke="#FDE68A" strokeWidth="2.5" opacity="0.9" />

                {/* Headset with glowing broadcaster mic */}
                <path d="M 36 68 Q 30 102 60 114" fill="none" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
                <circle cx="63" cy="115" r="4.5" fill="#EF4444" filter="url(#glow-mic)" />
                <circle cx="63" cy="115" r="2.5" fill="#FCA5A5" />
            </g>
        </g>
    );
}

// --------------------------------------------------------------------------
// 2. CAT RIG (Люми)
// --------------------------------------------------------------------------
function CatRig({
    mouthOpen,
    eyeScaleY,
    isSpeaking,
}: {
    mouthOpen: number;
    eyeScaleY: number;
    isSpeaking: boolean;
}) {
    const mouthDrop = mouthOpen * 12;
    return (
        <g id="cat-rig">
            <g style={{
                transformOrigin: '80px 90px',
                transform: isSpeaking ? 'rotate(-1deg) scale(1.02)' : 'rotate(0deg)',
                transition: 'transform 100ms ease-out',
            }}>
                {/* Ears */}
                <path d="M 38 70 L 30 24 L 66 46 Z" fill="#0284C7" />
                <path d="M 40 64 L 35 32 L 60 48 Z" fill="#F472B6" opacity="0.8" />
                <path d="M 122 70 L 130 24 L 94 46 Z" fill="#0284C7" />
                <path d="M 120 64 L 125 32 L 100 48 Z" fill="#F472B6" opacity="0.8" />

                {/* Head */}
                <ellipse cx="80" cy="85" rx="46" ry="40" fill="url(#cat-body)" />

                {/* Cheeks / Light fur patches */}
                <ellipse cx="50" cy="98" rx="14" ry="10" fill="#E0F2FE" opacity="0.25" />
                <ellipse cx="110" cy="98" rx="14" ry="10" fill="#E0F2FE" opacity="0.25" />

                {/* Expressive Almond Eyes */}
                <g style={{ transformOrigin: '58px 78px', transform: `scaleY(${eyeScaleY})`, transition: 'transform 80ms' }}>
                    <ellipse cx="58" cy="78" rx="10" ry="12" fill="#FEF08A" />
                    <ellipse cx="58" cy="78" rx="4.5" ry="10" fill="#0F172A" />
                    <circle cx="61" cy="73" r="2.5" fill="#FFFFFF" />
                </g>
                <g style={{ transformOrigin: '102px 78px', transform: `scaleY(${eyeScaleY})`, transition: 'transform 80ms' }}>
                    <ellipse cx="102" cy="78" rx="10" ry="12" fill="#FEF08A" />
                    <ellipse cx="102" cy="78" rx="4.5" ry="10" fill="#0F172A" />
                    <circle cx="105" cy="73" r="2.5" fill="#FFFFFF" />
                </g>

                {/* Pink Nose */}
                <polygon points="80,92 75,87 85,87" fill="#F472B6" />

                {/* Whiskers */}
                <path d="M 45 92 L 20 88 M 44 96 L 18 97 M 45 100 L 22 106" stroke="#BAE6FD" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
                <path d="M 115 92 L 140 88 M 116 96 L 142 97 M 115 100 L 138 106" stroke="#BAE6FD" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />

                {/* Mouth & Lip Sync */}
                {mouthOpen > 0.1 ? (
                    <g>
                        <path
                            d={`M 74 97 Q 80 ${100 + mouthDrop} 86 97 Z`}
                            fill="#BE185D"
                            stroke="#0F172A"
                            strokeWidth="1.8"
                        />
                        <path
                            d={`M 76 ${97 + mouthDrop * 0.4} Q 80 ${99 + mouthDrop * 0.7} 84 ${97 + mouthDrop * 0.4} Z`}
                            fill="#F472B6"
                        />
                    </g>
                ) : (
                    <path
                        d="M 72 96 Q 76 99 80 95 Q 84 99 88 96"
                        stroke="#0F172A"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        fill="none"
                    />
                )}

                {/* Cyber Broadcast Earclip / Mic */}
                <rect x="28" y="70" width="8" height="12" rx="4" fill="#38BDF8" />
                <path d="M 32 82 Q 40 108 68 112" fill="none" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="70" cy="112" r="4" fill="#38BDF8" filter="url(#glow-mic)" />
            </g>
        </g>
    );
}

// --------------------------------------------------------------------------
// 3. PEACOCK RIG (Аргус)
// --------------------------------------------------------------------------
function PeacockRig({
    mouthOpen,
    eyeScaleY,
    isSpeaking,
}: {
    mouthOpen: number;
    eyeScaleY: number;
    isSpeaking: boolean;
}) {
    const beakOpen = mouthOpen * 10;
    return (
        <g id="peacock-rig">
            {/* Grand Feather Fan in Background */}
            <g style={{
                transformOrigin: '80px 130px',
                transform: isSpeaking ? 'scale(1.05)' : 'scale(1)',
                transition: 'transform 300ms cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}>
                {[-45, -30, -15, 0, 15, 30, 45].map((angle, i) => (
                    <g key={i} transform={`rotate(${angle} 80 130)`}>
                        <path d="M 80 130 C 76 80 72 40 80 18 C 88 40 84 80 80 130 Z" fill="url(#peacock-fan)" opacity="0.9" />
                        <ellipse cx="80" cy="30" rx="9" ry="12" fill="#0284C7" />
                        <ellipse cx="80" cy="30" rx="5" ry="7" fill="#F59E0B" />
                        <circle cx="80" cy="30" r="3" fill="#0F172A" />
                    </g>
                ))}
            </g>

            {/* Peacock Head & Crown */}
            <g style={{
                transformOrigin: '80px 95px',
                transform: isSpeaking ? 'translateY(-2px)' : 'translateY(0)',
                transition: 'transform 120ms ease-out',
            }}>
                {/* 3 Feather Crown */}
                <line x1="74" y1="50" x2="68" y2="34" stroke="#0284C7" strokeWidth="2" />
                <circle cx="68" cy="33" r="3.5" fill="#10B981" />
                <line x1="80" y1="48" x2="80" y2="30" stroke="#0284C7" strokeWidth="2" />
                <circle cx="80" cy="29" r="4" fill="#0EA5E9" />
                <line x1="86" y1="50" x2="92" y2="34" stroke="#0284C7" strokeWidth="2" />
                <circle cx="92" cy="33" r="3.5" fill="#10B981" />

                {/* Head & Neck */}
                <path d="M 66 140 L 68 85 C 68 62 92 62 92 85 L 94 140 Z" fill="url(#peacock-body)" />

                {/* White Eye Patch */}
                <ellipse cx="73" cy="74" rx="7" ry="5" fill="#FFFFFF" opacity="0.9" />
                <ellipse cx="87" cy="74" rx="7" ry="5" fill="#FFFFFF" opacity="0.9" />

                {/* Sharp Eyes */}
                <g style={{ transformOrigin: '73px 74px', transform: `scaleY(${eyeScaleY})`, transition: 'transform 80ms' }}>
                    <circle cx="73" cy="74" r="3.5" fill="#0F172A" />
                    <circle cx="74" cy="73" r="1.2" fill="#FFFFFF" />
                </g>
                <g style={{ transformOrigin: '87px 74px', transform: `scaleY(${eyeScaleY})`, transition: 'transform 80ms' }}>
                    <circle cx="87" cy="74" r="3.5" fill="#0F172A" />
                    <circle cx="88" cy="73" r="1.2" fill="#FFFFFF" />
                </g>

                {/* Golden Beak (Upper and Lower Halves) */}
                {/* Upper Beak */}
                <polygon
                    points="73,82 87,82 80,95"
                    fill="#F59E0B"
                    style={{ transform: `translateY(${-beakOpen * 0.3}px)`, transition: 'transform 60ms' }}
                />
                {/* Lower Beak that drops when talking */}
                <polygon
                    points="74,86 86,86 80,99"
                    fill="#D97706"
                    style={{ transform: `translateY(${beakOpen * 0.7}px)`, transition: 'transform 60ms' }}
                />
                {beakOpen > 2 && (
                    <polygon
                        points={`75,85 85,85 80,${90 + beakOpen * 0.5}`}
                        fill="#7F1D1D"
                    />
                )}
            </g>
        </g>
    );
}

// --------------------------------------------------------------------------
// 4. CHICKEN RIG (Клик)
// --------------------------------------------------------------------------
function ChickenRig({
    mouthOpen,
    eyeScaleY,
    isSpeaking,
}: {
    mouthOpen: number;
    eyeScaleY: number;
    isSpeaking: boolean;
}) {
    const beakOpen = mouthOpen * 14;
    return (
        <g id="chicken-rig">
            <g style={{
                transformOrigin: '80px 100px',
                transform: isSpeaking ? 'rotate(1.5deg) scale(1.03)' : 'rotate(0deg)',
                transition: 'transform 90ms ease-out',
            }}>
                {/* Red Comb on Top */}
                <path
                    d="M 62 48 C 58 32 68 28 72 36 C 76 24 86 24 88 34 C 92 26 102 30 98 48 Z"
                    fill="#EF4444"
                />

                {/* Rounded Head */}
                <ellipse cx="80" cy="85" rx="42" ry="40" fill="url(#chicken-body)" />

                {/* Cute Red Cheek Spots */}
                <circle cx="52" cy="94" r="7" fill="#FCA5A5" opacity="0.6" />
                <circle cx="108" cy="94" r="7" fill="#FCA5A5" opacity="0.6" />

                {/* Big Alert Round Eyes */}
                <g style={{ transformOrigin: '62px 76px', transform: `scaleY(${eyeScaleY})`, transition: 'transform 80ms' }}>
                    <circle cx="62" cy="76" r="9" fill="#0F172A" />
                    <circle cx="64.5" cy="73.5" r="3.2" fill="#FFFFFF" />
                </g>
                <g style={{ transformOrigin: '98px 76px', transform: `scaleY(${eyeScaleY})`, transition: 'transform 80ms' }}>
                    <circle cx="98" cy="76" r="9" fill="#0F172A" />
                    <circle cx="100.5" cy="73.5" r="3.2" fill="#FFFFFF" />
                </g>

                {/* Red Wattle below beak */}
                <ellipse cx="76" cy="116" rx="6" ry="11" fill="#DC2626" />
                <ellipse cx="84" cy="116" rx="6" ry="11" fill="#DC2626" />

                {/* Clacking Beak */}
                {/* Upper Beak */}
                <polygon
                    points="68,88 92,88 80,102"
                    fill="#F59E0B"
                    style={{ transform: `translateY(${-beakOpen * 0.3}px)`, transition: 'transform 50ms' }}
                />
                {/* Lower Beak that drops with speech */}
                <polygon
                    points="70,95 90,95 80,108"
                    fill="#D97706"
                    style={{ transform: `translateY(${beakOpen * 0.8}px)`, transition: 'transform 50ms' }}
                />
                {beakOpen > 2 && (
                    <polygon
                        points={`72,94 88,94 80,${98 + beakOpen * 0.5}`}
                        fill="#991B1B"
                    />
                )}

                {/* Breaking News Headset */}
                <path d="M 40 76 Q 34 104 60 114" fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
                <circle cx="62" cy="114" r="4.5" fill="#EF4444" filter="url(#glow-mic)" />
                <circle cx="62" cy="114" r="2.5" fill="#FFFFFF" />
            </g>
        </g>
    );
}
