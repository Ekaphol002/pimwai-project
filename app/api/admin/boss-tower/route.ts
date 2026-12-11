import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { isAdmin } from '@/lib/adminAuth';
import { getStartOfTodayBangkok } from '@/lib/streakUtils';

export const dynamic = 'force-dynamic';

let tablesEnsured = false;

async function ensureBossTowerTables() {
  if (tablesEnsured) return;
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "BossTowerScore" (
      "id" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "bestFloor" INTEGER NOT NULL DEFAULT 1,
      "heroClass" TEXT NOT NULL DEFAULT 'knight',
      "bestWpm" INTEGER NOT NULL DEFAULT 0,
      "difficulty" TEXT NOT NULL DEFAULT 'normal',
      "gold" INTEGER NOT NULL DEFAULT 0,
      "skillsJson" TEXT NOT NULL DEFAULT '{}',
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "BossTowerScore_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "BossTowerScore_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
    );
  `);
  await prisma.$executeRawUnsafe(`
    ALTER TABLE "BossTowerScore" ADD COLUMN IF NOT EXISTS "gold" INTEGER NOT NULL DEFAULT 0;
  `);
  await prisma.$executeRawUnsafe(`
    ALTER TABLE "BossTowerScore" ADD COLUMN IF NOT EXISTS "skillsJson" TEXT NOT NULL DEFAULT '{}';
  `);
  await prisma.$executeRawUnsafe(`
    ALTER TABLE "BossTowerScore" ADD COLUMN IF NOT EXISTS "bestHeroClass" TEXT;
  `);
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
  tablesEnsured = true;
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email || !isAdmin(session.user.email)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }

    await ensureBossTowerTables();
    const today = getStartOfTodayBangkok();

    // Run queries sequentially to respect Prisma connection_limit=1 without pool timeouts
    const summaryRows = await prisma.$queryRaw<any[]>`
      SELECT
        (SELECT COUNT(*)::int FROM "BossTowerScore") AS total_players,
        (SELECT COUNT(*)::int FROM "BossTowerScore" WHERE "bestFloor" > 120) AS endless_players,
        (SELECT COALESCE(MAX("bestFloor"), 0)::int FROM "BossTowerScore") AS highest_floor,
        (SELECT COALESCE(SUM("gold"), 0)::bigint FROM "BossTowerScore") AS total_gold,
        (SELECT COUNT(*)::int FROM "BossTowerLog" WHERE "action" = 'run_end') AS total_runs,
        (SELECT COUNT(*)::int FROM "BossTowerLog" WHERE "action" = 'run_end' AND "createdAt" >= ${today}) AS runs_today,
        (SELECT COUNT(*)::int FROM "BossTowerLog" WHERE "action" = 'run_end' AND "difficulty" = 'hard' AND "createdAt" >= ${today}) AS hard_runs_today,
        (SELECT COUNT(DISTINCT "userId")::int FROM "BossTowerLog" WHERE "action" = 'run_end' AND "createdAt" >= ${today}) AS active_players_today,
        (SELECT COALESCE(ROUND(AVG("wpm")), 0)::int FROM "BossTowerLog" WHERE "action" = 'run_end' AND "wpm" > 0) AS avg_wpm,
        (SELECT COALESCE(ROUND(AVG("accuracy")), 100)::int FROM "BossTowerLog" WHERE "action" = 'run_end' AND "wordsCleared" > 0) AS avg_accuracy,
        (SELECT COALESCE(SUM("expEarned"), 0)::bigint FROM "BossTowerLog" WHERE "action" = 'run_end' AND "createdAt" >= ${today}) AS exp_today
    `;

    const heroScoreRows = await prisma.$queryRaw<any[]>`
      SELECT
        COALESCE("bestHeroClass", "heroClass") AS "heroClass",
        COUNT(*)::int AS "playerCount",
        COALESCE(MAX("bestFloor"), 0)::int AS "maxFloor",
        COALESCE(ROUND(AVG("bestFloor")), 0)::int AS "avgFloor",
        COUNT(*) FILTER (WHERE "bestFloor" > 120)::int AS "endlessCount"
      FROM "BossTowerScore"
      GROUP BY 1;
    `;

    const heroLogRows = await prisma.$queryRaw<any[]>`
      SELECT
        "heroClass",
        COUNT(*)::int AS "runCount",
        COALESCE(ROUND(AVG("wpm") FILTER (WHERE "wpm" > 0)), 0)::int AS "avgWpm",
        COALESCE(ROUND(AVG("accuracy") FILTER (WHERE "wordsCleared" > 0)), 100)::int AS "avgAccuracy",
        COUNT(*) FILTER (WHERE "difficulty" = 'hard')::int AS "hardRuns"
      FROM "BossTowerLog"
      WHERE "action" = 'run_end'
      GROUP BY "heroClass";
    `;

    const playerRows = await prisma.$queryRaw<any[]>`
      SELECT
        b."userId",
        b."bestFloor",
        COALESCE(b."bestHeroClass", b."heroClass") AS "bestHeroClass",
        b."heroClass" AS "activeHeroClass",
        b."bestWpm",
        b."difficulty",
        COALESCE(b."gold", 0)::bigint AS "gold",
        COALESCE(b."skillsJson", '{}') AS "skillsJson",
        b."updatedAt",
        u."name",
        u."username",
        u."email",
        u."image",
        COALESCE(agg."totalRuns", 0)::int AS "totalRuns",
        COALESCE(agg."totalBosses", 0)::int AS "totalBosses",
        COALESCE(agg."avgWpm", 0)::int AS "avgWpm",
        COALESCE(agg."avgAcc", 100)::int AS "avgAcc",
        COALESCE(agg."totalExp", 0)::bigint AS "totalExp"
      FROM "BossTowerScore" b
      JOIN "User" u ON b."userId" = u."id"
      LEFT JOIN (
        SELECT
          "userId",
          COUNT(*)::int AS "totalRuns",
          COALESCE(SUM("bossesDefeated"), 0)::int AS "totalBosses",
          COALESCE(ROUND(AVG("wpm") FILTER (WHERE "wpm" > 0)), 0)::int AS "avgWpm",
          COALESCE(ROUND(AVG("accuracy") FILTER (WHERE "wordsCleared" > 0)), 100)::int AS "avgAcc",
          COALESCE(SUM("expEarned"), 0)::bigint AS "totalExp"
        FROM "BossTowerLog"
        WHERE "action" = 'run_end'
        GROUP BY "userId"
      ) agg ON agg."userId" = b."userId"
      ORDER BY b."bestFloor" DESC, b."bestWpm" DESC
      LIMIT 100;
    `;

    const logRows = await prisma.$queryRaw<any[]>`
      SELECT
        l."id",
        l."userId",
        l."action",
        l."floor",
        l."heroClass",
        l."difficulty",
        l."wpm",
        l."accuracy",
        l."wordsCleared",
        l."bossesDefeated",
        l."goldAmount",
        l."expEarned",
        l."detail",
        l."createdAt",
        u."name",
        u."username",
        u."email",
        u."image"
      FROM "BossTowerLog" l
      JOIN "User" u ON l."userId" = u."id"
      WHERE l."action" IN ('run_end', 'unlock_hero')
      ORDER BY l."createdAt" DESC
      LIMIT 100;
    `;

    const s = summaryRows[0] || {};
    const heroScoreMap = new Map<string, any>(heroScoreRows.map((r) => [String(r.heroClass || 'knight'), r]));
    const heroLogMap = new Map<string, any>(heroLogRows.map((r) => [String(r.heroClass || 'knight'), r]));
    const allHeroes = ['knight', 'swordsman', 'archer', 'mage', 'assassin', 'berserker', 'necromancer'];

    const heroStats = allHeroes.map((id) => {
      const sc = heroScoreMap.get(id) || {};
      const lg = heroLogMap.get(id) || {};
      return {
        heroClass: id,
        playerCount: Number(sc.playerCount || 0),
        maxFloor: Number(sc.maxFloor || 0),
        avgFloor: Number(sc.avgFloor || 0),
        endlessCount: Number(sc.endlessCount || 0),
        runCount: Number(lg.runCount || 0),
        avgWpm: Number(lg.avgWpm || 0),
        avgAccuracy: Number(lg.avgAccuracy ?? 100),
        hardRuns: Number(lg.hardRuns || 0)
      };
    });

    return NextResponse.json({
      success: true,
      summary: {
        totalPlayers: Number(s.total_players || 0),
        endlessPlayers: Number(s.endless_players || 0),
        highestFloor: Number(s.highest_floor || 0),
        totalGold: Number(s.total_gold || 0),
        totalRuns: Number(s.total_runs || 0),
        runsToday: Number(s.runs_today || 0),
        hardRunsToday: Number(s.hard_runs_today || 0),
        activePlayersToday: Number(s.active_players_today || 0),
        avgWpm: Number(s.avg_wpm || 0),
        avgAccuracy: Number(s.avg_accuracy ?? 100),
        expToday: Number(s.exp_today || 0)
      },
      heroStats,
      players: playerRows.map((r) => {
        let parsedRaw: any = {};
        try {
          parsedRaw = JSON.parse(r.skillsJson || '{}') || {};
        } catch {
          parsedRaw = {};
        }
        const unlockedSpecials: string[] = Array.isArray(parsedRaw?.unlockedHeroes)
          ? parsedRaw.unlockedHeroes.filter((h: string) => h === 'berserker' || h === 'necromancer')
          : [];
        return {
          userId: r.userId,
          displayName: r.username || r.name || 'User',
          email: r.email,
          image: r.image,
          bestFloor: Number(r.bestFloor || 1),
          heroClass: r.bestHeroClass || 'knight',
          activeHeroClass: r.activeHeroClass || 'knight',
          bestWpm: Number(r.bestWpm || 0),
          difficulty: r.difficulty || 'normal',
          gold: Number(r.gold || 0),
          unlockedSpecials,
          totalRuns: Number(r.totalRuns || 0),
          totalBosses: Number(r.totalBosses || 0),
          avgWpm: Number(r.avgWpm || 0),
          avgAcc: Number(r.avgAcc ?? 100),
          totalExp: Number(r.totalExp || 0),
          updatedAt: r.updatedAt
        };
      }),
      logs: logRows.map((l) => ({
        id: l.id,
        userId: l.userId,
        displayName: l.username || l.name || 'User',
        email: l.email,
        image: l.image,
        action: l.action,
        floor: Number(l.floor || 1),
        heroClass: l.heroClass || 'knight',
        difficulty: l.difficulty || 'normal',
        wpm: Number(l.wpm || 0),
        accuracy: Number(l.accuracy || 100),
        wordsCleared: Number(l.wordsCleared || 0),
        bossesDefeated: Number(l.bossesDefeated || 0),
        goldAmount: Number(l.goldAmount || 0),
        expEarned: Number(l.expEarned || 0),
        detail: l.detail || '',
        createdAt: l.createdAt
      }))
    });
  } catch (error) {
    console.error('[Admin BossTower GET Error]:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
