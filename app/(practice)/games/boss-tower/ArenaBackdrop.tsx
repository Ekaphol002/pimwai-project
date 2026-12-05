"use client";

import React from 'react';

interface ArenaBackdropProps {
  tier: number;
}

const BIOME_NAMES = [
  'อาณาจักรคีย์แคป',
  'ทะเลทรายทองคำ',
  'ป่าเห็ดเรืองแสง',
  'หอคอยน้ำแข็ง',
  'ราตรีซากุระ',
  'ป้อมศิลาอัสนี',
  'บึงมรกตพิษ',
  'วิหารอัสดง',
  'ภูเขาไฟลาวา',
  'ทะเลโจรสลัด',
  'มหานครไซเบอร์',
  'จักรวาล RGB'
];

export function getBiomeName(tier: number): string {
  const idx = (Math.max(1, tier) - 1) % BIOME_NAMES.length;
  return BIOME_NAMES[idx];
}

export function getGroundStyleForTier(tier: number): {
  topStripClass: string;
  bottomStripClass: string;
} {
  const b = ((Math.max(1, tier) - 1) % 12) + 1;
  switch (b) {
    case 1: // Daylight Keycap Kingdom
      return {
        topStripClass: 'bg-[#22c55e] border-t-2 border-[#4ade80] [background-image:repeating-linear-gradient(90deg,transparent_0_18px,#16a34a_18px_24px)]',
        bottomStripClass: 'bg-[#475569] border-t-2 border-[#64748b] [background-image:repeating-linear-gradient(90deg,#475569_0_34px,#334155_34px_38px)]'
      };
    case 2: // Golden Switch Dunes
      return {
        topStripClass: 'bg-[#f59e0b] border-t-2 border-[#fcd34d] [background-image:repeating-linear-gradient(90deg,transparent_0_20px,#d97706_20px_26px)]',
        bottomStripClass: 'bg-[#92400e] border-t-2 border-[#b45309] [background-image:repeating-linear-gradient(90deg,#92400e_0_32px,#78350f_32px_36px)]'
      };
    case 3: // Mystic Emerald Forest
      return {
        topStripClass: 'bg-[#10b981] border-t-2 border-[#34d399] [background-image:repeating-linear-gradient(90deg,transparent_0_14px,#059669_14px_20px)]',
        bottomStripClass: 'bg-[#1e3a2f] border-t-2 border-[#065f46] [background-image:repeating-linear-gradient(90deg,#1e3a2f_0_30px,#142820_30px_34px)]'
      };
    case 4: // Frozen Keycap Peaks
      return {
        topStripClass: 'bg-[#e0f2fe] border-t-2 border-[#ffffff] [background-image:repeating-linear-gradient(90deg,transparent_0_22px,#bae6fd_22px_28px)]',
        bottomStripClass: 'bg-[#0369a1] border-t-2 border-[#38bdf8] [background-image:repeating-linear-gradient(90deg,#0369a1_0_34px,#075985_34px_38px)]'
      };
    case 5: // Sakura Moonlit Dojo
      return {
        topStripClass: 'bg-[#f472b6] border-t-2 border-[#fbcfe8] [background-image:repeating-linear-gradient(90deg,transparent_0_16px,#db2777_16px_20px)]',
        bottomStripClass: 'bg-[#312e81] border-t-2 border-[#4338ca] [background-image:repeating-linear-gradient(90deg,#312e81_0_32px,#1e1b4b_32px_36px)]'
      };
    case 6: // Obsidian Storm Fortress
      return {
        topStripClass: 'bg-[#64748b] border-t-2 border-[#94a3b8] [background-image:repeating-linear-gradient(90deg,transparent_0_24px,#475569_24px_30px)]',
        bottomStripClass: 'bg-[#0f172a] border-t-2 border-[#334155] [background-image:repeating-linear-gradient(90deg,#0f172a_0_36px,#020617_36px_40px)]'
      };
    case 7: // Toxic Swamp Ruins
      return {
        topStripClass: 'bg-[#84cc16] border-t-2 border-[#bef264] [background-image:repeating-linear-gradient(90deg,transparent_0_16px,#65a30d_16px_22px)]',
        bottomStripClass: 'bg-[#14532d] border-t-2 border-[#166534] [background-image:repeating-linear-gradient(90deg,#14532d_0_32px,#052e16_32px_36px)]'
      };
    case 8: // Crimson Sunset Temple
      return {
        topStripClass: 'bg-[#fb923c] border-t-2 border-[#fed7aa] [background-image:repeating-linear-gradient(90deg,transparent_0_20px,#ea580c_20px_26px)]',
        bottomStripClass: 'bg-[#581c87] border-t-2 border-[#7e22ce] [background-image:repeating-linear-gradient(90deg,#581c87_0_34px,#3b0764_34px_38px)]'
      };
    case 9: // Molten Lava Caldera
      return {
        topStripClass: 'bg-[#f97316] border-t-2 border-[#fde047] [background-image:repeating-linear-gradient(90deg,transparent_0_18px,#dc2626_18px_26px)]',
        bottomStripClass: 'bg-[#271019] border-t-2 border-[#7f1d1d] [background-image:repeating-linear-gradient(90deg,#271019_0_32px,#450a0a_32px_36px)]'
      };
    case 10: // Pixel Pirate Sea
      return {
        topStripClass: 'bg-[#d97706] border-t-2 border-[#fbbf24] [background-image:repeating-linear-gradient(90deg,transparent_0_24px,#b45309_24px_28px)]',
        bottomStripClass: 'bg-[#78350f] border-t-2 border-[#92400e] [background-image:repeating-linear-gradient(90deg,#78350f_0_36px,#451a03_36px_40px)]'
      };
    case 11: // Cyber Neon Matrix
      return {
        topStripClass: 'bg-[#06b6d4] border-t-2 border-[#67e8f9] [background-image:repeating-linear-gradient(90deg,transparent_0_20px,#ec4899_20px_26px)]',
        bottomStripClass: 'bg-[#0f172a] border-t-2 border-[#1e293b] [background-image:repeating-linear-gradient(90deg,#0f172a_0_30px,#1e1b4b_30px_34px)]'
      };
    case 12: // Cosmic RGB Throne
    default:
      return {
        topStripClass: 'bg-gradient-to-r from-[#f43f5e] via-[#22c55e] to-[#38bdf8] border-t-2 border-[#fef08a]',
        bottomStripClass: 'bg-[#1e1b4b] border-t-2 border-[#4c1d95] [background-image:repeating-linear-gradient(90deg,#1e1b4b_0_34px,#312e81_34px_38px)]'
      };
  }
}

export default function ArenaBackdrop({ tier }: ArenaBackdropProps) {
  const biome = ((Math.max(1, tier) - 1) % 12) + 1;

  return (
    <svg
      key={`biome-${biome}`}
      viewBox="0 0 320 112"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      className="pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500"
      aria-hidden="true"
    >
      {/* BIOME 1: Daylight Keycap Kingdom */}
      {biome === 1 && (
        <>
          <rect x="0" y="0" width="320" height="28" fill="#2563eb" />
          <rect x="0" y="28" width="320" height="26" fill="#3b82f6" />
          <rect x="0" y="54" width="320" height="28" fill="#60a5fa" />
          <rect x="0" y="82" width="320" height="30" fill="#93c5fd" />
          <rect x="248" y="14" width="20" height="20" fill="#fef08a" opacity="0.25" />
          <rect x="251" y="17" width="14" height="14" fill="#fef08a" opacity="0.55" />
          <rect x="254" y="20" width="8" height="8" fill="#fef9c3" />
          <g fill="#ffffff" opacity="0.78">
            <rect x="26" y="20" width="24" height="4" />
            <rect x="30" y="16" width="14" height="4" />
            <rect x="136" y="14" width="30" height="5" />
            <rect x="142" y="10" width="18" height="4" />
            <rect x="210" y="26" width="22" height="4" />
            <rect x="214" y="22" width="12" height="4" />
          </g>
          {/* Distant Pixel Birds soaring in the daylight sky */}
          <g fill="#ffffff" opacity="0.85">
            <rect x="82" y="34" width="3" height="2" />
            <rect x="85" y="36" width="2" height="2" />
            <rect x="87" y="34" width="3" height="2" />
            <rect x="174" y="30" width="3" height="2" />
            <rect x="177" y="32" width="2" height="2" />
            <rect x="179" y="30" width="3" height="2" />
            <rect x="190" y="36" width="2" height="1" />
            <rect x="192" y="37" width="2" height="1" />
            <rect x="194" y="36" width="2" height="1" />
          </g>
          {/* Stepped Pixel Mountains */}
          <g fill="#2563eb" opacity="0.45">
            <rect x="0" y="76" width="48" height="36" />
            <rect x="8" y="68" width="32" height="8" />
            <rect x="64" y="74" width="60" height="38" />
            <rect x="74" y="64" width="40" height="10" />
            <rect x="84" y="56" width="20" height="8" />
            <rect x="148" y="78" width="56" height="34" />
            <rect x="158" y="70" width="36" height="8" />
            <rect x="220" y="72" width="64" height="40" />
            <rect x="232" y="62" width="40" height="10" />
          </g>
          {/* Keycap Castle Tower */}
          <g>
            <rect x="274" y="44" width="28" height="68" fill="#1e3a8a" opacity="0.6" />
            <rect x="276" y="46" width="24" height="66" fill="#1d4ed8" opacity="0.55" />
            <rect x="272" y="38" width="6" height="6" fill="#1e3a8a" opacity="0.7" />
            <rect x="282" y="38" width="6" height="6" fill="#1e3a8a" opacity="0.7" />
            <rect x="292" y="38" width="6" height="6" fill="#1e3a8a" opacity="0.7" />
            <rect x="288" y="26" width="1" height="12" fill="#e2e8f0" />
            <rect x="289" y="26" width="8" height="4" fill="#ef4444" />
            <rect x="284" y="54" width="8" height="10" fill="#fef08a" opacity="0.75" />
          </g>
        </>
      )}

      {/* BIOME 2: Golden Switch Dunes (Desert Pyramids & Amber Sunset) */}
      {biome === 2 && (
        <>
          <rect x="0" y="0" width="320" height="28" fill="#d97706" />
          <rect x="0" y="28" width="320" height="28" fill="#f59e0b" />
          <rect x="0" y="56" width="320" height="28" fill="#fbbf24" />
          <rect x="0" y="84" width="320" height="28" fill="#fde68a" />
          {/* Huge Desert Sun */}
          <rect x="142" y="16" width="36" height="36" fill="#fef08a" opacity="0.35" />
          <rect x="148" y="22" width="24" height="24" fill="#fef9c3" />
          {/* Pixel Keycap Pyramids */}
          <g fill="#b45309" opacity="0.55">
            <rect x="34" y="82" width="56" height="30" />
            <rect x="44" y="72" width="36" height="10" />
            <rect x="52" y="64" width="20" height="8" />
            <rect x="58" y="58" width="8" height="6" />

            <rect x="202" y="76" width="76" height="36" />
            <rect x="214" y="64" width="52" height="12" />
            <rect x="226" y="54" width="28" height="10" />
            <rect x="234" y="46" width="12" height="8" />
          </g>
          {/* Floating Gold Shift Rune */}
          <rect x="116" y="34" width="16" height="9" fill="#78350f" opacity="0.8" />
          <rect x="117" y="35" width="14" height="6" fill="#fef08a" opacity="0.9" />
          {/* Pixel Cacti */}
          <g fill="#15803d" opacity="0.75">
            <rect x="20" y="86" width="4" height="18" />
            <rect x="16" y="90" width="4" height="4" />
            <rect x="24" y="92" width="4" height="4" />
            <rect x="292" y="84" width="4" height="20" />
            <rect x="288" y="88" width="4" height="4" />
            <rect x="296" y="90" width="4" height="4" />
          </g>
        </>
      )}

      {/* BIOME 3: Mystic Emerald Forest (Glowing Mushrooms & Ancient Trees) */}
      {biome === 3 && (
        <>
          <rect x="0" y="0" width="320" height="28" fill="#0f766e" />
          <rect x="0" y="28" width="320" height="28" fill="#0d9488" />
          <rect x="0" y="56" width="320" height="28" fill="#14b8a6" />
          <rect x="0" y="84" width="320" height="28" fill="#2dd4bf" />
          {/* Fireflies */}
          <g fill="#fef08a">
            <rect x="48" y="24" width="2" height="2" />
            <rect x="112" y="38" width="2" height="2" />
            <rect x="184" y="22" width="3" height="3" />
            <rect x="240" y="36" width="2" height="2" />
            <rect x="284" y="28" width="2" height="2" />
          </g>
          {/* Giant Pixel Forest Canopy Silhouettes */}
          <g fill="#115e59" opacity="0.6">
            <rect x="12" y="64" width="10" height="48" />
            <rect x="0" y="42" width="38" height="26" />
            <rect x="8" y="34" width="22" height="10" />

            <rect x="148" y="68" width="12" height="44" />
            <rect x="132" y="48" width="44" height="22" />
            <rect x="142" y="40" width="24" height="10" />

            <rect x="278" y="60" width="12" height="52" />
            <rect x="260" y="38" width="48" height="24" />
            <rect x="270" y="30" width="28" height="10" />
          </g>
          {/* Glowing Pixel Mushrooms */}
          <g>
            <rect x="64" y="96" width="4" height="10" fill="#fef3c7" />
            <rect x="60" y="90" width="12" height="6" fill="#6366f1" />
            <rect x="63" y="92" width="2" height="2" fill="#a5f3fc" />
            <rect x="226" y="94" width="4" height="12" fill="#fef3c7" />
            <rect x="221" y="88" width="14" height="6" fill="#ec4899" />
            <rect x="225" y="90" width="2" height="2" fill="#fef08a" />
          </g>
        </>
      )}

      {/* BIOME 4: Frozen Keycap Peaks (Aurora & Ice Castle) */}
      {biome === 4 && (
        <>
          <rect x="0" y="0" width="320" height="28" fill="#0369a1" />
          <rect x="0" y="28" width="320" height="28" fill="#0284c7" />
          <rect x="0" y="56" width="320" height="28" fill="#38bdf8" />
          <rect x="0" y="84" width="320" height="28" fill="#bae6fd" />
          {/* Pixel Aurora Ribbon */}
          <g opacity="0.45">
            <rect x="20" y="16" width="60" height="6" fill="#67e8f9" />
            <rect x="68" y="20" width="84" height="6" fill="#a5f3fc" />
            <rect x="140" y="14" width="90" height="6" fill="#6ee7b7" />
            <rect x="218" y="18" width="70" height="6" fill="#67e8f9" />
          </g>
          {/* Snow-Capped Crystal Mountains */}
          <g fill="#0c4a6e" opacity="0.45">
            <rect x="10" y="72" width="64" height="40" />
            <rect x="22" y="60" width="40" height="12" />
            <rect x="34" y="50" width="16" height="10" />
            <rect x="120" y="68" width="76" height="44" />
            <rect x="136" y="56" width="44" height="12" />
            <rect x="150" y="46" width="16" height="10" />
            <rect x="234" y="70" width="74" height="42" />
            <rect x="248" y="58" width="46" height="12" />
            <rect x="262" y="48" width="18" height="10" />
          </g>
          {/* White Snow Caps */}
          <g fill="#f0f9ff" opacity="0.85">
            <rect x="34" y="50" width="16" height="6" />
            <rect x="150" y="46" width="16" height="6" />
            <rect x="262" y="48" width="18" height="6" />
          </g>
          {/* Pixel Snowflakes */}
          <g fill="#ffffff" opacity="0.85">
            <rect x="44" y="30" width="2" height="2" />
            <rect x="96" y="42" width="2" height="2" />
            <rect x="164" y="28" width="2" height="2" />
            <rect x="212" y="44" width="2" height="2" />
            <rect x="288" y="32" width="2" height="2" />
          </g>
        </>
      )}

      {/* BIOME 5: Sakura Moonlit Dojo (Giant Moon, Pagoda & Falling Petals) */}
      {biome === 5 && (
        <>
          <rect x="0" y="0" width="320" height="28" fill="#312e81" />
          <rect x="0" y="28" width="320" height="28" fill="#4f46e5" />
          <rect x="0" y="56" width="320" height="28" fill="#7c3aed" />
          <rect x="0" y="84" width="320" height="28" fill="#c084fc" />
          {/* Giant Full Moon */}
          <rect x="138" y="14" width="36" height="36" fill="#fef9c3" opacity="0.25" />
          <rect x="144" y="20" width="24" height="24" fill="#fef9c3" opacity="0.92" />
          {/* Pixel Japanese Pagoda on Right */}
          <g fill="#1e1b4b" opacity="0.75">
            <rect x="260" y="58" width="34" height="54" />
            <rect x="252" y="54" width="50" height="6" />
            <rect x="264" y="44" width="26" height="10" />
            <rect x="256" y="40" width="42" height="6" />
            <rect x="274" y="30" width="6" height="10" />
            <rect x="272" y="68" width="10" height="10" fill="#fde047" opacity="0.75" />
          </g>
          {/* Sakura Cherry Blossom Trees */}
          <g>
            <rect x="34" y="72" width="6" height="40" fill="#451a03" opacity="0.7" />
            <rect x="16" y="52" width="42" height="22" fill="#f472b6" opacity="0.85" />
            <rect x="24" y="44" width="26" height="10" fill="#fbcfe8" opacity="0.85" />
          </g>
          {/* Drifting Pink Petals */}
          <g fill="#fbcfe8">
            <rect x="76" y="34" width="3" height="2" />
            <rect x="116" y="54" width="3" height="2" />
            <rect x="196" y="40" width="3" height="2" />
            <rect x="232" y="64" width="3" height="2" />
          </g>
        </>
      )}

      {/* BIOME 6: Obsidian Storm Fortress (Lightning & Gothic Spires) */}
      {biome === 6 && (
        <>
          <rect x="0" y="0" width="320" height="28" fill="#1e293b" />
          <rect x="0" y="28" width="320" height="28" fill="#334155" />
          <rect x="0" y="56" width="320" height="28" fill="#475569" />
          <rect x="0" y="84" width="320" height="28" fill="#64748b" />
          {/* Jagged Pixel Lightning Bolt */}
          <g fill="#fde047" opacity="0.85">
            <rect x="118" y="4" width="4" height="14" />
            <rect x="112" y="18" width="12" height="4" />
            <rect x="112" y="22" width="4" height="14" />
            <rect x="108" y="36" width="8" height="4" />
            <rect x="108" y="40" width="3" height="12" />
          </g>
          {/* Dark Storm Clouds */}
          <g fill="#0f172a" opacity="0.65">
            <rect x="14" y="12" width="54" height="10" />
            <rect x="94" y="6" width="64" height="12" />
            <rect x="210" y="10" width="70" height="12" />
          </g>
          {/* Gothic Fortress Silhouette */}
          <g fill="#0f172a" opacity="0.65">
            <rect x="24" y="60" width="22" height="52" />
            <rect x="30" y="44" width="10" height="16" />
            <rect x="240" y="48" width="54" height="64" />
            <rect x="246" y="34" width="12" height="14" />
            <rect x="276" y="34" width="12" height="14" />
            <rect x="262" y="66" width="10" height="14" fill="#f43f5e" opacity="0.75" />
          </g>
        </>
      )}

      {/* BIOME 7: Toxic Swamp Ruins (Emerald Mist & Acid Ruins) */}
      {biome === 7 && (
        <>
          <rect x="0" y="0" width="320" height="28" fill="#064e3b" />
          <rect x="0" y="28" width="320" height="28" fill="#065f46" />
          <rect x="0" y="56" width="320" height="28" fill="#047857" />
          <rect x="0" y="84" width="320" height="28" fill="#10b981" />
          {/* Floating Toxic Spores */}
          <g fill="#bef264" opacity="0.85">
            <rect x="52" y="28" width="3" height="3" />
            <rect x="128" y="22" width="2" height="2" />
            <rect x="194" y="34" width="3" height="3" />
            <rect x="264" y="24" width="2" height="2" />
          </g>
          {/* Ancient Pixel Stone Arches */}
          <g fill="#022c22" opacity="0.55">
            <rect x="36" y="62" width="10" height="50" />
            <rect x="74" y="62" width="10" height="50" />
            <rect x="32" y="56" width="56" height="8" />

            <rect x="220" y="54" width="12" height="58" />
            <rect x="266" y="54" width="12" height="58" />
            <rect x="216" y="48" width="66" height="8" />
          </g>
          {/* Bubbling Acid Pools */}
          <g fill="#a3e635" opacity="0.75">
            <rect x="116" y="96" width="36" height="6" />
            <rect x="126" y="90" width="4" height="4" />
            <rect x="138" y="92" width="3" height="3" />
          </g>
        </>
      )}

      {/* BIOME 8: Crimson Sunset Temple (Twin Obelisks & Dusk Horizon) */}
      {biome === 8 && (
        <>
          <rect x="0" y="0" width="320" height="28" fill="#581c87" />
          <rect x="0" y="28" width="320" height="28" fill="#9d174d" />
          <rect x="0" y="56" width="320" height="28" fill="#ea580c" />
          <rect x="0" y="84" width="320" height="28" fill="#fbbf24" />
          {/* Setting Sun on Horizon */}
          <rect x="136" y="52" width="48" height="36" fill="#fef08a" opacity="0.8" />
          <rect x="144" y="44" width="32" height="8" fill="#fef08a" opacity="0.8" />
          {/* Twin Pixel Obelisks */}
          <g fill="#3b0764" opacity="0.7">
            <rect x="54" y="44" width="16" height="68" />
            <rect x="58" y="36" width="8" height="8" />
            <rect x="60" y="56" width="4" height="12" fill="#fde047" opacity="0.85" />

            <rect x="250" y="44" width="16" height="68" />
            <rect x="254" y="36" width="8" height="8" />
            <rect x="256" y="56" width="4" height="12" fill="#fde047" opacity="0.85" />
          </g>
        </>
      )}

      {/* BIOME 9: Molten Lava Caldera (Erupting Volcanoes & Embers) */}
      {biome === 9 && (
        <>
          <rect x="0" y="0" width="320" height="28" fill="#450a0a" />
          <rect x="0" y="28" width="320" height="28" fill="#7f1d1d" />
          <rect x="0" y="56" width="320" height="28" fill="#b91c1c" />
          <rect x="0" y="84" width="320" height="28" fill="#ea580c" />
          {/* Rising Pixel Embers */}
          <g fill="#fde047">
            <rect x="44" y="20" width="2" height="2" />
            <rect x="108" y="34" width="2" height="2" />
            <rect x="172" y="18" width="3" height="3" />
            <rect x="234" y="26" width="2" height="2" />
            <rect x="286" y="40" width="2" height="2" />
          </g>
          {/* Pixel Volcanoes */}
          <g fill="#271019" opacity="0.8">
            <rect x="18" y="72" width="76" height="40" />
            <rect x="32" y="58" width="48" height="14" />
            <rect x="44" y="48" width="24" height="10" />
            <rect x="206" y="64" width="96" height="48" />
            <rect x="224" y="50" width="60" height="14" />
            <rect x="240" y="38" width="28" height="12" />
          </g>
          {/* Lava Streams */}
          <g fill="#f97316">
            <rect x="52" y="48" width="8" height="6" fill="#fde047" />
            <rect x="54" y="54" width="4" height="28" />
            <rect x="248" y="38" width="12" height="6" fill="#fde047" />
            <rect x="252" y="44" width="6" height="36" />
          </g>
        </>
      )}

      {/* BIOME 10: Pixel Pirate Sea (Ocean Waves, Pirate Ship & Lighthouse) */}
      {biome === 10 && (
        <>
          <rect x="0" y="0" width="320" height="28" fill="#0284c7" />
          <rect x="0" y="28" width="320" height="28" fill="#0ea5e9" />
          <rect x="0" y="56" width="320" height="22" fill="#38bdf8" />
          {/* Ocean Water */}
          <rect x="0" y="78" width="320" height="34" fill="#0369a1" />
          <g fill="#7dd3fc" opacity="0.65">
            <rect x="14" y="84" width="24" height="3" />
            <rect x="86" y="92" width="30" height="3" />
            <rect x="174" y="86" width="26" height="3" />
            <rect x="256" y="94" width="32" height="3" />
          </g>
          {/* Distant Pixel Pirate Ship */}
          <g>
            <rect x="128" y="66" width="36" height="12" fill="#451a03" />
            <rect x="144" y="36" width="3" height="30" fill="#78350f" />
            <rect x="132" y="42" width="24" height="18" fill="#f8fafc" opacity="0.9" />
            <rect x="141" y="48" width="6" height="6" fill="#0f172a" />
            <rect x="147" y="36" width="10" height="5" fill="#0f172a" />
          </g>
          {/* Keycap Lighthouse on Right */}
          <g>
            <rect x="276" y="40" width="16" height="44" fill="#f8fafc" opacity="0.85" />
            <rect x="276" y="48" width="16" height="8" fill="#ef4444" opacity="0.85" />
            <rect x="276" y="64" width="16" height="8" fill="#ef4444" opacity="0.85" />
            <rect x="278" y="32" width="12" height="8" fill="#fde047" />
          </g>
        </>
      )}

      {/* BIOME 11: Cyber Neon Matrix (Synthwave City & Neon Windows) */}
      {biome === 11 && (
        <>
          <rect x="0" y="0" width="320" height="28" fill="#0f172a" />
          <rect x="0" y="28" width="320" height="28" fill="#1e1b4b" />
          <rect x="0" y="56" width="320" height="28" fill="#312e81" />
          <rect x="0" y="84" width="320" height="28" fill="#4c1d95" />
          {/* Retro Synthwave Sun */}
          <rect x="138" y="22" width="44" height="28" fill="#ec4899" opacity="0.7" />
          <rect x="138" y="30" width="44" height="3" fill="#1e1b4b" />
          <rect x="138" y="38" width="44" height="3" fill="#1e1b4b" />
          {/* Pixel Cyber Skyscrapers */}
          <g fill="#020617" opacity="0.85">
            <rect x="12" y="44" width="30" height="68" />
            <rect x="50" y="58" width="24" height="54" />
            <rect x="228" y="50" width="28" height="62" />
            <rect x="264" y="36" width="38" height="76" />
          </g>
          {/* Glowing Cyan & Pink Windows */}
          <g fill="#22d3ee">
            <rect x="18" y="52" width="4" height="4" />
            <rect x="30" y="52" width="4" height="4" />
            <rect x="18" y="64" width="4" height="4" />
            <rect x="272" y="44" width="5" height="5" />
            <rect x="286" y="44" width="5" height="5" />
            <rect x="272" y="58" width="5" height="5" />
          </g>
          <g fill="#f472b6">
            <rect x="30" y="64" width="4" height="4" />
            <rect x="58" y="66" width="4" height="4" />
            <rect x="236" y="58" width="4" height="4" />
            <rect x="286" y="58" width="5" height="5" />
          </g>
        </>
      )}

      {/* BIOME 12: Cosmic RGB Throne (Galaxy Nebula, Ringed Planet & RGB Aurora) */}
      {biome === 12 && (
        <>
          <rect x="0" y="0" width="320" height="28" fill="#0f0728" />
          <rect x="0" y="28" width="320" height="28" fill="#1e1b4b" />
          <rect x="0" y="56" width="320" height="28" fill="#3b0764" />
          <rect x="0" y="84" width="320" height="28" fill="#581c87" />
          {/* Starfield */}
          <g fill="#ffffff">
            <rect x="24" y="14" width="2" height="2" />
            <rect x="78" y="26" width="2" height="2" fill="#fde047" />
            <rect x="132" y="12" width="2" height="2" />
            <rect x="198" y="20" width="2" height="2" fill="#38bdf8" />
            <rect x="288" y="16" width="2" height="2" fill="#f472b6" />
            <rect x="46" y="52" width="2" height="2" />
            <rect x="156" y="46" width="2" height="2" fill="#fde047" />
          </g>
          {/* Pixel Ringed Planet */}
          <rect x="234" y="22" width="24" height="24" fill="#7c3aed" />
          <rect x="238" y="26" width="16" height="16" fill="#a78bfa" />
          <rect x="220" y="34" width="52" height="4" fill="#fde047" opacity="0.85" />
          {/* RGB Rainbow Cosmic Horizon Wave */}
          <g opacity="0.55">
            <rect x="0" y="76" width="64" height="8" fill="#f43f5e" />
            <rect x="64" y="72" width="64" height="8" fill="#f59e0b" />
            <rect x="128" y="76" width="64" height="8" fill="#22c55e" />
            <rect x="192" y="72" width="64" height="8" fill="#38bdf8" />
            <rect x="256" y="76" width="64" height="8" fill="#e879f9" />
          </g>
        </>
      )}
    </svg>
  );
}
