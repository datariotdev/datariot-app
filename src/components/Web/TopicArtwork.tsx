import React from 'react';

export type TopicArtworkKind = 'engineering' | 'education' | 'ai' | 'debate';

export interface TopicArtworkProps {
    kind: TopicArtworkKind;
    dark: boolean;
    accent?: string;
    engaged?: boolean;
    size?: number;
}

/**
 * Editorial vector artwork for Datariot topic navigation.
 * Precision geometry, luminous gradients, and interactive light effects.
 */
export function TopicArtwork({ kind, dark, accent, engaged = false, size = 38 }: TopicArtworkProps) {
    const primaryAccent = accent ?? (dark ? '#D9E4FF' : '#2A4365');
    const line = engaged
        ? primaryAccent
        : dark ? '#C2D4F0' : '#475569';
    const subLine = dark ? 'rgba(194, 212, 240, 0.45)' : 'rgba(71, 85, 105, 0.45)';
    const coreGlow = engaged ? primaryAccent : dark ? '#A5C6FF' : '#3B82F6';
    const fillLight = dark ? 'rgba(217, 228, 255, 0.12)' : 'rgba(30, 58, 138, 0.08)';
    const fillMid = dark ? 'rgba(217, 228, 255, 0.06)' : 'rgba(30, 58, 138, 0.04)';

    const strokeCommon = {
        stroke: line,
        strokeWidth: 1.4,
        strokeLinecap: 'round' as const,
        strokeLinejoin: 'round' as const,
    };

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 40 40"
            fill="none"
            aria-hidden="true"
            focusable="false"
            style={{
                filter: engaged ? `drop-shadow(0 0 6px ${primaryAccent}55)` : 'none',
                transition: 'filter 200ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
        >
            <defs>
                <linearGradient id={`grad-eng-${dark}-${engaged}`} x1="8" y1="6" x2="32" y2="34" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor={engaged ? primaryAccent : dark ? '#38BDF8' : '#0284C7'} stopOpacity={0.8} />
                    <stop offset="100%" stopColor={dark ? '#0F172A' : '#E2E8F0'} stopOpacity={0.2} />
                </linearGradient>

                <linearGradient id={`grad-edu-${dark}-${engaged}`} x1="6" y1="8" x2="34" y2="32" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor={engaged ? primaryAccent : dark ? '#34D399' : '#059669'} stopOpacity={0.8} />
                    <stop offset="100%" stopColor={dark ? '#064E3B' : '#ECFDF5'} stopOpacity={0.2} />
                </linearGradient>

                <linearGradient id={`grad-ai-${dark}-${engaged}`} x1="8" y1="8" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor={engaged ? primaryAccent : dark ? '#818CF8' : '#4F46E5'} stopOpacity={0.85} />
                    <stop offset="100%" stopColor={dark ? '#312E81' : '#EEF2FF'} stopOpacity={0.25} />
                </linearGradient>

                <linearGradient id={`grad-deb-${dark}-${engaged}`} x1="6" y1="6" x2="34" y2="34" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor={engaged ? primaryAccent : dark ? '#FB7185' : '#E11D48'} stopOpacity={0.8} />
                    <stop offset="100%" stopColor={dark ? '#881337' : '#FFF1F2'} stopOpacity={0.2} />
                </linearGradient>
            </defs>

            {kind === 'engineering' && (
                <g>
                    {/* Isometric Cube Shell */}
                    <path
                        d="M20 5 L33 12.5 V27.5 L20 35 L7 27.5 V12.5 Z"
                        fill={fillMid}
                        stroke={subLine}
                        strokeWidth={1}
                    />
                    {/* Top Diamond Facet */}
                    <path
                        d="M20 6.5 L31.5 13.5 L20 20.5 L8.5 13.5 Z"
                        fill={`url(#grad-eng-${dark}-${engaged})`}
                        fillOpacity={0.3}
                        {...strokeCommon}
                    />
                    {/* Left Facet */}
                    <path
                        d="M8.5 14.5 L20 21.5 V33.5 L8.5 26.5 Z"
                        fill={fillLight}
                        {...strokeCommon}
                    />
                    {/* Right Facet */}
                    <path
                        d="M20 21.5 L31.5 14.5 V26.5 L20 33.5 Z"
                        fill={fillMid}
                        {...strokeCommon}
                    />
                    {/* Inner Quantum Core & Circuit Nodes */}
                    <circle cx="20" cy="20" r="2.8" fill={coreGlow} />
                    <circle cx="8.5" cy="13.5" r="1.5" fill={line} />
                    <circle cx="31.5" cy="13.5" r="1.5" fill={line} />
                    <circle cx="20" cy="33.5" r="1.5" fill={line} />
                    <line x1="14" y1="10" x2="26" y2="17" stroke={line} strokeWidth={1} strokeDasharray="2 2" />
                </g>
            )}

            {kind === 'education' && (
                <g>
                    {/* Radiating Beacon Halo */}
                    <circle cx="20" cy="18" r="14" fill={fillMid} />
                    {/* Knowledge Codex Base */}
                    <path
                        d="M20 13 C15 9.5 9 10 5.5 12 V29 C9.5 27 15 26.5 20 30 C25 26.5 30.5 27 34.5 29 V12 C31 10 25 9.5 20 13 Z"
                        fill={`url(#grad-edu-${dark}-${engaged})`}
                        fillOpacity={0.25}
                        {...strokeCommon}
                    />
                    {/* Spine Ridge */}
                    <line x1="20" y1="13" x2="20" y2="30" {...strokeCommon} />
                    {/* Constellation / Knowledge Lines */}
                    <path d="M10 16 C12.5 15.2 15.5 15.5 18 16.5" stroke={line} strokeWidth={1.2} strokeLinecap="round" />
                    <path d="M10 20 C12.5 19.2 15.5 19.5 18 20.5" stroke={subLine} strokeWidth={1.2} strokeLinecap="round" />
                    <path d="M22 16.5 C24.5 15.5 27.5 15.2 30 16" stroke={line} strokeWidth={1.2} strokeLinecap="round" />
                    <path d="M22 20.5 C24.5 19.5 27.5 19.2 30 20" stroke={subLine} strokeWidth={1.2} strokeLinecap="round" />
                    {/* Apex Spark Beacon */}
                    <path
                        d="M20 6 L21.2 9 L24 10.2 L21.2 11.4 L20 14.5 L18.8 11.4 L16 10.2 L18.8 9 Z"
                        fill={coreGlow}
                    />
                </g>
            )}

            {kind === 'ai' && (
                <g>
                    {/* Outer Tech Boundary */}
                    <rect
                        x="5.5"
                        y="5.5"
                        width="29"
                        height="29"
                        rx="9"
                        fill={fillMid}
                        stroke={subLine}
                        strokeWidth={1}
                    />
                    {/* Neural Traces & Bus Pins */}
                    <path d="M20 3 V8 M20 32 V37 M3 20 H8 M32 20 H37" stroke={line} strokeWidth={1.4} strokeLinecap="round" />
                    <path d="M8 8 L12 12 M28 8 L24 12 M8 32 L12 28 M28 32 L24 28" stroke={subLine} strokeWidth={1.2} strokeLinecap="round" />
                    {/* Central Silicon Core */}
                    <rect
                        x="12"
                        y="12"
                        width="16"
                        height="16"
                        rx="5"
                        fill={`url(#grad-ai-${dark}-${engaged})`}
                        fillOpacity={0.4}
                        {...strokeCommon}
                    />
                    {/* Neural Diamond Processor */}
                    <path d="M20 15 L25 20 L20 25 L15 20 Z" fill={coreGlow} />
                    {/* Bus Terminal Pins */}
                    <circle cx="20" cy="3" r="1.6" fill={coreGlow} />
                    <circle cx="37" cy="20" r="1.6" fill={coreGlow} />
                    <circle cx="20" cy="37" r="1.6" fill={coreGlow} />
                    <circle cx="3" cy="20" r="1.6" fill={coreGlow} />
                </g>
            )}

            {kind === 'debate' && (
                <g>
                    {/* Background Field */}
                    <circle cx="20" cy="20" r="15" fill={fillMid} />
                    {/* Left Thesis Bubble */}
                    <path
                        d="M7 9 H24 C26.7 9 29 11.2 29 14 V21 C29 23.8 26.7 26 24 26 H13 L7 31 V26 C5.3 26 4 24.7 4 23 V12 C4 10.3 5.3 9 7 9 Z"
                        fill={`url(#grad-deb-${dark}-${engaged})`}
                        fillOpacity={0.25}
                        {...strokeCommon}
                    />
                    {/* Right Antithesis Shield Overlay */}
                    <path
                        d="M16 14 H33 C34.7 14 36 15.3 36 17 V28 C36 29.7 34.7 31 33 31 H27 L21 35 V31 H16 C14.3 31 13 29.7 13 28 V17 C13 15.3 14.3 14 16 14 Z"
                        fill={dark ? 'rgba(15, 23, 42, 0.85)' : 'rgba(255, 255, 255, 0.9)'}
                        stroke={engaged ? primaryAccent : line}
                        strokeWidth={1.3}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    {/* Dialectic Clash Lines */}
                    <line x1="9" y1="15" x2="21" y2="15" stroke={subLine} strokeWidth={1.2} strokeLinecap="round" />
                    <line x1="18" y1="21" x2="31" y2="21" stroke={line} strokeWidth={1.3} strokeLinecap="round" />
                    <line x1="18" y1="25" x2="27" y2="25" stroke={subLine} strokeWidth={1.2} strokeLinecap="round" />
                    {/* Collision Spark Nexus */}
                    <circle cx="20.5" cy="18" r="2.2" fill={coreGlow} />
                </g>
            )}
        </svg>
    );
}
