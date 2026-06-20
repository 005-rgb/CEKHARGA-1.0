/** @type {import('next').NextConfig} */

/**
 * Bangun daftar allowedDevOrigins secara dinamis agar Replit proxy iframe
 * tidak diblokir. REPLIT_DOMAINS berisi comma-separated list hostname.
 * Di luar Replit (localhost/VPS/cPanel) array ini kosong — tidak diperlukan.
 */
function buildAllowedDevOrigins() {
  const origins = [];

  // Replit: REPLIT_DOMAINS = "slug.user.repl.co,slug-dev.user.repl.co,..."
  const replitDomains = process.env.REPLIT_DOMAINS ?? "";
  if (replitDomains) {
    replitDomains.split(",").forEach((d) => {
      const host = d.trim();
      if (host) origins.push(host);
    });
  }

  // Replit versi lama: REPL_SLUG + REPL_OWNER
  const replSlug = process.env.REPL_SLUG ?? "";
  const replOwner = process.env.REPL_OWNER ?? "";
  if (replSlug && replOwner) {
    origins.push(`${replSlug}.${replOwner}.repl.co`);
    origins.push(`${replSlug}-00-*.pike.replit.dev`);
  }

  return origins;
}

const nextConfig = {
  /**
   * Izinkan origin Replit di development agar preview iframe tidak diblokir.
   * Di production nilai ini diabaikan oleh Next.js.
   */
  allowedDevOrigins: buildAllowedDevOrigins(),

  /**
   * Expose variabel env yang aman ke client-side (non-secret).
   * Secret (DATABASE_URL, NEXTAUTH_SECRET, dll) TIDAK diekspos ke sini.
   */
  env: {
    NEXT_PUBLIC_APP_NAME: process.env.APP_NAME ?? "CEKHARGA",
    NEXT_PUBLIC_MIDTRANS_CLIENT_KEY: process.env.MIDTRANS_CLIENT_KEY ?? "",
  },

  /**
   * Webpack: suppress "Critical dependency: the request of a dependency
   * is an expression" dari node-telegram-bot-api dan midtrans-client.
   */
  webpack(config) {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false,
    };
    return config;
  },
};

module.exports = nextConfig;
