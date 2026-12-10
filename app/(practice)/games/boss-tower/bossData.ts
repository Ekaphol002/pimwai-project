import { MONKEYTYPE_THAI_WORDS } from '@/lib/thaiWords';
import { MONKEYTYPE_ENGLISH_WORDS } from '@/lib/englishWords';

export type HeroClassId = 'knight' | 'swordsman' | 'archer' | 'mage' | 'assassin' | 'berserker' | 'necromancer';

export type WordLengthMode = 'short' | 'fast' | 'normal' | 'long';

export interface HeroClassConfig {
  id: HeroClassId;
  name: string;
  englishName: string;
  roleTag: string;
  accentColor: string;
  badgeBg: string;
  summary: string;
  trait: string;
  passiveName: string;
  passiveDesc: string;
  wordLengthLabel: string;
  wordLengthMode: WordLengthMode;
  hpBonus: number;
  shieldBonus: number;
  dmgMul: number;
  critChanceBonus: number;
  critDmgBonus: number;
  goldenChance: number;
  stunPushback: number;
  isRanged: boolean;
  unlockCost?: number;
  buffBadge?: string;
  buffType?: 'buff' | 'new';
  buffSummary?: string;
  stats: {
    atk: number; // 1..5
    hp: number; // 1..5
    speed: number; // 1..5 (shorter words = higher speed)
    crit: number; // 1..5
    stun: number; // 1..5
  };
}

export const HERO_CLASSES: HeroClassConfig[] = [
  {
    id: 'knight',
    name: 'อัศวิน',
    englishName: 'Knight',
    roleTag: 'สมดุล • ถึกทน',
    accentColor: '#2563eb',
    badgeBg: 'bg-blue-600',
    summary: 'เลือดเยอะ มีโล่ติดตัว สะท้อนดาเมจบอสและซ่อมเกราะอัตโนมัติได้',
    trait: 'HP +2 • โล่เริ่มต้น +1 • คำความยาวกลาง',
    passiveName: 'ดาบแสงศักดิ์สิทธิ์ & โล่สะท้อน',
    passiveDesc: 'ทุกคำที่ 5 ฟาดดาบแสงลงทัณฑ์แรง x2.1 (+6% เลือดบอส) ผลักเกจ 30% และฟื้นโล่ +1 + กันบอสตีสะท้อนดาเมจ 20% เลือดบอส!',
    wordLengthLabel: 'คำกลาง',
    wordLengthMode: 'normal',
    hpBonus: 2,
    shieldBonus: 1,
    dmgMul: 1.0,
    critChanceBonus: 0,
    critDmgBonus: 0,
    goldenChance: 0.16,
    stunPushback: 32,
    isRanged: false,
    buffBadge: 'บัพใหม่',
    buffType: 'buff',
    buffSummary: 'เพิ่มท่า HOLY SMITE! ทุกคำที่ 5 (+6–11% เลือดบอส & ฟื้นโล่ +1)',
    stats: { atk: 3, hp: 5, speed: 3, crit: 2, stun: 2 }
  },
  {
    id: 'swordsman',
    name: 'ซามูไร',
    englishName: 'Samurai',
    roleTag: 'ดาเมจหนัก',
    accentColor: '#e11d48',
    badgeBg: 'bg-rose-600',
    summary: 'ซามูไรดาบคาตานะฟันหนักสุดในทุกสาย มีท่าอิไอฟันเบิ้ลและประหารบอสเลือดน้อย',
    trait: 'ดาเมจ x1.48 • คริ +5% • คำยาว',
    passiveName: 'อิไอฟันเบิ้ล • เลือดไหล & ประหาร',
    passiveDesc: 'ทุกคำที่ 4 ปล่อยคลื่นดาบคู่แรง x2.4 (+8% เลือดบอส) ทะลุข้ามชั้น + ฟันติดเลือดไหลต่อเนื่อง + ประหารทันทีเมื่อเลือดต่ำกว่า 20%!',
    wordLengthLabel: 'คำยาว',
    wordLengthMode: 'long',
    hpBonus: 0,
    shieldBonus: 0,
    dmgMul: 1.48,
    critChanceBonus: 0.05,
    critDmgBonus: 0.1,
    goldenChance: 0.16,
    stunPushback: 32,
    isRanged: false,
    buffBadge: 'บัพใหม่',
    buffType: 'buff',
    buffSummary: 'คลื่นดาบคู่ทะลุข้ามชั้น + เลือดไหลทุกวิ + ท่าประหาร',
    stats: { atk: 5, hp: 3, speed: 2, crit: 3, stun: 2 }
  },
  {
    id: 'archer',
    name: 'นักธนู',
    englishName: 'Archer',
    roleTag: 'ยิงรัว • คำสั้น',
    accentColor: '#059669',
    badgeBg: 'bg-emerald-600',
    summary: 'คำสั้นพิมพ์รัวไวมาก ยิงลูกธนูแฝดซ้ำ 2 ดอก ปั่นคอมโบเจาะเกราะได้ไวสุด',
    trait: 'คำสั้นพิเศษ • ดาเมจ x0.74 • คริ +8%',
    passiveName: 'ศรแฝด & เจาะเกราะ',
    passiveDesc: 'โอกาส 30% (100% ทุกคำที่ 5) ยิงซ้ำฟรี +85% และคอมโบ +2 • คอมโบ 15x+ เจาะเกราะ +4% HP',
    wordLengthLabel: 'คำสั้น',
    wordLengthMode: 'short',
    hpBonus: -1,
    shieldBonus: 0,
    dmgMul: 0.74,
    critChanceBonus: 0.08,
    critDmgBonus: 0,
    goldenChance: 0.16,
    stunPushback: 32,
    isRanged: true,
    buffBadge: 'บัพ',
    buffType: 'buff',
    buffSummary: 'เพิ่มเจาะเกราะคอมโบ 15x+ เป็น 4–7% เลือดมอน',
    stats: { atk: 2, hp: 2, speed: 5, crit: 3, stun: 2 }
  },
  {
    id: 'mage',
    name: 'นักเวท',
    englishName: 'Mage',
    roleTag: 'คุมเกม • สตั้นรัว',
    accentColor: '#7c3aed',
    badgeBg: 'bg-violet-600',
    summary: 'ออกคำทองสตั้นบ่อย 2 เท่า เผาไหม้บอสต่อเนื่องและเรียกอุกกาบาตถล่มได้',
    trait: 'โอกาสคำสตั้น 34% • ผลักเกจ 52% • คำยาว',
    passiveName: 'คำสาปเผาไหม้ & อุกกาบาต',
    passiveDesc: 'ร่ายโดนจะเผาบอสต่อเนื่อง 4 วิ + คำทองเรียกอุกกาบาตแรง x2.6 และสตั้นนานขึ้น!',
    wordLengthLabel: 'คำยาว',
    wordLengthMode: 'long',
    hpBonus: -1,
    shieldBonus: 0,
    dmgMul: 1.08,
    critChanceBonus: 0,
    critDmgBonus: 0,
    goldenChance: 0.34,
    stunPushback: 52,
    isRanged: true,
    stats: { atk: 3, hp: 2, speed: 2, crit: 2, stun: 5 }
  },
  {
    id: 'assassin',
    name: 'นักฆ่า',
    englishName: 'Assassin',
    roleTag: 'คริติคอล • ไวจัด',
    accentColor: '#0891b2',
    badgeBg: 'bg-cyan-600',
    summary: 'สายคริติคอลสุดเดือด พิมพ์คล่องคำสั้น-กลาง ระเบิดดาเมจคริแรง แต่ตัวบาง',
    trait: 'คริ +22% • ดาเมจคริ +0.45x • HP -1',
    passiveName: 'มีดคุไน 3 เล่ม & ปล้นทอง',
    passiveDesc: 'ทุกคำที่ 4 ปามีดสั้นคุไน 3 เล่มการันตีคริแรง x1.9 (+7% เลือดบอส) พร้อมปล้นทองทันที + โบนัสแรงคริและทองปล้นสูงสุดในเกม!',
    wordLengthLabel: 'สั้น-กลาง',
    wordLengthMode: 'fast',
    hpBonus: -1,
    shieldBonus: 0,
    dmgMul: 0.9,
    critChanceBonus: 0.22,
    critDmgBonus: 0.45,
    goldenChance: 0.16,
    stunPushback: 32,
    isRanged: false,
    buffBadge: 'บัพใหม่',
    buffType: 'buff',
    buffSummary: 'ปามีดคุไน 3 เล่มทุกคำที่ 4 การันตีคริ (+7–12% เลือดบอส) & ปล้นทอง',
    stats: { atk: 3, hp: 2, speed: 4, crit: 5, stun: 2 }
  },
  {
    id: 'berserker',
    name: 'เบอร์เซิร์กเกอร์',
    englishName: 'Berserker',
    roleTag: 'คลั่งเลือด • ดูดเลือด',
    accentColor: '#ea580c',
    badgeBg: 'bg-orange-600',
    summary: 'นักรบขวานคลั่ง ยิ่งหัวใจเหลือน้อยยิ่งฟันแรง ท่าขวานกระแทกฟื้นหัวใจได้!',
    trait: 'ดาเมจ x1.32 • HP +1 • คริ +6%',
    passiveName: 'คลั่งโลหิต & ขวานดูดเลือด',
    passiveDesc: 'หัวใจหายยิ่งตีแรง (+18%/ดวง) • ทุกคำที่ 4 ฟาดขวานคลั่งแรง x2.1 (+7% เลือดบอส) และดูดเลือดฟื้นหัวใจ!',
    wordLengthLabel: 'คำกลาง',
    wordLengthMode: 'normal',
    hpBonus: 1,
    shieldBonus: 0,
    dmgMul: 1.32,
    critChanceBonus: 0.06,
    critDmgBonus: 0.2,
    goldenChance: 0.16,
    stunPushback: 34,
    isRanged: false,
    unlockCost: 25_000_000,
    buffBadge: 'อาชีพใหม่',
    buffType: 'new',
    buffSummary: 'ยิ่งเลือดน้อยยิ่งตีแรง • คำที่ 4 ฟาดขวานคลั่งดูดเลือด',
    stats: { atk: 5, hp: 4, speed: 3, crit: 3, stun: 2 }
  },
  {
    id: 'necromancer',
    name: 'เนโครแมนเซอร์',
    englishName: 'Necromancer',
    roleTag: 'อัญเชิญ • วิญญาณ',
    accentColor: '#16a34a',
    badgeBg: 'bg-emerald-700',
    summary: 'แม่มดแห่งความมืด ฆ่ามอนสเตอร์แล้วปลุกวิญญาณอัศวินมายืนข้างตัว (สูงสุด 3 ตน) พุ่งตีแยกคูลดาวน์และรับดาเมจแทน!',
    trait: 'อัญเชิญเมื่อฆ่ามอน (สูงสุด 3 ตน) • แทงค์แทนตัวละคร • ระยะไกล',
    passiveName: 'กองทัพอัศวินเงาพิทักษ์',
    passiveDesc: 'ฆ่ามอนได้จะปลุกอัศวินเงามายืนข้างตัว (สูงสุด 3 ตน) พุ่งฟันบอสแยกคูลดาวน์และรับดาเมจแทนแม่มด!',
    wordLengthLabel: 'คำกลาง',
    wordLengthMode: 'normal',
    hpBonus: -1,
    shieldBonus: 0,
    dmgMul: 1.02,
    critChanceBonus: 0.04,
    critDmgBonus: 0.05,
    goldenChance: 0.22,
    stunPushback: 38,
    isRanged: true,
    unlockCost: 50_000_000,
    buffBadge: 'อาชีพใหม่',
    buffType: 'new',
    buffSummary: 'ฆ่ามอนปลุกอัศวินเงาสูงสุด 3 ตน แทงค์แทน & ตีแยกคูลดาวน์',
    stats: { atk: 4, hp: 2, speed: 3, crit: 2, stun: 4 }
  }
];

export const DEFAULT_UNLOCKED_HEROES: HeroClassId[] = [
  'knight',
  'swordsman',
  'archer',
  'mage',
  'assassin'
];

export function getHeroUnlockCost(id: HeroClassId): number {
  return getHeroClassConfig(id).unlockCost ?? 0;
}

export function sanitizeUnlockedHeroes(raw: unknown): HeroClassId[] {
  const set = new Set<HeroClassId>(DEFAULT_UNLOCKED_HEROES);
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (item === 'berserker' || item === 'necromancer') {
        set.add(item);
      }
    }
  }
  return Array.from(set);
}

export function getHeroClassConfig(id: HeroClassId): HeroClassConfig {
  return HERO_CLASSES.find((h) => h.id === id) ?? HERO_CLASSES[0];
}

export type MonsterSpriteId =
  | 'slime_forest'
  | 'goblin'
  | 'wolf_meadow'
  | 'boar_meadow'
  | 'bee_knight'
  | 'royal_golem'
  | 'scorpion'
  | 'mummy'
  | 'cactus'
  | 'scarab'
  | 'sand_worm'
  | 'pharaoh'
  | 'shroom'
  | 'treant'
  | 'orc'
  | 'wisp_forest'
  | 'stag_beetle'
  | 'forest_king'
  | 'slime_ice'
  | 'penguin'
  | 'yeti'
  | 'ice_golem'
  | 'snow_owl'
  | 'frost_dragon'
  | 'ninja'
  | 'kitsune'
  | 'samurai'
  | 'lantern_yokai'
  | 'tengu'
  | 'oni_shogun'
  | 'bat'
  | 'skeleton'
  | 'gargoyle'
  | 'storm_elemental'
  | 'mimic_chest'
  | 'thunder_knight'
  | 'toad'
  | 'spider'
  | 'venom_beast'
  | 'carnivore_plant'
  | 'swamp_croc'
  | 'hydra_queen'
  | 'ghost'
  | 'wizard'
  | 'sun_owl'
  | 'cursed_eye'
  | 'sphinx_cat'
  | 'anubis'
  | 'magma_imp'
  | 'hellhound'
  | 'lava_golem'
  | 'fire_phoenix'
  | 'obsidian_knight'
  | 'crimson_dragon'
  | 'crab'
  | 'shark'
  | 'pirate'
  | 'jellyfish'
  | 'pufferfish'
  | 'kraken'
  | 'drone'
  | 'cyber_mech'
  | 'neon_virus'
  | 'holo_cat'
  | 'turret_bot'
  | 'mecha_dragon'
  | 'alien'
  | 'nebula_knight'
  | 'astral_golem'
  | 'ufo_saucer'
  | 'star_slime'
  | 'cosmic_overlord';

export interface BossConfig {
  tier: number;
  spriteId: MonsterSpriteId;
  name: string;
  englishName: string;
  title: string;
  accentColor: string;
  hpBarColor: string;
  baseHp: number;
  attackIntervalMs: number;
  quote: string;
}

interface BiomeStageRoster {
  biomeId: number;
  monsters: [BossConfig, BossConfig, BossConfig, BossConfig, BossConfig];
  boss: BossConfig;
}

const BIOME_ROSTERS: BiomeStageRoster[] = [
  // ด่าน 1 (ชั้น 1-10): อาณาจักรคีย์แคป
  {
    biomeId: 1,
    monsters: [
      { tier: 1, spriteId: 'slime_forest', name: 'สไลม์พงไพร', englishName: 'Forest Slime', title: 'มอนสเตอร์ทุ่งหญ้า', accentColor: '#22c55e', hpBarColor: 'bg-emerald-500', baseHp: 110, attackIntervalMs: 8500, quote: 'ดึ๋งๆ...' },
      { tier: 2, spriteId: 'goblin', name: 'ก็อบลินนักล่า', englishName: 'Goblin Scout', title: 'จอมป่วนทุ่งหญ้า', accentColor: '#65a30d', hpBarColor: 'bg-lime-600', baseHp: 125, attackIntervalMs: 8200, quote: 'ฮิๆ!' },
      { tier: 3, spriteId: 'wolf_meadow', name: 'หมาป่าทุ่งหญ้า', englishName: 'Meadow Wolf', title: 'นักล่าความเร็ว', accentColor: '#64748b', hpBarColor: 'bg-slate-500', baseHp: 140, attackIntervalMs: 8000, quote: 'โฮ่ง!' },
      { tier: 4, spriteId: 'boar_meadow', name: 'หมูป่าเขี้ยวตัน', englishName: 'Wild Boar', title: 'นักชนแห่งพงไพร', accentColor: '#92400e', hpBarColor: 'bg-amber-700', baseHp: 155, attackIntervalMs: 7850, quote: 'อู๊ดด!' },
      { tier: 5, spriteId: 'bee_knight', name: 'ผึ้งหลวงนักรบ', englishName: 'Royal Bee', title: 'เหล็กในพิฆาต', accentColor: '#eab308', hpBarColor: 'bg-yellow-500', baseHp: 170, attackIntervalMs: 7700, quote: 'หึ่งๆ!' }
    ],
    boss: { tier: 6, spriteId: 'royal_golem', name: 'อัศวินเกราะทอง', englishName: 'Royal Golem', title: 'บอสใหญ่ด่าน 1', accentColor: '#d97706', hpBarColor: 'bg-amber-500', baseHp: 240, attackIntervalMs: 7200, quote: 'จงพิสูจน์ฝีมือ!' }
  },
  // ด่าน 2 (ชั้น 11-20): ทะเลทรายทองคำ
  {
    biomeId: 2,
    monsters: [
      { tier: 7, spriteId: 'scorpion', name: 'แมงป่องทราย', englishName: 'Sand Scorpion', title: 'อสูรทะเลทราย', accentColor: '#d97706', hpBarColor: 'bg-amber-600', baseHp: 210, attackIntervalMs: 7400, quote: 'กริ๊กๆ!' },
      { tier: 8, spriteId: 'mummy', name: 'มัมมี่โบราณ', englishName: 'Ancient Mummy', title: 'ผู้พิทักษ์พีระมิด', accentColor: '#ca8a04', hpBarColor: 'bg-yellow-600', baseHp: 225, attackIntervalMs: 7300, quote: 'คำสาปทราย!' },
      { tier: 9, spriteId: 'cactus', name: 'กระบองเพชรยักษ์', englishName: 'Cactus Fiend', title: 'หนามพิฆาต', accentColor: '#16a34a', hpBarColor: 'bg-green-600', baseHp: 240, attackIntervalMs: 7200, quote: 'ระวังหนาม!' },
      { tier: 10, spriteId: 'scarab', name: 'ด้วงสคารับทอง', englishName: 'Golden Scarab', title: 'แมลงศักดิ์สิทธิ์', accentColor: '#0d9488', hpBarColor: 'bg-teal-600', baseHp: 255, attackIntervalMs: 7100, quote: 'วิ้ง!' },
      { tier: 11, spriteId: 'sand_worm', name: 'หนอนทรายยักษ์', englishName: 'Sand Worm', title: 'อสูรใต้ผืนทราย', accentColor: '#b45309', hpBarColor: 'bg-amber-700', baseHp: 270, attackIntervalMs: 7000, quote: 'ครืดด!' }
    ],
    boss: { tier: 12, spriteId: 'pharaoh', name: 'ฟาโรห์ทองคำ', englishName: 'Golden Pharaoh', title: 'บอสใหญ่ด่าน 2', accentColor: '#eab308', hpBarColor: 'bg-amber-500', baseHp: 380, attackIntervalMs: 6500, quote: 'จงคุกเข่าต่อหน้าข้า!' }
  },
  // ด่าน 3 (ชั้น 21-30): ป่าเห็ดเรืองแสง
  {
    biomeId: 3,
    monsters: [
      { tier: 13, spriteId: 'shroom', name: 'เห็ดพิษยักษ์', englishName: 'Giant Shroom', title: 'อสูรป่าเห็ด', accentColor: '#ef4444', hpBarColor: 'bg-red-500', baseHp: 300, attackIntervalMs: 6900, quote: 'ปุ๋ง!' },
      { tier: 14, spriteId: 'treant', name: 'ภูตไม้โบราณ', englishName: 'Forest Treant', title: 'ผู้เฝ้าป่าลึก', accentColor: '#15803d', hpBarColor: 'bg-emerald-700', baseHp: 320, attackIntervalMs: 6800, quote: 'รากไม้พันธนาการ!' },
      { tier: 15, spriteId: 'orc', name: 'ออร์คนักรบ', englishName: 'Orc Berserker', title: 'ขุนศึกขวานยักษ์', accentColor: '#166534', hpBarColor: 'bg-green-700', baseHp: 340, attackIntervalMs: 6700, quote: 'ว๊ากก!' },
      { tier: 16, spriteId: 'wisp_forest', name: 'วิญญาณหิ่งห้อย', englishName: 'Forest Wisp', title: 'ดวงไฟป่าลึก', accentColor: '#2dd4bf', hpBarColor: 'bg-teal-400', baseHp: 360, attackIntervalMs: 6600, quote: 'วูบวาบ!' },
      { tier: 17, spriteId: 'stag_beetle', name: 'ด้วงกว่างมรกต', englishName: 'Emerald Beetle', title: 'ขุนพลเปลือกแข็ง', accentColor: '#10b981', hpBarColor: 'bg-emerald-600', baseHp: 380, attackIntervalMs: 6500, quote: 'แกร็ก!' }
    ],
    boss: { tier: 18, spriteId: 'forest_king', name: 'ราชันย์ป่ามรกต', englishName: 'Emerald King', title: 'บอสใหญ่ด่าน 3', accentColor: '#10b981', hpBarColor: 'bg-emerald-500', baseHp: 520, attackIntervalMs: 6100, quote: 'ผืนป่านี้เป็นของข้า!' }
  },
  // ด่าน 4 (ชั้น 31-40): หอคอยน้ำแข็ง
  {
    biomeId: 4,
    monsters: [
      { tier: 19, spriteId: 'slime_ice', name: 'สไลม์น้ำแข็ง', englishName: 'Ice Slime', title: 'ผลึกเยือกแข็ง', accentColor: '#38bdf8', hpBarColor: 'bg-sky-400', baseHp: 410, attackIntervalMs: 6400, quote: 'ติ๊งๆ...' },
      { tier: 20, spriteId: 'penguin', name: 'เพนกวินนักรบ', englishName: 'Frost Penguin', title: 'ทหารหอกน้ำแข็ง', accentColor: '#0284c7', hpBarColor: 'bg-sky-600', baseHp: 430, attackIntervalMs: 6300, quote: 'แคว้ก!' },
      { tier: 21, spriteId: 'yeti', name: 'เยติหิมะ', englishName: 'Frost Yeti', title: 'อสูรพายุหิมะ', accentColor: '#0ea5e9', hpBarColor: 'bg-sky-500', baseHp: 455, attackIntervalMs: 6200, quote: 'บรื๋อออ!' },
      { tier: 22, spriteId: 'ice_golem', name: 'โกเล็มผลึกแก้ว', englishName: 'Crystal Golem', title: 'ป้อมปราการน้ำแข็ง', accentColor: '#06b6d4', hpBarColor: 'bg-cyan-500', baseHp: 480, attackIntervalMs: 6100, quote: 'กร๊อบ!' },
      { tier: 23, spriteId: 'snow_owl', name: 'นกฮูกหิมะ', englishName: 'Snowy Owl', title: 'เงาสีขาวแห่งเหมันต์', accentColor: '#60a5fa', hpBarColor: 'bg-blue-400', baseHp: 505, attackIntervalMs: 6000, quote: 'ฮู่ว!' }
    ],
    boss: { tier: 24, spriteId: 'frost_dragon', name: 'มังกรเยือกแข็ง', englishName: 'Frost Dragon', title: 'บอสใหญ่ด่าน 4', accentColor: '#0284c7', hpBarColor: 'bg-sky-500', baseHp: 680, attackIntervalMs: 5600, quote: 'ลมหายใจเหมันต์!' }
  },
  // ด่าน 5 (ชั้น 41-50): ราตรีซากุระ
  {
    biomeId: 5,
    monsters: [
      { tier: 25, spriteId: 'ninja', name: 'นินจาเงา', englishName: 'Shadow Ninja', title: 'มือสังหารราตรี', accentColor: '#4f46e5', hpBarColor: 'bg-indigo-600', baseHp: 540, attackIntervalMs: 5900, quote: 'แวบ!' },
      { tier: 26, spriteId: 'kitsune', name: 'จิ้งจอกเก้าหาง', englishName: 'Kitsune Fox', title: 'ภูตซากุระ', accentColor: '#f472b6', hpBarColor: 'bg-pink-500', baseHp: 565, attackIntervalMs: 5820, quote: 'คอนคอน!' },
      { tier: 27, spriteId: 'samurai', name: 'ซามูไรวิญญาณ', englishName: 'Ronin Samurai', title: 'ดาบต้องสาป', accentColor: '#7c3aed', hpBarColor: 'bg-violet-600', baseHp: 590, attackIntervalMs: 5740, quote: 'จงรับคมดาบ!' },
      { tier: 28, spriteId: 'lantern_yokai', name: 'โคมผีญี่ปุ่น', englishName: 'Chochin Yokai', title: 'ภูตโคมไฟราตรี', accentColor: '#f43f5e', hpBarColor: 'bg-rose-500', baseHp: 615, attackIntervalMs: 5660, quote: 'ฮิฮิ!' },
      { tier: 29, spriteId: 'tengu', name: 'เท็งงุปีกดำ', englishName: 'Storm Tengu', title: 'จ้าวแห่งสายลม', accentColor: '#dc2626', hpBarColor: 'bg-red-600', baseHp: 640, attackIntervalMs: 5600, quote: 'พายุพัดโหม!' }
    ],
    boss: { tier: 30, spriteId: 'oni_shogun', name: 'โชกุนโอนิแดง', englishName: 'Oni Shogun', title: 'บอสใหญ่ด่าน 5', accentColor: '#e11d48', hpBarColor: 'bg-rose-600', baseHp: 860, attackIntervalMs: 5300, quote: 'ข้าคือจ้าวแห่งราตรี!' }
  },
  // ด่าน 6 (ชั้น 51-60): ป้อมศิลาอัสนี
  {
    biomeId: 6,
    monsters: [
      { tier: 31, spriteId: 'bat', name: 'ค้างคาวราตรี', englishName: 'Shadow Bat', title: 'ปีกแห่งพายุ', accentColor: '#7c3aed', hpBarColor: 'bg-violet-600', baseHp: 690, attackIntervalMs: 5600, quote: 'กี้ๆ!' },
      { tier: 32, spriteId: 'skeleton', name: 'นักรบโครงกระดูก', englishName: 'Skeleton Knight', title: 'ทหารอมตะ', accentColor: '#64748b', hpBarColor: 'bg-slate-600', baseHp: 720, attackIntervalMs: 5520, quote: 'ก๊อกแก๊ก!' },
      { tier: 33, spriteId: 'gargoyle', name: 'การ์กอยล์ศิลา', englishName: 'Stone Gargoyle', title: 'รูปปั้นมีชีวิต', accentColor: '#334155', hpBarColor: 'bg-slate-700', baseHp: 750, attackIntervalMs: 5440, quote: 'ครืน...' },
      { tier: 34, spriteId: 'storm_elemental', name: 'ภูตสายฟ้า', englishName: 'Storm Elemental', title: 'ก้อนเมฆอัสนี', accentColor: '#eab308', hpBarColor: 'bg-yellow-500', baseHp: 780, attackIntervalMs: 5360, quote: 'เปรี้ยง!' },
      { tier: 35, spriteId: 'mimic_chest', name: 'หีบสมบัติต้องสาป', englishName: 'Cursed Mimic', title: 'กับดักหอคอย', accentColor: '#b45309', hpBarColor: 'bg-amber-700', baseHp: 810, attackIntervalMs: 5300, quote: 'งับ!' }
    ],
    boss: { tier: 36, spriteId: 'thunder_knight', name: 'อัศวินสายฟ้า', englishName: 'Thunder Knight', title: 'บอสใหญ่ด่าน 6', accentColor: '#facc15', hpBarColor: 'bg-amber-500', baseHp: 1080, attackIntervalMs: 5000, quote: 'อัสนีบาตพิพากษา!' }
  },
  // ด่าน 7 (ชั้น 61-70): บึงมรกตพิษ
  {
    biomeId: 7,
    monsters: [
      { tier: 37, spriteId: 'toad', name: 'กบพิษยักษ์', englishName: 'Toxic Toad', title: 'เจ้าบึงกรด', accentColor: '#84cc16', hpBarColor: 'bg-lime-500', baseHp: 860, attackIntervalMs: 5300, quote: 'อ๊บ!' },
      { tier: 38, spriteId: 'spider', name: 'แมงมุมบึงมืด', englishName: 'Swamp Spider', title: 'นักถักใยพิษ', accentColor: '#059669', hpBarColor: 'bg-emerald-600', baseHp: 895, attackIntervalMs: 5220, quote: 'ฟี้!' },
      { tier: 39, spriteId: 'venom_beast', name: 'อสูรพิษไฮดรา', englishName: 'Venom Beast', title: 'สัตว์ร้ายบึงพิษ', accentColor: '#047857', hpBarColor: 'bg-emerald-700', baseHp: 930, attackIntervalMs: 5140, quote: 'ซู่ๆ...' },
      { tier: 40, spriteId: 'carnivore_plant', name: 'ดอกไม้กินคน', englishName: 'Man-Eater Plant', title: 'บุปผาพิษร้าย', accentColor: '#db2777', hpBarColor: 'bg-pink-600', baseHp: 965, attackIntervalMs: 5070, quote: 'งั่ม!' },
      { tier: 41, spriteId: 'swamp_croc', name: 'จระเข้บึงกรด', englishName: 'Acid Gator', title: 'เพชฌฆาตใต้น้ำ', accentColor: '#65a30d', hpBarColor: 'bg-lime-600', baseHp: 1000, attackIntervalMs: 5000, quote: 'กร๊อบ!' }
    ],
    boss: { tier: 42, spriteId: 'hydra_queen', name: 'ราชินีบึงกรด', englishName: 'Hydra Queen', title: 'บอสใหญ่ด่าน 7', accentColor: '#65a30d', hpBarColor: 'bg-lime-600', baseHp: 1320, attackIntervalMs: 4800, quote: 'พิษของข้าไร้ทางแก้!' }
  },
  // ด่าน 8 (ชั้น 71-80): วิหารอัสดง
  {
    biomeId: 8,
    monsters: [
      { tier: 43, spriteId: 'ghost', name: 'ภูตวิญญาณ', englishName: 'Phantom Ghost', title: 'เงาแห่งวิหาร', accentColor: '#a78bfa', hpBarColor: 'bg-violet-500', baseHp: 1060, attackIntervalMs: 5100, quote: 'แบร่!' },
      { tier: 44, spriteId: 'wizard', name: 'จอมเวทมืด', englishName: 'Dark Wizard', title: 'พ่อมดต้องห้าม', accentColor: '#6366f1', hpBarColor: 'bg-indigo-600', baseHp: 1100, attackIntervalMs: 5040, quote: 'จงรับมนต์ดำ!' },
      { tier: 45, spriteId: 'sun_owl', name: 'นกฮูกสุริยะ', englishName: 'Sun Owl', title: 'ผู้เฝ้ายามอัสดง', accentColor: '#f59e0b', hpBarColor: 'bg-amber-500', baseHp: 1140, attackIntervalMs: 4980, quote: 'ฮูก!' },
      { tier: 46, spriteId: 'cursed_eye', name: 'ดวงตาต้องคำสาป', englishName: 'Cursed Eye', title: 'ผู้เฝ้ามองวิหาร', accentColor: '#9333ea', hpBarColor: 'bg-purple-600', baseHp: 1180, attackIntervalMs: 4910, quote: 'ข้าเห็นเจ้า!' },
      { tier: 47, spriteId: 'sphinx_cat', name: 'สฟิงซ์สุริยะ', englishName: 'Solar Sphinx', title: 'ผู้พิทักษ์ปริศนา', accentColor: '#d97706', hpBarColor: 'bg-amber-600', baseHp: 1225, attackIntervalMs: 4850, quote: 'จงไขปริศนา!' }
    ],
    boss: { tier: 48, spriteId: 'anubis', name: 'เทพอนูบิส', englishName: 'Anubis Lord', title: 'บอสใหญ่ด่าน 8', accentColor: '#a21caf', hpBarColor: 'bg-fuchsia-700', baseHp: 1600, attackIntervalMs: 4650, quote: 'ชั่งน้ำหนักจิตวิญญาณเจ้า!' }
  },
  // ด่าน 9 (ชั้น 81-90): ภูเขาไฟลาวา
  {
    biomeId: 9,
    monsters: [
      { tier: 49, spriteId: 'magma_imp', name: 'อิมพ์ภูเขาไฟ', englishName: 'Magma Imp', title: 'ปีศาจลาวา', accentColor: '#f97316', hpBarColor: 'bg-orange-500', baseHp: 1300, attackIntervalMs: 4900, quote: 'ร้อนแรงนัก!' },
      { tier: 50, spriteId: 'hellhound', name: 'หมาป่าเพลิง', englishName: 'Hellhound', title: 'อสูรเขี้ยวไฟ', accentColor: '#dc2626', hpBarColor: 'bg-red-600', baseHp: 1350, attackIntervalMs: 4850, quote: 'กรรซ์!' },
      { tier: 51, spriteId: 'lava_golem', name: 'โกเล็มลาวา', englishName: 'Lava Golem', title: 'หินหลอมละลาย', accentColor: '#b91c1c', hpBarColor: 'bg-red-700', baseHp: 1400, attackIntervalMs: 4800, quote: 'ปะทุ!' },
      { tier: 52, spriteId: 'fire_phoenix', name: 'นกฟีนิกซ์เพลิง', englishName: 'Ember Phoenix', title: 'วิหคแห่งเปลวไฟ', accentColor: '#f59e0b', hpBarColor: 'bg-amber-500', baseHp: 1450, attackIntervalMs: 4750, quote: 'กริ๊วว!' },
      { tier: 53, spriteId: 'obsidian_knight', name: 'อัศวินออบซิเดียน', englishName: 'Obsidian Knight', title: 'เกราะหินภูเขาไฟ', accentColor: '#ea580c', hpBarColor: 'bg-orange-600', baseHp: 1510, attackIntervalMs: 4700, quote: 'จงมอดไหม้!' }
    ],
    boss: { tier: 54, spriteId: 'crimson_dragon', name: 'ราชามังกรเพลิง', englishName: 'Crimson Dragon', title: 'บอสใหญ่ด่าน 9', accentColor: '#e11d48', hpBarColor: 'bg-rose-600', baseHp: 1950, attackIntervalMs: 4500, quote: 'คำรามแห่งเปลวเพลิง!' }
  },
  // ด่าน 10 (ชั้น 91-100): ทะเลโจรสลัด
  {
    biomeId: 10,
    monsters: [
      { tier: 55, spriteId: 'crab', name: 'ปูยักษ์ก้ามเหล็ก', englishName: 'Iron Crab', title: 'เจ้าชายหาด', accentColor: '#ef4444', hpBarColor: 'bg-red-500', baseHp: 1600, attackIntervalMs: 4800, quote: 'แกร๊บ!' },
      { tier: 56, spriteId: 'shark', name: 'ฉลามนักรบ', englishName: 'Shark Raider', title: 'นักล่าคลื่นยักษ์', accentColor: '#0284c7', hpBarColor: 'bg-sky-600', baseHp: 1660, attackIntervalMs: 4750, quote: 'งับ!' },
      { tier: 57, spriteId: 'pirate', name: 'กัปตันโครงกระดูก', englishName: 'Pirate Captain', title: 'โจรสลัดท้องทะเล', accentColor: '#0891b2', hpBarColor: 'bg-cyan-600', baseHp: 1720, attackIntervalMs: 4700, quote: 'ยาร์!' },
      { tier: 58, spriteId: 'jellyfish', name: 'แมงกะพรุนไฟฟ้า', englishName: 'Shock Jelly', title: 'อสูรใต้คลื่น', accentColor: '#e879f9', hpBarColor: 'bg-fuchsia-500', baseHp: 1780, attackIntervalMs: 4650, quote: 'เปรี๊ยะ!' },
      { tier: 59, spriteId: 'pufferfish', name: 'ปลาปักเป้าหนาม', englishName: 'Spike Puffer', title: 'ลูกบอลหนามทะเล', accentColor: '#f59e0b', hpBarColor: 'bg-amber-500', baseHp: 1850, attackIntervalMs: 4600, quote: 'ปุ๊บ!' }
    ],
    boss: { tier: 60, spriteId: 'kraken', name: 'คราเคนเจ้าสมุทร', englishName: 'Kraken Lord', title: 'บอสใหญ่ด่าน 10', accentColor: '#0e7490', hpBarColor: 'bg-cyan-700', baseHp: 2400, attackIntervalMs: 4400, quote: 'คลื่นยักษ์กลืนกิน!' }
  },
  // ด่าน 11 (ชั้น 101-110): มหานครไซเบอร์
  {
    biomeId: 11,
    monsters: [
      { tier: 61, spriteId: 'drone', name: 'โดรนเลเซอร์', englishName: 'Laser Drone', title: 'หน่วยลาดตระเวน', accentColor: '#22d3ee', hpBarColor: 'bg-cyan-400', baseHp: 1980, attackIntervalMs: 4650, quote: 'สแกนเป้าหมาย!' },
      { tier: 62, spriteId: 'cyber_mech', name: 'หุ่นรบไซเบอร์', englishName: 'Cyber Mech', title: 'จักรกลนีออน', accentColor: '#06b6d4', hpBarColor: 'bg-cyan-500', baseHp: 2050, attackIntervalMs: 4600, quote: 'บี๊บ บูป!' },
      { tier: 63, spriteId: 'neon_virus', name: 'ไวรัสนีออน', englishName: 'Neon Virus', title: 'บั๊กทำลายระบบ', accentColor: '#ec4899', hpBarColor: 'bg-pink-500', baseHp: 2120, attackIntervalMs: 4550, quote: 'ERROR 404!' },
      { tier: 64, spriteId: 'holo_cat', name: 'แมวโฮโลแกรม', englishName: 'Holo Cat', title: 'แฮกเกอร์นีออน', accentColor: '#38bdf8', hpBarColor: 'bg-sky-400', baseHp: 2190, attackIntervalMs: 4500, quote: 'เมี้ยว.exe!' },
      { tier: 65, spriteId: 'turret_bot', name: 'ป้อมปืนอัตโนมัติ', englishName: 'Laser Turret', title: 'ปราการเหล็กไซเบอร์', accentColor: '#f43f5e', hpBarColor: 'bg-rose-500', baseHp: 2270, attackIntervalMs: 4450, quote: 'ล็อกเป้าแล้ว!' }
    ],
    boss: { tier: 66, spriteId: 'mecha_dragon', name: 'มังกรจักรกล AI', englishName: 'Mecha Dragon', title: 'บอสใหญ่ด่าน 11', accentColor: '#ec4899', hpBarColor: 'bg-pink-600', baseHp: 2900, attackIntervalMs: 4300, quote: 'โอเวอร์โหลดระบบ!' }
  },
  // ด่าน 12 (ชั้น 111-120): จักรวาล RGB
  {
    biomeId: 12,
    monsters: [
      { tier: 67, spriteId: 'alien', name: 'เอเลี่ยนอวกาศ', englishName: 'Star Alien', title: 'ผู้มาเยือนต่างดาว', accentColor: '#22c55e', hpBarColor: 'bg-green-500', baseHp: 2420, attackIntervalMs: 4500, quote: 'บี๊บๆ!' },
      { tier: 68, spriteId: 'nebula_knight', name: 'อัศวินเนบิวลา', englishName: 'Nebula Knight', title: 'องครักษ์กาแล็กซี', accentColor: '#8b5cf6', hpBarColor: 'bg-violet-500', baseHp: 2510, attackIntervalMs: 4450, quote: 'ดาบแห่งดวงดาว!' },
      { tier: 69, spriteId: 'astral_golem', name: 'โกเล็มดวงดาว', englishName: 'Astral Golem', title: 'ผู้พิทักษ์จักรวาล', accentColor: '#6366f1', hpBarColor: 'bg-indigo-500', baseHp: 2600, attackIntervalMs: 4400, quote: 'พลังคอสมิก!' },
      { tier: 70, spriteId: 'ufo_saucer', name: 'จานบินต่างดาว', englishName: 'Cosmic UFO', title: 'ยานแม่ลาดตระเวน', accentColor: '#2dd4bf', hpBarColor: 'bg-teal-400', baseHp: 2690, attackIntervalMs: 4350, quote: 'วี้วหวี่ว!' },
      { tier: 71, spriteId: 'star_slime', name: 'สไลม์กาแล็กซี', englishName: 'Galaxy Slime', title: 'มวลสารแห่งดวงดาว', accentColor: '#a855f7', hpBarColor: 'bg-purple-500', baseHp: 2790, attackIntervalMs: 4300, quote: 'วิบวับ...' }
    ],
    boss: { tier: 72, spriteId: 'cosmic_overlord', name: 'จอมมารจักรวาล', englishName: 'Cosmic Overlord', title: 'บอสใหญ่ด่าน 12', accentColor: '#9333ea', hpBarColor: 'bg-purple-600', baseHp: 3600, attackIntervalMs: 4150, quote: 'จงสยบต่อข้า!' }
  }
];

export const BOSS_ROSTER: BossConfig[] = BIOME_ROSTERS.flatMap((b) => [...b.monsters, b.boss]);

export function getBossForFloor(
  floor: number,
  difficulty: 'normal' | 'hard'
): BossConfig & {
  maxHp: number;
  floor: number;
  cycle: number;
  stageNumber: number;
  isStageBoss: boolean;
  isEndless: boolean;
  endlessFloor: number;
} {
  const safeFloor = Math.max(1, floor);
  const stageIndex = Math.floor((safeFloor - 1) / 10); // 0 for F1-10, 1 for F11-20, ...
  const stageNumber = stageIndex + 1; // 1..12 normal, 13+ endless
  const floorInStage = ((safeFloor - 1) % 10) + 1; // 1..10
  const isStageBoss = floorInStage === 10;
  const isEndless = safeFloor > 120;
  const endlessFloor = isEndless ? safeFloor - 120 : 0;

  const biomeRoster = BIOME_ROSTERS[stageIndex % BIOME_ROSTERS.length];
  const cycle = Math.floor(stageIndex / BIOME_ROSTERS.length); // increments every 120 floors

  // Within floors 1..9 of a biome, cycle cleanly through the biome's 5 unique monsters!
  const base = isStageBoss
    ? biomeRoster.boss
    : biomeRoster.monsters[(floorInStage - 1) % biomeRoster.monsters.length];

  const diffHpMul = difficulty === 'hard' ? 1.25 : 1.0;
  const diffSpeedMul = difficulty === 'hard' ? 0.85 : 1.0;

  let maxHp: number;
  let attackIntervalMs: number;

  if (isEndless) {
    // Endless Mode (Floor 121+): continues seamlessly above Stage 12 (3,600 HP) and scales infinitely!
    const endlessAnchorHp = isStageBoss ? 5400 : 3800;
    const endlessScale = Math.pow(1.045, endlessFloor);
    maxHp = Math.round(endlessAnchorHp * endlessScale * diffHpMul);
    const endlessBaseMs = Math.max(2700, 4050 - endlessFloor * 14);
    attackIntervalMs = Math.max(2400, Math.round(endlessBaseMs * diffSpeedMul));
  } else {
    const floorStepMul = isStageBoss ? 1.0 : 1 + (floorInStage - 1) * 0.04;
    maxHp = Math.round(base.baseHp * floorStepMul * diffHpMul);
    attackIntervalMs = Math.max(3000, Math.round(base.attackIntervalMs * diffSpeedMul));
  }

  return {
    ...base,
    name: isEndless ? `${base.name} ∞${cycle}` : base.name,
    englishName: isEndless ? `${base.englishName} ∞${cycle}` : base.englishName,
    maxHp,
    attackIntervalMs,
    floor: safeFloor,
    cycle,
    stageNumber,
    isStageBoss,
    isEndless,
    endlessFloor
  };
}

export interface UpgradeBuff {
  id: string;
  name: string;
  description: string;
  badge: string;
  accent: string;
}

export const UPGRADE_POOL: UpgradeBuff[] = [
  {
    id: 'blade_fury',
    name: 'คมดาบความเร็ว',
    description: 'เพิ่มดาเมจพื้นฐานทุกคำ +25%',
    badge: 'ATK +25%',
    accent: 'text-rose-600'
  },
  {
    id: 'crit_master',
    name: 'สายตาเหยี่ยว',
    description: 'โอกาสคริติคอล +18% และคริแรงขึ้น',
    badge: 'CRIT +18%',
    accent: 'text-amber-600'
  },
  {
    id: 'aegis_shield',
    name: 'เกราะศิลา',
    description: 'รับโล่ป้องกัน +1 ทันที (กันดาเมจบอส 1 ครั้ง)',
    badge: 'SHIELD +1',
    accent: 'text-[#5cb5db]'
  },
  {
    id: 'frost_slow',
    name: 'คำสาปน้ำแข็ง',
    description: 'บอสชาร์จโจมตีช้าลง 18% ถาวร',
    badge: 'SLOW 18%',
    accent: 'text-sky-600'
  },
  {
    id: 'vitality',
    name: 'ฟื้นฟูพลังชีวิต',
    description: 'เพิ่มพลังชีวิตสูงสุด +1 และฟื้นคืน +2 หัวใจ',
    badge: 'HEAL +2',
    accent: 'text-emerald-600'
  },
  {
    id: 'combo_surge',
    name: 'คอมโบคลั่ง',
    description: 'ตัวคูณคอมโบแรงขึ้น +35% และได้เกราะกันพิมพ์ผิด +1 ต่อชั้น',
    badge: 'COMBO+',
    accent: 'text-orange-600'
  },
  {
    id: 'golden_stun',
    name: 'ระเบิดคำทอง',
    description: 'โอกาสเจอคำทอง +15% และผลักเกจบอสย้อนกลับแรงขึ้นเป็น 50%',
    badge: 'STUN 50%',
    accent: 'text-yellow-600'
  }
];

export function pickThreeUpgrades(): UpgradeBuff[] {
  const shuffled = [...UPGRADE_POOL].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 3);
}

// จัดลำดับการพิมพ์ภาษาไทยมาตรฐาน (วรรณยุกต์ก่อน ำ)
export function toTypingOrder(text: string): string {
  return text.replace(/(\u0E33)([\u0E48-\u0E4B])/g, '$2$1');
}

export interface BattleWord {
  word: string;
  isGolden: boolean;
}

export function pickBattleWord(
  floor: number,
  language: 'thai' | 'english',
  goldenChance: number,
  excludeWords: string[] = [],
  focusKey?: string,
  wordLengthMode: WordLengthMode = 'normal'
): BattleWord {
  const pool = language === 'thai' ? MONKEYTYPE_THAI_WORDS : MONKEYTYPE_ENGLISH_WORDS;

  // ปรับช่วงความยาวคำตามสายอาชีพ (นักธนูคำสั้น, นักฆ่าสั้น-กลาง, อัศวินกลาง, นักดาบ/นักเวทคำยาว)
  const maxPoolIdx =
    floor <= 2 ? Math.min(550, pool.length) : floor <= 5 ? Math.min(1100, pool.length) : Math.min(1900, pool.length);

  let minLen = floor <= 2 ? 2 : floor <= 5 ? 3 : 4;
  let maxLen = floor <= 2 ? 6 : floor <= 5 ? 8 : 10;

  let preferFullPool = false;

  if (wordLengthMode === 'short') {
    minLen = 2;
    maxLen = floor <= 3 ? 4 : 5;
  } else if (wordLengthMode === 'fast') {
    minLen = 2;
    maxLen = floor <= 3 ? 5 : 6;
  } else if (wordLengthMode === 'long') {
    // ซามูไร & นักเวท: ออกคำยาวเป็นหลัก (~72%) แต่มีคำสั้นปนมาด้วย (~28%) ให้จังหวะพิมพ์ลื่นขึ้น
    if (Math.random() < 0.28) {
      minLen = 2;
      maxLen = 5;
    } else {
      minLen = floor <= 2 ? 5 : 6;
      maxLen = 13;
      preferFullPool = true;
    }
  }

  const normalizedFocus = focusKey && focusKey.length === 1 ? focusKey.toLowerCase() : '';
  let chosen = '';

  if (normalizedFocus) {
    const startsWithMatches: string[] = [];
    const containsMatches: string[] = [];

    for (let i = 0; i < pool.length; i++) {
      const candidate = pool[i];
      if (!candidate) continue;
      const len = candidate.length;
      if (len < minLen || len > maxLen || excludeWords.includes(candidate)) continue;
      const lower = candidate.toLowerCase();
      if (lower.startsWith(normalizedFocus)) {
        startsWithMatches.push(candidate);
      } else if (lower.includes(normalizedFocus)) {
        containsMatches.push(candidate);
      }
    }

    if (startsWithMatches.length > 0 && (Math.random() < 0.7 || containsMatches.length === 0)) {
      chosen = startsWithMatches[Math.floor(Math.random() * startsWithMatches.length)];
    } else if (containsMatches.length > 0) {
      chosen = containsMatches[Math.floor(Math.random() * containsMatches.length)];
    }
  }

  if (!chosen) {
    // Search within the preferred length range across the active pool
    const searchLimit = preferFullPool ? pool.length : maxPoolIdx;
    for (let attempt = 0; attempt < 45; attempt++) {
      const candidate = pool[Math.floor(Math.random() * searchLimit)];
      if (!candidate) continue;
      const len = candidate.length;
      if (len >= minLen && len <= maxLen && !excludeWords.includes(candidate)) {
        chosen = candidate;
        break;
      }
    }
  }

  if (!chosen) {
    chosen = pool[Math.floor(Math.random() * Math.min(200, pool.length))] || (language === 'thai' ? 'พิมพ์' : 'type');
  }

  const normalized = language === 'thai' ? toTypingOrder(chosen) : chosen.toLowerCase();
  return {
    word: normalized,
    isGolden: Math.random() < goldenChance
  };
}

// ==========================================
// 🔊 Lightweight Web Audio RPG SFX (Zero asset latency!)
// ==========================================
let sharedAudioCtx: AudioContext | null = null;
function getAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx) {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (Ctx) sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx?.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playRpgSfx(type: 'hit' | 'crit' | 'boss_attack' | 'shield_block' | 'victory' | 'defeat' | 'error') {
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'hit') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.09);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'crit') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.22);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if (type === 'boss_attack') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.28);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === 'shield_block') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.18);
    } else if (type === 'error') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.08);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (type === 'victory') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(freq, now + idx * 0.08);
        g.gain.setValueAtTime(0.15, now + idx * 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(now + idx * 0.08);
        o.stop(now + idx * 0.08 + 0.26);
      });
    } else if (type === 'defeat') {
      const notes = [330, 293.66, 246.94, 196];
      notes.forEach((freq, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(freq, now + idx * 0.12);
        g.gain.setValueAtTime(0.12, now + idx * 0.12);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.28);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(now + idx * 0.12);
        o.stop(now + idx * 0.12 + 0.3);
      });
    }
  } catch {
    // ignore audio errors
  }
}

// ==========================================
// ⚔️ Class-Specific Skill Trees & Refund Helper
// ==========================================
export type SkillKey =
  | 'atk'
  | 'crit'
  | 'slow'
  | 'greed'
  | 'startShield'
  | 'maxHp'
  | 'comboMaster'
  | 'stunPower'
  | 'passive';

export interface PermanentSkills {
  atk: number;
  crit: number;
  slow: number;
  greed: number;
  startShield: number;
  maxHp: number;
  comboMaster: number;
  stunPower: number;
  passive: number;
}

export const DEFAULT_SKILLS: PermanentSkills = {
  atk: 0,
  crit: 0,
  slow: 0,
  greed: 0,
  startShield: 0,
  maxHp: 0,
  comboMaster: 0,
  stunPower: 0,
  passive: 0
};

export const PASSIVE_MAX_LEVEL = 5;

export function getHeroPassiveStats(heroClass: HeroClassId, passiveLevel: number) {
  const lv = Math.max(0, Math.min(PASSIVE_MAX_LEVEL, Math.floor(passiveLevel || 0)));
  // Knight
  const knightReflectNormal = 0.2 + lv * 0.04; // 20% -> 40%
  const knightReflectBoss = 0.12 + lv * 0.025; // 12% -> 24.5%
  const knightShieldEveryFloors = lv >= 3 ? 2 : 3;
  const knightSmiteMul = 2.1 + lv * 0.15; // 2.1x -> 2.85x
  const knightSmiteHpPct = 0.06 + lv * 0.01; // +6% -> +11% Boss Max HP
  // Samurai (swordsman)
  const samuraiDoubleMul = 2.4 + lv * 0.22; // 2.4x -> 3.5x
  const samuraiMaxHpPct = 0.08 + lv * 0.01; // +8% -> +13% Boss Max HP
  const samuraiBleedHpPct = 0.015 + lv * 0.004; // 1.5% -> 3.5% Boss Max HP bleed/s
  const samuraiExecutePct = 0.2 + lv * 0.02; // 20% -> 30%
  // Archer
  const archerTwinChance = 0.3 + lv * 0.08; // 30% -> 70%
  const archerTwinDmgMul = 0.85 + lv * 0.07; // 85% -> 120%
  const archerPiercePct = 0.04 + lv * 0.006; // 4% -> 7%
  // Mage
  const mageMeteorMul = 2.6 + lv * 0.25; // 2.6x -> 3.85x
  const mageBurnRatio = 0.3 + lv * 0.06; // 30% -> 60%
  // Assassin
  const assassinCritBonus = 0.25 + lv * 0.15; // +0.25x -> +1.00x
  const assassinKillGoldBonus = 0.1 + lv * 0.08; // +10% -> +50%
  const assassinShadowMul = 1.9 + lv * 0.15; // 1.9x -> 2.65x
  const assassinShadowHpPct = 0.07 + lv * 0.01; // +7% -> +12% Boss Max HP
  // Berserker
  const berserkerRagePerMissingHp = 0.18 + lv * 0.03; // +18% -> +33% dmg per missing heart
  const berserkerSlamMul = 2.1 + lv * 0.16; // 2.1x -> 2.9x
  const berserkerSlamHpPct = 0.07 + lv * 0.01; // +7% -> +12% Boss Max HP
  const berserkerHealChance = 0.4 + lv * 0.08; // 40% -> 80% chance to lifesteal +1 heart on Rage Slam
  // Necromancer
  const necroMaxMinions = 3;
  const necroMinionMaxHp = 2 + Math.floor(lv / 2); // 2 -> 4 hits each minion can tank for Necromancer!
  const necroMinionHpPct = 0.008 + lv * 0.002; // 0.8% -> 1.8% Monster Max HP per minion strike (0.5x on Stage Bosses)
  const necroMinionBaseMul = 0.65 + lv * 0.12; // 65% -> 125% of hero atk per minion strike

  let desc = '';
  if (heroClass === 'knight') {
    desc = `ทุกคำที่ 5 ฟาดดาบแสงแรง x${knightSmiteMul.toFixed(2).replace(/0$/, '')} (+${Math.round(knightSmiteHpPct * 100)}% เลือดบอส) ผลักเกจ 30% และฟื้นโล่ +1 • กันตีสะท้อน ${Math.round(knightReflectNormal * 100)}% (${(knightReflectBoss * 100).toFixed(1).replace(/\.0$/, '')}% บอสใหญ่)`;
  } else if (heroClass === 'swordsman') {
    desc = `ทุกคำที่ 4 ปล่อยคลื่นดาบคู่แรง x${samuraiDoubleMul.toFixed(2).replace(/0$/, '')} (+${Math.round(samuraiMaxHpPct * 100)}% เลือดบอส) ทะลุข้ามชั้น • เลือดไหล ${(samuraiBleedHpPct * 100).toFixed(1).replace(/\.0$/, '')}%/วิ • ประหาร <${Math.round(samuraiExecutePct * 100)}%`;
  } else if (heroClass === 'archer') {
    desc = `โอกาส ${Math.round(archerTwinChance * 100)}% (100% ทุกคำที่ 5) ยิงศรแฝดแรง +${Math.round(archerTwinDmgMul * 100)}% และคอมโบ +2 • คอมโบ 15x+ เจาะเกราะ +${(archerPiercePct * 100).toFixed(1).replace(/\.0$/, '')}% HP`;
  } else if (heroClass === 'mage') {
    desc = `คำทองเรียกอุกกาบาตแรง x${mageMeteorMul.toFixed(2).replace(/0$/, '')} สตั้น 1.8 วิ + เผาไหม้ ${Math.round(mageBurnRatio * 100)}% ดาเมจ/วิ นาน 4 วิ`;
  } else if (heroClass === 'berserker') {
    desc = `หัวใจหายตีแรงขึ้น +${Math.round(berserkerRagePerMissingHp * 100)}%/ดวง • ทุกคำที่ 4 ฟาดขวานคลั่ง x${berserkerSlamMul.toFixed(2).replace(/0$/, '')} (+${Math.round(berserkerSlamHpPct * 100)}% เลือดบอส) + โอกาส ${Math.round(berserkerHealChance * 100)}% ดูดเลือด +1 หัวใจ`;
  } else if (heroClass === 'necromancer') {
    desc = `ฆ่ามอนได้จะปลุกอัศวินเงา (สูงสุด ${necroMaxMinions} ตน • เลือด ${necroMinionMaxHp} ดวง/ตน) ยืนข้างตัว พุ่งฟันบอสแยกคูลดาวน์ (+${(necroMinionHpPct * 100).toFixed(1).replace(/\.0$/, '')}% เลือดมอน) และรับดาเมจแทนแม่มด!`;
  } else {
    desc = `ทุกคำที่ 4 ปามีดคุไน 3 เล่มการันตีคริ x${assassinShadowMul.toFixed(2).replace(/0$/, '')} (+${Math.round(assassinShadowHpPct * 100)}% เลือดบอส) และปล้นทองทันที • แรงคริ +${assassinCritBonus.toFixed(2)}x • ทองปราบมอน +${Math.round(assassinKillGoldBonus * 100)}%`;
  }

  return {
    lv,
    knightReflectNormal,
    knightReflectBoss,
    knightShieldEveryFloors,
    knightSmiteMul,
    knightSmiteHpPct,
    samuraiDoubleMul,
    samuraiMaxHpPct,
    samuraiBleedHpPct,
    samuraiExecutePct,
    archerTwinChance,
    archerTwinDmgMul,
    archerPiercePct,
    mageMeteorMul,
    mageBurnRatio,
    assassinCritBonus,
    assassinKillGoldBonus,
    assassinShadowMul,
    assassinShadowHpPct,
    berserkerRagePerMissingHp,
    berserkerSlamMul,
    berserkerSlamHpPct,
    berserkerHealChance,
    necroMaxMinions,
    necroMinionMaxHp,
    necroMinionHpPct,
    necroMinionBaseMul,
    desc
  };
}

export type SkillsByHero = Record<HeroClassId, PermanentSkills>;

export function createDefaultSkillsByHero(): SkillsByHero {
  return {
    knight: { ...DEFAULT_SKILLS },
    swordsman: { ...DEFAULT_SKILLS },
    archer: { ...DEFAULT_SKILLS },
    mage: { ...DEFAULT_SKILLS },
    assassin: { ...DEFAULT_SKILLS },
    berserker: { ...DEFAULT_SKILLS },
    necromancer: { ...DEFAULT_SKILLS }
  };
}

export interface HeroSkillMeta {
  key: SkillKey;
  name: string;
  maxLevel: number | null;
  atkPerLv?: number;
  critChancePerLv?: number;
  critDmgPerLv?: number;
  slowPerLv?: number;
  greedPerLv?: number;
  comboPerLv?: number;
  comboCapPerLv?: number;
  goldenPerLv?: number;
  stunPushPerLv?: number;
  iconBg: string;
  pipColor: string;
  formatDesc: (ctx: {
    atkMul: number;
    critChance: number;
    critDmgMul: number;
    goldMul: number;
    goldenChance: number;
    stunPushbackPct: number;
    comboMaxMul: number;
    playerMaxHp: number;
    totalStartShields: number;
  }) => string;
}

export const HERO_SKILL_TREES: Record<HeroClassId, HeroSkillMeta[]> = {
  knight: [
    { key: 'atk', name: 'คมดาบอัศวิน', maxLevel: null, atkPerLv: 0.18, iconBg: 'bg-rose-500', pipColor: 'bg-rose-500', formatDesc: (c) => `ดาเมจ +18%/เวล (ตอนนี้ x${c.atkMul.toFixed(2)})` },
    { key: 'crit', name: 'จิตวิญญาณผู้กล้า', maxLevel: 8, critChancePerLv: 0.06, critDmgPerLv: 0.15, iconBg: 'bg-amber-500', pipColor: 'bg-amber-400', formatDesc: (c) => `คริ ${Math.round(c.critChance * 100)}% • x${c.critDmgMul.toFixed(2)}` },
    { key: 'startShield', name: 'โล่ศักดิ์สิทธิ์', maxLevel: 6, iconBg: 'bg-indigo-500', pipColor: 'bg-indigo-500', formatDesc: (c) => `เริ่มพร้อมโล่กันตี ${c.totalStartShields} ครั้ง (+1/เวล)` },
    { key: 'maxHp', name: 'กายาเหล็กกล้า', maxLevel: 7, iconBg: 'bg-red-500', pipColor: 'bg-red-500', formatDesc: (c) => `หัวใจเริ่มต้น +1/เวล (ตอนนี้ ${c.playerMaxHp} ดวง)` },
    { key: 'comboMaster', name: 'ท่วงท่าต่อเนื่อง', maxLevel: 7, comboPerLv: 0.15, comboCapPerLv: 0.2, iconBg: 'bg-orange-500', pipColor: 'bg-orange-500', formatDesc: (c) => `คอมโบแรง +15%/เวล (สูงสุด x${c.comboMaxMul.toFixed(1)})` },
    { key: 'stunPower', name: 'กระแทกโล่สตั้น', maxLevel: 6, goldenPerLv: 0.03, stunPushPerLv: 5, iconBg: 'bg-violet-600', pipColor: 'bg-violet-500', formatDesc: (c) => `คำทอง ${Math.round(c.goldenChance * 100)}% • ผลักเกจ ${c.stunPushbackPct}%` },
    { key: 'slow', name: 'แรงกดดันเกราะหนัก', maxLevel: 8, slowPerLv: 0.08, iconBg: 'bg-sky-500', pipColor: 'bg-sky-500', formatDesc: () => 'บอสชาร์จช้าลง +8% ต่อเลเวล' },
    { key: 'greed', name: 'เหรียญตราเกียรติยศ', maxLevel: 15, greedPerLv: 0.2, iconBg: 'bg-emerald-500', pipColor: 'bg-emerald-500', formatDesc: (c) => `เงินดรอป +20%/เวล (ตอนนี้ x${c.goldMul.toFixed(1)})` }
  ],
  swordsman: [
    { key: 'atk', name: 'วิถีดาบผ่าพิภพ', maxLevel: null, atkPerLv: 0.22, iconBg: 'bg-rose-600', pipColor: 'bg-rose-600', formatDesc: (c) => `ดาเมจหนัก +22%/เวล (ตอนนี้ x${c.atkMul.toFixed(2)})` },
    { key: 'crit', name: 'คมดาบสังหาร', maxLevel: 10, critChancePerLv: 0.06, critDmgPerLv: 0.18, iconBg: 'bg-amber-500', pipColor: 'bg-amber-400', formatDesc: (c) => `คริ ${Math.round(c.critChance * 100)}% • แรง x${c.critDmgMul.toFixed(2)}` },
    { key: 'comboMaster', name: 'เพลงดาบไร้พ่าย', maxLevel: 9, comboPerLv: 0.18, comboCapPerLv: 0.25, iconBg: 'bg-orange-600', pipColor: 'bg-orange-500', formatDesc: (c) => `คอมโบแรง +18%/เวล (สูงสุด x${c.comboMaxMul.toFixed(1)})` },
    { key: 'stunPower', name: 'คลื่นดาบกระแทก', maxLevel: 5, goldenPerLv: 0.03, stunPushPerLv: 5, iconBg: 'bg-violet-600', pipColor: 'bg-violet-500', formatDesc: (c) => `คำทอง ${Math.round(c.goldenChance * 100)}% • ผลักเกจ ${c.stunPushbackPct}%` },
    { key: 'slow', name: 'จิตสังหารกดดัน', maxLevel: 6, slowPerLv: 0.08, iconBg: 'bg-sky-500', pipColor: 'bg-sky-500', formatDesc: () => 'บอสชาร์จช้าลง +8% ต่อเลเวล' },
    { key: 'greed', name: 'ค่าหัวจอมดาบ', maxLevel: 15, greedPerLv: 0.2, iconBg: 'bg-emerald-500', pipColor: 'bg-emerald-500', formatDesc: (c) => `เงินดรอป +20%/เวล (ตอนนี้ x${c.goldMul.toFixed(1)})` },
    { key: 'startShield', name: 'เกราะป้องปัด', maxLevel: 3, iconBg: 'bg-indigo-500', pipColor: 'bg-indigo-500', formatDesc: (c) => `เริ่มพร้อมโล่กันตี ${c.totalStartShields} ครั้ง` },
    { key: 'maxHp', name: 'ความอึดนักรบ', maxLevel: 5, iconBg: 'bg-red-500', pipColor: 'bg-red-500', formatDesc: (c) => `หัวใจเริ่มต้น +1/เวล (ตอนนี้ ${c.playerMaxHp} ดวง)` }
  ],
  archer: [
    { key: 'atk', name: 'ลูกธนูทะลุเกราะ', maxLevel: null, atkPerLv: 0.17, iconBg: 'bg-emerald-600', pipColor: 'bg-emerald-600', formatDesc: (c) => `ดาเมจ +17%/เวล (ตอนนี้ x${c.atkMul.toFixed(2)})` },
    { key: 'comboMaster', name: 'ยิงรัวต่อเนื่อง', maxLevel: 10, comboPerLv: 0.2, comboCapPerLv: 0.3, iconBg: 'bg-orange-500', pipColor: 'bg-orange-500', formatDesc: (c) => `คอมโบแรง +20%/เวล (สูงสุด x${c.comboMaxMul.toFixed(1)})` },
    { key: 'crit', name: 'สายตาเหยี่ยว', maxLevel: 11, critChancePerLv: 0.07, critDmgPerLv: 0.14, iconBg: 'bg-amber-500', pipColor: 'bg-amber-400', formatDesc: (c) => `โอกาสคริ ${Math.round(c.critChance * 100)}% • x${c.critDmgMul.toFixed(2)}` },
    { key: 'slow', name: 'ศรตรึงขา', maxLevel: 10, slowPerLv: 0.1, iconBg: 'bg-sky-500', pipColor: 'bg-sky-500', formatDesc: () => 'บอสชาร์จช้าลง +10% ต่อเลเวล' },
    { key: 'stunPower', name: 'ศรสะกดวิญญาณ', maxLevel: 6, goldenPerLv: 0.03, stunPushPerLv: 5, iconBg: 'bg-violet-600', pipColor: 'bg-violet-500', formatDesc: (c) => `คำทอง ${Math.round(c.goldenChance * 100)}% • ผลักเกจ ${c.stunPushbackPct}%` },
    { key: 'greed', name: 'นักล่าสมบัติ', maxLevel: 15, greedPerLv: 0.22, iconBg: 'bg-teal-500', pipColor: 'bg-teal-500', formatDesc: (c) => `เงินดรอป +22%/เวล (ตอนนี้ x${c.goldMul.toFixed(1)})` },
    { key: 'startShield', name: 'ผ้าคลุมหลบหลีก', maxLevel: 4, iconBg: 'bg-indigo-500', pipColor: 'bg-indigo-500', formatDesc: (c) => `หลบกันตีเริ่มต้น ${c.totalStartShields} ครั้ง` },
    { key: 'maxHp', name: 'หัวใจนักผจญภัย', maxLevel: 4, iconBg: 'bg-red-500', pipColor: 'bg-red-500', formatDesc: (c) => `หัวใจเริ่มต้น +1/เวล (ตอนนี้ ${c.playerMaxHp} ดวง)` }
  ],
  mage: [
    { key: 'stunPower', name: 'มหาเวทหยุดเวลา', maxLevel: 9, goldenPerLv: 0.04, stunPushPerLv: 6, iconBg: 'bg-violet-600', pipColor: 'bg-violet-500', formatDesc: (c) => `คำทอง ${Math.round(c.goldenChance * 100)}% • ผลักเกจ ${c.stunPushbackPct}%` },
    { key: 'slow', name: 'คำสาปเหมันต์', maxLevel: 10, slowPerLv: 0.11, iconBg: 'bg-sky-500', pipColor: 'bg-sky-500', formatDesc: () => 'บอสชาร์จช้าลง +11% ต่อเลเวล' },
    { key: 'atk', name: 'ศาสตราเวทมนตร์', maxLevel: null, atkPerLv: 0.19, iconBg: 'bg-fuchsia-600', pipColor: 'bg-fuchsia-500', formatDesc: (c) => `ดาเมจเวท +19%/เวล (ตอนนี้ x${c.atkMul.toFixed(2)})` },
    { key: 'crit', name: 'ระเบิดมานา', maxLevel: 8, critChancePerLv: 0.06, critDmgPerLv: 0.16, iconBg: 'bg-amber-500', pipColor: 'bg-amber-400', formatDesc: (c) => `คริ ${Math.round(c.critChance * 100)}% • x${c.critDmgMul.toFixed(2)}` },
    { key: 'comboMaster', name: 'ร่ายเวทต่อเนื่อง', maxLevel: 7, comboPerLv: 0.15, comboCapPerLv: 0.2, iconBg: 'bg-orange-500', pipColor: 'bg-orange-500', formatDesc: (c) => `คอมโบแรง +15%/เวล (สูงสุด x${c.comboMaxMul.toFixed(1)})` },
    { key: 'greed', name: 'แปรธาตุทองคำ', maxLevel: 15, greedPerLv: 0.2, iconBg: 'bg-emerald-500', pipColor: 'bg-emerald-500', formatDesc: (c) => `เงินดรอป +20%/เวล (ตอนนี้ x${c.goldMul.toFixed(1)})` },
    { key: 'startShield', name: 'บาเรียมานา', maxLevel: 5, iconBg: 'bg-indigo-500', pipColor: 'bg-indigo-500', formatDesc: (c) => `เกราะมานาเริ่มต้น ${c.totalStartShields} ครั้ง` },
    { key: 'maxHp', name: 'พรแห่งดวงดาว', maxLevel: 4, iconBg: 'bg-red-500', pipColor: 'bg-red-500', formatDesc: (c) => `หัวใจเริ่มต้น +1/เวล (ตอนนี้ ${c.playerMaxHp} ดวง)` }
  ],
  assassin: [
    { key: 'crit', name: 'จุดตายสังหาร', maxLevel: 12, critChancePerLv: 0.07, critDmgPerLv: 0.22, iconBg: 'bg-amber-500', pipColor: 'bg-amber-400', formatDesc: (c) => `คริ ${Math.round(c.critChance * 100)}% • แรง x${c.critDmgMul.toFixed(2)}` },
    { key: 'atk', name: 'มีดอาบยาพิษ', maxLevel: null, atkPerLv: 0.18, iconBg: 'bg-cyan-600', pipColor: 'bg-cyan-600', formatDesc: (c) => `ดาเมจ +18%/เวล (ตอนนี้ x${c.atkMul.toFixed(2)})` },
    { key: 'comboMaster', name: 'เงาซ้อนเร้น', maxLevel: 10, comboPerLv: 0.2, comboCapPerLv: 0.28, iconBg: 'bg-orange-500', pipColor: 'bg-orange-500', formatDesc: (c) => `คอมโบแรง +20%/เวล (สูงสุด x${c.comboMaxMul.toFixed(1)})` },
    { key: 'stunPower', name: 'ระเบิดควันสตั้น', maxLevel: 6, goldenPerLv: 0.03, stunPushPerLv: 5, iconBg: 'bg-violet-600', pipColor: 'bg-violet-500', formatDesc: (c) => `คำทอง ${Math.round(c.goldenChance * 100)}% • ผลักเกจ ${c.stunPushbackPct}%` },
    { key: 'slow', name: 'พิษชะลอประสาท', maxLevel: 8, slowPerLv: 0.09, iconBg: 'bg-sky-500', pipColor: 'bg-sky-500', formatDesc: () => 'บอสชาร์จช้าลง +9% ต่อเลเวล' },
    { key: 'greed', name: 'โจรปล้นคลัง', maxLevel: 15, greedPerLv: 0.25, iconBg: 'bg-emerald-500', pipColor: 'bg-emerald-500', formatDesc: (c) => `เงินดรอป +25%/เวล (ตอนนี้ x${c.goldMul.toFixed(1)})` },
    { key: 'startShield', name: 'ร่างแยกเงา', maxLevel: 4, iconBg: 'bg-indigo-500', pipColor: 'bg-indigo-500', formatDesc: (c) => `ร่างแยกกันตี ${c.totalStartShields} ครั้ง` },
    { key: 'maxHp', name: 'กายาว่องไว', maxLevel: 4, iconBg: 'bg-red-500', pipColor: 'bg-red-500', formatDesc: (c) => `หัวใจเริ่มต้น +1/เวล (ตอนนี้ ${c.playerMaxHp} ดวง)` }
  ],
  berserker: [
    { key: 'atk', name: 'ขวานเพลิงคลั่ง', maxLevel: null, atkPerLv: 0.21, iconBg: 'bg-orange-600', pipColor: 'bg-orange-600', formatDesc: (c) => `ดาเมจขวาน +21%/เวล (ตอนนี้ x${c.atkMul.toFixed(2)})` },
    { key: 'maxHp', name: 'โลหิตยักษ์', maxLevel: 7, iconBg: 'bg-red-600', pipColor: 'bg-red-600', formatDesc: (c) => `หัวใจเริ่มต้น +1/เวล (ตอนนี้ ${c.playerMaxHp} ดวง)` },
    { key: 'crit', name: 'โทสะระเบิด', maxLevel: 9, critChancePerLv: 0.06, critDmgPerLv: 0.18, iconBg: 'bg-amber-500', pipColor: 'bg-amber-400', formatDesc: (c) => `คริ ${Math.round(c.critChance * 100)}% • แรง x${c.critDmgMul.toFixed(2)}` },
    { key: 'comboMaster', name: 'บ้าคลั่งไม่หยุด', maxLevel: 9, comboPerLv: 0.18, comboCapPerLv: 0.24, iconBg: 'bg-rose-600', pipColor: 'bg-rose-500', formatDesc: (c) => `คอมโบแรง +18%/เวล (สูงสุด x${c.comboMaxMul.toFixed(1)})` },
    { key: 'stunPower', name: 'คำรามสะเทือน', maxLevel: 6, goldenPerLv: 0.03, stunPushPerLv: 5, iconBg: 'bg-violet-600', pipColor: 'bg-violet-500', formatDesc: (c) => `คำทอง ${Math.round(c.goldenChance * 100)}% • ผลักเกจ ${c.stunPushbackPct}%` },
    { key: 'slow', name: 'แรงข่มขวัญ', maxLevel: 7, slowPerLv: 0.08, iconBg: 'bg-sky-500', pipColor: 'bg-sky-500', formatDesc: () => 'บอสชาร์จช้าลง +8% ต่อเลเวล' },
    { key: 'greed', name: 'ชิงทรัพย์ศึก', maxLevel: 15, greedPerLv: 0.2, iconBg: 'bg-emerald-500', pipColor: 'bg-emerald-500', formatDesc: (c) => `เงินดรอป +20%/เวล (ตอนนี้ x${c.goldMul.toFixed(1)})` },
    { key: 'startShield', name: 'เกราะหนังอสูร', maxLevel: 4, iconBg: 'bg-indigo-500', pipColor: 'bg-indigo-500', formatDesc: (c) => `เกราะกันตีเริ่มต้น ${c.totalStartShields} ครั้ง` }
  ],
  necromancer: [
    { key: 'atk', name: 'ศาสตร์มรณะ', maxLevel: null, atkPerLv: 0.19, iconBg: 'bg-emerald-700', pipColor: 'bg-emerald-600', formatDesc: (c) => `พลังวิญญาณ +19%/เวล (ตอนนี้ x${c.atkMul.toFixed(2)})` },
    { key: 'stunPower', name: 'พันธนาการวิญญาณ', maxLevel: 8, goldenPerLv: 0.04, stunPushPerLv: 6, iconBg: 'bg-violet-600', pipColor: 'bg-violet-500', formatDesc: (c) => `คำทอง ${Math.round(c.goldenChance * 100)}% • ผลักเกจ ${c.stunPushbackPct}%` },
    { key: 'slow', name: 'หมอกความตาย', maxLevel: 9, slowPerLv: 0.1, iconBg: 'bg-sky-500', pipColor: 'bg-sky-500', formatDesc: () => 'บอสชาร์จช้าลง +10% ต่อเลเวล' },
    { key: 'comboMaster', name: 'พิธีกรรมต่อเนื่อง', maxLevel: 8, comboPerLv: 0.17, comboCapPerLv: 0.22, iconBg: 'bg-orange-500', pipColor: 'bg-orange-500', formatDesc: (c) => `คอมโบแรง +17%/เวล (สูงสุด x${c.comboMaxMul.toFixed(1)})` },
    { key: 'crit', name: 'คำสาปปลิดชีพ', maxLevel: 8, critChancePerLv: 0.06, critDmgPerLv: 0.16, iconBg: 'bg-amber-500', pipColor: 'bg-amber-400', formatDesc: (c) => `คริ ${Math.round(c.critChance * 100)}% • x${c.critDmgMul.toFixed(2)}` },
    { key: 'greed', name: 'เก็บเกี่ยววิญญาณ', maxLevel: 15, greedPerLv: 0.22, iconBg: 'bg-teal-600', pipColor: 'bg-teal-500', formatDesc: (c) => `เงินดรอป +22%/เวล (ตอนนี้ x${c.goldMul.toFixed(1)})` },
    { key: 'startShield', name: 'เกราะกระดูก', maxLevel: 5, iconBg: 'bg-indigo-500', pipColor: 'bg-indigo-500', formatDesc: (c) => `เกราะกระดูกเริ่มต้น ${c.totalStartShields} ครั้ง` },
    { key: 'maxHp', name: 'ภาชนะวิญญาณ', maxLevel: 4, iconBg: 'bg-red-500', pipColor: 'bg-red-500', formatDesc: (c) => `หัวใจเริ่มต้น +1/เวล (ตอนนี้ ${c.playerMaxHp} ดวง)` }
  ]
};

export function getHeroSkillMeta(heroClass: HeroClassId, key: SkillKey): HeroSkillMeta {
  if (key === 'passive') {
    const heroCfg = getHeroClassConfig(heroClass);
    return {
      key: 'passive',
      name: heroCfg.passiveName,
      maxLevel: PASSIVE_MAX_LEVEL,
      iconBg: 'bg-amber-500',
      pipColor: 'bg-amber-500',
      formatDesc: () => heroCfg.passiveDesc
    };
  }
  const list = HERO_SKILL_TREES[heroClass] ?? HERO_SKILL_TREES.knight;
  return list.find((s) => s.key === key) ?? list[0];
}

export function getSkillUpgradeCost(key: SkillKey, level: number): number {
  const lv = Math.max(0, Math.floor(level));
  switch (key) {
    case 'atk':
      return Math.round(60 + lv * 60 + Math.pow(lv, 2.75) * 14);
    case 'crit':
      return Math.round(90 * Math.pow(1.68, lv));
    case 'slow':
      return Math.round(100 * Math.pow(1.72, lv));
    case 'greed':
      return Math.round(120 * Math.pow(1.62, lv));
    case 'startShield':
      return Math.round(180 * Math.pow(2.15, lv));
    case 'maxHp':
      return Math.round(140 * Math.pow(1.9, lv));
    case 'comboMaster':
      return Math.round(120 * Math.pow(1.72, lv));
    case 'stunPower':
      return Math.round(140 * Math.pow(1.8, lv));
    case 'passive':
      return Math.round(2000 * Math.pow(2.35, lv));
  }
}

export function calculateOldFlatSkillsRefund(oldSkills: Record<string, unknown> | null | undefined): number {
  if (!oldSkills || typeof oldSkills !== 'object') return 0;
  const keys: SkillKey[] = ['atk', 'crit', 'slow', 'greed', 'startShield', 'maxHp', 'comboMaster', 'stunPower'];
  let totalRefund = 0;
  for (const key of keys) {
    const lv = Math.max(0, Math.min(500, Math.floor(Number(oldSkills[key]) || 0)));
    for (let i = 0; i < lv; i++) {
      totalRefund += getSkillUpgradeCost(key, i);
    }
  }
  return totalRefund;
}

/* ================= ENDLESS MODE: BLESSINGS & MODIFIERS ================= */

export type EndlessBlessingId =
  | 'berserk_dmg'
  | 'golden_fortune'
  | 'aegis_restore'
  | 'eagle_crit'
  | 'time_freeze'
  | 'golden_storm';

export interface EndlessBlessing {
  id: EndlessBlessingId;
  name: string;
  tag: string;
  desc: string;
  accentBg: string;
  iconType: 'sword' | 'coin' | 'heart' | 'crit' | 'slow' | 'stun';
}

export const ENDLESS_BLESSINGS: EndlessBlessing[] = [
  {
    id: 'berserk_dmg',
    name: 'ดาบคลั่งไร้ขีดจำกัด',
    tag: 'โจมตี +35%',
    desc: 'เพิ่มดาเมจทั้งหมดในรอบนี้ +35% ทับซ้อนได้ไม่จำกัด',
    accentBg: 'bg-rose-600',
    iconType: 'sword'
  },
  {
    id: 'golden_fortune',
    name: 'ขุมทรัพย์ทองคำ',
    tag: 'เงิน +60%',
    desc: 'เพิ่มเงินดรอปจากมอนสเตอร์และบอส +60% ตลอดรอบนี้',
    accentBg: 'bg-emerald-600',
    iconType: 'coin'
  },
  {
    id: 'aegis_restore',
    name: 'ฟื้นฟูพลังศักดิ์สิทธิ์',
    tag: '+2 หัวใจ • +2 โล่',
    desc: 'ฟื้นฟูหัวใจ +2 ดวง และเพิ่มโล่ป้องกันทันที +2 ครั้ง',
    accentBg: 'bg-indigo-600',
    iconType: 'heart'
  },
  {
    id: 'eagle_crit',
    name: 'เนตรคริติคอล',
    tag: 'คริ +15% • แรง +0.5x',
    desc: 'เพิ่มโอกาสคริติคอล +15% และเพิ่มตัวคูณแรงคริ +0.50x',
    accentBg: 'bg-amber-500',
    iconType: 'crit'
  },
  {
    id: 'time_freeze',
    name: 'มนตราแช่แข็งเวลา',
    tag: 'บอสช้าลง +20%',
    desc: 'ทำให้บอสทุกตัวในรอบนี้ชาร์จโจมตีช้าลงอีก +20%',
    accentBg: 'bg-sky-600',
    iconType: 'slow'
  },
  {
    id: 'golden_storm',
    name: 'พายุคำทองคำ',
    tag: 'คำทอง +12%',
    desc: 'เพิ่มโอกาสออกคำทองสตั้น +12% และผลักเกจบอสแรงขึ้น',
    accentBg: 'bg-violet-600',
    iconType: 'stun'
  }
];

export function pickRandomEndlessBlessings(count: number = 3): EndlessBlessing[] {
  const pool = [...ENDLESS_BLESSINGS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

export interface EndlessModifier {
  id: string;
  name: string;
  desc: string;
  badgeClass: string;
  bossSpeedMul: number; // <1 = faster boss, >1 = slower boss
  goldMul: number;
  expMul: number;
  playerDmgMul: number;
  goldenBonus: number;
}

const ENDLESS_MODIFIERS: EndlessModifier[] = [
  {
    id: 'haste',
    name: 'คลั่งความเร็ว',
    desc: 'บอสชาร์จไวขึ้น 15% • เงิน x1.5',
    badgeClass: 'bg-rose-600 text-white',
    bossSpeedMul: 0.85,
    goldMul: 1.5,
    expMul: 1.25,
    playerDmgMul: 1.0,
    goldenBonus: 0
  },
  {
    id: 'gilded',
    name: 'คลังสมบัติทองคำ',
    desc: 'เงิน x1.8 • คำทอง +5%',
    badgeClass: 'bg-amber-500 text-amber-950',
    bossSpeedMul: 0.95,
    goldMul: 1.8,
    expMul: 1.5,
    playerDmgMul: 1.0,
    goldenBonus: 0.05
  },
  {
    id: 'golden_rain',
    name: 'พายุคำทอง',
    desc: 'คำทอง +15% • บอสชาร์จไวขึ้น 10% • เงิน x1.4',
    badgeClass: 'bg-violet-600 text-white',
    bossSpeedMul: 0.9,
    goldMul: 1.4,
    expMul: 1.3,
    playerDmgMul: 1.0,
    goldenBonus: 0.15
  },
  {
    id: 'frenzy',
    name: 'เดือดไร้ขีดจำกัด',
    desc: 'ผู้เล่นตีแรง +25% • บอสไว 12% • เงิน x2.0',
    badgeClass: 'bg-fuchsia-600 text-white',
    bossSpeedMul: 0.88,
    goldMul: 2.0,
    expMul: 1.6,
    playerDmgMul: 1.25,
    goldenBonus: 0.04
  }
];

export function getEndlessModifierForFloor(floor: number): EndlessModifier | null {
  if (floor <= 120) return null;
  const endlessStage = Math.floor((floor - 121) / 10);
  return ENDLESS_MODIFIERS[endlessStage % ENDLESS_MODIFIERS.length];
}

export function getEndlessDepthBonusMul(floor: number): { goldMul: number; expMul: number } {
  if (floor <= 120) return { goldMul: 1, expMul: 1 };
  const depthStages = Math.floor((floor - 121) / 10); // 0 at 121-130, 1 at 131-140...
  return {
    goldMul: 1.5 + depthStages * 0.25,
    expMul: 1.25 + depthStages * 0.2
  };
}

export const MAX_WARP_FLOOR = 121; // Stage 1..12 (floors 1..111) + Endless entry (floor 121); capped at 120 cleared!

