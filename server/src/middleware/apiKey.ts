import { Request, Response, NextFunction } from 'express';

const API_KEY = process.env.API_KEY || 'fallback-api-key';

export function apiKeyMiddleware(req: Request, res: Response, next: NextFunction): void {
    const apiKey = req.headers['x-api-key'];
    if (!apiKey || apiKey !== API_KEY) {
        res.status(403).json({ error: 'APIキーが無効です' });
        return;
    }
    next();
}
