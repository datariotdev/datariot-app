export type AnimalId = 'capybara' | 'cat' | 'peacock' | 'chicken';

export interface AnimalProfile {
    id: AnimalId;
    name: string;
    role: string;
    emoji: string;
    badge: string;
    greeting: string;
    tagline: string;
    voicePitch: number;
    voiceRate: number;
    primaryColor: string;
    accentColor: string;
    glowColor: string;
}

export interface NewsStory {
    id: string;
    category: string;
    headline: string;
    summary: string;
    commentary: Record<AnimalId, string>;
    source: string;
    time: string;
}

export const ANIMAL_PROFILES: Record<AnimalId, AnimalProfile> = {
    capybara: {
        id: 'capybara',
        name: 'Барон',
        role: 'Главный редактор',
        emoji: '🦫',
        badge: 'Chill Expert',
        greeting: 'Без паники. Спокойно разбираем, что на самом деле произошло.',
        tagline: 'Философия спокойствия и твёрдые факты',
        voicePitch: 0.85,
        voiceRate: 0.95,
        primaryColor: '#9A6B42',
        accentColor: '#D4A373',
        glowColor: 'rgba(212, 163, 115, 0.25)',
    },
    cat: {
        id: 'cat',
        name: 'Люми',
        role: 'Tech & AI обозреватель',
        emoji: '🐱',
        badge: 'Cyber Cat',
        greeting: 'Мяу! Держите ушки на макушке: у меня для вас порция горячих инсайдов.',
        tagline: 'Острый ум, гибкая логика и скорость мысли',
        voicePitch: 1.18,
        voiceRate: 1.05,
        primaryColor: '#38BDF8',
        accentColor: '#7DD3FC',
        glowColor: 'rgba(56, 189, 248, 0.25)',
    },
    peacock: {
        id: 'peacock',
        name: 'Аргус',
        role: 'Культура и наука',
        emoji: '🦚',
        badge: 'Visionary Host',
        greeting: 'Приветствую ценителей прекрасного! Смотрим на технологии как на искусство.',
        tagline: 'Элегантный взгляд на масштабные события',
        voicePitch: 1.02,
        voiceRate: 0.92,
        primaryColor: '#0EA5E9',
        accentColor: '#10B981',
        glowColor: 'rgba(16, 185, 129, 0.25)',
    },
    chicken: {
        id: 'chicken',
        name: 'Клик',
        role: 'Срочные новости',
        emoji: '🐔',
        badge: 'Breaking News',
        greeting: 'Куд-куда бежать?! Вы только послушайте, что они снова изобрели!',
        tagline: 'Мгновенная реакция и взрывной оптимизм',
        voicePitch: 1.28,
        voiceRate: 1.15,
        primaryColor: '#F59E0B',
        accentColor: '#EF4444',
        glowColor: 'rgba(239, 68, 68, 0.25)',
    },
};

export const NEWS_STORIES: NewsStory[] = [
    {
        id: 'ai-agents',
        category: 'ИСКУССТВЕННЫЙ ИНТЕЛЛЕКТ',
        headline: 'Новые автономные агенты научились договариваться без людей',
        summary: 'Инженеры протестировали группу ИИ-агентов, решающих сложную инфраструктурную задачу. За 40 секунд они распределили ресурсы эффективнее команды из 20 менеджеров.',
        commentary: {
            capybara: 'Люди переживают, а роботы просто умеют не спорить по пустякам. Поучимся у них балансу.',
            cat: 'Любопытно, да? Пока люди пьют кофе, боты уже оптимизировали энергосети. Держу лапу на пульсе.',
            peacock: 'Поразительная гармония цифрового оркестра. Мы наблюдаем рождение новой интеллектуальной эстетики.',
            chicken: 'Сенсация! Они уже пишут код без нас! А если они забудут нас покормить?! Кошмар!',
        },
        source: 'Datariot AI Lab',
        time: '5 мин назад',
    },
    {
        id: 'quantum-leap',
        category: 'КВАНТОВЫЕ ВЫЧИСЛЕНИЯ',
        headline: 'Квантовый чип удержал когерентность при комнатной температуре',
        summary: 'Физики преодолели главный барьер криогенных камер. Теперь квантовые процессоры могут работать в обычных дата-центрах без жидкого гелия.',
        commentary: {
            capybara: 'Больше никакого лютого холода. Тепло, уют и квантовая суперпозиция. Это одобряю.',
            cat: 'Кот Шрёдингера наконец-то согрелся! Это огромный шаг к карманным квантовым вычислениям.',
            peacock: 'Истинный триумф человеческого разума над сопротивлением материи. Великолепное открытие.',
            chicken: 'Вы представляете, сколько это мегагерц?! У меня гребешок дымится от таких скоростей!',
        },
        source: 'Science Nexus',
        time: '18 мин назад',
    },
    {
        id: 'space-solar',
        category: 'ЭНЕРГИЯ И КОСМОС',
        headline: 'Орбитальная солнечная ферма передала первый гигаватт на Землю',
        summary: 'С микроволновой антенны на геостационарной орбите чистая энергия бесперебойно поступила на наземный приёмник в пустыне.',
        commentary: {
            capybara: 'Солнце светит всегда, если подняться выше облаков. Мудрое и спокойное решение.',
            cat: 'Солнечные лучи прямо из космоса — идеальное место, чтобы погреться на крыше дата-центра.',
            peacock: 'Поток первозданной энергии через бездну космоса. Грандиозный монумент инженерного гения.',
            chicken: 'Луч из космоса! Только не по нашему курятнику! Хотя заряжать батарейки стало в разы быстрее!',
        },
        source: 'Orbital Daily',
        time: '42 мин назад',
    },
    {
        id: 'neuro-interface',
        category: 'БИОТЕХНОЛОГИИ',
        headline: 'Беспроводной нейроинтерфейс вернул управление компьютером силой мысли',
        summary: 'Пациенты с травмами позвоночника начали набирать текст со скоростью 90 слов в минуту, просто воображая движения пальцев.',
        commentary: {
            capybara: 'Мысль быстрее пальцев. Главное — думать о хорошем и не торопить события.',
            cat: 'Подумал — и кликнул. Никаких мышек, хотя мышек я по-прежнему люблю.',
            peacock: 'Стирание границ между плотью и цифровым простором. Настоящая поэзия будущего.',
            chicken: 'Они читают мысли! Срочно надеваем шапочки из фольги! Но скорость печати — просто улёт!',
        },
        source: 'NeuroFrontiers',
        time: '1 час назад',
    },
];
