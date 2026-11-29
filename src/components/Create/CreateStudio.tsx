/** @jsxImportSource react */
import React from 'react';
import { CreateStudioDesktop } from './CreateStudioDesktop';

interface CreateStudioProps {
    onVideo: () => void;
    onThesis: () => void;
    busy?: boolean;
    bottomInset?: number;
    signedIn?: boolean;
}

/**
 * Unified Creator Studio — same editorial look, tips and capabilities
 * across desktop web and mobile.
 */
export function CreateStudio(props: CreateStudioProps) {
    return <CreateStudioDesktop {...props} />;
}
