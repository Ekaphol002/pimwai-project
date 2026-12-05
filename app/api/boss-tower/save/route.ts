import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

let columnsEnsured = false;

async function ensureBossTowerSaveColumns() {
  if (columnsEnsured) return;
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "BossTowerScore" (
      "id" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "bestFloor" INTEGER NOT NULL DEFAULT 1,
      "heroClass" TEXT NOT NULL DEFAULT 'knight',
      "bestWpm" INTEGER NOT NULL DEFAULT 0,
      "difficulty" TEXT NOT NULL DEFAULT 'normal',
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "BossTowerScore_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "BossTowerScore_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
    );
  `);
  await prisma.$executeRawUnsafe(`
    CREATE UNIQUE INDEX IF NOT EXISTS "BossTowerScore_userId_key" ON "BossTowerScore"("userId");
  `);
  await prisma.$executeRawUnsafe(`
    ALTER TABLE "BossTowerScore" ADD COLUMN IF NOT EXISTS "gold" INTEGER NOT NULL DEFAULT 0;
  `);
  await prisma.$executeRawUnsafe(`
    ALTER TABLE "BossTowerScore" ADD COLUMN IF NOT EXISTS "skillsJson" TEXT NOT NULL DEFAULT '{}';
  `);
  columnsEnsured = true;
}

const VALID_HEROES = new Set(['knight', 'swordsman', 'archer', 'mage', 'assassin']);

async function resolveCurrentUserId(): Promise<string | null> {
  const session = await getServerSession(authOptions);
  let userId: string | null = (session?.user as { id?: string } | undefined)?.id || null;
  if (!userId && session?.user?.email) {
    const u = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true }
    });
    userId = u?.id || null;
  }
  return userId;
}

interface SaveRow {
  bestFloor: number;
  heroClass: string;
  gold: number;
  skillsJson: string;
}

export async function GET() {
  try {
    const userId = await resolveCurrentUserId();
    if (!userId) {
      return NextResponse.json({ isLoggedIn: false, data: null });
    }

    await ensureBossTowerSaveColumns();

    const rows = await prisma.$queryRaw<SaveRow[]>`
      SELECT "bestFloor", "heroClass", "gold", "skillsJson"
      FROM "BossTowerScore"
      WHERE "userId" = ${userId}
      LIMIT 1;
    `;

    const row = rows[0];
    if (!row) {
      return NextResponse.json({ isLoggedIn: true, data: null });
    }

    let parsedSkills: Record<string, number> = {};
    try {
      parsedSkills = JSON.parse(row.skillsJson || '{}') || {};
    } catch {
      parsedSkills = {};
    }

    return NextResponse.json({
      isLoggedIn: true,
      data: {
        bestFloor: Math.max(0, Number(row.bestFloor) || 0),
        heroClass: VALID_HEROES.has(row.heroClass) ? row.heroClass : 'knight',
        gold: Math.max(0, Number(row.gold) || 0),
        skills: parsedSkills
      }
    });
  } catch (error) {
    console.error('[BossTower Save GET Error]:', error);
    return NextResponse.json({ isLoggedIn: false, data: null }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = await resolveCurrentUserId();
    if (!userId) {
      return NextResponse.json({ saved: false, reason: 'guest' });
    }

    await ensureBossTowerSaveColumns();

    const body = await request.json();
    const gold = Math.max(0, Math.min(2_000_000_000, Math.floor(Number(body?.gold) || 0)));
    const bestFloor = Math.max(1, Math.min(9999, Math.floor(Number(body?.bestFloor) || 1)));
    const heroClass = VALID_HEROES.has(body?.heroClass) ? String(body.heroClass) : 'knight';
    const rawSkills = body?.skills && typeof body.skills === 'object' ? body.skills : {};
    const sanitizedSkills = {
      atk: Math.max(0, Math.min(999, Math.floor(Number(rawSkills.atk) || 0))),
      crit: Math.max(0, Math.min(10, Math.floor(Number(rawSkills.crit) || 0))),
      slow: Math.max(0, Math.min(8, Math.floor(Number(rawSkills.slow) || 0))),
      greed: Math.max(0, Math.min(15, Math.floor(Number(rawSkills.greed) || 0))),
      startShield: Math.max(0, Math.min(5, Math.floor(Number(rawSkills.startShield) || 0))),
      maxHp: Math.max(0, Math.min(6, Math.floor(Number(rawSkills.maxHp) || 0))),
      comboMaster: Math.max(0, Math.min(8, Math.floor(Number(rawSkills.comboMaster) || 0))),
      stunPower: Math.max(0, Math.min(6, Math.floor(Number(rawSkills.stunPower) || 0)))
    };
    const skillsJson = JSON.stringify(sanitizedSkills);

    const existing = await prisma.$queryRaw<Array<{ id: string; bestFloor: number }>>`
      SELECT "id", "bestFloor"
      FROM "BossTowerScore"
      WHERE "userId" = ${userId}
      LIMIT 1;
    `;

    if (!existing[0]) {
      const id = crypto.randomUUID();
      await prisma.$executeRaw`
        INSERT INTO "BossTowerScore" ("id", "userId", "bestFloor", "heroClass", "gold", "skillsJson", "updatedAt")
        VALUES (${id}, ${userId}, ${bestFloor}, ${heroClass}, ${gold}, ${skillsJson}, NOW());
      `;
    } else {
      const mergedBestFloor = Math.max(Number(existing[0].bestFloor) || 1, bestFloor);
      await prisma.$executeRaw`
        UPDATE "BossTowerScore"
        SET "bestFloor" = ${mergedBestFloor},
            "heroClass" = ${heroClass},
            "gold" = ${gold},
            "skillsJson" = ${skillsJson},
            "updatedAt" = NOW()
        WHERE "userId" = ${userId};
      `;
    }

    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error('[BossTower Save POST Error]:', error);
    return NextResponse.json({ saved: false, error: 'Failed to save progress' }, { status: 500 });
  }
}
