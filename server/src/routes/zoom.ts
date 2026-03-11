import { Router, Request, Response } from 'express';
import db from '../db';

const router = Router();

// GET /api/zoom/auth/:staffId — Zoom OAuth認証URLにリダイレクト
router.get('/auth/:staffId', (req: Request, res: Response) => {
    try {
        const { staffId } = req.params;
        const staff = db.prepare('SELECT id FROM staffs WHERE id = ?').get(staffId);

        if (!staff) {
            res.status(404).send('Staff not found');
            return;
        }

        const clientId = process.env.ZOOM_CLIENT_ID;
        const redirectUri = process.env.ZOOM_REDIRECT_URI;

        if (!clientId || !redirectUri) {
            res.status(500).send('Zoom credentials not configured on server');
            return;
        }

        // Pass staffId in state so we know who the token belongs to
        const zoomAuthUrl = `https://zoom.us/oauth/authorize?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${staffId}`;

        res.redirect(zoomAuthUrl);
    } catch (error) {
        console.error('Zoom auth error:', error);
        res.status(500).send('Server error');
    }
});

// GET /api/zoom/callback — コールバック処理、トークンをstaffsテーブルに保存
router.get('/callback', async (req: Request, res: Response) => {
    try {
        const { code, state } = req.query;

        if (!code || !state) {
            res.status(400).send('Missing code or state');
            return;
        }

        const staffId = typeof state === 'string' ? parseInt(state, 10) : 0;

        const clientId = process.env.ZOOM_CLIENT_ID;
        const clientSecret = process.env.ZOOM_CLIENT_SECRET;
        const redirectUri = process.env.ZOOM_REDIRECT_URI;

        if (!clientId || !clientSecret || !redirectUri) {
            res.status(500).send('Zoom credentials not configured on server');
            return;
        }

        const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
        const tokenResponse = await fetch(`https://zoom.us/oauth/token?grant_type=authorization_code&code=${code}&redirect_uri=${encodeURIComponent(redirectUri)}`, {
            method: 'POST',
            headers: {
                'Authorization': `Basic ${basicAuth}`,
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });

        if (!tokenResponse.ok) {
            console.error('Failed to exchange code for token:', await tokenResponse.text());
            res.status(400).send('Failed to authenticate with Zoom');
            return;
        }

        const data = await tokenResponse.json() as any;

        // Update staff with tokens and switch zoom_type to oauth
        db.prepare('UPDATE staffs SET zoom_type = ?, zoom_oauth_token = ?, zoom_oauth_refresh = ?, updated_at = datetime(\'now\') WHERE id = ?').run(
            'oauth', data.access_token, data.refresh_token, staffId
        );

        // Redirect back to frontend staff detail page
        // Use client URL (we assume 5173 for local dev, or dynamic if needed)
        const clientUrl = process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5173';
        res.redirect(`${clientUrl}/staffs/${staffId}?zoom=success`);
    } catch (error) {
        console.error('Zoom callback error:', error);
        res.status(500).send('Internal server error');
    }
});

export default router;
