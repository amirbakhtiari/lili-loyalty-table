import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import nodemailer from 'nodemailer';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import {
  claimAdminPasswordHashIfUnset,
  deletePhoneLead,
  getAnalyticsSummary,
  getClaimedAdminPasswordHash,
  getSqliteFilePath,
  recordVisit,
  updatePhoneLeadStatus,
  upsertPhoneLead,
  type DeviceType,
  type LeadStatus,
} from './server/sqliteDb.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const RECIPIENT_EMAIL = 'amir.bakhtiari91@gmail.com';
const PORT = Number(process.env.PORT) || 3000;
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

interface RateEntry {
  count: number;
  resetAt: number;
}

const phoneRateLimitMap = new Map<string, RateEntry>();
const visitRateLimitMap = new Map<string, RateEntry>();
const adminAuthRateLimitMap = new Map<string, RateEntry>();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const PHONE_RATE_MAX_REQUESTS = 10;
const VISIT_RATE_MAX_REQUESTS = 60;
const ADMIN_AUTH_MAX_REQUESTS = 12;

function checkRateLimit(
  map: Map<string, RateEntry>,
  ip: string,
  maxRequests: number
): boolean {
  const now = Date.now();
  if (map.size > 5000) {
    map.clear();
  }

  const entry = map.get(ip);

  if (!entry || now > entry.resetAt) {
    map.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }

  if (entry.count >= maxRequests) {
    return false;
  }

  entry.count += 1;
  return true;
}

function normalizeIranianPhone(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;

  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

  const normalized = raw
    .split('')
    .map((ch) => {
      const pIdx = persianDigits.indexOf(ch);
      if (pIdx !== -1) return String(pIdx);
      const aIdx = arabicDigits.indexOf(ch);
      if (aIdx !== -1) return String(aIdx);
      return ch;
    })
    .join('')
    .replace(/\D/g, '');

  if (!/^09\d{9}$/.test(normalized)) {
    return null;
  }

  return normalized;
}

function sanitizeText(raw: unknown, maxLen: number, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
  return cleaned || fallback;
}

function normalizeDeviceType(raw: unknown): DeviceType {
  if (raw === 'mobile' || raw === 'tablet' || raw === 'desktop') {
    return raw;
  }
  return 'desktop';
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatTehranTime(): string {
  return new Intl.DateTimeFormat('fa-IR', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Tehran',
  }).format(new Date());
}

function toPersianCount(num: number): string {
  const digits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(num).replace(/\d/g, (d) => digits[Number(d)] ?? d);
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyScryptPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, storedHex] = parts;
  if (!salt || !storedHex) return false;

  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const storedBuf = Buffer.from(storedHex, 'hex');
    if (derived.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(derived, storedBuf);
  } catch {
    return false;
  }
}

function verifyEnvPasscode(candidate: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

function createAdminSessionToken(): string {
  const now = Date.now();
  const payloadB64 = base64UrlEncode(
    JSON.stringify({ role: 'admin', iat: now, exp: now + SESSION_TTL_MS })
  );
  const sigB64 = base64UrlEncode(
    crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest()
  );
  return `${payloadB64}.${sigB64}`;
}

function verifyAdminSessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return false;

  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest()
  );

  const providedBuf = Buffer.from(sigB64, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return false;

  try {
    const padded = payloadB64.replace(/-/g, '+').replace(/_/g, '/');
    const json = JSON.parse(Buffer.from(padded, 'base64').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return json.role === 'admin' && typeof json.exp === 'number' && json.exp > Date.now();
  } catch {
    return false;
  }
}

function getAdminAuthMode(): 'env' | 'claimed' | 'unclaimed' {
  if (process.env.ADMIN_PASSCODE?.trim()) {
    return 'env';
  }
  return getClaimedAdminPasswordHash() ? 'claimed' : 'unclaimed';
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ ok: false, error: 'نیاز به ورود مدیر دارید.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifyAdminSessionToken(token)) {
    res.status(401).json({ ok: false, error: 'نشست شما منقضی شده است. دوباره وارد شوید.' });
    return;
  }

  next();
}

async function sendTelegramMessage(
  htmlText: string
): Promise<{ configured: boolean; sent: boolean }> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!botToken || !chatId) {
    return { configured: false, sent: false };
  }

  if (!/^\d+:[A-Za-z0-9_-]{20,}$/.test(botToken)) {
    throw new Error('Invalid TELEGRAM_BOT_TOKEN format');
  }

  const response = await fetch(
    `https://api.telegram.org/bot${botToken}/sendMessage`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: htmlText,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(10000),
    }
  );

  if (!response.ok) {
    throw new Error(`Telegram Bot API error (${response.status})`);
  }

  const payload = (await response.json()) as { ok?: boolean };
  if (!payload.ok) {
    throw new Error('Telegram Bot API returned ok=false');
  }

  return { configured: true, sent: true };
}

function extractSpreadsheetId(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (urlMatch?.[1]) {
    return urlMatch[1];
  }

  if (/^[a-zA-Z0-9-_]{15,}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

async function getServiceAccountAccessToken(
  clientEmail: string,
  privateKeyRaw: string
): Promise<string> {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64UrlEncode(
    JSON.stringify({
      iss: clientEmail,
      scope: 'https://www.googleapis.com/auth/spreadsheets',
      aud: 'https://oauth2.googleapis.com/token',
      exp: nowSec + 3600,
      iat: nowSec,
    })
  );

  const signingInput = `${header}.${claim}`;
  const normalizedKey = privateKeyRaw.replace(/\\n/g, '\n');
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  const signature = base64UrlEncode(signer.sign(normalizedKey));
  const assertion = `${signingInput}.${signature}`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
    signal: AbortSignal.timeout(10000),
  });

  if (!tokenRes.ok) {
    throw new Error(`Google OAuth token exchange failed (${tokenRes.status})`);
  }

  const tokenJson = (await tokenRes.json()) as { access_token?: string };
  if (!tokenJson.access_token) {
    throw new Error('Missing access_token in Google OAuth response');
  }

  return tokenJson.access_token;
}

async function savePhoneToCentralGoogleSheet(
  phone: string,
  tehranTime: string
): Promise<{ configured: boolean; saved: boolean; mode?: 'webhook' | 'service_account' }> {
  const webhookUrlRaw = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
  if (webhookUrlRaw) {
    let parsed: URL;
    try {
      parsed = new URL(webhookUrlRaw);
    } catch {
      throw new Error('Invalid GOOGLE_SHEETS_WEBHOOK_URL format');
    }

    const allowedHosts = new Set(['script.google.com', 'script.googleusercontent.com']);
    if (parsed.protocol !== 'https:' || !allowedHosts.has(parsed.hostname)) {
      throw new Error('GOOGLE_SHEETS_WEBHOOK_URL must use https on script.google.com');
    }

    const response = await fetch(parsed.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone,
        registeredAt: tehranTime,
        event: 'جشنواره شب یلدا ۱۴۰۵',
        store: 'فروشگاه پوشاک لی لی کیدز',
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (response.url) {
      const finalUrl = new URL(response.url);
      if (!allowedHosts.has(finalUrl.hostname)) {
        throw new Error('Apps Script Web App requires public access ("Anyone")');
      }
    }

    if (!response.ok) {
      throw new Error(`Google Sheets webhook failed (${response.status})`);
    }

    return { configured: true, saved: true, mode: 'webhook' };
  }

  const sheetIdRaw = process.env.GOOGLE_SHEET_ID?.trim();
  const serviceEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const serviceKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.trim();

  if (sheetIdRaw && serviceEmail && serviceKey) {
    const sheetId = extractSpreadsheetId(sheetIdRaw);
    if (!sheetId) {
      throw new Error('Invalid GOOGLE_SHEET_ID');
    }

    const accessToken = await getServiceAccountAccessToken(serviceEmail, serviceKey);

    const metaRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        sheetId
      )}?fields=sheets.properties.title`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(10000),
      }
    );

    if (!metaRes.ok) {
      throw new Error(`Failed to read Google Sheet metadata (${metaRes.status})`);
    }

    const metaJson = (await metaRes.json()) as {
      sheets?: Array<{ properties?: { title?: string } }>;
    };
    const firstTab = metaJson.sheets?.[0]?.properties?.title;
    if (!firstTab) {
      throw new Error('No tab found in configured Google Sheet');
    }

    const appendRange = `${firstTab}!A:C`;
    const appendRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        sheetId
      )}/values/${encodeURIComponent(appendRange)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          values: [[phone, tehranTime, 'جشنواره شب یلدا ۱۴۰۵']],
        }),
        signal: AbortSignal.timeout(10000),
      }
    );

    if (!appendRes.ok) {
      throw new Error(`Failed to append row to Google Sheet (${appendRes.status})`);
    }

    return { configured: true, saved: true, mode: 'service_account' };
  }

  return { configured: false, saved: false };
}

async function sendPhoneNotificationEmail(
  phone: string,
  tehranTime: string
): Promise<{ configured: boolean; sent: boolean; provider?: string }> {
  const subject = `شماره جدید جشنواره شب یلدا لی‌لی کیدز: ${phone}`;
  const textBody = [
    'فروشگاه پوشاک لی لی کیدز - جشنواره شب یلدا ۱۴۰۵',
    '',
    `شماره موبایل ثبت‌شده: ${phone}`,
    `زمان ثبت: ${tehranTime}`,
  ].join('\n');

  const htmlBody = `
    <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #fff9fa; border: 1px solid #fecdd3; border-radius: 16px; overflow: hidden;">
      <div style="background: #881337; color: #ffffff; padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 18px;">فروشگاه پوشاک لی لی کیدز 🍉</h2>
        <p style="margin: 6px 0 0; font-size: 13px; color: #fecdd3;">ثبت شماره جدید از بخش انار شب یلدا (تخفیف بیشتر)</p>
      </div>
      <div style="padding: 24px; color: #1c1917;">
        <p style="margin: 0 0 12px; font-size: 14px;">یک مشتری شماره موبایل خود را برای بهره‌مندی از تخفیف بیشتر ثبت کرد:</p>
        <div style="background: #ffffff; border: 1px solid #fda4af; border-radius: 12px; padding: 14px 18px; text-align: center; margin: 16px 0;">
          <span style="font-size: 22px; font-weight: bold; letter-spacing: 2px; color: #9f1239;" dir="ltr">${escapeHtml(phone)}</span>
        </div>
        <p style="margin: 0; font-size: 12px; color: #57534e;">زمان ثبت: ${escapeHtml(tehranTime)}</p>
      </div>
    </div>
  `;

  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();

  if (smtpUser && smtpPass) {
    const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
    const smtpPort = Number(process.env.SMTP_PORT) || 465;

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: process.env.MAIL_FROM?.trim() || `"فروشگاه پوشاک لی لی کیدز" <${smtpUser}>`,
      to: RECIPIENT_EMAIL,
      subject,
      text: textBody,
      html: htmlBody,
    });

    return { configured: true, sent: true, provider: 'smtp' };
  }

  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (resendApiKey) {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.MAIL_FROM?.trim() || 'Lili Kids <onboarding@resend.dev>',
        to: [RECIPIENT_EMAIL],
        subject,
        text: textBody,
        html: htmlBody,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      throw new Error(`Resend API error: ${response.status}`);
    }

    return { configured: true, sent: true, provider: 'resend' };
  }

  return { configured: false, sent: false };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  // 1. Track app visits in SQLite + send Telegram Bot notification
  app.post('/api/track-visit', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(visitRateLimitMap, clientIp, VISIT_RATE_MAX_REQUESTS)) {
      res.status(429).json({ ok: false });
      return;
    }

    const rawVisitorId = sanitizeText(req.body?.visitorId, 64, '');
    const visitorId = /^[a-zA-Z0-9_-]{8,64}$/.test(rawVisitorId)
      ? rawVisitorId
      : `srv_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;

    const deviceType = normalizeDeviceType(req.body?.deviceType);
    const os = sanitizeText(req.body?.os, 32, 'Other');
    const browser = sanitizeText(req.body?.browser, 40, 'Other');
    const deviceLabel = sanitizeText(req.body?.deviceLabel, 80, 'دستگاه نامشخص');
    const screenSizeRaw = sanitizeText(req.body?.screenSize, 24, '');
    const screenSize = /^\d{2,5}x\d{2,5}$/.test(screenSizeRaw) ? screenSizeRaw : 'نامشخص';
    const referrerHost = sanitizeText(req.body?.referrerHost, 120, 'direct');

    const { visitId, totalVisits, uniqueVisitors } = recordVisit({
      visitorId,
      deviceType,
      os,
      browser,
      deviceLabel,
      screenSize,
      referrerHost,
    });

    const tehranTime = formatTehranTime();
    const notifyVisits =
      (process.env.TELEGRAM_NOTIFY_VISITS ?? 'true').trim().toLowerCase() !== 'false';
    let telegramSent = false;

    if (notifyVisits) {
      const telegramMsg = [
        '👀 <b>بازدید جدید اپلیکیشن لی‌لی کیدز</b>',
        `📱 دستگاه: <b>${escapeHtml(deviceLabel)}</b>`,
        `📐 صفحه نمایش: <code>${escapeHtml(screenSize)}</code>`,
        `🌐 منبع: <code>${escapeHtml(referrerHost)}</code>`,
        `🕒 زمان: ${escapeHtml(tehranTime)}`,
        `🗄 کل بازدید ثبت‌شده در SQLite: <b>${toPersianCount(totalVisits)}</b> (دستگاه یکتا: <b>${toPersianCount(uniqueVisitors)}</b>)`,
      ].join('\n');

      try {
        const tgResult = await sendTelegramMessage(telegramMsg);
        telegramSent = tgResult.sent;
      } catch (err) {
        console.error(
          'Failed to send visit alert to Telegram:',
          err instanceof Error ? err.message : 'Unknown error'
        );
      }
    }

    res.status(200).json({
      ok: true,
      visitId,
      visitNumber: totalVisits,
      uniqueVisitors,
      telegramSent,
    });
  });

  // 2. Save customer phone lead into SQLite + send Telegram / optional Sheet & Email
  app.post('/api/register-phone', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(phoneRateLimitMap, clientIp, PHONE_RATE_MAX_REQUESTS)) {
      res.status(429).json({
        ok: false,
        error: 'تعداد درخواست‌های شما بیش از حد مجاز است. لطفاً کمی بعد دوباره تلاش کنید.',
      });
      return;
    }

    const phone = normalizeIranianPhone(req.body?.phone);
    if (!phone) {
      res.status(400).json({
        ok: false,
        error: 'لطفاً یک شماره موبایل معتبر ۱۱ رقمی (شروع با ۰۹) وارد کنید.',
      });
      return;
    }

    const deviceLabel = sanitizeText(req.body?.deviceLabel, 80, 'نامشخص');
    const tehranTime = formatTehranTime();

    const { lead, isDuplicate, totalLeads } = upsertPhoneLead({
      phone,
      deviceLabel,
      source: 'yalda_pomegranate',
    });

    const telegramPhoneMsg = [
      '🍉 <b>شماره جدید مشتری · لی‌لی کیدز (شب یلدا ۱۴۰۵)</b>',
      '',
      `📞 شماره موبایل: <code>${escapeHtml(phone)}</code>`,
      `📱 دستگاه: ${escapeHtml(deviceLabel)}`,
      `🕒 زمان ثبت: ${escapeHtml(tehranTime)}`,
      isDuplicate
        ? `🔁 وضعیت: ثبت مجدد (دفعه ${toPersianCount(lead.submitCount)})`
        : '🆕 وضعیت: مشتری جدید',
      `🗄 کل شماره‌های SQLite: <b>${toPersianCount(totalLeads)}</b>`,
    ].join('\n');

    const [telegramOutcome, sheetOutcome, emailOutcome] = await Promise.allSettled([
      sendTelegramMessage(telegramPhoneMsg),
      savePhoneToCentralGoogleSheet(phone, tehranTime),
      sendPhoneNotificationEmail(phone, tehranTime),
    ]);

    const telegramSent =
      telegramOutcome.status === 'fulfilled' && telegramOutcome.value.sent;
    const savedToSheet =
      sheetOutcome.status === 'fulfilled' && sheetOutcome.value.saved;
    const emailed =
      emailOutcome.status === 'fulfilled' && emailOutcome.value.sent;

    if (telegramOutcome.status === 'rejected') {
      console.error(
        'Failed to send phone lead to Telegram:',
        telegramOutcome.reason instanceof Error
          ? telegramOutcome.reason.message
          : 'Unknown error'
      );
    }
    if (sheetOutcome.status === 'rejected') {
      console.error(
        'Failed to save Yalda phone to central Google Sheet:',
        sheetOutcome.reason instanceof Error
          ? sheetOutcome.reason.message
          : 'Unknown error'
      );
    }
    if (emailOutcome.status === 'rejected') {
      console.error(
        'Failed to send Yalda phone notification email:',
        emailOutcome.reason instanceof Error
          ? emailOutcome.reason.message
          : 'Unknown error'
      );
    }

    res.status(200).json({
      ok: true,
      phone,
      leadId: lead.id,
      totalLeads,
      isDuplicate,
      savedToDb: true,
      telegramSent,
      savedToSheet,
      emailed,
    });
  });

  // 3. Admin auth status & first-run passcode claim / login (SQLite-backed)
  app.get('/api/admin/auth-status', (_req: Request, res: Response) => {
    const mode = getAdminAuthMode();
    res.status(200).json({
      ok: true,
      configured: mode !== 'unclaimed',
      mode,
    });
  });

  app.post('/api/admin/setup', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(adminAuthRateLimitMap, clientIp, ADMIN_AUTH_MAX_REQUESTS)) {
      res.status(429).json({
        ok: false,
        error: 'تعداد تلاش‌های ورود بیش از حد مجاز است. کمی بعد امتحان کنید.',
      });
      return;
    }

    if (getAdminAuthMode() !== 'unclaimed') {
      res.status(403).json({
        ok: false,
        error: 'رمز مدیر قبلاً تنظیم شده است.',
      });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 128) {
      res.status(400).json({
        ok: false,
        error: 'رمز عبور باید حداقل ۶ کاراکتر باشد.',
      });
      return;
    }

    const passwordHash = hashPassword(passcode);
    const claimed = claimAdminPasswordHashIfUnset(passwordHash);
    if (!claimed) {
      res.status(409).json({
        ok: false,
        error: 'رمز مدیر هم‌اکنون توسط درخواست دیگری ثبت شد.',
      });
      return;
    }

    const token = createAdminSessionToken();
    res.status(200).json({ ok: true, token });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(adminAuthRateLimitMap, clientIp, ADMIN_AUTH_MAX_REQUESTS)) {
      res.status(429).json({
        ok: false,
        error: 'تعداد تلاش‌های ورود بیش از حد مجاز است. کمی بعد امتحان کنید.',
      });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ ok: false, error: 'لطفاً رمز عبور مدیر را وارد کنید.' });
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    let valid = false;

    if (envPasscode) {
      valid = verifyEnvPasscode(passcode, envPasscode);
    } else {
      const storedHash = getClaimedAdminPasswordHash();
      if (!storedHash) {
        res.status(409).json({
          ok: false,
          error: 'هنوز رمز مدیر تنظیم نشده است.',
        });
        return;
      }
      valid = verifyScryptPassword(passcode, storedHash);
    }

    if (!valid) {
      res.status(401).json({ ok: false, error: 'رمز عبور اشتباه است.' });
      return;
    }

    const token = createAdminSessionToken();
    res.status(200).json({ ok: true, token });
  });

  // 4. Protected SQLite Admin Analytics & Leads Management
  app.get('/api/admin/analytics', requireAdminAuth, (_req: Request, res: Response) => {
    const summary = getAnalyticsSummary();
    res.status(200).json({ ok: true, summary });
  });

  app.patch('/api/admin/leads/:id', requireAdminAuth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ ok: false, error: 'شناسه شماره نامعتبر است.' });
      return;
    }

    const rawStatus = req.body?.status;
    if (rawStatus !== 'new' && rawStatus !== 'contacted') {
      res.status(400).json({ ok: false, error: 'وضعیت ارسالی نامعتبر است.' });
      return;
    }

    const updated = updatePhoneLeadStatus(id, rawStatus as LeadStatus);
    if (!updated) {
      res.status(404).json({ ok: false, error: 'شماره مورد نظر پیدا نشد.' });
      return;
    }

    res.status(200).json({ ok: true, lead: updated });
  });

  app.delete('/api/admin/leads/:id', requireAdminAuth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ ok: false, error: 'شناسه شماره نامعتبر است.' });
      return;
    }

    const deleted = deletePhoneLead(id);
    if (!deleted) {
      res.status(404).json({ ok: false, error: 'شماره مورد نظر پیدا نشد.' });
      return;
    }

    res.status(200).json({ ok: true, id });
  });

  // Explicit 404 JSON for unknown /api routes
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ ok: false, error: 'API route not found' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `Server running on http://0.0.0.0:${PORT} (SQLite: ${getSqliteFilePath()})`
    );
  });
}

startServer();
