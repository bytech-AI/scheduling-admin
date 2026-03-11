import { useState, useEffect, useCallback } from 'react';
import api from '../lib/api';

export interface Settings {
    allocation_mode: string;
    admin_calendar_id: string;
    booking_buffer_minutes: string;
    notification_email: string;
    [key: string]: string;
}

export function useSettings() {
    const [settings, setSettings] = useState<Settings>({
        allocation_mode: 'waterfall',
        admin_calendar_id: '',
        booking_buffer_minutes: '15',
        notification_email: '',
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchSettings = useCallback(async () => {
        try {
            setLoading(true);
            const res = await api.get('/settings');
            setSettings(res.data);
            setError(null);
        } catch (err: any) {
            setError(err.response?.data?.error || '設定の取得に失敗しました');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSettings();
    }, [fetchSettings]);

    const updateSettings = async (data: Partial<Settings>) => {
        const res = await api.put('/settings', data);
        setSettings(res.data);
        return res.data;
    };

    return { settings, loading, error, fetchSettings, updateSettings };
}
