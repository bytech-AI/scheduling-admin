import express from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';

// Load env vars
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

import { authMiddleware } from './middleware/auth';
import { apiKeyMiddleware } from './middleware/apiKey';
import authRoutes from './routes/auth';
import staffsRoutes from './routes/staffs';
import settingsRoutes from './routes/settings';
import bookingsRoutes from './routes/bookings';
import externalRoutes from './routes/external';
import zoomRoutes from './routes/zoom';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Public routes
app.use('/api/auth', authRoutes);
app.use('/api/zoom', zoomRoutes);

// External API (API key auth)
app.use('/api/external', apiKeyMiddleware, externalRoutes);

// Protected routes (JWT auth)
app.use('/api/staffs', authMiddleware, staffsRoutes);
app.use('/api/settings', authMiddleware, settingsRoutes);
app.use('/api/bookings', authMiddleware, bookingsRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve static files in production
const clientDistPath = path.join(__dirname, '..', '..', 'client', 'dist');
app.use(express.static(clientDistPath));
app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
        res.sendFile(path.join(clientDistPath, 'index.html'));
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
