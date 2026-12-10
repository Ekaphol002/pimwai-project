"use client";

import React from 'react';
import { X, Lock, Infinity as InfinityIcon } from 'lucide-react';
import BossAvatar from './BossAvatar';
import PixelKnight from './PixelKnight';
import ArenaBackdrop, { getBiomeName } from './ArenaBackdrop';
import {
  HERO_CLASSES,
  HERO_SKILL_TREES,
  PASSIVE_MAX_LEVEL,
  getBossForFloor,
  getHeroClassConfig,
  getHeroPassiveStats,
  getHeroUnlockCost,
  type EndlessBlessing,
  type HeroClassId,
  type MonsterSpriteId,
  type PermanentSkills,
  type SkillKey
} from './bossData';

/* ================= CRISP 12x12 PIXEL SKILL ICONS ================= */
function PixelSkillIcon({ type }: { type: SkillKey | 'coin' | 'anvil' | 'skull' | 'bolt' | 'target' | 'sword' | 'replay' | 'lock' | 'check' }) {
  return (
    <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className="w-full h-full">
      {type === 'atk' && (
        <>
          <rect x="8" y="1" width="3" height="2" fill="#ffffff" />
          <rect x="7" y="2" width="3" height="2" fill="#fecdd3" />
          <rect x="5" y="4" width="3" height="2" fill="#ffffff" />
          <rect x="4" y="5" width="3" height="2" fill="#fecdd3" />
          <rect x="2" y="6" width="2" height="2" fill="#facc15" />
          <rect x="4" y="8" width="2" height="2" fill="#facc15" />
          <rect x="3" y="7" width="2" height="2" fill="#fde047" />
          <rect x="1" y="9" width="2" height="2" fill="#78350f" />
        </>
      )}
      {type === 'crit' && (
        <>
          <rect x="5" y="1" width="2" height="10" fill="#fef08a" />
          <rect x="1" y="5" width="10" height="2" fill="#fef08a" />
          <rect x="3" y="3" width="6" height="6" fill="#fde047" />
          <rect x="4" y="4" width="4" height="4" fill="#ffffff" />
          <rect x="2" y="2" width="1" height="1" fill="#ffffff" />
          <rect x="9" y="2" width="1" height="1" fill="#ffffff" />
          <rect x="2" y="9" width="1" height="1" fill="#ffffff" />
          <rect x="9" y="9" width="1" height="1" fill="#ffffff" />
        </>
      )}
      {type === 'slow' && (
        <>
          <rect x="5" y="1" width="2" height="10" fill="#e0f2fe" />
          <rect x="1" y="5" width="10" height="2" fill="#e0f2fe" />
          <rect x="3" y="3" width="1" height="1" fill="#bae6fd" />
          <rect x="8" y="3" width="1" height="1" fill="#bae6fd" />
          <rect x="3" y="8" width="1" height="1" fill="#bae6fd" />
          <rect x="8" y="8" width="1" height="1" fill="#bae6fd" />
          <rect x="4" y="4" width="4" height="4" fill="#ffffff" />
          <rect x="5" y="5" width="2" height="2" fill="#38bdf8" />
        </>
      )}
      {type === 'greed' && (
        <>
          <rect x="3" y="2" width="6" height="8" fill="#facc15" />
          <rect x="2" y="3" width="8" height="6" fill="#facc15" />
          <rect x="3" y="3" width="6" height="6" fill="#fde047" />
          <rect x="5" y="4" width="2" height="4" fill="#ca8a04" />
          <rect x="4" y="4" width="1" height="1" fill="#ffffff" />
        </>
      )}
      {type === 'startShield' && (
        <>
          <rect x="2" y="1" width="8" height="5" fill="#e0e7ff" />
          <rect x="3" y="6" width="6" height="3" fill="#c7d2fe" />
          <rect x="4" y="9" width="4" height="1" fill="#a5b4fc" />
          <rect x="5" y="10" width="2" height="1" fill="#a5b4fc" />
          <rect x="3" y="2" width="6" height="4" fill="#6366f1" />
          <rect x="5" y="2" width="2" height="6" fill="#fde047" />
          <rect x="3" y="4" width="6" height="2" fill="#fde047" />
        </>
      )}
      {type === 'maxHp' && (
        <>
          <rect x="2" y="2" width="3" height="3" fill="#ffffff" />
          <rect x="7" y="2" width="3" height="3" fill="#ffffff" />
          <rect x="1" y="3" width="10" height="3" fill="#fecdd3" />
          <rect x="2" y="3" width="8" height="3" fill="#ffffff" />
          <rect x="2" y="6" width="8" height="2" fill="#ffffff" />
          <rect x="3" y="8" width="6" height="1" fill="#fecdd3" />
          <rect x="4" y="9" width="4" height="1" fill="#fecdd3" />
          <rect x="5" y="10" width="2" height="1" fill="#fecdd3" />
          <rect x="3" y="3" width="1" height="1" fill="#fda4af" />
        </>
      )}
      {type === 'comboMaster' && (
        <>
          <rect x="5" y="1" width="2" height="2" fill="#fde047" />
          <rect x="4" y="3" width="4" height="2" fill="#fb923c" />
          <rect x="3" y="5" width="6" height="4" fill="#f97316" />
          <rect x="4" y="6" width="4" height="3" fill="#fde047" />
          <rect x="5" y="7" width="2" height="2" fill="#ffffff" />
          <rect x="4" y="9" width="4" height="2" fill="#ea580c" />
        </>
      )}
      {type === 'stunPower' && (
        <>
          <rect x="5" y="1" width="4" height="2" fill="#fef08a" />
          <rect x="4" y="3" width="4" height="2" fill="#facc15" />
          <rect x="2" y="5" width="8" height="2" fill="#fde047" />
          <rect x="4" y="7" width="4" height="2" fill="#facc15" />
          <rect x="3" y="9" width="3" height="2" fill="#ffffff" />
        </>
      )}
      {type === 'coin' && (
        <>
          <rect x="4" y="1" width="4" height="10" fill="#78350f" />
          <rect x="2" y="2" width="8" height="8" fill="#78350f" />
          <rect x="1" y="4" width="10" height="4" fill="#78350f" />
          <rect x="4" y="2" width="4" height="8" fill="#d97706" />
          <rect x="3" y="3" width="6" height="6" fill="#d97706" />
          <rect x="2" y="4" width="8" height="4" fill="#d97706" />
          <rect x="4" y="2" width="4" height="7" fill="#facc15" />
          <rect x="3" y="3" width="6" height="5" fill="#facc15" />
          <rect x="2" y="4" width="7" height="4" fill="#facc15" />
          <rect x="4" y="2" width="3" height="1" fill="#fef08a" />
          <rect x="3" y="3" width="1" height="2" fill="#ffffff" />
          <rect x="4" y="3" width="1" height="1" fill="#ffffff" />
          <rect x="5" y="4" width="2" height="4" fill="#b45309" />
          <rect x="4" y="5" width="4" height="2" fill="#b45309" />
          <rect x="5" y="5" width="2" height="2" fill="#fef08a" />
        </>
      )}
      {type === 'anvil' && (
        <>
          <rect x="1" y="3" width="10" height="2" fill="#cbd5e1" />
          <rect x="2" y="5" width="8" height="2" fill="#94a3b8" />
          <rect x="4" y="7" width="4" height="2" fill="#64748b" />
          <rect x="2" y="9" width="8" height="2" fill="#475569" />
          <rect x="2" y="3" width="3" height="1" fill="#ffffff" />
        </>
      )}
      {type === 'skull' && (
        <>
          <rect x="3" y="1" width="6" height="2" fill="#ffffff" />
          <rect x="2" y="3" width="8" height="5" fill="#ffffff" />
          <rect x="3" y="4" width="2" height="2" fill="#0f172a" />
          <rect x="7" y="4" width="2" height="2" fill="#0f172a" />
          <rect x="5" y="6" width="2" height="1" fill="#64748b" />
          <rect x="3" y="8" width="6" height="3" fill="#e2e8f0" />
          <rect x="4" y="9" width="1" height="2" fill="#0f172a" />
          <rect x="7" y="9" width="1" height="2" fill="#0f172a" />
        </>
      )}
      {type === 'bolt' && (
        <>
          <rect x="6" y="1" width="3" height="2" fill="#fde047" />
          <rect x="5" y="3" width="3" height="2" fill="#ffffff" />
          <rect x="3" y="5" width="6" height="2" fill="#fde047" />
          <rect x="5" y="7" width="3" height="2" fill="#ffffff" />
          <rect x="4" y="9" width="3" height="2" fill="#fde047" />
        </>
      )}
      {type === 'target' && (
        <>
          <rect x="2" y="2" width="8" height="8" fill="#ffffff" />
          <rect x="3" y="3" width="6" height="6" fill="#059669" />
          <rect x="4" y="4" width="4" height="4" fill="#ffffff" />
          <rect x="5" y="5" width="2" height="2" fill="#fde047" />
        </>
      )}
      {type === 'sword' && (
        <>
          <rect x="8" y="1" width="3" height="2" fill="#ffffff" />
          <rect x="6" y="3" width="3" height="2" fill="#fecdd3" />
          <rect x="4" y="5" width="3" height="2" fill="#ffffff" />
          <rect x="2" y="6" width="2" height="2" fill="#facc15" />
          <rect x="4" y="8" width="2" height="2" fill="#facc15" />
          <rect x="1" y="9" width="2" height="2" fill="#fde047" />
        </>
      )}
      {type === 'replay' && (
        <>
          <rect x="3" y="2" width="6" height="2" fill="#ffffff" />
          <rect x="2" y="4" width="2" height="4" fill="#ffffff" />
          <rect x="8" y="4" width="2" height="4" fill="#ffffff" />
          <rect x="3" y="8" width="6" height="2" fill="#ffffff" />
          <rect x="8" y="1" width="2" height="4" fill="#fde047" />
          <rect x="7" y="2" width="1" height="2" fill="#fde047" />
        </>
      )}
      {type === 'lock' && (
        <>
          {/* Silver Steel Shackle Arch */}
          <rect x="4" y="0" width="4" height="1" fill="#0f172a" />
          <rect x="3" y="1" width="1" height="4" fill="#0f172a" />
          <rect x="8" y="1" width="1" height="4" fill="#0f172a" />
          <rect x="4" y="1" width="4" height="1" fill="#e2e8f0" />
          <rect x="4" y="2" width="1" height="3" fill="#cbd5e1" />
          <rect x="7" y="2" width="1" height="3" fill="#94a3b8" />
          <rect x="5" y="1" width="2" height="1" fill="#ffffff" />
          {/* Dark Pixel Lock Body Outline */}
          <rect x="2" y="4" width="8" height="1" fill="#0f172a" />
          <rect x="1" y="5" width="10" height="6" fill="#0f172a" />
          <rect x="2" y="11" width="8" height="1" fill="#0f172a" />
          {/* Golden Amber Padlock Body */}
          <rect x="2" y="5" width="8" height="6" fill="#f59e0b" />
          <rect x="2" y="5" width="8" height="2" fill="#fbbf24" />
          <rect x="2" y="5" width="2" height="5" fill="#fde047" />
          <rect x="2" y="10" width="8" height="1" fill="#b45309" />
          <rect x="9" y="6" width="1" height="4" fill="#d97706" />
          {/* Crisp Keyhole */}
          <rect x="5" y="6" width="2" height="2" fill="#1e293b" />
          <rect x="5" y="8" width="2" height="2" fill="#0f172a" />
        </>
      )}
      {type === 'check' && (
        <>
          {/* Crisp 12x12 16-bit RPG Checkmark with 1px Pixel Drop Shadow */}
          <rect x="2" y="7" width="2" height="1" fill="#1e3a8a" />
          <rect x="3" y="8" width="2" height="1" fill="#1e3a8a" />
          <rect x="4" y="10" width="2" height="1" fill="#1e3a8a" />
          <rect x="6" y="9" width="1" height="1" fill="#1e3a8a" />
          <rect x="7" y="8" width="1" height="1" fill="#1e3a8a" />
          <rect x="8" y="7" width="1" height="1" fill="#1e3a8a" />
          <rect x="9" y="6" width="1" height="1" fill="#1e3a8a" />
          <rect x="10" y="5" width="1" height="1" fill="#1e3a8a" />
          <rect x="1" y="5" width="2" height="2" fill="#ffffff" />
          <rect x="2" y="6" width="2" height="2" fill="#ffffff" />
          <rect x="3" y="7" width="2" height="2" fill="#ffffff" />
          <rect x="4" y="8" width="2" height="2" fill="#fde047" />
          <rect x="5" y="7" width="2" height="2" fill="#ffffff" />
          <rect x="6" y="6" width="2" height="2" fill="#ffffff" />
          <rect x="7" y="5" width="2" height="2" fill="#ffffff" />
          <rect x="8" y="4" width="2" height="2" fill="#ffffff" />
          <rect x="9" y="3" width="2" height="2" fill="#fde047" />
          <rect x="10" y="2" width="1" height="2" fill="#fef08a" />
        </>
      )}
    </svg>
  );
}

/* ================= PIXEL ART BANNER BACKGROUNDS ================= */
function PixelShopBannerBg() {
  return (
    <svg
      viewBox="0 0 160 36"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    >
      {/* Stone Guild Wall */}
      <rect x="0" y="0" width="160" height="36" fill="#1e293b" />
      <rect x="0" y="0" width="160" height="28" fill="#334155" />
      {/* Subtle Pixel Brick Courses */}
      <rect x="0" y="7" width="160" height="1" fill="#1e293b" opacity="0.45" />
      <rect x="0" y="15" width="160" height="1" fill="#1e293b" opacity="0.45" />
      <rect x="0" y="23" width="160" height="1" fill="#1e293b" opacity="0.45" />
      {[12, 34, 56, 78, 100, 122, 144].map((x) => (
        <React.Fragment key={x}>
          <rect x={x} y="0" width="1" height="7" fill="#1e293b" opacity="0.4" />
          <rect x={x - 9} y="8" width="1" height="7" fill="#1e293b" opacity="0.4" />
          <rect x={x} y="16" width="1" height="7" fill="#1e293b" opacity="0.4" />
        </React.Fragment>
      ))}
      {/* Warm Guild Windows / Torches */}
      <rect x="6" y="6" width="6" height="12" fill="#475569" />
      <rect x="7" y="7" width="4" height="10" fill="#fbbf24" opacity="0.35" />
      <rect x="8" y="9" width="2" height="4" fill="#fde047" opacity="0.7" />

      <rect x="148" y="6" width="6" height="12" fill="#475569" />
      <rect x="149" y="7" width="4" height="10" fill="#fbbf24" opacity="0.35" />
      <rect x="150" y="9" width="2" height="4" fill="#fde047" opacity="0.7" />

      {/* Hanging Pixel Guild Pennants */}
      <rect x="64" y="0" width="8" height="9" fill="#2563eb" opacity="0.55" />
      <rect x="65" y="9" width="6" height="2" fill="#2563eb" opacity="0.55" />
      <rect x="67" y="11" width="2" height="2" fill="#2563eb" opacity="0.55" />
      <rect x="67" y="3" width="2" height="4" fill="#fde047" opacity="0.65" />

      <rect x="88" y="0" width="8" height="9" fill="#e11d48" opacity="0.55" />
      <rect x="89" y="9" width="6" height="2" fill="#e11d48" opacity="0.55" />
      <rect x="91" y="11" width="2" height="2" fill="#e11d48" opacity="0.55" />
      <rect x="91" y="3" width="2" height="4" fill="#fde047" opacity="0.65" />

      {/* Timber Counter Trim */}
      <rect x="0" y="28" width="160" height="3" fill="#92400e" />
      <rect x="0" y="31" width="160" height="5" fill="#78350f" />
      <rect x="0" y="28" width="160" height="1" fill="#d97706" />
    </svg>
  );
}

function PixelGameOverBannerBg() {
  return (
    <svg
      viewBox="0 0 160 44"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    >
      {/* Twilight Sky Bands */}
      <rect x="0" y="0" width="160" height="12" fill="#1e1b4b" />
      <rect x="0" y="12" width="160" height="11" fill="#312e81" />
      <rect x="0" y="23" width="160" height="10" fill="#4c1d95" />
      <rect x="0" y="33" width="160" height="5" fill="#701a75" />
      {/* Pixel Stars */}
      <rect x="14" y="5" width="2" height="2" fill="#fde047" />
      <rect x="36" y="9" width="1" height="1" fill="#e0e7ff" />
      <rect x="58" y="4" width="2" height="2" fill="#ffffff" opacity="0.8" />
      <rect x="104" y="6" width="2" height="2" fill="#fde047" />
      <rect x="128" y="10" width="1" height="1" fill="#e0e7ff" />
      <rect x="144" y="4" width="2" height="2" fill="#ffffff" opacity="0.75" />
      {/* Pixel Moon */}
      <rect x="132" y="6" width="8" height="8" fill="#fef08a" opacity="0.22" />
      <rect x="133" y="7" width="6" height="6" fill="#fef08a" opacity="0.7" />
      {/* Distant Pixel Tower Silhouette */}
      <rect x="10" y="22" width="12" height="16" fill="#1e1b4b" opacity="0.7" />
      <rect x="10" y="20" width="3" height="2" fill="#1e1b4b" opacity="0.7" />
      <rect x="15" y="20" width="2" height="2" fill="#1e1b4b" opacity="0.7" />
      <rect x="19" y="20" width="3" height="2" fill="#1e1b4b" opacity="0.7" />
      <rect x="15" y="26" width="2" height="3" fill="#fbbf24" opacity="0.55" />

      <rect x="138" y="24" width="14" height="14" fill="#1e1b4b" opacity="0.65" />
      <rect x="143" y="27" width="2" height="3" fill="#fbbf24" opacity="0.45" />
      {/* Stone Ground Floor */}
      <rect x="0" y="38" width="160" height="2" fill="#475569" />
      <rect x="0" y="40" width="160" height="4" fill="#1e293b" />
    </svg>
  );
}

/* ================= 1. PERMANENT SKILL SHOP MODAL ================= */
interface PixelSkillShopModalProps {
  heroClass: HeroClassId;
  gold: number;
  skills: PermanentSkills;
  atkMul: number;
  critChance: number;
  critDmgMul: number;
  goldMul: number;
  goldenChance: number;
  stunPushbackPct: number;
  comboMaxMul: number;
  playerMaxHp: number;
  totalStartShields: number;
  atkCost: number;
  critCost: number;
  slowCost: number;
  greedCost: number;
  shieldCost: number;
  maxHpCost: number;
  comboCost: number;
  stunCost: number;
  passiveCost: number;
  refundNoticeGold?: number;
  onBuySkill: (key: SkillKey) => void;
  onClose: () => void;
}

export function PixelSkillShopModal({
  heroClass,
  gold,
  skills,
  atkMul,
  critChance,
  critDmgMul,
  goldMul,
  goldenChance,
  stunPushbackPct,
  comboMaxMul,
  playerMaxHp,
  totalStartShields,
  atkCost,
  critCost,
  slowCost,
  greedCost,
  shieldCost,
  maxHpCost,
  comboCost,
  stunCost,
  passiveCost,
  refundNoticeGold = 0,
  onBuySkill,
  onClose
}: PixelSkillShopModalProps) {
  const heroCfg = getHeroClassConfig(heroClass);
  const passiveLv = Math.max(0, Math.min(PASSIVE_MAX_LEVEL, skills.passive ?? 0));
  const passiveStats = getHeroPassiveStats(heroClass, passiveLv);
  const isPassiveMax = passiveLv >= PASSIVE_MAX_LEVEL;
  const canAffordPassive = !isPassiveMax && gold >= passiveCost;

  const costMap: Record<SkillKey, number> = {
    atk: atkCost,
    crit: critCost,
    slow: slowCost,
    greed: greedCost,
    startShield: shieldCost,
    maxHp: maxHpCost,
    comboMaster: comboCost,
    stunPower: stunCost,
    passive: passiveCost
  };

  const skillItems = HERO_SKILL_TREES[heroClass].map((meta) => ({
    key: meta.key,
    name: meta.name,
    level: skills[meta.key],
    maxLevel: meta.maxLevel,
    desc: meta.formatDesc({
      atkMul,
      critChance,
      critDmgMul,
      goldMul,
      goldenChance,
      stunPushbackPct,
      comboMaxMul,
      playerMaxHp,
      totalStartShields
    }),
    cost: costMap[meta.key],
    iconBg: meta.iconBg,
    pipColor: meta.pipColor
  }));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="ร้านอัปเกรดสกิล"
        className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden border-4 border-slate-900 bg-[#f7f4ec] shadow-[8px_8px_0_rgba(15,23,42,0.55)] animate-modal-pop"
      >
        {/* === PIXEL GUILD HEADER BANNER === */}
        <div className="relative overflow-hidden border-b-4 border-slate-900 px-5 py-4 sm:px-6 sm:py-5">
          <PixelShopBannerBg />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center border-2 border-slate-900 bg-sky-300 p-1 shadow-[2px_2px_0_#0f172a]">
                <PixelKnight heroClass={heroClass} isDashing={false} isHurt={false} sizeClass="w-10 h-10" disableIdle />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-black tracking-wide text-white [text-shadow:0_2px_0_#0f172a]">
                    สกิลอาชีพ: {heroCfg.name}
                  </h2>
                  <span className={`${heroCfg.badgeBg} border border-slate-900 px-2 py-0.5 text-[10px] font-black text-white shadow-[1px_1px_0_#0f172a]`}>
                    {heroCfg.roleTag}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-200 [text-shadow:0_1px_0_#0f172a]">
                  สกิลอัปแยกเฉพาะตัวละครนี้ • เหรียญทองใช้ร่วมกันทุกอาชีพ
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-1.5 border-2 border-slate-900 bg-amber-400 px-3 py-1.5 text-sm font-black text-amber-950 shadow-[2px_2px_0_#0f172a] tabular-nums">
                <span className="h-4 w-4 shrink-0">
                  <PixelSkillIcon type="coin" />
                </span>
                <span>{gold.toLocaleString()} G</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="ปิดหน้าต่าง"
                className="flex h-9 w-9 items-center justify-center border-2 border-slate-900 bg-slate-100 text-slate-800 shadow-[2px_2px_0_#0f172a] transition hover:bg-rose-500 hover:text-white active:translate-y-[1px] active:shadow-none cursor-pointer"
              >
                <X size={18} strokeWidth={3} />
              </button>
            </div>
          </div>
        </div>

        {/* === PIXEL GRID SKILL BODY === */}
        <div
          className="p-4 sm:p-6 space-y-3.5"
          style={{
            backgroundImage:
              'radial-gradient(rgba(148, 163, 184, 0.22) 1px, transparent 1px)',
            backgroundSize: '12px 12px'
          }}
        >
          {refundNoticeGold > 0 && (
            <div className="flex items-center justify-between gap-2 border-2 border-amber-700 bg-amber-100 px-3.5 py-2 text-xs font-black text-amber-950 shadow-[2px_2px_0_#92400e]">
              <span>ระบบคืนเงินอัปเกรดสกิลเดิมให้แล้ว +{refundNoticeGold.toLocaleString()}G! เลือกอัปสกิลประจำตัวละครที่ชอบได้เลย</span>
            </div>
          )}

          {/* Upgradeable Signature Class Passive Skill Card */}
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 border-2 border-slate-900 bg-white px-4 py-3 shadow-[3px_3px_0_#cbd5e1]">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="border border-slate-900 bg-amber-500 px-2 py-0.5 text-[10px] font-black text-white">
                  สกิลติดตัว
                </span>
                <span className="text-sm font-black text-slate-900">{heroCfg.passiveName}</span>
                <span className="border border-slate-900 bg-slate-900 px-1.5 py-0.5 text-[10px] font-black text-amber-300 tabular-nums">
                  {isPassiveMax ? 'MAX' : `Lv.${passiveLv + 1}`}
                </span>
              </div>
              <p className="mt-1 text-xs font-semibold text-slate-600 leading-relaxed">
                {passiveStats.desc}
              </p>
              {/* 5-Pip Pixel Upgrade Bar */}
              <div className="mt-2 flex items-center gap-1">
                {Array.from({ length: PASSIVE_MAX_LEVEL }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-2 w-5 border border-slate-900 ${
                      i < passiveLv ? 'bg-amber-400' : 'bg-slate-200'
                    }`}
                  />
                ))}
                <span className="ml-1.5 text-[10px] font-black text-slate-500 tabular-nums">
                  {passiveLv}/{PASSIVE_MAX_LEVEL}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={!canAffordPassive}
              onClick={() => onBuySkill('passive')}
              className={`shrink-0 min-w-[104px] border-2 px-3 py-2 text-center text-xs font-black transition-all tabular-nums ${
                isPassiveMax
                  ? 'border-slate-300 bg-slate-100 text-slate-400 cursor-not-allowed'
                  : canAffordPassive
                    ? 'border-slate-900 bg-amber-500 hover:bg-amber-400 text-white shadow-[0_3px_0_#78350f] active:translate-y-[1px] active:shadow-none cursor-pointer'
                    : 'border-slate-300 bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              {isPassiveMax ? 'เต็มแล้ว' : `${passiveCost.toLocaleString()} G`}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {skillItems.map((item) => {
              const isMax = item.maxLevel !== null && item.level >= item.maxLevel;
              const canAfford = !isMax && gold >= item.cost;

              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-3 border-2 border-slate-800 bg-white p-3.5 shadow-[3px_3px_0_#cbd5e1] transition-transform hover:-translate-y-0.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Framed Pixel Icon Slot */}
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center border-2 border-slate-900 ${item.iconBg} p-2 shadow-[inset_0_-3px_0_rgba(0,0,0,0.2)]`}
                    >
                      <PixelSkillIcon type={item.key} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-black text-slate-900">{item.name}</span>
                        <span className="border border-slate-300 bg-slate-100 px-1.5 py-0.5 text-[10px] font-black text-slate-600 tabular-nums leading-none">
                          Lv.{item.level}
                          {item.maxLevel !== null ? `/${item.maxLevel}` : ''}
                        </span>
                      </div>

                      <p className="mt-1 text-xs font-medium text-slate-500 truncate">{item.desc}</p>

                      {/* Pixel Level Pip Bar for capped skills */}
                      {item.maxLevel !== null && (
                        <div className="mt-1.5 flex items-center gap-0.5 flex-wrap" aria-hidden="true">
                          {Array.from({ length: item.maxLevel }).map((_, i) => (
                            <span
                              key={i}
                              className={`h-1.5 ${item.maxLevel! > 10 ? 'w-2' : 'w-2.5'} border border-slate-800/40 ${
                                i < item.level ? item.pipColor : 'bg-slate-200'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Retro Tactile Buy Button */}
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBuySkill(item.key)}
                    className={
                      isMax
                        ? 'shrink-0 border-2 border-amber-600/40 bg-amber-100 px-3 py-1.5 text-xs font-black text-amber-800 tracking-wider cursor-not-allowed'
                        : canAfford
                          ? 'shrink-0 inline-flex items-center gap-1 border-2 border-slate-900 bg-blue-600 px-3 py-1.5 text-xs font-black text-white tabular-nums shadow-[0_3px_0_#1e3a8a] transition hover:bg-blue-500 active:translate-y-[2px] active:shadow-none cursor-pointer'
                          : 'shrink-0 border-2 border-slate-300 bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-400 tabular-nums cursor-not-allowed'
                    }
                  >
                    {isMax ? 'MAX' : `${item.cost.toLocaleString()}G`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* === FOOTER SUMMARY (BOLD PIXEL STAT CHIPS) + CONTINUE === */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t-4 border-slate-900 bg-[#efeadd] px-4 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-2 tabular-nums">
            <div className="inline-flex items-center gap-1.5 border-2 border-slate-900 bg-white px-2.5 py-1.5 shadow-[2px_2px_0_#0f172a]">
              <span className="flex h-5 w-5 items-center justify-center bg-rose-500 p-0.5">
                <PixelSkillIcon type="atk" />
              </span>
              <span className="text-[11px] font-extrabold text-slate-500">ATK</span>
              <span className="text-sm font-black text-rose-600">x{atkMul.toFixed(2)}</span>
            </div>

            <div className="inline-flex items-center gap-1.5 border-2 border-slate-900 bg-white px-2.5 py-1.5 shadow-[2px_2px_0_#0f172a]">
              <span className="flex h-5 w-5 items-center justify-center bg-amber-500 p-0.5">
                <PixelSkillIcon type="crit" />
              </span>
              <span className="text-[11px] font-extrabold text-slate-500">CRIT</span>
              <span className="text-sm font-black text-amber-600">{Math.round(critChance * 100)}%</span>
            </div>

            <div className="inline-flex items-center gap-1.5 border-2 border-slate-900 bg-white px-2.5 py-1.5 shadow-[2px_2px_0_#0f172a]">
              <span className="flex h-5 w-5 items-center justify-center bg-red-500 p-0.5">
                <PixelSkillIcon type="maxHp" />
              </span>
              <span className="text-[11px] font-extrabold text-slate-500">HP</span>
              <span className="text-sm font-black text-red-600">{playerMaxHp}</span>
            </div>

            <div className="inline-flex items-center gap-1.5 border-2 border-slate-900 bg-white px-2.5 py-1.5 shadow-[2px_2px_0_#0f172a]">
              <span className="flex h-5 w-5 items-center justify-center bg-indigo-500 p-0.5">
                <PixelSkillIcon type="startShield" />
              </span>
              <span className="text-[11px] font-extrabold text-slate-500">โล่</span>
              <span className="text-sm font-black text-indigo-600">{totalStartShields}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="border-2 border-slate-900 bg-blue-600 px-5 py-2 text-sm font-black text-white shadow-[0_3px_0_#1e3a8a] transition hover:bg-blue-500 active:translate-y-[2px] active:shadow-none cursor-pointer"
          >
            พร้อมลุยต่อ!
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= 2. GAME OVER SUMMARY MODAL ================= */
interface PixelGameOverModalProps {
  floor: number;
  bestFloor: number;
  bossName: string;
  bossTier: number;
  bossSpriteId: MonsterSpriteId;
  runGoldEarned: number;
  runExpEarned: number;
  expSaveStatus?: 'idle' | 'saving' | 'saved' | 'guest';
  liveWpm: number;
  accuracy: number;
  totalDamage: number;
  gold: number;
  bossesDefeated: number;
  wordsCleared: number;
  onOpenShop: () => void;
  onOpenLeaderboard?: () => void;
  onRetry: () => void;
}

export function PixelGameOverModal({
  floor,
  bestFloor,
  bossName,
  bossTier,
  bossSpriteId,
  runGoldEarned,
  runExpEarned,
  expSaveStatus = 'idle',
  liveWpm,
  accuracy,
  totalDamage,
  gold,
  bossesDefeated,
  wordsCleared,
  onOpenShop,
  onOpenLeaderboard,
  onRetry
}: PixelGameOverModalProps) {
  const isNewRecord = floor >= bestFloor && floor > 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="สรุปผลรอบหอคอย"
        className="w-full max-w-lg overflow-hidden border-4 border-slate-900 bg-[#f7f4ec] shadow-[8px_8px_0_rgba(15,23,42,0.55)] animate-modal-pop"
      >
        {/* === PIXEL TWILIGHT TOWER BANNER === */}
        <div className="relative overflow-hidden border-b-4 border-slate-900 px-5 pt-5 pb-4 text-center">
          <PixelGameOverBannerBg />

          <div className="relative z-10 flex flex-col items-center">
            {/* Top Status Tag */}
            <div className="inline-flex items-center gap-1.5 border-2 border-slate-900 bg-rose-600 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-white shadow-[2px_2px_0_#0f172a]">
              <span className="h-3.5 w-3.5">
                <PixelSkillIcon type="skull" />
              </span>
              <span>{isNewRecord ? 'สถิติใหม่! GAME OVER' : 'GAME OVER'}</span>
            </div>

            {/* Defeated-By Monster Showcase */}
            <div className="mt-2 flex items-center justify-center">
              <div className="relative flex items-center justify-center">
                <BossAvatar
                  tier={bossTier}
                  spriteId={bossSpriteId}
                  isHit={false}
                  isAttacking={false}
                  isStunned={false}
                  sizeClass="w-20 h-20"
                  disableIdle
                />
              </div>
            </div>

            <h2 className="mt-1 text-2xl font-black tracking-wide text-white [text-shadow:0_2px_0_#0f172a]">
              จบรอบหอคอยที่ชั้น {floor}
            </h2>

            <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs font-bold text-slate-100">
              <span className="[text-shadow:0_1px_0_#0f172a]">
                พ่ายแพ้ให้กับ <strong className="text-white">{bossName}</strong>
              </span>
              <span className="inline-flex items-center gap-1 border-2 border-slate-900 bg-amber-400 px-2.5 py-0.5 font-black text-amber-950 shadow-[2px_2px_0_#0f172a] tabular-nums">
                <span className="h-3.5 w-3.5 shrink-0">
                  <PixelSkillIcon type="coin" />
                </span>
                <span>+{runGoldEarned.toLocaleString()}G</span>
              </span>
              {runExpEarned > 0 && (
                <span className="inline-flex items-center gap-1 border-2 border-slate-900 bg-blue-600 px-2.5 py-0.5 font-black text-white shadow-[2px_2px_0_#0f172a] tabular-nums">
                  <span className="h-3.5 w-3.5 shrink-0">
                    <PixelSkillIcon type="bolt" />
                  </span>
                  <span>+{runExpEarned.toLocaleString()} EXP</span>
                </span>
              )}
            </div>
            {runExpEarned > 0 && expSaveStatus === 'guest' && (
              <div className="mt-1.5 text-[11px] font-bold text-amber-200 [text-shadow:0_1px_0_#0f172a]">
                เข้าสู่ระบบเพื่อบันทึก EXP แรงค์และสถิติขึ้นอันดับ
              </div>
            )}
          </div>
        </div>

        {/* === PIXEL STATS BODY (2x2 VIBRANT SOLID-COLOR CARDS) === */}
        <div
          className="p-5 space-y-4"
          style={{
            backgroundImage:
              'radial-gradient(rgba(148, 163, 184, 0.22) 1px, transparent 1px)',
            backgroundSize: '12px 12px'
          }}
        >
          <div className="grid grid-cols-2 gap-3 tabular-nums">
            {/* WPM */}
            <div className="flex items-center gap-3 border-2 border-slate-900 border-t-4 border-t-blue-600 bg-white px-3.5 py-3 shadow-[3px_3px_0_#0f172a]">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-slate-900 bg-blue-600 p-1.5 shadow-[inset_0_-3px_0_rgba(0,0,0,0.22)]">
                <PixelSkillIcon type="bolt" />
              </div>
              <div className="min-w-0 text-left">
                <div className="text-[11px] font-black text-slate-600">ความเร็ว (WPM)</div>
                <div className="text-xl font-black text-blue-600 leading-tight truncate">
                  {liveWpm}
                </div>
              </div>
            </div>

            {/* Accuracy */}
            <div className="flex items-center gap-3 border-2 border-slate-900 border-t-4 border-t-emerald-600 bg-white px-3.5 py-3 shadow-[3px_3px_0_#0f172a]">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-slate-900 bg-emerald-600 p-1.5 shadow-[inset_0_-3px_0_rgba(0,0,0,0.22)]">
                <PixelSkillIcon type="target" />
              </div>
              <div className="min-w-0 text-left">
                <div className="text-[11px] font-black text-slate-600">ความแม่นยำ</div>
                <div className="text-xl font-black text-emerald-600 leading-tight truncate">
                  {accuracy}%
                </div>
              </div>
            </div>

            {/* Total Damage */}
            <div className="flex items-center gap-3 border-2 border-slate-900 border-t-4 border-t-rose-600 bg-white px-3.5 py-3 shadow-[3px_3px_0_#0f172a]">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-slate-900 bg-rose-600 p-1.5 shadow-[inset_0_-3px_0_rgba(0,0,0,0.22)]">
                <PixelSkillIcon type="sword" />
              </div>
              <div className="min-w-0 text-left">
                <div className="text-[11px] font-black text-slate-600">ดาเมจรวม</div>
                <div className="text-lg font-black text-rose-600 leading-tight truncate">
                  {totalDamage.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Total Gold */}
            <div className="flex items-center gap-3 border-2 border-slate-900 border-t-4 border-t-amber-500 bg-white px-3.5 py-3 shadow-[3px_3px_0_#0f172a]">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-slate-900 bg-amber-500 p-1.5 shadow-[inset_0_-3px_0_rgba(0,0,0,0.22)]">
                <PixelSkillIcon type="coin" />
              </div>
              <div className="min-w-0 text-left">
                <div className="text-[11px] font-black text-slate-600">เงินสะสม</div>
                <div className="text-lg font-black text-amber-600 leading-tight truncate">
                  {gold.toLocaleString()}G
                </div>
              </div>
            </div>
          </div>

          {/* Run Record Strip */}
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-2 border-slate-300 bg-[#efeadd] px-3 py-2 text-xs font-bold text-slate-600 tabular-nums">
            <span>ปราบบอส {bossesDefeated} ตัว</span>
            <span className="text-slate-400">•</span>
            <span>พิมพ์ {wordsCleared} คำ</span>
            <span className="text-slate-400">•</span>
            <span>
              สถิติสูงสุด <strong className="text-slate-900">ชั้น {bestFloor}</strong>
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onOpenShop}
              className="flex-1 inline-flex items-center justify-center gap-2 border-2 border-slate-900 bg-amber-400 px-4 py-2.5 text-sm font-black text-amber-950 shadow-[0_3px_0_#92400e] transition hover:bg-amber-300 active:translate-y-[2px] active:shadow-none cursor-pointer tabular-nums"
            >
              <span className="h-4 w-4 shrink-0">
                <PixelSkillIcon type="anvil" />
              </span>
              <span className="truncate">อัปสกิล ({gold.toLocaleString()}G)</span>
            </button>

            <button
              type="button"
              onClick={onRetry}
              className="flex-1 inline-flex items-center justify-center gap-2 border-2 border-slate-900 bg-blue-600 px-4 py-2.5 text-sm font-black text-white shadow-[0_3px_0_#1e3a8a] transition hover:bg-blue-500 active:translate-y-[2px] active:shadow-none cursor-pointer"
            >
              <span className="h-4 w-4 shrink-0">
                <PixelSkillIcon type="replay" />
              </span>
              <span>ลุยอีกรอบ (Enter)</span>
            </button>
          </div>

          {onOpenLeaderboard && (
            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="w-full inline-flex items-center justify-center gap-2 border-2 border-slate-800 bg-white px-4 py-2 text-xs font-black text-slate-800 shadow-[2px_2px_0_#cbd5e1] transition hover:bg-amber-50 hover:border-amber-600 cursor-pointer"
            >
              <span>🏆 ดูอันดับหอคอยทั้งหมด</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ================= 3. HERO CLASS SELECT MODAL ================= */
interface PixelHeroSelectModalProps {
  selectedHero: HeroClassId;
  unlockedHeroes: HeroClassId[];
  gold: number;
  onSelectHero: (id: HeroClassId) => void;
  onUnlockHero: (id: HeroClassId) => void;
  onClose: () => void;
}

function PixelStatPips({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-slate-600">
      <span className="shrink-0">{label}</span>
      <div className="flex items-center gap-0.5" aria-label={`${label} ${value} เต็ม 5`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <span
            key={i}
            className={`h-2 w-2.5 border border-slate-800/35 ${i < value ? color : 'bg-slate-200'}`}
          />
        ))}
      </div>
    </div>
  );
}

export function PixelHeroSelectModal({
  selectedHero,
  unlockedHeroes,
  gold,
  onSelectHero,
  onUnlockHero,
  onClose
}: PixelHeroSelectModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="เลือกตัวละคร"
        className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden border-4 border-slate-900 bg-[#f7f4ec] shadow-[8px_8px_0_rgba(15,23,42,0.55)] animate-modal-pop"
      >
        {/* === PIXEL HERO TAVERN HEADER === */}
        <div className="relative overflow-hidden border-b-4 border-slate-900 px-5 py-4 sm:px-6 sm:py-5">
          <PixelShopBannerBg />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-slate-900 bg-sky-400 p-1 shadow-[2px_2px_0_#0f172a]">
                <PixelKnight heroClass={selectedHero} isDashing={false} isHurt={false} sizeClass="w-9 h-9" disableIdle />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black tracking-wide text-white [text-shadow:0_2px_0_#0f172a]">
                  เลือกสายอาชีพตัวละคร
                </h2>
                <p className="text-xs font-semibold text-slate-200 [text-shadow:0_1px_0_#0f172a]">
                  แต่ละอาชีพมีความยาวคำ พลังโจมตี เลือด และสกิลเฉพาะตัวที่ต่างกัน
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-1.5 border-2 border-slate-900 bg-amber-400 px-3 py-1.5 text-sm font-black text-amber-950 shadow-[2px_2px_0_#0f172a] tabular-nums">
                <span className="h-4 w-4 shrink-0">
                  <PixelSkillIcon type="coin" />
                </span>
                <span>{gold.toLocaleString()} G</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="ปิดหน้าต่าง"
                className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-slate-900 bg-slate-100 text-slate-800 shadow-[2px_2px_0_#0f172a] transition hover:bg-rose-500 hover:text-white active:translate-y-[1px] active:shadow-none cursor-pointer"
              >
                <X size={18} strokeWidth={3} />
              </button>
            </div>
          </div>
        </div>

        {/* === HERO CARDS === */}
        <div
          className="p-4 sm:p-6"
          style={{
            backgroundImage:
              'radial-gradient(rgba(148, 163, 184, 0.22) 1px, transparent 1px)',
            backgroundSize: '12px 12px'
          }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {HERO_CLASSES.map((hero) => {
              const unlockCost = getHeroUnlockCost(hero.id);
              const isUnlocked = unlockCost <= 0 || unlockedHeroes.includes(hero.id);
              const isSelected = isUnlocked && hero.id === selectedHero;
              const canAfford = gold >= unlockCost;

              const cardInner = (
                <>
                  {/* Top Row: Portrait + Name + Badges */}
                  <div>
                    <div className="flex items-start gap-3">
                      <div
                        className={`relative flex h-16 w-16 shrink-0 items-center justify-center border-2 border-slate-900 overflow-hidden shadow-[inset_0_-3px_0_rgba(15,23,42,0.18)] ${
                          isUnlocked
                            ? 'bg-gradient-to-b from-sky-300 via-sky-200 to-emerald-200'
                            : 'bg-gradient-to-b from-slate-700 via-slate-600 to-slate-800'
                        }`}
                      >
                        <PixelKnight
                          heroClass={hero.id}
                          isDashing={false}
                          isHurt={false}
                          sizeClass={`w-14 h-14 ${isUnlocked ? '' : 'opacity-85'}`}
                          disableIdle
                        />
                        {!isUnlocked && (
                          <span className="absolute bottom-0.5 right-0.5 flex h-5 w-5 items-center justify-center border border-slate-900 bg-slate-900/90 p-0.5 shadow-[1px_1px_0_#0f172a]">
                            <PixelSkillIcon type="lock" />
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-[15px] font-black text-slate-900 whitespace-nowrap">{hero.name}</span>
                          {isSelected ? (
                            <span className="shrink-0 whitespace-nowrap border border-blue-700 bg-blue-600 px-1.5 py-0.5 text-[10px] font-black text-white">
                              เลือกอยู่
                            </span>
                          ) : !isUnlocked ? (
                            <span className="shrink-0 whitespace-nowrap inline-flex items-center gap-1 border border-amber-700 bg-amber-100 px-1.5 py-0.5 text-[10px] font-black text-amber-900">
                              <span className="h-3 w-3 shrink-0">
                                <PixelSkillIcon type="lock" />
                              </span>
                              <span>ล็อก</span>
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1">
                          <span className={`${hero.badgeBg} whitespace-nowrap px-1.5 py-0.5 text-[10px] font-black text-white`}>
                            {hero.roleTag}
                          </span>
                          <span className="whitespace-nowrap border border-slate-300 bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                            {hero.wordLengthLabel}
                          </span>
                          {hero.buffBadge && (
                            <span
                              className={`whitespace-nowrap px-1.5 py-0.5 text-[10px] font-black border ${
                                hero.buffType === 'new'
                                  ? 'border-orange-700 bg-orange-500 text-white'
                                  : 'border-emerald-700 bg-emerald-600 text-white'
                              }`}
                            >
                              {hero.buffBadge}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <p className="mt-2.5 text-xs font-medium text-slate-600 leading-relaxed">
                      {hero.summary}
                    </p>
                    {hero.buffSummary && (
                      <div
                        className={`mt-2 border px-2 py-1 text-[10px] font-bold leading-snug ${
                          hero.buffType === 'new'
                            ? 'border-orange-300 bg-orange-50 text-orange-900'
                            : 'border-emerald-300 bg-emerald-50 text-emerald-900'
                        }`}
                      >
                        {hero.buffType === 'new' ? '★ ใหม่: ' : '▲ บัพ: '}
                        {hero.buffSummary}
                      </div>
                    )}
                  </div>

                  {/* Stat Pips + Trait Strip / Unlock Purchase */}
                  <div className="mt-3 pt-2.5 border-t border-slate-200 space-y-1.5">
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                      <PixelStatPips label="โจมตี" value={hero.stats.atk} color="bg-rose-500" />
                      <PixelStatPips label="เลือด" value={hero.stats.hp} color="bg-red-500" />
                      <PixelStatPips label="พิมพ์ไว" value={hero.stats.speed} color="bg-emerald-500" />
                      <PixelStatPips
                        label={hero.id === 'mage' ? 'สตั้น' : 'คริติคอล'}
                        value={hero.id === 'mage' ? hero.stats.stun : hero.stats.crit}
                        color={hero.id === 'mage' ? 'bg-violet-500' : 'bg-amber-400'}
                      />
                    </div>
                    <div className="mt-2 border border-slate-200 bg-[#f7f4ec] px-2 py-1 text-[10px] font-extrabold text-slate-700">
                      {hero.trait}
                    </div>
                    {!isUnlocked ? (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onUnlockHero(hero.id)}
                        className={`mt-2 w-full inline-flex items-center justify-center gap-1.5 border-2 px-3 py-1.5 text-xs font-black transition tabular-nums ${
                          canAfford
                            ? 'border-slate-900 bg-amber-400 text-amber-950 shadow-[0_3px_0_#92400e] hover:bg-amber-300 active:translate-y-[2px] active:shadow-none cursor-pointer'
                            : 'border-slate-400 bg-slate-200 text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        {canAfford ? (
                          <>
                            <span className="h-3.5 w-3.5 shrink-0">
                              <PixelSkillIcon type="coin" />
                            </span>
                            <span>ปลดล็อก • {unlockCost.toLocaleString()} G</span>
                          </>
                        ) : (
                          <>
                            <span className="h-3.5 w-3.5 shrink-0">
                              <PixelSkillIcon type="lock" />
                            </span>
                            <span>ปลดล็อก {unlockCost.toLocaleString()} G</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <div
                        className={`mt-2 w-full inline-flex items-center justify-center gap-1.5 border-2 px-3 py-1.5 text-xs font-black ${
                          isSelected
                            ? 'border-blue-700 bg-blue-600 text-white'
                            : 'border-slate-300 bg-slate-100 text-slate-700 group-hover:border-slate-800 group-hover:bg-slate-800 group-hover:text-white transition-colors'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <span className="h-3.5 w-3.5 shrink-0">
                              <PixelSkillIcon type="check" />
                            </span>
                            <span>กำลังเลือกตัวนี้</span>
                          </>
                        ) : (
                          <span>เลือกเล่นตัวนี้</span>
                        )}
                      </div>
                    )}
                  </div>
                </>
              );

              if (isUnlocked) {
                return (
                  <button
                    key={hero.id}
                    type="button"
                    onClick={() => onSelectHero(hero.id)}
                    className={`group relative flex flex-col justify-between text-left border-2 p-3.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/80 shadow-[4px_4px_0_#1d4ed8] -translate-y-0.5'
                        : 'border-slate-800 bg-white shadow-[3px_3px_0_#cbd5e1] hover:-translate-y-0.5 hover:border-slate-900'
                    }`}
                  >
                    {cardInner}
                  </button>
                );
              }

              return (
                <div
                  key={hero.id}
                  className="relative flex flex-col justify-between text-left border-2 border-slate-700 bg-slate-50/90 p-3.5 shadow-[3px_3px_0_#cbd5e1]"
                >
                  {cardInner}
                </div>
              );
            })}
          </div>
        </div>

        {/* === FOOTER === */}
        <div className="flex items-center justify-between gap-3 border-t-2 border-slate-300 bg-[#efeadd] px-5 py-3.5 sm:px-6">
          <span className="text-xs font-bold text-slate-600">
            เลือกอาชีพแล้วกดปุ่มเพื่อเริ่มลุยหอคอยได้ทันที
          </span>
          <button
            type="button"
            onClick={onClose}
            className="border-2 border-slate-900 bg-blue-600 px-5 py-2 text-sm font-black text-white shadow-[0_3px_0_#1e3a8a] transition hover:bg-blue-500 active:translate-y-[2px] active:shadow-none cursor-pointer"
          >
            พร้อมลุย!
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= 4. BOSS TOWER LEADERBOARD MODAL ================= */
export interface BossLeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  image?: string | null;
  bestFloor: number;
  heroClass: HeroClassId;
  bestWpm: number;
  difficulty: 'normal' | 'hard';
  isEndless: boolean;
  isCurrentUser: boolean;
}

interface PixelLeaderboardModalProps {
  entries: BossLeaderboardEntry[];
  myRank: number | null;
  myEntry: BossLeaderboardEntry | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  localBestFloor: number;
  localHeroClass: HeroClassId;
  onRefresh: () => void;
  onClose: () => void;
}

function PixelTrophyIcon() {
  return (
    <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className="w-full h-full">
      <rect x="3" y="1" width="6" height="5" fill="#facc15" />
      <rect x="4" y="2" width="4" height="3" fill="#fde047" />
      <rect x="1" y="2" width="2" height="2" fill="#d97706" />
      <rect x="9" y="2" width="2" height="2" fill="#d97706" />
      <rect x="4" y="6" width="4" height="1" fill="#d97706" />
      <rect x="5" y="7" width="2" height="2" fill="#f59e0b" />
      <rect x="3" y="9" width="6" height="2" fill="#92400e" />
      <rect x="4" y="9" width="4" height="1" fill="#facc15" />
      <rect x="4" y="2" width="1" height="2" fill="#ffffff" />
    </svg>
  );
}

export function PixelLeaderboardModal({
  entries,
  myRank,
  myEntry,
  isLoggedIn,
  isLoading,
  localBestFloor,
  localHeroClass,
  onRefresh,
  onClose
}: PixelLeaderboardModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="อันดับหอคอยปราบบอส"
        className="relative flex h-[78vh] max-h-[680px] min-h-[460px] w-full max-w-2xl flex-col overflow-hidden border-4 border-slate-900 bg-[#f7f4ec] shadow-[8px_8px_0_rgba(15,23,42,0.55)] animate-modal-pop"
      >
        {/* === PIXEL HALL OF FAME HEADER === */}
        <div className="relative overflow-hidden border-b-4 border-slate-900 px-5 py-4 sm:px-6 shrink-0">
          <PixelGameOverBannerBg />
          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-slate-900 bg-white p-2 shadow-[2px_2px_0_#0f172a]">
                <PixelTrophyIcon />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black tracking-wide text-white [text-shadow:0_2px_0_#0f172a]">
                  อันดับหอคอยปราบบอส
                </h2>
                <p className="text-xs font-semibold text-slate-200 [text-shadow:0_1px_0_#0f172a]">
                  จัดอันดับผู้กล้าที่ไต่ไปได้ไกลที่สุด • ผ่านด่าน 12 (ชั้น 120) ปลดล็อกโหมดไร้ขีดจำกัด ∞
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้าต่าง"
              className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-slate-900 bg-slate-100 text-slate-800 shadow-[2px_2px_0_#0f172a] transition hover:bg-rose-500 hover:text-white active:translate-y-[1px] active:shadow-none cursor-pointer"
            >
              <X size={18} strokeWidth={3} />
            </button>
          </div>
        </div>

        {/* === LEADERBOARD LIST (LOGGED-IN PLAYERS ONLY) === */}
        <div
          className="flex-1 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden p-4 sm:p-5 space-y-2.5"
          style={{
            backgroundImage:
              'radial-gradient(rgba(148, 163, 184, 0.22) 1px, transparent 1px)',
            backgroundSize: '12px 12px'
          }}
        >
          {isLoading ? (
            <div className="py-16 text-center text-sm font-bold text-slate-500">
              กำลังโหลดอันดับผู้กล้า...
            </div>
          ) : entries.length === 0 ? (
            <div className="border-2 border-slate-800 bg-white p-8 text-center shadow-[3px_3px_0_#cbd5e1]">
              <p className="text-base font-black text-slate-800">ยังไม่มีสถิติในตารางอันดับ</p>
              <p className="mt-1 text-xs font-medium text-slate-500">
                เข้าสู่ระบบและเริ่มไต่หอคอยเพื่อเป็นคนแรกที่ขึ้นอันดับ 1 เลย!
              </p>
            </div>
          ) : (
            entries.map((entry) => {
              const heroCfg = getHeroClassConfig(entry.heroClass);
              const rankBadgeClass =
                entry.rank === 1
                  ? 'bg-amber-400 text-amber-950 border-slate-900'
                  : entry.rank === 2
                    ? 'bg-slate-300 text-slate-900 border-slate-900'
                    : entry.rank === 3
                      ? 'bg-orange-400 text-orange-950 border-slate-900'
                      : 'bg-slate-100 text-slate-700 border-slate-300';

              return (
                <div
                  key={entry.userId}
                  className={`flex items-center justify-between gap-3 border-2 px-3 py-2.5 transition ${
                    entry.isCurrentUser
                      ? 'border-blue-600 bg-blue-50 shadow-[3px_3px_0_#1d4ed8]'
                      : 'border-slate-800 bg-white shadow-[3px_3px_0_#cbd5e1]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Rank Number */}
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center border-2 text-sm font-black tabular-nums ${rankBadgeClass}`}
                    >
                      #{entry.rank}
                    </div>

                    {/* Hero Mini Sprite */}
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-slate-800 bg-sky-100 overflow-hidden">
                      <PixelKnight
                        heroClass={entry.heroClass}
                        isDashing={false}
                        isHurt={false}
                        sizeClass="w-9 h-9"
                        disableIdle
                      />
                    </div>

                    {/* Name + Hero Class + WPM */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-black text-slate-900 truncate max-w-[160px] sm:max-w-[220px]">
                          {entry.displayName}
                        </span>
                        {entry.isCurrentUser && (
                          <span className="bg-blue-600 px-1.5 py-0.5 text-[10px] font-black text-white">
                            คุณ
                          </span>
                        )}
                        <span className={`${heroCfg.badgeBg} px-1.5 py-0.5 text-[10px] font-black text-white`}>
                          {heroCfg.name}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] font-bold text-slate-500 tabular-nums">
                        <span>{entry.bestWpm} WPM</span>
                        {entry.difficulty === 'hard' && (
                          <span className="text-rose-600 font-extrabold">• โหมดเดือด</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Floor Score */}
                  <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                    {entry.isEndless && (
                      <span className="border-2 border-slate-900 bg-purple-600 px-1.5 py-0.5 text-[10px] font-black text-white">
                        ∞ ไร้ขีดจำกัด
                      </span>
                    )}
                    <div className="border-2 border-slate-900 bg-amber-300 px-2.5 py-1 text-sm font-black text-slate-950 shadow-[2px_2px_0_#0f172a]">
                      ชั้น {entry.bestFloor}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* === FOOTER: MY RANK + ACTIONS === */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t-4 border-slate-900 bg-[#efeadd] px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5 text-xs font-bold text-slate-700 tabular-nums">
            <div className="flex h-8 w-8 items-center justify-center border-2 border-slate-900 bg-sky-100">
              <PixelKnight
                heroClass={isLoggedIn && myEntry ? myEntry.heroClass : localHeroClass}
                isDashing={false}
                isHurt={false}
                sizeClass="w-7 h-7"
                disableIdle
              />
            </div>
            {isLoggedIn && myEntry ? (
              <span className="flex items-center gap-1.5 flex-wrap">
                <span>
                  อันดับของคุณ: <strong className="text-blue-700 text-sm">#{myRank}</strong> • สูงสุด{' '}
                  <strong className="text-slate-900 text-sm">ชั้น {myEntry.bestFloor}</strong>
                </span>
                <span className={`${getHeroClassConfig(myEntry.heroClass).badgeBg} px-1.5 py-0.5 text-[10px] font-black text-white`}>
                  {getHeroClassConfig(myEntry.heroClass).name}
                </span>
              </span>
            ) : isLoggedIn ? (
              <span>
                สถิติในเครื่อง: <strong className="text-slate-900">ชั้น {localBestFloor || 1}</strong> (เล่นจบ 1 รอบเพื่อขึ้นตาราง)
              </span>
            ) : (
              <span>
                สถิติของคุณ: <strong className="text-slate-900">ชั้น {localBestFloor || 1}</strong> • เข้าสู่ระบบเพื่อบันทึกขึ้นอันดับโลก
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRefresh}
              className="border-2 border-slate-800 bg-white px-3 py-1.5 text-xs font-black text-slate-700 shadow-[2px_2px_0_#cbd5e1] transition hover:bg-slate-50 cursor-pointer"
            >
              รีเฟรช
            </button>
            <button
              type="button"
              onClick={onClose}
              className="border-2 border-slate-900 bg-blue-600 px-4 py-1.5 text-xs font-black text-white shadow-[0_3px_0_#1e3a8a] transition hover:bg-blue-500 active:translate-y-[2px] active:shadow-none cursor-pointer"
            >
              ปิด
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= 5. HOW-TO-PLAY TUTORIAL MODAL ================= */
interface PixelTutorialModalProps {
  dontShowAgain: boolean;
  onToggleDontShowAgain: (checked: boolean) => void;
  onClose: () => void;
}

export function PixelTutorialModal({
  dontShowAgain,
  onToggleDontShowAgain,
  onClose
}: PixelTutorialModalProps) {
  const steps = [
    {
      num: '1',
      title: 'พิมพ์คำ + กด Spacebar เพื่อโจมตี',
      desc: 'พิมพ์คำที่แสดงด้านล่างให้ถูกต้องแล้วกด Spacebar ตัวละครจะโจมตีมอนสเตอร์ทันที ยิ่งพิมพ์ต่อเนื่องคอมโบยิ่งแรง! (ถ้าพิมพ์ผิดจะตีวืดและคอมโบหลุด)',
      iconBg: 'bg-blue-600',
      icon: 'atk' as const
    },
    {
      num: '2',
      title: 'คำสีทอง = คริติคอล + สตั้นบอส!',
      desc: 'คำที่เรืองแสงสีทองจะติดคริติคอล 100% พร้อมสตั้นมอนสเตอร์และผลักหลอดชาร์จโจมตีกลับ ช่วยหยุดไม่ให้โดนตีได้ทันเวลา',
      iconBg: 'bg-amber-500',
      icon: 'stunPower' as const
    },
    {
      num: '3',
      title: 'ระวังหลอดสีขาวใต้เลือดมอนสเตอร์',
      desc: 'เมื่อหลอดสีขาวชาร์จเต็ม มอนสเตอร์จะโจมตีเรา -1 หัวใจ หากมีหัวใจขอบสีทอง (โล่) จะช่วยรับดาเมจแทนให้ 1 ครั้ง',
      iconBg: 'bg-rose-500',
      icon: 'startShield' as const
    },
    {
      num: '4',
      title: 'เลือก 5 อาชีพ • อัปสกิล • ไต่สู่โหมดไร้ขีดจำกัด',
      desc: 'เงินและสกิลจะอยู่ถาวร! เปลี่ยนอาชีพและอัปสกิลได้ก่อนเริ่มเกม และเมื่อพิชิตด่าน 12 (ชั้น 120) จะปลดล็อกโหมดไร้ขีดจำกัด ∞ พร้อมตารางอันดับโลก',
      iconBg: 'bg-violet-600',
      icon: 'greed' as const
    }
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="วิธีเล่นหอคอยปราบบอส"
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden border-4 border-slate-900 bg-[#f7f4ec] shadow-[8px_8px_0_rgba(15,23,42,0.55)] animate-modal-pop"
      >
        {/* === PIXEL GUIDE HEADER === */}
        <div className="relative overflow-hidden border-b-4 border-slate-900 px-5 py-4 sm:px-6 sm:py-5">
          <PixelShopBannerBg />
          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-slate-900 bg-sky-400 p-1 shadow-[2px_2px_0_#0f172a]">
                <PixelKnight heroClass="knight" isDashing={false} isHurt={false} sizeClass="w-9 h-9" disableIdle />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black tracking-wide text-white [text-shadow:0_2px_0_#0f172a]">
                  วิธีเล่นหอคอยปราบบอส
                </h2>
                <p className="text-xs font-semibold text-slate-200 [text-shadow:0_1px_0_#0f172a]">
                  คู่มือฉบับไวสำหรับผู้กล้า • อ่านจบเริ่มพิมพ์สู้ได้เลย!
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้าต่าง"
              className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-slate-900 bg-slate-100 text-slate-800 shadow-[2px_2px_0_#0f172a] transition hover:bg-rose-500 hover:text-white active:translate-y-[1px] active:shadow-none cursor-pointer"
            >
              <X size={18} strokeWidth={3} />
            </button>
          </div>
        </div>

        {/* === 4 TUTORIAL STEP CARDS === */}
        <div
          className="p-4 sm:p-6 space-y-4"
          style={{
            backgroundImage:
              'radial-gradient(rgba(148, 163, 184, 0.22) 1px, transparent 1px)',
            backgroundSize: '12px 12px'
          }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {steps.map((step) => (
              <div
                key={step.num}
                className="flex flex-col gap-2.5 border-2 border-slate-800 bg-white p-4 shadow-[3px_3px_0_#cbd5e1]"
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center border-2 border-slate-900 ${step.iconBg} p-1.5`}
                  >
                    <PixelSkillIcon type={step.icon} />
                  </div>
                  <div className="min-w-0">
                    <span className="inline-block border border-slate-300 bg-slate-100 px-1.5 py-0.5 text-[10px] font-black text-slate-600 leading-none">
                      ขั้นตอนที่ {step.num}
                    </span>
                    <h3 className="mt-1 text-sm font-black text-slate-900 leading-snug">
                      {step.title}
                    </h3>
                  </div>
                </div>
                <p className="text-xs font-medium text-slate-600 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Quick Keyboard Shortcut Strip */}
          <div className="flex flex-wrap items-center justify-center gap-3 border-2 border-slate-300 bg-[#efeadd] px-3.5 py-2.5 text-xs font-bold text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <kbd className="border-2 border-slate-800 bg-white px-2 py-0.5 text-[11px] font-black text-slate-900 shadow-[0_2px_0_#0f172a]">
                พิมพ์ตัวอักษร
              </kbd>
              <span>เริ่มสู้ทันที</span>
            </span>
            <span className="text-slate-400">•</span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="border-2 border-slate-800 bg-white px-2 py-0.5 text-[11px] font-black text-slate-900 shadow-[0_2px_0_#0f172a]">
                Spacebar
              </kbd>
              <span>ปล่อยท่าโจมตี</span>
            </span>
            <span className="text-slate-400">•</span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="border-2 border-slate-800 bg-white px-2 py-0.5 text-[11px] font-black text-slate-900 shadow-[0_2px_0_#0f172a]">
                Backspace
              </kbd>
              <span>ลบแก้คำผิด</span>
            </span>
          </div>
        </div>

        {/* === FOOTER === */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t-4 border-slate-900 bg-[#efeadd] px-5 py-3.5 sm:px-6">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => onToggleDontShowAgain(e.target.checked)}
              className="h-4 w-4 accent-blue-600 cursor-pointer"
            />
            <span>ไม่ต้องแสดงอัตโนมัติในครั้งถัดไป</span>
          </label>

          <button
            type="button"
            onClick={onClose}
            className="border-2 border-slate-900 bg-blue-600 px-5 py-2 text-sm font-black text-white shadow-[0_3px_0_#1e3a8a] transition hover:bg-blue-500 active:translate-y-[2px] active:shadow-none cursor-pointer"
          >
            เข้าใจแล้ว ลุยเลย!
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= 6. STAGE WARP / CHECKPOINT MODAL (CAPPED AT FLOOR 120 / ENDLESS 121) ================= */
interface PixelStageWarpModalProps {
  bestFloor: number;
  selectedStartFloor: number;
  onSelectStartFloor: (startFloor: number) => void;
  onClose: () => void;
}

export function PixelStageWarpModal({
  bestFloor,
  selectedStartFloor,
  onSelectStartFloor,
  onClose
}: PixelStageWarpModalProps) {
  const stages = Array.from({ length: 12 }, (_, idx) => {
    const stageNum = idx + 1;
    const startFloor = idx * 10 + 1; // 1, 11, 21, ..., 111
    const unlocked = stageNum === 1 || bestFloor >= startFloor - 1;
    const stageBoss = getBossForFloor(stageNum * 10, 'normal');
    return {
      stageNum,
      startFloor,
      endFloor: stageNum * 10,
      biomeName: getBiomeName(stageNum),
      bossSpriteId: stageBoss.spriteId,
      bossTier: stageBoss.tier,
      unlocked
    };
  });

  const endlessUnlocked = bestFloor >= 120;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="เลือกด่านเริ่มต้น (ข้ามด่าน)"
        className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden border-4 border-slate-900 bg-[#f7f4ec] shadow-[8px_8px_0_rgba(15,23,42,0.55)] animate-modal-pop"
      >
        <div className="relative overflow-hidden border-b-4 border-slate-900 px-5 py-4 sm:px-6">
          <PixelShopBannerBg />
          <div className="relative z-10 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-black tracking-wide text-white [text-shadow:0_2px_0_#0f172a]">
                ข้ามด่านเริ่มต้น (วาร์ปหอคอย)
              </h2>
              <p className="text-xs font-semibold text-slate-200 [text-shadow:0_1px_0_#0f172a]">
                เลือกวาร์ปเริ่มจากด่านที่เคยผ่านแล้วได้สูงสุดถึงด่าน 12 / โหมดไร้ขีดจำกัด (ชั้น 121)
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้าต่าง"
              className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-slate-900 bg-slate-100 text-slate-800 shadow-[2px_2px_0_#0f172a] transition hover:bg-rose-500 hover:text-white cursor-pointer"
            >
              <X size={18} strokeWidth={3} />
            </button>
          </div>
        </div>

        <div
          className="p-4 sm:p-6 space-y-4"
          style={{
            backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.22) 1px, transparent 1px)',
            backgroundSize: '12px 12px'
          }}
        >
          {/* 12 Visual Pixel Biome + Stage Boss Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {stages.map((st) => {
              const isSelected = selectedStartFloor === st.startFloor;
              return (
                <button
                  key={st.stageNum}
                  type="button"
                  disabled={!st.unlocked}
                  onClick={() => {
                    onSelectStartFloor(st.startFloor);
                    onClose();
                  }}
                  className={`group flex flex-col overflow-hidden text-left border-2 transition-all ${
                    !st.unlocked
                      ? 'border-slate-300 bg-slate-100 text-slate-400 cursor-not-allowed'
                      : isSelected
                        ? 'border-blue-600 bg-blue-50 shadow-[4px_4px_0_#1d4ed8] -translate-y-0.5 cursor-pointer'
                        : 'border-slate-900 bg-white shadow-[3px_3px_0_#cbd5e1] hover:-translate-y-1 hover:border-blue-600 hover:shadow-[4px_4px_0_#3b82f6] cursor-pointer'
                  }`}
                >
                  {/* Mini Pixel Biome Banner + Stage Boss Portrait */}
                  <div className={`relative h-16 w-full overflow-hidden border-b-2 border-slate-900 bg-slate-800 ${!st.unlocked ? 'grayscale opacity-55' : ''}`}>
                    <ArenaBackdrop tier={st.stageNum} />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-slate-950/20" />
                    <span className="absolute top-1.5 left-1.5 z-10 border border-slate-900 bg-slate-900/85 px-1.5 py-0.5 text-[10px] font-black text-white">
                      ด่าน {st.stageNum}
                    </span>
                    <span
                      className={`absolute top-1.5 right-1.5 z-10 px-1.5 py-0.5 text-[10px] font-black ${
                        isSelected
                          ? 'bg-blue-600 text-white border border-white/60'
                          : 'bg-white/95 text-slate-800 border border-slate-900/60'
                      }`}
                    >
                      ชั้น {st.startFloor}
                    </span>
                    <div className="absolute right-2 bottom-0.5 z-10 transition-transform duration-200 group-hover:scale-110">
                      <BossAvatar
                        tier={st.bossTier}
                        spriteId={st.bossSpriteId}
                        isHit={false}
                        isAttacking={false}
                        isStunned={false}
                        sizeClass="w-11 h-11"
                        disableIdle
                      />
                    </div>
                    {!st.unlocked && (
                      <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/45">
                        <Lock size={18} className="text-white drop-shadow" />
                      </div>
                    )}
                  </div>

                  {/* Card Footer: Biome Name */}
                  <div className="px-2.5 py-2 flex items-center justify-between gap-1 bg-white">
                    <span className={`text-xs font-black truncate ${st.unlocked ? 'text-slate-800' : 'text-slate-400'}`}>
                      {st.biomeName}
                    </span>
                    {isSelected && (
                      <span className="shrink-0 h-2 w-2 rounded-full bg-blue-600" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Endless Mode Cosmic Banner Card (Capped at Floor 121!) */}
          <button
            type="button"
            disabled={!endlessUnlocked}
            onClick={() => {
              onSelectStartFloor(121);
              onClose();
            }}
            className={`relative w-full overflow-hidden border-2 text-left transition-all ${
              !endlessUnlocked
                ? 'border-slate-300 bg-slate-100 text-slate-400 cursor-not-allowed'
                : selectedStartFloor === 121
                  ? 'border-purple-900 shadow-[4px_4px_0_#581c87] -translate-y-0.5 cursor-pointer'
                  : 'border-slate-900 shadow-[4px_4px_0_#7e22ce] hover:-translate-y-0.5 cursor-pointer'
            }`}
          >
            {endlessUnlocked && (
              <div className="pointer-events-none absolute inset-0 opacity-90">
                <ArenaBackdrop tier={12} />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-purple-950/75 to-slate-950/65" />
              </div>
            )}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[11px] font-black ${
                      endlessUnlocked
                        ? 'border-amber-300 bg-amber-400 text-amber-950'
                        : 'border-slate-300 bg-slate-200 text-slate-500'
                    }`}
                  >
                    <InfinityIcon size={12} />
                    โหมดไร้ขีดจำกัด
                  </span>
                  <span className={`text-sm sm:text-base font-black ${endlessUnlocked ? 'text-white [text-shadow:0_2px_0_#0f172a]' : 'text-slate-500'}`}>
                    เริ่มที่ชั้น 121 (สูงสุดที่ข้ามได้)
                  </span>
                </div>
                <p className={`mt-1 text-xs font-semibold ${endlessUnlocked ? 'text-purple-100' : 'text-slate-400'}`}>
                  {endlessUnlocked
                    ? 'รับพรเสริมพลัง Roguelike + มอนสเตอร์ติดสถานะพิเศษทุก 10 ชั้น + โบนัสเงินพุ่งตามความลึก!'
                    : 'เคลียร์ด่าน 12 (ชั้น 120) เพื่อปลดล็อกทางลัดเข้าสู่โหมดไร้ขีดจำกัด'}
                </p>
              </div>
              {!endlessUnlocked ? (
                <Lock size={18} className="text-slate-400 shrink-0" />
              ) : (
                <span className="shrink-0 border-2 border-slate-900 bg-amber-400 hover:bg-amber-300 px-4 py-2 text-xs font-black text-amber-950 shadow-[2px_2px_0_#0f172a]">
                  วาร์ปไปชั้น 121
                </span>
              )}
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= 7. ENDLESS MODE BLESSING PICKER MODAL ================= */
interface PixelEndlessBlessingModalProps {
  floor: number;
  options: EndlessBlessing[];
  activeBlessingCount: number;
  bonusChestGold?: number;
  onPick: (blessing: EndlessBlessing) => void;
}

export function PixelEndlessBlessingModal({
  floor,
  options,
  activeBlessingCount,
  bonusChestGold = 0,
  onPick
}: PixelEndlessBlessingModalProps) {
  const iconMap: Record<EndlessBlessing['iconType'], SkillKey | 'coin' | 'sword'> = {
    sword: 'atk',
    coin: 'coin',
    heart: 'maxHp',
    crit: 'crit',
    slow: 'slow',
    stun: 'stunPower'
  };

  const cardThemeMap: Record<
    EndlessBlessing['iconType'],
    { topBar: string; iconBg: string; borderHover: string; btnClass: string; tagBg: string }
  > = {
    sword: {
      topBar: 'bg-rose-600',
      iconBg: 'bg-rose-500',
      borderHover: 'hover:border-rose-600 hover:shadow-[5px_5px_0_#e11d48]',
      btnClass: 'bg-rose-600 group-hover:bg-rose-500 shadow-[0_3px_0_#881337]',
      tagBg: 'bg-rose-600 text-white border-slate-900'
    },
    coin: {
      topBar: 'bg-emerald-600',
      iconBg: 'bg-emerald-500',
      borderHover: 'hover:border-emerald-600 hover:shadow-[5px_5px_0_#059669]',
      btnClass: 'bg-emerald-600 group-hover:bg-emerald-500 shadow-[0_3px_0_#064e3b]',
      tagBg: 'bg-emerald-600 text-white border-slate-900'
    },
    heart: {
      topBar: 'bg-indigo-600',
      iconBg: 'bg-indigo-500',
      borderHover: 'hover:border-indigo-600 hover:shadow-[5px_5px_0_#4f46e5]',
      btnClass: 'bg-indigo-600 group-hover:bg-indigo-500 shadow-[0_3px_0_#312e81]',
      tagBg: 'bg-indigo-600 text-white border-slate-900'
    },
    crit: {
      topBar: 'bg-amber-500',
      iconBg: 'bg-amber-500',
      borderHover: 'hover:border-amber-600 hover:shadow-[5px_5px_0_#d97706]',
      btnClass: 'bg-amber-600 group-hover:bg-amber-500 shadow-[0_3px_0_#92400e]',
      tagBg: 'bg-amber-600 text-white border-slate-900'
    },
    slow: {
      topBar: 'bg-sky-600',
      iconBg: 'bg-sky-500',
      borderHover: 'hover:border-sky-600 hover:shadow-[5px_5px_0_#0284c7]',
      btnClass: 'bg-sky-600 group-hover:bg-sky-500 shadow-[0_3px_0_#0c4a6e]',
      tagBg: 'bg-sky-600 text-white border-slate-900'
    },
    stun: {
      topBar: 'bg-violet-600',
      iconBg: 'bg-violet-600',
      borderHover: 'hover:border-violet-600 hover:shadow-[5px_5px_0_#7c3aed]',
      btnClass: 'bg-violet-600 group-hover:bg-violet-500 shadow-[0_3px_0_#4c1d95]',
      tagBg: 'bg-violet-600 text-white border-slate-900'
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="เลือกพรโหมดไร้ขีดจำกัด"
        className="w-full max-w-3xl overflow-hidden border-4 border-slate-900 bg-[#f7f4ec] shadow-[10px_10px_0_rgba(15,23,42,0.7)] animate-modal-pop"
      >
        {/* Clean Pixel Endless Shrine Header */}
        <div className="relative overflow-hidden border-b-4 border-slate-900 bg-[#14192d] text-white">
          {/* Crisp pixel starfield & corner trim */}
          <svg
            aria-hidden="true"
            viewBox="0 0 320 64"
            preserveAspectRatio="none"
            shapeRendering="crispEdges"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-90"
          >
            <rect x="0" y="0" width="320" height="64" fill="#14192d" />
            <rect x="0" y="0" width="320" height="4" fill="#1e293b" />
            <rect x="0" y="56" width="320" height="8" fill="#0f172a" />
            <rect x="18" y="12" width="2" height="2" fill="#334155" />
            <rect x="96" y="8" width="2" height="2" fill="#fbbf24" opacity="0.55" />
            <rect x="158" y="14" width="3" height="3" fill="#818cf8" opacity="0.45" />
            <rect x="212" y="10" width="2" height="2" fill="#fbbf24" opacity="0.5" />
            <rect x="274" y="16" width="2" height="2" fill="#a78bfa" opacity="0.5" />
            <rect x="132" y="42" width="2" height="2" fill="#475569" />
            <rect x="242" y="44" width="2" height="2" fill="#475569" />
          </svg>

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6 sm:py-5">
            <div>
              <span className="inline-block border-2 border-slate-950 bg-amber-400 px-2.5 py-0.5 text-[11px] font-black tracking-wide text-slate-950 shadow-[2px_2px_0_#020617]">
                ENDLESS BLESSING • ชั้น {floor}
              </span>
              <h2 className="mt-2 text-xl sm:text-2xl font-black tracking-wide text-white [text-shadow:0_2px_0_#020617]">
                เลือกพรเสริมพลัง 1 อย่างสำหรับรอบนี้
              </h2>
            </div>

            <div className="flex flex-col items-end gap-1.5">
              <span className="border-2 border-slate-950 bg-violet-600 px-3 py-1 text-xs font-black text-white shadow-[2px_2px_0_#020617]">
                พรที่สะสม: {activeBlessingCount} ชิ้น
              </span>
              {bonusChestGold > 0 && (
                <span className="border-2 border-slate-950 bg-amber-400 px-2.5 py-0.5 text-[11px] font-black text-slate-950 shadow-[2px_2px_0_#020617]">
                  โบนัสหีบชั้นลึก +{bonusChestGold.toLocaleString()}G
                </span>
              )}
            </div>
          </div>

          {/* Crisp Gold Accent Divider Strip */}
          <div className="relative z-10 h-1.5 w-full bg-amber-400 border-t-2 border-slate-950" />
        </div>

        {/* 3 Clean Pixel RPG Blessing Cards */}
        <div
          className="p-4 sm:p-6"
          style={{
            backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.24) 1px, transparent 1px)',
            backgroundSize: '12px 12px'
          }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {options.map((item, idx) => {
              const theme = cardThemeMap[item.iconType];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onPick(item)}
                  className={`group relative flex flex-col justify-between overflow-hidden text-center border-2 border-slate-900 bg-white shadow-[4px_4px_0_#334155] transition-all hover:-translate-y-1.5 active:translate-y-0 cursor-pointer ${theme.borderHover}`}
                >
                  {/* Crisp Solid Top Color Accent Bar */}
                  <div className={`h-2.5 w-full ${theme.topBar} border-b-2 border-slate-900`} />

                  {/* Keycap Shortcut */}
                  <kbd className="absolute top-4 right-3 border-2 border-slate-800 bg-slate-100 px-2 py-0.5 text-[11px] font-black text-slate-800 shadow-[1px_1px_0_#0f172a]">
                    {idx + 1}
                  </kbd>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col items-center justify-between px-4 pt-5 pb-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`flex h-14 w-14 items-center justify-center border-2 border-slate-900 ${theme.iconBg} p-2.5 shadow-[3px_3px_0_#0f172a] transition-transform duration-200 group-hover:scale-110`}
                      >
                        <PixelSkillIcon type={iconMap[item.iconType]} />
                      </div>
                      <h3 className="mt-3.5 text-base font-black text-slate-900">{item.name}</h3>
                      <span className={`mt-1.5 inline-block border px-2.5 py-0.5 text-[11px] font-black ${theme.tagBg}`}>
                        {item.tag}
                      </span>
                      <p className="mt-2.5 text-xs font-semibold text-slate-600 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>

                    <div
                      className={`mt-5 w-full border-2 border-slate-900 py-2 text-center text-xs font-black text-white transition-all active:translate-y-[1px] ${theme.btnClass}`}
                    >
                      เลือกพรนี้ (กด {idx + 1})
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
