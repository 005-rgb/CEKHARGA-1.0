/**
 * app/api/env-check/route.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Endpoint diagnostik HANYA aktif di development.
 * Menampilkan hasil deteksi environment tanpa mengekspos secret.
 * GET /api/env-check
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { NextResponse } from "next/server";
import { envConfig } from "@/lib/env";
import { appConfig, nextAuthConfig, telegramConfig } from "@/lib/config";

export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "Endpoint ini hanya tersedia di mode development." },
      { status: 403 }
    );
  }

  return NextResponse.json({
    status: "ok",
    detectedEnvironment: {
      type: envConfig.type,
      baseUrl: envConfig.baseUrl,
      appUrl: envConfig.appUrl,
      protocol: envConfig.protocol,
      host: envConfig.host,
      port: envConfig.port,
      flags: {
        isProduction: envConfig.isProduction,
        isDevelopment: envConfig.isDevelopment,
        isReplit: envConfig.isReplit,
        isLocalhost: envConfig.isLocalhost,
        isCpanel: envConfig.isCpanel,
        isVps: envConfig.isVps,
        trustProxy: envConfig.trustProxy,
      },
    },
    appConfig: {
      name: appConfig.name,
      version: appConfig.version,
    },
    serviceStatus: {
      nextAuth: {
        urlConfigured: Boolean(nextAuthConfig.url),
        secretConfigured: Boolean(nextAuthConfig.secret),
      },
      database: {
        configured: Boolean(process.env.DATABASE_URL),
      },
      midtrans: {
        serverKeyConfigured: Boolean(process.env.MIDTRANS_SERVER_KEY),
        clientKeyConfigured: Boolean(process.env.MIDTRANS_CLIENT_KEY),
      },
      telegram: {
        tokenConfigured: Boolean(process.env.TELEGRAM_BOT_TOKEN),
        webhookUrl: telegramConfig.webhookUrl,
      },
    },
    rawEnvVars: {
      NODE_ENV: process.env.NODE_ENV,
      PORT: process.env.PORT,
      REPLIT_DOMAINS: process.env.REPLIT_DOMAINS ?? "(not set)",
      REPL_ID: process.env.REPL_ID ? "(set)" : "(not set)",
      NEXTAUTH_URL: process.env.NEXTAUTH_URL ?? "(not set — auto-detected)",
      APP_URL: process.env.APP_URL ?? "(not set)",
      DOMAIN: process.env.DOMAIN ?? "(not set)",
      SERVER_IP: process.env.SERVER_IP ?? "(not set)",
      CPANEL_DOMAIN: process.env.CPANEL_DOMAIN ?? "(not set)",
    },
  });
}
