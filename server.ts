import express from 'express';
import type { Request, Response } from 'express';
import nodemailer from 'nodemailer';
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

async function sendPhoneNotificationEmail(phone: string): Promise<{ sent: boolean; provider?: string }> {
  const tehranTime = new Intl.DateTimeFormat('fa-IR', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'Asia/Tehran',
  }).format(new Date());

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

    return { sent: true, provider: 'smtp' };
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
    });

    if (!response.ok) {
      throw new Error(`Resend API error: ${response.status}`);
    }

    return { sent: true, provider: 'resend' };
  }

  return { sent: false };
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

    try {
      const result = await sendPhoneNotificationEmail(phone);
      res.status(200).json({
        ok: true,
        phone,
        emailed: result.sent,
      });
    } catch (err) {
      console.error('Failed to send Yalda phone notification email:', err instanceof Error ? err.message : 'Unknown error');
      res.status(502).json({
        ok: false,
        error: 'در ثبت اطلاعات مشکلی پیش آمد. لطفاً لحظاتی دیگر دوباره تلاش کنید.',
      });
    }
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
