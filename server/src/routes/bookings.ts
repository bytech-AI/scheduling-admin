import { Router, Request, Response } from 'express';
import db from '../db';

const router = Router();

// GET /api/bookings — 予約ログ一覧（ページネーション＋フィルタ付き）
router.get('/', (req: Request, res: Response) => {
    try {
        const { page = '1', limit = '20', staff_id, date_from, date_to } = req.query;
        const pageNum = Math.max(1, parseInt(page as string, 10));
        const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10)));
        const offset = (pageNum - 1) * limitNum;

        let where = 'WHERE 1=1';
        const params: any[] = [];

        if (staff_id) {
            where += ' AND b.staff_id = ?';
            params.push(staff_id);
        }
        if (date_from) {
            where += ' AND b.scheduled_at >= ?';
            params.push(date_from);
        }
        if (date_to) {
            where += ' AND b.scheduled_at <= ?';
            params.push(date_to);
        }

        const countRow = db.prepare(`SELECT COUNT(*) as count FROM bookings b ${where}`).get(...params) as { count: number };
        const total = countRow.count;

        const bookings = db.prepare(`
      SELECT b.*, s.name as staff_name, s.email as staff_email
      FROM bookings b
      LEFT JOIN staffs s ON b.staff_id = s.id
      ${where}
      ORDER BY b.created_at DESC
      LIMIT ? OFFSET ?
    `).all(...params, limitNum, offset);

        res.json({
            bookings,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages: Math.ceil(total / limitNum),
            },
        });
    } catch (error) {
        console.error('Get bookings error:', error);
        res.status(500).json({ error: 'サーバーエラー' });
    }
});

// GET /api/bookings/stats — 予約統計
router.get('/stats', (req: Request, res: Response) => {
    try {
        const staffStats = db.prepare(`
      SELECT s.id, s.name, COUNT(b.id) as booking_count
      FROM staffs s
      LEFT JOIN bookings b ON s.id = b.staff_id
      GROUP BY s.id
      ORDER BY s.priority ASC
    `).all();

        const totalBookings = db.prepare('SELECT COUNT(*) as count FROM bookings').get() as { count: number };

        const recentBookings = db.prepare(`
      SELECT b.*, s.name as staff_name
      FROM bookings b
      LEFT JOIN staffs s ON b.staff_id = s.id
      ORDER BY b.created_at DESC
      LIMIT 5
    `).all();

        res.json({
            staffStats,
            totalBookings: totalBookings.count,
            recentBookings,
        });
    } catch (error) {
        console.error('Get booking stats error:', error);
        res.status(500).json({ error: 'サーバーエラー' });
    }
});

export default router;
