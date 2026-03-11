import { useState } from 'react';

interface StaffFormProps {
    onSubmit: (data: StaffFormData) => Promise<void>;
    onClose: () => void;
}

export interface StaffFormData {
    name: string;
    email: string;
    google_calendar_id: string;
    zoom_type: 'fixed' | 'oauth';
    zoom_fixed_url?: string;
    weight: number;
}

export default function StaffForm({ onSubmit, onClose }: StaffFormProps) {
    const [form, setForm] = useState<StaffFormData>({
        name: '',
        email: '',
        google_calendar_id: '',
        zoom_type: 'fixed',
        zoom_fixed_url: '',
        weight: 100,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await onSubmit(form);
            onClose();
        } catch (err: any) {
            setError(err.response?.data?.error || '追加に失敗しました');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
            <div className="card w-full max-w-lg mx-4 p-6 bg-surface-800 border-surface-600/50">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-bold text-surface-100">担当者を追加</h2>
                    <button onClick={onClose} className="text-surface-400 hover:text-surface-200 transition-colors">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {error && (
                    <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="label">名前 *</label>
                        <input
                            type="text"
                            required
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            className="input-field"
                            placeholder="山本 太郎"
                        />
                    </div>

                    <div>
                        <label className="label">メールアドレス *</label>
                        <input
                            type="email"
                            required
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            className="input-field"
                            placeholder="yamamoto@bytech.jp"
                        />
                    </div>

                    <div>
                        <label className="label">GoogleカレンダーID *</label>
                        <input
                            type="text"
                            required
                            value={form.google_calendar_id}
                            onChange={(e) => setForm({ ...form, google_calendar_id: e.target.value })}
                            className="input-field"
                            placeholder="yamamoto@bytech.jp"
                        />
                    </div>

                    <div>
                        <label className="label">Zoom設定</label>
                        <select
                            value={form.zoom_type}
                            onChange={(e) => setForm({ ...form, zoom_type: e.target.value as 'fixed' | 'oauth' })}
                            className="input-field"
                        >
                            <option value="fixed">固定URL</option>
                            <option value="oauth">OAuth（将来対応）</option>
                        </select>
                    </div>

                    {form.zoom_type === 'fixed' && (
                        <div>
                            <label className="label">Zoom固定URL</label>
                            <input
                                type="url"
                                value={form.zoom_fixed_url}
                                onChange={(e) => setForm({ ...form, zoom_fixed_url: e.target.value })}
                                className="input-field"
                                placeholder="https://zoom.us/j/..."
                            />
                        </div>
                    )}

                    <div>
                        <label className="label">重み（Weight）: {form.weight}</label>
                        <input
                            type="range"
                            min="0"
                            max="200"
                            value={form.weight}
                            onChange={(e) => setForm({ ...form, weight: parseInt(e.target.value) })}
                            className="w-full h-2 bg-surface-600 rounded-full appearance-none cursor-pointer
                         [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
                         [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary-500
                         [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-primary-500/30"
                        />
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={onClose} className="btn-secondary flex-1">
                            キャンセル
                        </button>
                        <button type="submit" disabled={loading} className="btn-primary flex-1">
                            {loading ? '追加中...' : '追加'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
