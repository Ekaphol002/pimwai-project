"use client";

import React, { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Flame,
  Zap,
  Volume2,
  VolumeX,
  RefreshCw,
  Keyboard as KeyboardIcon,
  CheckCircle2,
  Swords,
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import Keyboard from '@/components/Keyboard/Keyboard';
import PracticeResultModal from '@/components/PracticeResultModal/PracticeResultModal';
import ArenaBackdrop, { getGroundStyleForTier, getBiomeName } from '@/app/(practice)/games/boss-tower/ArenaBackdrop';
import PixelKnight from '@/app/(practice)/games/boss-tower/PixelKnight';
import BossAvatar from '@/app/(practice)/games/boss-tower/BossAvatar';
import {
  getBossForFloor,
  playRpgSfx,
} from '@/app/(practice)/games/boss-tower/bossData';
import {
  reverseThaiKeyMap,
  thaiShiftKeyDisplayMap,
  leftHandKeys,
  rightHandKeys,
  resolveThaiKeyWithCapsLock,
} from '@/lib/keyMaps';
import { soundManager } from '@/lib/soundEffects';
import { KeystrokeAntiCheat } from '@/lib/antiCheat';
import {
  getGuestLessonMetaForSave,
  recordGuestLessonResult,
  computeGuestDailyQuests,
  type GuestDailyQuestItem,
} from '@/lib/guestProgress';

const LESSON_GAME_KB_KEY = 'pimwai_lesson_game_show_kb_v1';
const LESSON_GAME_SFX_KEY = 'pimwai_lesson_rpg_sfx_v1';
const WORDS_PER_ROW = 6;
const CHARS_PER_ROW = 8;

type XpBreakdown = {
  base: number;
  quest: number;
  wpm: number;
  grinder: number;
  firstWin: number;
};

interface FloatingDmg {
  id: number;
  text: string;
  isCrit: boolean;
  isMiss?: boolean;
  xOffset: number;
}

function toStandardDisplayOrder(text: string): string {
  return text.replace(/(\u0E33)([\u0E48-\u0E4B])/g, '$2$1');
}

function renderThaiWordWithColors(
  word: string,
  currentTypedLen: number,
  currentBuffer: string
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
      if (currentCluster) clusters.push(currentCluster);
      currentClusterChars = [char];
      currentCluster = {
        base: { char, index: cIdx },
        marks: [],
        fullClusterText: char,
      };
    }
  });
  if (currentCluster) clusters.push(currentCluster);

  const getColor = (index: number, char: string) => {
    const isTyped = index < currentTypedLen;
    const isCharCorrect = isTyped && currentBuffer[index] === char;
    if (isTyped) {
      return isCharCorrect ? 'text-gray-800' : 'text-red-500';
    }
    return 'text-gray-300';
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

    // 2+ marks
    return (
      <span key={clIdx} className="relative inline-block align-baseline select-none">
        <span className={allColors[allColors.length - 1]}>{displayClusterText}</span>
        <span className={`absolute left-0 top-0 pointer-events-none select-none ${allColors[0]}`}>
          {cluster.base.char}
        </span>
      </span>
    );
  });
}

function reorderThaiChars(chars: string[]): string[] {
  const LOWER_VOWELS = 'ฺุู';
  const UPPER_VOWELS = 'ิีึืั็';
  const TONES = '่้๊๋์';

  const result: string[] = [];
  let i = 0;
  while (i < chars.length) {
    const char = chars[i];
    if (!LOWER_VOWELS.includes(char) && !UPPER_VOWELS.includes(char) && !TONES.includes(char)) {
      result.push(char);
      i++;
      const upperVowels: string[] = [];
      const lowerVowels: string[] = [];
      const tones: string[] = [];
      while (i < chars.length) {
        const nextChar = chars[i];
        if (LOWER_VOWELS.includes(nextChar)) {
          lowerVowels.push(nextChar);
          i++;
        } else if (UPPER_VOWELS.includes(nextChar)) {
          upperVowels.push(nextChar);
          i++;
        } else if (TONES.includes(nextChar)) {
          tones.push(nextChar);
          i++;
        } else {
          break;
        }
      }
      result.push(...lowerVowels, ...upperVowels, ...tones);
    } else {
      result.push(char);
      i++;
    }
  }
  return result;
}

function buildLessonTokens(initialText: string, mode: string): string[] {
  const trimmed = (initialText || '').trim();
  if (!trimmed) return [];

  if (mode === 'character') {
    const baseTokens = trimmed.split(/\s+/).filter(Boolean);
    if (baseTokens.length === 0) return [];
    const expanded = [...baseTokens];
    while (expanded.length < 32) {
      expanded.push(...baseTokens);
    }
    return expanded.slice(0, Math.max(32, baseTokens.length));
  }

  const rawWords = trimmed.split(/\s+/).filter(Boolean);
  if (rawWords.length === 0) return [];
  const len = trimmed.length;
  const repeatCount = len < 60 ? 3 : len <= 120 ? 2 : 1;
  const expanded: string[] = [];
  for (let r = 0; r < repeatCount; r++) {
    expanded.push(...rawWords);
  }
  return expanded.map((w) => reorderThaiChars(w.split('')).join(''));
}

interface PracticeModeBossGameProps {
  initialText: string;
  subLessonId: string;
  subLessonMode: string; // 'character' | 'word'
  nextUrl?: string;
  stageFloor?: number;
  isStageBoss?: boolean;
}

export default function PracticeModeBossGame({
  initialText,
  subLessonId,
  subLessonMode,
  nextUrl,
  stageFloor = 1,
  isStageBoss = false,
}: PracticeModeBossGameProps) {
  const router = useRouter();
  const isCharMode = subLessonMode === 'character';
  const rowSize = isCharMode ? CHARS_PER_ROW : WORDS_PER_ROW;

  const tokens = useMemo(() => buildLessonTokens(initialText, subLessonMode), [initialText, subLessonMode]);
  const totalTokens = Math.max(1, tokens.length);
  const totalCharsAll = useMemo(
    () => Math.max(1, tokens.reduce((sum, t) => sum + t.length, 0)),
    [tokens]
  );

  // Settings
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [showKeyboard, setShowKeyboard] = useState(true);

  // Boss-Tower-style word checking state
  const [tokenIndex, setTokenIndex] = useState(0);
  const [inputBuffer, setInputBuffer] = useState('');
  const [rowStatus, setRowStatus] = useState<Array<'correct' | 'wrong'>>([]);
  const [typedWordsHistory, setTypedWordsHistory] = useState<string[]>([]);
  const [isTyping, setIsTyping] = useState(false);

  // Stats
  const [combo, setCombo] = useState(0);
  const [correctCharsTotal, setCorrectCharsTotal] = useState(0);
  const [totalErrors, setTotalErrors] = useState(0);
  const [problemKeys, setProblemKeys] = useState<Record<string, number>>({});
  const [startTime, setStartTime] = useState<number | null>(null);
  const [liveWpm, setLiveWpm] = useState(0);

  // Virtual Keyboard highlights
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);

  // Pure Hit-to-Kill RPG Visual State (Knight only)
  const [isDashing, setIsDashing] = useState(false);
  const [isCritSlash, setIsCritSlash] = useState(false);
  const [isMissing, setIsMissing] = useState(false);
  const [bossHit, setBossHit] = useState(false);
  const [bossDodging, setBossDodging] = useState(false);
  const [bossDefeatedAnim, setBossDefeatedAnim] = useState(false);
  const [floatingDmgs, setFloatingDmgs] = useState<FloatingDmg[]>([]);

  // Outcome State
  const [isFinished, setIsFinished] = useState(false);
  const [finalWPM, setFinalWPM] = useState(0);
  const [finalAcc, setFinalAcc] = useState(0);
  const [finalStars, setFinalStars] = useState(0);
  const [finalTime, setFinalTime] = useState('0:00');
  const [earnedXP, setEarnedXP] = useState(0);
  const [xpBreakdown, setXpBreakdown] = useState<XpBreakdown | null>(null);
  const [questText, setQuestText] = useState<string | null>(null);
  const [totalXP, setTotalXP] = useState(0);
  const [dailyQuests, setDailyQuests] = useState<GuestDailyQuestItem[]>([]);
  const [isSavingXP, setIsSavingXP] = useState(false);

  // Smooth caret refs (exact Boss Tower style)
  const rowContainerRef = useRef<HTMLDivElement>(null);
  const wordElementsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const typedPartRef = useRef<HTMLSpanElement>(null);
  const [caretPos, setCaretPos] = useState<{ left: number; top: number; height: number; visible: boolean }>({
    left: 0,
    top: 0,
    height: 36,
    visible: false,
  });

  const isSubmittingRef = useRef(false);
  const antiCheatRef = useRef(new KeystrokeAntiCheat());
  const botDetectedRef = useRef(false);
  const popIdRef = useRef(1);
  const dashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const missTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finishTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const savedSfx = localStorage.getItem(LESSON_GAME_SFX_KEY);
      if (savedSfx !== null) setSfxEnabled(savedSfx === '1');
      const savedKb = localStorage.getItem(LESSON_GAME_KB_KEY);
      if (savedKb !== null) setShowKeyboard(savedKb === '1');
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    return () => {
      if (dashTimerRef.current) clearTimeout(dashTimerRef.current);
      if (hitTimerRef.current) clearTimeout(hitTimerRef.current);
      if (missTimerRef.current) clearTimeout(missTimerRef.current);
      if (finishTimerRef.current) clearTimeout(finishTimerRef.current);
    };
  }, []);

  const boss = useMemo(() => {
    const safeFloor = Math.max(1, stageFloor);
    const mappedFloor = isStageBoss ? Math.ceil(safeFloor / 10) * 10 : safeFloor;
    return getBossForFloor(mappedFloor, 'normal');
  }, [stageFloor, isStageBoss]);

  // Progressive RPG damage per word: starts light, ramps up stronger toward the end,
  // with real 1.8x Crit hits — and total Monster HP equals the exact sum so it hits 0 on the final word!
  const wordHitPlan = useMemo(() => {
    const baseDmg = 12 + Math.min(48, Math.floor(Math.max(1, stageFloor) / 2) * 4);
    const denom = Math.max(1, totalTokens - 1);
    return tokens.map((_, idx) => {
      const progress = idx / denom; // 0 -> 1
      const ramped = Math.round(baseDmg * (1 + progress * 2.2));
      const isCrit = idx === totalTokens - 1 || (idx + 1) % 6 === 0;
      const dmg = isCrit ? Math.round(ramped * 1.8) : ramped;
      return { dmg, isCrit };
    });
  }, [tokens, totalTokens, stageFloor]);

  const bossMaxHpDisplay = useMemo(
    () => Math.max(1, wordHitPlan.reduce((sum, item) => sum + item.dmg, 0)),
    [wordHitPlan]
  );

  const groundStyle = useMemo(() => getGroundStyleForTier(boss.tier), [boss.tier]);
  const biomeName = useMemo(() => getBiomeName(boss.tier), [boss.tier]);

  const spawnFloat = useCallback((text: string, opts: { isCrit?: boolean; isMiss?: boolean }) => {
    const id = popIdRef.current++;
    const xOffset = Math.round((Math.random() - 0.5) * 32);
    setFloatingDmgs((prev) => [
      ...prev.slice(-4),
      {
        id,
        text,
        isCrit: Boolean(opts.isCrit),
        isMiss: opts.isMiss,
        xOffset,
      },
    ]);
    setTimeout(() => {
      setFloatingDmgs((prev) => prev.filter((item) => item.id !== id));
    }, 650);
  }, []);

  // Row calculations
  const currentRowIndex = Math.floor(tokenIndex / rowSize);
  const currentRowStart = currentRowIndex * rowSize;
  const currentRowTokens = useMemo(
    () => tokens.slice(currentRowStart, currentRowStart + rowSize),
    [tokens, currentRowStart, rowSize]
  );
  const activeIdxInRow = tokenIndex - currentRowStart;
  const currentTargetWord = tokens[tokenIndex] ?? '';

  // Smooth Caret Measurement (exact Boss Tower style using offsetLeft/offsetTop)
  useLayoutEffect(() => {
    const activeWordEl = wordElementsRef.current[activeIdxInRow];
    if (!activeWordEl) {
      setCaretPos((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const typedWidth = typedPartRef.current ? typedPartRef.current.getBoundingClientRect().width : 0;
    const h = Math.max(28, Math.round(activeWordEl.offsetHeight * 0.78));
    const top = activeWordEl.offsetTop + Math.round((activeWordEl.offsetHeight - h) / 2);

    setCaretPos({
      left: activeWordEl.offsetLeft + typedWidth,
      top,
      height: h,
      visible: true,
    });
  }, [activeIdxInRow, inputBuffer, currentRowStart, currentRowTokens]);

  // Live WPM ticker
  useEffect(() => {
    if (!startTime || isFinished || bossDefeatedAnim) return;
    const interval = setInterval(() => {
      const elapsedMs = Date.now() - startTime;
      const charsDone = correctCharsTotal + Math.min(inputBuffer.length, currentTargetWord.length);
      if (elapsedMs >= 1000 && charsDone > 0) {
        setLiveWpm(Math.max(0, Math.round((charsDone / 4) / (elapsedMs / 60000))));
      }
    }, 500);
    return () => clearInterval(interval);
  }, [startTime, isFinished, bossDefeatedAnim, correctCharsTotal, inputBuffer.length, currentTargetWord.length]);

  const saveResultToDb = async (wpm: number, accuracy: number, stars: number, duration: number) => {
    if (isSubmittingRef.current || botDetectedRef.current) return;
    isSubmittingRef.current = true;
    setIsSavingXP(true);
    try {
      const guestContext = getGuestLessonMetaForSave(subLessonId);
      const res = await fetch('/api/save-lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subLessonId,
          wpm,
          accuracy,
          stars,
          duration,
          guestContext,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setEarnedXP(data.earnedXP);
        setXpBreakdown(data.xpBreakdown);
        setTotalXP(data.totalXP);
        if (data.isGuest) {
          recordGuestLessonResult({
            subLessonId,
            wpm,
            accuracy,
            stars,
            duration,
            totalXP: data.totalXP,
          });
          setDailyQuests(computeGuestDailyQuests());
        } else if (Array.isArray(data.dailyQuests)) {
          setDailyQuests(data.dailyQuests);
        }
        setQuestText(data.completedQuest ? data.completedQuest.text : null);
        if (Array.isArray(data.completedQuests) && data.completedQuests.length > 0) {
          for (const q of data.completedQuests) {
            toast(`ภารกิจสำเร็จ: ${q.text} (+${q.xp} EXP)`, {
              id: `quest-toast-${q.id}`,
              icon: <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />,
              duration: 4000,
            });
          }
        }
      }
    } catch (err) {
      console.error('บันทึกผลด่านโหมดเกมล้มเหลว:', err);
    } finally {
      setIsSavingXP(false);
    }
  };

  const finishVictory = useCallback(
    (endTime: number, finalCorrectChars: number, finalErrors: number) => {
      const start = startTime || endTime - 1000;
      const durationMs = Math.max(1000, endTime - start);
      const mins = Math.floor(durationMs / 60000);
      const secs = Math.floor((durationMs % 60000) / 1000);
      setFinalTime(`${mins}:${secs.toString().padStart(2, '0')}`);

      const durationSec = Math.round(durationMs / 1000);
      const durationMin = durationMs / 60000;
      const grossWpm = (Math.max(finalCorrectChars, totalCharsAll) / 4) / durationMin;
      const errorPenalty = finalErrors / durationMin;
      const netWpm = Math.max(0, Math.round(grossWpm - errorPenalty));
      setFinalWPM(netWpm);

      const totalKeys = Math.max(1, finalCorrectChars + finalErrors);
      const acc = Math.min(100, Math.round((finalCorrectChars / totalKeys) * 100));
      setFinalAcc(acc);

      let stars = 1;
      if (acc >= 90 && netWpm >= 15) stars = 3;
      else if (acc >= 80) stars = 2;
      setFinalStars(stars);

      setBossDefeatedAnim(true);
      if (sfxEnabled) playRpgSfx('victory');
      saveResultToDb(netWpm, acc, stars, durationSec);

      if (finishTimerRef.current) clearTimeout(finishTimerRef.current);
      finishTimerRef.current = setTimeout(() => {
        setIsFinished(true);
        window.scrollTo(0, 0);
      }, 450);
    },
    [startTime, totalCharsAll, sfxEnabled]
  );

  const resetBattle = useCallback(() => {
    isSubmittingRef.current = false;
    antiCheatRef.current.reset();
    botDetectedRef.current = false;
    if (finishTimerRef.current) clearTimeout(finishTimerRef.current);
    setTokenIndex(0);
    setInputBuffer('');
    setRowStatus([]);
    setTypedWordsHistory([]);
    setIsTyping(false);
    setCombo(0);
    setCorrectCharsTotal(0);
    setTotalErrors(0);
    setProblemKeys({});
    setStartTime(null);
    setLiveWpm(0);
    setIsFinished(false);
    setBossDefeatedAnim(false);
    setFloatingDmgs([]);
    setEarnedXP(0);
    setXpBreakdown(null);
    setQuestText(null);
    setErrorKey(null);
    window.scrollTo(0, 0);
  }, []);

  // Submit current word on Space (exact Boss Tower mechanics!)
  const submitCurrentWord = useCallback(() => {
    if (!currentTargetWord || isFinished || bossDefeatedAnim) return;

    const isWordCorrect = inputBuffer === currentTargetWord;
    const isLastToken = tokenIndex === tokens.length - 1;
    const isLastInRow = activeIdxInRow === currentRowTokens.length - 1;

    let updatedCorrectChars = correctCharsTotal;
    let updatedErrors = totalErrors;

    if (isWordCorrect) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      updatedCorrectChars += currentTargetWord.length;
      setCorrectCharsTotal(updatedCorrectChars);

      const hitPlan = wordHitPlan[tokenIndex] || { dmg: 20, isCrit: false };
      const isCrit = hitPlan.isCrit;
      const hitDmg = hitPlan.dmg;
      setIsDashing(true);
      setIsCritSlash(isCrit);
      if (sfxEnabled) playRpgSfx(isCrit ? 'crit' : 'hit');

      // Impact lands right as the Knight reaches the monster!
      setTimeout(() => {
        setBossHit(true);
        spawnFloat(
          isLastToken
            ? `K.O.! -${hitDmg}`
            : isCrit
              ? `CRIT -${hitDmg}!`
              : `-${hitDmg}`,
          {
            isCrit,
          }
        );
        if (hitTimerRef.current) clearTimeout(hitTimerRef.current);
        hitTimerRef.current = setTimeout(() => {
          setBossHit(false);
        }, isCrit ? 220 : 180);
      }, 85);

      if (dashTimerRef.current) clearTimeout(dashTimerRef.current);
      dashTimerRef.current = setTimeout(() => {
        setIsDashing(false);
        setIsCritSlash(false);
      }, isCrit ? 320 : 280);
    } else {
      setCombo(0);
      updatedErrors += 1;
      setTotalErrors(updatedErrors);
      setIsMissing(true);
      if (sfxEnabled) playRpgSfx('error');

      // Monster dodges right as the Knight lunges in and whiffs!
      setTimeout(() => {
        setBossDodging(true);
        spawnFloat('MISS', { isMiss: true });
        setTimeout(() => {
          setBossDodging(false);
        }, 200);
      }, 85);

      if (missTimerRef.current) clearTimeout(missTimerRef.current);
      missTimerRef.current = setTimeout(() => {
        setIsMissing(false);
      }, 280);
    }

    if (isLastToken) {
      setTokenIndex(tokens.length);
      setInputBuffer('');
      finishVictory(Date.now(), updatedCorrectChars, updatedErrors);
      return;
    }

    if (isLastInRow) {
      setRowStatus([]);
      setTypedWordsHistory([]);
    } else {
      setRowStatus((prev) => {
        const next = [...prev];
        next[activeIdxInRow] = isWordCorrect ? 'correct' : 'wrong';
        return next;
      });
      setTypedWordsHistory((prev) => {
        const next = [...prev];
        next[activeIdxInRow] = inputBuffer;
        return next;
      });
    }

    setTokenIndex((prev) => prev + 1);
    setInputBuffer('');
  }, [
    currentTargetWord,
    isFinished,
    bossDefeatedAnim,
    inputBuffer,
    tokenIndex,
    tokens.length,
    activeIdxInRow,
    currentRowTokens.length,
    correctCharsTotal,
    totalErrors,
    combo,
    sfxEnabled,
    wordHitPlan,
    spawnFloat,
    finishVictory,
  ]);

  // Expected next key for virtual keyboard guide
  const isWordReadyToSubmit =
    currentTargetWord.length > 0 && inputBuffer === currentTargetWord;
  const expectedChar = isWordReadyToSubmit
    ? ' '
    : currentTargetWord[inputBuffer.length] ?? '';
  const expectedKeyCode = expectedChar === ' ' ? 'Space' : expectedChar ? reverseThaiKeyMap[expectedChar] : '';
  const isShiftRequired =
    expectedChar && expectedChar !== ' '
      ? Object.values(thaiShiftKeyDisplayMap).includes(expectedChar)
      : false;

  let highlightedShiftKey: string | null = null;
  if (isShiftRequired) {
    if (leftHandKeys.has(expectedKeyCode)) highlightedShiftKey = 'ShiftRight';
    else if (rightHandKeys.has(expectedKeyCode)) highlightedShiftKey = 'ShiftLeft';
  }

  // Global Keyboard Handler (exact Boss Tower style: buffer + Backspace + Space to submit!)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!event.isTrusted) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable ||
          target.closest('input, textarea, [contenteditable="true"]'))
      ) {
        return;
      }

      if (isFinished || bossDefeatedAnim || !currentTargetWord) return;
      if (botDetectedRef.current) {
        event.preventDefault();
        return;
      }

      if (event.key === 'Shift' || event.key === 'CapsLock') {
        setPressedKey(event.code);
        return;
      }

      if (event.key === 'Backspace') {
        event.preventDefault();
        setIsTyping(true);
        setPressedKey('Backspace');
        setErrorKey(null);
        setInputBuffer((prev) => prev.slice(0, -1));
        return;
      }

      if (event.key === ' ') {
        event.preventDefault();
        if (inputBuffer.length > 0) {
          antiCheatRef.current.recordKeyDown(event.code, event.key, event.keyCode);
          if (antiCheatRef.current.evaluate().flagged) {
            botDetectedRef.current = true;
            toast.error('🛡️ ตรวจพบสคริปต์พิมพ์อัตโนมัติ (Auto-Typer) — หยุดนับคะแนนด่านนี้', { id: 'lesson-anticheat', duration: 5000 });
            return;
          }
          setIsTyping(true);
          setPressedKey('Space');
          soundManager.playKeySound(undefined, event);
          submitCurrentWord();
        }
        return;
      }

      if (
        event.key === 'Tab' ||
        event.key === 'Escape' ||
        event.key === 'Enter' ||
        event.key.length > 1
      ) {
        return;
      }

      const { typedChar } = resolveThaiKeyWithCapsLock(event);
      if (!typedChar || typedChar.length !== 1) return;

      event.preventDefault();
      antiCheatRef.current.recordKeyDown(event.code, event.key, event.keyCode);
      if (antiCheatRef.current.evaluate().flagged) {
        botDetectedRef.current = true;
        toast.error('🛡️ ตรวจพบสคริปต์พิมพ์อัตโนมัติ (Auto-Typer) — หยุดนับคะแนนด่านนี้', { id: 'lesson-anticheat', duration: 5000 });
        return;
      }
      setIsTyping(true);
      setPressedKey(event.code);
      soundManager.playKeySound(undefined, event);

      if (!startTime) {
        setStartTime(Date.now());
      }

      const targetChar = currentTargetWord[inputBuffer.length];
      if (targetChar && typedChar !== targetChar) {
        setErrorKey(event.code);
        setTotalErrors((prev) => prev + 1);
        setProblemKeys((prev) => ({ ...prev, [targetChar]: (prev[targetChar] || 0) + 1 }));
      } else {
        setErrorKey(null);
      }

      if (inputBuffer.length < currentTargetWord.length + 6) {
        setInputBuffer((prev) => prev + typedChar);
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (!event.isTrusted) return;
      antiCheatRef.current.recordKeyUp(event.code, event.key);
      setPressedKey(null);
      setErrorKey(null);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isFinished, bossDefeatedAnim, currentTargetWord, inputBuffer, startTime, submitCurrentWord]);

  const toggleSfx = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.blur();
    setSfxEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(LESSON_GAME_SFX_KEY, next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  };

  const toggleKeyboard = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.blur();
    setShowKeyboard((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(LESSON_GAME_KB_KEY, next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleNextLesson = () => {
    if (nextUrl) {
      window.location.href = nextUrl;
    } else {
      router.push('/lessons');
    }
  };

  // Monster HP equals remaining planned damage so it drops smoothly and hits exact 0 on final word!
  const bossRemainingHpDisplay = useMemo(() => {
    let sum = 0;
    for (let i = tokenIndex; i < wordHitPlan.length; i++) {
      sum += wordHitPlan[i].dmg;
    }
    return sum;
  }, [wordHitPlan, tokenIndex]);
  const hpPercent = Math.max(0, Math.min(100, (bossRemainingHpDisplay / bossMaxHpDisplay) * 100));
  const chargeProgress =
    currentTargetWord.length > 0
      ? Math.min(1, inputBuffer.length / currentTargetWord.length)
      : 0;
  const liveAcc =
    correctCharsTotal + totalErrors > 0
      ? Math.round((correctCharsTotal / (correctCharsTotal + totalErrors)) * 100)
      : 100;

  const lungeClass = isDashing || isMissing
    ? 'translate-x-[46vw] sm:translate-x-[340px] md:translate-x-[440px] lg:translate-x-[490px]'
    : '';

  if (isFinished) {
    return (
      <div className="pt-4 pb-10 flex flex-col items-center">
        <Toaster position="top-center" reverseOrder={false} />
        <PracticeResultModal
          wpm={finalWPM}
          acc={finalAcc}
          stars={finalStars}
          time={finalTime}
          problemKeys={problemKeys}
          onRetry={resetBattle}
          onGoToLessons={() => router.push('/lessons')}
          onNextLesson={handleNextLesson}
          earnedXP={earnedXP}
          xpBreakdown={xpBreakdown}
          questText={questText}
          totalXP={totalXP}
          dailyQuests={dailyQuests}
          isLoadingXP={isSavingXP}
        />
      </div>
    );
  }

  return (
    <div className="pt-1 pb-6 flex flex-col items-center gap-5 w-full">
      <Toaster position="top-center" reverseOrder={false} />

      {/* Main Boss Battle Stage Card — Sharp Square Box, No Shadow */}
      <div className="w-full max-w-4xl rounded-none bg-white border border-slate-200 overflow-hidden select-none">
        {/* 1. Pixel RPG Battle Arena */}
        <div className="relative h-44 sm:h-52 w-full overflow-hidden bg-slate-900">
          <ArenaBackdrop tier={boss.tier} />

          {/* Top-left Monster Info + Combo */}
          <div className="absolute top-3 left-3.5 z-20 flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-white/95 backdrop-blur-xs text-slate-800 px-3 py-1 rounded-full shadow-sm border border-white/80 text-xs font-bold">
              <span
                className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold text-white ${
                  boss.isStageBoss ? 'bg-amber-500' : 'bg-[#3498db]'
                }`}
              >
                <Swords size={10} />
                {boss.isStageBoss ? 'ด่านบอส' : 'ด่านต่อสู้'}
              </span>
              <span>{boss.name}</span>
              <span className="hidden sm:inline text-slate-300">|</span>
              <span className="hidden sm:inline text-slate-500 font-semibold">{biomeName}</span>
            </div>

            {combo >= 3 && (
              <div className="flex items-center gap-1 bg-orange-500 text-white px-2.5 py-1 rounded-full text-xs font-extrabold shadow-sm">
                <Flame size={12} className="fill-yellow-300 text-yellow-200" />
                <span>{combo}x</span>
              </div>
            )}
          </div>

          {/* Fighters Layer */}
          <div className="absolute inset-x-0 bottom-5 z-10 flex items-end justify-between px-10 sm:px-24">
            {/* Hero — Knight Only */}
            <div className={`relative transition-transform duration-150 ease-out ${lungeClass}`}>
              <PixelKnight
                heroClass="knight"
                isDashing={isDashing}
                isHurt={false}
                isCritSlash={isCritSlash}
                isMissing={isMissing}
                chargeProgress={chargeProgress}
                sizeClass="w-20 h-20 sm:w-24 sm:h-24"
              />
            </div>

            {/* Monster + HP Bar */}
            <div className="relative flex flex-col items-center">
              {/* Boss Floating Damage Numbers — exact Boss Tower style (stacked upward queue + animate-dmg-pop) */}
              {floatingDmgs.map((d, idx) => {
                const stackIndex = floatingDmgs.length - 1 - idx;
                return (
                  <div
                    key={d.id}
                    style={{ transform: `translate3d(0, ${-stackIndex * 24}px, 0)` }}
                    className="pointer-events-none absolute -top-7 z-40 transition-transform duration-150 ease-out"
                  >
                    <div
                      className={`font-black tracking-wide whitespace-nowrap animate-dmg-pop ${
                        d.isMiss
                          ? 'text-base sm:text-lg text-slate-200 [text-shadow:0_2px_0_rgba(15,23,42,0.9),0_4px_10px_rgba(15,23,42,0.45)]'
                          : d.isCrit
                            ? 'text-xl sm:text-3xl text-amber-300 [text-shadow:0_3px_0_rgba(15,23,42,0.9),0_6px_14px_rgba(15,23,42,0.45)]'
                            : 'text-lg sm:text-xl text-white [text-shadow:0_2px_0_rgba(15,23,42,0.9),0_4px_10px_rgba(15,23,42,0.45)]'
                      }`}
                    >
                      {d.text}
                    </div>
                  </div>
                );
              })}

              {/* Boss HP Bar — exact Boss Tower style (Square Rose-Red + Gray Empty Track) */}
              <div className="w-40 sm:w-48 mb-2 flex flex-col items-center">
                <div className="relative w-full h-4 bg-slate-500/90 overflow-hidden">
                  <div
                    className="h-full bg-rose-500 transition-all duration-150"
                    style={{ width: `${hpPercent}%` }}
                  />
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[10px] font-black text-white tabular-nums tracking-wide [text-shadow:0_1px_2px_rgba(15,23,42,0.55)]">
                    {bossRemainingHpDisplay.toLocaleString()} / {bossMaxHpDisplay.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className={bossDefeatedAnim ? 'opacity-20 scale-75 rotate-12 transition-all duration-300' : ''}>
                <BossAvatar
                  tier={boss.tier}
                  spriteId={boss.spriteId}
                  isHit={bossHit}
                  isAttacking={false}
                  isStunned={false}
                  isDodging={bossDodging}
                  isStageBoss={boss.isStageBoss}
                  sizeClass="w-24 h-24 sm:w-28 sm:h-28"
                />
              </div>
            </div>
          </div>

          {/* Pixel Ground */}
          <div className="absolute inset-x-0 bottom-0 z-10 pointer-events-none">
            <div className={`h-2 w-full ${groundStyle.topStripClass}`} />
            <div className={`h-3.5 w-full ${groundStyle.bottomStripClass}`} />
          </div>
        </div>

        {/* 2. Boss-Tower-Style Typing Row (no next-row preview) */}
        <div className="px-5 sm:px-8 pt-4 pb-6">
          {/* Progress Dots + Count */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-1.5">
              {currentRowTokens.map((_, idx) => {
                const status = rowStatus[idx];
                const isCurrent = idx === activeIdxInRow;
                return (
                  <span
                    key={idx}
                    className={`h-2 rounded-full transition-all duration-150 ${
                      isCurrent
                        ? 'w-5 bg-[#3498db]'
                        : status === 'correct'
                          ? 'w-2 bg-emerald-500'
                          : status === 'wrong'
                            ? 'w-2 bg-rose-500'
                            : 'w-2 bg-slate-200'
                    }`}
                  />
                );
              })}
            </div>
            <span className="text-xs font-semibold text-slate-400 font-mono">
              {Math.min(tokenIndex + 1, totalTokens)} / {totalTokens} {isCharMode ? 'ตัวอักษร' : 'คำ'}
            </span>
          </div>

          {/* Active Typing Row with Smooth Vertical Caret (exact Boss Tower typography & caret) */}
          <div
            ref={rowContainerRef}
            className="relative min-h-[58px] flex flex-wrap items-baseline justify-center gap-x-4 gap-y-2.5 text-2xl sm:text-3xl xl:text-4xl font-medium leading-normal tracking-wide antialiased cursor-text"
          >
            {/* Ultra-Smooth Floating Caret (exact Boss Tower style) */}
            {caretPos.visible && (
              <div
                aria-hidden="true"
                className={`absolute left-0 top-0 w-[2.5px] bg-blue-600 rounded-full pointer-events-none z-30 transform-gpu ${
                  isTyping ? 'opacity-100' : 'animate-pulse'
                }`}
                style={{
                  height: `${caretPos.height}px`,
                  transform: `translate3d(${caretPos.left}px, ${caretPos.top}px, 0)`,
                  transition: 'transform 95ms cubic-bezier(0.2, 0.9, 0.3, 1), height 95ms ease-out',
                  willChange: 'transform',
                }}
              />
            )}

            {currentRowTokens.map((targetWord, idx) => {
              const isPast = idx < activeIdxInRow;
              const isActive = idx === activeIdxInRow;
              const status = rowStatus[idx];
              const typedWord = typedWordsHistory[idx] || '';

              if (isPast) {
                if (status === 'correct') {
                  return (
                    <span
                      key={`tok-${currentRowStart + idx}`}
                      ref={(el) => {
                        wordElementsRef.current[idx] = el;
                      }}
                      className="relative inline-block align-baseline whitespace-nowrap text-gray-800"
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
                    key={`tok-${currentRowStart + idx}`}
                    ref={(el) => {
                      wordElementsRef.current[idx] = el;
                    }}
                    className="relative inline-block align-baseline whitespace-nowrap underline decoration-red-500 underline-offset-4 decoration-2"
                  >
                    <span className="inline">
                      {renderThaiWordWithColors(targetWord, typedLen, typedWord)}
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
                    key={`tok-${currentRowStart + idx}`}
                    ref={(el) => {
                      wordElementsRef.current[idx] = el;
                    }}
                    className="relative inline-block align-baseline whitespace-nowrap"
                  >
                    <span className="inline">
                      {renderThaiWordWithColors(targetWord, typedLen, inputBuffer)}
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
                  key={`tok-${currentRowStart + idx}`}
                  ref={(el) => {
                    wordElementsRef.current[idx] = el;
                  }}
                  className="relative inline-block align-baseline whitespace-nowrap text-gray-300"
                >
                  {toStandardDisplayOrder(targetWord)}
                </span>
              );
            })}
          </div>
        </div>

        {/* 3. Single-Row Bottom Control Bar */}
        <div className="px-4 sm:px-6 py-2.5 bg-slate-50/90 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={(e) => {
                resetBattle();
                e.currentTarget.blur();
              }}
              className="flex items-center gap-1 hover:text-slate-800 transition-colors cursor-pointer font-semibold"
              title="เริ่มด่านใหม่"
            >
              <RefreshCw size={13} />
              <span>เริ่มใหม่</span>
            </button>

            <span className="text-slate-300">|</span>

            <span className="flex items-center gap-1 font-mono font-bold text-slate-600">
              <Zap size={13} className="text-[#3498db]" />
              {liveWpm} WPM
            </span>

            <span className="font-mono font-semibold text-slate-500">
              แม่นยำ {liveAcc}%
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleKeyboard}
              className={`flex items-center gap-1 font-semibold transition-colors cursor-pointer ${
                showKeyboard ? 'text-[#2980b9]' : 'text-slate-400 hover:text-slate-700'
              }`}
              title="แสดง/ซ่อนคีย์บอร์ดแนะนำนิ้ว"
            >
              <KeyboardIcon size={14} />
              <span className="hidden sm:inline">{showKeyboard ? 'ซ่อนแป้นพิมพ์' : 'แสดงแป้นพิมพ์'}</span>
            </button>

            <button
              type="button"
              onClick={toggleSfx}
              className="hover:text-slate-800 transition-colors cursor-pointer"
              title={sfxEnabled ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์'}
            >
              {sfxEnabled ? <Volume2 size={14} /> : <VolumeX size={14} className="text-slate-400" />}
            </button>
          </div>
        </div>
      </div>

      {/* Optional Virtual Keyboard below the Battle Card */}
      {showKeyboard && (
        <Keyboard
          pressedKey={pressedKey}
          errorKey={errorKey}
          expectedKey={expectedKeyCode}
          highlightedShiftKey={highlightedShiftKey}
        />
      )}
    </div>
  );
}
