import { useState, useEffect } from 'react';
import api from '../lib/api';
import BookingTable from '../components/BookingTable';

interface Booking {
    id: number;
    staff_id: number;
    staff_name?: string;
    staff_email?: string;
    guest_name: string;
    guest_email: string;
    scheduled_at: string;
    zoom_url: string;
    allocation_reason: string | null;
    created_at: string;
}

interface Pagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export default function Bookings() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, totalPages: 0 });
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ date_from: '', date_to: '', staff_id: '' });

    const fetchBookings = async (page = 1) => {
        try {
            setLoading(true);
            const params: Record<string, string> = { page: String(page), limit: '20' };
            if (filters.date_from) params.date_from = filters.date_from;
            if (filters.date_to) params.date_to = filters.date_to;
            if (filters.staff_id) params.staff_id = filters.staff_id;

            const res = await api.get('/bookings', { params });
            setBookings(res.data.bookings);
            setPagination(res.data.pagination);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const handleFilter = (e: React.FormEvent) => {
        e.preventDefault();
        fetchBookings(1);
    };

    const exportCSV = () => {
        if (bookings.length === 0) return;
        const headers = ['ID', '予約日時', '予約者名', '予約者メール', '担当者', 'Zoom URL', '振り分け理由', '作成日'];
        const rows = bookings.map((b) => [
            b.id, b.scheduled_at, b.guest_name, b.guest_email,
            b.staff_name || '', b.zoom_url, b.allocation_reason || '', b.created_at,
        ]);
        const csv = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
        const bom = '\uFEFF';
        const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `bookings_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-surface-100">予約ログ</h1>
                    <p className="text-surface-400 text-sm mt-1">過去の予約振り分け結果</p>
                </div>
                <button onClick={exportCSV} className="btn-secondary flex items-center gap-2" disabled={bookings.length === 0}>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    CSV出力
                </button>
            </div>

            {/* Filters */}
            <form onSubmit={handleFilter} className="card flex flex-wrap items-end gap-4">
                <div>
                    <label className="label">開始日</label>
                    <input
                        type="date"
                        value={filters.date_from}
                        onChange={(e) => setFilters({ ...filters, date_from: e.target.value })}
                        className="input-field"
                    />
                </div>
                <div>
                    <label className="label">終了日</label>
                    <input
                        type="date"
                        value={filters.date_to}
                        onChange={(e) => setFilters({ ...filters, date_to: e.target.value })}
                        className="input-field"
                    />
                </div>
                <button type="submit" className="btn-primary">検索</button>
                <button
                    type="button"
                    onClick={() => { setFilters({ date_from: '', date_to: '', staff_id: '' }); fetchBookings(1); }}
                    className="btn-secondary"
                >
                    リセット
                </button>
            </form>

            {/* Table */}
            <div className="card p-0 overflow-hidden">
                <BookingTable bookings={bookings} loading={loading} />
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2">
                    <button
                        onClick={() => fetchBookings(pagination.page - 1)}
                        disabled={pagination.page <= 1}
                        className="btn-secondary text-sm px-3 py-1 disabled:opacity-30"
                    >
                        ←
                    </button>
                    <span className="text-sm text-surface-400">
                        {pagination.page} / {pagination.totalPages}
                    </span>
                    <button
                        onClick={() => fetchBookings(pagination.page + 1)}
                        disabled={pagination.page >= pagination.totalPages}
                        className="btn-secondary text-sm px-3 py-1 disabled:opacity-30"
                    >
                        →
                    </button>
                </div>
            )}
        </div>
    );
}
