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

interface BookingTableProps {
    bookings: Booking[];
    loading: boolean;
}

export default function BookingTable({ bookings, loading }: BookingTableProps) {
    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent" />
            </div>
        );
    }

    if (bookings.length === 0) {
        return (
            <div className="text-center py-12 text-surface-400">
                <p className="text-4xl mb-3">📅</p>
                <p>予約データがありません</p>
            </div>
        );
    }

    const formatDate = (iso: string) => {
        const d = new Date(iso);
        return d.toLocaleDateString('ja-JP', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead>
                    <tr className="border-b border-surface-700/50">
                        <th className="text-left py-3 px-4 text-surface-400 font-medium">予約日時</th>
                        <th className="text-left py-3 px-4 text-surface-400 font-medium">予約者</th>
                        <th className="text-left py-3 px-4 text-surface-400 font-medium">担当者</th>
                        <th className="text-left py-3 px-4 text-surface-400 font-medium">振り分け理由</th>
                        <th className="text-left py-3 px-4 text-surface-400 font-medium">作成日</th>
                    </tr>
                </thead>
                <tbody>
                    {bookings.map((booking) => (
                        <tr key={booking.id} className="border-b border-surface-800/50 hover:bg-surface-800/30 transition-colors">
                            <td className="py-3 px-4 text-surface-200">{formatDate(booking.scheduled_at)}</td>
                            <td className="py-3 px-4">
                                <div className="text-surface-200">{booking.guest_name}</div>
                                <div className="text-xs text-surface-500">{booking.guest_email}</div>
                            </td>
                            <td className="py-3 px-4">
                                <div className="text-surface-200">{booking.staff_name || '-'}</div>
                            </td>
                            <td className="py-3 px-4">
                                {booking.allocation_reason && (
                                    <span className="text-xs bg-surface-700/50 px-2 py-1 rounded-md text-surface-300">
                                        {booking.allocation_reason}
                                    </span>
                                )}
                            </td>
                            <td className="py-3 px-4 text-surface-400 text-xs">{formatDate(booking.created_at)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
