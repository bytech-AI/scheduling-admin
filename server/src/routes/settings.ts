import { Router, Request, Response } from 'express';
import db from '../db';

const router = Router();

// GET /api/settings — 全設定取得
router.get('/', (req: Request, res: Response) => {
    try {
        const rows = db.prepare('SELECT * FROM settings').all() as { key: string; value: string }[];
        const settings: Record<string, string> = {};
        for (const row of rows) {
            settings[row.key] = row.value;
        }
        res.json(settings);
    } catch (error) {
        console.error('Get settings error:', error);
        res.status(500).json({ error: 'サーバーエラー' });
    }
});

// PUT /api/settings — 設定一括更新
router.put('/', (req: Request, res: Response) => {
    try {
        const settings = req.body;
        if (!settings || typeof settings !== 'object') {
            res.status(400).json({ error: '設定オブジェクトが必要です' });
            return;
        }

        const upsert = db.prepare(`
      INSERT INTO settings (key, value) VALUES (?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
    `);

        const transaction = db.transaction(() => {
            for (const [key, value] of Object.entries(settings)) {
                upsert.run(key, String(value));
            }
        });
        transaction();

        // Return updated settings
        const rows = db.prepare('SELECT * FROM settings').all() as { key: string; value: string }[];
        const result: Record<string, string> = {};
        for (const row of rows) {
            result[row.key] = row.value;
        }
        res.json(result);
    } catch (error) {
        console.error('Update settings error:', error);
        res.status(500).json({ error: 'サーバーエラー' });
    }
});

export default router;
