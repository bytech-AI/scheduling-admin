import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@bytech.jp';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'password123';

// Hash password on startup
let hashedPassword: string | null = null;
(async () => {
    hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
})();

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            res.status(400).json({ error: 'メールアドレスとパスワードが必要です' });
            return;
        }

        if (email !== ADMIN_EMAIL) {
            res.status(401).json({ error: '認証に失敗しました' });
            return;
        }

        // Compare with pre-hashed password, or direct compare as fallback
        let valid = false;
        if (hashedPassword) {
            valid = await bcrypt.compare(password, hashedPassword);
        } else {
            valid = password === ADMIN_PASSWORD;
        }

        if (!valid) {
            res.status(401).json({ error: '認証に失敗しました' });
            return;
        }

        const token = jwt.sign({ email }, JWT_SECRET, { expiresIn: '24h' });
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

        res.json({ token, expiresAt });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'サーバーエラー' });
    }
});

export default router;
