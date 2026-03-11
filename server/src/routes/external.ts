import { Router, Request, Response } from 'express';
import db from '../db';
import { ZoomService } from '../services/zoom';

const router = Router();

// GET /api/external/available-staff — 指定日時に割当可能な担当者を返す
router.get('/available-staff', (req: Request, res: Response) => {
    try {
        const { datetime } = req.query;
        if (!datetime) {
            res.status(400).json({ error: 'datetimeパラメータが必要です' });
            return;
        }

        // 有効な担当者を優先順位順に取得
        const staffs = db.prepare(`
      SELECT id, name, email, priority, weight, google_calendar_id, zoom_type, zoom_fixed_url
      FROM staffs
      WHERE is_active = 1
      ORDER BY priority ASC
    `).all();

        // 振り分けモード取得
        const modeSetting = db.prepare("SELECT value FROM settings WHERE key = 'allocation_mode'").get() as { value: string } | undefined;
        const allocationMode = modeSetting?.value || 'waterfall';

        res.json({
            allocation_mode: allocationMode,
            requested_datetime: datetime,
            staffs,
        });
    } catch (error) {
        console.error('Get available staff error:', error);
        res.status(500).json({ error: 'サーバーエラー' });
    }
});

// POST /api/external/bookings — 予約記録を作成
router.post('/bookings', async (req: Request, res: Response) => {
    try {
        const { staff_id, guest_name, guest_email, scheduled_at, allocation_reason } = req.body;

        if (!staff_id || !guest_name || !guest_email || !scheduled_at) {
            res.status(400).json({ error: '必須フィールドが不足しています (staff_id, guest_name, guest_email, scheduled_at)' });
            return;
        }

        // Verify staff exists
        const staff = db.prepare('SELECT id, name, email, google_calendar_id, zoom_type, zoom_fixed_url FROM staffs WHERE id = ?').get(staff_id) as any;
        if (!staff) {
            res.status(404).json({ error: '指定された担当者が見つかりません' });
            return;
        }

        let finalZoomUrl = req.body.zoom_url || '';

        if (staff.zoom_type === 'oauth') {
            const topic = `オンライン説明会 - ${guest_name}様`;
            const generatedUrl = await ZoomService.createMeeting(staff.id, topic, scheduled_at, 60);
            if (generatedUrl) {
                finalZoomUrl = generatedUrl;
            } else {
                console.warn(`Fallback to fixed URL for staff ${staff.id} due to OAuth meeting creation failure`);
                finalZoomUrl = staff.zoom_fixed_url || 'https://zoom.us/fallback';
            }
        } else if (!finalZoomUrl) {
            finalZoomUrl = staff.zoom_fixed_url || 'https://zoom.us/fallback';
        }

        const result = db.prepare(`
      INSERT INTO bookings (staff_id, guest_name, guest_email, scheduled_at, zoom_url, allocation_reason)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(staff_id, guest_name, guest_email, scheduled_at, finalZoomUrl, allocation_reason || null);

        const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(result.lastInsertRowid) as any;
        res.status(201).json({
            ...booking,
            zoom_url: finalZoomUrl
        });
    } catch (error) {
        console.error('Create booking error:', error);
        res.status(500).json({ error: 'サーバーエラー' });
    }
});

export default router;
