import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import crypto from 'crypto';
import {
  calculateOldFlatSkillsRefund,
  createDefaultSkillsByHero,
  HERO_SKILL_TREES,
  PASSIVE_MAX_LEVEL,
  sanitizeUnlockedHeroes,
  type HeroClassId,
  type PermanentSkills,
  type SkillKey,
  type SkillsByHero
} from '@/app/(practice)/games/boss-tower/bossData';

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
  columnsEnsured = true;
}

const VALID_HEROES: HeroClassId[] = ['knight', 'swordsman', 'archer', 'mage', 'assassin', 'berserker', 'necromancer'];
const VALID_HERO_SET = new Set<string>(VALID_HEROES);

function sanitizeHeroSkills(hero: HeroClassId, raw: any): PermanentSkills {
  const tree = HERO_SKILL_TREES[hero];
  const maxMap = new Map<SkillKey, number | null>(tree.map((s) => [s.key, s.maxLevel]));
  const clamp = (k: SkillKey) => {
    const val = Math.max(0, Math.floor(Number(raw?.[k]) || 0));
    const maxLv = maxMap.get(k);
    return maxLv !== null && maxLv !== undefined ? Math.min(maxLv, val) : Math.min(999, val);
  };
  return {
    atk: clamp('atk'),
    crit: clamp('crit'),
    slow: clamp('slow'),
    greed: clamp('greed'),
    startShield: clamp('startShield'),
    maxHp: clamp('maxHp'),
    comboMaster: clamp('comboMaster'),
    stunPower: clamp('stunPower'),
    passive: Math.max(0, Math.min(PASSIVE_MAX_LEVEL, Math.floor(Number(raw?.passive) || 0)))
  };
}

function sanitizeSkillsByHero(rawByHero: any): SkillsByHero {
  const base = createDefaultSkillsByHero();
  for (const h of VALID_HEROES) {
    if (rawByHero && typeof rawByHero[h] === 'object') {
      base[h] = sanitizeHeroSkills(h, rawByHero[h]);
    }
  }
  return base;
}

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

    let parsedRaw: any = {};
    try {
      parsedRaw = JSON.parse(row.skillsJson || '{}') || {};
    } catch {
      parsedRaw = {};
    }

    let currentGold = Math.max(0, Number(row.gold) || 0);
    let refundedGold = 0;
    let skillsByHero: SkillsByHero;
    let unlockedHeroes = sanitizeUnlockedHeroes(parsedRaw?.unlockedHeroes);

    // One-time v1 -> v2 migration: refund 100% of old shared skills into Gold and switch to per-hero skills!
    if (parsedRaw && parsedRaw.version === 2 && parsedRaw.byHero) {
      skillsByHero = sanitizeSkillsByHero(parsedRaw.byHero);
    } else {
      refundedGold = calculateOldFlatSkillsRefund(parsedRaw);
      currentGold += refundedGold;
      skillsByHero = createDefaultSkillsByHero();
      const migratedJson = JSON.stringify({
        version: 2,
        refundedV2: true,
        unlockedHeroes,
        byHero: skillsByHero
      });
      await prisma.$executeRaw`
        UPDATE "BossTowerScore"
        SET "gold" = ${currentGold},
            "skillsJson" = ${migratedJson},
            "updatedAt" = NOW()
        WHERE "userId" = ${userId};
      `;
    }

    const activeHero: HeroClassId =
      VALID_HERO_SET.has(row.heroClass) && unlockedHeroes.includes(row.heroClass as HeroClassId)
        ? (row.heroClass as HeroClassId)
        : 'knight';

    return NextResponse.json({
      isLoggedIn: true,
      data: {
        bestFloor: Math.max(0, Number(row.bestFloor) || 0),
        heroClass: activeHero,
        unlockedHeroes,
        gold: currentGold,
        refundedGold,
        skillsByHero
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
    const requestedHero: HeroClassId = VALID_HERO_SET.has(body?.heroClass)
      ? (body.heroClass as HeroClassId)
      : 'knight';

    const unlockedHeroes = sanitizeUnlockedHeroes(body?.unlockedHeroes);
    const heroClass: HeroClassId = unlockedHeroes.includes(requestedHero) ? requestedHero : 'knight';

    const skillsByHero = sanitizeSkillsByHero(body?.skillsByHero);
    const skillsJson = JSON.stringify({
      version: 2,
      refundedV2: true,
      unlockedHeroes,
      byHero: skillsByHero
    });

    const existing = await prisma.$queryRaw<Array<{ id: string; bestFloor: number; gold: number; skillsJson: string }>>`
      SELECT "id", "bestFloor", "gold", "skillsJson"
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
      // Safety guard: never allow a stale client POST to overwrite an unmigrated v1 row without refunding it first!
      let existingParsed: any = {};
      try {
        existingParsed = JSON.parse(existing[0].skillsJson || '{}') || {};
      } catch {
        existingParsed = {};
      }
      const isExistingV2 = Boolean(existingParsed && existingParsed.version === 2 && existingParsed.byHero);
      let finalGold = gold;
      if (!isExistingV2) {
        const v1Refund = calculateOldFlatSkillsRefund(existingParsed);
        const v1Total = Math.max(0, Number(existing[0].gold) || 0) + v1Refund;
        finalGold = Math.max(gold, v1Total);
      }

      // Only /api/boss-tower/leaderboard (with verified WPM > 0) may advance bestFloor.
      // Keeping bestFloor untouched here prevents stale localStorage tabs from undoing admin resets!
      await prisma.$executeRaw`
        UPDATE "BossTowerScore"
        SET "heroClass" = ${heroClass},
            "gold" = ${finalGold},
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
