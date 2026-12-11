import express from 'express';
import type { Request, Response } from 'express';
import nodemailer from 'nodemailer';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const RECIPIENT_EMAIL = 'amir.bakhtiari91@gmail.com';
const PORT = Number(process.env.PORT) || 3000;

interface RateEntry {
  count: number;
  resetAt: number;
}

const rateLimitMap = new Map<string, RateEntry>();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 10;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  if (rateLimitMap.size > 5000) {
    rateLimitMap.clear();
  }

  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }

  if (entry.count >= RATE_MAX_REQUESTS) {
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

function formatTehranTime(): string {
  return new Intl.DateTimeFormat('fa-IR', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Tehran',
  }).format(new Date());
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

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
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
  // Option 1: Store owner's Google Apps Script Web App URL (zero GCP console setup)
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

  // Option 2: Google Service Account credentials shared on the store owner's Google Sheet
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
          <span style="font-size: 22px; font-weight: bold; letter-spacing: 2px; color: #9f1239;" dir="ltr">${phone}</span>
        </div>
        <p style="margin: 0; font-size: 12px; color: #57534e;">زمان ثبت: ${tehranTime}</p>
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

  app.post('/api/register-phone', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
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

    const tehranTime = formatTehranTime();

    const [sheetOutcome, emailOutcome] = await Promise.allSettled([
      savePhoneToCentralGoogleSheet(phone, tehranTime),
      sendPhoneNotificationEmail(phone, tehranTime),
    ]);

    if (sheetOutcome.status === 'rejected') {
      console.error(
        'Failed to save Yalda phone to central Google Sheet:',
        sheetOutcome.reason instanceof Error ? sheetOutcome.reason.message : 'Unknown error'
      );
      res.status(502).json({
        ok: false,
        error: 'در ذخیره‌سازی شماره مشکلی پیش آمد. لطفاً لحظاتی دیگر دوباره تلاش کنید.',
      });
      return;
    }

    if (emailOutcome.status === 'rejected') {
      console.error(
        'Failed to send Yalda phone notification email:',
        emailOutcome.reason instanceof Error ? emailOutcome.reason.message : 'Unknown error'
      );
      if (!sheetOutcome.value.saved) {
        res.status(502).json({
          ok: false,
          error: 'در ثبت اطلاعات مشکلی پیش آمد. لطفاً لحظاتی دیگر دوباره تلاش کنید.',
        });
        return;
      }
    }

    res.status(200).json({
      ok: true,
      phone,
      savedToSheet: sheetOutcome.value.saved,
      emailed: emailOutcome.status === 'fulfilled' ? emailOutcome.value.sent : false,
    });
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
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
