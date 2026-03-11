import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useStaff } from '../hooks/useStaffs';
import api from '../lib/api';

export default function StaffDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { staff, loading, error } = useStaff(id);

    const [form, setForm] = useState({
        name: '',
        email: '',
        google_calendar_id: '',
        zoom_type: 'fixed' as 'fixed' | 'oauth',
        zoom_fixed_url: '',
        priority: 1,
        weight: 100,
        is_active: 1,
    });
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [searchParams, setSearchParams] = useSearchParams();

    useEffect(() => {
        if (searchParams.get('zoom') === 'success') {
            setSaveSuccess(true);
            const newParams = new URLSearchParams(searchParams);
            newParams.delete('zoom');
            setSearchParams(newParams, { replace: true });
            setTimeout(() => setSaveSuccess(false), 3000);
        }
    }, [searchParams, setSearchParams]);

    useEffect(() => {
        if (staff) {
            setForm({
                name: staff.name,
                email: staff.email,
                google_calendar_id: staff.google_calendar_id,
                zoom_type: staff.zoom_type,
                zoom_fixed_url: staff.zoom_fixed_url || '',
                priority: staff.priority,
                weight: staff.weight,
                is_active: staff.is_active,
            });
        }
    }, [staff]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setSaveError(null);
        setSaveSuccess(false);
        try {
            await api.put(`/staffs/${id}`, form);
            setSaveSuccess(true);
            setTimeout(() => setSaveSuccess(false), 3000);
        } catch (err: any) {
            setSaveError(err.response?.data?.error || '保存に失敗しました');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        try {
            await api.delete(`/staffs/${id}`);
            navigate('/staffs');
        } catch (err: any) {
            setSaveError(err.response?.data?.error || '削除に失敗しました');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent" />
            </div>
        );
    }

    if (error || !staff) {
        return (
            <div className="text-center py-12 text-red-400">
                <p>{error || '担当者が見つかりません'}</p>
                <button onClick={() => navigate('/staffs')} className="btn-secondary mt-4">一覧に戻る</button>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/staffs')}
                    className="text-surface-400 hover:text-surface-200 transition-colors"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-surface-100">{staff.name}</h1>
                    <p className="text-surface-400 text-sm">{staff.email}</p>
                </div>
            </div>

            {/* Status messages */}
            {saveError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">{saveError}</div>
            )}
            {saveSuccess && (
                <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-sm">保存しました ✓</div>
            )}

            {/* Form */}
            <form onSubmit={handleSave} className="space-y-6">
                {/* Basic info */}
                <div className="card space-y-4">
                    <h2 className="text-sm font-semibold text-surface-300 uppercase tracking-wider">基本情報</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="label">名前</label>
                            <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
                        </div>
                        <div>
                            <label className="label">メールアドレス</label>
                            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" />
                        </div>
                    </div>
                </div>

                {/* Calendar */}
                <div className="card space-y-4">
                    <h2 className="text-sm font-semibold text-surface-300 uppercase tracking-wider">Googleカレンダー</h2>
                    <div>
                        <label className="label">カレンダーID</label>
                        <input type="text" required value={form.google_calendar_id} onChange={(e) => setForm({ ...form, google_calendar_id: e.target.value })} className="input-field" placeholder="example@gmail.com" />
                    </div>
                </div>

                {/* Zoom */}
                <div className="card space-y-4">
                    <h2 className="text-sm font-semibold text-surface-300 uppercase tracking-wider">Zoom設定</h2>
                    <div>
                        <label className="label">方式</label>
                        <select value={form.zoom_type} onChange={(e) => setForm({ ...form, zoom_type: e.target.value as 'fixed' | 'oauth' })} className="input-field">
                            <option value="fixed">固定URL</option>
                            <option value="oauth">OAuth（将来対応）</option>
                        </select>
                    </div>
                    {form.zoom_type === 'fixed' && (
                        <div>
                            <label className="label">固定URL</label>
                            <input type="url" value={form.zoom_fixed_url} onChange={(e) => setForm({ ...form, zoom_fixed_url: e.target.value })} className="input-field" placeholder="https://zoom.us/j/..." />
                        </div>
                    )}
                    {form.zoom_type === 'oauth' && (
                        <div className="pt-2">
                            {staff.zoom_oauth_token ? (
                                <div className="flex flex-col gap-3">
                                    <div className="flex items-center gap-2 text-green-400">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                        </svg>
                                        <span className="font-semibold text-sm">連携済み</span>
                                    </div>
                                    <a href={`http://localhost:3001/api/zoom/auth/${id}`} className="btn-secondary text-sm text-center inline-block">
                                        別のアカウントで再連携する
                                    </a>
                                </div>
                            ) : (
                                <div>
                                    <p className="text-sm text-surface-400 mb-3">Zoomアカウントを連携すると、予約時に自動でミーティングリンクを発行します。</p>
                                    <a href={`http://localhost:3001/api/zoom/auth/${id}`} className="btn-primary w-full text-center flex items-center justify-center gap-2">
                                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M4.585 13.607l-.27-.012H1.886l3.236-4.737-.013-.007.037-.056L8.422 4.67l-1.076 1.15-3.076 4.34h1.996l.206.012h2.246l-.013.013.036.055 2.185 3.195-1.129-.444-1.218-1.78H4.585zM9.544 19.33l1.107-1.157 3.035-4.331H11.7l-.206-.011H9.228l.013-.013-.036-.056-2.185-3.194 1.13.444 1.217 1.78h4.293l.27.012h2.417l-3.236 4.737.013.008-.037.056-3.276 4.125zM21.918 11.8A9.852 9.852 0 0012.064 1.946c-5.441 0-9.853 4.412-9.853 9.854 0 5.441 4.412 9.853 9.853 9.853 5.442 0 9.854-4.412 9.854-9.853zm-19.167 0A9.317 9.317 0 0112.064 2.484 9.315 9.315 0 0121.379 11.8a9.317 9.317 0 01-9.315 9.316 9.317 9.317 0 01-9.313-9.316z" />
                                        </svg>
                                        Zoomアカウントを連携
                                    </a>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Status */}
                <div className="card space-y-4">
                    <h2 className="text-sm font-semibold text-surface-300 uppercase tracking-wider">ステータス</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="label">優先順位</label>
                            <input type="number" min="1" value={form.priority} onChange={(e) => setForm({ ...form, priority: parseInt(e.target.value) || 1 })} className="input-field" />
                        </div>
                        <div>
                            <label className="label">重み: {form.weight}</label>
                            <input type="range" min="0" max="200" value={form.weight} onChange={(e) => setForm({ ...form, weight: parseInt(e.target.value) })}
                                className="w-full h-2 bg-surface-600 rounded-full appearance-none cursor-pointer mt-2
                           [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
                           [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary-500" />
                        </div>
                        <div>
                            <label className="label">有効/無効</label>
                            <button
                                type="button"
                                onClick={() => setForm({ ...form, is_active: form.is_active === 1 ? 0 : 1 })}
                                className={`toggle-switch mt-2 ${form.is_active === 1 ? 'active' : 'inactive'}`}
                            >
                                <span className="toggle-dot" />
                            </button>
                            <span className="ml-2 text-sm text-surface-400">{form.is_active === 1 ? '有効' : '無効'}</span>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                    <button type="submit" disabled={saving} className="btn-primary flex-1">
                        {saving ? '保存中...' : '保存'}
                    </button>
                    <button
                        type="button"
                        onClick={() => setShowDeleteConfirm(true)}
                        className="btn-danger"
                    >
                        削除
                    </button>
                </div>
            </form>

            {/* Delete confirmation */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
                    <div className="card max-w-sm mx-4 p-6 bg-surface-800">
                        <h3 className="text-lg font-bold text-surface-100 mb-2">担当者を削除</h3>
                        <p className="text-surface-400 text-sm mb-6">
                            <strong>{staff.name}</strong> を削除しますか？この操作は元に戻せません。
                        </p>
                        <div className="flex gap-3">
                            <button onClick={() => setShowDeleteConfirm(false)} className="btn-secondary flex-1">キャンセル</button>
                            <button onClick={handleDelete} className="btn-danger flex-1">削除する</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
