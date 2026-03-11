-- テスト用担当者データ
INSERT OR IGNORE INTO staffs (name, email, google_calendar_id, zoom_type, zoom_fixed_url, priority, weight, is_active)
VALUES
  ('テスト山本', 'test-yamamoto@bytech.jp', 'test-yamamoto-calendar@gmail.com', 'fixed', 'https://zoom.us/j/test-yamamoto', 1, 100, 1),
  ('テスト本木', 'test-motoki@bytech.jp', 'test-motoki-calendar@gmail.com', 'fixed', 'https://zoom.us/j/test-motoki', 2, 50, 1);

-- デフォルト設定
INSERT OR IGNORE INTO settings (key, value) VALUES
  ('allocation_mode', 'waterfall'),
  ('admin_calendar_id', 'admin-shared-calendar@gmail.com'),
  ('booking_buffer_minutes', '15'),
  ('notification_email', 'admin@bytech.jp');
