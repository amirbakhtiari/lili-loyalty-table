import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

export type DeviceType = 'mobile' | 'tablet' | 'desktop';
export type LeadStatus = 'new' | 'contacted';

export interface VisitInput {
  visitorId: string;
  deviceType: DeviceType;
  os: string;
  browser: string;
  deviceLabel: string;
  screenSize: string;
  referrerHost: string;
}

export interface VisitRecord {
  id: number;
  visitorId: string;
  deviceType: DeviceType;
  os: string;
  browser: string;
  deviceLabel: string;
  screenSize: string;
  referrerHost: string;
  createdAt: number;
}

export interface PhoneLeadInput {
  phone: string;
  deviceLabel: string;
  source?: string;
}

export interface PhoneLeadRecord {
  id: number;
  phone: string;
  deviceLabel: string;
  source: string;
  status: LeadStatus;
  submitCount: number;
  createdAt: number;
  updatedAt: number;
}

export interface BreakdownItem {
  label: string;
  count: number;
}

export interface AnalyticsSummary {
  totalVisits: number;
  uniqueVisitors: number;
  totalLeads: number;
  mobileVisits: number;
  desktopVisits: number;
  tabletVisits: number;
  osBreakdown: BreakdownItem[];
  browserBreakdown: BreakdownItem[];
  recentVisits: VisitRecord[];
  leads: PhoneLeadRecord[];
}

const DEFAULT_DB_PATH = path.resolve(process.cwd(), 'data', 'lilikids.sqlite');

function resolveDbPath(): string {
  const configured = process.env.SQLITE_DB_PATH?.trim();
  if (!configured) {
    return DEFAULT_DB_PATH;
  }
  return path.isAbsolute(configured)
    ? configured
    : path.resolve(process.cwd(), configured);
}

const dbPath = resolveDbPath();
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath, { timeout: 5000 });

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 5000;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS app_visits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    visitor_id TEXT NOT NULL,
    device_type TEXT NOT NULL CHECK(device_type IN ('mobile', 'tablet', 'desktop')),
    os TEXT NOT NULL,
    browser TEXT NOT NULL,
    device_label TEXT NOT NULL,
    screen_size TEXT NOT NULL,
    referrer_host TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_app_visits_created_at
    ON app_visits(created_at DESC);

  CREATE INDEX IF NOT EXISTS idx_app_visits_visitor_id
    ON app_visits(visitor_id);

  CREATE TABLE IF NOT EXISTS phone_leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT NOT NULL UNIQUE,
    device_label TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'yalda_pomegranate',
    status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new', 'contacted')),
    submit_count INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_phone_leads_updated_at
    ON phone_leads(updated_at DESC);

  CREATE TABLE IF NOT EXISTS admin_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  );
`);

const insertVisitStmt = db.prepare(`
  INSERT INTO app_visits (
    visitor_id,
    device_type,
    os,
    browser,
    device_label,
    screen_size,
    referrer_host,
    created_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

const visitTotalsStmt = db.prepare(`
  SELECT
    COUNT(*) AS totalVisits,
    COUNT(DISTINCT visitor_id) AS uniqueVisitors
  FROM app_visits
`);

const selectLeadByPhoneStmt = db.prepare(`
  SELECT
    id,
    phone,
    device_label AS deviceLabel,
    source,
    status,
    submit_count AS submitCount,
    created_at AS createdAt,
    updated_at AS updatedAt
  FROM phone_leads
  WHERE phone = ?
`);

const upsertLeadStmt = db.prepare(`
  INSERT INTO phone_leads (
    phone,
    device_label,
    source,
    status,
    submit_count,
    created_at,
    updated_at
  ) VALUES (?, ?, ?, 'new', 1, ?, ?)
  ON CONFLICT(phone) DO UPDATE SET
    device_label = excluded.device_label,
    submit_count = phone_leads.submit_count + 1,
    updated_at = excluded.updated_at
`);

const countLeadsStmt = db.prepare(`
  SELECT COUNT(*) AS totalLeads FROM phone_leads
`);

const countDeviceTypesStmt = db.prepare(`
  SELECT device_type AS deviceType, COUNT(*) AS count
  FROM app_visits
  GROUP BY device_type
`);

const countOsStmt = db.prepare(`
  SELECT os AS label, COUNT(*) AS count
  FROM app_visits
  GROUP BY os
  ORDER BY count DESC
  LIMIT 12
`);

const countBrowsersStmt = db.prepare(`
  SELECT browser AS label, COUNT(*) AS count
  FROM app_visits
  GROUP BY browser
  ORDER BY count DESC
  LIMIT 12
`);

const recentVisitsStmt = db.prepare(`
  SELECT
    id,
    visitor_id AS visitorId,
    device_type AS deviceType,
    os,
    browser,
    device_label AS deviceLabel,
    screen_size AS screenSize,
    referrer_host AS referrerHost,
    created_at AS createdAt
  FROM app_visits
  ORDER BY created_at DESC, id DESC
  LIMIT 250
`);

const listLeadsStmt = db.prepare(`
  SELECT
    id,
    phone,
    device_label AS deviceLabel,
    source,
    status,
    submit_count AS submitCount,
    created_at AS createdAt,
    updated_at AS updatedAt
  FROM phone_leads
  ORDER BY updated_at DESC, id DESC
  LIMIT 1000
`);

const updateLeadStatusStmt = db.prepare(`
  UPDATE phone_leads
  SET status = ?, updated_at = ?
  WHERE id = ?
`);

const selectLeadByIdStmt = db.prepare(`
  SELECT
    id,
    phone,
    device_label AS deviceLabel,
    source,
    status,
    submit_count AS submitCount,
    created_at AS createdAt,
    updated_at AS updatedAt
  FROM phone_leads
  WHERE id = ?
`);

const deleteLeadByIdStmt = db.prepare(`
  DELETE FROM phone_leads WHERE id = ?
`);

const getAdminSettingStmt = db.prepare(`
  SELECT value FROM admin_settings WHERE key = ?
`);

const claimAdminSettingStmt = db.prepare(`
  INSERT OR IGNORE INTO admin_settings (key, value, updated_at)
  VALUES (?, ?, ?)
`);

export function getSqliteFilePath(): string {
  return dbPath;
}

export function recordVisit(input: VisitInput): {
  visitId: number;
  totalVisits: number;
  uniqueVisitors: number;
} {
  const now = Date.now();
  const result = insertVisitStmt.run(
    input.visitorId,
    input.deviceType,
    input.os,
    input.browser,
    input.deviceLabel,
    input.screenSize,
    input.referrerHost,
    now
  );

  const totals = visitTotalsStmt.get() as
    | { totalVisits?: number; uniqueVisitors?: number }
    | undefined;

  return {
    visitId: Number(result.lastInsertRowid),
    totalVisits: Number(totals?.totalVisits ?? 0),
    uniqueVisitors: Number(totals?.uniqueVisitors ?? 0),
  };
}

export function upsertPhoneLead(input: PhoneLeadInput): {
  lead: PhoneLeadRecord;
  isDuplicate: boolean;
  totalLeads: number;
} {
  const now = Date.now();
  const source = input.source || 'yalda_pomegranate';
  const existing = selectLeadByPhoneStmt.get(input.phone) as unknown as PhoneLeadRecord | undefined;

  upsertLeadStmt.run(input.phone, input.deviceLabel, source, now, now);

  const saved = selectLeadByPhoneStmt.get(input.phone) as unknown as PhoneLeadRecord;
  const countRow = countLeadsStmt.get() as { totalLeads?: number } | undefined;

  return {
    lead: saved,
    isDuplicate: Boolean(existing),
    totalLeads: Number(countRow?.totalLeads ?? 0),
  };
}

export function getAnalyticsSummary(): AnalyticsSummary {
  const visitTotals = visitTotalsStmt.get() as
    | { totalVisits?: number; uniqueVisitors?: number }
    | undefined;
  const leadsTotalRow = countLeadsStmt.get() as { totalLeads?: number } | undefined;

  const deviceRows = countDeviceTypesStmt.all() as Array<{
    deviceType: DeviceType;
    count: number;
  }>;

  let mobileVisits = 0;
  let desktopVisits = 0;
  let tabletVisits = 0;

  for (const row of deviceRows) {
    const count = Number(row.count ?? 0);
    if (row.deviceType === 'mobile') mobileVisits = count;
    else if (row.deviceType === 'desktop') desktopVisits = count;
    else if (row.deviceType === 'tablet') tabletVisits = count;
  }

  const osBreakdown = (countOsStmt.all() as Array<{ label: string; count: number }>).map(
    (row) => ({ label: row.label, count: Number(row.count ?? 0) })
  );

  const browserBreakdown = (
    countBrowsersStmt.all() as Array<{ label: string; count: number }>
  ).map((row) => ({ label: row.label, count: Number(row.count ?? 0) }));

  const recentVisits = recentVisitsStmt.all() as unknown as VisitRecord[];
  const leads = listLeadsStmt.all() as unknown as PhoneLeadRecord[];

  return {
    totalVisits: Number(visitTotals?.totalVisits ?? 0),
    uniqueVisitors: Number(visitTotals?.uniqueVisitors ?? 0),
    totalLeads: Number(leadsTotalRow?.totalLeads ?? 0),
    mobileVisits,
    desktopVisits,
    tabletVisits,
    osBreakdown,
    browserBreakdown,
    recentVisits,
    leads,
  };
}

export function updatePhoneLeadStatus(
  id: number,
  status: LeadStatus
): PhoneLeadRecord | null {
  const now = Date.now();
  const result = updateLeadStatusStmt.run(status, now, id);
  if (Number(result.changes) === 0) {
    return null;
  }
  return (selectLeadByIdStmt.get(id) as unknown as PhoneLeadRecord | undefined) ?? null;
}

export function deletePhoneLead(id: number): boolean {
  const result = deleteLeadByIdStmt.run(id);
  return Number(result.changes) > 0;
}

export function getClaimedAdminPasswordHash(): string | null {
  const row = getAdminSettingStmt.get('admin_password_hash') as
    | { value?: string }
    | undefined;
  return row?.value ?? null;
}

export function claimAdminPasswordHashIfUnset(passwordHash: string): boolean {
  const now = Date.now();
  const result = claimAdminSettingStmt.run('admin_password_hash', passwordHash, now);
  return Number(result.changes) > 0;
}
