// src/config/env.ts
// ─── App Environment Configuration ────────────────────────────────────────
// All values sourced from codewith-vivek.env

export const ENV = {
  // ── API ─────────────────────────────────────────────────────────────────
  BASE_URL: 'https://codewithvivek.qzz.io',
  PW_API: 'https://api.penpencil.co/',

  // ── App Identity ─────────────────────────────────────────────────────────
  APP_NAME: 'CODEWITH-VIVEK',

  // ── Telegram ──────────────────────────────────────────────────────────────
  TG_CHANNEL: 'https://t.me/codewithvivekLMS',
  TG_BOT_USERNAME: 'codewithvivekrobot',
  BOT_TOKEN: '8265473973:AAEhWV-3N8WCbrk3qN35DGB4R7GsT2enUu4',

  // ── Auth ─────────────────────────────────────────────────────────────────
  JWT_ACCESS_EXPIRES_SECONDS: 1296000,  // 15 days in seconds
  JWT_REFRESH_EXPIRES_DAYS: 30,
  REFRESH_API_KEY: 'SATTU_BHAI_OP',

  // ── Misc ──────────────────────────────────────────────────────────────────
  LOG_CHANNEL_ID: '-1003729538355',
} as const;

export default ENV;
