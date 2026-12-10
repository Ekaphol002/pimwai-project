"use client";

import React from 'react';
import type { HeroClassId } from './bossData';

interface PixelKnightProps {
  heroClass?: HeroClassId;
  isDashing: boolean;
  isHurt: boolean;
  isBlocking?: boolean;
  isDefeated?: boolean;
  isCritSlash?: boolean;
  chargeProgress?: number; // 0..1 progressive wind-up on every typed character
  isChargingGolden?: boolean;
  isMissing?: boolean;
  isCastingSpecial?: boolean;
  sizeClass?: string;
  disableIdle?: boolean;
}

export default function PixelKnight({
  heroClass = 'knight',
  isDashing,
  isHurt,
  isBlocking = false,
  isDefeated = false,
  isCritSlash = false,
  chargeProgress = 0,
  isChargingGolden = false,
  isMissing = false,
  isCastingSpecial = false,
  sizeClass = 'w-24 h-24 sm:w-28 sm:h-28',
  disableIdle = false
}: PixelKnightProps) {
  const isActivelyCharging =
    chargeProgress > 0 && !isDashing && !isMissing && !isHurt && !isDefeated;
  const clampedCharge = Math.max(0, Math.min(1, chargeProgress));
  const isFullCharge = isActivelyCharging && clampedCharge >= 0.99;

  // Progressive body wind-up transform while typing each character
  const chargeBodyStyle: React.CSSProperties | undefined = isActivelyCharging
    ? {
        transform: `translate3d(${(-clampedCharge * 7).toFixed(1)}px, ${(clampedCharge * 3).toFixed(1)}px, 0) rotate(${(-clampedCharge * 12).toFixed(1)}deg) scale(${(1 + clampedCharge * 0.05).toFixed(3)})`
      }
    : undefined;

  // Progressive weapon pull-back angle (0deg -> -52deg) as user types toward end of word
  const swordWindupDeg = -(clampedCharge * 52);
  const swordShiftX = -(clampedCharge * 1.6);
  const swordShiftY = -(clampedCharge * 1.4);

  const showSlash = (isDashing || isMissing) && !isCastingSpecial;

  // Class-specific VFX palette
  const baseOuter =
    heroClass === 'swordsman'
      ? '#f43f5e'
      : heroClass === 'archer'
        ? '#10b981'
        : heroClass === 'mage'
          ? '#a855f7'
          : heroClass === 'assassin'
            ? '#06b6d4'
            : heroClass === 'berserker'
              ? '#ea580c'
              : heroClass === 'necromancer'
                ? '#22c55e'
                : '#38bdf8';
  const baseInner =
    heroClass === 'swordsman'
      ? '#fecdd3'
      : heroClass === 'archer'
        ? '#a7f3d0'
        : heroClass === 'mage'
          ? '#e9d5ff'
          : heroClass === 'assassin'
            ? '#a5f3fc'
            : heroClass === 'berserker'
              ? '#fed7aa'
              : heroClass === 'necromancer'
                ? '#bbf7d0'
                : '#e0f2fe';

  const slashOuterColor = isMissing ? '#94a3b8' : isCritSlash ? '#f59e0b' : baseOuter;
  const slashInnerColor = isMissing ? '#cbd5e1' : isCritSlash ? '#fef08a' : baseInner;
  const slashCoreColor = isMissing ? '#e2e8f0' : '#ffffff';

  const isIdle =
    !disableIdle && !isActivelyCharging && !isDashing && !isMissing && !isHurt && !isBlocking && !isDefeated;

  const isRangedHero = heroClass === 'archer' || heroClass === 'mage' || heroClass === 'necromancer';

  return (
    <div
      style={chargeBodyStyle}
      className={`relative ${sizeClass} select-none transition-transform duration-150 ease-out ${
        isDefeated
          ? '-rotate-90 translate-y-4 opacity-70 grayscale-[35%]'
          : isHurt
            ? '-translate-x-3 -rotate-6'
            : isDashing || isMissing
              ? isRangedHero || heroClass === 'berserker'
                ? 'scale-105'
                : 'rotate-6 scale-105'
              : isBlocking
                ? 'scale-105'
                : ''
      }`}
    >
      {/* Progressive Pixel Wind-Up Sparkles */}
      {isActivelyCharging && (
        <svg
          viewBox="0 0 18 18"
          shapeRendering="crispEdges"
          className={`pointer-events-none absolute -left-4 -top-3 w-14 h-14 z-20 ${
            isFullCharge ? 'animate-pulse' : ''
          }`}
        >
          {clampedCharge >= 0.15 && (
            <rect x="6" y="4" width="1.5" height="1.5" fill={isChargingGolden ? '#fde047' : baseInner} />
          )}
          {clampedCharge >= 0.45 && (
            <>
              <rect x="3" y="2" width="2" height="2" fill="#ffffff" />
              <rect x="2" y="7" width="1.5" height="1.5" fill={isChargingGolden ? '#f59e0b' : baseOuter} />
            </>
          )}
          {clampedCharge >= 0.8 && (
            <>
              <rect x="0" y="4" width="2" height="2" fill={isChargingGolden ? '#fde047' : baseOuter} />
              <rect x="8" y="1" width="2" height="2" fill="#ffffff" />
              <rect x="5" y="7" width="2" height="2" fill={isChargingGolden ? '#fef08a' : baseInner} />
            </>
          )}
        </svg>
      )}

      {/* Pixel Speed-Lines Trail while attacking */}
      {showSlash && (
        <svg
          viewBox="0 0 16 18"
          shapeRendering="crispEdges"
          className={`pointer-events-none absolute -left-10 top-2 w-12 h-20 z-10 ${
            heroClass === 'berserker' && isDashing && !isMissing
              ? 'animate-berserker-dash-wind'
              : 'animate-dash-wind'
          }`}
        >
          <rect x="2" y="4" width="12" height="1" fill={isMissing ? '#cbd5e1' : '#ffffff'} />
          <rect x="0" y="8" width="14" height="2" fill={slashInnerColor} />
          <rect x="4" y="13" width="10" height="1" fill={isMissing ? '#94a3b8' : '#ffffff'} />
        </svg>
      )}

      {/* Golden Pixel Shield Barrier Ripple when blocking boss attack */}
      {/* Crisp 8-bit Pixel Aegis Barrier Wall + Parry Sparks when Blocking */}
      {isBlocking && (
        <div className="pointer-events-none absolute -inset-2 z-30 flex items-center justify-end">
          <svg
            viewBox="0 0 18 28"
            shapeRendering="crispEdges"
            className="w-14 h-24 sm:w-16 sm:h-28 -mr-5 animate-shield-ripple drop-shadow-[0_0_10px_rgba(56,189,248,0.85)]"
          >
            {/* Outer Golden-Cyan Pixel Barrier Arc */}
            <rect x="4" y="1" width="4" height="2" fill="#38bdf8" />
            <rect x="7" y="3" width="4" height="2" fill="#38bdf8" />
            <rect x="9" y="5" width="4" height="3" fill="#0ea5e9" />
            <rect x="11" y="8" width="4" height="12" fill="#38bdf8" />
            <rect x="9" y="20" width="4" height="3" fill="#0ea5e9" />
            <rect x="7" y="23" width="4" height="2" fill="#38bdf8" />
            <rect x="4" y="25" width="4" height="2" fill="#38bdf8" />
            {/* Inner Bright Energy Core */}
            <rect x="6" y="2" width="2" height="2" fill="#e0f2fe" />
            <rect x="9" y="4" width="2" height="2" fill="#bae6fd" />
            <rect x="11" y="6" width="2" height="16" fill="#ffffff" />
            <rect x="9" y="22" width="2" height="2" fill="#bae6fd" />
            <rect x="6" y="24" width="2" height="2" fill="#e0f2fe" />
            {/* Golden Aegis Parry Star Center */}
            <rect x="12" y="11" width="2" height="6" fill="#fde047" />
            <rect x="10" y="13" width="6" height="2" fill="#fde047" />
            <rect x="12" y="13" width="2" height="2" fill="#ffffff" />
            {/* Deflect Sparks */}
            <rect x="16" y="6" width="2" height="2" fill="#fde047" />
            <rect x="16" y="20" width="2" height="2" fill="#fde047" />
            <rect x="15" y="13" width="2" height="2" fill="#ffffff" />
          </svg>
        </div>
      )}

      {/* Class-Specific Attack Wave / Long-Range Projectile */}
      {showSlash && (
        heroClass === 'archer' ? (
          /* Long-Range Piercing Pixel Arrow flying across the arena! */
          <svg
            viewBox="0 0 40 12"
            shapeRendering="crispEdges"
            className={`pointer-events-none absolute left-14 sm:left-16 top-5 sm:top-6 z-30 animate-pixel-projectile ${
              !isMissing && isCritSlash ? 'w-44 h-12 sm:w-52 sm:h-14' : 'w-36 h-10 sm:w-44 sm:h-12'
            } ${isMissing ? 'opacity-70' : 'opacity-100'}`}
          >
            {/* Long luminous wind trail */}
            <rect x="0" y="5" width="16" height="2" fill={slashInnerColor} opacity="0.45" />
            <rect x="6" y="4" width="10" height="1" fill={slashOuterColor} opacity="0.55" />
            <rect x="6" y="7" width="10" height="1" fill={slashOuterColor} opacity="0.55" />
            {/* Fletching */}
            <rect x="13" y="3" width="4" height="2" fill={slashOuterColor} />
            <rect x="13" y="7" width="4" height="2" fill={slashOuterColor} />
            {/* Arrow Shaft */}
            <rect x="15" y="5" width="18" height="2" fill={slashCoreColor} />
            {/* Razor Arrowhead */}
            <rect x="31" y="2" width="3" height="8" fill={slashOuterColor} />
            <rect x="34" y="3" width="3" height="6" fill={slashInnerColor} />
            <rect x="37" y="4" width="2" height="4" fill="#ffffff" />
            <rect x="39" y="5" width="1" height="2" fill="#ffffff" />
          </svg>
        ) : heroClass === 'mage' ? (
          /* Glowing 16-bit Pixel Fireball (No harsh dark outline, warm fiery glow matching burn flame) */
          <svg
            viewBox="0 0 36 16"
            shapeRendering="crispEdges"
            className={`pointer-events-none absolute left-14 sm:left-16 top-2 sm:top-2.5 z-30 animate-pixel-projectile ${
              !isMissing && isCritSlash ? 'w-36 h-16 sm:w-44 sm:h-20' : 'w-28 h-12 sm:w-36 sm:h-16'
            } ${isMissing ? 'opacity-70' : 'opacity-100'}`}
          >
            {/* Soft Outer Fire Aura & Trailing Sparks */}
            <rect x="2" y="7" width="3" height="2" fill="#ef4444" opacity="0.45" />
            <rect x="5" y="3" width="2" height="1" fill="#fb923c" opacity="0.7" />
            <rect x="7" y="12" width="2" height="1" fill="#fb923c" opacity="0.7" />
            <rect x="12" y="2" width="1" height="1" fill="#fde047" opacity="0.85" />
            <rect x="14" y="13" width="1" height="1" fill="#fde047" opacity="0.85" />
            <rect x="21" y="1" width="9" height="14" fill="#ef4444" opacity="0.35" />
            <rect x="19" y="3" width="15" height="10" fill="#ef4444" opacity="0.35" />

            {/* Outer Crimson Flame Silhouette & Wisps */}
            <rect x="22" y="2" width="7" height="12" fill="#dc2626" />
            <rect x="19" y="3" width="12" height="10" fill="#dc2626" />
            <rect x="14" y="4" width="18" height="8" fill="#ef4444" />
            <rect x="9" y="4" width="6" height="2" fill="#ef4444" opacity="0.75" />
            <rect x="6" y="7" width="28" height="2" fill="#ef4444" opacity="0.9" />
            <rect x="9" y="10" width="6" height="2" fill="#ef4444" opacity="0.75" />

            {/* Blazing Orange Mid-Layer */}
            <rect x="23" y="3" width="6" height="10" fill="#f97316" />
            <rect x="20" y="4" width="11" height="8" fill="#f97316" />
            <rect x="16" y="5" width="16" height="6" fill="#f97316" />
            <rect x="11" y="7" width="22" height="2" fill="#fb923c" />
            <rect x="13" y="4" width="4" height="1" fill="#fb923c" />
            <rect x="13" y="11" width="4" height="1" fill="#fb923c" />

            {/* Bright Gold Inner Orb & Flame Streak */}
            <rect x="24" y="4" width="5" height="8" fill="#facc15" />
            <rect x="22" y="5" width="9" height="6" fill="#facc15" />
            <rect x="17" y="6" width="15" height="4" fill="#facc15" />
            <rect x="14" y="7" width="5" height="2" fill="#fde047" />

            {/* White-Hot Core */}
            <rect x="25" y="5" width="5" height="6" fill="#fef08a" />
            <rect x="24" y="6" width="7" height="4" fill="#fef9c3" />
            <rect x="27" y="6" width="4" height="4" fill="#ffffff" />
            <rect x="26" y="7" width="6" height="2" fill="#ffffff" />
          </svg>
        ) : heroClass === 'necromancer' ? (
          /* Mystic Emerald-Violet Witch Soul Comet firing from the Crescent Moon Staff! */
          <svg
            viewBox="0 0 38 16"
            shapeRendering="crispEdges"
            className={`pointer-events-none absolute left-14 sm:left-16 top-2 sm:top-2.5 z-30 animate-pixel-projectile ${
              !isMissing && isCritSlash ? 'w-36 h-16 sm:w-44 sm:h-20' : 'w-28 h-12 sm:w-36 sm:h-16'
            } ${isMissing ? 'opacity-70' : 'opacity-100'}`}
          >
            {/* Shimmering Mystic Stardust Sparks */}
            <rect x="3" y="3" width="2" height="1" fill="#c084fc" opacity="0.75" />
            <rect x="8" y="12" width="2" height="1" fill="#4ade80" opacity="0.8" />
            <rect x="14" y="2" width="1" height="1" fill="#fde047" />
            <rect x="17" y="13" width="1" height="1" fill="#c084fc" />
            {/* Swirling Violet-Emerald Energy Ribbon Tail */}
            <rect x="1" y="7" width="8" height="2" fill="#7c3aed" opacity="0.45" />
            <rect x="7" y="6" width="12" height="4" fill="#10b981" opacity="0.65" />
            <rect x="12" y="5" width="10" height="1" fill="#a855f7" opacity="0.7" />
            <rect x="12" y="10" width="10" height="1" fill="#a855f7" opacity="0.7" />
            <rect x="13" y="7" width="14" height="2" fill="#4ade80" />
            {/* Radiant Emerald-White Mystic Crescent Orb Head */}
            <rect x="23" y="2" width="11" height="12" fill="#10b981" opacity="0.35" />
            <rect x="25" y="3" width="8" height="10" fill="#22c55e" />
            <rect x="24" y="5" width="11" height="6" fill="#4ade80" />
            <rect x="27" y="5" width="7" height="6" fill="#bbf7d0" />
            <rect x="29" y="6" width="5" height="4" fill="#ffffff" />
            <rect x="34" y="7" width="3" height="2" fill="#ffffff" />
          </svg>
        ) : heroClass === 'berserker' ? (
          /* Sleek Razor-Tapered Crimson-Gold Axe Crescent Arc */
          <svg
            viewBox="0 0 28 32"
            shapeRendering="crispEdges"
            className={`pointer-events-none absolute -right-16 -top-4 z-30 ${
              isDashing && !isMissing ? 'animate-berserker-cleave' : 'animate-pixel-slash'
            } ${
              !isMissing && isCritSlash ? 'w-32 h-36 sm:w-36 sm:h-40' : 'w-26 h-28 sm:w-30 sm:h-32'
            } drop-shadow-[0_0_8px_rgba(249,115,22,0.8)] ${isMissing ? 'opacity-70' : 'opacity-100'}`}
          >
            {/* Outer Crimson Crescent (tapers cleanly to 1px horns) */}
            <rect x="4" y="2" width="3" height="1" fill="#dc2626" />
            <rect x="6" y="3" width="5" height="2" fill="#dc2626" />
            <rect x="10" y="5" width="5" height="2" fill="#ef4444" />
            <rect x="14" y="7" width="4" height="3" fill="#ef4444" />
            <rect x="17" y="10" width="4" height="4" fill="#ef4444" />
            <rect x="18" y="14" width="4" height="4" fill="#ef4444" />
            <rect x="17" y="18" width="4" height="4" fill="#ef4444" />
            <rect x="14" y="22" width="4" height="3" fill="#ef4444" />
            <rect x="10" y="25" width="5" height="2" fill="#dc2626" />
            <rect x="6" y="27" width="5" height="2" fill="#dc2626" />
            <rect x="4" y="29" width="3" height="1" fill="#dc2626" />
            {/* Sleek Fiery Orange Edge */}
            <rect x="9" y="5" width="3" height="1" fill="#f97316" />
            <rect x="12" y="6" width="4" height="2" fill="#f97316" />
            <rect x="15" y="8" width="4" height="3" fill="#f97316" />
            <rect x="18" y="11" width="3" height="10" fill="#f97316" />
            <rect x="15" y="21" width="4" height="3" fill="#f97316" />
            <rect x="12" y="24" width="4" height="2" fill="#f97316" />
            <rect x="9" y="26" width="3" height="1" fill="#f97316" />
            {/* Razor White-Gold Cutting Edge */}
            <rect x="16" y="10" width="2" height="2" fill="#fde047" />
            <rect x="18" y="12" width="2" height="8" fill="#ffffff" />
            <rect x="16" y="20" width="2" height="2" fill="#fde047" />
            {/* Crisp Tiny Spark Motes */}
            <rect x="24" y="8" width="1" height="1" fill="#fde047" />
            <rect x="25" y="16" width="2" height="1" fill="#ffffff" />
            <rect x="23" y="24" width="1" height="1" fill="#f97316" />
          </svg>
        ) : heroClass === 'assassin' ? (
          /* Razor-Sharp Twin Shadow Crescent Flurry + Crimson-Cyan Afterimage */
          <svg
            viewBox="0 0 28 24"
            shapeRendering="crispEdges"
            className={`pointer-events-none absolute -right-20 -top-3 z-30 animate-pixel-slash ${
              !isMissing && isCritSlash ? 'w-32 h-28' : 'w-28 h-24'
            } ${isMissing ? 'opacity-70' : 'opacity-100'}`}
          >
            {/* Upper sweeping shadow-violet + cyan razor arc */}
            <rect x="2" y="2" width="5" height="1" fill="#7c3aed" />
            <rect x="6" y="3" width="6" height="2" fill="#e11d48" />
            <rect x="11" y="4" width="6" height="2" fill={slashOuterColor} />
            <rect x="16" y="6" width="5" height="2" fill={slashOuterColor} />
            <rect x="20" y="8" width="4" height="3" fill={slashInnerColor} />
            <rect x="23" y="10" width="3" height="3" fill="#ffffff" />
            {/* Razor white highlight inside upper arc */}
            <rect x="9" y="4" width="5" height="1" fill={slashInnerColor} />
            <rect x="14" y="5" width="5" height="1" fill="#ffffff" />
            <rect x="18" y="7" width="4" height="1" fill="#ffffff" />
            <rect x="21" y="9" width="3" height="2" fill="#ffffff" />

            {/* Lower counter-slash arc (criss-cross phantom cut) */}
            <rect x="1" y="20" width="5" height="1" fill="#7c3aed" />
            <rect x="5" y="18" width="6" height="2" fill="#be123c" />
            <rect x="10" y="16" width="7" height="2" fill={slashOuterColor} />
            <rect x="16" y="14" width="6" height="2" fill={slashInnerColor} />
            <rect x="20" y="12" width="5" height="2" fill="#ffffff" />
            {/* Razor white highlight inside lower arc */}
            <rect x="9" y="17" width="5" height="1" fill={slashInnerColor} />
            <rect x="14" y="15" width="5" height="1" fill="#ffffff" />

            {/* Speed lines & Shadow Sparks */}
            <rect x="0" y="11" width="9" height="1" fill={slashInnerColor} opacity="0.7" />
            <rect x="3" y="13" width="7" height="1" fill="#a855f7" opacity="0.7" />
            <rect x="25" y="6" width="2" height="2" fill={isCritSlash ? '#fde047' : '#38bdf8'} />
            <rect x="24" y="16" width="2" height="2" fill="#f43f5e" />
            <rect x="13" y="10" width="2" height="2" fill="#ffffff" />
          </svg>
        ) : (
          /* Crescent Sword Slash (Knight heroic wave, Swordsman giant heavy wave!) */
          <svg
            viewBox="0 0 16 20"
            shapeRendering="crispEdges"
            className={`pointer-events-none absolute -right-16 -top-2 z-30 animate-pixel-slash ${
              heroClass === 'swordsman'
                ? 'w-24 h-30'
                : !isMissing && isCritSlash
                  ? 'w-22 h-28'
                  : 'w-20 h-24'
            } ${isMissing ? 'opacity-75' : 'opacity-100'}`}
          >
            <rect x="3" y="1" width="4" height="2" fill={slashOuterColor} />
            <rect x="6" y="3" width="4" height="2" fill={slashOuterColor} />
            <rect x="9" y="5" width="4" height="3" fill={slashOuterColor} />
            <rect x="10" y="8" width="4" height="4" fill={slashOuterColor} />
            <rect x="9" y="12" width="4" height="3" fill={slashOuterColor} />
            <rect x="6" y="15" width="4" height="2" fill={slashOuterColor} />
            <rect x="3" y="17" width="4" height="2" fill={slashOuterColor} />
            <rect x="5" y="2" width="2" height="2" fill={slashCoreColor} />
            <rect x="8" y="4" width="2" height="2" fill={slashInnerColor} />
            <rect x="10" y="6" width="2" height="8" fill={slashCoreColor} />
            <rect x="8" y="14" width="2" height="2" fill={slashInnerColor} />
            <rect x="5" y="16" width="2" height="2" fill={slashCoreColor} />
            {!isMissing && (isCritSlash || heroClass === 'swordsman') && (
              <>
                <rect x="12" y="9" width="4" height="2" fill="#fef08a" />
                <rect x="13" y="7" width="2" height="6" fill="#ffffff" />
              </>
            )}
          </svg>
        )
      )}

      {/* === 18x18 CHUNKY PIXEL-ART HERO SPRITES (ALL 7 CLASSES — UNIFIED STYLE) === */}
      <svg
        viewBox="0 0 18 18"
        shapeRendering="crispEdges"
        className={`w-full h-full overflow-visible ${disableIdle ? '' : 'drop-shadow-md'} transition-[filter] duration-100 ${
          isHurt ? 'pixel-hit-red' : ''
        } ${isIdle ? 'animate-pixel-idle-hero' : ''}`}
      >
        {/* ================= 1. ROYAL KNIGHT (อัศวินเกราะเงิน) ================= */}
        {heroClass === 'knight' && (
          <>
            {/* Flowing Crimson Royal Cape behind back */}
            <rect x="2" y="8" width="4" height="5" fill="#b91c1c" />
            <rect x="1" y="10" width="3" height="5" fill="#dc2626" />
            <rect x="2" y="14" width="3" height="2" fill="#991b1b" />
            <rect x="0" y="12" width="2" height="3" fill="#ef4444" />

            {/* Radiant Royal Broadsword */}
            {isCastingSpecial ? (
              /* Raised Excalibur Overhead calling down Celestial Light! */
              <g>
                {/* Upward Holy Light Aura around raised blade */}
                <rect x="7" y="-10" width="4" height="12" fill="#38bdf8" opacity="0.45" />
                <rect x="8" y="-12" width="2" height="14" fill="#fde047" opacity="0.7" />
                {/* Blazing Celestial Starlight Glint at Sword Tip */}
                <rect x="8" y="-11" width="2" height="6" fill="#ffffff" />
                <rect x="6" y="-9" width="6" height="2" fill="#fde047" />
                <rect x="7" y="-9" width="4" height="2" fill="#ffffff" />
                <rect x="5" y="-6" width="1" height="1" fill="#7dd3fc" />
                <rect x="12" y="-7" width="1" height="1" fill="#fde047" />
                {/* Vertical Raised Blade */}
                <rect x="8" y="-8" width="1" height="10" fill="#ffffff" />
                <rect x="9" y="-8" width="1" height="10" fill="#38bdf8" />
                {/* Golden Crossguard & Hilt held high */}
                <rect x="6" y="2" width="6" height="1" fill="#facc15" />
                <rect x="8" y="3" width="2" height="2" fill="#78350f" />
                <rect x="8" y="5" width="2" height="1" fill="#38bdf8" />
              </g>
            ) : showSlash ? (
              <g>
                <rect x="11" y="7" width="8" height="1" fill={isMissing ? '#cbd5e1' : isCritSlash ? '#fef08a' : '#ffffff'} />
                <rect x="12" y="8" width="8" height="1" fill={isMissing ? '#94a3b8' : isCritSlash ? '#f59e0b' : '#38bdf8'} />
                <rect x="11" y="9" width="7" height="1" fill={isMissing ? '#94a3b8' : isCritSlash ? '#facc15' : '#cbd5e1'} />
                <rect x="10" y="6" width="1" height="5" fill="#facc15" />
                <rect x="8" y="8" width="2" height="2" fill="#78350f" />
                <rect x="7" y="8" width="1" height="2" fill="#38bdf8" />
              </g>
            ) : (
              <g
                transform={
                  isActivelyCharging
                    ? `translate(${swordShiftX.toFixed(2)}, ${swordShiftY.toFixed(2)}) rotate(${swordWindupDeg.toFixed(1)} 4 10)`
                    : undefined
                }
              >
                <rect
                  x="2"
                  y="1"
                  width="1"
                  height="8"
                  fill={isFullCharge ? (isChargingGolden ? '#fef08a' : '#ffffff') : clampedCharge >= 0.5 ? (isChargingGolden ? '#fde047' : '#e0f2fe') : '#f8fafc'}
                />
                <rect
                  x="3"
                  y="2"
                  width="1"
                  height="7"
                  fill={isFullCharge ? (isChargingGolden ? '#f59e0b' : '#38bdf8') : clampedCharge >= 0.5 ? (isChargingGolden ? '#facc15' : '#7dd3fc') : '#94a3b8'}
                />
                <rect x="1" y="9" width="4" height="1" fill="#facc15" />
                <rect x="2" y="10" width="1" height="2" fill="#78350f" />
                <rect x="2" y="12" width="1" height="1" fill="#38bdf8" />
              </g>
            )}

            {/* Crimson Helmet Plume (Crest) */}
            <rect x="7" y="0" width="4" height="1" fill="#ef4444" />
            <rect x="5" y="1" width="6" height="1" fill="#dc2626" />
            <rect x="4" y="2" width="3" height="1" fill="#b91c1c" />

            {/* Polished Steel Visored Helmet with Gold Trim */}
            <rect x="6" y="2" width="6" height="2" fill="#e2e8f0" />
            <rect x="7" y="2" width="4" height="1" fill="#ffffff" />
            <rect x="5" y="3" width="8" height="4" fill="#cbd5e1" />
            <rect x="6" y="3" width="6" height="1" fill="#facc15" />
            <rect x="12" y="4" width="1" height="3" fill="#94a3b8" />
            <rect x="5" y="4" width="1" height="3" fill="#94a3b8" />
            {/* Dark Visor Slit + Glowing Hero Eyes */}
            <rect x="6" y="5" width="6" height="2" fill="#0f172a" />
            {isDefeated ? (
              <>
                <rect x="7" y="5" width="2" height="1" fill="#64748b" />
                <rect x="10" y="5" width="2" height="1" fill="#64748b" />
              </>
            ) : (
              <>
                <rect x="7" y="5" width="1" height="1" fill="#38bdf8" />
                <rect x="10" y="5" width="2" height="1" fill="#38bdf8" />
              </>
            )}
            {/* Chin Guard */}
            <rect x="6" y="7" width="6" height="1" fill="#94a3b8" />

            {/* Royal Plate Armor + Steel Pauldrons + Gold Cross Tabard */}
            <rect x="5" y="8" width="8" height="5" fill="#1d4ed8" />
            <rect x="4" y="8" width="2" height="3" fill="#e2e8f0" />
            <rect x="4" y="8" width="2" height="1" fill="#facc15" />
            <rect x="12" y="8" width="2" height="3" fill="#cbd5e1" />
            <rect x="12" y="8" width="2" height="1" fill="#facc15" />
            <rect x="6" y="8" width="6" height="1" fill="#facc15" />
            <rect x="8" y="9" width="2" height="4" fill="#facc15" />
            <rect x="7" y="10" width="4" height="1" fill="#fef08a" />
            <rect x="5" y="12" width="8" height="1" fill="#1e3a8a" />

            {/* Ornate Royal Kite Shield */}
            {!showSlash && (
              <g transform={isBlocking ? 'translate(1, -0.5)' : ''}>
                <rect x="12" y="9" width="4" height="5" fill={isBlocking ? '#f59e0b' : '#1e3a8a'} />
                <rect x="13" y="14" width="2" height="1" fill="#facc15" />
                <rect x="12" y="9" width="4" height="1" fill="#facc15" />
                <rect x="12" y="9" width="1" height="5" fill="#e2e8f0" />
                <rect x="15" y="9" width="1" height="5" fill="#facc15" />
                <rect x="13" y="10" width="2" height="4" fill={isBlocking ? '#fef08a' : '#2563eb'} />
                <rect x="13" y="11" width="2" height="1" fill="#facc15" />
              </g>
            )}

            {/* Armored Greaves & Steel Boots */}
            <rect x="6" y="13" width="2" height="3" fill="#94a3b8" />
            <rect x="10" y="13" width="2" height="3" fill="#94a3b8" />
            <rect x="6" y="13" width="1" height="2" fill="#e2e8f0" />
            <rect x="10" y="13" width="1" height="2" fill="#e2e8f0" />
            <rect x="5" y="15" width="3" height="2" fill="#334155" />
            <rect x="10" y="15" width="3" height="2" fill="#334155" />
            <rect x="7" y="16" width="1" height="1" fill="#cbd5e1" />
            <rect x="12" y="16" width="1" height="1" fill="#cbd5e1" />
          </>
        )}

        {/* ================= 2. SAMURAI (ซามูไรเกราะแดง) ================= */}
        {heroClass === 'swordsman' && (
          <>
            {/* Flowing Crimson Samurai Back-Sash / Banner */}
            <rect x="0" y="7" width="3" height="3" fill="#9f1239" />
            <rect x="1" y="9" width="3" height="4" fill="#be123c" />
            <rect x="2" y="12" width="2" height="2" fill="#e11d48" />

            {/* Razor Crimson-Steel Katana */}
            {showSlash ? (
              <g>
                <rect x="10" y="7" width="10" height="1" fill={isMissing ? '#cbd5e1' : isCritSlash ? '#fef08a' : '#ffffff'} />
                <rect x="11" y="8" width="9" height="1" fill={isMissing ? '#94a3b8' : '#f43f5e'} />
                <rect x="9" y="6" width="1" height="4" fill="#facc15" />
                <rect x="7" y="7" width="2" height="2" fill="#0f172a" />
                <rect x="7" y="8" width="1" height="1" fill="#e11d48" />
              </g>
            ) : (
              <g
                transform={
                  isActivelyCharging
                    ? `translate(${swordShiftX.toFixed(2)}, ${swordShiftY.toFixed(2)}) rotate(${swordWindupDeg.toFixed(1)} 4 10)`
                    : undefined
                }
              >
                {/* Curved Gleaming Katana Blade */}
                <rect x="1" y="-1" width="1" height="3" fill={isFullCharge ? '#fef08a' : '#ffffff'} />
                <rect x="2" y="1" width="1" height="8" fill={isFullCharge ? '#ffffff' : '#f8fafc'} />
                <rect x="3" y="2" width="1" height="7" fill={isFullCharge ? '#f43f5e' : '#e11d48'} />
                {/* Round Gold Tsuba Guard & Wrapped Tsuka Handle */}
                <rect x="1" y="9" width="4" height="1" fill="#facc15" />
                <rect x="2" y="10" width="1" height="3" fill="#0f172a" />
                <rect x="2" y="11" width="1" height="1" fill="#e11d48" />
              </g>
            )}

            {/* Iconic Golden Kabuto Crescent Horns (Kuwa-gata) */}
            <rect x="4" y="-1" width="2" height="1" fill="#fef08a" />
            <rect x="12" y="-1" width="2" height="1" fill="#fef08a" />
            <rect x="5" y="0" width="2" height="2" fill="#facc15" />
            <rect x="11" y="0" width="2" height="2" fill="#facc15" />
            <rect x="7" y="1" width="4" height="1" fill="#facc15" />

            {/* Crimson & Obsidian Lacquer Kabuto Helmet */}
            <rect x="6" y="1" width="6" height="1" fill="#9f1239" />
            <rect x="5" y="2" width="8" height="2" fill="#be123c" />
            <rect x="8" y="2" width="2" height="1" fill="#facc15" />
            {/* Wide Kabuto Neck Flaps (Shikoro) */}
            <rect x="3" y="4" width="12" height="2" fill="#0f172a" />
            <rect x="4" y="4" width="10" height="1" fill="#9f1239" />

            {/* Shadowed Samurai Menpo Mask + Fierce Glowing Amber-Crimson Eyes */}
            <rect x="6" y="4" width="6" height="4" fill="#090d16" />
            <rect x="7" y="5" width="2" height="1" fill={isDefeated ? '#475569' : '#fbbf24'} />
            <rect x="10" y="5" width="2" height="1" fill={isDefeated ? '#475569' : '#fbbf24'} />
            <rect x="7" y="5" width="1" height="1" fill={isDefeated ? '#475569' : '#ffffff'} />
            <rect x="10" y="5" width="1" height="1" fill={isDefeated ? '#475569' : '#ffffff'} />
            {/* Demon Menpo Chin Plate */}
            <rect x="6" y="7" width="6" height="1" fill="#9f1239" />
            <rect x="8" y="7" width="2" height="1" fill="#facc15" />

            {/* Layered Ō-yoroi Samurai Armor + Wide Gold-Trimmed Sode Shoulder Plates */}
            <rect x="3" y="8" width="3" height="3" fill="#be123c" />
            <rect x="3" y="8" width="3" height="1" fill="#facc15" />
            <rect x="12" y="8" width="3" height="3" fill="#be123c" />
            <rect x="12" y="8" width="3" height="1" fill="#facc15" />
            <rect x="5" y="8" width="8" height="5" fill="#1e293b" />
            <rect x="6" y="8" width="6" height="1" fill="#e11d48" />
            <rect x="6" y="10" width="6" height="1" fill="#e11d48" />
            {/* White-Gold Obi Sash */}
            <rect x="5" y="11" width="8" height="1" fill="#f8fafc" />
            <rect x="8" y="11" width="2" height="1" fill="#facc15" />
            {/* Armored Tassets (Kusazuri) */}
            <rect x="4" y="12" width="10" height="2" fill="#9f1239" />
            <rect x="5" y="12" width="2" height="2" fill="#be123c" />
            <rect x="11" y="12" width="2" height="2" fill="#be123c" />
            <rect x="8" y="12" width="2" height="2" fill="#0f172a" />

            {/* Samurai Greaves & Tabi Boots */}
            <rect x="6" y="14" width="2" height="2" fill="#1e293b" />
            <rect x="10" y="14" width="2" height="2" fill="#1e293b" />
            <rect x="5" y="15" width="3" height="2" fill="#0f172a" />
            <rect x="10" y="15" width="3" height="2" fill="#0f172a" />
            <rect x="6" y="16" width="2" height="1" fill="#e11d48" />
            <rect x="10" y="16" width="2" height="1" fill="#e11d48" />
          </>
        )}

        {/* ================= 3. ARCHER (นักธนูพายุลม) ================= */}
        {heroClass === 'archer' && (
          <>
            {/* Flowing Emerald Ranger Cloak streaming behind */}
            <rect x="0" y="9" width="3" height="4" fill="#065f46" />
            <rect x="1" y="7" width="4" height="6" fill="#047857" />
            <rect x="2" y="12" width="3" height="3" fill="#064e3b" />
            <rect x="1" y="13" width="2" height="2" fill="#10b981" />

            {/* Golden-Fletched Quiver on Back */}
            <rect x="3" y="5" width="2" height="4" fill="#78350f" />
            <rect x="2" y="3" width="1" height="2" fill="#fde047" />
            <rect x="3" y="2" width="1" height="3" fill="#34d399" />
            <rect x="4" y="3" width="1" height="2" fill="#ffffff" />

            {/* Deep Shadowed Ranger Hood + Gold Trim + Feather */}
            <rect x="6" y="1" width="5" height="1" fill="#065f46" />
            <rect x="5" y="2" width="8" height="2" fill="#047857" />
            <rect x="4" y="3" width="10" height="4" fill="#064e3b" />
            <rect x="5" y="2" width="6" height="1" fill="#34d399" opacity="0.8" />
            {/* Wind-swept Gold Feather */}
            <rect x="11" y="0" width="2" height="1" fill="#fef08a" />
            <rect x="10" y="1" width="2" height="2" fill="#facc15" />

            {/* Shadowed Face + Glowing Hawk Eyes + Dark Mask */}
            <rect x="6" y="4" width="6" height="3" fill="#022c22" />
            <rect x="7" y="5" width="2" height="1" fill={isDefeated ? '#475569' : '#34d399'} />
            <rect x="10" y="5" width="2" height="1" fill={isDefeated ? '#475569' : '#34d399'} />
            <rect x="7" y="5" width="1" height="1" fill={isDefeated ? '#475569' : '#fef08a'} />
            <rect x="10" y="5" width="1" height="1" fill={isDefeated ? '#475569' : '#fef08a'} />
            <rect x="6" y="7" width="6" height="1" fill="#065f46" />

            {/* Layered Ranger Tunic + Shoulder Guard + Diagonal Quiver Strap */}
            <rect x="5" y="8" width="8" height="5" fill="#059669" />
            <rect x="4" y="8" width="2" height="2" fill="#047857" />
            <rect x="4" y="8" width="2" height="1" fill="#facc15" />
            <rect x="12" y="8" width="2" height="2" fill="#047857" />
            {/* Diagonal Leather Strap */}
            <rect x="6" y="8" width="2" height="1" fill="#78350f" />
            <rect x="7" y="9" width="2" height="1" fill="#92400e" />
            <rect x="8" y="10" width="2" height="1" fill="#78350f" />
            {/* Belt & Gold Buckle */}
            <rect x="5" y="11" width="8" height="1" fill="#451a03" />
            <rect x="8" y="11" width="2" height="1" fill="#facc15" />
            {/* Arms & Silver Bracers */}
            <rect x="4" y="10" width="2" height="2" fill="#0f766e" />
            <rect x="12" y="9" width="2" height="2" fill="#10b981" />
            <rect x="12" y="10" width="2" height="1" fill="#e2e8f0" />

            {/* Legendary Luminous Wind-Recurve Bow */}
            <g transform={isActivelyCharging ? `translate(${(clampedCharge * 1.3).toFixed(1)}, 0)` : undefined}>
              {/* Upper & Lower Gold-Tipped Recurve Limbs */}
              <rect x="13" y="3" width="2" height="1" fill="#facc15" />
              <rect x="14" y="4" width="2" height="2" fill="#10b981" />
              <rect x="15" y="6" width="2" height="5" fill="#047857" />
              <rect x="16" y="7" width="1" height="3" fill="#34d399" />
              <rect x="14" y="11" width="2" height="2" fill="#10b981" />
              <rect x="13" y="13" width="2" height="1" fill="#facc15" />
              {/* Glowing Energy Bowstring */}
              <rect x="13" y="4" width="1" height="9" fill={isFullCharge ? '#fef08a' : '#a7f3d0'} opacity="0.9" />
              {/* Nocked Spirit Arrow */}
              {!showSlash && (
                <>
                  <rect x="11" y="8" width="6" height="1" fill={isFullCharge ? '#fef08a' : '#34d399'} />
                  <rect x="16" y="7" width="1" height="3" fill={isFullCharge ? '#f59e0b' : '#10b981'} />
                  <rect x="17" y="8" width="2" height="1" fill="#ffffff" />
                </>
              )}
            </g>

            {/* Dark Ranger Boots */}
            <rect x="6" y="13" width="2" height="3" fill="#1e293b" />
            <rect x="10" y="13" width="2" height="3" fill="#1e293b" />
            <rect x="5" y="15" width="3" height="2" fill="#0f172a" />
            <rect x="10" y="15" width="3" height="2" fill="#0f172a" />
            <rect x="6" y="14" width="2" height="1" fill="#10b981" />
            <rect x="10" y="14" width="2" height="1" fill="#10b981" />
          </>
        )}

        {/* ================= 4. MAGE (จอมเวทดารา) ================= */}
        {heroClass === 'mage' && (
          <>
            {/* Flowing Starry Cosmic Cape behind back */}
            <rect x="0" y="9" width="3" height="5" fill="#3b0764" />
            <rect x="1" y="8" width="4" height="6" fill="#581c87" />
            <rect x="2" y="12" width="3" height="3" fill="#4c1d95" />
            <rect x="1" y="10" width="1" height="1" fill="#fde047" />
            <rect x="2" y="13" width="1" height="1" fill="#38bdf8" />

            {/* Tall Crooked Archmage Hat with Gold Crescent Band */}
            <rect x="9" y="0" width="2" height="1" fill="#6d28d9" />
            <rect x="7" y="0" width="3" height="2" fill="#5b21b6" />
            <rect x="6" y="2" width="6" height="2" fill="#6d28d9" />
            <rect x="5" y="3" width="8" height="1" fill="#facc15" />
            <rect x="8" y="2" width="2" height="2" fill="#fef08a" />
            <rect x="3" y="4" width="12" height="1" fill="#3b0764" />
            <rect x="4" y="4" width="10" height="1" fill="#4c1d95" />

            {/* Shadowed Mystic Face + Glowing Golden-Arcane Eyes */}
            <rect x="6" y="5" width="6" height="3" fill="#090418" />
            <rect x="7" y="6" width="2" height="1" fill={isDefeated ? '#475569' : '#facc15'} />
            <rect x="10" y="6" width="2" height="1" fill={isDefeated ? '#475569' : '#facc15'} />
            <rect x="7" y="6" width="1" height="1" fill={isDefeated ? '#475569' : '#ffffff'} />
            <rect x="10" y="6" width="1" height="1" fill={isDefeated ? '#475569' : '#ffffff'} />

            {/* Ornate Cosmic Archmage Robe + Gold Mantle + Glowing Rune */}
            <rect x="5" y="8" width="8" height="7" fill="#3b0764" />
            <rect x="6" y="8" width="6" height="7" fill="#5b21b6" />
            <rect x="7" y="8" width="4" height="7" fill="#7c3aed" />
            {/* Gold Shoulder Mantle & Trim */}
            <rect x="4" y="8" width="10" height="1" fill="#facc15" />
            <rect x="4" y="9" width="2" height="3" fill="#6d28d9" />
            <rect x="12" y="9" width="2" height="3" fill="#6d28d9" />
            <rect x="8" y="9" width="2" height="6" fill="#facc15" />
            {/* Glowing Arcane Chest Gem */}
            <rect x="8" y="10" width="2" height="2" fill="#e879f9" />
            <rect x="8" y="10" width="1" height="1" fill="#ffffff" />
            {/* Robe Hem Glow */}
            <rect x="5" y="14" width="8" height="1" fill="#a855f7" />

            {/* Grand Celestial Crystal Staff with Levitating Orb */}
            <g
              transform={
                showSlash
                  ? 'translate(2, -1) rotate(18 14 10)'
                  : isActivelyCharging
                    ? `translate(0, ${(-clampedCharge * 1.6).toFixed(1)})`
                    : undefined
              }
            >
              {/* Ornate Staff Shaft */}
              <rect x="15" y="6" width="1" height="10" fill="#78350f" />
              <rect x="15" y="7" width="1" height="2" fill="#facc15" />
              <rect x="15" y="13" width="1" height="1" fill="#facc15" />
              {/* Gold Crescent Cradle */}
              <rect x="13" y="5" width="5" height="1" fill="#facc15" />
              <rect x="13" y="3" width="1" height="2" fill="#facc15" />
              <rect x="17" y="3" width="1" height="2" fill="#facc15" />
              {/* Levitating Blazing Arcane Crystal Orb */}
              <rect
                x="14"
                y="1"
                width="3"
                height="3"
                fill={isFullCharge || showSlash ? '#fde047' : '#d946ef'}
              />
              <rect
                x="15"
                y="0"
                width="1"
                height="5"
                fill={isFullCharge || showSlash ? '#fef08a' : '#c084fc'}
                opacity="0.85"
              />
              <rect x="15" y="2" width="1" height="1" fill="#ffffff" />
            </g>

            {/* Dark Mystic Boots */}
            <rect x="5" y="15" width="3" height="2" fill="#1e1b4b" />
            <rect x="10" y="15" width="3" height="2" fill="#1e1b4b" />
            <rect x="6" y="15" width="1" height="1" fill="#facc15" />
            <rect x="11" y="15" width="1" height="1" fill="#facc15" />
          </>
        )}

        {/* ================= 5. ASSASSIN (นักฆ่าเงา) ================= */}
        {heroClass === 'assassin' && (
          <>
            {/* Flowing Crimson Shadow Scarf streaming behind */}
            <rect x="0" y="6" width="3" height="2" fill="#be123c" />
            <rect x="1" y="7" width="4" height="2" fill="#e11d48" />
            <rect x="2" y="9" width="3" height="2" fill="#9f1239" />

            {/* Back-hand Reverse-Grip Glowing Kunai/Katana Dagger */}
            {!showSlash && (
              <g
                transform={
                  isActivelyCharging
                    ? `translate(${swordShiftX.toFixed(2)}, ${swordShiftY.toFixed(2)}) rotate(${swordWindupDeg.toFixed(1)} 4 10)`
                    : undefined
                }
              >
                <rect x="1" y="3" width="1" height="6" fill={isFullCharge ? '#fde047' : '#22d3ee'} />
                <rect x="2" y="4" width="1" height="5" fill={isFullCharge ? '#ffffff' : '#e0f2fe'} />
                <rect x="1" y="9" width="3" height="1" fill="#facc15" />
                <rect x="2" y="10" width="1" height="2" fill="#0f172a" />
              </g>
            )}

            {/* Pointed Shadow Assassin Hood with Violet Rim */}
            <rect x="6" y="1" width="5" height="1" fill="#4c1d95" />
            <rect x="5" y="2" width="8" height="2" fill="#1e1b4b" />
            <rect x="4" y="3" width="10" height="4" fill="#0f172a" />
            <rect x="5" y="2" width="1" height="4" fill="#6366f1" opacity="0.65" />
            {/* Deep Shadow Face + Piercing Glowing Cyan Eyes */}
            <rect x="6" y="4" width="6" height="3" fill="#020617" />
            <rect x="7" y="5" width="2" height="1" fill={isDefeated ? '#475569' : '#22d3ee'} />
            <rect x="10" y="5" width="2" height="1" fill={isDefeated ? '#475569' : '#22d3ee'} />
            <rect x="7" y="5" width="1" height="1" fill={isDefeated ? '#475569' : '#ffffff'} />
            <rect x="11" y="5" width="1" height="1" fill={isDefeated ? '#475569' : '#ffffff'} />

            {/* Crimson Face-Wrap Collar */}
            <rect x="5" y="7" width="8" height="2" fill="#e11d48" />
            <rect x="6" y="7" width="6" height="1" fill="#fb7185" />

            {/* Sleek Obsidian Shinobi Coat + Crossed Silver Straps */}
            <rect x="5" y="9" width="8" height="5" fill="#1e293b" />
            <rect x="6" y="9" width="6" height="4" fill="#0f172a" />
            <rect x="6" y="9" width="2" height="1" fill="#94a3b8" />
            <rect x="10" y="9" width="2" height="1" fill="#94a3b8" />
            <rect x="7" y="10" width="4" height="1" fill="#38bdf8" />
            <rect x="8" y="11" width="2" height="1" fill="#22d3ee" />
            <rect x="5" y="12" width="8" height="1" fill="#be123c" />
            {/* Cloak Tails */}
            <rect x="4" y="12" width="2" height="3" fill="#312e81" />
            <rect x="12" y="12" width="2" height="3" fill="#312e81" />

            {/* Front-hand Twin Energy Dagger */}
            <g transform={showSlash ? 'translate(3, -1)' : undefined}>
              <rect x="13" y="8" width="5" height="1" fill={isFullCharge || showSlash ? '#ffffff' : '#e0f2fe'} />
              <rect x="14" y="9" width="4" height="1" fill={isFullCharge || showSlash ? '#22d3ee' : '#06b6d4'} />
              <rect x="12" y="8" width="1" height="3" fill="#facc15" />
              <rect x="11" y="9" width="1" height="2" fill="#0f172a" />
            </g>

            {/* Agile Shinobi Boots */}
            <rect x="6" y="14" width="2" height="2" fill="#1e293b" />
            <rect x="10" y="14" width="2" height="2" fill="#1e293b" />
            <rect x="5" y="15" width="3" height="2" fill="#020617" />
            <rect x="10" y="15" width="3" height="2" fill="#020617" />
          </>
        )}

        {/* ================= 6. BERSERKER (18x18 นักรบมังกรคลั่ง — ชุดใหม่เท่จัด!) ================= */}
        {heroClass === 'berserker' && (
          <>
            {/* Flowing Crimson Dragon-Scale Cape streaming behind */}
            <rect x="0" y="7" width="4" height="7" fill="#7f1d1d" />
            <rect x="1" y="9" width="4" height="6" fill="#dc2626" />
            <rect x="0" y="12" width="3" height="3" fill="#450a0a" />

            {/* Towering Curved Ivory Dragon-Viking Horns + Gold Crest Helm */}
            <rect x="2" y="-1" width="2" height="2" fill="#ffffff" />
            <rect x="3" y="0" width="2" height="3" fill="#e2e8f0" />
            <rect x="14" y="-1" width="2" height="2" fill="#ffffff" />
            <rect x="13" y="0" width="2" height="3" fill="#e2e8f0" />
            <rect x="8" y="-1" width="2" height="2" fill="#f97316" />
            <rect x="5" y="1" width="8" height="3" fill="#1e293b" />
            <rect x="6" y="1" width="6" height="1" fill="#475569" />
            <rect x="8" y="1" width="2" height="3" fill="#facc15" />
            <rect x="4" y="3" width="10" height="1" fill="#dc2626" />

            {/* Fierce Shadowed Visor + Blazing Fiery-Orange Eyes */}
            <rect x="5" y="4" width="8" height="4" fill="#090d16" />
            <rect x="6" y="5" width="2" height="1" fill={isDefeated ? '#475569' : '#f97316'} />
            <rect x="10" y="5" width="2" height="1" fill={isDefeated ? '#475569' : '#f97316'} />
            <rect x="6" y="5" width="1" height="1" fill={isDefeated ? '#475569' : '#fef08a'} />
            <rect x="11" y="5" width="1" height="1" fill={isDefeated ? '#475569' : '#fef08a'} />
            <rect x="5" y="7" width="8" height="1" fill="#475569" />

            {/* NEW DRAGON-WARLORD OUTFIT: Asymmetrical Spiked Crimson Shoulder + Bare Muscular Chest w/ Molten Scar & Diagonal Leather Strap! */}
            {/* Massive Left Horned Iron Shoulder Guard */}
            <rect x="2" y="7" width="4" height="3" fill="#334155" />
            <rect x="2" y="8" width="3" height="2" fill="#dc2626" />
            <rect x="2" y="7" width="2" height="1" fill="#facc15" />
            {/* Bare Right Warrior Shoulder & Arm */}
            <rect x="12" y="8" width="2" height="3" fill="#fdba74" />
            {/* Muscular Warrior Torso (Diagonal Crimson-Gold War Harness across Bare Chest) */}
            <rect x="5" y="8" width="8" height="4" fill="#fdba74" />
            <rect x="5" y="8" width="3" height="2" fill="#991b1b" />
            <rect x="6" y="9" width="3" height="2" fill="#7f1d1d" />
            <rect x="8" y="10" width="3" height="2" fill="#991b1b" />
            {/* Glowing Molten Rage Rune Tattoo on Chest */}
            <rect x="10" y="9" width="2" height="1" fill="#f97316" />
            <rect x="11" y="10" width="1" height="1" fill="#fde047" />
            {/* Heavy Gold-Rivet Crimson Gladiator Belt + Wolf-Fur Kilt */}
            <rect x="4" y="12" width="10" height="1" fill="#f59e0b" />
            <rect x="8" y="12" width="2" height="1" fill="#fef08a" />
            <rect x="4" y="13" width="10" height="1" fill="#e7e5e4" />
            <rect x="5" y="13" width="2" height="2" fill="#991b1b" />
            <rect x="11" y="13" width="2" height="2" fill="#991b1b" />
            <rect x="8" y="13" width="2" height="2" fill="#dc2626" />

            {/* Rugged Armored War Greaves & Boots */}
            <rect x="5" y="15" width="3" height="2" fill="#1e293b" />
            <rect x="10" y="15" width="3" height="2" fill="#1e293b" />
            <rect x="6" y="15" width="2" height="1" fill="#dc2626" />
            <rect x="10" y="15" width="2" height="1" fill="#dc2626" />

            {/* Molten Magma-Steel Battleaxe in Front-Right Hand */}
            {showSlash ? (
              <g>
                <rect x="10" y="9" width="8" height="1" fill="#78350f" />
                <rect x="15" y="4" width="2" height="10" fill="#dc2626" />
                <rect x="17" y="4" width="2" height="10" fill="#f97316" />
                <rect x="19" y="5" width="1" height="8" fill="#fef08a" />
              </g>
            ) : (
              <g
                transform={
                  isActivelyCharging
                    ? `translate(${(-swordShiftX).toFixed(2)}, ${swordShiftY.toFixed(2)}) rotate(${(-swordWindupDeg).toFixed(1)} 14 11)`
                    : undefined
                }
              >
                <rect x="14" y="2" width="1" height="13" fill="#78350f" />
                <rect x="14" y="14" width="1" height="1" fill="#facc15" />
                <rect x="15" y="3" width="2" height="6" fill="#334155" />
                <rect x="16" y="2" width="2" height="8" fill={isFullCharge ? '#fde047' : '#f97316'} />
                <rect x="18" y="3" width="1" height="6" fill="#fef08a" />
                <rect x="13" y="5" width="1" height="2" fill="#facc15" />
              </g>
            )}
          </>
        )}

        {/* ================= 7. NECROMANCER (18x18 แม่มดมรกตอัญเชิญวิญญาณ — ไม่มีกระดูก!) ================= */}
        {heroClass === 'necromancer' && (
          <>
            {/* Flowing Mystic Violet-Emerald Cloak streaming behind */}
            <rect x="1" y="7" width="4" height="8" fill="#1e1b4b" />
            <rect x="0" y="10" width="3" height="5" fill="#064e3b" />

            {/* Iconic Tall Curved Witch Hat with Wide Brim & Emerald-Gold Band */}
            <rect x="8" y="-2" width="3" height="1" fill="#312e81" />
            <rect x="6" y="-1" width="5" height="2" fill="#1e1b4b" />
            <rect x="5" y="1" width="8" height="2" fill="#0f172a" />
            {/* Wide Sweeping Witch Hat Brim */}
            <rect x="2" y="3" width="14" height="1" fill="#0f172a" />
            <rect x="3" y="2" width="12" height="1" fill="#1e1b4b" />
            {/* Glowing Emerald Ribbon + Golden Hat Buckle */}
            <rect x="5" y="2" width="8" height="1" fill="#10b981" />
            <rect x="8" y="2" width="2" height="1" fill="#fde047" />

            {/* Shadowed Mysterious Witch Face + Glowing Neon-Emerald Eyes */}
            <rect x="5" y="4" width="8" height="4" fill="#020617" />
            {/* Flowing Dark-Violet Hair Locks framing Face */}
            <rect x="4" y="4" width="1" height="5" fill="#7c3aed" />
            <rect x="13" y="4" width="1" height="5" fill="#7c3aed" />
            <rect x="6" y="5" width="2" height="1" fill={isDefeated ? '#475569' : '#4ade80'} />
            <rect x="10" y="5" width="2" height="1" fill={isDefeated ? '#475569' : '#4ade80'} />
            <rect x="6" y="5" width="1" height="1" fill={isDefeated ? '#475569' : '#ffffff'} />
            <rect x="11" y="5" width="1" height="1" fill={isDefeated ? '#475569' : '#ffffff'} />

            {/* Stylish Dark-Indigo Witch Trenchcoat with V-Lapels, Glowing Rune Vest & Split Coat-Tails */}
            <rect x="3" y="8" width="3" height="2" fill="#312e81" />
            <rect x="12" y="8" width="3" height="2" fill="#312e81" />
            <rect x="4" y="8" width="2" height="1" fill="#4ade80" />
            <rect x="12" y="8" width="2" height="1" fill="#4ade80" />
            {/* Fitted Obsidian Coat + Emerald Arcane V-Vest */}
            <rect x="5" y="8" width="8" height="5" fill="#0f172a" />
            <rect x="6" y="8" width="6" height="3" fill="#064e3b" />
            <rect x="6" y="8" width="1" height="3" fill="#e2e8f0" />
            <rect x="11" y="8" width="1" height="3" fill="#e2e8f0" />
            {/* Glowing Emerald Crystal Pendant & Gold Waist Clasp */}
            <rect x="8" y="9" width="2" height="2" fill="#4ade80" />
            <rect x="8" y="9" width="1" height="1" fill="#ffffff" />
            <rect x="5" y="11" width="8" height="1" fill="#312e81" />
            <rect x="8" y="11" width="2" height="1" fill="#facc15" />
            {/* Dramatic Split Coat-Tails with Neon-Emerald Trim */}
            <rect x="4" y="12" width="3" height="3" fill="#1e1b4b" />
            <rect x="11" y="12" width="3" height="3" fill="#1e1b4b" />
            <rect x="4" y="14" width="3" height="1" fill="#4ade80" />
            <rect x="11" y="14" width="3" height="1" fill="#4ade80" />
            <rect x="7" y="12" width="4" height="3" fill="#020617" />

            {/* Golden Crescent-Moon Witch Staff with Levitating Emerald Orb (NO Skull!) */}
            <g
              transform={
                showSlash
                  ? 'translate(2, -1) rotate(18 14 10)'
                  : isActivelyCharging
                    ? `translate(0, ${(-clampedCharge * 1.5).toFixed(1)})`
                    : undefined
              }
            >
              <rect x="15" y="5" width="1" height="11" fill="#78350f" />
              <rect x="15" y="6" width="1" height="2" fill="#facc15" />
              {/* Golden Crescent Moon Cradle */}
              <rect x="13" y="4" width="5" height="1" fill="#facc15" />
              <rect x="13" y="2" width="1" height="2" fill="#facc15" />
              <rect x="17" y="2" width="1" height="2" fill="#facc15" />
              {/* Levitating Glowing Emerald Soul Orb */}
              <rect x="14" y="1" width="3" height="3" fill={isFullCharge || showSlash ? '#fef08a' : '#22c55e'} />
              <rect x="15" y="0" width="1" height="4" fill="#4ade80" opacity="0.85" />
              <rect x="15" y="2" width="1" height="1" fill="#ffffff" />
            </g>

            {/* Dark Witch Boots */}
            <rect x="5" y="15" width="3" height="2" fill="#020617" />
            <rect x="10" y="15" width="3" height="2" fill="#020617" />
            <rect x="6" y="15" width="1" height="1" fill="#4ade80" />
            <rect x="11" y="15" width="1" height="1" fill="#4ade80" />
          </>
        )}
      </svg>
    </div>
  );
}

/* ================= STANDING NECROMANCER SHADOW KNIGHT MINIONS (18x18 BADASS RPG WARRIORS) ================= */
export function PixelNecroMinion({
  variant,
  isDashing,
  isHurt = false,
  sizeClass = 'w-14 h-14 sm:w-16 sm:h-16'
}: {
  variant: 0 | 1 | 2;
  isDashing: boolean;
  isHurt?: boolean;
  sizeClass?: string;
}) {
  // Variant 0 = Emerald Shadow Blade Knight
  // Variant 1 = Violet Abyssal Demon Knight
  // Variant 2 = Golden-Teal Spectral Vanguard Lord
  const capeDark = variant === 0 ? '#064e3b' : variant === 1 ? '#3b0764' : '#0f172a';
  const armorDark = variant === 0 ? '#0f172a' : variant === 1 ? '#1e1b4b' : '#1e293b';
  const armorTrim = variant === 0 ? '#10b981' : variant === 1 ? '#a855f7' : '#f59e0b';
  const glowColor = variant === 0 ? '#4ade80' : variant === 1 ? '#e879f9' : '#fde047';

  return (
    <div className={`relative ${sizeClass} select-none`}>
      {/* Dash Crescent Slash VFX when lunging at Boss */}
      {isDashing && (
        <svg
          viewBox="0 0 16 18"
          shapeRendering="crispEdges"
          className="pointer-events-none absolute -right-10 -top-1 z-30 w-16 h-18 animate-pixel-slash"
        >
          <rect x="3" y="1" width="4" height="2" fill={armorTrim} />
          <rect x="6" y="3" width="5" height="3" fill={glowColor} />
          <rect x="9" y="6" width="5" height="6" fill="#ffffff" />
          <rect x="6" y="12" width="5" height="3" fill={glowColor} />
          <rect x="3" y="15" width="4" height="2" fill={armorTrim} />
        </svg>
      )}

      <svg
        viewBox="0 0 18 18"
        shapeRendering="crispEdges"
        className={`w-full h-full overflow-visible drop-shadow-md transition-[filter] duration-100 ${
          isHurt ? 'pixel-hit-red' : ''
        } ${!isDashing && !isHurt ? 'animate-pixel-idle-hero' : ''}`}
      >
        {/* Flowing Spectral Shadow Cape behind back */}
        <rect x="1" y="7" width="4" height="8" fill={capeDark} />
        <rect x="0" y="9" width="3" height="6" fill={armorTrim} opacity="0.7" />

        {/* Variant Crest / Horns / Crown */}
        {variant === 0 && (
          <>
            <rect x="7" y="-1" width="4" height="2" fill={armorTrim} />
            <rect x="6" y="0" width="2" height="2" fill={glowColor} />
          </>
        )}
        {variant === 1 && (
          <>
            <rect x="4" y="-1" width="2" height="2" fill="#f8fafc" />
            <rect x="5" y="1" width="1" height="2" fill="#cbd5e1" />
            <rect x="12" y="-1" width="2" height="2" fill="#f8fafc" />
            <rect x="12" y="1" width="1" height="2" fill="#cbd5e1" />
          </>
        )}
        {variant === 2 && (
          <>
            <rect x="5" y="0" width="1" height="2" fill="#facc15" />
            <rect x="8" y="-1" width="2" height="3" fill="#fde047" />
            <rect x="12" y="0" width="1" height="2" fill="#facc15" />
          </>
        )}

        {/* Angular Armored Shadow Helmet */}
        <rect x="5" y="1" width="8" height="3" fill={armorDark} />
        <rect x="6" y="1" width="6" height="1" fill={armorTrim} />
        <rect x="4" y="3" width="10" height="1" fill="#334155" />

        {/* Dark Visor Slit + Piercing Glowing Visor Eyes */}
        <rect x="5" y="4" width="8" height="4" fill="#020617" />
        <rect x="6" y="5" width="2" height="1" fill={glowColor} />
        <rect x="10" y="5" width="2" height="1" fill={glowColor} />
        <rect x="7" y="5" width="1" height="1" fill="#ffffff" />
        <rect x="11" y="5" width="1" height="1" fill="#ffffff" />
        {/* Steel Jaw Mask */}
        <rect x="5" y="7" width="8" height="1" fill="#334155" />

        {/* Broad Armored Pauldrons & Chestplate with Glowing Soul Core */}
        <rect x="3" y="8" width="3" height="2" fill={armorTrim} />
        <rect x="12" y="8" width="3" height="2" fill={armorTrim} />
        <rect x="5" y="8" width="8" height="6" fill={armorDark} />
        <rect x="6" y="9" width="6" height="4" fill="#1e293b" />
        {/* Chest Soul Core */}
        <rect x="8" y="9" width="2" height="2" fill={glowColor} />
        <rect x="8" y="9" width="1" height="1" fill="#ffffff" />
        {/* Belt & Battle Tassets */}
        <rect x="5" y="12" width="8" height="1" fill={armorTrim} />
        <rect x="4" y="13" width="10" height="2" fill={capeDark} />
        <rect x="8" y="13" width="2" height="2" fill="#020617" />

        {/* Glowing Spectral Greatsword / Runeblade */}
        {isDashing ? (
          <g>
            <rect x="10" y="8" width="9" height="1" fill="#ffffff" />
            <rect x="11" y="9" width="8" height="1" fill={glowColor} />
            <rect x="9" y="7" width="1" height="4" fill="#facc15" />
          </g>
        ) : (
          <g>
            <rect x="14" y="3" width="1" height="9" fill="#ffffff" />
            <rect x="15" y="4" width="1" height="8" fill={glowColor} />
            <rect x="13" y="11" width="4" height="1" fill="#facc15" />
            <rect x="14" y="12" width="1" height="2" fill="#451a03" />
          </g>
        )}

        {/* Heavy Dark Steel Boots */}
        <rect x="5" y="15" width="3" height="2" fill="#020617" />
        <rect x="10" y="15" width="3" height="2" fill="#020617" />
        <rect x="5" y="15" width="3" height="1" fill={armorTrim} />
        <rect x="10" y="15" width="3" height="1" fill={armorTrim} />
      </svg>
    </div>
  );
}
