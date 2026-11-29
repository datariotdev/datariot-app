import { supabase } from '../supabase/client';

export const TYPO_DOMAIN_MAP: Record<string, string> = {
    'gnail.com': 'gmail.com',
    'gmai.com': 'gmail.com',
    'gmial.com': 'gmail.com',
    'gamil.com': 'gmail.com',
    'gmaill.com': 'gmail.com',
    'gmaik.com': 'gmail.com',
    'gmaul.com': 'gmail.com',
    'gemail.com': 'gmail.com',
    'gmal.com': 'gmail.com',
    'yaho.com': 'yahoo.com',
    'yahooo.com': 'yahoo.com',
    'yaho.co': 'yahoo.com',
    'yahoocom': 'yahoo.com',
    'hotmial.com': 'hotmail.com',
    'hotmal.com': 'hotmail.com',
    'hotamil.com': 'hotmail.com',
    'otlook.com': 'outlook.com',
    'outlok.com': 'outlook.com',
    'outllok.com': 'outlook.com',
    'iclod.com': 'icloud.com',
    'icoud.com': 'icloud.com',
    'icould.com': 'icloud.com',
    'yandexx.ru': 'yandex.ru',
    'yadnex.ru': 'yandex.ru',
    'yandx.ru': 'yandex.ru',
    'mil.ru': 'mail.ru',
    'mial.ru': 'mail.ru',
    'maill.ru': 'mail.ru',
    'inboxx.ru': 'inbox.ru',
    'bk.r': 'bk.ru',
    'list.r': 'list.ru',
};

export const DISPOSABLE_DOMAINS = new Set([
    'mailinator.com',
    '10minutemail.com',
    'tempmail.com',
    'temp-mail.org',
    'throwawaymail.com',
    'guerrillamail.com',
    'guerrillamailblock.com',
    'yopmail.com',
    'sharklasers.com',
    'getairmail.com',
    'dispostable.com',
    'trashmail.com',
    'maildrop.cc',
    'fakemailgenerator.com',
    'emailondeck.com',
    'crazymailing.com',
    'nada.ltd',
    'inboxkitten.com',
]);

export const RESERVED_USERNAMES = new Set([
    'admin',
    'administrator',
    'datariot',
    'orvelis',
    'support',
    'official',
    'system',
    'root',
    'moderator',
    'mod',
    'help',
    'security',
    'api',
    'auth',
    'null',
    'undefined',
    'guest',
    'bot',
    'staff',
    'service',
]);

export interface EmailValidationResult {
    valid: boolean;
    error?: string;
    suggestion?: string;
    cleanedEmail?: string;
}

export function validateEmail(email: string): EmailValidationResult {
    const trimmed = (email || '').trim().toLowerCase();

    if (!trimmed) {
        return { valid: false, error: 'Введите адрес электронной почты' };
    }

    if (trimmed.length > 254) {
        return { valid: false, error: 'Email слишком длинный' };
    }

    // RFC 5322 compatible regex
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
    if (!emailRegex.test(trimmed)) {
        return { valid: false, error: 'Некорректный формат адреса электронной почты' };
    }

    const parts = trimmed.split('@');
    if (parts.length !== 2) {
        return { valid: false, error: 'Некорректный адрес электронной почты' };
    }

    const [local, domain] = parts;

    if (!local || !domain) {
        return { valid: false, error: 'Некорректный адрес электронной почты' };
    }

    const domainParts = domain.split('.');
    const tld = domainParts[domainParts.length - 1];

    if (!tld || tld.length < 2) {
        return { valid: false, error: 'Некорректный домен верхнего уровня (.com, .ru и т.д.)' };
    }

    // Check disposable email
    if (DISPOSABLE_DOMAINS.has(domain)) {
        return {
            valid: false,
            error: 'Временные почтовые адреса (disposable email) запрещены. Укажите постоянный email.',
        };
    }

    // Check known typo domains
    if (TYPO_DOMAIN_MAP[domain]) {
        const suggestedDomain = TYPO_DOMAIN_MAP[domain];
        const suggestedEmail = `${local}@${suggestedDomain}`;
        return {
            valid: false,
            error: `Похоже на опечатку в домене: вы имели в виду @${suggestedDomain}?`,
            suggestion: suggestedEmail,
        };
    }

    // Common typo extensions like .cmo, .con instead of .com
    if (domain.endsWith('.cmo') || domain.endsWith('.con') || domain.endsWith('.cpm')) {
        const fixedDomain = domain.replace(/\.(cmo|con|cpm)$/, '.com');
        return {
            valid: false,
            error: `Похоже на опечатку: вы имели в виду @${fixedDomain}?`,
            suggestion: `${local}@${fixedDomain}`,
        };
    }

    return { valid: true, cleanedEmail: trimmed };
}

export interface UsernameValidationResult {
    valid: boolean;
    error?: string;
    cleanedUsername?: string;
}

export function validateUsernameFormat(username: string): UsernameValidationResult {
    const trimmed = (username || '').trim();

    if (!trimmed) {
        return { valid: false, error: 'Введите никнейм' };
    }

    if (trimmed.length < 3) {
        return { valid: false, error: 'Никнейм должен содержать минимум 3 символа' };
    }

    if (trimmed.length > 20) {
        return { valid: false, error: 'Никнейм не может быть длиннее 20 символов' };
    }

    // Only alphanumeric and underscore
    if (!/^[a-zA-Z0-9_]+$/.test(trimmed)) {
        return { valid: false, error: 'Никнейм может содержать только латинские буквы, цифры и _' };
    }

    if (trimmed.startsWith('_') || trimmed.endsWith('_')) {
        return { valid: false, error: 'Никнейм не должен начинаться или заканчиваться символом _' };
    }

    if (RESERVED_USERNAMES.has(trimmed.toLowerCase())) {
        return { valid: false, error: 'Этот никнейм зарезервирован системой. Пожалуйста, выберите другой.' };
    }

    return { valid: true, cleanedUsername: trimmed };
}

export async function isUsernameAvailable(username: string): Promise<{ available: boolean; error?: string }> {
    const formatCheck = validateUsernameFormat(username);
    if (!formatCheck.valid) {
        return { available: false, error: formatCheck.error };
    }

    if (!supabase) {
        return { available: true };
    }

    try {
        const { data, error } = await supabase
            .from('profiles')
            .select('id')
            .ilike('username', formatCheck.cleanedUsername!)
            .maybeSingle();

        if (error) {
            console.warn('Error checking username availability:', error);
            return { available: true };
        }

        if (data) {
            return { available: false, error: 'Этот никнейм уже занят. Пожалуйста, выберите другой.' };
        }

        return { available: true };
    } catch (e) {
        console.warn('Unexpected error checking username:', e);
        return { available: true };
    }
}

export interface PasswordValidationResult {
    valid: boolean;
    error?: string;
}

export function validatePassword(password: string): PasswordValidationResult {
    if (!password) {
        return { valid: false, error: 'Введите пароль' };
    }

    if (password.length < 8) {
        return { valid: false, error: 'Пароль должен содержать минимум 8 символов' };
    }

    // Check for at least 1 letter and 1 number or special character
    const hasLetter = /[a-zA-Zа-яА-Я]/.test(password);
    const hasNumberOrSymbol = /[0-9!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);

    if (!hasLetter || !hasNumberOrSymbol) {
        return { valid: false, error: 'Пароль должен содержать и буквы, и цифры или спецсимволы' };
    }

    const trivialPasswords = new Set(['12345678', 'password', 'qwerty123', 'admin123', '11111111', '87654321']);
    if (trivialPasswords.has(password.toLowerCase())) {
        return { valid: false, error: 'Пароль слишком простой и легко угадывается' };
    }

    return { valid: true };
}

