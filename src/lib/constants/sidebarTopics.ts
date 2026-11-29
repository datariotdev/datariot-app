import { VIDEO_CATEGORIES } from './categories';

export interface SidebarTopicConfig {
    readonly key: typeof VIDEO_CATEGORIES[number];
    readonly label: string;
    readonly detail: string;
    readonly artwork: 'engineering' | 'education' | 'ai' | 'debate';
    readonly tag: string;
    readonly accent: string;
    readonly glow: string;
    readonly pulse: number; // 0-100 activity telemetry
}

export const SIDEBAR_TOPICS: readonly SidebarTopicConfig[] = [
    {
        key: 'Engineering',
        label: 'Engineering',
        detail: 'How things work & systems build',
        artwork: 'engineering',
        tag: 'SYS.ENG',
        accent: '#38BDF8',
        glow: 'rgba(56, 189, 248, 0.16)',
        pulse: 94,
    },
    {
        key: 'Education',
        label: 'Education',
        detail: 'Daily insights & foundational science',
        artwork: 'education',
        tag: 'DISCOVERY',
        accent: '#34D399',
        glow: 'rgba(52, 211, 153, 0.16)',
        pulse: 88,
    },
    {
        key: 'AI',
        label: 'AI & Tech',
        detail: 'What comes next & neural models',
        artwork: 'ai',
        tag: 'NEURAL',
        accent: '#818CF8',
        glow: 'rgba(129, 140, 248, 0.16)',
        pulse: 99,
    },
    {
        key: 'Debate',
        label: 'Debate & Logic',
        detail: 'Clash of ideas & critical reasoning',
        artwork: 'debate',
        tag: 'ARENA',
        accent: '#FB7185',
        glow: 'rgba(251, 113, 133, 0.16)',
        pulse: 82,
    },
] as const;

export function resolveFeedTopic(value: string | string[] | undefined): typeof VIDEO_CATEGORIES[number] | null {
    if (!value) return null;
    const raw = (Array.isArray(value) ? value[0] : value)?.trim();
    if (!raw) return null;

    // Direct match first, then case-insensitive lookup
    const direct = VIDEO_CATEGORIES.find(category => category === raw);
    if (direct) return direct;

    const lower = raw.toLowerCase();
    return VIDEO_CATEGORIES.find(category => category.toLowerCase() === lower) ?? null;
}
