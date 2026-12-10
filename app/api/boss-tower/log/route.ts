import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

let logTableEnsured = false;

async function ensureBossTowerLogTable() {
  if (logTableEnsured) return;
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "BossTowerLog" (
      "id" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "action" TEXT NOT NULL,
      "floor" INTEGER NOT NULL DEFAULT 1,
      "heroClass" TEXT NOT NULL DEFAULT 'knight',
      "difficulty" TEXT NOT NULL DEFAULT 'normal',
      "wpm" INTEGER NOT NULL DEFAULT 0,
      "accuracy" INTEGER NOT NULL DEFAULT 100,
      "wordsCleared" INTEGER NOT NULL DEFAULT 0,
      "bossesDefeated" INTEGER NOT NULL DEFAULT 0,
      "goldAmount" INTEGER NOT NULL DEFAULT 0,
      "expEarned" INTEGER NOT NULL DEFAULT 0,
      "detail" TEXT NOT NULL DEFAULT '',
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "BossTowerLog_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "BossTowerLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
    );
  `);
  await prisma.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS "BossTowerLog_createdAt_idx" ON "BossTowerLog"("createdAt" DESC);
  `);
  await prisma.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS "BossTowerLog_userId_createdAt_idx" ON "BossTowerLog"("userId", "createdAt" DESC);
  `);
  logTableEnsured = true;
}

const VALID_ACTIONS = new Set(['run_end', 'upgrade_skill', 'change_hero', 'unlock_hero']);
const VALID_HEROES = new Set(['knight', 'swordsman', 'archer', 'mage', 'assassin', 'berserker', 'necromancer']);

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    let userId: string | null = (session?.user as { id?: string } | undefined)?.id || null;
    if (!userId && session?.user?.email) {
      const u = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: { id: true }
      });
      userId = u?.id || null;
    }

    if (!userId) {
      return NextResponse.json({ logged: false, reason: 'guest' });
    }

    await ensureBossTowerLogTable();

    const body = await request.json();
    const action = VALID_ACTIONS.has(body?.action) ? String(body.action) : 'run_end';
    const floor = Math.max(1, Math.min(9999, Math.floor(Number(body?.floor) || 1)));
    const heroClass = VALID_HEROES.has(body?.heroClass) ? String(body.heroClass) : 'knight';
    const difficulty = body?.difficulty === 'hard' ? 'hard' : 'normal';
    const wpm = Math.max(0, Math.min(350, Math.floor(Number(body?.wpm) || 0)));
    const accuracy = Math.max(0, Math.min(100, Math.floor(Number(body?.accuracy) || 100)));
    const wordsCleared = Math.max(0, Math.min(100000, Math.floor(Number(body?.wordsCleared) || 0)));
    const bossesDefeated = Math.max(0, Math.min(10000, Math.floor(Number(body?.bossesDefeated) || 0)));
    const goldAmount = Math.max(-2_000_000_000, Math.min(2_000_000_000, Math.floor(Number(body?.goldAmount) || 0)));
    const expEarned = Math.max(0, Math.min(1_000_000, Math.floor(Number(body?.expEarned) || 0)));
    const detail = String(body?.detail || '').slice(0, 240);

    const id = crypto.randomUUID();
    await prisma.$executeRaw`
      INSERT INTO "BossTowerLog" (
        "id", "userId", "action", "floor", "heroClass", "difficulty",
        "wpm", "accuracy", "wordsCleared", "bossesDefeated",
        "goldAmount", "expEarned", "detail", "createdAt"
      ) VALUES (
        ${id}, ${userId}, ${action}, ${floor}, ${heroClass}, ${difficulty},
        ${wpm}, ${accuracy}, ${wordsCleared}, ${bossesDefeated},
        ${goldAmount}, ${expEarned}, ${detail}, NOW()
      );
    `;

    // Auto-prune occasionally (~5% of writes) so BossTowerLog never bloats the database
    if (Math.random() < 0.05) {
      prisma
        .$executeRawUnsafe(`
          DELETE FROM "BossTowerLog"
          WHERE "createdAt" < NOW() - INTERVAL '14 days'
             OR "id" NOT IN (
               SELECT "id" FROM "BossTowerLog" ORDER BY "createdAt" DESC LIMIT 1000
             );
        `)
        .catch(() => {});
    }

    return NextResponse.json({ logged: true });
  } catch (error) {
    console.error('[BossTower Log POST Error]:', error);
    return NextResponse.json({ logged: false }, { status: 500 });
  }
}
