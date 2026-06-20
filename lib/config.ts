/**
 * lib/config.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Centralized application config. Satu-satunya tempat yang perlu diimport
 * oleh bagian lain dari kode untuk mengakses konfigurasi runtime.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { envConfig, BASE_URL } from "./env";

// ─── NextAuth ─────────────────────────────────────────────────────────────────
export const nextAuthConfig = {
  url: process.env.NEXTAUTH_URL ?? BASE_URL,
  secret: process.env.NEXTAUTH_SECRET ?? "",
};

// ─── Database ─────────────────────────────────────────────────────────────────
export const dbConfig = {
  url: process.env.DATABASE_URL ?? "",
};

// ─── Midtrans ─────────────────────────────────────────────────────────────────
export const midtransConfig = {
  serverKey: process.env.MIDTRANS_SERVER_KEY ?? "",
  clientKey: process.env.MIDTRANS_CLIENT_KEY ?? "",
  isProduction: envConfig.isProduction,
  snapUrl: envConfig.isProduction
    ? "https://app.midtrans.com/snap/snap.js"
    : "https://app.sandbox.midtrans.com/snap/snap.js",
};

// ─── Telegram Bot ─────────────────────────────────────────────────────────────
export const telegramConfig = {
  botToken: process.env.TELEGRAM_BOT_TOKEN ?? "",
  webhookUrl: process.env.TELEGRAM_WEBHOOK_URL
    ? process.env.TELEGRAM_WEBHOOK_URL
    : `${BASE_URL}/api/webhook/telegram`,
  // TODO: Tambahkan TELEGRAM_CHAT_ID jika diperlukan untuk broadcast
};

// ─── App ──────────────────────────────────────────────────────────────────────
export const appConfig = {
  name: process.env.APP_NAME ?? "CEKHARGA",
  version: "1.0.0",
  baseUrl: BASE_URL,
  env: envConfig,
};

// ─── CORS ─────────────────────────────────────────────────────────────────────
// Digunakan di middleware atau API routes untuk mengatur allowed origins.
export const corsConfig = {
  allowedOrigins: process.env.CORS_ALLOWED_ORIGINS
    ? process.env.CORS_ALLOWED_ORIGINS.split(",").map((o) => o.trim())
    : [BASE_URL],
  allowedMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};
