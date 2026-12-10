import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isTelemetrySuspicious } from '@/lib/antiCheat';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

let tableEnsured = false;

async function ensureBossTowerTable() {
  if (tableEnsured) return;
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
    CREATE INDEX IF NOT EXISTS "BossTowerScore_bestFloor_bestWpm_idx" ON "BossTowerScore"("bestFloor" DESC, "bestWpm" DESC);
  `);
  await prisma.$executeRawUnsafe(`
    ALTER TABLE "BossTowerScore" ADD COLUMN IF NOT EXISTS "bestHeroClass" TEXT;
  `);
  try {
    await prisma.$executeRawUnsafe(`
      UPDATE "BossTowerScore" b
      SET "bestHeroClass" = COALESCE(
        (
          SELECT l."heroClass"
          FROM "BossTowerLog" l
          WHERE l."userId" = b."userId"
            AND l."action" = 'run_end'
            AND l."floor" >= b."bestFloor"
          ORDER BY l."floor" DESC, l."createdAt" DESC
          LIMIT 1
        ),
        b."heroClass"
      )
      WHERE b."bestHeroClass" IS NULL;
    `);
  } catch {
    await prisma.$executeRawUnsafe(`
      UPDATE "BossTowerScore"
      SET "bestHeroClass" = "heroClass"
      WHERE "bestHeroClass" IS NULL;
    `);
  }
  tableEnsured = true;
}

interface LeaderboardRow {
  id: string;
  userId: string;
  bestFloor: number;
  bestHeroClass: string | null;
  bestWpm: number;
  difficulty: string;
  updatedAt: Date;
  username: string | null;
  name: string | null;
  image: string | null;
}

const VALID_HEROES = new Set(['knight', 'swordsman', 'archer', 'mage', 'assassin', 'berserker', 'necromancer']);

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

export async function GET() {
  try {
    await ensureBossTowerTable();
    const currentUserId = await resolveCurrentUserId();

    const rows = await prisma.$queryRaw<LeaderboardRow[]>`
      SELECT
        b.id,
        b."userId",
        b."bestFloor",
        COALESCE(b."bestHeroClass", b."heroClass") AS "bestHeroClass",
        b."bestWpm",
        b.difficulty,
        b."updatedAt",
        u.username,
        u.name,
        u.image
      FROM "BossTowerScore" b
      JOIN "User" u ON b."userId" = u.id
      WHERE (u."showInLeaderboard" IS NOT FALSE)
      ORDER BY b."bestFloor" DESC, b."bestWpm" DESC, b."updatedAt" ASC
      LIMIT 50;
    `;

    const leaderboard = rows.map((r, index) => ({
      rank: index + 1,
      userId: r.userId,
      displayName: r.username || r.name || 'ผู้กล้าไร้นาม',
      image: r.image,
      bestFloor: Number(r.bestFloor) || 1,
      heroClass: r.bestHeroClass && VALID_HEROES.has(r.bestHeroClass) ? r.bestHeroClass : 'knight',
      bestWpm: Number(r.bestWpm) || 0,
      difficulty: r.difficulty === 'hard' ? 'hard' : 'normal',
      isEndless: (Number(r.bestFloor) || 1) > 120,
      isCurrentUser: currentUserId === r.userId
    }));

    let myRank: number | null = null;
    let myEntry = leaderboard.find((item) => item.isCurrentUser) || null;

    if (currentUserId && !myEntry) {
      const ownRows = await prisma.$queryRaw<LeaderboardRow[]>`
        SELECT
          b.id,
          b."userId",
          b."bestFloor",
          COALESCE(b."bestHeroClass", b."heroClass") AS "bestHeroClass",
          b."bestWpm",
          b.difficulty,
          b."updatedAt",
          u.username,
          u.name,
          u.image
        FROM "BossTowerScore" b
        JOIN "User" u ON b."userId" = u.id
        WHERE b."userId" = ${currentUserId}
        LIMIT 1;
      `;
      const own = ownRows[0];
      if (own) {
        const higherCountRows = await prisma.$queryRaw<Array<{ cnt: bigint }>>`
          SELECT COUNT(*)::bigint AS cnt
          FROM "BossTowerScore" b
          JOIN "User" u ON b."userId" = u.id
          WHERE (u."showInLeaderboard" IS NOT FALSE)
            AND (
              b."bestFloor" > ${own.bestFloor}
              OR (b."bestFloor" = ${own.bestFloor} AND b."bestWpm" > ${own.bestWpm})
            );
        `;
        myRank = Number(higherCountRows[0]?.cnt || 0) + 1;
        myEntry = {
          rank: myRank,
          userId: own.userId,
          displayName: own.username || own.name || 'คุณ',
          image: own.image,
          bestFloor: Number(own.bestFloor) || 1,
          heroClass: own.bestHeroClass && VALID_HEROES.has(own.bestHeroClass) ? own.bestHeroClass : 'knight',
          bestWpm: Number(own.bestWpm) || 0,
          difficulty: own.difficulty === 'hard' ? 'hard' : 'normal',
          isEndless: (Number(own.bestFloor) || 1) > 120,
          isCurrentUser: true
        };
      }
    } else if (myEntry) {
      myRank = myEntry.rank;
    }

    return NextResponse.json({
      leaderboard,
      myRank,
      myEntry,
      isLoggedIn: Boolean(currentUserId)
    });
  } catch (error) {
    console.error('[BossTower Leaderboard GET Error]:', error);
    return NextResponse.json(
      { leaderboard: [], myRank: null, myEntry: null, isLoggedIn: false, error: 'Failed to load leaderboard' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const currentUserId = await resolveCurrentUserId();
    if (!currentUserId) {
      return NextResponse.json({ saved: false, reason: 'guest' }, { status: 200 });
    }

    await ensureBossTowerTable();

    const body = await request.json();
    const floor = Math.max(1, Math.min(9999, Math.floor(Number(body?.floor) || 1)));
    const wpm = Math.max(0, Math.min(350, Math.floor(Number(body?.wpm) || 0)));
    const heroClass = VALID_HEROES.has(body?.heroClass) ? String(body.heroClass) : 'knight';
    const difficulty = body?.difficulty === 'hard' ? 'hard' : 'normal';

    // 🛡️ Anti-Cheat: ปฏิเสธการบันทึกอันดับหากตรวจพบ WPM เกินมนุษย์หรือแพตเทิร์น Auto-Typer
    const acCheck = isTelemetrySuspicious(body?.keyTelemetry, wpm);
    if (acCheck.suspicious) {
      return NextResponse.json(
        { saved: false, reason: 'anticheat_rejected', detail: acCheck.reason },
        { status: 400 }
      );
    }

    const existingRows = await prisma.$queryRaw<Array<{ bestFloor: number; bestWpm: number }>>`
      SELECT "bestFloor", "bestWpm"
      FROM "BossTowerScore"
      WHERE "userId" = ${currentUserId}
      LIMIT 1;
    `;

    const existing = existingRows[0];
    if (!existing) {
      const id = crypto.randomUUID();
      await prisma.$executeRaw`
        INSERT INTO "BossTowerScore" ("id", "userId", "bestFloor", "heroClass", "bestHeroClass", "bestWpm", "difficulty", "updatedAt")
        VALUES (${id}, ${currentUserId}, ${floor}, ${heroClass}, ${heroClass}, ${wpm}, ${difficulty}, NOW());
      `;
      return NextResponse.json({ saved: true, bestFloor: floor });
    }

    const shouldUpdate =
      floor > existing.bestFloor || (floor === existing.bestFloor && wpm > existing.bestWpm);

    if (shouldUpdate) {
      await prisma.$executeRaw`
        UPDATE "BossTowerScore"
        SET "bestFloor" = ${floor},
            "bestHeroClass" = ${heroClass},
            "bestWpm" = ${wpm},
            "difficulty" = ${difficulty},
            "updatedAt" = NOW()
        WHERE "userId" = ${currentUserId};
      `;
      return NextResponse.json({ saved: true, bestFloor: floor });
    }

    return NextResponse.json({ saved: false, bestFloor: existing.bestFloor });
  } catch (error) {
    console.error('[BossTower Leaderboard POST Error]:', error);
    return NextResponse.json({ saved: false, error: 'Failed to save score' }, { status: 500 });
  }
}
