import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { supabase } from '../client';

export type Week = { days: { day: string; views: number }[]; total: number; previous: number };
export type WeekState = { status: 'loading' | 'error' } | { status: 'ready'; week: Week };

export function useCreatorWeek(userId?: string) {
    const [state, setState] = useState<WeekState>({ status: 'loading' });
    const [attempt, setAttempt] = useState(0);
    useFocusEffect(useCallback(() => {
        if (!userId) return;
        let current = true;
        setState({ status: 'loading' });
        async function load() {
            try {
                const { data, error } = await supabase.rpc('creator_daily_views');
                if (error || !Array.isArray(data) || data.length !== 14) throw Error();
                const rows = data.map(row => ({ day: row.day as string, views: Number(row.views) }));
                if (rows.some(row => !Number.isSafeInteger(row.views) || row.views < 0)) throw Error();
                const days = rows.slice(7);
                const sum = (week: typeof rows) => week.reduce((n, row) => n + row.views, 0);
                if (current) setState({ status: 'ready', week: { days, total: sum(days), previous: sum(rows.slice(0, 7)) } });
            } catch {
                if (current) setState({ status: 'error' });
            }
        }
        void load();
        return () => { current = false; };
    }, [userId, attempt]));
    return { state, retry: () => setAttempt(n => n + 1) };
}
