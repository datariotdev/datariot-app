import React from 'react';
import { OrvelisMark } from './OrvelisMark';

interface OrbitGlyphProps {
    color: string;
    size?: number;
}

/**
 * Orvelis's motion mark: precision two-arc rotating direction.
 */
export function OrbitGlyph({ color, size = 28 }: OrbitGlyphProps) {
    return <OrvelisMark size={size} color={color} />;
}
