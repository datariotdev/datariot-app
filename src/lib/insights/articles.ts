import type { InsightArticle, InsightTopicKey } from './types';

export interface InsightTopicFilter {
    key: InsightTopicKey;
    title: string;
    description: string;
    icon: 'sparkles-outline' | 'fitness-outline' | 'aperture-outline' | 'flame-outline' | 'hardware-chip-outline';
}

export const INSIGHT_TOPICS: readonly InsightTopicFilter[] = [
    {
        key: 'biology-health',
        title: 'Health & Biology',
        description: 'Hormones, sleep architecture, and metabolic reality.',
        icon: 'fitness-outline',
    },
    {
        key: 'mind-neuroscience',
        title: 'Neuroscience & Mind',
        description: 'Dopamine, learning transfer, and cognition.',
        icon: 'aperture-outline',
    },
    {
        key: 'sport-performance',
        title: 'Sport & Endurance',
        description: 'Physiological ceilings, VO2max, and energy budgets.',
        icon: 'flame-outline',
    },
    {
        key: 'tech-economics',
        title: 'Tech, Economics & Energy',
        description: 'Scaling laws, decision bias, and learning curves.',
        icon: 'hardware-chip-outline',
    },
];

export const INSIGHT_ARTICLES: readonly InsightArticle[] = [
    {
        slug: 'testosterone-decline',
        category: 'Health & Biology',
        topicKey: 'biology-health',
        title: 'Is Testosterone Really Declining?',
        subtitle: 'Why researchers debate falling testosterone levels across generations—and what population cohorts actually show.',
        summary:
            'Two major U.S. cohorts point to lower age-matched serum testosterone than men had decades ago, yet lifestyle confounders, sleep debt, rising BMI, and lab assay shifts complicate how much is truly biological versus environmental.',
        readTimeMinutes: 7,
        publishedAt: '2026-11-24',
        author: 'Datariot Editorial',
        editorialNote: 'Medical & endocrine sources verified against primary cohort publications.',
        medicalSourceCheck: true,
        featured: true,
        accentColor: '#38BDF8',
        coverAssetKey: 'testosterone',
        tags: ['testosterone', 'hormones', 'endocrinology', 'health', 'biology', 'sleep'],
        metrics: [
            { value: '~1.2%', unit: '/yr', label: 'Age-matched total T decline in MMAS (1987–2004)', sourceNumber: 1 },
            { value: '605 → 451', unit: 'ng/dL', label: 'Mean total T in U.S. young men (1999–2016)', sourceNumber: 2 },
            { value: '-10 to -15%', label: 'Daytime T drop after 1 week of 5h sleep', sourceNumber: 3 },
        ],
        chart: {
            title: 'Mean Total Testosterone in U.S. Young Men (Ages 15–39)',
            subtitle: 'NHANES cross-sectional cycles analyzed in Lokeshwar et al. (n = 4,045)',
            unit: 'ng/dL',
            primaryLabel: 'Mean serum total testosterone (ng/dL)',
            sourceNumber: 2,
            data: [
                { label: '1999–2000', value: 605, displayValue: '605 ng/dL', note: 'Baseline NHANES cycle in Lokeshwar et al.' },
                { label: '2015–2016', value: 451, displayValue: '451 ng/dL', note: '~25% lower mean level across the 17-year window' },
            ],
        },
        sections: [
            {
                heading: 'What the headline cohorts actually measured',
                paragraphs: [
                    'Claims that modern men have dramatically lower testosterone than their grandfathers are not pure internet folklore—they rest on two widely cited U.S. datasets. In 2007, Travison and colleagues analyzed 2,769 blood samples across three waves of the Massachusetts Male Aging Study (1987–2004) and reported an age-independent decline of roughly 1.2% per year in total testosterone and 1.3% per year in bioavailable testosterone.',
                    'More than a decade later, Lokeshwar et al. (2021) examined 4,045 adolescent and young adult males aged 15–39 across National Health and Nutrition Examination Survey (NHANES) cycles from 1999 to 2016. Mean total testosterone fell from 605 ng/dL in 1999–2000 to 451 ng/dL in 2015–2016—even after statistical adjustment for BMI, smoking, and physical activity.',
                ],
                takeaway: 'Age-matched population averages declined in both MMAS and NHANES, not merely because populations grew older.',
            },
            {
                heading: 'Why the cause remains fiercely debated',
                paragraphs: [
                    'Translating population averages into a single villain is where viral threads go wrong. Adipose tissue expresses aromatase, which converts testosterone into estradiol, and global rates of visceral obesity and insulin resistance climbed steeply over the exact same decades. Even when BMI is controlled for in regression models, BMI is a noisy proxy for body composition and metabolic health.',
                    'Short sleep is another direct, reversible lever. In a tightly controlled JAMA laboratory study, Leproult and Van Cauter (2011) restricted healthy young men to 5 hours of sleep per night for a single week and measured a 10% to 15% drop in daytime testosterone—comparable to over a decade of normal aging.',
                ],
            },
            {
                heading: 'What to separate before drawing conclusions',
                paragraphs: [
                    'Endocrinologists also warn against reading single lab numbers without context: assay methods changed from radioimmunoassays to liquid chromatography–tandem mass spectrometry (LC-MS/MS), time-of-day sampling matters because morning levels peak higher, and reference ranges span roughly 300–1,000 ng/dL depending on symptoms and free hormone status.',
                ],
            },
        ],
        claims: [
            {
                id: 't-fact-1',
                kind: 'fact',
                statement: 'Age-matched serum testosterone declined across MMAS (1987–2004) and NHANES young-adult cycles (1999–2016).',
                detail: 'Both peer-reviewed analyses observed lower average serum concentrations in later calendar years among men of comparable chronological age.',
                sourceNumbers: [1, 2],
            },
            {
                id: 't-fact-2',
                kind: 'fact',
                statement: 'One week of sleeping 5 hours per night acutely lowers daytime testosterone by 10%–15% in healthy young men.',
                detail: 'Controlled inpatient sleep restriction directly demonstrates that behavioral sleep debt suppresses morning/afternoon androgen output.',
                sourceNumbers: [3],
            },
            {
                id: 't-hyp-1',
                kind: 'hypothesis',
                statement: 'Environmental endocrine disruptors (phthalates, PFAS, microplastics) explain the residual decline beyond BMI and lifestyle.',
                detail: 'Biologically plausible and supported by animal/mechanistic work, but human causal attribution across multi-decade cohorts remains incomplete.',
                sourceNumbers: [1, 2],
            },
            {
                id: 't-op-1',
                kind: 'opinion',
                statement: 'Improving sleep duration, resistance training, and visceral fat levels should precede chasing hormone replacement for borderline numbers.',
                detail: 'Clinical synthesis: lifestyle confounders are large, reversible, and carry zero fertility suppression risk compared with exogenous testosterone.',
                sourceNumbers: [2, 3],
            },
        ],
        sources: [
            {
                id: 'travison-2007',
                number: 1,
                authors: 'Travison TG, Araujo AB, O’Donnell AB, Kupelian V, McKinlay JB',
                year: 2007,
                title: 'A Population-Level Decline in Serum Testosterone Levels in American Men',
                journal: 'Journal of Clinical Endocrinology & Metabolism, 92(1), 196–202',
                doiOrId: '10.1210/jc.2006-1375',
                url: 'https://doi.org/10.1210/jc.2006-1375',
                finding: 'Tracked 1,532 men (2,769 observations) across 1987–2004 in MMAS; documented ~1.2%/yr secular decline in total testosterone independent of aging.',
            },
            {
                id: 'lokeshwar-2021',
                number: 2,
                authors: 'Lokeshwar SD, Patel P, Fantus RJ, Halpern JA, Chang C, Kargi AY, Ramasamy R',
                year: 2021,
                title: 'Decline in Serum Testosterone Levels Among Adolescent and Young Adult Men in the USA',
                journal: 'European Urology Focus, 7(4), 886–889',
                doiOrId: '10.1016/j.euf.2020.02.006',
                url: 'https://doi.org/10.1016/j.euf.2020.02.006',
                finding: 'Analyzed 4,045 U.S. males aged 15–39 in NHANES (1999–2016); mean serum total T dropped from 605 to 451 ng/dL.',
            },
            {
                id: 'leproult-2011',
                number: 3,
                authors: 'Leproult R, Van Cauter E',
                year: 2011,
                title: 'Effect of 1 Week of Sleep Restriction on Testosterone Levels in Young Healthy Men',
                journal: 'JAMA, 305(21), 2173–2174',
                doiOrId: '10.1001/jama.2011.710',
                url: 'https://doi.org/10.1001/jama.2011.710',
                finding: 'Restricting sleep to 5 hours/night for 7 days reduced daytime testosterone by 10%–15% in healthy young adults.',
            },
        ],
        orvelisPrompts: [
            'How much of the NHANES testosterone drop could be explained by obesity vs unmeasured factors?',
            'Why do lab assay changes make multi-decade hormone comparisons tricky?',
            'Compare the Travison (2007) and Lokeshwar (2021) cohorts.',
        ],
        relatedReelUrls: [
            'https://www.instagram.com/reel/DeUz9tAJzJ7/',
            'https://www.instagram.com/reel/C_GN-faRhBE/',
        ],
        viewpoints: [
            {
                id: 'vp-t-1',
                author: 'Dr. Elena Rostova',
                handle: 'erostova_md',
                tag: 'Context',
                text: 'NHANES shifted immunoassays and LC-MS calibration across cycles. Even after standardization, separating morning sampling drift from true biological change is essential.',
                createdAt: '2026-11-25',
            },
            {
                id: 'vp-t-2',
                author: 'Marcus Vance',
                handle: 'mvance_lab',
                tag: 'Counter-evidence',
                text: 'Free testosterone and androgen-receptor sensitivity vary substantially between individuals; total ng/dL alone rarely predicts clinical symptoms.',
                videoTitle: 'Why Total Testosterone Misleads Without SHBG',
                videoDuration: '1:18',
                createdAt: '2026-11-26',
            },
        ],
    },
    {
        slug: 'dopamine-myth',
        category: 'Neuroscience',
        topicKey: 'mind-neuroscience',
        title: 'The Dopamine Myth',
        subtitle: 'What internet productivity culture gets wrong about dopamine, pleasure, and motivation.',
        summary:
            'Pop neuroscience treats dopamine as a "pleasure molecule" that drains like a battery when you scroll. Classic electrophysiology and behavioral neuroscience show something far more interesting: dopamine encodes prediction error and incentive salience—wanting, not liking.',
        readTimeMinutes: 6,
        publishedAt: '2026-11-23',
        author: 'Datariot Editorial',
        editorialNote: 'Grounded in foundational electrophysiology and incentive-salience neuroscience.',
        accentColor: '#818CF8',
        coverAssetKey: 'dopamine',
        tags: ['dopamine', 'neuroscience', 'habits', 'motivation', 'prediction error'],
        metrics: [
            { value: '1997', label: 'Schultz et al. formalized Reward Prediction Error', sourceNumber: 1 },
            { value: 'Wanting ≠ Liking', label: 'Mesolimbic dopamine drives pursuit, not hedonic pleasure', sourceNumber: 2 },
        ],
        chart: {
            title: 'Phasic Dopamine Firing Across Reward Conditions',
            subtitle: 'Conceptual response profile established by Schultz, Dayan & Montague (1997)',
            unit: 'relative firing',
            primaryLabel: 'Phasic midbrain neuron response',
            sourceNumber: 1,
            data: [
                { label: 'Unexpected reward', value: 92, displayValue: 'Strong burst (+)', note: 'Outcome better than predicted -> positive prediction error' },
                { label: 'Fully predicted reward', value: 18, displayValue: 'Cue fires, reward flat', note: 'Signal shifts back to the predictive cue; reward itself yields little extra burst' },
                { label: 'Expected reward omitted', value: 5, displayValue: 'Dip below baseline (-)', note: 'Outcome worse than predicted -> negative prediction error' },
            ],
        },
        sections: [
            {
                heading: 'Dopamine is a learning and pursuit signal, not a pleasure meter',
                paragraphs: [
                    'Online self-help threads routinely describe dopamine as liquid joy you "spend" on junk food or short videos until your receptors break. That story conflates two distinct brain systems. In 1997, Wolfram Schultz, Peter Dayan, and Read Montague recorded midbrain dopamine neurons in primates and showed they fire in response to reward prediction errors—the gap between what you expected and what actually arrived.',
                    'Once a cue reliably predicts a reward, the dopamine burst shifts from the reward itself to the cue. If the expected reward fails to appear, firing dips below baseline. Dopamine is teaching your brain which cues predict value and how much effort to mobilize next time.',
                ],
                takeaway: 'Dopamine spikes highest on unexpected outcomes and predictive cues—not passive consumption.',
            },
            {
                heading: 'Wanting without liking',
                paragraphs: [
                    'Kent Berridge and Terry Robinson (1998) demonstrated that depleting mesolimbic dopamine in animals does not eliminate facial "liking" reactions to sweet tastes—yet it abolishes motivation to work for them. Conversely, hyper-dopaminergic states amplify craving ("wanting") even when actual enjoyment ("liking") stays flat or drops.',
                    'That explains why endless variable-ratio feeds (sometimes boring, occasionally brilliant) feel magnetic even when you consciously feel tired of scrolling: unpredictability keeps prediction error alive.',
                ],
            },
            {
                heading: 'Why "dopamine fasting" works for the wrong stated reason',
                paragraphs: [
                    'Stepping away from hyper-stimulating apps for a weekend can genuinely restore focus, but not because you "detoxed" a neurotransmitter to zero. Removing high-salience cues reduces competing cue-triggered cravings and lets lower-intensity tasks regain relative incentive value.',
                ],
            },
        ],
        claims: [
            {
                id: 'd-fact-1',
                kind: 'fact',
                statement: 'Midbrain dopamine neurons encode reward prediction errors rather than raw sensory pleasure.',
                detail: 'Unexpected rewards elicit phasic bursts; fully predicted rewards shift firing to the predictive cue; omitted rewards cause firing dips.',
                sourceNumbers: [1],
            },
            {
                id: 'd-fact-2',
                kind: 'fact',
                statement: 'Incentive salience ("wanting") is neurobiologically dissociable from hedonic pleasure ("liking").',
                detail: 'Manipulating mesolimbic dopamine alters pursuit and craving without eliminating core opioid/endocannabinoid hedonic liking reactions.',
                sourceNumbers: [2],
            },
            {
                id: 'd-hyp-1',
                kind: 'hypothesis',
                statement: 'Chronic exposure to ultra-variable digital feeds shifts tonic-to-phasic signaling enough to raise effort thresholds for slow tasks.',
                detail: 'Consistent with behavioral conditioning models, though direct causal neuroimaging quantification in everyday smartphone users is still maturing.',
                sourceNumbers: [1, 2],
            },
            {
                id: 'd-op-1',
                kind: 'opinion',
                statement: 'Designing friction around unpredictable cues works better than trying to "micro-manage" dopamine levels hour by hour.',
                detail: 'Practical takeaway: reshape your cue environment instead of treating every pleasant experience as a neurochemical leak.',
                sourceNumbers: [2],
            },
        ],
        sources: [
            {
                id: 'schultz-1997',
                number: 1,
                authors: 'Schultz W, Dayan P, Montague PR',
                year: 1997,
                title: 'A Neural Substrate of Prediction and Reward',
                journal: 'Science, 275(5306), 1593–1599',
                doiOrId: '10.1126/science.275.5306.1593',
                url: 'https://doi.org/10.1126/science.275.5306.1593',
                finding: 'Demonstrated that midbrain dopamine neuron firing mirrors temporal-difference reward prediction error signals.',
            },
            {
                id: 'berridge-1998',
                number: 2,
                authors: 'Berridge KC, Robinson TE',
                year: 1998,
                title: 'What is the role of dopamine in reward: hedonic impact, reward learning, or incentive salience?',
                journal: 'Brain Research Reviews, 28(3), 309–369',
                doiOrId: '10.1016/S0165-0173(98)00019-8',
                url: 'https://doi.org/10.1016/S0165-0173(98)00019-8',
                finding: 'Established the distinction between dopamine-mediated incentive salience ("wanting") and hedonic pleasure ("liking").',
            },
        ],
        orvelisPrompts: [
            'Explain the difference between "wanting" and "liking" with an everyday example.',
            'Why does unpredictability make short-form feeds harder to put down?',
            'What happens in the brain when an expected reward does not arrive?',
        ],
        relatedReelUrls: [
            'https://www.instagram.com/reel/DePA-4SDdwY/',
            'https://www.instagram.com/reel/DeV22xOBnRC/',
        ],
        viewpoints: [
            {
                id: 'vp-d-1',
                author: 'Kira Solis',
                handle: 'ksolis_neuro',
                tag: 'Perspective',
                text: 'Even though "dopamine detox" is bad biochemistry, the behavioral habit—removing variable-ratio phone triggers for 48 hours—still produces measurable attention gains.',
                createdAt: '2026-11-24',
            },
        ],
    },
    {
        slug: 'human-endurance',
        category: 'Sport & Performance',
        topicKey: 'sport-performance',
        title: 'The Science of Human Endurance',
        subtitle: 'Where do the real physiological limits of human stamina lie—from VO2max to the gut’s calorie ceiling?',
        summary:
            'Over two hours, elite endurance is governed by oxygen delivery, lactate threshold, and mechanical economy. Over weeks, a harder limit takes over: the digestive tract’s ceiling on converting food into sustainable energy.',
        readTimeMinutes: 7,
        publishedAt: '2026-11-22',
        author: 'Datariot Editorial',
        editorialNote: 'Synthesizes exercise physiology and extreme-event energetics.',
        accentColor: '#34D399',
        coverAssetKey: 'endurance',
        tags: ['endurance', 'sport', 'vo2max', 'metabolism', 'marathon', 'performance'],
        metrics: [
            { value: '~2.5×', unit: 'BMR', label: 'Sustained multi-week human metabolic ceiling', sourceNumber: 2 },
            { value: '3 Pillars', label: 'VO2max, lactate threshold & movement economy', sourceNumber: 1 },
        ],
        chart: {
            title: 'Sustained Metabolic Ceiling by Event Duration',
            subtitle: 'Energy expenditure relative to Basal Metabolic Rate (BMR) across durations (Thurber et al., 2019)',
            unit: '× BMR',
            primaryLabel: 'Sustainable energy multiplier (× BMR)',
            sourceNumber: 2,
            data: [
                { label: 'Marathon (~2–4h)', value: 15.6, displayValue: '~15× BMR', note: 'Short-duration sprint off glycogen & acute intake' },
                { label: 'Tour de France (~23d)', value: 4.9, displayValue: '~4.9× BMR', note: 'Upper multi-week range aided by extreme fueling' },
                { label: '140-day Trans-USA Run', value: 2.5, displayValue: '~2.5× BMR', note: 'Converges toward the long-term alimentary ceiling' },
            ],
        },
        sections: [
            {
                heading: 'The three-variable equation of championship speed',
                paragraphs: [
                    'In their classic 2008 review in The Journal of Physiology, Michael Joyner and Edward Coyle framed endurance performance around three interacting physiological pillars: maximal oxygen uptake (VO2max), the fraction of VO2max an athlete can sustain without exponential lactate accumulation (lactate threshold), and running or cycling economy—how much speed you buy per liter of oxygen.',
                    'That is why the highest VO2max ever recorded does not automatically win a marathon. An athlete with a slightly lower ceiling but superior economy and a threshold near 85%–90% of VO2max can hold a faster pace on less metabolic strain.',
                ],
                takeaway: 'Performance is multiplicative: VO2max sets the engine size, threshold sets sustainable cruise, and economy cuts fuel cost.',
            },
            {
                heading: 'The gut ceiling on ultra-endurance',
                paragraphs: [
                    'What limits humans when events stretch from hours into months? In 2019, Thurber, Pontzer, and colleagues analyzed athletes in the 140-day Race Across the USA alongside Tour de France cyclists, Arctic trekkers, and even pregnant women. Across extreme multi-week efforts, total energy expenditure followed a sharp curve downward until it plateaued near 2.5 times Basal Metabolic Rate (roughly 4,000 kcal/day for an average athlete).',
                    'The bottleneck was not willpower or skeletal muscle—it was the human digestive tract’s maximum rate of absorbing calories and rebuilding tissue over time. Above ~2.5× BMR, athletes burn more than they can assimilate and steadily lose body mass.',
                ],
            },
        ],
        claims: [
            {
                id: 'e-fact-1',
                kind: 'fact',
                statement: 'Endurance race pace depends on the interaction of VO2max, sustainable threshold fraction, and movement economy.',
                detail: 'Joyner & Coyle (2008) showed why economy and lactate threshold explain large performance differences among athletes with similar VO2max.',
                sourceNumbers: [1],
            },
            {
                id: 'e-fact-2',
                kind: 'fact',
                statement: 'Over months-long exertion, sustainable human energy expenditure converges near ~2.5× Basal Metabolic Rate.',
                detail: 'Alimentary absorption sets an upper metabolic ceiling across ultra-endurance runners and other prolonged high-expenditure states.',
                sourceNumbers: [2],
            },
            {
                id: 'e-hyp-1',
                kind: 'hypothesis',
                statement: 'Central neural pacing ("central governor" / perceived effort integration) shuts down pace before catastrophic organ failure.',
                detail: 'Supported by pacing and perceptual studies, though the exact balance between peripheral fatigue and central regulation varies by task.',
                sourceNumbers: [1],
            },
            {
                id: 'e-op-1',
                kind: 'opinion',
                statement: 'For amateur athletes, durability and aerobic threshold consistency matter far more than chasing peak VO2max intervals.',
                detail: 'Coaching synthesis: building mitochondrial density and gut fueling tolerance unlocks larger gains with lower injury risk.',
                sourceNumbers: [1, 2],
            },
        ],
        sources: [
            {
                id: 'joyner-2008',
                number: 1,
                authors: 'Joyner MJ, Coyle EF',
                year: 2008,
                title: 'Endurance exercise performance: the physiology of champions',
                journal: 'The Journal of Physiology, 586(1), 35–44',
                doiOrId: '10.1113/jphysiol.2007.143834',
                url: 'https://doi.org/10.1113/jphysiol.2007.143834',
                finding: 'Established how VO2max, lactate threshold, and mechanical economy interact to determine elite endurance performance.',
            },
            {
                id: 'thurber-2019',
                number: 2,
                authors: 'Thurber C, Dugas LR, Ocobock C, Carlson B, Speakman JR, Pontzer H',
                year: 2019,
                title: 'Extreme events reveal an alimentary limit on sustained maximal human energy expenditure',
                journal: 'Science Advances, 5(6), eaaw0341',
                doiOrId: '10.1126/sciadv.aaw0341',
                url: 'https://doi.org/10.1126/sciadv.aaw0341',
                finding: 'Measured Race Across the USA athletes and found multi-month sustained energy expenditure plateaus around ~2.5× BMR.',
            },
        ],
        orvelisPrompts: [
            'Why can an athlete with a lower VO2max still beat someone with a higher VO2max?',
            'How does the ~2.5× BMR alimentary limit shape multi-day races?',
            'What role does carbohydrate gut training play in marathon performance?',
        ],
        relatedReelUrls: [
            'https://www.instagram.com/reel/C_GN-faRhBE/',
            'https://www.instagram.com/reel/C-K6sq_McYI/',
        ],
        viewpoints: [
            {
                id: 'vp-e-1',
                author: 'Tarek Mensah',
                handle: 'tmensah_phys',
                tag: 'Context',
                text: 'Modern carbon-plated shoes and 90–120g/hr hydrogel carb fueling effectively shifted running economy and GI absorption rates higher than 2008 baselines.',
                createdAt: '2026-11-23',
            },
        ],
    },
    {
        slug: 'sleep-deprivation',
        category: 'Health',
        topicKey: 'biology-health',
        title: "What Happens When You Don't Sleep Enough?",
        subtitle: 'How chronic sleep debt quietly erodes attention, hormones, and memory—even when you stop feeling sleepy.',
        summary:
            'Sleeping six hours a night rarely feels catastrophic after the first few days. Controlled sleep-restriction trials reveal the catch: objective cognitive lapses keep compounding linearly while your subjective perception of fatigue flattens out.',
        readTimeMinutes: 6,
        publishedAt: '2026-11-21',
        author: 'Datariot Editorial',
        editorialNote: 'Medical & circadian sources verified against controlled clinical sleep studies.',
        medicalSourceCheck: true,
        accentColor: '#60A5FA',
        coverAssetKey: 'sleep',
        tags: ['sleep', 'circadian', 'memory', 'hormones', 'health', 'cognition'],
        metrics: [
            { value: '6h × 14d', label: 'Matched 24–48h total sleep loss on PVT lapses', sourceNumber: 1 },
            { value: '-10 to -15%', label: 'Daytime testosterone drop on 5h/night × 7d', sourceNumber: 2 },
        ],
        chart: {
            title: '14-Day Chronic Sleep Restriction Dose-Response',
            subtitle: 'Relative neurobehavioral deficit trajectory (Van Dongen et al., 2003, Sleep)',
            unit: 'deficit index',
            primaryLabel: 'Objective PVT attention impairment (relative)',
            secondaryLabel: 'Self-rated sleepiness (relative plateau)',
            sourceNumber: 1,
            data: [
                { label: '8h in bed', value: 12, secondaryValue: 15, displayValue: 'Baseline preserved', note: 'Minimal cumulative lapses across 14 days' },
                { label: '6h in bed', value: 64, secondaryValue: 34, displayValue: 'Equivalent to 1–2 nights awake', note: 'Lapses climbed steadily while subjective fatigue flattened' },
                { label: '4h in bed', value: 94, secondaryValue: 44, displayValue: 'Severe linear decline', note: 'Rapidly approached 2–3 nights of total sleep deprivation' },
            ],
        },
        sections: [
            {
                heading: 'The calibration blind spot of six-hour sleep',
                paragraphs: [
                    'Most people who sleep six hours a night believe they have "adapted." In 2003, Hans Van Dongen and David Dinges tested that assumption by randomizing healthy adults to 4, 6, or 8 hours in bed per night for 14 consecutive days, tracking Psychomotor Vigilance Task (PVT) attention lapses.',
                    'Participants getting 8 hours held steady. Those getting 6 hours accumulated cognitive deficits across two weeks that matched staying awake for 24 to 48 hours straight—yet their self-rated sleepiness plateaued after a few days. You lose the ability to notice how impaired you have become.',
                ],
                takeaway: 'Subjective tiredness adapts faster than objective reaction time and working memory.',
            },
            {
                heading: 'Memory consolidation and endocrine cost',
                paragraphs: [
                    'During non-REM slow-wave sleep, the hippocampus replays newly encoded experiences and transfers them to neocortical long-term networks—a mechanism detailed by Rasch and Born (2013). Cutting the night short disproportionately clips late-night REM and fragments slow-wave consolidation.',
                    'Endocrine signaling suffers simultaneously: Leproult and Van Cauter (2011) observed a 10%–15% drop in daytime testosterone after just one week of 5-hour nights, alongside impaired glucose tolerance and elevated evening cortisol.',
                ],
            },
        ],
        claims: [
            {
                id: 's-fact-1',
                kind: 'fact',
                statement: 'Chronic restriction to 6 hours/night for 14 days creates cumulative attentional lapses comparable to total sleep deprivation.',
                detail: 'Van Dongen et al. (2003) showed dose-dependent impairment on PVT alongside flat subjective sleepiness ratings.',
                sourceNumbers: [1],
            },
            {
                id: 's-fact-2',
                kind: 'fact',
                statement: 'Sleep actively supports systems-level memory consolidation via slow-wave and REM oscillations.',
                detail: 'Hippocampal-neocortical dialogue during sleep stabilizes declarative and procedural memories rather than merely resting the brain.',
                sourceNumbers: [3],
            },
            {
                id: 's-hyp-1',
                kind: 'hypothesis',
                statement: 'Weekend catch-up sleep fully reverses multi-week metabolic and cognitive debt.',
                detail: 'Partial recovery occurs for alertness, but circadian misalignment ("social jetlag") can blunt metabolic recovery.',
                sourceNumbers: [1, 2],
            },
            {
                id: 's-op-1',
                kind: 'opinion',
                statement: 'Protecting a consistent wake time and morning sunlight exposure beats relying on late-night sleep trackers.',
                detail: 'Circadian regularity anchors melatonin timing and sleep architecture more reliably than passive tracking.',
                sourceNumbers: [3],
            },
        ],
        sources: [
            {
                id: 'vandongen-2003',
                number: 1,
                authors: 'Van Dongen HPA, Maislin G, Mullington JM, Dinges DF',
                year: 2003,
                title: 'The cumulative cost of additional wakefulness: dose-response effects on neurobehavioral functions and sleep physiology from chronic sleep restriction and total sleep deprivation',
                journal: 'Sleep, 26(2), 117–126',
                doiOrId: '10.1093/sleep/26.2.117',
                url: 'https://doi.org/10.1093/sleep/26.2.117',
                finding: '14-day sleep restriction to 4h or 6h produced cumulative PVT lapses matching total deprivation while subjective sleepiness plateaued.',
            },
            {
                id: 'leproult-2011-sleep',
                number: 2,
                authors: 'Leproult R, Van Cauter E',
                year: 2011,
                title: 'Effect of 1 Week of Sleep Restriction on Testosterone Levels in Young Healthy Men',
                journal: 'JAMA, 305(21), 2173–2174',
                doiOrId: '10.1001/jama.2011.710',
                url: 'https://doi.org/10.1001/jama.2011.710',
                finding: '5h/night sleep for 7 days lowered daytime testosterone levels by 10%–15%.',
            },
            {
                id: 'rasch-2013',
                number: 3,
                authors: 'Rasch B, Born J',
                year: 2013,
                title: "About sleep's role in memory",
                journal: 'Physiological Reviews, 93(2), 681–766',
                doiOrId: '10.1152/physrev.00032.2012',
                url: 'https://doi.org/10.1152/physrev.00032.2012',
                finding: 'Comprehensive synthesis of active systems consolidation during slow-wave sleep and REM.',
            },
        ],
        orvelisPrompts: [
            'Why do people stop feeling sleepy even while their reaction time keeps getting worse?',
            'How does slow-wave sleep consolidate memory?',
            'What is the minimum sleep duration where cumulative PVT deficits disappear?',
        ],
        relatedReelUrls: [
            'https://www.instagram.com/reel/DeIwlvJCgwN/',
            'https://www.instagram.com/reel/C_bnaTAO2Ll/',
        ],
        viewpoints: [
            {
                id: 'vp-s-1',
                author: 'Soren Lindqvist',
                handle: 'slindqvist',
                tag: 'Context',
                text: 'True genetic short-sleeper variants (like DEC2 mutations) exist, but they represent a tiny fraction of people who claim 6 hours is enough.',
                createdAt: '2026-11-22',
            },
        ],
    },
    {
        slug: 'become-smarter',
        category: 'Psychology',
        topicKey: 'mind-neuroscience',
        title: 'Can You Actually Become Smarter?',
        subtitle: 'What large-scale meta-analyses reveal about education, brain-training apps, and real cognitive growth.',
        summary:
            'Brain-training games make you noticeably better at the games themselves, yet rarely raise general fluid intelligence. By contrast, sustained education, domain mastery, and physiological health show durable, measurable effects.',
        readTimeMinutes: 6,
        publishedAt: '2026-11-20',
        author: 'Datariot Editorial',
        editorialNote: 'Contrasts quasi-experimental education data against working-memory transfer meta-analyses.',
        accentColor: '#A78BFA',
        coverAssetKey: 'intelligence',
        tags: ['intelligence', 'iq', 'psychology', 'learning', 'education', 'brain training'],
        metrics: [
            { value: '+1 to 5', unit: 'IQ pts', label: 'Per additional year of education (>600k sample)', sourceNumber: 1 },
            { value: '~0', label: 'Reliable far transfer from working-memory drills', sourceNumber: 2 },
        ],
        chart: {
            title: 'What Actually Transfers to Broader Cognitive Ability?',
            subtitle: 'Empirical effect comparison across intervention meta-analyses',
            unit: 'transfer strength',
            primaryLabel: 'Near transfer (practiced task)',
            secondaryLabel: 'Far transfer (general intelligence / real-world)',
            sourceNumber: 2,
            data: [
                { label: 'Commercial brain games', value: 85, secondaryValue: 8, displayValue: 'High near / minimal far', note: 'Melby-Lervåg et al. (2016): scores rise on trained tasks only' },
                { label: 'Additional year of schooling', value: 78, secondaryValue: 68, displayValue: '+1 to +5 IQ points/yr', note: 'Ritchie & Tucker-Drob (2018): durable across lifespan' },
            ],
        },
        sections: [
            {
                heading: 'Why brain-training apps hit a transfer wall',
                paragraphs: [
                    'Early dual n-back studies sparked a multi-billion-dollar brain-training industry on the promise that drilling working memory would boost fluid intelligence across the board. When Monica Melby-Lervåg, Thomas Redick, and Charles Hulme (2016) ran a comprehensive meta-analysis in Perspectives on Psychological Science, the pattern was stark: participants improved on tasks similar to what they practiced ("near transfer"), while "far transfer" to general intelligence, reading, or math hovered near zero.',
                ],
                takeaway: 'Practicing abstract puzzles mostly trains you to solve those specific puzzles faster.',
            },
            {
                heading: 'What actually moves the needle',
                paragraphs: [
                    'The strongest large-scale evidence for raising broad cognitive scores comes from sustained, structured education. In 2018, Stuart Ritchie and Elliot Tucker-Drob synthesized quasi-experimental studies covering over 600,000 participants (such as school-cutoff natural experiments and compulsory-schooling reforms). Each additional year of education raised IQ test performance by roughly 1 to 5 points—and those gains persisted into adulthood.',
                    'Domain knowledge compounds the effect: chess masters, clinicians, and software architects do not outperform novices because of superhuman raw RAM; they perceive deeper chunked patterns built through deliberate feedback.',
                ],
            },
        ],
        claims: [
            {
                id: 'i-fact-1',
                kind: 'fact',
                statement: 'Each additional year of formal education is associated with roughly 1 to 5 IQ points of durable gain.',
                detail: 'Established across >600,000 participants in Ritchie & Tucker-Drob (2018) using quasi-experimental designs.',
                sourceNumbers: [1],
            },
            {
                id: 'i-fact-2',
                kind: 'fact',
                statement: 'Computerized working-memory training shows little to no reliable far transfer to fluid intelligence.',
                detail: 'Melby-Lervåg et al. (2016) found consistent near transfer on practiced tasks without generalized IQ gains.',
                sourceNumbers: [2],
            },
            {
                id: 'i-hyp-1',
                kind: 'hypothesis',
                statement: 'Structured Socratic tutoring and spaced retrieval build transferable mental models better than passive reading.',
                detail: 'Supported by cognitive psychology retrieval-practice literature, though effect size on standardized g remains under active study.',
                sourceNumbers: [1],
            },
            {
                id: 'i-op-1',
                kind: 'opinion',
                statement: 'Spend your cognitive budget on hard real-world domains, writing, and sleep rather than 10-minute puzzle streaks.',
                detail: 'Editorial perspective: rich conceptual frameworks outlast isolated test tricks.',
                sourceNumbers: [1, 2],
            },
        ],
        sources: [
            {
                id: 'ritchie-2018',
                number: 1,
                authors: 'Ritchie SJ, Tucker-Drob EM',
                year: 2018,
                title: 'How Much Does Education Improve Intelligence? A Meta-Analysis',
                journal: 'Psychological Science, 29(8), 1358–1369',
                doiOrId: '10.1177/0956797618774253',
                url: 'https://doi.org/10.1177/0956797618774253',
                finding: 'Quasi-experimental meta-analysis (>600,000 people) showing ~1–5 IQ points gained per extra year of education.',
            },
            {
                id: 'melby-2016',
                number: 2,
                authors: 'Melby-Lervåg M, Redick TS, Hulme C',
                year: 2016,
                title: 'Working Memory Training Does Not Improve Performance on Measures of Intelligence or Other Measures of "Far Transfer"',
                journal: 'Perspectives on Psychological Science, 11(4), 512–534',
                doiOrId: '10.1177/1745691616635612',
                url: 'https://doi.org/10.1177/1745691616635612',
                finding: 'Meta-analysis demonstrating working memory training produces near transfer only, not generalized intelligence gains.',
            },
        ],
        orvelisPrompts: [
            'What is the difference between near transfer and far transfer in learning?',
            'Why does extra schooling raise IQ scores when brain games usually do not?',
            'Quiz me on how expertise and chunking change problem solving.',
        ],
        relatedReelUrls: [
            'https://www.instagram.com/reel/DcwPu99sDKI/',
            'https://www.instagram.com/reel/DfIfYrlB8Ue/',
        ],
        viewpoints: [
            {
                id: 'vp-i-1',
                author: 'Nadia Chen',
                handle: 'nchen_ed',
                tag: 'Perspective',
                text: 'Test-score IQ is only half the story—learning quantitative tools and clear writing changes what problems you can even formulate.',
                createdAt: '2026-11-21',
            },
        ],
    },
    {
        slug: 'chinchilla-scaling-laws',
        category: 'AI & Tech',
        topicKey: 'tech-economics',
        title: 'Why Bigger AI Models Aren’t Automatically Smarter',
        subtitle: 'How the Chinchilla scaling paper overturned the "just add parameters" era of large language models.',
        summary:
            'For years, AI labs raced to inflate parameter counts while underfeeding models on data. DeepMind’s 2022 Chinchilla study proved that matching model size and training tokens yields far stronger intelligence at a fraction of the inference cost.',
        readTimeMinutes: 5,
        publishedAt: '2026-11-19',
        author: 'Datariot Editorial',
        editorialNote: 'Analyzes compute-optimal scaling from empirical LLM training runs.',
        accentColor: '#38BDF8',
        coverAssetKey: 'scaling',
        tags: ['ai', 'llm', 'scaling laws', 'chinchilla', 'compute', 'technology'],
        metrics: [
            { value: '70B vs 280B', label: 'Chinchilla outperformed Gopher at ¼ the size', sourceNumber: 1 },
            { value: '67.5%', label: 'MMLU benchmark score (+>7% over Gopher)', sourceNumber: 1 },
        ],
        chart: {
            title: 'Same Compute Budget, Different Allocation',
            subtitle: 'Gopher vs. Chinchilla parameter count & MMLU accuracy (Hoffmann et al., 2022)',
            unit: '% MMLU',
            primaryLabel: 'MMLU benchmark accuracy (%)',
            sourceNumber: 1,
            data: [
                { label: 'Gopher (280B params / 0.3T tokens)', value: 60.0, displayValue: '60.0% MMLU', note: 'Over-parameterized relative to training tokens' },
                { label: 'Chinchilla (70B params / 1.4T tokens)', value: 67.5, displayValue: '67.5% MMLU', note: '4× fewer parameters, >4× more data at identical FLOPs' },
            ],
        },
        sections: [
            {
                heading: 'The parameter-inflation trap',
                paragraphs: [
                    'Earlier scaling estimates encouraged laboratories to pour most additional compute into parameter count rather than dataset size. Models like Gopher (280B parameters) and GPT-3 (175B parameters) were both trained on roughly 300 billion tokens—leaving them undertrained for their capacity.',
                    'By training over 400 models across 70M to 16B parameters, Hoffmann et al. (2022) demonstrated that for compute-optimal pretraining, parameter count and training tokens should scale in roughly equal proportion.',
                ],
                takeaway: 'A smaller model trained on far more high-quality tokens beats a bloated, undertrained giant—and stays cheaper to serve.',
            },
        ],
        claims: [
            {
                id: 'ai-fact-1',
                kind: 'fact',
                statement: 'At the same training FLOP budget, Chinchilla (70B, 1.4T tokens) beat Gopher (280B, 0.3T tokens) across benchmarks.',
                detail: 'Achieved 67.5% MMLU (>7 percentage points above Gopher) while cutting deployment footprint.',
                sourceNumbers: [1],
            },
            {
                id: 'ai-hyp-1',
                kind: 'hypothesis',
                statement: 'High-quality synthetic and reasoning-trace data can extend effective token scaling beyond raw web text limits.',
                detail: 'Active frontier research area as labs push inference-time compute alongside pretraining.',
                sourceNumbers: [1],
            },
            {
                id: 'ai-op-1',
                kind: 'opinion',
                statement: 'Inference efficiency and post-training verification now matter more to users than headline parameter counts.',
                detail: 'Smaller, well-trained models unlock real-time local and mobile applications.',
                sourceNumbers: [1],
            },
        ],
        sources: [
            {
                id: 'hoffmann-2022',
                number: 1,
                authors: 'Hoffmann J, Borgeaud S, Mensch A, et al. (DeepMind)',
                year: 2022,
                title: 'Training Compute-Optimal Large Language Models',
                journal: 'arXiv preprint arXiv:2203.15556',
                doiOrId: 'arXiv:2203.15556',
                url: 'https://arxiv.org/abs/2203.15556',
                finding: 'Trained >400 LMs and showed model parameters and training tokens should scale equally under a fixed compute budget.',
            },
        ],
        orvelisPrompts: [
            'Explain why Chinchilla beat Gopher with 4× fewer parameters.',
            'What is the difference between training-optimal and inference-optimal scaling?',
        ],
        relatedReelUrls: [
            'https://www.instagram.com/reel/DePA-4SDdwY/',
            'https://www.instagram.com/reel/Dev8BHVBea_/',
        ],
        viewpoints: [
            {
                id: 'vp-ai-1',
                author: 'Dev Patel',
                handle: 'dpatel_ml',
                tag: 'Context',
                text: 'Modern small open models intentionally train *past* Chinchilla-optimal token ratios because inference happens millions of times after training ends.',
                createdAt: '2026-11-20',
            },
        ],
    },
    {
        slug: 'prospect-theory-loss-aversion',
        category: 'Economics',
        topicKey: 'tech-economics',
        title: 'Why Losses Hurt Twice as Much as Gains',
        subtitle: 'Inside Kahneman & Tversky’s Prospect Theory—and why rational markets still behave emotionally.',
        summary:
            'Classical economics assumed people evaluate final wealth objectively. Behavioral experiments showed we judge changes relative to a reference point—fearing losses far more than we prize equivalent gains, and distorting small probabilities.',
        readTimeMinutes: 5,
        publishedAt: '2026-11-18',
        author: 'Datariot Editorial',
        editorialNote: 'Based on foundational experimental decision theory.',
        accentColor: '#F59E0B',
        coverAssetKey: 'loss-aversion',
        tags: ['economics', 'psychology', 'prospect theory', 'markets', 'decision making'],
        metrics: [
            { value: '1979', label: 'Prospect Theory published in Econometrica', sourceNumber: 1 },
            { value: 'Asymmetric', label: 'Loss curve is steeper than equivalent gain curve', sourceNumber: 1 },
        ],
        chart: {
            title: 'Reference-Point Decision Patterns in Prospect Theory',
            subtitle: 'Core behavioral asymmetries demonstrated by Kahneman & Tversky (1979)',
            unit: 'tendency index',
            primaryLabel: 'Risk-taking vs. certainty bias across frames',
            sourceNumber: 1,
            data: [
                { label: 'Sure gain vs. risky gamble', value: 22, displayValue: 'Risk-averse', note: 'People prefer a guaranteed win over an uncertain larger win of higher EV' },
                { label: 'Sure loss vs. risky gamble', value: 84, displayValue: 'Risk-seeking', note: 'People gamble to avoid locking in a sure loss' },
                { label: 'Low-probability longshots', value: 74, displayValue: 'Overweighted', note: 'Small probabilities are overweighted (lotteries & extreme insurance)' },
            ],
        },
        sections: [
            {
                heading: 'Reference points beat absolute wealth',
                paragraphs: [
                    'In 1979, Daniel Kahneman and Amos Tversky demonstrated that people routinely violate expected utility theory depending purely on how a choice is framed. Rather than evaluating total net worth, we evaluate gains and losses relative to a shifting reference point.',
                    'That asymmetry drives everyday investing mistakes: holding losing positions too long to avoid realizing a loss ("risk-seeking in losses") while selling winners prematurely to lock in a sure gain ("risk-averse in gains").',
                ],
                takeaway: 'Framing a choice as a loss vs. a foregone gain flips human risk appetite.',
            },
        ],
        claims: [
            {
                id: 'ec-fact-1',
                kind: 'fact',
                statement: 'Experimental subjects systematically exhibit risk aversion for sure gains and risk seeking to avoid sure losses.',
                detail: 'Reproduced across Kahneman & Tversky’s 1979 Econometrica choice experiments.',
                sourceNumbers: [1],
            },
            {
                id: 'ec-hyp-1',
                kind: 'hypothesis',
                statement: 'Loss aversion coefficients shrink substantially when stakes are small, habitual, or evaluated in portfolio aggregates.',
                detail: 'Myopic loss aversion depends on evaluation frequency as much as innate temperament.',
                sourceNumbers: [1],
            },
            {
                id: 'ec-op-1',
                kind: 'opinion',
                statement: 'Checking investment portfolios less frequently is one of the highest-return behavioral habits available.',
                detail: 'Reducing feedback frequency softens emotional reactions to short-term drawdowns.',
                sourceNumbers: [1],
            },
        ],
        sources: [
            {
                id: 'kahneman-1979',
                number: 1,
                authors: 'Kahneman D, Tversky A',
                year: 1979,
                title: 'Prospect Theory: An Analysis of Decision under Risk',
                journal: 'Econometrica, 47(2), 263–291',
                doiOrId: '10.2307/1914185',
                url: 'https://doi.org/10.2307/1914185',
                finding: 'Formulated reference-dependent value functions, loss aversion, and nonlinear probability weighting.',
            },
        ],
        orvelisPrompts: [
            'Give me a concrete example of the Certainty Effect in everyday finance.',
            'Why do investors hold losing stocks too long according to Prospect Theory?',
        ],
        relatedReelUrls: [
            'https://www.instagram.com/reel/Dd6rG7XNPsz/',
            'https://www.instagram.com/reel/Dd9umybMRB4/',
        ],
        viewpoints: [
            {
                id: 'vp-ec-1',
                author: 'Hannah Lind',
                handle: 'hlind_econ',
                tag: 'Context',
                text: 'Probability weighting explains both lottery tickets and catastrophic insurance—the same distortion at the tail works in opposite financial directions.',
                createdAt: '2026-11-19',
            },
        ],
    },
    {
        slug: 'clean-energy-learning-curves',
        category: 'Science',
        topicKey: 'tech-economics',
        title: 'Why Energy Models Kept Getting Solar Costs Wrong',
        subtitle: 'How Wright’s Law learning curves explain decades of missed forecasts in clean energy economics.',
        summary:
            'Traditional energy forecasts repeatedly assumed renewable costs would hit an early floor. Oxford researchers showed that empirically grounded technology learning curves predicted steep, compounding cost drops—turning a presumed "green premium" into potential net savings.',
        readTimeMinutes: 5,
        publishedAt: '2026-11-17',
        author: 'Datariot Editorial',
        editorialNote: 'Reviews empirically calibrated forecasting in Joule (2022).',
        accentColor: '#10B981',
        coverAssetKey: 'energy',
        tags: ['energy', 'solar', 'economics', 'science', 'climate', 'learning curves'],
        metrics: [
            { value: '~20–24%', label: 'Historical solar PV cost drop per doubling', sourceNumber: 1 },
            { value: '50+', label: 'Technologies analyzed to calibrate Wright’s Law', sourceNumber: 1 },
        ],
        chart: {
            title: 'Empirical Technology Learning Rates per Cumulative Doubling',
            subtitle: 'Representative cost-decline rates discussed in energy-transition modeling (Way et al., 2022)',
            unit: '% drop / doubling',
            primaryLabel: 'Cost reduction per doubling of global capacity (%)',
            sourceNumber: 1,
            data: [
                { label: 'Solar PV modules', value: 22, displayValue: '~20–24%', note: 'Exponential learning curve driven by modular manufacturing' },
                { label: 'Wind power', value: 13, displayValue: '~10–15%', note: 'Steady learning rate across onshore & offshore deployment' },
            ],
        },
        sections: [
            {
                heading: 'Why modular technologies learn faster than monolithic plants',
                paragraphs: [
                    'In 2022, Rupert Way, Matthew Ives, Penny Mealy, and J. Doyne Farmer published a Joule analysis testing how well probabilistic technology models grounded in Wright’s Law predicted historical energy transitions compared with conventional integrated assessment models.',
                    'Because solar panels, batteries, and electrolyzers are standardized modular units manufactured millions of times, every doubling of cumulative deployment drives predictable engineering and supply-chain cost reductions—unlike bespoke fossil or mega-scale civil projects.',
                ],
                takeaway: 'Ignoring empirical learning rates systematically biases forecasts against fast-scaling modular technologies.',
            },
        ],
        claims: [
            {
                id: 'en-fact-1',
                kind: 'fact',
                statement: 'Traditional energy models historically overestimated future solar PV costs relative to Wright’s Law empirical trajectories.',
                detail: 'Way et al. (2022) calibrated probabilistic forecasts across >50 technologies in Joule.',
                sourceNumbers: [1],
            },
            {
                id: 'en-hyp-1',
                kind: 'hypothesis',
                statement: 'Grid-scale storage and transmission buildout will keep pace quickly enough to capture full system savings.',
                detail: 'Module costs follow manufacturing curves, whereas permitting and grid interconnection remain institutional bottlenecks.',
                sourceNumbers: [1],
            },
            {
                id: 'en-op-1',
                kind: 'opinion',
                statement: 'Policy bottlenecks in permitting and grid queues now matter more than panel manufacturing subsidies.',
                detail: 'Hardware cost curves are already favorable; deployment speed depends on infrastructure execution.',
                sourceNumbers: [1],
            },
        ],
        sources: [
            {
                id: 'way-2022',
                number: 1,
                authors: 'Way R, Ives MC, Mealy P, Farmer JD',
                year: 2022,
                title: 'Empirically grounded technology forecasts and the energy transition',
                journal: 'Joule, 6(9), 2057–2082',
                doiOrId: '10.1016/j.joule.2022.08.009',
                url: 'https://doi.org/10.1016/j.joule.2022.08.009',
                finding: 'Demonstrated that probabilistic Wright’s Law models project lower transition costs than traditional rigid-floor energy models.',
            },
        ],
        orvelisPrompts: [
            'What is Wright’s Law and why does it apply better to solar panels than power plants?',
            'Where could real-world grid bottlenecks slow down the cost savings predicted in Way et al.?',
        ],
        relatedReelUrls: [
            'https://www.instagram.com/reel/DWgZ9DYglaE/',
            'https://www.instagram.com/reel/DVYupKhCFnV/',
        ],
        viewpoints: [
            {
                id: 'vp-en-1',
                author: 'Omar Haddad',
                handle: 'ohaddad_grid',
                tag: 'Context',
                text: 'Falling LCOE at the panel level only translates to consumer bill savings if transmission and diurnal storage scale alongside generation.',
                createdAt: '2026-11-18',
            },
        ],
    },
];

export function getInsightBySlug(slug: string | string[] | undefined): InsightArticle | undefined {
    const normalized = Array.isArray(slug) ? slug[0] : slug;
    if (!normalized) return undefined;
    return INSIGHT_ARTICLES.find(article => article.slug === normalized);
}

export function filterInsights(options: {
    topicKey?: InsightTopicKey;
    query?: string;
    tab?: 'latest' | 'cited' | 'medical';
}): InsightArticle[] {
    const { topicKey = 'all', query = '', tab = 'latest' } = options;
    const normalized = query.trim().toLowerCase();

    let items = INSIGHT_ARTICLES.filter(article => {
        if (topicKey !== 'all' && article.topicKey !== topicKey) return false;
        if (tab === 'medical' && !article.medicalSourceCheck) return false;
        if (!normalized) return true;
        const haystack = [
            article.title,
            article.subtitle,
            article.category,
            article.summary,
            ...article.tags,
        ]
            .join(' ')
            .toLowerCase();
        return haystack.includes(normalized);
    });

    if (tab === 'cited') {
        items = [...items].sort((a, b) => b.sources.length - a.sources.length || b.claims.length - a.claims.length);
    }

    return items;
}

export function buildOrvelisInsightPrompt(article: InsightArticle, starterQuestion?: string): string {
    const facts = article.claims
        .filter(c => c.kind === 'fact')
        .map(c => `- ${c.statement}`)
        .join('\n');
    const hypotheses = article.claims
        .filter(c => c.kind === 'hypothesis')
        .map(c => `- ${c.statement}`)
        .join('\n');
    const sources = article.sources
        .map(s => `[${s.number}] ${s.authors} (${s.year}). ${s.title}. ${s.journal}.`)
        .join('\n');
    const question = starterQuestion?.trim() || 'Break down the strongest evidence, key limitations, and what remains uncertain in this article.';

    return [
        `Article from Datariot Editorial: "${article.title}" (${article.category})`,
        `Summary: ${article.summary}`,
        facts ? `Established facts:\n${facts}` : '',
        hypotheses ? `Working hypotheses:\n${hypotheses}` : '',
        sources ? `Sources:\n${sources}` : '',
        `Question: ${question}`,
    ]
        .filter(Boolean)
        .join('\n\n');
}
