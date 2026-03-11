import { Router, Request, Response } from 'express';
import db from '../db';

const router = Router();

// PUT /api/staffs/reorder — 優先順位一括更新（MUST be before /:id routes）
router.put('/reorder', (req: Request, res: Response) => {
    try {
        const { order } = req.body;
        if (!Array.isArray(order)) {
            res.status(400).json({ error: 'order配列が必要です' });
            return;
        }

        const updateStmt = db.prepare('UPDATE staffs SET priority = ?, updated_at = datetime(\'now\') WHERE id = ?');
        const transaction = db.transaction(() => {
            for (const item of order) {
                updateStmt.run(item.priority, item.id);
            }
        });
        transaction();

        const staffs = db.prepare('SELECT * FROM staffs ORDER BY priority ASC').all();
        res.json(staffs);
    } catch (error) {
        console.error('Reorder staffs error:', error);
        res.status(500).json({ error: 'サーバーエラー' });
    }
});

// GET /api/staffs — 担当者一覧取得（priority順）
router.get('/', (req: Request, res: Response) => {
    try {
        const staffs = db.prepare('SELECT * FROM staffs ORDER BY priority ASC').all();
        res.json(staffs);
    } catch (error) {
        console.error('Get staffs error:', error);
        res.status(500).json({ error: 'サーバーエラー' });
    }
});

// GET /api/staffs/:id — 担当者詳細取得
router.get('/:id', (req: Request, res: Response) => {
    try {
        const staff = db.prepare('SELECT * FROM staffs WHERE id = ?').get(req.params.id);
        if (!staff) {
            res.status(404).json({ error: '担当者が見つかりません' });
            return;
        }
        res.json(staff);
    } catch (error) {
        console.error('Get staff error:', error);
        res.status(500).json({ error: 'サーバーエラー' });
    }
});

// POST /api/staffs — 担当者追加
router.post('/', (req: Request, res: Response) => {
    try {
        const { name, email, google_calendar_id, zoom_type, zoom_fixed_url, priority, weight } = req.body;

        if (!name || !email || !google_calendar_id) {
            res.status(400).json({ error: '名前、メール、カレンダーIDは必須です' });
            return;
        }

        // Get next priority if not specified
        const maxPriority = db.prepare('SELECT MAX(priority) as max FROM staffs').get() as { max: number | null };
        const nextPriority = priority ?? ((maxPriority?.max ?? 0) + 1);

        const result = db.prepare(`
      INSERT INTO staffs (name, email, google_calendar_id, zoom_type, zoom_fixed_url, priority, weight)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(name, email, google_calendar_id, zoom_type || 'fixed', zoom_fixed_url || null, nextPriority, weight ?? 100);

        const newStaff = db.prepare('SELECT * FROM staffs WHERE id = ?').get(result.lastInsertRowid);
        res.status(201).json(newStaff);
    } catch (error: any) {
        if (error?.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            res.status(409).json({ error: 'このメールアドレスは既に登録されています' });
            return;
        }
        console.error('Create staff error:', error);
        res.status(500).json({ error: 'サーバーエラー' });
    }
});

// PUT /api/staffs/:id — 担当者編集
router.put('/:id', (req: Request, res: Response) => {
    try {
        const existing = db.prepare('SELECT * FROM staffs WHERE id = ?').get(req.params.id);
        if (!existing) {
            res.status(404).json({ error: '担当者が見つかりません' });
            return;
        }

        const { name, email, google_calendar_id, zoom_type, zoom_fixed_url, zoom_oauth_token, zoom_oauth_refresh, priority, weight, is_active } = req.body;

        db.prepare(`
      UPDATE staffs SET
        name = COALESCE(?, name),
        email = COALESCE(?, email),
        google_calendar_id = COALESCE(?, google_calendar_id),
        zoom_type = COALESCE(?, zoom_type),
        zoom_fixed_url = COALESCE(?, zoom_fixed_url),
        zoom_oauth_token = COALESCE(?, zoom_oauth_token),
        zoom_oauth_refresh = COALESCE(?, zoom_oauth_refresh),
        priority = COALESCE(?, priority),
        weight = COALESCE(?, weight),
        is_active = COALESCE(?, is_active),
        updated_at = datetime('now')
      WHERE id = ?
    `).run(
            name ?? null, email ?? null, google_calendar_id ?? null,
            zoom_type ?? null, zoom_fixed_url ?? null,
            zoom_oauth_token ?? null, zoom_oauth_refresh ?? null,
            priority ?? null, weight ?? null, is_active ?? null,
            req.params.id
        );

        const updated = db.prepare('SELECT * FROM staffs WHERE id = ?').get(req.params.id);
        res.json(updated);
    } catch (error: any) {
        if (error?.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            res.status(409).json({ error: 'このメールアドレスは既に登録されています' });
            return;
        }
        console.error('Update staff error:', error);
        res.status(500).json({ error: 'サーバーエラー' });
    }
});

// DELETE /api/staffs/:id — 担当者削除
router.delete('/:id', (req: Request, res: Response) => {
    try {
        const existing = db.prepare('SELECT * FROM staffs WHERE id = ?').get(req.params.id);
        if (!existing) {
            res.status(404).json({ error: '担当者が見つかりません' });
            return;
        }

        db.prepare('DELETE FROM staffs WHERE id = ?').run(req.params.id);
        res.json({ message: '削除しました' });
    } catch (error) {
        console.error('Delete staff error:', error);
        res.status(500).json({ error: 'サーバーエラー' });
    }
});

// PATCH /api/staffs/:id/toggle — 有効/無効切替
router.patch('/:id/toggle', (req: Request, res: Response) => {
    try {
        const staff = db.prepare('SELECT * FROM staffs WHERE id = ?').get(req.params.id) as any;
        if (!staff) {
            res.status(404).json({ error: '担当者が見つかりません' });
            return;
        }

        const newStatus = staff.is_active === 1 ? 0 : 1;
        db.prepare('UPDATE staffs SET is_active = ?, updated_at = datetime(\'now\') WHERE id = ?').run(newStatus, req.params.id);

        const updated = db.prepare('SELECT * FROM staffs WHERE id = ?').get(req.params.id);
        res.json(updated);
    } catch (error) {
        console.error('Toggle staff error:', error);
        res.status(500).json({ error: 'サーバーエラー' });
    }
});

export default router;
