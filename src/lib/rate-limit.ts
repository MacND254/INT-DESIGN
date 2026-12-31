import { prisma } from './prisma';

let lastCleanupAt = 0;
const CLEANUP_INTERVAL_MS = 10 * 60 * 1000;

async function cleanupExpiredRecords(now: Date) {
  if (now.getTime() - lastCleanupAt < CLEANUP_INTERVAL_MS) return;
  lastCleanupAt = now.getTime();
  await prisma.rateLimitRecord.deleteMany({
    where: { resetAt: { lte: now } },
  }).catch(() => {});
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  return 'unknown';
}

export async function checkRateLimit(
  key: string,
  maxAttempts: number,
  windowMs: number
): Promise<{ allowed: boolean; remaining: number; retryAfterSeconds: number }> {
  const now = new Date();
  void cleanupExpiredRecords(now);

  const entry = await prisma.rateLimitRecord.findUnique({ where: { key } });
  if (!entry || entry.resetAt <= now) {
    return {
      allowed: true,
      remaining: maxAttempts,
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  const remaining = Math.max(0, maxAttempts - entry.count);
  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((entry.resetAt.getTime() - now.getTime()) / 1000)
  );

  return {
    allowed: entry.count < maxAttempts,
    remaining,
    retryAfterSeconds,
  };
}

export async function recordRateLimitAttempt(key: string, windowMs: number): Promise<void> {
  const now = new Date();
  const nextResetAt = new Date(now.getTime() + windowMs);

  await prisma.$transaction(async (tx) => {
    const existing = await tx.rateLimitRecord.findUnique({ where: { key } });
    if (!existing || existing.resetAt <= now) {
      await tx.rateLimitRecord.upsert({
        where: { key },
        create: { key, count: 1, resetAt: nextResetAt },
        update: { count: 1, resetAt: nextResetAt },
      });
    } else {
      await tx.rateLimitRecord.update({
        where: { key },
        data: { count: { increment: 1 } },
      });
    }
  });
}

export async function resetRateLimit(key: string): Promise<void> {
  await prisma.rateLimitRecord.deleteMany({ where: { key } }).catch(() => {});
}

export function formatRetryAfter(seconds: number): string {
  if (seconds < 60) {
    return `${seconds} second${seconds === 1 ? '' : 's'}`;
  }
  const minutes = Math.ceil(seconds / 60);
  return `${minutes} minute${minutes === 1 ? '' : 's'}`;
}
