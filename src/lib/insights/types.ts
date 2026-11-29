export type EpistemicKind = 'fact' | 'hypothesis' | 'opinion';

export type InsightCategory =
    | 'Health & Biology'
    | 'Neuroscience'
    | 'Sport & Performance'
    | 'Health'
    | 'Psychology'
    | 'AI & Tech'
    | 'Economics'
    | 'Science';

export type InsightTopicKey =
    | 'all'
    | 'biology-health'
    | 'mind-neuroscience'
    | 'sport-performance'
    | 'tech-economics';

export interface InsightSource {
    id: string;
    number: number;
    authors: string;
    year: number;
    title: string;
    journal: string;
    doiOrId: string;
    url: string;
    finding: string;
}

export interface EpistemicClaim {
    id: string;
    kind: EpistemicKind;
    statement: string;
    detail: string;
    sourceNumbers: number[];
}

export interface InsightMetric {
    value: string;
    unit?: string;
    label: string;
    sourceNumber: number;
}

export interface InsightChartDatum {
    label: string;
    value: number;
    secondaryValue?: number;
    displayValue: string;
    note?: string;
}

export interface InsightChartSpec {
    title: string;
    subtitle: string;
    unit: string;
    primaryLabel: string;
    secondaryLabel?: string;
    sourceNumber: number;
    data: InsightChartDatum[];
}

export interface InsightSection {
    heading: string;
    paragraphs: string[];
    takeaway?: string;
}

export interface InsightViewpoint {
    id: string;
    author: string;
    handle: string;
    tag: 'Counter-evidence' | 'Context' | 'Perspective';
    text: string;
    videoTitle?: string;
    videoDuration?: string;
    createdAt: string;
}

export interface InsightArticle {
    slug: string;
    category: InsightCategory;
    topicKey: Exclude<InsightTopicKey, 'all'>;
    title: string;
    subtitle: string;
    summary: string;
    readTimeMinutes: number;
    publishedAt: string;
    author: string;
    editorialNote: string;
    medicalSourceCheck?: boolean;
    featured?: boolean;
    accentColor: string;
    coverAssetKey:
        | 'testosterone'
        | 'dopamine'
        | 'endurance'
        | 'sleep'
        | 'intelligence'
        | 'scaling'
        | 'loss-aversion'
        | 'energy';
    metrics: InsightMetric[];
    chart: InsightChartSpec;
    sections: InsightSection[];
    claims: EpistemicClaim[];
    sources: InsightSource[];
    orvelisPrompts: string[];
    relatedReelUrls: string[];
    viewpoints: InsightViewpoint[];
    tags: string[];
}
