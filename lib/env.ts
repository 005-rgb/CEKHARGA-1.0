/**
 * lib/env.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Auto-detect runtime environment dan generate konfigurasi yang tepat.
 * Mendukung: Replit, Localhost, Domain, IP Address, cPanel/Shared Hosting, VPS/Cloud.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type EnvironmentType =
  | "replit"
  | "localhost"
  | "domain"
  | "ip"
  | "cpanel"
  | "vps"
  | "unknown";

export interface EnvConfig {
  type: EnvironmentType;
  baseUrl: string;
  appUrl: string;
  isProduction: boolean;
  isDevelopment: boolean;
  isReplit: boolean;
  isCpanel: boolean;
  isVps: boolean;
  isLocalhost: boolean;
  trustProxy: boolean;
  port: number;
  host: string;
  protocol: "http" | "https";
}

// ─── helpers ─────────────────────────────────────────────────────────────────

function isIpAddress(value: string): boolean {
  return /^(\d{1,3}\.){3}\d{1,3}$/.test(value.split(":")[0]);
}

function isLocalhostHost(value: string): boolean {
  const h = value.split(":")[0].toLowerCase();
  return h === "localhost" || h === "127.0.0.1" || h === "0.0.0.0";
}

function stripProtocol(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

// ─── detector ────────────────────────────────────────────────────────────────

function detectEnvironment(): EnvConfig {
  const nodeEnv = process.env.NODE_ENV ?? "development";
  const isProduction = nodeEnv === "production";
  const isDevelopment = !isProduction;

  const port = parseInt(process.env.PORT ?? "5000", 10);

  // ── 1. Replit ──────────────────────────────────────────────────────────────
  const replitDomains = process.env.REPLIT_DOMAINS ?? "";
  const replId = process.env.REPL_ID ?? "";
  const replSlug = process.env.REPL_SLUG ?? "";
  const isReplit = Boolean(replId || replSlug || replitDomains);

  if (isReplit) {
    // REPLIT_DOMAINS berisi comma-separated list; pakai yang pertama
    const primaryDomain = replitDomains
      ? replitDomains.split(",")[0].trim()
      : `${replSlug}.${process.env.REPL_OWNER ?? "repl"}.repl.co`;

    const baseUrl = `https://${primaryDomain}`;

    return {
      type: "replit",
      baseUrl,
      appUrl: process.env.NEXTAUTH_URL ?? baseUrl,
      isProduction,
      isDevelopment,
      isReplit: true,
      isCpanel: false,
      isVps: false,
      isLocalhost: false,
      trustProxy: true,
      port,
      host: primaryDomain,
      protocol: "https",
    };
  }

  // ── 2. Explicit NEXTAUTH_URL / APP_URL override ───────────────────────────
  const explicitUrl =
    process.env.NEXTAUTH_URL ?? process.env.APP_URL ?? "";

  if (explicitUrl) {
    const stripped = stripProtocol(explicitUrl);
    const protocol = explicitUrl.startsWith("https") ? "https" : "http";
    const isLocal = isLocalhostHost(stripped);
    const isIp = isIpAddress(stripped);

    let type: EnvironmentType = "domain";
    if (isLocal) type = "localhost";
    else if (isIp) type = "ip";

    return {
      type,
      baseUrl: explicitUrl.replace(/\/$/, ""),
      appUrl: explicitUrl.replace(/\/$/, ""),
      isProduction,
      isDevelopment,
      isReplit: false,
      isCpanel: detectCpanel(),
      isVps: !isLocal && !isIp && !detectCpanel(),
      isLocalhost: isLocal,
      trustProxy: !isLocal,
      port,
      host: stripped.split(":")[0],
      protocol,
    };
  }

  // ── 3. cPanel / Shared Hosting ────────────────────────────────────────────
  if (detectCpanel()) {
    const cpanelDomain =
      process.env.CPANEL_DOMAIN ??
      process.env.SERVER_NAME ??
      process.env.HTTP_HOST ??
      "localhost";

    const baseUrl = `https://${cpanelDomain}`;

    return {
      type: "cpanel",
      baseUrl,
      appUrl: baseUrl,
      isProduction: true,
      isDevelopment: false,
      isReplit: false,
      isCpanel: true,
      isVps: false,
      isLocalhost: false,
      trustProxy: true,
      port: 443,
      host: cpanelDomain,
      protocol: "https",
    };
  }

  // ── 4. Localhost / Development ────────────────────────────────────────────
  if (isDevelopment) {
    const localPort = port;
    const baseUrl = `http://localhost:${localPort}`;

    return {
      type: "localhost",
      baseUrl,
      appUrl: baseUrl,
      isProduction: false,
      isDevelopment: true,
      isReplit: false,
      isCpanel: false,
      isVps: false,
      isLocalhost: true,
      trustProxy: false,
      port: localPort,
      host: "localhost",
      protocol: "http",
    };
  }

  // ── 5. IP Address ─────────────────────────────────────────────────────────
  const serverIp =
    process.env.SERVER_IP ??
    process.env.HOST_IP ??
    process.env.SERVER_NAME ??
    "";

  if (serverIp && isIpAddress(serverIp)) {
    const protocol = port === 443 ? "https" : "http";
    const portSuffix =
      (protocol === "https" && port === 443) ||
      (protocol === "http" && port === 80)
        ? ""
        : `:${port}`;
    const baseUrl = `${protocol}://${serverIp}${portSuffix}`;

    return {
      type: "ip",
      baseUrl,
      appUrl: baseUrl,
      isProduction: true,
      isDevelopment: false,
      isReplit: false,
      isCpanel: false,
      isVps: true,
      isLocalhost: false,
      trustProxy: true,
      port,
      host: serverIp,
      protocol,
    };
  }

  // ── 6. Custom Domain / VPS / Cloud ────────────────────────────────────────
  const domain =
    process.env.DOMAIN ??
    process.env.SERVER_NAME ??
    process.env.HTTP_HOST ??
    "";

  if (domain) {
    const cleanDomain = stripProtocol(domain);
    const protocol: "http" | "https" =
      process.env.FORCE_HTTP === "true" ? "http" : "https";
    const portSuffix =
      (protocol === "https" && port === 443) ||
      (protocol === "http" && port === 80)
        ? ""
        : `:${port}`;
    const baseUrl = `${protocol}://${cleanDomain}${portSuffix}`;

    return {
      type: "domain",
      baseUrl,
      appUrl: baseUrl,
      isProduction: true,
      isDevelopment: false,
      isReplit: false,
      isCpanel: false,
      isVps: true,
      isLocalhost: false,
      trustProxy: true,
      port,
      host: cleanDomain,
      protocol,
    };
  }

  // ── 7. Fallback ───────────────────────────────────────────────────────────
  const fallbackPort = port;
  const fallbackProto: "http" | "https" = isProduction ? "https" : "http";
  const fallbackHost = isProduction ? "0.0.0.0" : "localhost";
  const fallbackUrl = `${fallbackProto}://${fallbackHost}:${fallbackPort}`;

  return {
    type: "unknown",
    baseUrl: fallbackUrl,
    appUrl: fallbackUrl,
    isProduction,
    isDevelopment,
    isReplit: false,
    isCpanel: false,
    isVps: false,
    isLocalhost: !isProduction,
    trustProxy: isProduction,
    port: fallbackPort,
    host: fallbackHost,
    protocol: fallbackProto,
  };
}

function detectCpanel(): boolean {
  if (process.env.CPANEL_DOMAIN) return true;
  if (process.env.CPANEL) return true;
  // cPanel sering set SERVER_SOFTWARE yang mengandung "Apache"
  const serverSoftware = process.env.SERVER_SOFTWARE ?? "";
  if (serverSoftware.toLowerCase().includes("apache") && !process.env.REPL_ID) {
    return true;
  }
  return false;
}

// ─── singleton ────────────────────────────────────────────────────────────────
// Evaluasi sekali saat modul diload; tidak berubah selama runtime.
export const envConfig: EnvConfig = detectEnvironment();

// ─── shorthand exports ────────────────────────────────────────────────────────
export const {
  type: ENV_TYPE,
  baseUrl: BASE_URL,
  appUrl: APP_URL,
  isProduction: IS_PRODUCTION,
  isDevelopment: IS_DEVELOPMENT,
  isReplit: IS_REPLIT,
  isCpanel: IS_CPANEL,
  isVps: IS_VPS,
  isLocalhost: IS_LOCALHOST,
  trustProxy: TRUST_PROXY,
  port: APP_PORT,
  host: APP_HOST,
  protocol: APP_PROTOCOL,
} = envConfig;
