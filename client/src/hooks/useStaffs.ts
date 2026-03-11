import { useState, useEffect, useCallback } from 'react';
import api from '../lib/api';

export interface Staff {
    id: number;
    name: string;
    email: string;
    google_calendar_id: string;
    zoom_type: 'fixed' | 'oauth';
    zoom_fixed_url: string | null;
    zoom_oauth_token: string | null;
    zoom_oauth_refresh: string | null;
    priority: number;
    weight: number;
    is_active: number;
    created_at: string;
    updated_at: string;
}

export function useStaffs() {
    const [staffs, setStaffs] = useState<Staff[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchStaffs = useCallback(async () => {
        try {
            setLoading(true);
            const res = await api.get('/staffs');
            setStaffs(res.data);
            setError(null);
        } catch (err: any) {
            setError(err.response?.data?.error || 'データの取得に失敗しました');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchStaffs();
    }, [fetchStaffs]);

    const createStaff = async (data: Partial<Staff>) => {
        const res = await api.post('/staffs', data);
        await fetchStaffs();
        return res.data;
    };

    const updateStaff = async (id: number, data: Partial<Staff>) => {
        const res = await api.put(`/staffs/${id}`, data);
        await fetchStaffs();
        return res.data;
    };

    const deleteStaff = async (id: number) => {
        await api.delete(`/staffs/${id}`);
        await fetchStaffs();
    };

    const toggleStaff = async (id: number) => {
        const res = await api.patch(`/staffs/${id}/toggle`);
        setStaffs((prev) => prev.map((s) => (s.id === id ? res.data : s)));
        return res.data;
    };

    const reorderStaffs = async (order: { id: number; priority: number }[]) => {
        const res = await api.put('/staffs/reorder', { order });
        setStaffs(res.data);
        return res.data;
    };

    return { staffs, loading, error, fetchStaffs, createStaff, updateStaff, deleteStaff, toggleStaff, reorderStaffs };
}

export function useStaff(id: string | undefined) {
    const [staff, setStaff] = useState<Staff | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!id) return;
        (async () => {
            try {
                setLoading(true);
                const res = await api.get(`/staffs/${id}`);
                setStaff(res.data);
                setError(null);
            } catch (err: any) {
                setError(err.response?.data?.error || 'データの取得に失敗しました');
            } finally {
                setLoading(false);
            }
        })();
    }, [id]);

    return { staff, loading, error, setStaff };
}
