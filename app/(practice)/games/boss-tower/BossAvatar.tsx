"use client";

import React from 'react';
import type { MonsterSpriteId } from './bossData';

interface BossAvatarProps {
  tier: number;
  spriteId?: MonsterSpriteId;
  isHit: boolean;
  isAttacking: boolean;
  isStunned: boolean;
  isDodging?: boolean;
  isStageBoss?: boolean;
  sizeClass?: string;
  disableIdle?: boolean;
}

export default function BossAvatar({
  spriteId = 'slime_forest',
  isHit,
  isAttacking,
  isStunned,
  isDodging = false,
  isStageBoss = false,
  sizeClass = 'w-28 h-28 sm:w-36 sm:h-36',
  disableIdle = false
}: BossAvatarProps) {
  const isIdle = !disableIdle && !isHit && !isDodging && !isAttacking && !isStunned;

  const animClass = isHit
    ? 'scale-95 translate-x-2 -translate-y-1 pixel-hit-red'
    : isDodging
      ? 'translate-x-5 -translate-y-3 rotate-6'
      : isAttacking
        ? 'scale-110 translate-y-1'
        : isStunned
          ? 'animate-stun-wobble'
          : 'scale-100';

  return (
    <div
      className={`relative ${sizeClass} flex items-center justify-center transition-all duration-150 select-none shrink-0 ${animClass}`}
    >
      {/* Pixel-art RPG Stun Stars orbiting above the monster's head */}
      {isStunned && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 w-16 h-6 flex items-center justify-center z-20"
        >
          {(['animate-stun-star-1', 'animate-stun-star-2', 'animate-stun-star-3'] as const).map(
            (orbitClass, idx) => (
              <svg
                key={idx}
                viewBox="0 0 7 7"
                shapeRendering="crispEdges"
                className={`absolute w-4 h-4 sm:w-5 sm:h-5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)] ${orbitClass}`}
              >
                <rect x="3" y="0" width="1" height="7" fill="#f59e0b" />
                <rect x="0" y="3" width="7" height="1" fill="#f59e0b" />
                <rect x="2" y="2" width="3" height="3" fill="#fde047" />
                <rect x="3" y="1" width="1" height="5" fill="#fde047" />
                <rect x="1" y="3" width="5" height="1" fill="#fde047" />
                <rect x="3" y="3" width="1" height="1" fill="#ffffff" />
              </svg>
            )
          )}
        </div>
      )}

      {isStageBoss && !isStunned && !disableIdle && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 rounded-full bg-amber-400/20 blur-xl"
        />
      )}

      {/* Handcrafted 18x18 Chunky Pixel-Art Monsters (72 biome-themed creatures, 100% matching PixelKnight!) */}
      <svg
        viewBox="0 0 18 18"
        shapeRendering="crispEdges"
        className={`w-full h-full overflow-visible ${disableIdle ? '' : 'drop-shadow-md'} ${
          isIdle ? 'animate-pixel-idle-boss' : ''
        }`}
      >
        {/* ================= BIOME 1: DAYLIGHT KINGDOM ================= */}
        {spriteId === 'slime_forest' && (
          <>
            <rect x="8" y="4" width="1" height="2" fill="#15803d" />
            <rect x="9" y="3" width="2" height="2" fill="#4ade80" />
            <rect x="5" y="6" width="8" height="2" fill="#4ade80" />
            <rect x="3" y="8" width="12" height="3" fill="#22c55e" />
            <rect x="2" y="11" width="14" height="5" fill="#16a34a" />
            <rect x="3" y="15" width="12" height="2" fill="#15803d" />
            <rect x="5" y="8" width="2" height="1" fill="#bbf7d0" />
            <rect x="6" y="10" width="1" height="2" fill="#0f172a" />
            <rect x="11" y="10" width="1" height="2" fill="#0f172a" />
            <rect x="5" y="12" width="1" height="1" fill="#f472b6" />
            <rect x="12" y="12" width="1" height="1" fill="#f472b6" />
          </>
        )}

        {spriteId === 'goblin' && (
          <>
            <rect x="1" y="5" width="3" height="4" fill="#92400e" />
            <rect x="2" y="9" width="1" height="4" fill="#78350f" />
            <rect x="3" y="5" width="2" height="2" fill="#84cc16" />
            <rect x="13" y="5" width="2" height="2" fill="#84cc16" />
            <rect x="5" y="4" width="8" height="5" fill="#84cc16" />
            <rect x="6" y="4" width="6" height="1" fill="#a3e635" />
            <rect x="6" y="6" width="2" height="1" fill="#ef4444" />
            <rect x="10" y="6" width="2" height="1" fill="#ef4444" />
            <rect x="7" y="8" width="4" height="1" fill="#ffffff" />
            <rect x="5" y="9" width="8" height="5" fill="#78350f" />
            <rect x="6" y="11" width="6" height="1" fill="#facc15" />
            <rect x="6" y="14" width="2" height="3" fill="#4d7c0f" />
            <rect x="10" y="14" width="2" height="3" fill="#4d7c0f" />
          </>
        )}

        {(spriteId === 'wolf_meadow' || spriteId === 'hellhound') && (
          <>
            {/* Tail */}
            <rect x="14" y="9" width="3" height="2" fill={spriteId === 'hellhound' ? '#f97316' : '#94a3b8'} />
            <rect x="15" y="7" width="2" height="2" fill={spriteId === 'hellhound' ? '#fde047' : '#cbd5e1'} />
            {/* Ears */}
            <rect x="3" y="4" width="2" height="2" fill={spriteId === 'hellhound' ? '#7f1d1d' : '#475569'} />
            <rect x="7" y="4" width="2" height="2" fill={spriteId === 'hellhound' ? '#7f1d1d' : '#475569'} />
            {/* Head + Snout */}
            <rect x="2" y="6" width="8" height="5" fill={spriteId === 'hellhound' ? '#b91c1c' : '#64748b'} />
            <rect x="1" y="8" width="3" height="3" fill={spriteId === 'hellhound' ? '#dc2626' : '#94a3b8'} />
            <rect x="1" y="8" width="1" height="1" fill="#0f172a" />
            <rect x="4" y="7" width="2" height="1" fill={spriteId === 'hellhound' ? '#fde047' : '#fef08a'} />
            <rect x="2" y="10" width="1" height="1" fill="#ffffff" />
            {/* Body */}
            <rect x="6" y="9" width="9" height="5" fill={spriteId === 'hellhound' ? '#991b1b' : '#475569'} />
            <rect x="7" y="9" width="6" height="2" fill={spriteId === 'hellhound' ? '#f97316' : '#94a3b8'} />
            {/* 4 Legs */}
            <rect x="5" y="14" width="2" height="3" fill={spriteId === 'hellhound' ? '#450a0a' : '#334155'} />
            <rect x="8" y="14" width="2" height="3" fill={spriteId === 'hellhound' ? '#450a0a' : '#334155'} />
            <rect x="12" y="14" width="2" height="3" fill={spriteId === 'hellhound' ? '#450a0a' : '#334155'} />
          </>
        )}

        {(spriteId === 'royal_golem' || spriteId === 'lava_golem' || spriteId === 'astral_golem') && (
          <>
            <rect x="6" y="2" width="6" height="2" fill={spriteId === 'lava_golem' ? '#f97316' : spriteId === 'astral_golem' ? '#a78bfa' : '#facc15'} />
            <rect x="5" y="4" width="8" height="4" fill={spriteId === 'lava_golem' ? '#450a0a' : spriteId === 'astral_golem' ? '#312e81' : '#d97706'} />
            <rect x="6" y="5" width="2" height="1" fill={spriteId === 'lava_golem' ? '#fde047' : spriteId === 'astral_golem' ? '#38bdf8' : '#fef08a'} />
            <rect x="10" y="5" width="2" height="1" fill={spriteId === 'lava_golem' ? '#fde047' : spriteId === 'astral_golem' ? '#38bdf8' : '#fef08a'} />
            <rect x="2" y="8" width="14" height="6" fill={spriteId === 'lava_golem' ? '#271019' : spriteId === 'astral_golem' ? '#1e1b4b' : '#b45309'} />
            <rect x="4" y="8" width="10" height="5" fill={spriteId === 'lava_golem' ? '#7f1d1d' : spriteId === 'astral_golem' ? '#4f46e5' : '#f59e0b'} />
            <rect x="8" y="9" width="2" height="3" fill={spriteId === 'lava_golem' ? '#fde047' : spriteId === 'astral_golem' ? '#f472b6' : '#38bdf8'} />
            <rect x="2" y="12" width="3" height="3" fill={spriteId === 'lava_golem' ? '#450a0a' : spriteId === 'astral_golem' ? '#312e81' : '#92400e'} />
            <rect x="13" y="12" width="3" height="3" fill={spriteId === 'lava_golem' ? '#450a0a' : spriteId === 'astral_golem' ? '#312e81' : '#92400e'} />
            <rect x="5" y="14" width="3" height="3" fill={spriteId === 'lava_golem' ? '#1e1b4b' : spriteId === 'astral_golem' ? '#1e1b4b' : '#78350f'} />
            <rect x="10" y="14" width="3" height="3" fill={spriteId === 'lava_golem' ? '#1e1b4b' : spriteId === 'astral_golem' ? '#1e1b4b' : '#78350f'} />
          </>
        )}

        {/* ================= BIOME 2: GOLDEN DUNES ================= */}
        {spriteId === 'scorpion' && (
          <>
            {/* Curved Stinger Tail */}
            <rect x="12" y="3" width="3" height="2" fill="#ef4444" />
            <rect x="14" y="5" width="2" height="5" fill="#b45309" />
            <rect x="13" y="9" width="3" height="2" fill="#d97706" />
            {/* Front Pincers */}
            <rect x="1" y="7" width="3" height="2" fill="#f59e0b" />
            <rect x="2" y="9" width="3" height="2" fill="#d97706" />
            {/* Segmented Body */}
            <rect x="4" y="9" width="10" height="5" fill="#b45309" />
            <rect x="5" y="9" width="8" height="3" fill="#f59e0b" />
            <rect x="5" y="10" width="2" height="1" fill="#0f172a" />
            <rect x="9" y="10" width="2" height="1" fill="#0f172a" />
            {/* Legs */}
            <rect x="5" y="14" width="2" height="3" fill="#78350f" />
            <rect x="8" y="14" width="2" height="3" fill="#78350f" />
            <rect x="11" y="14" width="2" height="3" fill="#78350f" />
          </>
        )}

        {spriteId === 'mummy' && (
          <>
            <rect x="5" y="3" width="8" height="5" fill="#fef3c7" />
            <rect x="5" y="5" width="8" height="1" fill="#d6d3d1" />
            <rect x="6" y="5" width="2" height="2" fill="#0f172a" />
            <rect x="10" y="5" width="2" height="2" fill="#0f172a" />
            <rect x="6" y="6" width="1" height="1" fill="#facc15" />
            <rect x="10" y="6" width="1" height="1" fill="#facc15" />
            {/* Outstretched Mummy Arms */}
            <rect x="1" y="9" width="4" height="2" fill="#fde68a" />
            <rect x="5" y="8" width="8" height="6" fill="#fef3c7" />
            <rect x="5" y="10" width="8" height="1" fill="#d6d3d1" />
            <rect x="5" y="12" width="8" height="1" fill="#d6d3d1" />
            <rect x="6" y="14" width="2" height="3" fill="#fde68a" />
            <rect x="10" y="14" width="2" height="3" fill="#fde68a" />
          </>
        )}

        {spriteId === 'cactus' && (
          <>
            {/* Pink Flower on Top */}
            <rect x="8" y="2" width="2" height="2" fill="#f472b6" />
            <rect x="9" y="2" width="1" height="1" fill="#fde047" />
            {/* Cactus Arms */}
            <rect x="2" y="6" width="2" height="5" fill="#16a34a" />
            <rect x="4" y="9" width="2" height="2" fill="#16a34a" />
            <rect x="14" y="7" width="2" height="4" fill="#16a34a" />
            <rect x="12" y="9" width="2" height="2" fill="#16a34a" />
            {/* Main Cactus Trunk */}
            <rect x="6" y="4" width="6" height="11" fill="#22c55e" />
            <rect x="7" y="4" width="2" height="11" fill="#4ade80" />
            <rect x="7" y="7" width="1" height="2" fill="#0f172a" />
            <rect x="10" y="7" width="1" height="2" fill="#0f172a" />
            <rect x="8" y="10" width="2" height="1" fill="#0f172a" />
            <rect x="6" y="15" width="2" height="2" fill="#15803d" />
            <rect x="10" y="15" width="2" height="2" fill="#15803d" />
          </>
        )}

        {spriteId === 'pharaoh' && (
          <>
            {/* Nemes Headdress (Gold & Blue Stripes) */}
            <rect x="4" y="2" width="10" height="7" fill="#facc15" />
            <rect x="4" y="4" width="10" height="1" fill="#1d4ed8" />
            <rect x="4" y="6" width="10" height="1" fill="#1d4ed8" />
            <rect x="8" y="1" width="2" height="2" fill="#ef4444" />
            {/* Face */}
            <rect x="6" y="4" width="6" height="5" fill="#fed7aa" />
            <rect x="7" y="5" width="1" height="2" fill="#0f172a" />
            <rect x="10" y="5" width="1" height="2" fill="#0f172a" />
            <rect x="8" y="8" width="2" height="2" fill="#facc15" />
            {/* Golden Robe + Ankh Staff */}
            <rect x="1" y="5" width="2" height="2" fill="#fde047" />
            <rect x="1" y="7" width="1" height="9" fill="#ca8a04" />
            <rect x="5" y="9" width="8" height="6" fill="#fef3c7" />
            <rect x="6" y="9" width="6" height="2" fill="#1d4ed8" />
            <rect x="8" y="11" width="2" height="4" fill="#facc15" />
            <rect x="6" y="15" width="2" height="2" fill="#b45309" />
            <rect x="10" y="15" width="2" height="2" fill="#b45309" />
          </>
        )}

        {/* ================= BIOME 3: MYSTIC FOREST ================= */}
        {spriteId === 'shroom' && (
          <>
            <rect x="5" y="3" width="8" height="2" fill="#ef4444" />
            <rect x="3" y="5" width="12" height="3" fill="#dc2626" />
            <rect x="2" y="8" width="14" height="2" fill="#b91c1c" />
            <rect x="5" y="5" width="2" height="2" fill="#ffffff" />
            <rect x="10" y="4" width="2" height="2" fill="#ffffff" />
            <rect x="12" y="7" width="2" height="2" fill="#ffffff" />
            <rect x="5" y="10" width="8" height="6" fill="#fef3c7" />
            <rect x="6" y="12" width="2" height="2" fill="#0f172a" />
            <rect x="10" y="12" width="2" height="2" fill="#0f172a" />
            <rect x="5" y="16" width="3" height="2" fill="#d97706" />
            <rect x="10" y="16" width="3" height="2" fill="#d97706" />
          </>
        )}

        {(spriteId === 'treant' || spriteId === 'forest_king') && (
          <>
            {/* Leaf Canopy Crown */}
            <rect x="4" y="2" width="10" height="4" fill={spriteId === 'forest_king' ? '#10b981' : '#16a34a'} />
            <rect x="2" y="4" width="14" height="3" fill={spriteId === 'forest_king' ? '#34d399' : '#22c55e'} />
            {spriteId === 'forest_king' && <rect x="7" y="1" width="4" height="2" fill="#fde047" />}
            {/* Wooden Bark Body */}
            <rect x="5" y="7" width="8" height="8" fill="#78350f" />
            <rect x="6" y="7" width="6" height="7" fill="#92400e" />
            <rect x="6" y="9" width="2" height="2" fill="#bef264" />
            <rect x="10" y="9" width="2" height="2" fill="#bef264" />
            {/* Branch Arms */}
            <rect x="2" y="9" width="3" height="2" fill="#78350f" />
            <rect x="13" y="9" width="3" height="2" fill="#78350f" />
            {/* Roots */}
            <rect x="4" y="15" width="3" height="2" fill="#451a03" />
            <rect x="11" y="15" width="3" height="2" fill="#451a03" />
          </>
        )}

        {spriteId === 'orc' && (
          <>
            <rect x="1" y="3" width="3" height="4" fill="#94a3b8" />
            <rect x="0" y="4" width="1" height="2" fill="#e2e8f0" />
            <rect x="2" y="7" width="1" height="7" fill="#78350f" />
            <rect x="5" y="3" width="8" height="5" fill="#15803d" />
            <rect x="6" y="5" width="2" height="1" fill="#fde047" />
            <rect x="10" y="5" width="2" height="1" fill="#fde047" />
            <rect x="6" y="7" width="1" height="2" fill="#ffffff" />
            <rect x="11" y="7" width="1" height="2" fill="#ffffff" />
            <rect x="4" y="8" width="10" height="6" fill="#166534" />
            <rect x="5" y="9" width="8" height="3" fill="#475569" />
            <rect x="8" y="10" width="2" height="2" fill="#ef4444" />
            <rect x="5" y="14" width="3" height="3" fill="#14532d" />
            <rect x="10" y="14" width="3" height="3" fill="#14532d" />
          </>
        )}

        {/* ================= BIOME 4: FROZEN PEAKS ================= */}
        {spriteId === 'slime_ice' && (
          <>
            <rect x="7" y="4" width="2" height="2" fill="#e0f2fe" />
            <rect x="5" y="6" width="8" height="2" fill="#7dd3fc" />
            <rect x="3" y="8" width="12" height="3" fill="#38bdf8" />
            <rect x="2" y="11" width="14" height="5" fill="#0284c7" />
            <rect x="3" y="15" width="12" height="2" fill="#0369a1" />
            <rect x="5" y="8" width="2" height="1" fill="#ffffff" />
            <rect x="6" y="10" width="1" height="2" fill="#0f172a" />
            <rect x="11" y="10" width="1" height="2" fill="#0f172a" />
          </>
        )}

        {spriteId === 'penguin' && (
          <>
            {/* Ice Spear */}
            <rect x="2" y="3" width="1" height="12" fill="#bae6fd" />
            <rect x="1" y="2" width="3" height="2" fill="#38bdf8" />
            {/* Penguin Head & Body */}
            <rect x="5" y="4" width="8" height="11" fill="#1e293b" />
            <rect x="6" y="8" width="6" height="7" fill="#ffffff" />
            <rect x="6" y="6" width="1" height="2" fill="#ffffff" />
            <rect x="11" y="6" width="1" height="2" fill="#ffffff" />
            <rect x="8" y="7" width="2" height="1" fill="#f97316" />
            {/* Red Scarf */}
            <rect x="5" y="8" width="8" height="1" fill="#ef4444" />
            <rect x="12" y="9" width="2" height="2" fill="#ef4444" />
            {/* Orange Feet */}
            <rect x="5" y="15" width="3" height="2" fill="#f97316" />
            <rect x="10" y="15" width="3" height="2" fill="#f97316" />
          </>
        )}

        {spriteId === 'yeti' && (
          <>
            <rect x="4" y="2" width="2" height="2" fill="#38bdf8" />
            <rect x="12" y="2" width="2" height="2" fill="#38bdf8" />
            <rect x="5" y="4" width="8" height="4" fill="#e0f2fe" />
            <rect x="6" y="5" width="6" height="3" fill="#7dd3fc" />
            <rect x="6" y="6" width="2" height="1" fill="#0f172a" />
            <rect x="10" y="6" width="2" height="1" fill="#0f172a" />
            <rect x="3" y="8" width="12" height="6" fill="#f0f9ff" />
            <rect x="5" y="9" width="8" height="4" fill="#bae6fd" />
            <rect x="2" y="9" width="2" height="4" fill="#e0f2fe" />
            <rect x="14" y="9" width="2" height="4" fill="#e0f2fe" />
            <rect x="5" y="14" width="3" height="3" fill="#0284c7" />
            <rect x="10" y="14" width="3" height="3" fill="#0284c7" />
          </>
        )}

        {/* ================= DRAGONS (Frost / Crimson / Mecha) ================= */}
        {(spriteId === 'frost_dragon' || spriteId === 'crimson_dragon' || spriteId === 'mecha_dragon') && (
          <>
            {/* Wings */}
            <rect x="0" y="5" width="3" height="5" fill={spriteId === 'frost_dragon' ? '#0369a1' : spriteId === 'mecha_dragon' ? '#0f172a' : '#9f1239'} />
            <rect x="1" y="4" width="3" height="3" fill={spriteId === 'frost_dragon' ? '#38bdf8' : spriteId === 'mecha_dragon' ? '#22d3ee' : '#e11d48'} />
            <rect x="15" y="5" width="3" height="5" fill={spriteId === 'frost_dragon' ? '#0369a1' : spriteId === 'mecha_dragon' ? '#0f172a' : '#9f1239'} />
            <rect x="14" y="4" width="3" height="3" fill={spriteId === 'frost_dragon' ? '#38bdf8' : spriteId === 'mecha_dragon' ? '#ec4899' : '#e11d48'} />
            {/* Horns */}
            <rect x="5" y="1" width="2" height="3" fill={spriteId === 'frost_dragon' ? '#e0f2fe' : spriteId === 'mecha_dragon' ? '#22d3ee' : '#fde047'} />
            <rect x="11" y="1" width="2" height="3" fill={spriteId === 'frost_dragon' ? '#e0f2fe' : spriteId === 'mecha_dragon' ? '#ec4899' : '#fde047'} />
            {/* Head */}
            <rect x="5" y="4" width="8" height="5" fill={spriteId === 'frost_dragon' ? '#0284c7' : spriteId === 'mecha_dragon' ? '#1e293b' : '#e11d48'} />
            <rect x="6" y="6" width="2" height="1" fill={spriteId === 'mecha_dragon' ? '#22d3ee' : '#fde047'} />
            <rect x="10" y="6" width="2" height="1" fill={spriteId === 'mecha_dragon' ? '#22d3ee' : '#fde047'} />
            <rect x="6" y="8" width="1" height="1" fill="#ffffff" />
            <rect x="11" y="8" width="1" height="1" fill="#ffffff" />
            {/* Belly Torso */}
            <rect x="4" y="9" width="10" height="5" fill={spriteId === 'frost_dragon' ? '#0369a1' : spriteId === 'mecha_dragon' ? '#0f172a' : '#be123c'} />
            <rect x="6" y="9" width="6" height="5" fill={spriteId === 'frost_dragon' ? '#bae6fd' : spriteId === 'mecha_dragon' ? '#ec4899' : '#fbbf24'} />
            <rect x="6" y="11" width="6" height="1" fill={spriteId === 'frost_dragon' ? '#7dd3fc' : spriteId === 'mecha_dragon' ? '#22d3ee' : '#d97706'} />
            <rect x="5" y="14" width="3" height="3" fill={spriteId === 'frost_dragon' ? '#0c4a6e' : spriteId === 'mecha_dragon' ? '#020617' : '#881337'} />
            <rect x="10" y="14" width="3" height="3" fill={spriteId === 'frost_dragon' ? '#0c4a6e' : spriteId === 'mecha_dragon' ? '#020617' : '#881337'} />
          </>
        )}

        {/* ================= BIOME 5: SAKURA DOJO ================= */}
        {spriteId === 'ninja' && (
          <>
            <rect x="13" y="2" width="2" height="5" fill="#e2e8f0" />
            <rect x="5" y="3" width="8" height="5" fill="#1e1b4b" />
            <rect x="5" y="4" width="8" height="1" fill="#ef4444" />
            <rect x="13" y="4" width="3" height="1" fill="#ef4444" />
            <rect x="6" y="5" width="6" height="2" fill="#fed7aa" />
            <rect x="7" y="5" width="1" height="2" fill="#0f172a" />
            <rect x="10" y="5" width="1" height="2" fill="#0f172a" />
            <rect x="5" y="8" width="8" height="6" fill="#312e81" />
            <rect x="5" y="11" width="8" height="1" fill="#ef4444" />
            <rect x="6" y="14" width="2" height="3" fill="#0f172a" />
            <rect x="10" y="14" width="2" height="3" fill="#0f172a" />
          </>
        )}

        {spriteId === 'kitsune' && (
          <>
            {/* Fluffy 9-Tails Aura */}
            <rect x="13" y="6" width="4" height="3" fill="#f9a8d4" />
            <rect x="14" y="9" width="3" height="4" fill="#f472b6" />
            <rect x="15" y="5" width="2" height="2" fill="#ffffff" />
            {/* Fox Ears */}
            <rect x="4" y="2" width="2" height="3" fill="#ffffff" />
            <rect x="10" y="2" width="2" height="3" fill="#ffffff" />
            <rect x="5" y="3" width="1" height="1" fill="#f472b6" />
            <rect x="10" y="3" width="1" height="1" fill="#f472b6" />
            {/* Fox Head + Body */}
            <rect x="4" y="5" width="8" height="5" fill="#ffffff" />
            <rect x="5" y="7" width="1" height="1" fill="#ef4444" />
            <rect x="9" y="7" width="1" height="1" fill="#ef4444" />
            <rect x="5" y="10" width="8" height="5" fill="#f472b6" />
            <rect x="7" y="10" width="4" height="5" fill="#ffffff" />
            <rect x="6" y="15" width="2" height="2" fill="#be185d" />
            <rect x="10" y="15" width="2" height="2" fill="#be185d" />
          </>
        )}

        {(spriteId === 'samurai' || spriteId === 'oni_shogun') && (
          <>
            {/* Kabuto Helmet Crest */}
            <rect x="4" y="1" width="2" height="2" fill="#fde047" />
            <rect x="12" y="1" width="2" height="2" fill="#fde047" />
            <rect x="5" y="3" width="8" height="2" fill={spriteId === 'oni_shogun' ? '#9f1239' : '#312e81'} />
            {/* Mask Face */}
            <rect x="5" y="5" width="8" height="4" fill={spriteId === 'oni_shogun' ? '#ef4444' : '#e2e8f0'} />
            <rect x="6" y="6" width="2" height="1" fill="#fde047" />
            <rect x="10" y="6" width="2" height="1" fill="#fde047" />
            {/* Katana */}
            <rect x="1" y="4" width="1" height="10" fill="#f8fafc" />
            <rect x="0" y="11" width="3" height="1" fill="#facc15" />
            {/* Armor */}
            <rect x="4" y="9" width="10" height="5" fill={spriteId === 'oni_shogun' ? '#be123c' : '#4c1d95'} />
            <rect x="6" y="10" width="6" height="3" fill="#facc15" />
            <rect x="5" y="14" width="3" height="3" fill="#0f172a" />
            <rect x="10" y="14" width="3" height="3" fill="#0f172a" />
          </>
        )}

        {/* ================= BIOME 6: STORM FORTRESS ================= */}
        {spriteId === 'bat' && (
          <>
            <rect x="0" y="6" width="3" height="2" fill="#5b21b6" />
            <rect x="1" y="8" width="4" height="3" fill="#6d28d9" />
            <rect x="2" y="11" width="2" height="2" fill="#4c1d95" />
            <rect x="15" y="6" width="3" height="2" fill="#5b21b6" />
            <rect x="13" y="8" width="4" height="3" fill="#6d28d9" />
            <rect x="14" y="11" width="2" height="2" fill="#4c1d95" />
            <rect x="6" y="4" width="2" height="2" fill="#7c3aed" />
            <rect x="10" y="4" width="2" height="2" fill="#7c3aed" />
            <rect x="5" y="6" width="8" height="7" fill="#4c1d95" />
            <rect x="6" y="7" width="6" height="5" fill="#6d28d9" />
            <rect x="6" y="8" width="2" height="2" fill="#fde047" />
            <rect x="10" y="8" width="2" height="2" fill="#fde047" />
            <rect x="7" y="11" width="1" height="2" fill="#ffffff" />
            <rect x="10" y="11" width="1" height="2" fill="#ffffff" />
          </>
        )}

        {spriteId === 'skeleton' && (
          <>
            <rect x="2" y="4" width="1" height="7" fill="#cbd5e1" />
            <rect x="1" y="10" width="3" height="1" fill="#475569" />
            <rect x="6" y="3" width="6" height="5" fill="#f8fafc" />
            <rect x="7" y="5" width="1" height="2" fill="#0f172a" />
            <rect x="10" y="5" width="1" height="2" fill="#0f172a" />
            <rect x="7" y="8" width="4" height="1" fill="#cbd5e1" />
            <rect x="6" y="9" width="6" height="5" fill="#1e293b" />
            <rect x="7" y="10" width="4" height="1" fill="#f8fafc" />
            <rect x="7" y="12" width="4" height="1" fill="#f8fafc" />
            <rect x="7" y="14" width="1" height="3" fill="#e2e8f0" />
            <rect x="10" y="14" width="1" height="3" fill="#e2e8f0" />
          </>
        )}

        {spriteId === 'gargoyle' && (
          <>
            <rect x="0" y="5" width="4" height="5" fill="#475569" />
            <rect x="14" y="5" width="4" height="5" fill="#475569" />
            <rect x="4" y="2" width="2" height="3" fill="#94a3b8" />
            <rect x="12" y="2" width="2" height="3" fill="#94a3b8" />
            <rect x="5" y="4" width="8" height="5" fill="#64748b" />
            <rect x="6" y="6" width="2" height="1" fill="#f43f5e" />
            <rect x="10" y="6" width="2" height="1" fill="#f43f5e" />
            <rect x="4" y="9" width="10" height="5" fill="#334155" />
            <rect x="5" y="14" width="3" height="3" fill="#1e293b" />
            <rect x="10" y="14" width="3" height="3" fill="#1e293b" />
          </>
        )}

        {(spriteId === 'thunder_knight' || spriteId === 'nebula_knight') && (
          <>
            <rect x="1" y="2" width="2" height="10" fill={spriteId === 'thunder_knight' ? '#fde047' : '#c084fc'} />
            <rect x="7" y="1" width="4" height="2" fill={spriteId === 'thunder_knight' ? '#facc15' : '#38bdf8'} />
            <rect x="5" y="3" width="8" height="5" fill={spriteId === 'thunder_knight' ? '#1e293b' : '#2e1065'} />
            <rect x="6" y="5" width="6" height="2" fill="#020617" />
            <rect x="7" y="5" width="4" height="1" fill={spriteId === 'thunder_knight' ? '#fde047' : '#38bdf8'} />
            <rect x="4" y="8" width="10" height="6" fill={spriteId === 'thunder_knight' ? '#334155' : '#4c1d95'} />
            <rect x="7" y="9" width="4" height="4" fill={spriteId === 'thunder_knight' ? '#facc15' : '#e879f9'} />
            <rect x="5" y="14" width="3" height="3" fill="#0f172a" />
            <rect x="10" y="14" width="3" height="3" fill="#0f172a" />
          </>
        )}

        {/* ================= BIOME 7: TOXIC SWAMP ================= */}
        {spriteId === 'toad' && (
          <>
            <rect x="4" y="5" width="3" height="3" fill="#84cc16" />
            <rect x="11" y="5" width="3" height="3" fill="#84cc16" />
            <rect x="5" y="6" width="1" height="1" fill="#0f172a" />
            <rect x="12" y="6" width="1" height="1" fill="#0f172a" />
            <rect x="3" y="8" width="12" height="7" fill="#65a30d" />
            <rect x="5" y="10" width="8" height="5" fill="#bef264" />
            <rect x="6" y="10" width="6" height="1" fill="#365314" />
            <rect x="2" y="14" width="4" height="3" fill="#4d7c0f" />
            <rect x="12" y="14" width="4" height="3" fill="#4d7c0f" />
          </>
        )}

        {spriteId === 'spider' && (
          <>
            <rect x="1" y="8" width="3" height="2" fill="#064e3b" />
            <rect x="0" y="11" width="3" height="2" fill="#064e3b" />
            <rect x="1" y="14" width="3" height="2" fill="#064e3b" />
            <rect x="14" y="8" width="3" height="2" fill="#064e3b" />
            <rect x="15" y="11" width="3" height="2" fill="#064e3b" />
            <rect x="14" y="14" width="3" height="2" fill="#064e3b" />
            <rect x="4" y="6" width="10" height="8" fill="#065f46" />
            <rect x="5" y="7" width="8" height="6" fill="#047857" />
            <rect x="6" y="9" width="1" height="1" fill="#ef4444" />
            <rect x="8" y="8" width="2" height="2" fill="#ef4444" />
            <rect x="11" y="9" width="1" height="1" fill="#ef4444" />
            <rect x="7" y="12" width="1" height="2" fill="#ffffff" />
            <rect x="10" y="12" width="1" height="2" fill="#ffffff" />
          </>
        )}

        {(spriteId === 'venom_beast' || spriteId === 'hydra_queen') && (
          <>
            <rect x="1" y="5" width="3" height="3" fill="#10b981" />
            <rect x="2" y="6" width="1" height="1" fill="#bef264" />
            <rect x="14" y="5" width="3" height="3" fill="#10b981" />
            <rect x="15" y="6" width="1" height="1" fill="#bef264" />
            {spriteId === 'hydra_queen' && <rect x="7" y="1" width="4" height="2" fill="#fde047" />}
            <rect x="5" y="3" width="8" height="6" fill="#059669" />
            <rect x="6" y="5" width="2" height="2" fill="#bef264" />
            <rect x="10" y="5" width="2" height="2" fill="#bef264" />
            <rect x="4" y="9" width="10" height="5" fill="#047857" />
            <rect x="6" y="10" width="6" height="2" fill="#a3e635" />
            <rect x="5" y="14" width="3" height="3" fill="#064e3b" />
            <rect x="10" y="14" width="3" height="3" fill="#064e3b" />
          </>
        )}

        {/* ================= BIOME 8: SUNSET TEMPLE ================= */}
        {spriteId === 'ghost' && (
          <>
            <rect x="6" y="3" width="6" height="2" fill="#ede9fe" />
            <rect x="4" y="5" width="10" height="8" fill="#ddd6fe" />
            <rect x="5" y="5" width="8" height="7" fill="#f5f3ff" />
            <rect x="6" y="7" width="2" height="2" fill="#4c1d95" />
            <rect x="10" y="7" width="2" height="2" fill="#4c1d95" />
            <rect x="8" y="10" width="2" height="2" fill="#7c3aed" />
            <rect x="4" y="13" width="2" height="3" fill="#c4b5fd" />
            <rect x="8" y="13" width="2" height="4" fill="#a78bfa" />
            <rect x="12" y="13" width="2" height="3" fill="#c4b5fd" />
          </>
        )}

        {spriteId === 'wizard' && (
          <>
            <rect x="1" y="4" width="2" height="2" fill="#fde047" />
            <rect x="1" y="6" width="1" height="10" fill="#78350f" />
            <rect x="8" y="1" width="2" height="2" fill="#4338ca" />
            <rect x="6" y="3" width="6" height="2" fill="#3730a3" />
            <rect x="4" y="5" width="10" height="1" fill="#1e1b4b" />
            <rect x="6" y="6" width="6" height="3" fill="#0f172a" />
            <rect x="7" y="7" width="1" height="1" fill="#fde047" />
            <rect x="10" y="7" width="1" height="1" fill="#fde047" />
            <rect x="5" y="9" width="8" height="7" fill="#312e81" />
            <rect x="8" y="9" width="2" height="7" fill="#facc15" />
            <rect x="4" y="15" width="10" height="2" fill="#1e1b4b" />
          </>
        )}

        {spriteId === 'sun_owl' && (
          <>
            <rect x="4" y="3" width="2" height="2" fill="#f59e0b" />
            <rect x="12" y="3" width="2" height="2" fill="#f59e0b" />
            <rect x="4" y="5" width="10" height="10" fill="#d97706" />
            <rect x="6" y="9" width="6" height="6" fill="#fef3c7" />
            <rect x="5" y="6" width="3" height="3" fill="#ffffff" />
            <rect x="10" y="6" width="3" height="3" fill="#ffffff" />
            <rect x="6" y="7" width="1" height="1" fill="#0f172a" />
            <rect x="11" y="7" width="1" height="1" fill="#0f172a" />
            <rect x="8" y="8" width="2" height="2" fill="#f97316" />
            <rect x="2" y="8" width="2" height="5" fill="#b45309" />
            <rect x="14" y="8" width="2" height="5" fill="#b45309" />
            <rect x="6" y="15" width="2" height="2" fill="#f97316" />
            <rect x="10" y="15" width="2" height="2" fill="#f97316" />
          </>
        )}

        {spriteId === 'anubis' && (
          <>
            {/* Tall Jackal Ears */}
            <rect x="5" y="1" width="2" height="4" fill="#1e1b4b" />
            <rect x="11" y="1" width="2" height="4" fill="#1e1b4b" />
            <rect x="6" y="2" width="1" height="2" fill="#facc15" />
            <rect x="11" y="2" width="1" height="2" fill="#facc15" />
            {/* Jackal Head */}
            <rect x="5" y="5" width="8" height="4" fill="#1e1b4b" />
            <rect x="6" y="6" width="2" height="1" fill="#fde047" />
            <rect x="10" y="6" width="2" height="1" fill="#fde047" />
            {/* Gold Collar + Purple Robe */}
            <rect x="4" y="9" width="10" height="2" fill="#facc15" />
            <rect x="5" y="11" width="8" height="4" fill="#701a75" />
            <rect x="8" y="11" width="2" height="4" fill="#facc15" />
            <rect x="6" y="15" width="2" height="2" fill="#1e1b4b" />
            <rect x="10" y="15" width="2" height="2" fill="#1e1b4b" />
          </>
        )}

        {/* ================= BIOME 9: MOLTEN CALDERA ================= */}
        {spriteId === 'magma_imp' && (
          <>
            <rect x="6" y="1" width="2" height="3" fill="#fde047" />
            <rect x="8" y="2" width="3" height="2" fill="#f97316" />
            <rect x="11" y="1" width="2" height="3" fill="#fb923c" />
            <rect x="5" y="4" width="8" height="5" fill="#ea580c" />
            <rect x="6" y="6" width="2" height="1" fill="#fef08a" />
            <rect x="10" y="6" width="2" height="1" fill="#fef08a" />
            <rect x="4" y="9" width="10" height="5" fill="#9a3412" />
            <rect x="6" y="10" width="6" height="3" fill="#f97316" />
            <rect x="8" y="11" width="2" height="1" fill="#fde047" />
            <rect x="5" y="14" width="3" height="3" fill="#431407" />
            <rect x="10" y="14" width="3" height="3" fill="#431407" />
          </>
        )}

        {/* ================= BIOME 10: PIRATE SEA ================= */}
        {spriteId === 'crab' && (
          <>
            {/* Giant Claws */}
            <rect x="1" y="5" width="3" height="4" fill="#ef4444" />
            <rect x="2" y="9" width="2" height="2" fill="#dc2626" />
            <rect x="14" y="5" width="3" height="4" fill="#ef4444" />
            <rect x="14" y="9" width="2" height="2" fill="#dc2626" />
            {/* Eye Stalks */}
            <rect x="6" y="6" width="1" height="2" fill="#dc2626" />
            <rect x="11" y="6" width="1" height="2" fill="#dc2626" />
            <rect x="6" y="5" width="1" height="1" fill="#0f172a" />
            <rect x="11" y="5" width="1" height="1" fill="#0f172a" />
            {/* Shell */}
            <rect x="4" y="8" width="10" height="6" fill="#dc2626" />
            <rect x="5" y="9" width="8" height="4" fill="#f87171" />
            <rect x="4" y="14" width="2" height="3" fill="#991b1b" />
            <rect x="8" y="14" width="2" height="3" fill="#991b1b" />
            <rect x="12" y="14" width="2" height="3" fill="#991b1b" />
          </>
        )}

        {spriteId === 'shark' && (
          <>
            {/* Dorsal Fin */}
            <rect x="8" y="2" width="2" height="3" fill="#0284c7" />
            <rect x="9" y="3" width="2" height="2" fill="#0369a1" />
            {/* Shark Head & Body */}
            <rect x="4" y="5" width="10" height="9" fill="#0284c7" />
            <rect x="5" y="10" width="8" height="4" fill="#e0f2fe" />
            <rect x="5" y="7" width="2" height="1" fill="#0f172a" />
            <rect x="11" y="7" width="2" height="1" fill="#0f172a" />
            <rect x="6" y="10" width="1" height="1" fill="#ffffff" />
            <rect x="8" y="10" width="1" height="1" fill="#ffffff" />
            <rect x="10" y="10" width="1" height="1" fill="#ffffff" />
            <rect x="5" y="14" width="3" height="3" fill="#0369a1" />
            <rect x="10" y="14" width="3" height="3" fill="#0369a1" />
          </>
        )}

        {spriteId === 'pirate' && (
          <>
            <rect x="1" y="5" width="2" height="6" fill="#e2e8f0" />
            <rect x="1" y="11" width="3" height="1" fill="#facc15" />
            <rect x="5" y="1" width="8" height="2" fill="#0f172a" />
            <rect x="3" y="3" width="12" height="2" fill="#1e293b" />
            <rect x="8" y="2" width="2" height="1" fill="#ffffff" />
            <rect x="6" y="5" width="6" height="4" fill="#fed7aa" />
            <rect x="6" y="6" width="2" height="2" fill="#0f172a" />
            <rect x="10" y="6" width="1" height="2" fill="#0f172a" />
            <rect x="5" y="9" width="8" height="5" fill="#dc2626" />
            <rect x="8" y="9" width="2" height="5" fill="#facc15" />
            <rect x="6" y="14" width="2" height="3" fill="#0f172a" />
            <rect x="10" y="14" width="2" height="3" fill="#b45309" />
          </>
        )}

        {spriteId === 'kraken' && (
          <>
            <rect x="5" y="2" width="8" height="2" fill="#0e7490" />
            <rect x="4" y="4" width="10" height="7" fill="#0891b2" />
            <rect x="6" y="6" width="2" height="2" fill="#fde047" />
            <rect x="10" y="6" width="2" height="2" fill="#fde047" />
            {/* Kraken Tentacles */}
            <rect x="1" y="10" width="3" height="2" fill="#06b6d4" />
            <rect x="1" y="12" width="2" height="4" fill="#0e7490" />
            <rect x="14" y="10" width="3" height="2" fill="#06b6d4" />
            <rect x="15" y="12" width="2" height="4" fill="#0e7490" />
            <rect x="5" y="11" width="2" height="6" fill="#06b6d4" />
            <rect x="8" y="11" width="2" height="5" fill="#0e7490" />
            <rect x="11" y="11" width="2" height="6" fill="#06b6d4" />
          </>
        )}

        {/* ================= BIOME 11: CYBER MATRIX ================= */}
        {spriteId === 'drone' && (
          <>
            <rect x="8" y="2" width="2" height="2" fill="#22d3ee" />
            <rect x="2" y="6" width="14" height="6" fill="#1e293b" />
            <rect x="4" y="5" width="10" height="8" fill="#334155" />
            <rect x="6" y="7" width="6" height="4" fill="#0f172a" />
            <rect x="8" y="8" width="2" height="2" fill="#ef4444" />
            <rect x="4" y="13" width="2" height="2" fill="#22d3ee" />
            <rect x="12" y="13" width="2" height="2" fill="#22d3ee" />
          </>
        )}

        {spriteId === 'cyber_mech' && (
          <>
            <rect x="8" y="1" width="2" height="2" fill="#22d3ee" />
            <rect x="5" y="3" width="8" height="5" fill="#1e293b" />
            <rect x="6" y="5" width="6" height="2" fill="#06b6d4" />
            <rect x="7" y="5" width="2" height="1" fill="#ffffff" />
            <rect x="3" y="8" width="12" height="6" fill="#0f172a" />
            <rect x="5" y="9" width="8" height="4" fill="#334155" />
            <rect x="7" y="10" width="4" height="2" fill="#ec4899" />
            <rect x="5" y="14" width="3" height="3" fill="#1e293b" />
            <rect x="10" y="14" width="3" height="3" fill="#1e293b" />
            <rect x="6" y="16" width="1" height="2" fill="#22d3ee" />
            <rect x="11" y="16" width="1" height="2" fill="#22d3ee" />
          </>
        )}

        {spriteId === 'neon_virus' && (
          <>
            <rect x="8" y="2" width="2" height="2" fill="#f472b6" />
            <rect x="2" y="8" width="2" height="2" fill="#22d3ee" />
            <rect x="14" y="8" width="2" height="2" fill="#22d3ee" />
            <rect x="4" y="4" width="10" height="10" fill="#ec4899" />
            <rect x="5" y="5" width="8" height="8" fill="#1e1b4b" />
            <rect x="6" y="7" width="2" height="2" fill="#22d3ee" />
            <rect x="10" y="7" width="2" height="2" fill="#22d3ee" />
            <rect x="7" y="11" width="4" height="1" fill="#f472b6" />
            <rect x="5" y="14" width="2" height="2" fill="#ec4899" />
            <rect x="11" y="14" width="2" height="2" fill="#ec4899" />
          </>
        )}

        {/* ================= BIOME 12: COSMIC THRONE ================= */}
        {spriteId === 'alien' && (
          <>
            <rect x="5" y="2" width="1" height="2" fill="#4ade80" />
            <rect x="12" y="2" width="1" height="2" fill="#4ade80" />
            <rect x="4" y="4" width="10" height="6" fill="#22c55e" />
            <rect x="5" y="6" width="3" height="2" fill="#0f172a" />
            <rect x="10" y="6" width="3" height="2" fill="#0f172a" />
            <rect x="6" y="6" width="1" height="1" fill="#ffffff" />
            <rect x="11" y="6" width="1" height="1" fill="#ffffff" />
            <rect x="6" y="10" width="6" height="4" fill="#16a34a" />
            <rect x="6" y="14" width="2" height="3" fill="#15803d" />
            <rect x="10" y="14" width="2" height="3" fill="#15803d" />
          </>
        )}

        {spriteId === 'cosmic_overlord' && (
          <>
            <rect x="0" y="4" width="3" height="6" fill="#7c3aed" />
            <rect x="1" y="3" width="2" height="2" fill="#38bdf8" />
            <rect x="15" y="4" width="3" height="6" fill="#7c3aed" />
            <rect x="15" y="3" width="2" height="2" fill="#f472b6" />
            <rect x="5" y="1" width="2" height="3" fill="#fde047" />
            <rect x="8" y="0" width="2" height="4" fill="#facc15" />
            <rect x="11" y="1" width="2" height="3" fill="#fde047" />
            <rect x="5" y="4" width="8" height="5" fill="#2e1065" />
            <rect x="6" y="6" width="2" height="1" fill="#38bdf8" />
            <rect x="10" y="6" width="2" height="1" fill="#38bdf8" />
            <rect x="4" y="9" width="10" height="5" fill="#4c1d95" />
            <rect x="6" y="9" width="6" height="5" fill="#7c3aed" />
            <rect x="8" y="10" width="2" height="2" fill="#fde047" />
            <rect x="5" y="14" width="3" height="3" fill="#1e1b4b" />
            <rect x="10" y="14" width="3" height="3" fill="#1e1b4b" />
          </>
        )}
        {/* ================= NEW BIOME MONSTERS (+2 PER STAGE) ================= */}
        {/* B1 #4: Wild Boar (หมูป่าเขี้ยวตัน) */}
        {spriteId === 'boar_meadow' && (
          <>
            <rect x="6" y="4" width="6" height="2" fill="#451a03" />
            <rect x="4" y="5" width="2" height="2" fill="#78350f" />
            <rect x="3" y="6" width="12" height="7" fill="#92400e" />
            <rect x="2" y="8" width="4" height="4" fill="#b45309" />
            <rect x="1" y="9" width="2" height="3" fill="#fca5a5" />
            <rect x="1" y="10" width="1" height="1" fill="#451a03" />
            <rect x="2" y="11" width="1" height="2" fill="#ffffff" />
            <rect x="3" y="12" width="2" height="1" fill="#ffffff" />
            <rect x="4" y="8" width="2" height="1" fill="#fef08a" />
            <rect x="4" y="8" width="1" height="1" fill="#0f172a" />
            <rect x="15" y="9" width="2" height="1" fill="#78350f" />
            <rect x="16" y="8" width="1" height="1" fill="#451a03" />
            <rect x="4" y="13" width="2" height="4" fill="#451a03" />
            <rect x="7" y="13" width="2" height="4" fill="#78350f" />
            <rect x="12" y="13" width="2" height="4" fill="#451a03" />
          </>
        )}

        {/* B1 #5: Royal Bee (ผึ้งหลวงนักรบ) */}
        {spriteId === 'bee_knight' && (
          <>
            <rect x="6" y="2" width="3" height="3" fill="#bae6fd" />
            <rect x="10" y="2" width="3" height="3" fill="#e0f2fe" />
            <rect x="5" y="4" width="2" height="2" fill="#7dd3fc" />
            <rect x="12" y="4" width="2" height="2" fill="#7dd3fc" />
            <rect x="4" y="5" width="2" height="1" fill="#facc15" />
            <rect x="3" y="6" width="11" height="7" fill="#facc15" />
            <rect x="6" y="6" width="2" height="7" fill="#1e293b" />
            <rect x="10" y="6" width="2" height="7" fill="#1e293b" />
            <rect x="4" y="8" width="2" height="2" fill="#0f172a" />
            <rect x="4" y="8" width="1" height="1" fill="#ffffff" />
            <rect x="14" y="9" width="3" height="2" fill="#0f172a" />
            <rect x="16" y="9" width="1" height="1" fill="#94a3b8" />
            <rect x="5" y="13" width="1" height="2" fill="#1e293b" />
            <rect x="9" y="13" width="1" height="2" fill="#1e293b" />
          </>
        )}

        {/* B2 #4: Golden Scarab (ด้วงสคารับทอง) */}
        {spriteId === 'scarab' && (
          <>
            <rect x="7" y="1" width="4" height="3" fill="#fde047" />
            <rect x="8" y="2" width="2" height="1" fill="#ffffff" />
            <rect x="5" y="3" width="2" height="3" fill="#d97706" />
            <rect x="11" y="3" width="2" height="3" fill="#d97706" />
            <rect x="6" y="5" width="6" height="3" fill="#f59e0b" />
            <rect x="7" y="6" width="1" height="1" fill="#ef4444" />
            <rect x="10" y="6" width="1" height="1" fill="#ef4444" />
            <rect x="4" y="8" width="10" height="7" fill="#0d9488" />
            <rect x="5" y="9" width="3" height="5" fill="#14b8a6" />
            <rect x="10" y="9" width="3" height="5" fill="#14b8a6" />
            <rect x="8" y="8" width="2" height="7" fill="#facc15" />
            <rect x="2" y="9" width="2" height="2" fill="#b45309" />
            <rect x="14" y="9" width="2" height="2" fill="#b45309" />
            <rect x="2" y="13" width="2" height="2" fill="#b45309" />
            <rect x="14" y="13" width="2" height="2" fill="#b45309" />
          </>
        )}

        {/* B2 #5: Sand Worm (หนอนทรายยักษ์) */}
        {spriteId === 'sand_worm' && (
          <>
            <rect x="5" y="2" width="8" height="6" fill="#d97706" />
            <rect x="6" y="3" width="6" height="4" fill="#7f1d1d" />
            <rect x="6" y="3" width="1" height="1" fill="#fef3c7" />
            <rect x="9" y="3" width="1" height="1" fill="#fef3c7" />
            <rect x="11" y="3" width="1" height="1" fill="#fef3c7" />
            <rect x="7" y="6" width="1" height="1" fill="#fef3c7" />
            <rect x="10" y="6" width="1" height="1" fill="#fef3c7" />
            <rect x="4" y="8" width="10" height="3" fill="#f59e0b" />
            <rect x="5" y="10" width="8" height="1" fill="#b45309" />
            <rect x="3" y="11" width="12" height="3" fill="#d97706" />
            <rect x="4" y="13" width="10" height="1" fill="#92400e" />
            <rect x="2" y="14" width="14" height="3" fill="#fde68a" />
            <rect x="4" y="15" width="10" height="2" fill="#f59e0b" />
          </>
        )}

        {/* B3 #4: Forest Wisp (วิญญาณหิ่งห้อย) */}
        {spriteId === 'wisp_forest' && (
          <>
            <rect x="8" y="2" width="2" height="2" fill="#99f6e4" />
            <rect x="6" y="4" width="6" height="3" fill="#2dd4bf" />
            <rect x="5" y="6" width="8" height="6" fill="#14b8a6" />
            <rect x="6" y="7" width="6" height="4" fill="#ccfbf1" />
            <rect x="7" y="8" width="1" height="2" fill="#0f172a" />
            <rect x="10" y="8" width="1" height="2" fill="#0f172a" />
            <rect x="7" y="12" width="4" height="2" fill="#2dd4bf" />
            <rect x="8" y="14" width="2" height="2" fill="#5eead4" />
            <rect x="2" y="6" width="2" height="2" fill="#fde047" />
            <rect x="14" y="9" width="2" height="2" fill="#fde047" />
            <rect x="3" y="12" width="1" height="1" fill="#99f6e4" />
            <rect x="14" y="4" width="1" height="1" fill="#99f6e4" />
          </>
        )}

        {/* B3 #5: Emerald Stag Beetle (ด้วงกว่างมรกต) */}
        {spriteId === 'stag_beetle' && (
          <>
            <rect x="4" y="1" width="2" height="5" fill="#065f46" />
            <rect x="6" y="2" width="1" height="2" fill="#34d399" />
            <rect x="12" y="1" width="2" height="5" fill="#065f46" />
            <rect x="11" y="2" width="1" height="2" fill="#34d399" />
            <rect x="5" y="5" width="8" height="4" fill="#047857" />
            <rect x="6" y="6" width="2" height="1" fill="#fde047" />
            <rect x="10" y="6" width="2" height="1" fill="#fde047" />
            <rect x="4" y="9" width="10" height="6" fill="#10b981" />
            <rect x="8" y="9" width="2" height="6" fill="#064e3b" />
            <rect x="5" y="10" width="2" height="3" fill="#6ee7b7" />
            <rect x="2" y="10" width="2" height="2" fill="#065f46" />
            <rect x="14" y="10" width="2" height="2" fill="#065f46" />
            <rect x="5" y="15" width="2" height="2" fill="#064e3b" />
            <rect x="11" y="15" width="2" height="2" fill="#064e3b" />
          </>
        )}

        {/* B4 #4: Crystal Golem (โกเล็มผลึกแก้ว) */}
        {spriteId === 'ice_golem' && (
          <>
            <rect x="8" y="1" width="2" height="2" fill="#e0f2fe" />
            <rect x="6" y="3" width="6" height="4" fill="#38bdf8" />
            <rect x="7" y="4" width="1" height="1" fill="#ffffff" />
            <rect x="10" y="4" width="1" height="1" fill="#ffffff" />
            <rect x="2" y="6" width="3" height="6" fill="#7dd3fc" />
            <rect x="13" y="6" width="3" height="6" fill="#7dd3fc" />
            <rect x="4" y="7" width="10" height="6" fill="#0284c7" />
            <rect x="6" y="8" width="6" height="4" fill="#38bdf8" />
            <rect x="8" y="9" width="2" height="2" fill="#ffffff" />
            <rect x="5" y="13" width="3" height="4" fill="#0369a1" />
            <rect x="10" y="13" width="3" height="4" fill="#0369a1" />
          </>
        )}

        {/* B4 #5: Snowy Owl (นกฮูกหิมะ) */}
        {spriteId === 'snow_owl' && (
          <>
            <rect x="5" y="2" width="2" height="2" fill="#e2e8f0" />
            <rect x="11" y="2" width="2" height="2" fill="#e2e8f0" />
            <rect x="5" y="4" width="8" height="5" fill="#f8fafc" />
            <rect x="6" y="5" width="2" height="2" fill="#facc15" />
            <rect x="10" y="5" width="2" height="2" fill="#facc15" />
            <rect x="7" y="6" width="1" height="1" fill="#0f172a" />
            <rect x="10" y="6" width="1" height="1" fill="#0f172a" />
            <rect x="8" y="7" width="2" height="2" fill="#f59e0b" />
            <rect x="2" y="8" width="3" height="5" fill="#cbd5e1" />
            <rect x="13" y="8" width="3" height="5" fill="#cbd5e1" />
            <rect x="5" y="9" width="8" height="6" fill="#f1f5f9" />
            <rect x="6" y="11" width="2" height="1" fill="#94a3b8" />
            <rect x="10" y="11" width="2" height="1" fill="#94a3b8" />
            <rect x="8" y="13" width="2" height="1" fill="#94a3b8" />
            <rect x="6" y="15" width="2" height="2" fill="#f59e0b" />
            <rect x="10" y="15" width="2" height="2" fill="#f59e0b" />
          </>
        )}

        {/* B5 #4: Chochin Yokai (โคมผีญี่ปุ่น) */}
        {spriteId === 'lantern_yokai' && (
          <>
            <rect x="8" y="1" width="2" height="2" fill="#78350f" />
            <rect x="6" y="3" width="6" height="2" fill="#1e293b" />
            <rect x="4" y="5" width="10" height="8" fill="#ef4444" />
            <rect x="5" y="5" width="8" height="1" fill="#fca5a5" />
            <rect x="4" y="9" width="10" height="1" fill="#b91c1c" />
            <rect x="7" y="6" width="4" height="3" fill="#fef08a" />
            <rect x="8" y="7" width="2" height="2" fill="#0f172a" />
            <rect x="6" y="10" width="6" height="2" fill="#1e1b4b" />
            <rect x="8" y="11" width="2" height="4" fill="#f472b6" />
            <rect x="6" y="13" width="6" height="2" fill="#1e293b" />
            <rect x="8" y="15" width="2" height="2" fill="#facc15" />
          </>
        )}

        {/* B5 #5: Storm Tengu (เท็งงุปีกดำ) */}
        {spriteId === 'tengu' && (
          <>
            <rect x="1" y="6" width="3" height="6" fill="#1e293b" />
            <rect x="14" y="6" width="3" height="6" fill="#1e293b" />
            <rect x="7" y="1" width="4" height="2" fill="#f8fafc" />
            <rect x="5" y="3" width="8" height="2" fill="#0f172a" />
            <rect x="5" y="5" width="8" height="5" fill="#dc2626" />
            <rect x="6" y="6" width="2" height="1" fill="#fef08a" />
            <rect x="10" y="6" width="2" height="1" fill="#fef08a" />
            <rect x="3" y="7" width="4" height="2" fill="#ef4444" />
            <rect x="5" y="10" width="8" height="4" fill="#f8fafc" />
            <rect x="7" y="10" width="4" height="4" fill="#ef4444" />
            <rect x="6" y="14" width="2" height="3" fill="#1e293b" />
            <rect x="10" y="14" width="2" height="3" fill="#1e293b" />
          </>
        )}

        {/* B6 #4: Storm Elemental (ภูตสายฟ้า) */}
        {spriteId === 'storm_elemental' && (
          <>
            <rect x="6" y="2" width="6" height="3" fill="#475569" />
            <rect x="4" y="4" width="10" height="6" fill="#334155" />
            <rect x="3" y="6" width="12" height="4" fill="#1e293b" />
            <rect x="6" y="6" width="2" height="2" fill="#fde047" />
            <rect x="10" y="6" width="2" height="2" fill="#fde047" />
            <rect x="8" y="10" width="2" height="2" fill="#facc15" />
            <rect x="7" y="12" width="2" height="2" fill="#fde047" />
            <rect x="8" y="14" width="2" height="2" fill="#ffffff" />
            <rect x="2" y="11" width="2" height="2" fill="#38bdf8" />
            <rect x="14" y="11" width="2" height="2" fill="#38bdf8" />
          </>
        )}

        {/* B6 #5: Cursed Mimic (หีบสมบัติต้องสาป) */}
        {spriteId === 'mimic_chest' && (
          <>
            <rect x="4" y="3" width="10" height="4" fill="#92400e" />
            <rect x="4" y="3" width="10" height="1" fill="#facc15" />
            <rect x="4" y="3" width="1" height="4" fill="#facc15" />
            <rect x="13" y="3" width="1" height="4" fill="#facc15" />
            <rect x="4" y="7" width="10" height="4" fill="#1e1b4b" />
            <rect x="6" y="8" width="2" height="1" fill="#ef4444" />
            <rect x="10" y="8" width="2" height="1" fill="#ef4444" />
            <rect x="5" y="7" width="1" height="2" fill="#ffffff" />
            <rect x="8" y="7" width="2" height="2" fill="#ffffff" />
            <rect x="12" y="7" width="1" height="2" fill="#ffffff" />
            <rect x="7" y="10" width="4" height="3" fill="#f43f5e" />
            <rect x="3" y="11" width="12" height="5" fill="#78350f" />
            <rect x="3" y="11" width="12" height="1" fill="#facc15" />
            <rect x="8" y="12" width="2" height="2" fill="#fde047" />
            <rect x="5" y="16" width="2" height="1" fill="#451a03" />
            <rect x="11" y="16" width="2" height="1" fill="#451a03" />
          </>
        )}

        {/* B7 #4: Man-Eater Plant (ดอกไม้กินคน) */}
        {spriteId === 'carnivore_plant' && (
          <>
            <rect x="4" y="2" width="10" height="7" fill="#db2777" />
            <rect x="5" y="3" width="2" height="2" fill="#fbcfe8" />
            <rect x="11" y="3" width="2" height="2" fill="#fbcfe8" />
            <rect x="3" y="5" width="6" height="3" fill="#4c0519" />
            <rect x="4" y="5" width="1" height="1" fill="#ffffff" />
            <rect x="6" y="5" width="1" height="1" fill="#ffffff" />
            <rect x="5" y="7" width="1" height="1" fill="#ffffff" />
            <rect x="9" y="5" width="2" height="1" fill="#fde047" />
            <rect x="8" y="9" width="2" height="7" fill="#16a34a" />
            <rect x="5" y="11" width="3" height="2" fill="#22c55e" />
            <rect x="10" y="12" width="3" height="2" fill="#22c55e" />
            <rect x="6" y="15" width="6" height="2" fill="#15803d" />
          </>
        )}

        {/* B7 #5: Acid Gator (จระเข้บึงกรด) */}
        {spriteId === 'swamp_croc' && (
          <>
            <rect x="7" y="4" width="2" height="2" fill="#84cc16" />
            <rect x="10" y="4" width="2" height="2" fill="#84cc16" />
            <rect x="5" y="6" width="10" height="6" fill="#4d7c0f" />
            <rect x="1" y="8" width="6" height="4" fill="#65a30d" />
            <rect x="2" y="11" width="1" height="1" fill="#ffffff" />
            <rect x="4" y="11" width="1" height="1" fill="#ffffff" />
            <rect x="6" y="7" width="2" height="2" fill="#fef08a" />
            <rect x="6" y="7" width="1" height="1" fill="#0f172a" />
            <rect x="15" y="9" width="2" height="3" fill="#3f6212" />
            <rect x="7" y="10" width="7" height="2" fill="#bef264" />
            <rect x="5" y="12" width="2" height="4" fill="#365314" />
            <rect x="11" y="12" width="2" height="4" fill="#365314" />
          </>
        )}

        {/* B8 #4: Cursed Eye (ดวงตาต้องคำสาป) */}
        {spriteId === 'cursed_eye' && (
          <>
            <rect x="6" y="2" width="6" height="1" fill="#facc15" />
            <rect x="4" y="4" width="10" height="8" fill="#581c87" />
            <rect x="5" y="5" width="8" height="6" fill="#f8fafc" />
            <rect x="7" y="6" width="4" height="4" fill="#dc2626" />
            <rect x="8" y="7" width="2" height="2" fill="#0f172a" />
            <rect x="9" y="6" width="1" height="1" fill="#ffffff" />
            <rect x="2" y="6" width="2" height="4" fill="#9333ea" />
            <rect x="14" y="6" width="2" height="4" fill="#9333ea" />
            <rect x="5" y="12" width="2" height="4" fill="#4c1d95" />
            <rect x="8" y="12" width="2" height="5" fill="#7e22ce" />
            <rect x="11" y="12" width="2" height="4" fill="#4c1d95" />
          </>
        )}

        {/* B8 #5: Solar Sphinx (สฟิงซ์สุริยะ) */}
        {spriteId === 'sphinx_cat' && (
          <>
            <rect x="5" y="2" width="2" height="3" fill="#f59e0b" />
            <rect x="11" y="2" width="2" height="3" fill="#f59e0b" />
            <rect x="4" y="4" width="10" height="6" fill="#312e81" />
            <rect x="4" y="6" width="10" height="1" fill="#facc15" />
            <rect x="6" y="5" width="6" height="4" fill="#fbbf24" />
            <rect x="7" y="6" width="1" height="1" fill="#0f172a" />
            <rect x="10" y="6" width="1" height="1" fill="#0f172a" />
            <rect x="8" y="8" width="2" height="1" fill="#b45309" />
            <rect x="2" y="9" width="3" height="4" fill="#a855f7" />
            <rect x="13" y="9" width="3" height="4" fill="#a855f7" />
            <rect x="5" y="10" width="8" height="4" fill="#d97706" />
            <rect x="7" y="10" width="4" height="2" fill="#38bdf8" />
            <rect x="5" y="14" width="2" height="3" fill="#b45309" />
            <rect x="11" y="14" width="2" height="3" fill="#b45309" />
          </>
        )}

        {/* B9 #4: Ember Phoenix (นกฟีนิกซ์เพลิง) */}
        {spriteId === 'fire_phoenix' && (
          <>
            <rect x="8" y="1" width="2" height="2" fill="#fde047" />
            <rect x="6" y="3" width="6" height="4" fill="#ef4444" />
            <rect x="7" y="4" width="1" height="1" fill="#fef08a" />
            <rect x="10" y="4" width="1" height="1" fill="#fef08a" />
            <rect x="8" y="5" width="2" height="2" fill="#f59e0b" />
            <rect x="1" y="4" width="4" height="5" fill="#f97316" />
            <rect x="2" y="3" width="3" height="2" fill="#fde047" />
            <rect x="13" y="4" width="4" height="5" fill="#f97316" />
            <rect x="13" y="3" width="3" height="2" fill="#fde047" />
            <rect x="6" y="7" width="6" height="5" fill="#dc2626" />
            <rect x="7" y="8" width="4" height="3" fill="#facc15" />
            <rect x="5" y="12" width="2" height="4" fill="#f97316" />
            <rect x="8" y="12" width="2" height="5" fill="#fde047" />
            <rect x="11" y="12" width="2" height="4" fill="#f97316" />
          </>
        )}

        {/* B9 #5: Obsidian Knight (อัศวินออบซิเดียน) */}
        {spriteId === 'obsidian_knight' && (
          <>
            <rect x="1" y="3" width="2" height="10" fill="#f97316" />
            <rect x="1" y="4" width="1" height="8" fill="#fde047" />
            <rect x="5" y="1" width="2" height="3" fill="#ea580c" />
            <rect x="11" y="1" width="2" height="3" fill="#ea580c" />
            <rect x="5" y="3" width="8" height="5" fill="#1c1917" />
            <rect x="6" y="5" width="6" height="1" fill="#f97316" />
            <rect x="4" y="8" width="10" height="6" fill="#292524" />
            <rect x="7" y="9" width="4" height="4" fill="#dc2626" />
            <rect x="8" y="10" width="2" height="2" fill="#fde047" />
            <rect x="5" y="14" width="3" height="3" fill="#0c0a09" />
            <rect x="10" y="14" width="3" height="3" fill="#0c0a09" />
          </>
        )}

        {/* B10 #4: Shock Jelly (แมงกะพรุนไฟฟ้า) */}
        {spriteId === 'jellyfish' && (
          <>
            <rect x="5" y="2" width="8" height="2" fill="#f0abfc" />
            <rect x="4" y="4" width="10" height="5" fill="#d946ef" />
            <rect x="5" y="5" width="8" height="3" fill="#e879f9" />
            <rect x="6" y="6" width="2" height="2" fill="#0f172a" />
            <rect x="10" y="6" width="2" height="2" fill="#0f172a" />
            <rect x="6" y="6" width="1" height="1" fill="#ffffff" />
            <rect x="10" y="6" width="1" height="1" fill="#ffffff" />
            <rect x="4" y="9" width="2" height="6" fill="#22d3ee" />
            <rect x="7" y="9" width="1" height="7" fill="#fde047" />
            <rect x="10" y="9" width="1" height="7" fill="#22d3ee" />
            <rect x="12" y="9" width="2" height="6" fill="#fde047" />
          </>
        )}

        {/* B10 #5: Spike Puffer (ปลาปักเป้าหนาม) */}
        {spriteId === 'pufferfish' && (
          <>
            <rect x="8" y="2" width="2" height="2" fill="#d97706" />
            <rect x="3" y="4" width="2" height="2" fill="#d97706" />
            <rect x="13" y="4" width="2" height="2" fill="#d97706" />
            <rect x="2" y="9" width="2" height="2" fill="#d97706" />
            <rect x="14" y="9" width="2" height="2" fill="#d97706" />
            <rect x="8" y="14" width="2" height="2" fill="#d97706" />
            <rect x="4" y="4" width="10" height="10" fill="#f59e0b" />
            <rect x="5" y="10" width="8" height="4" fill="#fef3c7" />
            <rect x="5" y="7" width="2" height="2" fill="#ffffff" />
            <rect x="5" y="7" width="1" height="1" fill="#0f172a" />
            <rect x="10" y="7" width="2" height="2" fill="#ffffff" />
            <rect x="10" y="7" width="1" height="1" fill="#0f172a" />
            <rect x="7" y="10" width="3" height="1" fill="#92400e" />
          </>
        )}

        {/* B11 #4: Holo Cat (แมวโฮโลแกรม) */}
        {spriteId === 'holo_cat' && (
          <>
            <rect x="5" y="2" width="2" height="3" fill="#22d3ee" />
            <rect x="11" y="2" width="2" height="3" fill="#22d3ee" />
            <rect x="5" y="4" width="8" height="6" fill="#0ea5e9" />
            <rect x="4" y="6" width="10" height="2" fill="#ec4899" />
            <rect x="6" y="6" width="2" height="1" fill="#ffffff" />
            <rect x="10" y="6" width="2" height="1" fill="#ffffff" />
            <rect x="6" y="10" width="6" height="4" fill="#0284c7" />
            <rect x="12" y="11" width="3" height="1" fill="#22d3ee" />
            <rect x="14" y="9" width="2" height="2" fill="#f472b6" />
            <rect x="6" y="14" width="2" height="3" fill="#38bdf8" />
            <rect x="10" y="14" width="2" height="3" fill="#38bdf8" />
          </>
        )}

        {/* B11 #5: Laser Turret (ป้อมปืนอัตโนมัติ) */}
        {spriteId === 'turret_bot' && (
          <>
            <rect x="1" y="6" width="4" height="2" fill="#94a3b8" />
            <rect x="1" y="6" width="1" height="2" fill="#f43f5e" />
            <rect x="5" y="4" width="8" height="6" fill="#334155" />
            <rect x="6" y="5" width="6" height="4" fill="#1e293b" />
            <rect x="7" y="6" width="3" height="2" fill="#f43f5e" />
            <rect x="8" y="6" width="1" height="1" fill="#ffffff" />
            <rect x="8" y="10" width="2" height="3" fill="#64748b" />
            <rect x="4" y="13" width="10" height="2" fill="#475569" />
            <rect x="3" y="15" width="3" height="2" fill="#0f172a" />
            <rect x="8" y="15" width="2" height="2" fill="#0f172a" />
            <rect x="12" y="15" width="3" height="2" fill="#0f172a" />
          </>
        )}

        {/* B12 #4: Cosmic UFO (จานบินต่างดาว) */}
        {spriteId === 'ufo_saucer' && (
          <>
            <rect x="6" y="3" width="6" height="4" fill="#67e8f9" />
            <rect x="8" y="4" width="2" height="2" fill="#4ade80" />
            <rect x="2" y="7" width="14" height="3" fill="#94a3b8" />
            <rect x="4" y="6" width="10" height="2" fill="#cbd5e1" />
            <rect x="4" y="8" width="2" height="1" fill="#f43f5e" />
            <rect x="8" y="8" width="2" height="1" fill="#fde047" />
            <rect x="12" y="8" width="2" height="1" fill="#22d3ee" />
            <rect x="6" y="10" width="6" height="2" fill="#38bdf8" opacity="0.7" />
            <rect x="5" y="12" width="8" height="2" fill="#38bdf8" opacity="0.45" />
            <rect x="4" y="14" width="10" height="2" fill="#38bdf8" opacity="0.25" />
          </>
        )}

        {/* B12 #5: Galaxy Slime (สไลม์กาแล็กซี) */}
        {spriteId === 'star_slime' && (
          <>
            <rect x="5" y="5" width="8" height="2" fill="#a855f7" />
            <rect x="3" y="7" width="12" height="4" fill="#7e22ce" />
            <rect x="2" y="11" width="14" height="5" fill="#4c1d95" />
            <rect x="1" y="10" width="16" height="1" fill="#f472b6" />
            <rect x="5" y="7" width="1" height="1" fill="#ffffff" />
            <rect x="12" y="8" width="1" height="1" fill="#fde047" />
            <rect x="9" y="13" width="1" height="1" fill="#38bdf8" />
            <rect x="6" y="10" width="2" height="2" fill="#ffffff" />
            <rect x="10" y="10" width="2" height="2" fill="#ffffff" />
            <rect x="6" y="11" width="1" height="1" fill="#0f172a" />
            <rect x="10" y="11" width="1" height="1" fill="#0f172a" />
          </>
        )}
      </svg>
    </div>
  );
}
