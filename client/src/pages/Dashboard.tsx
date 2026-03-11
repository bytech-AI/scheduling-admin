import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import api from '../lib/api';

interface StaffStat {
    id: number;
    name: string;
    booking_count: number;
}

interface RecentBooking {
    id: number;
    guest_name: string;
    guest_email: string;
    scheduled_at: string;
    staff_name: string;
    created_at: string;
}

const COLORS = ['#6366f1', '#818cf8', '#a5b4fc', '#c7d2fe', '#e0e7ff'];

export default function Dashboard() {
    const [stats, setStats] = useState<{ staffStats: StaffStat[]; totalBookings: number; recentBookings: RecentBooking[] } | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                const res = await api.get('/bookings/stats');
                setStats(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent" />
            </div>
        );
    }

    const formatDate = (iso: string) => {
        const d = new Date(iso);
        return d.toLocaleDateString('ja-JP', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <div>
                <h1 className="text-2xl font-bold text-surface-100">ダッシュボード</h1>
                <p className="text-surface-400 text-sm mt-1">予約振り分けの概要</p>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="card">
                    <p className="text-sm text-surface-400 mb-1">総予約数</p>
                    <p className="text-3xl font-bold text-primary-400">{stats?.totalBookings || 0}</p>
                </div>
                <div className="card">
                    <p className="text-sm text-surface-400 mb-1">担当者数</p>
                    <p className="text-3xl font-bold text-primary-400">{stats?.staffStats?.length || 0}</p>
                </div>
                <div className="card">
                    <p className="text-sm text-surface-400 mb-1">直近の予約</p>
                    <p className="text-3xl font-bold text-primary-400">{stats?.recentBookings?.length || 0}</p>
                    <p className="text-xs text-surface-500 mt-1">最新5件</p>
                </div>
            </div>

            {/* Chart */}
            <div className="card">
                <h2 className="text-lg font-semibold text-surface-200 mb-4">担当者別予約数</h2>
                {stats?.staffStats && stats.staffStats.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={stats.staffStats} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                            <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                            <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#1e293b',
                                    border: '1px solid #334155',
                                    borderRadius: '8px',
                                    color: '#e2e8f0',
                                }}
                            />
                            <Bar dataKey="booking_count" name="予約数" radius={[6, 6, 0, 0]}>
                                {stats.staffStats.map((_, index) => (
                                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <p className="text-center text-surface-400 py-8">予約データがまだありません</p>
                )}
            </div>

            {/* Recent bookings */}
            <div className="card">
                <h2 className="text-lg font-semibold text-surface-200 mb-4">直近の予約</h2>
                {stats?.recentBookings && stats.recentBookings.length > 0 ? (
                    <div className="space-y-3">
                        {stats.recentBookings.map((booking) => (
                            <div key={booking.id} className="flex items-center justify-between p-3 rounded-lg bg-surface-900/50">
                                <div>
                                    <p className="text-sm text-surface-200">{booking.guest_name}</p>
                                    <p className="text-xs text-surface-500">{booking.guest_email}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm text-primary-400">{booking.staff_name}</p>
                                    <p className="text-xs text-surface-500">{formatDate(booking.scheduled_at)}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-surface-400 py-8">予約データがまだありません</p>
                )}
            </div>
        </div>
    );
}
