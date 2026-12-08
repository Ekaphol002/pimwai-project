"use client";

import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  Heart,
  Flame,
  Zap,
  Trophy,
  Volume2,
  VolumeX,
  RefreshCw,
  Coins,
  Store,
  Users,
  HelpCircle,
  Compass,
  Sparkles
} from 'lucide-react';
import Navbar from '@/components/Navbar/Navbar';
import { soundManager } from '@/lib/soundEffects';
import { KeystrokeAntiCheat } from '@/lib/antiCheat';
import { resolveThaiKeyWithCapsLock, subscribeCapsLock } from '@/lib/keyMaps';
import { getEnglishCharFromEvent } from '@/lib/englishWords';
import { calculateRankInfo, getRankMultiplierConfig } from '@/lib/rankUtils';
import BossAvatar from './BossAvatar';
import PixelKnight from './PixelKnight';
import ArenaBackdrop, { getGroundStyleForTier, getBiomeName } from './ArenaBackdrop';
import {
  PixelSkillShopModal,
  PixelGameOverModal,
  PixelHeroSelectModal,
  PixelLeaderboardModal,
  PixelTutorialModal,
  PixelStageWarpModal,
  PixelEndlessBlessingModal,
  type BossLeaderboardEntry
} from './PixelModals';
import {
  getBossForFloor,
  getHeroClassConfig,
  getHeroPassiveStats,
  getHeroSkillMeta,
  getSkillUpgradeCost,
  calculateOldFlatSkillsRefund,
  createDefaultSkillsByHero,
  DEFAULT_SKILLS,
  pickBattleWord,
  playRpgSfx,
  pickRandomEndlessBlessings,
  getEndlessModifierForFloor,
  getEndlessDepthBonusMul,
  MAX_WARP_FLOOR,
  BattleWord,
  EndlessBlessing,
  EndlessBlessingId,
  HeroClassId,
  PermanentSkills,
  SkillsByHero,
  SkillKey,
  WordLengthMode
} from './bossData';

type GamePhase = 'ready' | 'playing' | 'gameover';

interface FloatingDmg {
  id: number;
  text: string;
  isCrit: boolean;
  isGold?: boolean;
  isBlock?: boolean;
  isHurt?: boolean;
  colorClass?: string;
  target?: 'boss' | 'knight';
  xOffset: number;
}

interface SavedMetaData {
  gold: number;
  bestFloor: number;
  skills?: PermanentSkills;
  skillsByHero?: SkillsByHero;
  refundedV2?: boolean;
  heroClass?: HeroClassId;
}

const STORAGE_META_KEY = 'pimwai_boss_tower_guest_v3';
const LEGACY_STORAGE_META_KEY = 'pimwai_boss_tower_meta_v2';
const STORAGE_TUTORIAL_KEY = 'pimwai_boss_tower_tutorial_seen_v1';
const WORDS_PER_ROW = 6;

function toStandardDisplayOrder(text: string): string {
  return text.replace(/(\u0E33)([\u0E48-\u0E4B])/g, '$2$1');
}

function renderThaiWordWithColors(
  word: string,
  currentTypedLen: number,
  currentBuffer: string,
  isGolden: boolean
) {
  const characters = word.split('');
  const clusters: {
    base: { char: string; index: number };
    marks: { char: string; index: number }[];
    fullClusterText: string;
  }[] = [];

  let currentCluster: {
    base: { char: string; index: number };
    marks: { char: string; index: number }[];
    fullClusterText: string;
  } | null = null;
  let currentClusterChars: string[] = [];

  characters.forEach((char, cIdx) => {
    const isMark = /[\u0E31\u0E33-\u0E3A\u0E47-\u0E4E]/.test(char);

    if (isMark && currentCluster) {
      currentClusterChars.push(char);
      currentCluster.marks.push({ char, index: cIdx });
      currentCluster.fullClusterText = currentClusterChars.join('');
    } else {
      if (currentCluster) {
        clusters.push(currentCluster);
      }
      currentClusterChars = [char];
      currentCluster = {
        base: { char, index: cIdx },
        marks: [],
        fullClusterText: char
      };
    }
  });
  if (currentCluster) {
    clusters.push(currentCluster);
  }

  const getColor = (index: number, char: string) => {
    const isTyped = index < currentTypedLen;
    const isCharCorrect = isTyped && currentBuffer[index] === char;
    if (isTyped) {
      return isCharCorrect ? (isGolden ? 'text-amber-500' : 'text-gray-800') : 'text-red-500';
    }
    return isGolden ? 'text-amber-300' : 'text-gray-300';
  };

  return clusters.map((cluster, clIdx) => {
    const allItems = [cluster.base, ...cluster.marks];
    const allColors = allItems.map((item) => getColor(item.index, item.char));
    const displayClusterText = toStandardDisplayOrder(cluster.fullClusterText);

    const allSameColor = allColors.every((c) => c === allColors[0]);
    if (allSameColor) {
      return (
        <span key={clIdx} className={allColors[0]}>
          {displayClusterText}
        </span>
      );
    }

    const numMarks = cluster.marks.length;

    if (numMarks === 1) {
      const isAm = cluster.marks[0].char === 'ำ';
      if (isAm) {
        return (
          <span key={clIdx} className="relative inline-block align-baseline select-none">
            <span className={allColors[1]}>{displayClusterText}</span>
            <span
              className={`absolute left-0 top-0 pointer-events-none select-none ${allColors[0]}`}
              style={{ clipPath: 'polygon(0 35%, 54% 35%, 54% 100%, 0 100%)' }}
            >
              {displayClusterText}
            </span>
          </span>
        );
      }

      return (
        <span key={clIdx} className="relative inline-block align-baseline select-none">
          <span className={allColors[1]}>{displayClusterText}</span>
          <span className={`absolute left-0 top-0 pointer-events-none select-none ${allColors[0]}`}>
            {cluster.base.char}
          </span>
        </span>
      );
    }

    if (numMarks === 2) {
      const color0 = allColors[0];
      const color1 = allColors[1];
      const color2 = allColors[2];
      const isAmAndTone =
        cluster.marks.some((m) => m.char === 'ำ') &&
        cluster.marks.some((m) => /[\u0E48-\u0E4B]/.test(m.char));

      const subCluster0 = cluster.base.char;
      const subCluster1 = isAmAndTone ? displayClusterText : cluster.fullClusterText.slice(0, 2);
      const subCluster2 = displayClusterText;

      const needLayer1 = color1 !== color2;
      const baseColorUnderneath = needLayer1 ? color1 : color2;
      const needLayer0 = isAmAndTone ? color0 !== color2 : color0 !== baseColorUnderneath;

      return (
        <span key={clIdx} className="relative inline-block align-baseline select-none">
          <span className={color2}>{subCluster2}</span>
          {needLayer1 && (
            <span
              className={`absolute left-0 top-0 pointer-events-none select-none ${color1}`}
              style={isAmAndTone ? { clipPath: 'inset(0 35% 81.5% 0)' } : undefined}
            >
              {subCluster1}
            </span>
          )}
          {needLayer0 && (
            <span
              className={`absolute left-0 top-0 pointer-events-none select-none ${color0}`}
              style={isAmAndTone ? { clipPath: 'polygon(0 35%, 54% 35%, 54% 100%, 0 100%)' } : undefined}
            >
              {isAmAndTone ? displayClusterText : subCluster0}
            </span>
          )}
        </span>
      );
    }

    return (
      <span key={clIdx} className={allColors[0]}>
        {displayClusterText}
      </span>
    );
  });
}

function generateRow(
  floor: number,
  language: 'thai' | 'english',
  goldenChance: number,
  wordLengthMode: WordLengthMode = 'normal',
  focusKey?: string,
  count = WORDS_PER_ROW
): BattleWord[] {
  const row: BattleWord[] = [];
  for (let i = 0; i < count; i++) {
    row.push(
      pickBattleWord(
        floor,
        language,
        goldenChance,
        row.map((w) => w.word),
        focusKey,
        wordLengthMode
      )
    );
  }
  return row;
}

export default function BossTowerGamePage() {
  // Settings
  const [language, setLanguage] = useState<'thai' | 'english'>('thai');
  const [difficulty, setDifficulty] = useState<'normal' | 'hard'>('normal');
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(true);

  // Permanent Meta-Progression (persisted in localStorage, NEVER lost on restart/reload!)
  const [isMetaLoaded, setIsMetaLoaded] = useState<boolean>(false);
  const [gold, setGold] = useState<number>(0);
  const [bestFloor, setBestFloor] = useState<number>(0);
  const [skillsByHero, setSkillsByHero] = useState<SkillsByHero>(createDefaultSkillsByHero);
  const [refundNoticeGold, setRefundNoticeGold] = useState<number>(0);
  const [heroClass, setHeroClass] = useState<HeroClassId>('knight');
  const skills = skillsByHero[heroClass] ?? DEFAULT_SKILLS;
  const [isShopOpen, setIsShopOpen] = useState<boolean>(false);
  const [isHeroModalOpen, setIsHeroModalOpen] = useState<boolean>(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState<boolean>(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState<boolean>(false);
  const [isWarpModalOpen, setIsWarpModalOpen] = useState<boolean>(false);
  const [selectedStartFloor, setSelectedStartFloor] = useState<number>(1);
  const [endlessBlessings, setEndlessBlessings] = useState<EndlessBlessingId[]>([]);
  const [pendingBlessingOptions, setPendingBlessingOptions] = useState<EndlessBlessing[] | null>(null);
  const [pendingBlessingChestGold, setPendingBlessingChestGold] = useState<number>(0);
  const [dontShowTutorialAgain, setDontShowTutorialAgain] = useState<boolean>(true);
  const [isSeoExpanded, setIsSeoExpanded] = useState<boolean>(false);
  const [leaderboardEntries, setLeaderboardEntries] = useState<BossLeaderboardEntry[]>([]);
  const [leaderboardMyRank, setLeaderboardMyRank] = useState<number | null>(null);
  const [leaderboardMyEntry, setLeaderboardMyEntry] = useState<BossLeaderboardEntry | null>(null);
  const [leaderboardLoggedIn, setLeaderboardLoggedIn] = useState<boolean>(false);
  const [isLeaderboardLoading, setIsLeaderboardLoading] = useState<boolean>(false);

  // Core Run State
  const [phase, setPhase] = useState<GamePhase>('ready');
  const [floor, setFloor] = useState<number>(1);
  const [bossHp, setBossHp] = useState<number>(110);
  const [bossMaxHp, setBossMaxHp] = useState<number>(110);
  const [bossAttackPct, setBossAttackPct] = useState<number>(0);

  const heroConfig = getHeroClassConfig(heroClass);
  const playerMaxHp = Math.max(2, 5 + skills.maxHp + heroConfig.hpBonus);
  const [playerHp, setPlayerHp] = useState<number>(7);
  const [shields, setShields] = useState<number>(1);

  // 2-Row Typing System (Farm-style cluster checker & smooth caret)
  const [currentRow, setCurrentRow] = useState<BattleWord[]>([]);
  const [nextRow, setNextRow] = useState<BattleWord[]>([]);
  const [activeWordIdx, setActiveWordIdx] = useState<number>(0);
  const [inputBuffer, setInputBuffer] = useState<string>('');
  const [rowStatus, setRowStatus] = useState<('correct' | 'incorrect')[]>([]);
  const [typedWordsHistory, setTypedWordsHistory] = useState<string[]>([]);
  const [rowGen, setRowGen] = useState<number>(0);
  const [exitingRow, setExitingRow] = useState<{
    id: number;
    words: BattleWord[];
    typed: string[];
  } | null>(null);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [isCapsLockOn, setIsCapsLockOn] = useState<boolean>(false);
  const isCapsLockOnRef = useRef<boolean>(false);

  // Run Stats
  const [combo, setCombo] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(0);
  const [totalDamage, setTotalDamage] = useState<number>(0);
  const [runGoldEarned, setRunGoldEarned] = useState<number>(0);
  const [runExpEarned, setRunExpEarned] = useState<number>(0);
  const [expSaveStatus, setExpSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'guest'>('idle');
  const [rankExpMultiplier, setRankExpMultiplier] = useState<number>(1);
  const [wordsCleared, setWordsCleared] = useState<number>(0);
  const [bossesDefeated, setBossesDefeated] = useState<number>(0);
  const [correctChars, setCorrectChars] = useState<number>(0);
  const [totalChars, setTotalChars] = useState<number>(0);
  const [liveWpm, setLiveWpm] = useState<number>(0);

  // Battle Animations & Combat VFX
  const [isKnightDashing, setIsKnightDashing] = useState<boolean>(false);
  const [isKnightMissing, setIsKnightMissing] = useState<boolean>(false);
  const [isCritSlash, setIsCritSlash] = useState<boolean>(false);
  const [isKnightHurt, setIsKnightHurt] = useState<boolean>(false);
  const [isKnightBlocking, setIsKnightBlocking] = useState<boolean>(false);
  const [bossHitAnim, setBossHitAnim] = useState<boolean>(false);
  const [bossDodgeAnim, setBossDodgeAnim] = useState<boolean>(false);
  const [bossAttackAnim, setBossAttackAnim] = useState<boolean>(false);
  const [bossStunnedAnim, setBossStunnedAnim] = useState<boolean>(false);
  const [isArenaShaking, setIsArenaShaking] = useState<boolean>(false);
  const [hurtFlashKey, setHurtFlashKey] = useState<number>(0);
  const [goldPopKey, setGoldPopKey] = useState<number>(0);
  const [bossSpawnKey, setBossSpawnKey] = useState<number>(0);
  const [hitBurst, setHitBurst] = useState<{ id: number; isCrit: boolean } | null>(null);
  const [bossDeathBurst, setBossDeathBurst] = useState<{ id: number } | null>(null);
  const [skillVfx, setSkillVfx] = useState<{
    id: number;
    type: 'counter' | 'cleave' | 'execute' | 'meteor';
  } | null>(null);
  const [twinArrowVfx, setTwinArrowVfx] = useState<{ id: number } | null>(null);
  const [samuraiWaveVfx, setSamuraiWaveVfx] = useState<{ id: number } | null>(null);
  const [isBossBurning, setIsBossBurning] = useState<boolean>(false);
  const [floorClearBanner, setFloorClearBanner] = useState<{
    floor: number;
    gold: number;
    isNewStage: boolean;
  } | null>(null);
  const [floatingDmgs, setFloatingDmgs] = useState<FloatingDmg[]>([]);

  const startTimeRef = useRef<number | null>(null);
  const correctCharsRef = useRef<number>(0);
  const bossAttackMsRef = useRef<number>(0);
  const bossStunPauseUntilRef = useRef<number>(0);
  const shieldsRef = useRef<number>(0);
  const playerHpRef = useRef<number>(5);
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const caretElementRef = useRef<HTMLDivElement>(null);
  const wordElementsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const typedPartRef = useRef<HTMLSpanElement>(null);
  const exitingRowTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentBoss = getBossForFloor(floor, difficulty);
  const endlessMod = getEndlessModifierForFloor(floor);
  const endlessDepth = getEndlessDepthBonusMul(floor);

  // Count stacked Endless Blessings for current run
  const blessingBerserk = endlessBlessings.filter((b) => b === 'berserk_dmg').length;
  const blessingFortune = endlessBlessings.filter((b) => b === 'golden_fortune').length;
  const blessingCrit = endlessBlessings.filter((b) => b === 'eagle_crit').length;
  const blessingSlow = endlessBlessings.filter((b) => b === 'time_freeze').length;
  const blessingStorm = endlessBlessings.filter((b) => b === 'golden_storm').length;

  // Derived Hero-Specific Skill Stats (including Endless Modifiers & Roguelike Blessings!)
  const atkMeta = getHeroSkillMeta(heroClass, 'atk');
  const critMeta = getHeroSkillMeta(heroClass, 'crit');
  const slowMeta = getHeroSkillMeta(heroClass, 'slow');
  const greedMeta = getHeroSkillMeta(heroClass, 'greed');
  const comboMeta = getHeroSkillMeta(heroClass, 'comboMaster');
  const stunMeta = getHeroSkillMeta(heroClass, 'stunPower');

  const passiveStats = getHeroPassiveStats(heroClass, skills.passive ?? 0);
  const baseAtkMul = (1 + skills.atk * (atkMeta.atkPerLv ?? 0.18)) * heroConfig.dmgMul;
  const atkMul = baseAtkMul * (1 + blessingBerserk * 0.35) * (endlessMod?.playerDmgMul ?? 1);
  const critChance = Math.min(
    0.98,
    0.12 + skills.crit * (critMeta.critChancePerLv ?? 0.06) + heroConfig.critChanceBonus + blessingCrit * 0.15
  );
  const critDmgMul =
    1.7 +
    skills.crit * (critMeta.critDmgPerLv ?? 0.15) +
    heroConfig.critDmgBonus +
    (heroClass === 'assassin' ? passiveStats.assassinCritBonus : 0) +
    blessingCrit * 0.5;
  const bossSlowMul = Math.pow(1 + (slowMeta.slowPerLv ?? 0.08), skills.slow) * (1 + blessingSlow * 0.2);
  const baseGoldMul = 1 + skills.greed * (greedMeta.greedPerLv ?? 0.2);
  const goldMul = baseGoldMul * (1 + blessingFortune * 0.6);
  const goldenChance = Math.min(
    0.72,
    heroConfig.goldenChance + skills.stunPower * (stunMeta.goldenPerLv ?? 0.03) + blessingStorm * 0.12 + (endlessMod?.goldenBonus ?? 0)
  );
  const stunPushbackFraction = Math.min(
    0.9,
    (heroConfig.stunPushback + skills.stunPower * (stunMeta.stunPushPerLv ?? 5) + blessingStorm * 8) / 100
  );
  const comboStepPerHit = 0.05 * (1 + skills.comboMaster * (comboMeta.comboPerLv ?? 0.15));
  const comboMaxMul = 2.5 + skills.comboMaster * (comboMeta.comboCapPerLv ?? 0.2);
  const wordLengthMode = heroConfig.wordLengthMode;
  const effectiveBossIntervalMs = Math.round(
    currentBoss.attackIntervalMs * bossSlowMul * (endlessMod?.bossSpeedMul ?? 1)
  );

  // Balanced Exponential / Polynomial Upgrade Costs
  const atkCost = getSkillUpgradeCost('atk', skills.atk);
  const critCost = getSkillUpgradeCost('crit', skills.crit);
  const slowCost = getSkillUpgradeCost('slow', skills.slow);
  const greedCost = getSkillUpgradeCost('greed', skills.greed);
  const shieldCost = getSkillUpgradeCost('startShield', skills.startShield);
  const maxHpCost = getSkillUpgradeCost('maxHp', skills.maxHp);
  const comboCost = getSkillUpgradeCost('comboMaster', skills.comboMaster);
  const stunCost = getSkillUpgradeCost('stunPower', skills.stunPower);
  const passiveCost = getSkillUpgradeCost('passive', skills.passive ?? 0);

  const isAccountLoggedInRef = useRef<boolean>(false);
  const isAccountLoadedRef = useRef<boolean>(false);
  const saveAccountTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const antiCheatRef = useRef<KeystrokeAntiCheat>(new KeystrokeAntiCheat());
  const botDetectedRef = useRef<boolean>(false);
  const [botWarningReason, setBotWarningReason] = useState<string | null>(null);
  const bossHpRef = useRef<number>(bossHp);
  const bossMaxHpRef = useRef<number>(bossMaxHp);
  const mageBurnTicksRef = useRef<number>(0);
  const mageBurnDmgRef = useRef<number>(0);
  const lastBurnTickRef = useRef<number>(0);

  useEffect(() => {
    bossHpRef.current = bossHp;
    bossMaxHpRef.current = bossMaxHp;
  }, [bossHp, bossMaxHp]);

  // 1. Load Permanent Save from localStorage first, then sync with Account DB (/api/boss-tower/save)
  useEffect(() => {
    let localGold = 0;
    let localBest = 0;
    let localSkillsByHero: SkillsByHero = createDefaultSkillsByHero();
    let localHero: HeroClassId = 'knight';
    let localRefund = 0;
    const validHeroes: HeroClassId[] = ['knight', 'swordsman', 'archer', 'mage', 'assassin'];

    const sanitizeByHero = (raw: any): SkillsByHero => {
      const base = createDefaultSkillsByHero();
      for (const h of validHeroes) {
        if (raw && typeof raw[h] === 'object') {
          base[h] = {
            atk: Math.max(0, Number(raw[h].atk) || 0),
            crit: Math.max(0, Number(raw[h].crit) || 0),
            slow: Math.max(0, Number(raw[h].slow) || 0),
            greed: Math.max(0, Number(raw[h].greed) || 0),
            startShield: Math.max(0, Number(raw[h].startShield) || 0),
            maxHp: Math.max(0, Number(raw[h].maxHp) || 0),
            comboMaster: Math.max(0, Number(raw[h].comboMaster) || 0),
            stunPower: Math.max(0, Number(raw[h].stunPower) || 0),
            passive: Math.max(0, Math.min(5, Number(raw[h].passive) || 0))
          };
        }
      }
      return base;
    };

    try {
      // Remove legacy shared localStorage key that previously leaked logged-in account progress after logout
      localStorage.removeItem(LEGACY_STORAGE_META_KEY);
      const raw = localStorage.getItem(STORAGE_META_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedMetaData>;
        localHero = parsed.heroClass && validHeroes.includes(parsed.heroClass) ? parsed.heroClass : 'knight';
        localGold = Math.max(0, Number(parsed.gold) || 0);
        localBest = Math.max(0, Number(parsed.bestFloor) || 0);

        if (parsed.skillsByHero && parsed.refundedV2) {
          localSkillsByHero = sanitizeByHero(parsed.skillsByHero);
        } else if (parsed.skills) {
          // One-time local refund of old shared skills -> 100% Gold back!
          localRefund = calculateOldFlatSkillsRefund(parsed.skills as unknown as Record<string, unknown>);
          localGold += localRefund;
          localSkillsByHero = createDefaultSkillsByHero();
        }

        const activeHeroSkills = localSkillsByHero[localHero];
        const loadedHeroCfg = getHeroClassConfig(localHero);
        setGold(localGold);
        setBestFloor(localBest);
        setSkillsByHero(localSkillsByHero);
        setHeroClass(localHero);
        if (localRefund > 0) setRefundNoticeGold(localRefund);
        setPlayerHp(Math.max(2, 5 + activeHeroSkills.maxHp + loadedHeroCfg.hpBonus));
        setShields(activeHeroSkills.startShield + loadedHeroCfg.shieldBonus);
      }
      if (!localStorage.getItem(STORAGE_TUTORIAL_KEY)) {
        setIsTutorialOpen(true);
      }
    } catch {
      // ignore
    } finally {
      setIsMetaLoaded(true);
    }

    // Load account cloud save from DB if logged in (100% server-authoritative, never cached in guest localStorage)
    fetch('/api/boss-tower/save', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((resData) => {
        if (!resData) return;
        isAccountLoggedInRef.current = Boolean(resData.isLoggedIn);
        if (resData.isLoggedIn && resData.data) {
          const srv = resData.data;
          const srvByHero = sanitizeByHero(srv.skillsByHero);
          const srvGold = Math.max(0, Number(srv.gold) || 0);
          const srvRefund = Math.max(0, Number(srv.refundedGold) || 0);
          const srvBest = Math.max(0, Number(srv.bestFloor) || 0);
          const srvHero: HeroClassId = validHeroes.includes(srv.heroClass) ? srv.heroClass : 'knight';

          if (srvRefund > 0) {
            setRefundNoticeGold(srvRefund);
          }

          const activeSkills = srvByHero[srvHero];
          const heroCfg = getHeroClassConfig(srvHero);
          setGold(srvGold);
          setBestFloor(srvBest);
          setSkillsByHero(srvByHero);
          setHeroClass(srvHero);
          setPlayerHp(Math.max(2, 5 + activeSkills.maxHp + heroCfg.hpBonus));
          setShields(activeSkills.startShield + heroCfg.shieldBonus);
          try {
            localStorage.removeItem(STORAGE_META_KEY);
          } catch {
            // ignore
          }
        } else if (resData.isLoggedIn && !resData.data && (localGold > 0 || localBest > 0)) {
          fetch('/api/boss-tower/save', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              gold: localGold,
              bestFloor: Math.max(1, localBest),
              heroClass: localHero,
              skillsByHero: localSkillsByHero
            })
          }).catch(() => {});
          try {
            localStorage.removeItem(STORAGE_META_KEY);
          } catch {
            // ignore
          }
        }
        isAccountLoadedRef.current = true;
      })
      .catch(() => {
        isAccountLoadedRef.current = true;
      });
  }, []);

  // Fetch user's current Rank EXP Multiplier (same formula as Farm Mode: 1.0x at Rank 1 -> up to 18.0x at Rank 7!)
  useEffect(() => {
    fetch('/api/user/profile', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && data?.user) {
          const isTop10 = Number(data.user.rank) >= 7;
          const rankInfo = calculateRankInfo(Number(data.user.currentExp) || 0, isTop10);
          const multCfg = getRankMultiplierConfig(rankInfo.rank, rankInfo.stars);
          setRankExpMultiplier(multCfg.totalBaseMultiplier);
        }
      })
      .catch(() => {});
  }, []);

  // 2. Auto-save Permanent Meta Data:
  //    - Logged-in account -> Cloud DB ONLY (/api/boss-tower/save), never written to guest localStorage
  //    - Guest (logged out) -> Guest localStorage ONLY (pimwai_boss_tower_guest_v3)
  useEffect(() => {
    if (!isMetaLoaded || !isAccountLoadedRef.current) return;

    if (isAccountLoggedInRef.current) {
      if (saveAccountTimerRef.current) clearTimeout(saveAccountTimerRef.current);
      saveAccountTimerRef.current = setTimeout(() => {
        fetch('/api/boss-tower/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            gold,
            bestFloor: Math.max(1, bestFloor),
            heroClass,
            skillsByHero
          })
        }).catch(() => {});
      }, 900);
      return;
    }

    try {
      const payload: SavedMetaData = {
        gold,
        bestFloor,
        skillsByHero,
        refundedV2: true,
        heroClass
      };
      localStorage.setItem(STORAGE_META_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
  }, [gold, bestFloor, skillsByHero, heroClass, isMetaLoaded]);

  const spawnFloatingText = useCallback(
    (
      text: string,
      isCrit: boolean,
      isGold = false,
      options?: { target?: 'boss' | 'knight'; isBlock?: boolean; isHurt?: boolean; colorClass?: string }
    ) => {
      const id = Date.now() + Math.random();
      const target = options?.target ?? 'boss';
      setFloatingDmgs((prev) => {
        const sameTarget = prev.filter((item) => (item.target ?? 'boss') === target).slice(-4);
        const otherTarget = prev.filter((item) => (item.target ?? 'boss') !== target);
        return [
          ...otherTarget,
          ...sameTarget,
          {
            id,
            text,
            isCrit,
            isGold,
            isBlock: options?.isBlock,
            isHurt: options?.isHurt,
            colorClass: options?.colorClass,
            target,
            xOffset: 0
          }
        ];
      });
      setTimeout(() => {
        setFloatingDmgs((prev) => prev.filter((item) => item.id !== id));
      }, 1150);
    },
    []
  );

  // Reset ONLY the current run (Gold & Skills stay 100% intact! Supports Stage Warp up to Floor 121)
  const resetRun = useCallback((
    nextLang: 'thai' | 'english' = language,
    nextDiff: 'normal' | 'hard' = difficulty,
    overrideSkills: PermanentSkills = skills,
    overrideHero: HeroClassId = heroClass,
    overrideStartFloor?: number
  ) => {
    const heroCfg = getHeroClassConfig(overrideHero);
    const desiredStart = overrideStartFloor ?? selectedStartFloor;
    const startFl = Math.max(1, Math.min(MAX_WARP_FLOOR, Math.floor(desiredStart || 1)));
    const bossStart = getBossForFloor(startFl, nextDiff);
    setFloor(startFl);
    setBossHp(bossStart.maxHp);
    setBossMaxHp(bossStart.maxHp);
    bossHpRef.current = bossStart.maxHp;
    bossMaxHpRef.current = bossStart.maxHp;
    setBossAttackPct(0);
    bossAttackMsRef.current = 0;
    bossStunPauseUntilRef.current = 0;

    setPlayerHp(Math.max(2, 5 + overrideSkills.maxHp + heroCfg.hpBonus));
    setShields(overrideSkills.startShield + heroCfg.shieldBonus + (startFl >= 121 ? 1 : 0));

    const effectiveGolden = Math.min(0.6, heroCfg.goldenChance + overrideSkills.stunPower * 0.03);
    setCurrentRow(generateRow(startFl, nextLang, effectiveGolden, heroCfg.wordLengthMode));
    setNextRow(generateRow(startFl, nextLang, effectiveGolden, heroCfg.wordLengthMode));
    setActiveWordIdx(0);
    setInputBuffer('');
    setRowStatus([]);
    setTypedWordsHistory([]);
    setRowGen(0);
    setExitingRow(null);
    setIsTyping(false);

    setCombo(0);
    setMaxCombo(0);
    setTotalDamage(0);
    setRunGoldEarned(0);
    setRunExpEarned(0);
    setExpSaveStatus('idle');
    setWordsCleared(0);
    setBossesDefeated(0);
    setCorrectChars(0);
    setTotalChars(0);
    correctCharsRef.current = 0;
    setLiveWpm(0);
    startTimeRef.current = null;
    setFloatingDmgs([]);
    setFloorClearBanner(null);
    antiCheatRef.current.reset();
    botDetectedRef.current = false;
    setBotWarningReason(null);
    mageBurnTicksRef.current = 0;
    mageBurnDmgRef.current = 0;
    lastBurnTickRef.current = 0;
    setIsBossBurning(false);
    setSkillVfx(null);
    setTwinArrowVfx(null);
    setSamuraiWaveVfx(null);
    setEndlessBlessings([]);
    setPendingBlessingChestGold(0);
    setPendingBlessingOptions(null);
    setPhase('ready');
  }, [language, difficulty, skills, heroClass, selectedStartFloor]);

  const handlePickEndlessBlessing = useCallback(
    (blessing: EndlessBlessing) => {
      setEndlessBlessings((prev) => [...prev, blessing.id]);
      const blessingColorMap: Record<EndlessBlessing['iconType'], string> = {
        sword: 'text-rose-400',
        coin: 'text-emerald-300',
        heart: 'text-indigo-300',
        crit: 'text-amber-300',
        slow: 'text-sky-300',
        stun: 'text-violet-300'
      };
      const colorClass = blessingColorMap[blessing.iconType] ?? 'text-amber-300';

      if (blessing.id === 'aegis_restore') {
        const nextHp = playerHpRef.current + 2;
        playerHpRef.current = nextHp;
        setPlayerHp(nextHp);
        const nextSh = shieldsRef.current + 2;
        shieldsRef.current = nextSh;
        setShields(nextSh);
        spawnFloatingText('+2 ♥ +2 โล่', false, false, { target: 'knight', colorClass });
      } else {
        spawnFloatingText(blessing.tag, true, true, { target: 'knight', colorClass });
      }
      if (sfxEnabled) playRpgSfx('victory');
      setPendingBlessingOptions(null);
      setPendingBlessingChestGold(0);
      bossStunPauseUntilRef.current = Date.now() + 900;
    },
    [sfxEnabled, spawnFloatingText]
  );

  const handleSelectStartFloor = useCallback(
    (startFl: number) => {
      const maxUnlockedWarp =
        bestFloor >= 120 ? MAX_WARP_FLOOR : Math.min(MAX_WARP_FLOOR, Math.floor(bestFloor / 10) * 10 + 1);
      const clamped = Math.max(1, Math.min(maxUnlockedWarp, startFl));
      setSelectedStartFloor(clamped);
      resetRun(language, difficulty, skills, heroClass, clamped);
    },
    [bestFloor, language, difficulty, skills, heroClass, resetRun]
  );

  useEffect(() => {
    if (!isMetaLoaded) return;
    resetRun(language, difficulty, skills, heroClass);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, difficulty, heroClass, isMetaLoaded]);

  const logBossTowerEvent = useCallback(
    (payload: {
      action: 'run_end' | 'upgrade_skill' | 'change_hero';
      floor?: number;
      heroClass?: HeroClassId;
      wpm?: number;
      accuracy?: number;
      wordsCleared?: number;
      bossesDefeated?: number;
      goldAmount?: number;
      expEarned?: number;
      detail: string;
    }) => {
      fetch('/api/boss-tower/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: payload.action,
          floor: payload.floor ?? floor,
          heroClass: payload.heroClass ?? heroClass,
          difficulty,
          wpm: payload.wpm ?? liveWpm,
          accuracy: payload.accuracy ?? 100,
          wordsCleared: payload.wordsCleared ?? 0,
          bossesDefeated: payload.bossesDefeated ?? 0,
          goldAmount: payload.goldAmount ?? 0,
          expEarned: payload.expEarned ?? 0,
          detail: payload.detail
        })
      }).catch(() => {});
    },
    [floor, heroClass, difficulty, liveWpm]
  );

  // Buy Permanent Skill for the currently selected Hero (only allowed before starting a run or on gameover!)
  const buySkill = (type: SkillKey) => {
    if (phase === 'playing') return;

    const meta = getHeroSkillMeta(heroClass, type);
    const currentLv = skills[type];
    const cost = getSkillUpgradeCost(type, currentLv);
    const underCap = meta.maxLevel === null || currentLv < meta.maxLevel;
    if (!underCap || gold < cost) return;

    const nextLevel = currentLv + 1;
    const nextHeroSkills: PermanentSkills = { ...skills, [type]: nextLevel };
    setGold((g) => g - cost);
    setSkillsByHero((prev) => ({
      ...prev,
      [heroClass]: nextHeroSkills
    }));
    if (phase === 'ready') {
      setPlayerHp(Math.max(2, 5 + nextHeroSkills.maxHp + heroConfig.hpBonus));
      setShields(nextHeroSkills.startShield + heroConfig.shieldBonus);
    }
    if (sfxEnabled) playRpgSfx('shield_block');

    logBossTowerEvent({
      action: 'upgrade_skill',
      goldAmount: -cost,
      detail: `[${heroConfig.name}] อัปเกรด ${meta.name} เป็น Lv.${nextLevel} (-${cost.toLocaleString()}G)`
    });
  };

  const fetchLeaderboard = useCallback(async () => {
    setIsLeaderboardLoading(true);
    try {
      const res = await fetch('/api/boss-tower/leaderboard', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setLeaderboardEntries(Array.isArray(data.leaderboard) ? data.leaderboard : []);
        setLeaderboardMyRank(typeof data.myRank === 'number' ? data.myRank : null);
        setLeaderboardMyEntry(data.myEntry ?? null);
        setLeaderboardLoggedIn(Boolean(data.isLoggedIn));
      }
    } catch {
      // ignore network errors silently
    } finally {
      setIsLeaderboardLoading(false);
    }
  }, []);

  const submitLeaderboardScore = useCallback(
    async (reachedFloor: number, wpmVal: number) => {
      if (reachedFloor < 1 || botDetectedRef.current) return;
      try {
        await fetch('/api/boss-tower/leaderboard', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            floor: reachedFloor,
            heroClass,
            wpm: wpmVal,
            difficulty,
            keyTelemetry: antiCheatRef.current.evaluate()
          })
        });
      } catch {
        // ignore network errors silently
      }
    },
    [heroClass, difficulty]
  );

  const closeTutorial = useCallback(() => {
    setIsTutorialOpen(false);
    try {
      if (dontShowTutorialAgain) {
        localStorage.setItem(STORAGE_TUTORIAL_KEY, '1');
      } else {
        localStorage.removeItem(STORAGE_TUTORIAL_KEY);
      }
    } catch {
      // ignore
    }
  }, [dontShowTutorialAgain]);

  const openLeaderboard = useCallback(async () => {
    setIsLeaderboardOpen(true);
    setIsLeaderboardLoading(true);
    if (bestFloor > 0) {
      await submitLeaderboardScore(bestFloor, liveWpm);
    }
    await fetchLeaderboard();
  }, [bestFloor, liveWpm, submitLeaderboardScore, fetchLeaderboard]);

  const triggerGameOver = useCallback((reachedFloor: number) => {
    setPhase('gameover');
    if (sfxEnabled) playRpgSfx('defeat');
    setBestFloor((prev) => Math.max(prev, reachedFloor));
    submitLeaderboardScore(reachedFloor, liveWpm);

    // Balanced Rank EXP based on real words typed + accuracy + stage bosses cleared × User's Rank Multiplier!
    const accPct = totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 100;
    const accMul = 0.6 + (accPct / 100) * 0.4;
    const diffExpMul = difficulty === 'hard' ? 1.35 : 1.0;
    const endlessExpBonus = endlessDepth.expMul * (endlessMod?.expMul ?? 1);
    const stageClearBonus = Math.floor(bossesDefeated / 10) * 25;
    const baseExp = wordsCleared * 8 * accMul + stageClearBonus;
    const earnedExp =
      wordsCleared > 0
        ? Math.max(5, Math.round(baseExp * diffExpMul * endlessExpBonus * rankExpMultiplier))
        : 0;

    setRunExpEarned(earnedExp);

    logBossTowerEvent({
      action: 'run_end',
      floor: reachedFloor,
      wpm: liveWpm,
      accuracy: accPct,
      wordsCleared,
      bossesDefeated,
      goldAmount: runGoldEarned,
      expEarned: earnedExp,
      detail: `จบรอบที่ชั้น ${reachedFloor} (พ่ายแพ้ให้ ${currentBoss.name})`
    });

    if (earnedExp > 0 && !botDetectedRef.current) {
      const elapsedSec = startTimeRef.current
        ? Math.max(1, Math.min(3600, Math.round((Date.now() - startTimeRef.current) / 1000)))
        : 1;
      setExpSaveStatus('saving');
      fetch('/api/farm/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expEarned: earnedExp,
          sessionExp: earnedExp,
          wpm: liveWpm,
          accuracy: accPct,
          wordsCount: wordsCleared,
          sessionWords: wordsCleared,
          timeSpentSeconds: elapsedSec,
          sessionDuration: elapsedSec,
          isFinalSession: true,
          roundId: `boss-tower-${Date.now()}`,
          keyTelemetry: antiCheatRef.current.evaluate()
        })
      })
        .then(async (res) => {
          if (res.status === 401) {
            setExpSaveStatus('guest');
            return;
          }
          if (res.ok) {
            const data = await res.json();
            if (typeof data?.questBonusXp === 'number' && data.questBonusXp > 0) {
              setRunExpEarned((prev) => prev + data.questBonusXp);
            }
            if (data?.updatedUser) {
              const isTop10 = Number(data.updatedUser.rank) >= 7;
              const nextInfo = calculateRankInfo(Number(data.updatedUser.currentExp) || 0, isTop10);
              setRankExpMultiplier(getRankMultiplierConfig(nextInfo.rank, nextInfo.stars).totalBaseMultiplier);
            }
            setExpSaveStatus('saved');
          } else {
            setExpSaveStatus('idle');
          }
        })
        .catch(() => setExpSaveStatus('idle'));
    } else {
      setExpSaveStatus('idle');
    }
  }, [sfxEnabled, submitLeaderboardScore, liveWpm, totalChars, correctChars, difficulty, bossesDefeated, wordsCleared, rankExpMultiplier, runGoldEarned, currentBoss.name, logBossTowerEvent]);

  // Keep refs in sync with live shields & playerHp to prevent StrictMode double side-effects
  useEffect(() => {
    shieldsRef.current = shields;
  }, [shields]);

  useEffect(() => {
    playerHpRef.current = playerHp;
  }, [playerHp]);

  // Shared Boss Defeat + Floor Advance handler (supports normal hits, Knight Counter, and Mage Burn!)
  const defeatCurrentBoss = useCallback(
    (goldDelayMs: number = 220) => {
      const endlessGoldBonus = endlessDepth.goldMul * (endlessMod?.goldMul ?? 1);
      const diffGoldMul = difficulty === 'hard' ? 1.35 : 1.0;
      const assassinLootMul = heroClass === 'assassin' ? 1 + passiveStats.assassinKillGoldBonus : 1;
      const rewardGold = Math.round(
        (35 + floor * 12) * goldMul * diffGoldMul * assassinLootMul * (currentBoss.isStageBoss ? 1.5 : 1) * endlessGoldBonus
      );
      setGold((g) => g + rewardGold);
      setGoldPopKey((k) => k + 1);
      setRunGoldEarned((rg) => rg + rewardGold);
      setBossesDefeated((prev) => prev + 1);
      setBestFloor((prev) => {
        const nextBest = Math.max(prev, floor);
        if (floor > prev && (floor % 5 === 0 || floor >= 120)) {
          submitLeaderboardScore(floor, liveWpm);
        }
        return nextBest;
      });
      if (sfxEnabled) playRpgSfx('victory');

      // 🛡️ Knight Signature Passive: Auto-Shield Regen (+1 Shield every 3 floors, or every 2 floors at Lv.4+!)
      if (heroClass === 'knight' && floor % passiveStats.knightShieldEveryFloors === 0) {
        const maxShieldCap = Math.max(1, skills.startShield + heroConfig.shieldBonus);
        if (shieldsRef.current < maxShieldCap) {
          const nextSh = Math.min(maxShieldCap, shieldsRef.current + 1);
          shieldsRef.current = nextSh;
          setShields(nextSh);
          setTimeout(() => {
            spawnFloatingText('SHIELD +1', false, false, { target: 'knight', isBlock: true });
          }, 180);
        }
      }

      const deathId = Date.now() + Math.random();
      setBossDeathBurst({ id: deathId });
      setIsArenaShaking(true);
      setTimeout(() => setIsArenaShaking(false), 280);
      setTimeout(() => {
        setBossDeathBurst((cur) => (cur?.id === deathId ? null : cur));
      }, 740);

      setTimeout(() => {
        spawnFloatingText(`+${rewardGold.toLocaleString()}G`, false, true);
      }, goldDelayMs);

      setFloorClearBanner({
        floor,
        gold: rewardGold,
        isNewStage: floor % 10 === 0
      });
      setTimeout(() => setFloorClearBanner(null), 1500);

      const nextFloor = floor + 1;
      const nextBoss = getBossForFloor(nextFloor, difficulty);
      setFloor(nextFloor);
      setBossSpawnKey((k) => k + 1);
      setBossMaxHp(nextBoss.maxHp);
      setBossHp(nextBoss.maxHp);
      bossMaxHpRef.current = nextBoss.maxHp;
      bossHpRef.current = nextBoss.maxHp;
      bossAttackMsRef.current = 0;
      setBossAttackPct(0);
      bossStunPauseUntilRef.current = Date.now() + 700;
      mageBurnTicksRef.current = 0;
      mageBurnDmgRef.current = 0;
      setIsBossBurning(false);

      // ✨ Endless Mode Milestone: Entering Floor 121, clearing Floor 121 after warp (first blessing),
      // OR clearing every 10 Endless floors (130, 140, 150...) awards a Bonus Chest + 1 Shield + 3-Choice Endless Blessing!
      if (nextFloor === 121 || (floor === 121 && endlessBlessings.length === 0) || (floor >= 130 && floor % 10 === 0)) {
        const chestGold = Math.round((400 + floor * 25) * goldMul * diffGoldMul);
        setGold((g) => g + chestGold);
        setRunGoldEarned((rg) => rg + chestGold);
        const nextSh = shieldsRef.current + 1;
        shieldsRef.current = nextSh;
        setShields(nextSh);
        setPendingBlessingChestGold(chestGold);
        setPendingBlessingOptions(pickRandomEndlessBlessings(3));
      }
    },
    [
      endlessDepth.goldMul,
      endlessMod?.goldMul,
      endlessBlessings.length,
      currentBoss.isStageBoss,
      floor,
      goldMul,
      submitLeaderboardScore,
      liveWpm,
      sfxEnabled,
      heroClass,
      skills.startShield,
      heroConfig.shieldBonus,
      spawnFloatingText,
      difficulty
    ]
  );

  // Boss Attack Gauge Loop + Mage Burn DoT Tick
  useEffect(() => {
    if (
      phase !== 'playing' ||
      isShopOpen ||
      isHeroModalOpen ||
      isLeaderboardOpen ||
      isTutorialOpen ||
      isWarpModalOpen ||
      Boolean(pendingBlessingOptions)
    )
      return;

    let lastTick = Date.now();
    const interval = setInterval(() => {
      const now = Date.now();
      const dt = Math.min(200, now - lastTick);
      lastTick = now;

      if (startTimeRef.current && correctCharsRef.current > 0) {
        const elapsedMin = Math.max(0.05, (now - startTimeRef.current) / 60000);
        const charsPerWord = language === 'thai' ? 4 : 5;
        setLiveWpm(Math.round((correctCharsRef.current / charsPerWord) / elapsedMin));
      }

      if (now < bossStunPauseUntilRef.current) return;

      // 🔮 Mage Signature Passive: Arcane Burn DoT (ticks every 1s for 4s)
      if (
        heroClass === 'mage' &&
        mageBurnTicksRef.current > 0 &&
        bossHpRef.current > 0 &&
        now - lastBurnTickRef.current >= 1000
      ) {
        lastBurnTickRef.current = now;
        mageBurnTicksRef.current -= 1;
        if (mageBurnTicksRef.current <= 0) {
          setIsBossBurning(false);
        }
        const burnDmg = Math.max(8, mageBurnDmgRef.current);
        setTotalDamage((prev) => prev + burnDmg);
        setBossHitAnim(true);
        spawnFloatingText(`BURN -${burnDmg}`, false);
        setTimeout(() => setBossHitAnim(false), 140);

        const nextBurnHp = Math.max(0, bossHpRef.current - burnDmg);
        bossHpRef.current = nextBurnHp;
        if (nextBurnHp <= 0) {
          defeatCurrentBoss(200);
          return;
        } else {
          setBossHp(nextBurnHp);
        }
      }

      bossAttackMsRef.current += dt;
      const pct = Math.min(100, (bossAttackMsRef.current / effectiveBossIntervalMs) * 100);
      setBossAttackPct(pct);

      if (bossAttackMsRef.current >= effectiveBossIntervalMs) {
        bossAttackMsRef.current = 0;
        setBossAttackPct(0);
        setBossAttackAnim(true);
        setTimeout(() => setBossAttackAnim(false), 320);

        if (shieldsRef.current > 0) {
          const nextShields = shieldsRef.current - 1;
          shieldsRef.current = nextShields;
          setShields(nextShields);
          if (sfxEnabled) playRpgSfx('shield_block');
          setIsKnightBlocking(true);
          setTimeout(() => setIsKnightBlocking(false), 480);
          spawnFloatingText('BLOCKED!', false, false, { target: 'knight', isBlock: true });

          // 🛡️ Knight Signature Passive: Aegis Counter — reflect scaled % of Boss Max HP!
          if (heroClass === 'knight' && bossHpRef.current > 0) {
            const reflectRatio = currentBoss.isStageBoss
              ? passiveStats.knightReflectBoss
              : passiveStats.knightReflectNormal;
            const counterDmg = Math.max(20, Math.round(bossMaxHpRef.current * reflectRatio));
            setTotalDamage((prev) => prev + counterDmg);
            setBossHitAnim(true);
            const burstId = Date.now() + Math.random();
            setHitBurst({ id: burstId, isCrit: true });
            setSkillVfx({ id: burstId, type: 'counter' });
            setTimeout(() => {
              setHitBurst((cur) => (cur?.id === burstId ? null : cur));
              setSkillVfx((cur) => (cur?.id === burstId ? null : cur));
              setBossHitAnim(false);
            }, 340);
            spawnFloatingText(`COUNTER -${counterDmg}!`, true);

            const nextCounterHp = Math.max(0, bossHpRef.current - counterDmg);
            bossHpRef.current = nextCounterHp;
            if (nextCounterHp <= 0) {
              defeatCurrentBoss(260);
            } else {
              setBossHp(nextCounterHp);
            }
          }
        } else {
          if (sfxEnabled) playRpgSfx('boss_attack');
          setIsKnightHurt(true);
          setIsArenaShaking(true);
          setTimeout(() => setIsArenaShaking(false), 280);
          setHurtFlashKey((k) => k + 1);
          spawnFloatingText('-1 ♥', false, false, { target: 'knight', isHurt: true });
          setTimeout(() => setIsKnightHurt(false), 360);
          setCombo(0);

          const nextHp = Math.max(0, playerHpRef.current - 1);
          playerHpRef.current = nextHp;
          setPlayerHp(nextHp);
          if (nextHp <= 0) {
            triggerGameOver(floor);
          }
        }
      }
    }, 60);

    return () => clearInterval(interval);
  }, [phase, isShopOpen, isHeroModalOpen, isLeaderboardOpen, isTutorialOpen, isWarpModalOpen, pendingBlessingOptions, effectiveBossIntervalMs, language, floor, sfxEnabled, heroClass, currentBoss.isStageBoss, spawnFloatingText, triggerGameOver, defeatCurrentBoss]);

  useEffect(() => {
    const unsubscribe = subscribeCapsLock((isOn) => {
      setIsCapsLockOn(isOn);
      isCapsLockOnRef.current = isOn;
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (language === 'english') {
      setInputBuffer((prev) => (prev ? (isCapsLockOn ? prev.toUpperCase() : prev.toLowerCase()) : prev));
    }
  }, [isCapsLockOn, language]);

  useEffect(() => {
    const handleMouseMove = () => setIsTyping(false);
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const updateCaretPosition = useCallback(() => {
    const currentWordEl = wordElementsRef.current[activeWordIdx];
    if (!currentWordEl || !caretElementRef.current) return;

    let typedWidth = 0;
    if (typedPartRef.current) {
      typedWidth = typedPartRef.current.getBoundingClientRect().width;
    }

    const left = currentWordEl.offsetLeft + typedWidth;
    const top = currentWordEl.offsetTop + 4;
    const height = Math.max(26, currentWordEl.offsetHeight - 8);

    caretElementRef.current.style.height = `${height}px`;
    caretElementRef.current.style.transform = `translate3d(${left}px, ${top}px, 0)`;
  }, [activeWordIdx]);

  useLayoutEffect(() => {
    updateCaretPosition();
  }, [inputBuffer, activeWordIdx, currentRow, isCapsLockOn, updateCaretPosition]);

  useEffect(() => {
    const handleResize = () => updateCaretPosition();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [updateCaretPosition]);

  // Submit word on Spacebar -> Knight dashes across to hit Boss!
  const submitCurrentWord = useCallback(() => {
    const activeItem = currentRow[activeWordIdx];
    if (!activeItem || inputBuffer.length === 0) return;

    const targetWord =
      language === 'english' && isCapsLockOnRef.current
        ? activeItem.word.toUpperCase()
        : activeItem.word;

    const isExactMatch = inputBuffer === targetWord;

    setTypedWordsHistory((prev) => {
      const next = [...prev];
      next[activeWordIdx] = inputBuffer;
      return next;
    });

    if (isExactMatch) {
      let nextCombo = combo + 1;
      setWordsCleared((prev) => prev + 1);
      setRowStatus((prev) => [...prev, 'correct']);

      const comboMul = Math.min(comboMaxMul, 1 + nextCombo * comboStepPerHit);
      const isCrit = activeItem.isGolden || Math.random() < critChance;
      const baseDmg = Math.max(14, activeItem.word.length * 6);
      let finalDmg = Math.max(12, Math.round(baseDmg * atkMul * comboMul * (isCrit ? critDmgMul : 1)));

      // === CLASS SIGNATURE SKILLS ===
      let isSwordsmanCleave = false;
      let isSwordsmanExecute = false;
      let isArcherTwinShot = false;
      let archerTwinBonusDmg = 0;
      let isMageMeteor = false;

      // ⚔️ Samurai: Double Slash (every 4th combo) + Execute (if hit leaves Boss <= executePct -> instant kill!)
      if (heroClass === 'swordsman') {
        if (nextCombo % 4 === 0) {
          isSwordsmanCleave = true;
          finalDmg = Math.round(finalDmg * passiveStats.samuraiDoubleMul);
        }
        const remainingAfterHit = bossHp - finalDmg;
        if (
          bossHp > 0 &&
          remainingAfterHit > 0 &&
          remainingAfterHit / Math.max(1, bossMaxHp) <= passiveStats.samuraiExecutePct
        ) {
          isSwordsmanExecute = true;
          finalDmg = bossHp;
        }
      }

      // 🏹 Archer: Piercing Arrow (combo >= 15 adds scaled % remaining Boss HP) + Twin Shot
      if (heroClass === 'archer') {
        if (nextCombo >= 15 && bossHp > 0) {
          finalDmg += Math.max(10, Math.round(bossHp * passiveStats.archerPiercePct));
        }
        if (nextCombo % 5 === 0 || Math.random() < passiveStats.archerTwinChance) {
          isArcherTwinShot = true;
          archerTwinBonusDmg = Math.max(10, Math.round(finalDmg * passiveStats.archerTwinDmgMul));
          nextCombo += 1;
        }
      }

      // 🔮 Mage: Arcane Meteor on Golden Stun Word + Blazing Burn DoT (4s)
      if (heroClass === 'mage') {
        if (activeItem.isGolden) {
          isMageMeteor = true;
          finalDmg = Math.round(finalDmg * passiveStats.mageMeteorMul);
        }
        mageBurnTicksRef.current = 4;
        mageBurnDmgRef.current = Math.max(10, Math.round(finalDmg * passiveStats.mageBurnRatio));
        lastBurnTickRef.current = Date.now();
        setIsBossBurning(true);
      }

      setCombo(nextCombo);
      setMaxCombo((prev) => Math.max(prev, nextCombo));

      const totalHitDmg = finalDmg + archerTwinBonusDmg;
      const isHeavySpecial = isCrit || isSwordsmanCleave || isSwordsmanExecute || isMageMeteor;

      // Hero Dash / Projectile Animation + Signature Skill VFX
      if (isSwordsmanCleave && !isSwordsmanExecute) {
        const waveId = Date.now() + Math.random();
        setSamuraiWaveVfx({ id: waveId });
        setTimeout(() => setSamuraiWaveVfx((cur) => (cur?.id === waveId ? null : cur)), 460);
      }
      setIsCritSlash(isHeavySpecial);
      setIsKnightDashing(true);
      setTimeout(() => {
        setBossHitAnim(true);
        const burstId = Date.now() + Math.random();
        setHitBurst({ id: burstId, isCrit: isHeavySpecial });
        setTimeout(() => {
          setHitBurst((cur) => (cur?.id === burstId ? null : cur));
        }, 400);

        if (isHeavySpecial) {
          setIsArenaShaking(true);
          setTimeout(() => setIsArenaShaking(false), 280);
        }

        if (isSwordsmanExecute) {
          const vfxId = Date.now() + Math.random();
          setSkillVfx({ id: vfxId, type: 'execute' });
          setTimeout(() => setSkillVfx((cur) => (cur?.id === vfxId ? null : cur)), 420);
          spawnFloatingText(`EXECUTE! -${finalDmg}`, true);
          if (sfxEnabled) playRpgSfx('crit');
        } else if (isSwordsmanCleave) {
          spawnFloatingText(`DOUBLE SLASH -${finalDmg}!`, true);
          if (sfxEnabled) playRpgSfx('crit');
          setTimeout(() => {
            const secondId = Date.now() + Math.random();
            setHitBurst({ id: secondId, isCrit: true });
            if (sfxEnabled) playRpgSfx('hit');
            setTimeout(() => setHitBurst((cur) => (cur?.id === secondId ? null : cur)), 320);
          }, 140);
        } else if (isMageMeteor) {
          const vfxId = Date.now() + Math.random();
          setSkillVfx({ id: vfxId, type: 'meteor' });
          setTimeout(() => setSkillVfx((cur) => (cur?.id === vfxId ? null : cur)), 680);
          const pushMs = stunPushbackFraction * effectiveBossIntervalMs;
          bossAttackMsRef.current = Math.max(0, bossAttackMsRef.current - pushMs);
          setBossAttackPct((bossAttackMsRef.current / effectiveBossIntervalMs) * 100);
          bossStunPauseUntilRef.current = Date.now() + 1800;
          setBossStunnedAnim(true);
          setTimeout(() => setBossStunnedAnim(false), 1800);
          spawnFloatingText(`METEOR! -${finalDmg}`, true);
          setTimeout(() => {
            spawnFloatingText('STUN!', true);
          }, 150);
          if (sfxEnabled) playRpgSfx('crit');
        } else if (activeItem.isGolden) {
          const pushMs = stunPushbackFraction * effectiveBossIntervalMs;
          bossAttackMsRef.current = Math.max(0, bossAttackMsRef.current - pushMs);
          setBossAttackPct((bossAttackMsRef.current / effectiveBossIntervalMs) * 100);
          bossStunPauseUntilRef.current = Date.now() + 850;
          setBossStunnedAnim(true);
          setTimeout(() => setBossStunnedAnim(false), 850);
          spawnFloatingText(`CRIT -${finalDmg}!`, true);
          setTimeout(() => {
            spawnFloatingText('STUN!', true);
          }, 150);
          if (sfxEnabled) playRpgSfx('crit');
        } else if (isCrit) {
          spawnFloatingText(`CRIT -${finalDmg}!`, true);
          if (sfxEnabled) playRpgSfx('crit');
        } else {
          spawnFloatingText(`-${finalDmg}`, false);
          if (sfxEnabled) playRpgSfx('hit');
        }

        // 🏹 Archer Twin Shot staggered 2nd arrow projectile + impact burst
        if (isArcherTwinShot && archerTwinBonusDmg > 0) {
          const arrowId = Date.now() + Math.random();
          setTwinArrowVfx({ id: arrowId });
          setTimeout(() => setTwinArrowVfx((cur) => (cur?.id === arrowId ? null : cur)), 300);
          setTimeout(() => {
            const twinId = Date.now() + Math.random();
            setHitBurst({ id: twinId, isCrit: true });
            spawnFloatingText(`TWIN SHOT -${archerTwinBonusDmg}!`, true);
            if (sfxEnabled) playRpgSfx('hit');
            setTimeout(() => setHitBurst((cur) => (cur?.id === twinId ? null : cur)), 320);
          }, 140);
        }

        setTimeout(() => setBossHitAnim(false), 180);
      }, 90);
      setTimeout(() => setIsKnightDashing(false), 290);

      setTotalDamage((prev) => prev + totalHitDmg);

      const nextHp = Math.max(0, bossHp - totalHitDmg);
      bossHpRef.current = nextHp;

      if (nextHp <= 0) {
        defeatCurrentBoss(activeItem.isGolden || isArcherTwinShot ? 320 : 220);
      } else {
        setBossHp(nextHp);
      }
    } else {
      // Wrong word on Spacebar -> Knight whiffs/misses & Boss dodges! Keep 25% of current combo.
      setRowStatus((prev) => [...prev, 'incorrect']);
      if (sfxEnabled) playRpgSfx('error');
      setCombo((prev) => Math.floor(prev * 0.25));
      setIsKnightMissing(true);
      setTimeout(() => {
        setBossDodgeAnim(true);
        spawnFloatingText('MISS!', false);
        setTimeout(() => setBossDodgeAnim(false), 260);
      }, 70);
      setTimeout(() => setIsKnightMissing(false), 260);
      bossAttackMsRef.current = Math.min(effectiveBossIntervalMs - 100, bossAttackMsRef.current + effectiveBossIntervalMs * 0.07);
    }

    const nextIdx = activeWordIdx + 1;
    if (nextIdx >= currentRow.length) {
      const completedTypedSnapshot = [...typedWordsHistory];
      completedTypedSnapshot[activeWordIdx] = inputBuffer;

      setExitingRow({
        id: Date.now(),
        words: currentRow,
        typed: completedTypedSnapshot
      });
      if (exitingRowTimerRef.current) clearTimeout(exitingRowTimerRef.current);
      exitingRowTimerRef.current = setTimeout(() => {
        setExitingRow(null);
      }, 260);

      setRowGen((g) => g + 1);
      setCurrentRow(nextRow);
      setNextRow(generateRow(floor, language, goldenChance, wordLengthMode));
      setActiveWordIdx(0);
      setRowStatus([]);
      setTypedWordsHistory([]);
      setInputBuffer('');
    } else {
      setActiveWordIdx(nextIdx);
      setInputBuffer('');
    }
  }, [
    currentRow,
    nextRow,
    activeWordIdx,
    typedWordsHistory,
    inputBuffer,
    combo,
    critChance,
    atkMul,
    critDmgMul,
    effectiveBossIntervalMs,
    bossHp,
    bossMaxHp,
    defeatCurrentBoss,
    floor,
    goldenChance,
    stunPushbackFraction,
    comboStepPerHit,
    comboMaxMul,
    wordLengthMode,
    heroClass,
    language,
    sfxEnabled,
    spawnFloatingText
  ]);

  // Global Keyboard Handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 🛡️ Anti-Cheat: ปฏิเสธ Synthetic KeyboardEvent จาก Extension / Console Script
      if (!e.isTrusted) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      // Endless Blessing Picker quick-select via keys 1 / 2 / 3
      if (pendingBlessingOptions && pendingBlessingOptions.length > 0) {
        if (e.key === '1' || e.key === '2' || e.key === '3') {
          e.preventDefault();
          const idx = Number(e.key) - 1;
          if (pendingBlessingOptions[idx]) {
            handlePickEndlessBlessing(pendingBlessingOptions[idx]);
          }
        }
        return;
      }

      if (isShopOpen || isHeroModalOpen || isLeaderboardOpen || isTutorialOpen || isWarpModalOpen) {
        if (e.key === 'Escape' || (isTutorialOpen && e.key === 'Enter')) {
          e.preventDefault();
          setIsShopOpen(false);
          setIsHeroModalOpen(false);
          setIsLeaderboardOpen(false);
          setIsWarpModalOpen(false);
          if (isTutorialOpen) closeTutorial();
        }
        return;
      }

      if (phase === 'gameover') {
        if (e.key === 'Enter') {
          e.preventDefault();
          resetRun();
        }
        return;
      }

      if (phase !== 'ready' && phase !== 'playing') return;
      if (botDetectedRef.current) {
        e.preventDefault();
        return;
      }

      if (e.key === 'Backspace') {
        e.preventDefault();
        setIsTyping(true);
        setInputBuffer((prev) => prev.slice(0, -1));
        return;
      }

      if (e.key === ' ') {
        e.preventDefault();
        if (inputBuffer.length > 0) {
          antiCheatRef.current.recordKeyDown(e.code, e.key, e.keyCode);
          const ac = antiCheatRef.current.evaluate();
          if (ac.flagged) {
            botDetectedRef.current = true;
            setBotWarningReason(ac.reason || 'auto_typer');
            logBossTowerEvent({
              action: 'run_end',
              floor,
              wpm: liveWpm,
              accuracy: totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 100,
              wordsCleared,
              bossesDefeated,
              goldAmount: 0,
              expEarned: 0,
              detail: `⚠️ Anti-Cheat ตรวจพบ Auto-Typer (${ac.reason}, mean=${ac.meanIkiMs}ms, std=${ac.stdIkiMs}ms, ups=${ac.totalUps}/${ac.totalDowns})`
            });
            return;
          }
          setIsTyping(true);
          soundManager.playKeySound(undefined, e);
          submitCurrentWord();
        }
        return;
      }

      if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'CapsLock' || e.key === 'Tab' || e.key === 'Escape' || e.key === 'Enter') {
        return;
      }

      let char = '';
      if (language === 'thai') {
        char = resolveThaiKeyWithCapsLock(e).typedChar;
      } else {
        const rawEn = getEnglishCharFromEvent(e) || (e.key.length === 1 ? e.key : '');
        char = isCapsLockOnRef.current ? rawEn.toUpperCase() : rawEn.toLowerCase();
      }

      if (!char || char.length !== 1) return;
      e.preventDefault();

      antiCheatRef.current.recordKeyDown(e.code, e.key, e.keyCode);
      const liveAc = antiCheatRef.current.evaluate();
      if (liveAc.flagged) {
        botDetectedRef.current = true;
        setBotWarningReason(liveAc.reason || 'auto_typer');
        logBossTowerEvent({
          action: 'run_end',
          floor,
          wpm: liveWpm,
          accuracy: totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 100,
          wordsCleared,
          bossesDefeated,
          goldAmount: 0,
          expEarned: 0,
          detail: `⚠️ Anti-Cheat ตรวจพบ Auto-Typer (${liveAc.reason}, mean=${liveAc.meanIkiMs}ms, std=${liveAc.stdIkiMs}ms, ups=${liveAc.totalUps}/${liveAc.totalDowns})`
        });
        return;
      }

      if (phase === 'ready') {
        setPhase('playing');
        startTimeRef.current = Date.now();
      }

      const activeItem = currentRow[activeWordIdx];
      if (!activeItem) return;

      const targetWord =
        language === 'english' && isCapsLockOnRef.current
          ? activeItem.word.toUpperCase()
          : activeItem.word;

      const targetChar = targetWord[inputBuffer.length];
      let isCharCorrect = targetChar === char;

      if (!isCharCorrect && targetChar) {
        if (targetChar === '.' && (e.key === '.' || e.code === 'Period' || e.code === 'NumpadDecimal' || (e.shiftKey && e.code === 'Quote'))) {
          isCharCorrect = true;
          char = '.';
        } else if (targetChar === '-' && (e.key === '-' || e.code === 'Minus' || e.code === 'Digit3')) {
          isCharCorrect = true;
          char = '-';
        } else if (e.key === targetChar) {
          isCharCorrect = true;
          char = targetChar;
        }
      }

      setIsTyping(true);
      soundManager.playKeySound(undefined, e);
      setInputBuffer((prev) => prev + char);
      setTotalChars((prev) => prev + 1);

      if (isCharCorrect) {
        setCorrectChars((prev) => prev + 1);
        correctCharsRef.current += 1;
      } else {
        if (sfxEnabled) playRpgSfx('error');
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (!e.isTrusted) return;
      antiCheatRef.current.recordKeyUp(e.code, e.key);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [phase, isShopOpen, isHeroModalOpen, isLeaderboardOpen, isTutorialOpen, isWarpModalOpen, pendingBlessingOptions, handlePickEndlessBlessing, closeTutorial, language, currentRow, activeWordIdx, inputBuffer, sfxEnabled, resetRun, submitCurrentWord, logBossTowerEvent, floor, liveWpm, totalChars, correctChars, wordsCleared, bossesDefeated]);

  const accuracy = totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 100;
  const bossHpPct = bossMaxHp > 0 ? Math.max(0, Math.min(100, (bossHp / bossMaxHp) * 100)) : 0;
  const canOpenShop = phase !== 'playing';
  const biomeTier = Math.floor((floor - 1) / 10) + 1;
  const floorInStage = ((floor - 1) % 10) + 1;
  const biomeName = getBiomeName(biomeTier);
  const groundStyle = getGroundStyleForTier(biomeTier);

  return (
    <div className="min-h-screen bg-[#f0f4f8] text-slate-800 flex flex-col items-center select-none">
      <input ref={mobileInputRef} type="text" className="fixed opacity-0 pointer-events-none -z-10" aria-hidden="true" />

      <div className="w-full max-w-screen-2xl flex flex-col flex-1">
        {/* === WEBSITE NAVBAR === */}
        <Navbar />

        {/* === MAIN GAME CONTENT === */}
        <div
          onClick={() => mobileInputRef.current?.focus()}
          className="w-full max-w-5xl mx-auto flex flex-col gap-6 px-6 pt-10 pb-10"
        >
          {/* === PAGE HEADER (matching Speed Test style) === */}
          <div className="space-y-6">
            <div>
              <h1 className="text-4xl font-extrabold text-gray-700 tracking-tight">หอคอยปราบบอส</h1>
              <p className="text-gray-500 text-base font-medium">
                พิมพ์คำเพื่อโจมตีมอนสเตอร์ ไต่หอคอย และอัปเกรดสกิลให้แกร่งขึ้น
              </p>
            </div>
            <hr className="border-gray-600" />
          </div>

          {/* === UNIFIED GAME CARD (ARENA + TYPING DECK) === */}
          <div className="w-full border border-slate-200 bg-white overflow-hidden flex flex-col">
            {/* === BRIGHT DAYLIGHT BATTLE ARENA === */}
          <section
            aria-label="สนามต่อสู้"
            className="relative w-full h-64 sm:h-76 flex flex-col justify-end bg-gradient-to-b from-[#3b82f6] via-[#60a5fa] to-[#7dd3fc] overflow-hidden"
          >
          {/* Screen-shake & Red Damage Vignette Wrapper */}
          {hurtFlashKey > 0 && (
            <div
              key={`hurt-flash-${hurtFlashKey}`}
              className="pointer-events-none absolute inset-0 z-30 shadow-[inset_0_0_55px_18px_rgba(239,68,68,0.75)] bg-red-500/15 animate-hurt-flash"
              aria-hidden="true"
            />
          )}

          {/* === DYNAMIC PIXEL-ART FANTASY BIOME BACKDROP (CHANGES EVERY 10 FLOORS) === */}
          <ArenaBackdrop tier={biomeTier} />

          {/* Top Arena HUD Overlay (Crisp Pixel RPG Plates + Stage Warp Button) */}
          <div className="absolute top-3 left-3.5 right-3.5 z-20 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            {/* Left: Pixel RPG Floor + Boss + Endless Status Plates */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-stretch border-2 border-slate-900 bg-[#fffdf7] text-slate-900 shadow-[3px_3px_0_rgba(15,23,42,0.85)] tabular-nums">
                <span
                  className={`inline-flex items-center border-r-2 border-slate-900 px-2.5 py-1 text-[11px] font-black text-white tracking-wide ${
                    currentBoss.isEndless ? 'bg-purple-700' : 'bg-[#2563eb]'
                  }`}
                >
                  ชั้น {floor}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 font-black text-slate-900">
                  {currentBoss.isStageBoss && (
                    <span className="border border-slate-900 bg-rose-600 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-white">
                      BOSS
                    </span>
                  )}
                  <span>{language === 'thai' ? currentBoss.name : currentBoss.englishName}</span>
                </span>
                <span className="hidden sm:inline-flex items-center border-l-2 border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-600">
                  {biomeName}
                </span>
                <span
                  className={`inline-flex items-center border-l-2 border-slate-900 px-2 py-1 text-[10px] font-black ${
                    floorInStage === 10
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-800 text-white'
                  }`}
                >
                  {floorInStage}/10
                </span>
              </div>

              {endlessBlessings.length > 0 && (
                <span className="inline-flex items-center border-2 border-slate-900 bg-amber-400 px-2.5 py-1 text-[11px] font-black text-slate-950 shadow-[3px_3px_0_rgba(15,23,42,0.85)]">
                  พร x{endlessBlessings.length}
                </span>
              )}
              {combo > 0 && (
                <span className="inline-flex items-center gap-1 border-2 border-slate-900 bg-orange-500 px-2.5 py-1 text-[11px] font-black text-white shadow-[3px_3px_0_rgba(15,23,42,0.85)] tabular-nums">
                  <Flame size={12} fill="currentColor" /> {combo}x
                </span>
              )}
            </div>

            {/* Right: Pixel RPG Stage Warp Button (Visible only before starting / on gameover) */}
            {canOpenShop && (
              <button
                type="button"
                onClick={() => setIsWarpModalOpen(true)}
                title="ข้ามด่านเริ่มต้น (สูงสุดชั้น 121)"
                className="group inline-flex items-stretch border-2 border-slate-900 bg-[#fffdf7] hover:bg-slate-50 text-slate-900 shadow-[3px_3px_0_rgba(15,23,42,0.85)] transition-all hover:-translate-y-0.5 active:translate-y-0 cursor-pointer select-none whitespace-nowrap"
              >
                <span
                  className={`inline-flex items-center justify-center border-r-2 border-slate-900 px-2 py-1 text-white ${
                    selectedStartFloor >= 121
                      ? 'bg-purple-700 group-hover:bg-purple-600'
                      : 'bg-indigo-600 group-hover:bg-indigo-500'
                  }`}
                >
                  <Compass size={13} strokeWidth={2.5} />
                </span>
                <span className="inline-flex items-center px-2.5 py-1 text-[11px] font-black tracking-wide">
                  {selectedStartFloor > 1 ? `เริ่มชั้น ${selectedStartFloor}` : 'ข้ามด่าน'}
                </span>
              </button>
            )}
          </div>

          {/* Floor Clear Text (Big, Bold, No Background Box) */}
          {floorClearBanner && (
            <div
              key={`clear-${floorClearBanner.floor}`}
              className="pointer-events-none absolute top-14 sm:top-16 left-1/2 z-30 flex flex-col items-center text-center whitespace-nowrap animate-banner-pop"
            >
              <span
                className={`text-2xl sm:text-4xl font-black tracking-wide leading-tight ${
                  floorClearBanner.floor === 120
                    ? 'text-purple-300'
                    : floorClearBanner.isNewStage
                      ? 'text-amber-300'
                      : 'text-white'
                } [text-shadow:0_3px_0_rgba(15,23,42,0.85),0_6px_16px_rgba(15,23,42,0.45)]`}
              >
                {floorClearBanner.floor === 120
                  ? 'พิชิตด่าน 12! โหมดไร้ขีดจำกัด ∞'
                  : floorClearBanner.isNewStage
                    ? `ผ่านด่านที่ ${floorClearBanner.floor / 10}!`
                    : `ผ่านชั้น ${floorClearBanner.floor}!`}
              </span>
              <span className="mt-0.5 text-sm sm:text-lg font-black text-amber-300 tabular-nums [text-shadow:0_2px_0_rgba(15,23,42,0.9),0_0_12px_rgba(251,191,36,0.5)]">
                +{floorClearBanner.gold.toLocaleString()}G
                {floorClearBanner.floor === 120
                  ? ' • ปลดล็อก Endless Mode!'
                  : floorClearBanner.isNewStage
                    ? ' • เข้าสู่ด่านใหม่'
                    : ''}
              </span>
            </div>
          )}

          {/* Arena Characters Row (never unmounted on shake so floating damage stream stays intact) */}
          <div
            className={`relative z-10 flex items-end justify-between px-6 sm:px-16 pb-0 ${
              isArenaShaking ? 'animate-arena-shake' : ''
            }`}
          >
            {/* LEFT: Player Hearts + Pixel Hero */}
            <div
              className={`relative flex flex-col items-center transition-transform duration-150 ease-out z-20 ${
                isKnightDashing || isKnightMissing
                  ? samuraiWaveVfx
                    ? 'translate-x-0'
                    : heroConfig.isRanged
                      ? 'translate-x-5'
                      : 'translate-x-[52vw] sm:translate-x-[380px] md:translate-x-[480px] lg:translate-x-[560px]'
                  : 'translate-x-0'
              }`}
            >
              {/* Knight Floating Text (Stacked vertically in a non-overlapping upward queue) */}
              {(() => {
                const knightDmgs = floatingDmgs.filter((d) => d.target === 'knight');
                return knightDmgs.map((d, idx) => {
                  const stackIndex = knightDmgs.length - 1 - idx;
                  return (
                    <div
                      key={d.id}
                      style={{ transform: `translate3d(0, ${-stackIndex * 26}px, 0)` }}
                      className="pointer-events-none absolute -top-10 z-40 transition-transform duration-150 ease-out"
                    >
                      <div
                        className={`font-black tracking-wide whitespace-nowrap animate-dmg-pop ${
                          d.colorClass
                            ? `text-base sm:text-xl ${d.colorClass} [text-shadow:0_2px_0_rgba(15,23,42,0.95),0_4px_12px_rgba(15,23,42,0.5)]`
                            : d.isBlock
                              ? 'text-base sm:text-xl text-amber-300 [text-shadow:0_2px_0_rgba(15,23,42,0.9),0_4px_12px_rgba(251,191,36,0.45)]'
                              : 'text-lg sm:text-2xl text-rose-400 [text-shadow:0_2px_0_rgba(15,23,42,0.9),0_4px_12px_rgba(15,23,42,0.45)]'
                        }`}
                      >
                        {d.text}
                      </div>
                    </div>
                  );
                });
              })()}

              {/* Single-Row Hearts (Shields coat directly along the heart outline at normal size) */}
              <div
                className={`mb-2.5 flex items-center justify-center flex-nowrap gap-1 transition-opacity ${
                  isKnightDashing || isKnightMissing ? 'opacity-0' : 'opacity-100'
                }`}
              >
                {(() => {
                  const totalHearts = Math.max(playerMaxHp, playerHp);
                  return Array.from({ length: totalHearts }).map((_, i) => {
                    const isAlive = i < playerHp;
                    const isShieldCoated = isAlive && shields > 0 && i >= Math.max(0, playerHp - shields);

                    return (
                      <Heart
                        key={i}
                        size={totalHearts > 7 ? 15 : 18}
                        strokeWidth={isShieldCoated ? 2.8 : 2}
                        className={
                          isShieldCoated
                            ? 'text-amber-300 fill-rose-500'
                            : isAlive
                              ? 'text-rose-500 fill-rose-500'
                              : 'text-white fill-white'
                        }
                      />
                    );
                  });
                })()}
              </div>

              <div className="relative flex flex-col items-center">
                {/* Archer 2nd Twin-Shot Arrow flying straight across the arena */}
              {twinArrowVfx && (
                <svg
                  key={twinArrowVfx.id}
                  viewBox="0 0 40 12"
                  shapeRendering="crispEdges"
                  className="pointer-events-none absolute left-14 sm:left-16 top-10 sm:top-12 z-30 w-40 h-10 sm:w-48 sm:h-12 animate-pixel-projectile"
                >
                  <rect x="0" y="5" width="16" height="2" fill="#fef08a" opacity="0.55" />
                  <rect x="6" y="4" width="10" height="1" fill="#f59e0b" opacity="0.65" />
                  <rect x="6" y="7" width="10" height="1" fill="#f59e0b" opacity="0.65" />
                  <rect x="13" y="3" width="4" height="2" fill="#10b981" />
                  <rect x="13" y="7" width="4" height="2" fill="#10b981" />
                  <rect x="15" y="5" width="18" height="2" fill="#ffffff" />
                  <rect x="31" y="2" width="3" height="8" fill="#f59e0b" />
                  <rect x="34" y="3" width="3" height="6" fill="#fef08a" />
                  <rect x="37" y="4" width="2" height="4" fill="#ffffff" />
                  <rect x="39" y="5" width="1" height="2" fill="#ffffff" />
                </svg>
              )}

              {/* Samurai DOUBLE SLASH: 2 Giant Blazing Crimson-Gold Crescent Sword Waves flying across the arena! */}
              {samuraiWaveVfx && (
                <>
                  <svg
                    key={`sw1-${samuraiWaveVfx.id}`}
                    viewBox="0 0 22 28"
                    shapeRendering="crispEdges"
                    className="pointer-events-none absolute left-10 sm:left-12 -top-2 z-30 w-24 h-28 sm:w-28 sm:h-32 animate-pixel-projectile drop-shadow-[0_0_10px_rgba(244,63,94,0.85)]"
                  >
                    <rect x="4" y="1" width="5" height="2" fill="#9f1239" />
                    <rect x="8" y="3" width="6" height="3" fill="#e11d48" />
                    <rect x="12" y="6" width="6" height="4" fill="#f43f5e" />
                    <rect x="14" y="10" width="6" height="8" fill="#f43f5e" />
                    <rect x="12" y="18" width="6" height="4" fill="#f43f5e" />
                    <rect x="8" y="22" width="6" height="3" fill="#e11d48" />
                    <rect x="4" y="25" width="5" height="2" fill="#9f1239" />
                    {/* Blazing White-Gold Leading Edge */}
                    <rect x="10" y="4" width="3" height="3" fill="#fde047" />
                    <rect x="14" y="7" width="3" height="4" fill="#ffffff" />
                    <rect x="16" y="11" width="4" height="6" fill="#ffffff" />
                    <rect x="14" y="17" width="3" height="4" fill="#ffffff" />
                    <rect x="10" y="21" width="3" height="3" fill="#fde047" />
                    {/* Trailing Wind Streaks */}
                    <rect x="0" y="10" width="8" height="2" fill="#fda4af" opacity="0.65" />
                    <rect x="2" y="16" width="7" height="2" fill="#f43f5e" opacity="0.6" />
                  </svg>
                  <svg
                    key={`sw2-${samuraiWaveVfx.id}`}
                    viewBox="0 0 22 28"
                    shapeRendering="crispEdges"
                    style={{ animationDelay: '105ms' }}
                    className="pointer-events-none absolute left-10 sm:left-12 top-0 z-30 w-24 h-28 sm:w-28 sm:h-32 animate-pixel-projectile opacity-0 drop-shadow-[0_0_10px_rgba(251,191,36,0.85)]"
                  >
                    <rect x="4" y="1" width="5" height="2" fill="#b45309" />
                    <rect x="8" y="3" width="6" height="3" fill="#f43f5e" />
                    <rect x="12" y="6" width="6" height="4" fill="#fbbf24" />
                    <rect x="14" y="10" width="6" height="8" fill="#fbbf24" />
                    <rect x="12" y="18" width="6" height="4" fill="#fbbf24" />
                    <rect x="8" y="22" width="6" height="3" fill="#f43f5e" />
                    <rect x="4" y="25" width="5" height="2" fill="#b45309" />
                    {/* Blazing White Core */}
                    <rect x="14" y="7" width="3" height="4" fill="#fef08a" />
                    <rect x="16" y="11" width="4" height="6" fill="#ffffff" />
                    <rect x="14" y="17" width="3" height="4" fill="#fef08a" />
                    {/* Sakura Petals */}
                    <rect x="1" y="6" width="2" height="2" fill="#f472b6" />
                    <rect x="3" y="20" width="2" height="2" fill="#fda4af" />
                  </svg>
                </>
              )}

              <PixelKnight
                  heroClass={heroClass}
                  isDashing={isKnightDashing}
                  isHurt={isKnightHurt}
                  isBlocking={isKnightBlocking}
                  isDefeated={phase === 'gameover'}
                  isCritSlash={isCritSlash}
                  chargeProgress={
                    phase === 'playing' && currentRow[activeWordIdx]?.word.length
                      ? Math.min(1, inputBuffer.length / currentRow[activeWordIdx].word.length)
                      : 0
                  }
                  isChargingGolden={Boolean(currentRow[activeWordIdx]?.isGolden)}
                  isMissing={isKnightMissing}
                />
                <div className="h-2 w-18 -mt-2 rounded-full bg-slate-900/20 blur-[2px]" />
              </div>
            </div>

            {/* RIGHT: Boss HP Bar + Boss Monster */}
            <div
              className={`relative flex flex-col items-center transition-transform duration-150 ${
                bossAttackAnim ? '-translate-x-16 sm:-translate-x-28' : 'translate-x-0'
              }`}
            >
              {/* Boss Floating Damage Numbers (Stacked vertically in a non-overlapping upward queue) */}
              {(() => {
                const bossDmgs = floatingDmgs.filter((d) => d.target !== 'knight');
                return bossDmgs.map((d, idx) => {
                  const stackIndex = bossDmgs.length - 1 - idx;
                  return (
                    <div
                      key={d.id}
                      style={{ transform: `translate3d(0, ${-stackIndex * 24}px, 0)` }}
                      className="pointer-events-none absolute -top-7 z-40 transition-transform duration-150 ease-out"
                    >
                      <div
                        className={`font-black tracking-wide whitespace-nowrap animate-dmg-pop ${
                          d.isGold
                            ? 'text-lg sm:text-2xl text-amber-300 [text-shadow:0_2px_0_rgba(15,23,42,0.9),0_0_12px_rgba(251,191,36,0.5)]'
                            : d.isCrit
                              ? 'text-xl sm:text-3xl text-amber-300 [text-shadow:0_3px_0_rgba(15,23,42,0.9),0_6px_14px_rgba(15,23,42,0.45)]'
                              : 'text-lg sm:text-xl text-white [text-shadow:0_2px_0_rgba(15,23,42,0.9),0_4px_10px_rgba(15,23,42,0.45)]'
                        }`}
                      >
                        {d.text}
                      </div>
                    </div>
                  );
                });
              })()}

              {/* Boss HP Bar (Square Rose-Red + Gray Empty Track + White Charge Bar) */}
              <div className="w-40 sm:w-48 mb-2.5 flex flex-col items-center">
                {/* Main HP Bar: square corners, gray empty track for clear white HP numbers */}
                <div className="relative w-full h-4 bg-slate-500/90 shadow-xs overflow-hidden">
                  <div
                    className="h-full bg-rose-500 transition-all duration-150"
                    style={{ width: `${bossHpPct}%` }}
                  />
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[10px] font-black text-white tabular-nums tracking-wide [text-shadow:0_1px_2px_rgba(15,23,42,0.55)]">
                    {bossHp.toLocaleString()} / {bossMaxHp.toLocaleString()}
                  </span>
                </div>

                {/* Slim Square White Attack Charge Bar underneath */}
                <div className="w-[86%] h-1.5 mt-1 bg-slate-900/25 overflow-hidden">
                  <div
                    className="h-full bg-white transition-all duration-75"
                    style={{ width: `${bossAttackPct}%` }}
                  />
                </div>
              </div>

              <div className="relative flex flex-col items-center">
                {/* Crisp Pixel-Art Impact Starburst + Sparks */}
                {hitBurst && (
                  <div key={hitBurst.id} className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
                    <svg
                      viewBox="0 0 16 16"
                      shapeRendering="crispEdges"
                      className={`absolute ${hitBurst.isCrit ? 'w-20 h-20' : 'w-14 h-14'} animate-pixel-slash`}
                    >
                      <rect x="7" y="1" width="2" height="14" fill={hitBurst.isCrit ? '#fde047' : '#ffffff'} />
                      <rect x="1" y="7" width="14" height="2" fill={hitBurst.isCrit ? '#fde047' : '#ffffff'} />
                      <rect x="3" y="3" width="2" height="2" fill={hitBurst.isCrit ? '#f97316' : '#38bdf8'} />
                      <rect x="11" y="3" width="2" height="2" fill={hitBurst.isCrit ? '#f97316' : '#38bdf8'} />
                      <rect x="3" y="11" width="2" height="2" fill={hitBurst.isCrit ? '#f97316' : '#38bdf8'} />
                      <rect x="11" y="11" width="2" height="2" fill={hitBurst.isCrit ? '#f97316' : '#38bdf8'} />
                      <rect x="6" y="6" width="4" height="4" fill="#ffffff" />
                    </svg>
                    {[
                      { sx: '-34px', sy: '-26px', c: hitBurst.isCrit ? '#fde047' : '#ffffff' },
                      { sx: '34px', sy: '-22px', c: hitBurst.isCrit ? '#f59e0b' : '#fde047' },
                      { sx: '-28px', sy: '18px', c: hitBurst.isCrit ? '#f97316' : '#ffffff' },
                      { sx: '30px', sy: '16px', c: hitBurst.isCrit ? '#fde047' : '#38bdf8' }
                    ].map((sp, idx) => (
                      <span
                        key={idx}
                        style={
                          {
                            '--sx': sp.sx,
                            '--sy': sp.sy,
                            backgroundColor: sp.c
                          } as React.CSSProperties
                        }
                        className={`absolute ${
                          hitBurst.isCrit ? 'h-2.5 w-2.5' : 'h-2 w-2'
                        } animate-hit-spark`}
                      />
                    ))}
                  </div>
                )}

                {/* === CLASS SIGNATURE SKILL PIXEL VFX === */}
                {skillVfx?.type === 'meteor' && (
                  <div key={`skill-meteor-${skillVfx.id}`} className="pointer-events-none absolute -inset-6 z-30 flex items-center justify-center overflow-visible">
                    {/* Phase 1: Sleek Jagged Molten Meteor with Tapered Fiery Tail */}
                    <svg
                      viewBox="0 0 36 36"
                      shapeRendering="crispEdges"
                      className="absolute w-36 h-36 sm:w-44 sm:h-44 animate-pixel-meteor"
                    >
                      {/* Tapered Fiery Comet Tail (diagonal top-left -> bottom-right) */}
                      <rect x="1" y="1" width="2" height="2" fill="#dc2626" opacity="0.45" />
                      <rect x="3" y="2" width="3" height="2" fill="#ef4444" opacity="0.6" />
                      <rect x="2" y="4" width="3" height="2" fill="#f97316" opacity="0.5" />
                      <rect x="5" y="4" width="5" height="3" fill="#ef4444" opacity="0.8" />
                      <rect x="6" y="7" width="5" height="3" fill="#f97316" opacity="0.85" />
                      <rect x="9" y="7" width="6" height="4" fill="#f97316" />
                      <rect x="11" y="10" width="7" height="4" fill="#fbbf24" />
                      <rect x="14" y="13" width="6" height="4" fill="#fef08a" />
                      {/* Outer Fiery Halo around Rock */}
                      <rect x="20" y="14" width="6" height="2" fill="#ef4444" />
                      <rect x="18" y="16" width="10" height="2" fill="#f97316" />
                      <rect x="16" y="18" width="14" height="8" fill="#f97316" />
                      <rect x="18" y="26" width="10" height="3" fill="#ef4444" />
                      <rect x="20" y="29" width="6" height="2" fill="#dc2626" />
                      {/* Round Jagged Molten Meteor Rock */}
                      <rect x="20" y="17" width="6" height="2" fill="#451a03" />
                      <rect x="18" y="19" width="10" height="6" fill="#7c2d12" />
                      <rect x="20" y="25" width="6" height="2" fill="#451a03" />
                      {/* Glowing Magma Cracks & Hot Leading Edge */}
                      <rect x="21" y="19" width="2" height="2" fill="#fbbf24" />
                      <rect x="23" y="21" width="3" height="2" fill="#fde047" />
                      <rect x="25" y="22" width="3" height="3" fill="#fef08a" />
                      <rect x="26" y="23" width="2" height="2" fill="#ffffff" />
                      {/* Scattered Fire Embers */}
                      <rect x="10" y="3" width="2" height="2" fill="#fde047" />
                      <rect x="4" y="11" width="2" height="2" fill="#fb923c" />
                      <rect x="16" y="9" width="2" height="2" fill="#ffffff" />
                    </svg>

                    {/* Phase 2: Pure 8-bit Pixel Impact Cross + 12 Crisp Flying Pixel Sparks (zero smooth circles!) */}
                    <div className="absolute inset-0 flex items-center justify-center animate-pixel-meteor-boom">
                      <svg
                        viewBox="0 0 16 16"
                        shapeRendering="crispEdges"
                        className="absolute w-24 h-24 sm:w-28 sm:h-28"
                      >
                        <rect x="7" y="0" width="2" height="16" fill="#fef08a" />
                        <rect x="0" y="7" width="16" height="2" fill="#fef08a" />
                        <rect x="3" y="3" width="2" height="2" fill="#f97316" />
                        <rect x="11" y="3" width="2" height="2" fill="#f97316" />
                        <rect x="3" y="11" width="2" height="2" fill="#f97316" />
                        <rect x="11" y="11" width="2" height="2" fill="#f97316" />
                        <rect x="5" y="5" width="6" height="6" fill="#facc15" />
                        <rect x="6" y="6" width="4" height="4" fill="#ffffff" />
                      </svg>
                      {[
                        { sx: '-54px', sy: '-42px', c: '#fde047', sz: 'h-3 w-3' },
                        { sx: '52px', sy: '-38px', c: '#f97316', sz: 'h-3 w-3' },
                        { sx: '-60px', sy: '4px', c: '#ef4444', sz: 'h-2.5 w-2.5' },
                        { sx: '60px', sy: '6px', c: '#fde047', sz: 'h-2.5 w-2.5' },
                        { sx: '-40px', sy: '44px', c: '#f97316', sz: 'h-3 w-3' },
                        { sx: '42px', sy: '42px', c: '#ef4444', sz: 'h-3 w-3' },
                        { sx: '0px', sy: '-58px', c: '#ffffff', sz: 'h-2.5 w-2.5' },
                        { sx: '0px', sy: '48px', c: '#facc15', sz: 'h-2.5 w-2.5' },
                        { sx: '-28px', sy: '-24px', c: '#ffffff', sz: 'h-2 w-2' },
                        { sx: '28px', sy: '-22px', c: '#fde047', sz: 'h-2 w-2' },
                        { sx: '-26px', sy: '24px', c: '#c084fc', sz: 'h-2 w-2' },
                        { sx: '26px', sy: '24px', c: '#c084fc', sz: 'h-2 w-2' }
                      ].map((sp, idx) => (
                        <span
                          key={idx}
                          style={
                            {
                              '--sx': sp.sx,
                              '--sy': sp.sy,
                              backgroundColor: sp.c
                            } as React.CSSProperties
                          }
                          className={`absolute ${sp.sz} animate-hit-spark`}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {skillVfx?.type === 'execute' && (
                  <div key={`skill-execute-${skillVfx.id}`} className="pointer-events-none absolute -inset-8 z-30 flex items-center justify-center overflow-visible">
                    {/* Samurai Iaijutsu Execute: Wide Razor Crimson-White Flash Cut + Sakura Petals */}
                    <svg
                      viewBox="0 0 48 24"
                      shapeRendering="crispEdges"
                      className="absolute w-48 h-24 sm:w-56 sm:h-28 -rotate-12 animate-pixel-slash drop-shadow-[0_0_12px_rgba(244,63,94,0.9)]"
                    >
                      <rect x="0" y="11" width="48" height="2" fill="#9f1239" />
                      <rect x="2" y="10" width="44" height="4" fill="#f43f5e" />
                      <rect x="6" y="11" width="36" height="2" fill="#ffffff" />
                      {/* Center Iaijutsu Glint Star */}
                      <rect x="23" y="2" width="2" height="20" fill="#fde047" />
                      <rect x="22" y="8" width="4" height="8" fill="#ffffff" />
                      <rect x="18" y="10" width="12" height="4" fill="#ffffff" />
                    </svg>
                    {[
                      { sx: '-56px', sy: '-26px', c: '#f472b6' },
                      { sx: '56px', sy: '-22px', c: '#fda4af' },
                      { sx: '-44px', sy: '28px', c: '#f43f5e' },
                      { sx: '46px', sy: '24px', c: '#fde047' },
                      { sx: '-22px', sy: '-42px', c: '#ffffff' },
                      { sx: '24px', sy: '38px', c: '#f472b6' }
                    ].map((sp, idx) => (
                      <span
                        key={idx}
                        style={
                          {
                            '--sx': sp.sx,
                            '--sy': sp.sy,
                            backgroundColor: sp.c
                          } as React.CSSProperties
                        }
                        className="absolute h-2.5 w-2.5 animate-hit-spark"
                      />
                    ))}
                  </div>
                )}

                {skillVfx?.type === 'cleave' && (
                  <div key={`skill-cleave-${skillVfx.id}`} className="pointer-events-none absolute -inset-6 z-30 flex items-center justify-center overflow-visible">
                    {/* Samurai Razor Twin Iaijutsu Diagonal Katana Arcs + Sakura Sparks */}
                    <svg
                      viewBox="0 0 36 28"
                      shapeRendering="crispEdges"
                      className="absolute w-40 h-32 sm:w-48 sm:h-36 animate-pixel-slash drop-shadow-[0_0_8px_rgba(244,63,94,0.75)]"
                    >
                      {/* Upper Razor Katana Cut */}
                      <rect x="2" y="22" width="5" height="2" fill="#9f1239" />
                      <rect x="6" y="19" width="6" height="2" fill="#e11d48" />
                      <rect x="11" y="15" width="7" height="2" fill="#f43f5e" />
                      <rect x="17" y="11" width="7" height="2" fill="#ffffff" />
                      <rect x="23" y="7" width="7" height="2" fill="#ffffff" />
                      <rect x="29" y="4" width="5" height="2" fill="#fde047" />
                      {/* Lower Parallel Katana Cut */}
                      <rect x="4" y="25" width="5" height="2" fill="#9f1239" />
                      <rect x="9" y="22" width="6" height="2" fill="#f43f5e" />
                      <rect x="15" y="18" width="7" height="2" fill="#fda4af" />
                      <rect x="21" y="14" width="7" height="2" fill="#ffffff" />
                      <rect x="27" y="10" width="6" height="2" fill="#fde047" />
                      {/* Fluttering Pixel Sakura Petals */}
                      <rect x="10" y="6" width="2" height="2" fill="#f472b6" />
                      <rect x="28" y="21" width="2" height="2" fill="#fda4af" />
                      <rect x="20" y="3" width="2" height="2" fill="#ffffff" />
                    </svg>
                  </div>
                )}

                {skillVfx?.type === 'counter' && (
                  <div key={`skill-counter-${skillVfx.id}`} className="pointer-events-none absolute -inset-4 z-30 flex items-center justify-center">
                    <svg
                      viewBox="0 0 24 24"
                      shapeRendering="crispEdges"
                      className="w-32 h-32 sm:w-40 sm:h-40 animate-pixel-slash"
                    >
                      {/* Golden Aegis Shield Counter Shockwave */}
                      <rect x="10" y="1" width="4" height="22" fill="#f59e0b" />
                      <rect x="1" y="10" width="22" height="4" fill="#f59e0b" />
                      <rect x="5" y="5" width="14" height="14" fill="#facc15" opacity="0.85" />
                      <rect x="8" y="8" width="8" height="8" fill="#fef08a" />
                      <rect x="10" y="10" width="4" height="4" fill="#ffffff" />
                    </svg>
                  </div>
                )}

                {/* Mage Blazing Pixel Fire Burn: Wide Single 8-bit Roaring Blaze */}
                {isBossBurning && heroClass === 'mage' && phase === 'playing' && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 32 16"
                    shapeRendering="crispEdges"
                    className="pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 z-20 w-24 h-12 sm:w-28 sm:h-14 animate-pixel-burn"
                  >
                    {/* Floating Sparks */}
                    <rect x="4" y="1" width="1" height="1" fill="#fde047" />
                    <rect x="14" y="0" width="2" height="1" fill="#fde047" />
                    <rect x="26" y="2" width="1" height="1" fill="#fb923c" />
                    <rect x="21" y="1" width="1" height="1" fill="#fde047" />

                    {/* Outer Crimson-Red Wide Flame Silhouette */}
                    <rect x="6" y="4" width="2" height="2" fill="#f97316" />
                    <rect x="15" y="2" width="3" height="2" fill="#f97316" />
                    <rect x="24" y="4" width="2" height="2" fill="#f97316" />
                    <rect x="5" y="6" width="5" height="2" fill="#ef4444" />
                    <rect x="12" y="4" width="8" height="3" fill="#ef4444" />
                    <rect x="22" y="6" width="5" height="2" fill="#ef4444" />
                    <rect x="3" y="8" width="26" height="3" fill="#dc2626" />
                    <rect x="1" y="11" width="30" height="3" fill="#dc2626" />
                    <rect x="3" y="14" width="26" height="2" fill="#b91c1c" />

                    {/* Mid Blazing Orange Layer */}
                    <rect x="6" y="7" width="4" height="2" fill="#f97316" />
                    <rect x="13" y="6" width="6" height="3" fill="#f97316" />
                    <rect x="22" y="7" width="4" height="2" fill="#f97316" />
                    <rect x="4" y="9" width="24" height="4" fill="#f97316" />
                    <rect x="6" y="13" width="20" height="2" fill="#ea580c" />

                    {/* Inner Golden-Yellow Core */}
                    <rect x="7" y="10" width="4" height="3" fill="#facc15" />
                    <rect x="13" y="8" width="6" height="5" fill="#facc15" />
                    <rect x="21" y="10" width="4" height="3" fill="#facc15" />
                    <rect x="9" y="11" width="14" height="3" fill="#facc15" />

                    {/* White-Hot Base Core */}
                    <rect x="11" y="12" width="10" height="2" fill="#fef9c3" />
                    <rect x="14" y="10" width="4" height="2" fill="#fef9c3" />
                  </svg>
                )}

                {/* Boss Death Explosion + Flying Gold Coins */}
                {bossDeathBurst && (
                  <div key={bossDeathBurst.id} className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
                    <div className="absolute h-20 w-20 rounded-full border-4 border-amber-300 bg-white/50 animate-boss-explode" />
                    {[
                      { cx: '-46px', cy: '-42px' },
                      { cx: '-22px', cy: '-56px' },
                      { cx: '8px', cy: '-60px' },
                      { cx: '34px', cy: '-48px' },
                      { cx: '50px', cy: '-28px' },
                      { cx: '-40px', cy: '-18px' }
                    ].map((coin, idx) => (
                      <span
                        key={idx}
                        style={{ '--cx': coin.cx, '--cy': coin.cy } as React.CSSProperties}
                        className="absolute h-3.5 w-3.5 rounded-full bg-amber-400 border-2 border-yellow-200 shadow-sm animate-coin-fly"
                      />
                    ))}
                  </div>
                )}

                {/* Monster / Giant Stage Boss Avatar (Monsters > Knight, Stage Bosses >> Monsters!) */}
                <div key={`boss-spawn-${bossSpawnKey}`} className={bossSpawnKey > 0 ? 'animate-boss-spawn' : ''}>
                  <BossAvatar
                    tier={currentBoss.tier}
                    spriteId={currentBoss.spriteId}
                    isHit={bossHitAnim}
                    isAttacking={bossAttackAnim}
                    isStunned={bossStunnedAnim}
                    isDodging={bossDodgeAnim}
                    isStageBoss={currentBoss.isStageBoss}
                    sizeClass={
                      currentBoss.isStageBoss
                        ? 'w-36 h-36 sm:w-44 sm:h-44'
                        : 'w-28 h-28 sm:w-36 sm:h-36'
                    }
                  />
                </div>
                <div
                  className={`h-2.5 -mt-2 rounded-full bg-slate-900/20 blur-[2px] ${
                    currentBoss.isStageBoss ? 'w-32 sm:w-36' : 'w-24 sm:w-28'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Dynamic Biome Pixel Ground Strip */}
          <div className="relative w-full shrink-0 transition-colors duration-300">
            <div className={`h-3 w-full ${groundStyle.topStripClass}`} />
            <div className={`h-8 sm:h-9 w-full ${groundStyle.bottomStripClass}`} />
          </div>
        </section>

          {/* === CLEAN TYPING DECK === */}
          <section
            aria-label="พื้นที่พิมพ์คำ"
            className="bg-white px-5 py-6 sm:px-8 sm:py-8 flex flex-col items-center gap-5"
          >
          {botWarningReason && (
            <div className="w-full px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-bold flex items-center justify-between gap-3">
              <span>🛡️ ตรวจพบการใช้สคริปต์พิมพ์อัตโนมัติ (Auto-Typer) — หยุดนับคะแนนและไม่บันทึกอันดับ/EXP รอบนี้</span>
              <button
                type="button"
                onClick={() => resetRun()}
                className="shrink-0 px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                เริ่มใหม่ด้วยมือ
              </button>
            </div>
          )}
          {/* Progress Header */}
          <div className="flex w-full items-center justify-between gap-4">
            <div className="flex items-center gap-1.5">
              {currentRow.map((_, idx) => {
                const isDone = idx < activeWordIdx;
                const isNow = idx === activeWordIdx;
                const st = rowStatus[idx];
                return (
                  <span
                    key={idx}
                    className={`h-2 rounded-full transition-all duration-200 ${
                      isNow
                        ? 'w-7 bg-blue-600'
                        : isDone
                          ? st === 'correct'
                            ? 'w-2 bg-emerald-500'
                            : 'w-2 bg-rose-500'
                          : 'w-2 bg-slate-200'
                    }`}
                  />
                );
              })}
            </div>
            <span className="text-xs font-bold text-slate-400 tabular-nums">
              {Math.min(activeWordIdx + 1, currentRow.length)} / {currentRow.length} คำ
            </span>
          </div>

          {phase === 'ready' && null}

          {/* ROW 1: Active Typing Row with smooth upward conveyor transition */}
          <div className="relative w-full py-1 overflow-hidden">
            {/* Ghost Exiting Row: glides smoothly upward & fades out */}
            {exitingRow && (
              <div
                key={`exit-${exitingRow.id}`}
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1 flex flex-wrap items-baseline justify-center gap-x-4 gap-y-2.5 text-2xl sm:text-3xl xl:text-4xl font-medium leading-normal tracking-wide antialiased animate-boss-row-exit"
              >
                {exitingRow.words.map((item, idx) => {
                  const targetWord =
                    language === 'english' && isCapsLockOn
                      ? item.word.toUpperCase()
                      : item.word;
                  const typedWord = exitingRow.typed[idx] ?? targetWord;
                  const isOk = typedWord === targetWord;
                  return (
                    <span
                      key={`ex-${idx}-${item.word}`}
                      className={`inline-block align-baseline whitespace-nowrap ${
                        isOk
                          ? item.isGolden
                            ? 'text-amber-500'
                            : 'text-gray-800'
                          : 'text-red-500 underline decoration-red-500 underline-offset-4 decoration-2'
                      }`}
                    >
                      {toStandardDisplayOrder(targetWord)}
                    </span>
                  );
                })}
              </div>
            )}

            {/* Incoming / Active Row 1 */}
            <div
              key={`row1-${rowGen}`}
              className={`relative flex flex-wrap items-baseline justify-center gap-x-4 gap-y-2.5 text-2xl sm:text-3xl xl:text-4xl font-medium leading-normal tracking-wide antialiased cursor-text ${
                rowGen > 0 ? 'animate-boss-row-promote' : ''
              }`}
            >
              {/* Ultra-Smooth Floating Caret (same as Farm) */}
              {phase !== 'gameover' && currentRow.length > 0 && (
                <div
                  ref={caretElementRef}
                  className={`absolute left-0 top-0 w-[2.5px] bg-blue-600 rounded-full pointer-events-none z-30 transform-gpu ${
                    isTyping ? 'opacity-100' : 'animate-pulse'
                  }`}
                  style={{
                    height: '32px',
                    transform: 'translate3d(0px, 4px, 0)',
                    transition: 'transform 95ms cubic-bezier(0.2, 0.9, 0.3, 1), height 95ms ease-out',
                    willChange: 'transform'
                  }}
                />
              )}

              {currentRow.map((item, idx) => {
                const isCompleted = idx < activeWordIdx;
                const isActive = idx === activeWordIdx;
                const targetWord =
                  language === 'english' && isCapsLockOn
                    ? item.word.toUpperCase()
                    : item.word;

                if (isCompleted) {
                  const rawTypedWord = typedWordsHistory[idx] ?? targetWord;
                  const typedWord =
                    language === 'english'
                      ? isCapsLockOn
                        ? rawTypedWord.toUpperCase()
                        : rawTypedWord.toLowerCase()
                      : rawTypedWord;
                  const isWordFullyCorrect = typedWord === targetWord;

                  if (isWordFullyCorrect) {
                    return (
                      <span
                        key={`top-${idx}-${item.word}`}
                        ref={(el) => {
                          wordElementsRef.current[idx] = el;
                        }}
                        className={`relative inline-block align-baseline whitespace-nowrap ${
                          item.isGolden ? 'text-amber-500' : 'text-gray-800'
                        }`}
                      >
                        {toStandardDisplayOrder(targetWord)}
                      </span>
                    );
                  }

                  const typedLen = typedWord.length;
                  const targetLen = targetWord.length;
                  const hasOverflow = typedLen > targetLen;
                  const overflowChars = hasOverflow ? typedWord.slice(targetLen) : '';

                  return (
                    <span
                      key={`top-${idx}-${item.word}`}
                      ref={(el) => {
                        wordElementsRef.current[idx] = el;
                      }}
                      className="relative inline-block align-baseline whitespace-nowrap underline decoration-red-500 underline-offset-4 decoration-2"
                    >
                      <span className="inline">
                        {renderThaiWordWithColors(targetWord, typedLen, typedWord, item.isGolden)}
                        {hasOverflow && <span className="text-red-900/70">{overflowChars}</span>}
                      </span>
                    </span>
                  );
                }

                if (isActive) {
                  const typedLen = inputBuffer.length;
                  const targetLen = targetWord.length;
                  const hasOverflow = typedLen > targetLen;
                  const overflowChars = hasOverflow ? inputBuffer.slice(targetLen) : '';

                  return (
                    <span
                      key={`top-${idx}-${item.word}`}
                      ref={(el) => {
                        wordElementsRef.current[idx] = el;
                      }}
                      className="relative inline-block align-baseline whitespace-nowrap"
                    >
                      <span className="inline">
                        {renderThaiWordWithColors(targetWord, typedLen, inputBuffer, item.isGolden)}
                        {hasOverflow && <span className="text-red-900/70">{overflowChars}</span>}
                      </span>

                      {/* Hidden reference span for smooth caret measurement */}
                      <span
                        ref={typedPartRef}
                        aria-hidden="true"
                        className="absolute left-0 top-0 opacity-0 pointer-events-none select-none inline whitespace-nowrap"
                      >
                        {toStandardDisplayOrder(targetWord.slice(0, Math.min(typedLen, targetLen)))}
                        {overflowChars}
                      </span>
                    </span>
                  );
                }

                return (
                  <span
                    key={`top-${idx}-${item.word}`}
                    ref={(el) => {
                      wordElementsRef.current[idx] = el;
                    }}
                    className={`relative inline-block align-baseline whitespace-nowrap ${
                      item.isGolden ? 'text-amber-400' : 'text-gray-300'
                    }`}
                  >
                    {toStandardDisplayOrder(targetWord)}
                  </span>
                );
              })}
            </div>
          </div>

          {/* ROW 2: Next Row Preview (smooth upward reveal) */}
          <div
            key={`row2-${rowGen}`}
            className={`flex w-full flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-slate-100 pt-4 text-sm sm:text-base font-medium text-slate-400 ${
              rowGen > 0 ? 'animate-boss-row-reveal' : ''
            }`}
          >
            {nextRow.map((item, idx) => (
              <span key={`next-${idx}-${item.word}`} className={item.isGolden ? 'text-amber-500/80 font-semibold' : ''}>
                {toStandardDisplayOrder(
                  language === 'english' && isCapsLockOn ? item.word.toUpperCase() : item.word
                )}
              </span>
            ))}
          </div>

          {/* Integrated Bottom Controls inside Card: Single-row compact minimal style */}
          <div className="w-full mt-2 flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 pt-4 border-t border-gray-100 select-none">
            {/* Left: Restart + Hero + Shop + Leaderboard + Inline Stats */}
            <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 sm:gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => (phase === 'playing' ? triggerGameOver(floor) : resetRun())}
                title={phase === 'playing' ? 'จบรอบและสรุปผล' : 'เริ่มใหม่ (เงิน & สกิลอยู่ครบ)'}
                aria-label={phase === 'playing' ? 'จบรอบและสรุปผล' : 'เริ่มใหม่'}
                className="text-gray-400 hover:text-gray-800 transition-all duration-150 hover:scale-110 active:scale-90 cursor-pointer p-1 select-none shrink-0"
              >
                <RefreshCw size={18} strokeWidth={2.5} />
              </button>

              <button
                type="button"
                disabled={!canOpenShop}
                onClick={() => setIsHeroModalOpen(true)}
                title={canOpenShop ? 'เลือกสายอาชีพตัวละคร' : 'เปลี่ยนตัวละครได้ก่อนเริ่มเกม'}
                className={
                  canOpenShop
                    ? 'inline-flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-gray-900 transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer px-1 py-1 select-none whitespace-nowrap shrink-0'
                    : 'inline-flex cursor-not-allowed items-center gap-1.5 text-sm font-bold text-gray-300 px-1 py-1 select-none whitespace-nowrap shrink-0'
                }
              >
                <Users size={17} strokeWidth={2.4} />
                <span>{heroConfig.name}</span>
              </button>

              <button
                type="button"
                disabled={!canOpenShop}
                onClick={() => setIsShopOpen(true)}
                title={canOpenShop ? 'เปิดร้านอัปสกิลถาวร' : 'อัปสกิลได้ก่อนเริ่มเกม'}
                className={
                  canOpenShop
                    ? 'inline-flex items-center gap-1.5 text-sm font-bold text-gray-400 hover:text-gray-800 transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer px-1 py-1 select-none whitespace-nowrap shrink-0'
                    : 'inline-flex cursor-not-allowed items-center gap-1.5 text-sm font-bold text-gray-300 px-1 py-1 select-none whitespace-nowrap shrink-0'
                }
              >
                <Store size={17} strokeWidth={2.4} />
                <span>อัปสกิล</span>
              </button>

              <button
                type="button"
                onClick={openLeaderboard}
                title="เปิดตารางอันดับหอคอยปราบบอส"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-400 hover:text-gray-800 transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer px-1 py-1 select-none whitespace-nowrap shrink-0"
              >
                <Trophy size={17} strokeWidth={2.4} />
                <span>อันดับ</span>
              </button>

              <div className="hidden sm:block w-[1px] h-4 bg-gray-200 shrink-0" />

              {/* Moved Stats: Best Floor · WPM · Gold */}
              <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-gray-500 tabular-nums whitespace-nowrap">
                <span className="inline-flex items-center gap-1">
                  <Trophy size={14} className="text-amber-500 fill-amber-400 shrink-0" />
                  <span className="font-extrabold text-gray-700">ชั้น {bestFloor || 1}</span>
                </span>
                <span className="h-3.5 w-[1px] bg-gray-200" aria-hidden="true" />
                <span className="inline-flex items-center gap-1">
                  <Zap size={14} className="text-[#3498db] fill-[#3498db] shrink-0" />
                  <span className="font-extrabold text-gray-700">{liveWpm}</span>
                  <span className="text-[11px] font-bold text-gray-400">WPM</span>
                </span>
                <span className="h-3.5 w-[1px] bg-gray-200" aria-hidden="true" />
                <span
                  key={`gold-hud-${goldPopKey}`}
                  className={`inline-flex items-center gap-1 text-amber-600 font-extrabold ${
                    goldPopKey > 0 ? 'animate-gold-pop' : ''
                  }`}
                >
                  <Coins size={14} className="text-amber-600 fill-amber-400 shrink-0" />
                  <span>{gold.toLocaleString()}G</span>
                </span>
              </div>
            </div>

            {/* Right: Language + Difficulty + Sound + Tutorial */}
            <div className="flex items-center gap-2 sm:gap-2.5 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setLanguage('thai')}
                  className={
                    language === 'thai'
                      ? 'text-gray-800 font-extrabold transition cursor-pointer px-0.5 py-0.5'
                      : 'text-gray-400 hover:text-gray-700 transition cursor-pointer px-0.5 py-0.5'
                  }
                >
                  ไทย
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('english')}
                  className={
                    language === 'english'
                      ? 'text-gray-800 font-extrabold transition cursor-pointer px-0.5 py-0.5'
                      : 'text-gray-400 hover:text-gray-700 transition cursor-pointer px-0.5 py-0.5'
                  }
                >
                  EN
                </button>
              </div>

              <div className="w-[1px] h-4 bg-gray-200" />

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setDifficulty('normal')}
                  className={
                    difficulty === 'normal'
                      ? 'text-gray-800 font-extrabold transition cursor-pointer px-0.5 py-0.5'
                      : 'text-gray-400 hover:text-gray-700 transition cursor-pointer px-0.5 py-0.5'
                  }
                >
                  ปกติ
                </button>
                <button
                  type="button"
                  onClick={() => setDifficulty('hard')}
                  title="โหมดเดือด: มอนเลือด +25% • ตีไว +15% • เงิน +35% • EXP +35%"
                  className={
                    difficulty === 'hard'
                      ? 'text-rose-500 font-extrabold transition cursor-pointer px-0.5 py-0.5'
                      : 'text-gray-400 hover:text-gray-700 transition cursor-pointer px-0.5 py-0.5'
                  }
                >
                  เดือด
                </button>
              </div>

              <div className="w-[1px] h-4 bg-gray-200" />

              <button
                type="button"
                onClick={() => setSfxEnabled((p) => !p)}
                aria-label={sfxEnabled ? 'ปิดเสียง' : 'เปิดเสียง'}
                className="text-gray-400 hover:text-gray-800 transition-all duration-150 hover:scale-110 active:scale-90 cursor-pointer p-1 select-none"
              >
                {sfxEnabled ? <Volume2 size={18} strokeWidth={2.4} /> : <VolumeX size={18} strokeWidth={2.4} />}
              </button>

              <button
                type="button"
                onClick={() => setIsTutorialOpen(true)}
                title="วิธีเล่น"
                aria-label="วิธีเล่น"
                className="text-gray-400 hover:text-gray-800 transition-all duration-150 hover:scale-110 active:scale-90 cursor-pointer p-1 select-none"
              >
                <HelpCircle size={18} strokeWidth={2.4} />
              </button>
            </div>
          </div>
          </section>
          </div>

          {/* === SEO CONTENT & FAQ SECTION (Collapsible — 100% indexable by Google) === */}
          <section className="-mt-6 w-full">
            <div className="bg-white border border-t-0 border-slate-200 px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3">
              <h2 className="min-w-0 flex-1 truncate text-xs sm:text-sm font-bold text-slate-700">
                เกมฝึกพิมพ์ดีดออนไลน์ฟรี หอคอยปราบบอส (Pixel RPG ไทย &amp; อังกฤษ)
              </h2>
              <button
                type="button"
                onClick={() => setIsSeoExpanded((prev) => !prev)}
                aria-expanded={isSeoExpanded}
                aria-controls="boss-tower-seo-details"
                className="inline-flex shrink-0 items-center gap-1.5 px-2.5 py-1 bg-slate-100 hover:bg-slate-200/80 text-slate-600 font-bold text-[11px] whitespace-nowrap transition-colors cursor-pointer select-none"
              >
                <span>{isSeoExpanded ? 'ซ่อนคู่มือ' : 'คู่มือเกม'}</span>
                <span className={`inline-block transition-transform duration-200 ${isSeoExpanded ? 'rotate-180' : ''}`}>▾</span>
              </button>
            </div>

            <div
              id="boss-tower-seo-details"
              className={`transition-all duration-300 ease-in-out ${
                isSeoExpanded
                  ? 'max-h-[2000px] opacity-100 mt-3'
                  : 'max-h-0 opacity-0 pointer-events-none mt-0 overflow-hidden'
              }`}
            >
              <article className="bg-white border border-slate-200 p-6 sm:p-8 text-slate-600 space-y-6 select-text">
                <p className="text-sm leading-relaxed text-slate-500 border-b border-slate-100 pb-4">
                  เปลี่ยนการซ้อมพิมพ์สัมผัส 10 นิ้วที่น่าเบื่อให้กลายเป็นการผจญภัย <strong>เกมฝึกพิมพ์ดีด RPG</strong> บนเว็บเบราว์เซอร์
                  ไม่ต้องดาวน์โหลด ไม่ต้องติดตั้ง เล่นฟรีได้ทันทีทั้ง <strong>ภาษาไทย</strong> และ <strong>ภาษาอังกฤษ</strong>
                  ทุกคำที่พิมพ์ถูกต้องจะกลายเป็นพลังโจมตีเพื่อพิชิตมอนสเตอร์ 12 ด่าน 72 ตัว และไต่สู่โหมดไร้ขีดจำกัด (Endless Mode)
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm leading-relaxed">
                  <section className="space-y-2">
                    <h3 className="text-base font-extrabold text-slate-800">
                      เลือกเล่นได้ 5 สายอาชีพ ตามสไตล์การฝึกพิมพ์ของคุณ
                    </h3>
                    <ul className="list-disc pl-5 space-y-1 text-slate-600">
                      <li><strong>อัศวิน (Knight)</strong> — เลือดเยอะและมีโล่เริ่มต้น เหมาะสำหรับมือใหม่ฝึกพิมพ์คำความยาวปานกลาง</li>
                      <li><strong>นักดาบ (Swordsman)</strong> — เน้นพิมพ์คำยาวเพื่อปลดปล่อยดาเมจหนักสะใจ ฝึกสมาธิและความแม่นยำ</li>
                      <li><strong>นักธนู (Archer)</strong> — เน้นคำสั้นพิมพ์รัวไว ปั่นคอมโบต่อเนื่อง ช่วยฝึกจังหวะการเคาะ Spacebar และเพิ่ม WPM</li>
                      <li><strong>นักเวท (Mage)</strong> — ออกคำสีทองสตั้นบอสบ่อยกว่าปกติ 2 เท่า ฝึกคุมจังหวะและหยุดเกจโจมตีบอส</li>
                      <li><strong>นักฆ่า (Assassin)</strong> — สายคริติคอลสุดเดือด คำสั้น-กลางพิมพ์คล่อง ระเบิดดาเมจไวแต่ต้องหลบพลาดให้น้อยที่สุด</li>
                    </ul>
                  </section>

                  <section className="space-y-2">
                    <h3 className="text-base font-extrabold text-slate-800">
                      จุดเด่นของเกมฝึกพิมพ์เร็ว หอคอยปราบบอส PIMWAI
                    </h3>
                    <ul className="list-disc pl-5 space-y-1 text-slate-600">
                      <li><strong>12 ด่านแฟนตาซี + มอนสเตอร์ 72 ตัว</strong> พร้อมบอสใหญ่ทุกๆ 10 ชั้น และปลดล็อก <strong>โหมดไร้ขีดจำกัด ∞</strong> เมื่อผ่านชั้น 120</li>
                      <li><strong>อัปเกรดสกิลถาวร 8 สาย</strong> เงินและเลเวลสกิลไม่หายเมื่อเริ่มรอบใหม่</li>
                      <li><strong>รับ EXP แรงค์และนับ Streak รายวัน</strong> คูณตามระดับแรงค์เดียวกับโหมดพิมพ์ด่วน พร้อมตารางจัดอันดับผู้กล้าที่ไปได้ไกลที่สุด</li>
                      <li><strong>วัดความเร็ว WPM และความแม่นยำแบบเรียลไทม์</strong> ฝึกพิมพ์สัมผัสภาษาไทย-อังกฤษได้จริงในทุกวัน</li>
                    </ul>
                  </section>
                </div>

                <section className="space-y-2.5 border-t border-slate-100 pt-5">
                  <h3 className="text-base font-extrabold text-slate-800">คำถามที่พบบ่อย (FAQ)</h3>
                  <div className="space-y-2 text-sm">
                    <details className="group border border-slate-200 bg-slate-50/70 px-4 py-2.5">
                      <summary className="cursor-pointer font-bold text-slate-800 list-none flex items-center justify-between">
                        <span>เกมฝึกพิมพ์ดีด หอคอยปราบบอส เล่นฟรีไม่ต้องโหลดใช่ไหม?</span>
                        <span className="text-slate-400 group-open:rotate-180 transition-transform">▾</span>
                      </summary>
                      <p className="mt-2 text-slate-600">
                        เล่นฟรี 100% ผ่านเบราว์เซอร์ได้ทันทีโดยไม่ต้องติดตั้งโปรแกรม รองรับทั้งคีย์บอร์ดภาษาไทยและภาษาอังกฤษ
                      </p>
                    </details>
                    <details className="group border border-slate-200 bg-slate-50/70 px-4 py-2.5">
                      <summary className="cursor-pointer font-bold text-slate-800 list-none flex items-center justify-between">
                        <span>เล่นโหมดเกมได้ EXP แรงค์และติดอันดับโลกไหม?</span>
                        <span className="text-slate-400 group-open:rotate-180 transition-transform">▾</span>
                      </summary>
                      <p className="mt-2 text-slate-600">
                        ได้ครับ เมื่อล็อกอินเข้าสู่ระบบ ทุกครั้งที่จบรอบจะได้รับ EXP แรงค์ตามจำนวนคำที่พิมพ์ถูกคูณด้วยตัวคูณแรงค์ของคุณ และบันทึกชั้นสูงสุดขึ้นตารางอันดับหอคอยอัตโนมัติ
                      </p>
                    </details>
                  </div>
                </section>

                <nav aria-label="โหมดฝึกพิมพ์อื่นใน PIMWAI" className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 text-xs font-bold">
                  <span className="text-slate-400">ฝึกพิมพ์โหมดอื่นๆ:</span>
                  <Link href="/lessons" className="text-[#0c648b] hover:underline">บทเรียนฝึกพิมพ์สัมผัส 10 นิ้ว</Link>
                  <span className="text-slate-300">•</span>
                  <Link href="/tests" className="text-[#0c648b] hover:underline">ทดสอบความเร็วพิมพ์ดีด (WPM)</Link>
                  <span className="text-slate-300">•</span>
                  <Link href="/code" className="text-[#0c648b] hover:underline">โหมดฝึกพิมพ์โค้ดออนไลน์ฟรี</Link>
                  <span className="text-slate-300">•</span>
                  <Link href="/rankings" className="text-[#0c648b] hover:underline">ตารางจัดอันดับ PIMWAI</Link>
                </nav>
              </article>
            </div>
          </section>
        </div>
      </div>

      {/* === HERO CLASS SELECT MODAL (PIXEL RPG TAVERN) === */}
      {isHeroModalOpen && (
        <PixelHeroSelectModal
          selectedHero={heroClass}
          onSelectHero={(id) => {
            setHeroClass(id);
            if (sfxEnabled) playRpgSfx('shield_block');
            if (id !== heroClass) {
              const nextCfg = getHeroClassConfig(id);
              logBossTowerEvent({
                action: 'change_hero',
                heroClass: id,
                detail: `เปลี่ยนสายอาชีพเป็น ${nextCfg.name}`
              });
            }
          }}
          onClose={() => setIsHeroModalOpen(false)}
        />
      )}

      {/* === PERMANENT SKILL UPGRADE MODAL (CLASS-SPECIFIC PIXEL RPG GUILD) === */}
      {isShopOpen && (
        <PixelSkillShopModal
          heroClass={heroClass}
          gold={gold}
          skills={skills}
          atkMul={atkMul}
          critChance={critChance}
          critDmgMul={critDmgMul}
          goldMul={goldMul}
          goldenChance={goldenChance}
          stunPushbackPct={Math.round(stunPushbackFraction * 100)}
          comboMaxMul={comboMaxMul}
          playerMaxHp={playerMaxHp}
          totalStartShields={skills.startShield + heroConfig.shieldBonus}
          atkCost={atkCost}
          critCost={critCost}
          slowCost={slowCost}
          greedCost={greedCost}
          shieldCost={shieldCost}
          maxHpCost={maxHpCost}
          comboCost={comboCost}
          stunCost={stunCost}
          passiveCost={passiveCost}
          refundNoticeGold={refundNoticeGold}
          onBuySkill={buySkill}
          onClose={() => {
            setIsShopOpen(false);
            setRefundNoticeGold(0);
          }}
        />
      )}

      {/* === GAME OVER MODAL (PIXEL RPG SUMMARY) === */}
      {phase === 'gameover' && !isShopOpen && !isLeaderboardOpen && (
        <PixelGameOverModal
          floor={floor}
          bestFloor={bestFloor}
          bossName={language === 'thai' ? currentBoss.name : currentBoss.englishName}
          bossTier={currentBoss.tier}
          bossSpriteId={currentBoss.spriteId}
          runGoldEarned={runGoldEarned}
          runExpEarned={runExpEarned}
          expSaveStatus={expSaveStatus}
          liveWpm={liveWpm}
          accuracy={accuracy}
          totalDamage={totalDamage}
          gold={gold}
          bossesDefeated={bossesDefeated}
          wordsCleared={wordsCleared}
          onOpenShop={() => setIsShopOpen(true)}
          onOpenLeaderboard={openLeaderboard}
          onRetry={() => resetRun()}
        />
      )}

      {/* === TUTORIAL / HOW-TO-PLAY MODAL === */}
      {isTutorialOpen && (
        <PixelTutorialModal
          dontShowAgain={dontShowTutorialAgain}
          onToggleDontShowAgain={setDontShowTutorialAgain}
          onClose={closeTutorial}
        />
      )}

      {/* === STAGE WARP / CHECKPOINT MODAL (CAPPED AT FLOOR 120 / ENDLESS 121) === */}
      {isWarpModalOpen && (
        <PixelStageWarpModal
          bestFloor={bestFloor}
          selectedStartFloor={selectedStartFloor}
          onSelectStartFloor={handleSelectStartFloor}
          onClose={() => setIsWarpModalOpen(false)}
        />
      )}

      {/* === ENDLESS ROGUELIKE BLESSING PICKER MODAL === */}
      {pendingBlessingOptions && pendingBlessingOptions.length > 0 && (
        <PixelEndlessBlessingModal
          floor={floor}
          options={pendingBlessingOptions}
          activeBlessingCount={endlessBlessings.length}
          bonusChestGold={pendingBlessingChestGold}
          onPick={handlePickEndlessBlessing}
        />
      )}

      {/* === LEADERBOARD MODAL (PIXEL HALL OF FAME) === */}
      {isLeaderboardOpen && (
        <PixelLeaderboardModal
          entries={leaderboardEntries}
          myRank={leaderboardMyRank}
          myEntry={leaderboardMyEntry}
          isLoggedIn={leaderboardLoggedIn}
          isLoading={isLeaderboardLoading}
          localBestFloor={bestFloor}
          localHeroClass={heroClass}
          onRefresh={fetchLeaderboard}
          onClose={() => setIsLeaderboardOpen(false)}
        />
      )}
    </div>
  );
}
