import { useState, useEffect } from 'react';
import { useSettings } from '../hooks/useSettings';

export default function Settings() {
    const { settings, loading, updateSettings } = useSettings();
    const [form, setForm] = useState(settings);
    const [saving, setSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);
    const [initialized, setInitialized] = useState(false);

    // Sync form with loaded settings on initial load
    useEffect(() => {
        if (!loading && !initialized) {
            setForm(settings);
            setInitialized(true);
        }
    }, [settings, loading, initialized]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setSaveError(null);
        setSaveSuccess(false);
        try {
            await updateSettings(form);
            setSaveSuccess(true);
            setTimeout(() => setSaveSuccess(false), 3000);
        } catch (err: any) {
            setSaveError(err.response?.data?.error || '保存に失敗しました');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent" />
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
            <div>
                <h1 className="text-2xl font-bold text-surface-100">システム設定</h1>
                <p className="text-surface-400 text-sm mt-1">振り分けモード・カレンダー・通知の設定</p>
            </div>

            {saveError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">{saveError}</div>
            )}
            {saveSuccess && (
                <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-sm">保存しました ✓</div>
            )}

            <form onSubmit={handleSave} className="space-y-6">
                {/* Allocation mode */}
                <div className="card space-y-4">
                    <h2 className="text-sm font-semibold text-surface-300 uppercase tracking-wider">振り分けモード</h2>
                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={() => setForm({ ...form, allocation_mode: 'waterfall' })}
                            className={`flex-1 p-4 rounded-lg border transition-all ${form.allocation_mode === 'waterfall'
                                ? 'border-primary-500 bg-primary-500/10 text-primary-300'
                                : 'border-surface-600/50 text-surface-400 hover:border-surface-500'
                                }`}
                        >
                            <p className="font-semibold text-sm">滝落とし（Waterfall）</p>
                            <p className="text-xs mt-1 opacity-70">優先順位順に空き確認、最初の空きに割当</p>
                        </button>
                        <button
                            type="button"
                            onClick={() => setForm({ ...form, allocation_mode: 'weighted' })}
                            className={`flex-1 p-4 rounded-lg border transition-all ${form.allocation_mode === 'weighted'
                                ? 'border-primary-500 bg-primary-500/10 text-primary-300'
                                : 'border-surface-600/50 text-surface-400 hover:border-surface-500'
                                }`}
                        >
                            <p className="font-semibold text-sm">重み比率（Weighted）</p>
                            <p className="text-xs mt-1 opacity-70">空き全員からweight比率でランダム選択</p>
                        </button>
                    </div>
                </div>

                {/* Calendar */}
                <div className="card space-y-4">
                    <h2 className="text-sm font-semibold text-surface-300 uppercase tracking-wider">カレンダー設定</h2>
                    <div>
                        <label className="label">管理カレンダーID</label>
                        <input
                            type="text"
                            value={form.admin_calendar_id || ''}
                            onChange={(e) => setForm({ ...form, admin_calendar_id: e.target.value })}
                            className="input-field"
                            placeholder="shared-calendar@group.calendar.google.com"
                        />
                        <p className="text-xs text-surface-500 mt-1">全予約が書き込まれる共有カレンダー</p>
                    </div>
                </div>

                {/* Buffer */}
                <div className="card space-y-4">
                    <h2 className="text-sm font-semibold text-surface-300 uppercase tracking-wider">予約バッファ</h2>
                    <div>
                        <label className="label">予約間バッファ（分）</label>
                        <input
                            type="number"
                            min="0"
                            max="120"
                            value={form.booking_buffer_minutes || '15'}
                            onChange={(e) => setForm({ ...form, booking_buffer_minutes: e.target.value })}
                            className="input-field w-32"
                        />
                        <p className="text-xs text-surface-500 mt-1">前後にこの時間分の空きを確保</p>
                    </div>
                </div>

                {/* Notification */}
                <div className="card space-y-4">
                    <h2 className="text-sm font-semibold text-surface-300 uppercase tracking-wider">通知設定</h2>
                    <div>
                        <label className="label">通知先メールアドレス</label>
                        <input
                            type="email"
                            value={form.notification_email || ''}
                            onChange={(e) => setForm({ ...form, notification_email: e.target.value })}
                            className="input-field"
                            placeholder="admin@bytech.jp"
                        />
                        <p className="text-xs text-surface-500 mt-1">新規予約時に通知メールを送信</p>
                    </div>
                </div>

                <button type="submit" disabled={saving} className="btn-primary w-full py-3">
                    {saving ? '保存中...' : '設定を保存'}
                </button>
            </form>
        </div>
    );
}
