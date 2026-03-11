import db from '../db';

const ZOOM_API_URL = 'https://api.zoom.us/v2';
const ZOOM_OAUTH_URL = 'https://zoom.us/oauth/token';

export class ZoomService {
    /**
     * Get or refresh an access token for a given staff member
     */
    static async getValidToken(staffId: number): Promise<string | null> {
        const staff = db.prepare('SELECT zoom_oauth_token, zoom_oauth_refresh FROM staffs WHERE id = ?').get(staffId) as any;
        if (!staff || !staff.zoom_oauth_token) return null;

        try {
            // Test if token is valid
            const testResponse = await fetch(`${ZOOM_API_URL}/users/me`, {
                headers: { Authorization: `Bearer ${staff.zoom_oauth_token}` }
            });

            if (testResponse.ok) {
                return staff.zoom_oauth_token;
            }

            // If not 200, assume expired and refresh
            if (!staff.zoom_oauth_refresh) return null;
            return await this.refreshToken(staffId, staff.zoom_oauth_refresh);
        } catch (error) {
            console.error(`Failed to validate token for staff ${staffId}:`, error);
            // Try refresh on error
            if (staff.zoom_oauth_refresh) {
                return await this.refreshToken(staffId, staff.zoom_oauth_refresh);
            }
            return null;
        }
    }

    /**
     * Refresh the OAuth token
     */
    private static async refreshToken(staffId: number, refreshToken: string): Promise<string | null> {
        const clientId = process.env.ZOOM_CLIENT_ID;
        const clientSecret = process.env.ZOOM_CLIENT_SECRET;

        if (!clientId || !clientSecret) {
            console.error('Missing Zoom credentials in env');
            return null;
        }

        const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

        try {
            const response = await fetch(`${ZOOM_OAUTH_URL}?grant_type=refresh_token&refresh_token=${encodeURIComponent(refreshToken)}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Basic ${basicAuth}`,
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });

            if (!response.ok) {
                console.error('Failed to refresh Zoom token', await response.text());
                return null;
            }

            const data = await response.json() as any;

            // Save new tokens
            db.prepare('UPDATE staffs SET zoom_oauth_token = ?, zoom_oauth_refresh = ? WHERE id = ?').run(
                data.access_token, data.refresh_token, staffId
            );

            return data.access_token;
        } catch (error) {
            console.error(`Error refreshing token for staff ${staffId}:`, error);
            return null;
        }
    }

    /**
     * Create a meeting for the staff member
     */
    static async createMeeting(staffId: number, topic: string, startTime: string, durationMin: number = 60): Promise<string | null> {
        const token = await this.getValidToken(staffId);
        if (!token) return null;

        try {
            const response = await fetch(`${ZOOM_API_URL}/users/me/meetings`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    topic,
                    type: 2, // Scheduled meeting
                    start_time: startTime,
                    duration: durationMin,
                    timezone: 'Asia/Tokyo',
                    settings: {
                        join_before_host: true,
                        jbh_time: 0,
                        waiting_room: false
                    }
                })
            });

            if (!response.ok) {
                console.error(`Failed to create Zoom meeting for staff ${staffId}`, await response.text());
                return null;
            }

            const data = await response.json() as any;
            return data.join_url;
        } catch (error) {
            console.error(`Error creating Zoom meeting for staff ${staffId}:`, error);
            return null;
        }
    }
}
