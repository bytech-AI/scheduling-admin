# Scheduling Admin App

## プロジェクト概要
Bytechの説明会予約を営業メンバーに自動振り分けするための管理画面アプリ。
GASと連携し、担当者の優先順位・重み付け・ON/OFF状態を管理する。

## 技術スタック
- Frontend: React + TypeScript + Tailwind CSS + Vite
- Backend: Express.js + TypeScript
- DB: SQLite (better-sqlite3)
- Auth: JWT (管理画面) + API Key (GAS連携)

## コマンド
- npm install          # 全依存インストール
- npm run dev           # 開発サーバー起動（client + server同時）
- npm run build         # プロダクションビルド
- npm run db:seed       # テストデータ投入

## DB
- SQLiteファイル: ./server/data/scheduling.db
- スキーマ: ./server/src/db/schema.sql
- staffs: 担当者マスタ（priority小=高優先、weight=比率配分用）
- settings: KV形式のシステム設定
- bookings: 予約ログ

## API認証
- 管理画面: Authorization: Bearer <JWT>
- GAS連携: x-api-key ヘッダー（.envのAPI_KEY）

## 重要な仕様
- 振り分けモードは2種類: waterfall(滝落とし) / weighted(重み比率)
- GASがFreeBusy APIで空き確認→本アプリは担当者情報の提供のみ
- Zoom Phase1は固定URL、Phase2でOAuth対応予定
