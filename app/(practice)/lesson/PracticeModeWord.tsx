"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import ConveyorBox from '@/components/ConveyorBox/ConveyorBox';
import Keyboard from '@/components/Keyboard/Keyboard';
import PracticeResultModal from '@/components/PracticeResultModal/PracticeResultModal';
import NewKeyIntro from '@/components/NewKeyIntro/NewKeyIntro'; // Import
import LessonLiveHud from '@/components/LessonLiveHud/LessonLiveHud';
import {
  reverseThaiKeyMap,
  thaiShiftKeyDisplayMap,
  leftHandKeys,
  rightHandKeys,
  resolveThaiKeyWithCapsLock
} from '@/lib/keyMaps';
import { soundManager } from '@/lib/soundEffects';
import { KeystrokeAntiCheat } from '@/lib/antiCheat';
import { getGuestLessonMetaForSave, recordGuestLessonResult, computeGuestDailyQuests, GuestDailyQuestItem } from '@/lib/guestProgress';
import { CheckCircle2 } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

type CharStatus = 'correct' | 'incorrect' | 'pending';
const CHARS_PER_LINE = 35;

type XpBreakdown = {
  base: number;
  quest: number;
  wpm: number;
  grinder: number;
  firstWin: number;
};

// ฟังก์ชันจัดลำดับตัวอักษรไทย: สระล่าง (อุ/อู) ต้องมาก่อนสระบนและวรรณยุกต์
function reorderThaiChars(chars: string[]): string[] {
  const LOWER_VOWELS = 'ฺุู'; // สระล่าง
  const UPPER_VOWELS = 'ิีึืั็'; // สระบน
  const TONES = '่้๊๋์'; // วรรณยุกต์

  const result: string[] = [];
  let i = 0;

  while (i < chars.length) {
    const char = chars[i];

    // ถ้าเป็นพยัญชนะหรือตัวอักษรปกติ
    if (!LOWER_VOWELS.includes(char) && !UPPER_VOWELS.includes(char) && !TONES.includes(char)) {
      result.push(char);
      i++;

      // เก็บสระบนและวรรณยุกต์ที่ตามมา (ก่อน reorder)
      const upperVowels: string[] = [];
      const lowerVowels: string[] = [];
      const tones: string[] = [];

      // ดูตัวถัดไปว่าเป็นสระ/วรรณยุกต์ไหม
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

      // จัดลำดับใหม่: สระล่าง -> สระบน -> วรรณยุกต์
      result.push(...lowerVowels);
      result.push(...upperVowels);
      result.push(...tones);
    } else {
      // กรณีพิเศษ: สระ/วรรณยุกต์โดดๆ (ไม่ควรเกิดขึ้น แต่ป้องกันไว้)
      result.push(char);
      i++;
    }
  }

  return result;
}

function chunkTextIntoCharLines(text: string): string[][] {
  if (!text) return [[]];
  const words = text.split(' ');
  const lines: string[][] = [];
  let currentLine: string[] = [];

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    // จัดลำดับตัวอักษรไทยใหม่: สระล่างมาก่อนสระบนและวรรณยุกต์
    let wordChars = reorderThaiChars(word.split(''));
    if (i < words.length - 1) {
      wordChars.push(' ');
    }
    if (currentLine.length + wordChars.length > CHARS_PER_LINE && currentLine.length > 0) {
      lines.push(currentLine);
      currentLine = [];
    }
    currentLine.push(...wordChars);
  }
  if (currentLine.length > 0) {
    lines.push(currentLine);
  }
  return lines;
}

interface PracticeModeWordProps {
  initialText: string;
  subLessonId: string;
  isTestMode?: boolean;
  nextUrl?: string;
  newKeys?: string[];
}

export default function PracticeModeWord({
  initialText,
  subLessonId,
  isTestMode = false,
  nextUrl,
  newKeys = []
}: PracticeModeWordProps) {
  const router = useRouter();

  // Intro State - แสดงเฉพาะเมื่อมี newKeys
  const hasNewKeys = newKeys && newKeys.length > 0;
  const [showIntro, setShowIntro] = useState(hasNewKeys);
  const [isIntroPhase1Complete, setIsIntroPhase1Complete] = useState(false);

  // Intro variables - คำนวณที่ component level
  const introTargetChar = newKeys[0] || ' ';
  const introExpectedKey = reverseThaiKeyMap[introTargetChar] || 'Space';

  // ✅ 1. เพิ่ม State เก็บข้อความที่ขยายแล้ว (คูณ 4) เพื่อใช้คำนวณ WPM ตอนจบ
  const [expandedText, setExpandedText] = useState('');

  const [lines, setLines] = useState<string[][]>([[]]);
  const [statuses, setStatuses] = useState<CharStatus[][]>([[]]);
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [currentCharIndexInLine, setCurrentCharIndexInLine] = useState(0);

  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [errorEffect, setErrorEffect] = useState<'none' | 'shake-box' | 'shake-text'>('none');
  const [combo, setCombo] = useState(0);

  // State สำหรับสถิติ
  const [isFinished, setIsFinished] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [totalErrors, setTotalErrors] = useState(0);
  const [problemKeys, setProblemKeys] = useState<{ [key: string]: number }>({});

  const [finalWPM, setFinalWPM] = useState(0);
  const [finalAcc, setFinalAcc] = useState(0);
  const [finalStars, setFinalStars] = useState(0);
  const [finalTime, setFinalTime] = useState("0:00");

  const [earnedXP, setEarnedXP] = useState(0);
  const [completedQuest, setCompletedQuest] = useState<{ text: string; xp: number } | null>(null);
  const [questText, setQuestText] = useState<string | null>(null);
  const [xpBreakdown, setXpBreakdown] = useState<XpBreakdown | null>(null);
  const [totalXP, setTotalXP] = useState(0);
  const [dailyQuests, setDailyQuests] = useState<GuestDailyQuestItem[]>([]);
  const [isSavingXP, setIsSavingXP] = useState(false);
  const antiCheatRef = useRef(new KeystrokeAntiCheat());
  const botDetectedRef = useRef(false);

  const handleNextLesson = () => {
    if (nextUrl) {
      window.location.href = nextUrl;
    } else {
      router.push('/lessons');
    }
  };

  // ✅ 2. Adaptive Length: ปรับความยาวอัตโนมัติตามความยาวต้นฉบับให้ทุกด่านยาวกำลังพอดี (~30-50 วินาที/ด่าน)
  useEffect(() => {
    if (initialText) {
      const len = initialText.trim().length;
      const repeatCount = len < 70 ? 3 : len <= 130 ? 2 : 1;
      const multipliedText = Array(repeatCount).fill(initialText.trim()).join(' ');

      setExpandedText(multipliedText); // เก็บไว้คำนวณคะแนน
      const chunkedLines = chunkTextIntoCharLines(multipliedText); // ตัดบรรทัดจากตัวที่คูณแล้ว

      setLines(chunkedLines);
      resetLesson(chunkedLines);
    }
  }, [initialText]);

  const saveResultToDb = async (wpm: number, accuracy: number, stars: number, duration: number) => {
    if (botDetectedRef.current) return;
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
          guestContext
        }),
      });

      const data = await res.json();
      if (data.success) {
        console.log('บันทึกผลสำเร็จ! ได้รับ EXP:', data.earnedXP);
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
            totalXP: data.totalXP
          });
          setDailyQuests(computeGuestDailyQuests());
        } else if (Array.isArray(data.dailyQuests)) {
          setDailyQuests(data.dailyQuests);
        }
        if (data.completedQuest) {
          setQuestText(data.completedQuest.text);
        } else {
          setQuestText(null);
        }
        if (Array.isArray(data.completedQuests) && data.completedQuests.length > 0) {
          for (const q of data.completedQuests) {
            toast(`ภารกิจสำเร็จ: ${q.text} (+${q.xp} EXP)`, {
              id: `quest-toast-${q.id}`,
              icon: <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />,
              duration: 4000
            });
          }
        }
      }
    } catch (error) {
      console.error('บันทึกผลล้มเหลว:', error);
    } finally {
      setIsSavingXP(false);
    }
  };

  const calculateResults = (endTime: number) => {
    if (!startTime) return;

    const durationMs = endTime - startTime;
    const minutes = Math.floor(durationMs / 60000);
    const seconds = Math.floor((durationMs % 60000) / 1000);
    setFinalTime(`${minutes}:${seconds.toString().padStart(2, '0')}`);

    const durationInSeconds = Math.round(durationMs / 1000);
    const durationInMinutes = durationMs / 60000;

    // ✅ 1. คงตัวหารไว้ที่ 4 (มาตรฐานโลกคือ 5) 
    // การหาร 4 จะทำให้ WPM ของผู้เล่น "ดูเยอะขึ้น" ประมาณ 20% (จิตวิทยาให้กำลังใจ)
    const totalChars = expandedText.replace(/ /g, '').length;

    const grossWPM = (totalChars / 4) / durationInMinutes;
    const errorPenalty = totalErrors / durationInMinutes;

    // คำนวณ Net WPM ตามปกติ
    const netWPM = Math.round(grossWPM - errorPenalty);
    const calculatedWPM = netWPM < 0 ? 0 : netWPM;
    setFinalWPM(calculatedWPM);

    const totalKeystrokes = totalChars + totalErrors;
    const accuracy = totalKeystrokes > 0 ? Math.round((totalChars / totalKeystrokes) * 100) : 100;
    setFinalAcc(accuracy);

    // ✅ 2. ปรับเกณฑ์ดาวให้ "ง่ายขึ้นมาก"
    let stars = 0;

    if (accuracy >= 90 && calculatedWPM >= 15) {
      stars = 3;
    } else if (accuracy >= 80) {
      stars = 2;
    } else {
      stars = 1; // จบด่านได้ ให้ 1 ดาวเสมอ ไม่ให้เป็น 0
    }

    setFinalStars(stars);
    saveResultToDb(calculatedWPM, accuracy, stars, durationInSeconds);
  };

  const resetLesson = (newLines?: string[][]) => {
    setIsFinished(false);
    setShowIntro(hasNewKeys); // Show intro on reset เฉพาะเมื่อมี newKeys
    setIsIntroPhase1Complete(false);
    setCurrentLineIndex(0);
    setCurrentCharIndexInLine(0);
    setErrorEffect('none');
    setStatuses((newLines || lines).map(line => line.map(() => 'pending')));

    setStartTime(null);
    setTotalErrors(0);
    setCombo(0);
    setProblemKeys({});
    setFinalWPM(0);
    setFinalAcc(0);
    setFinalStars(0);
    setFinalTime("0:00");
    setEarnedXP(0);
    setCompletedQuest(null);
    antiCheatRef.current.reset();
    botDetectedRef.current = false;
    window.scrollTo(0, 0);
  };

  const goToLessonsPage = () => { router.push('/lessons'); };

  const expectedChar = lines[currentLineIndex]?.[currentCharIndexInLine];
  // ป้องกันกรณี expectedChar เป็น undefined (จบเกมแล้วแต่ render รอบสุดท้าย)
  const expectedKeyCode = expectedChar ? reverseThaiKeyMap[expectedChar] : '';
  const isShiftRequired = expectedChar ? Object.values(thaiShiftKeyDisplayMap).includes(expectedChar) : false;

  let highlightedShiftKey = null;
  if (isShiftRequired) {
    if (leftHandKeys.has(expectedKeyCode)) highlightedShiftKey = 'ShiftRight';
    else if (rightHandKeys.has(expectedKeyCode)) highlightedShiftKey = 'ShiftLeft';
  }

  const moveCursorForward = () => {
    const isLastCharOfLine = currentCharIndexInLine === lines[currentLineIndex].length - 1;
    const isLastLine = currentLineIndex === lines.length - 1;

    if (isLastCharOfLine && !isLastLine) {
      setCurrentLineIndex(prev => prev + 1);
      setCurrentCharIndexInLine(0);
    } else if (!isLastCharOfLine) {
      setCurrentCharIndexInLine(prev => prev + 1);
    } else if (isLastLine) {
      const endTime = Date.now();
      calculateResults(endTime);
      setIsFinished(true);
      window.scrollTo(0, 0);
    } else {
      setCurrentLineIndex(prev => prev + 1);
      setCurrentCharIndexInLine(0);
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // 🛡️ Anti-Cheat: ปฏิเสธ Synthetic Event / บอทสคริปต์ที่รันผ่าน Console หรือ Browser Extension (ต้องมาจากคีย์บอร์ดจริงเท่านั้น)
      if (!event.isTrusted) return;

      const target = event.target as HTMLElement | null;
      if (
        target && (
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable ||
          target.closest('input, textarea, [contenteditable="true"]')
        )
      ) {
        return;
      }
      if (isFinished || showIntro) return;
      if (botDetectedRef.current) {
        event.preventDefault();
        return;
      }

      if (!expectedChar || errorEffect !== 'none') {
        // อนุญาตให้กดได้เฉพาะกรณีที่ไม่ได้อยู่ในสถานะ error สั่น
        // แต่ถ้าจบเกมแล้ว (expectedChar ไม่มี) ก็ห้ามกด
        if (!expectedChar) event.preventDefault();
        return;
      };

      if (!startTime && event.key !== 'Backspace' && event.key.length === 1) {
        setStartTime(Date.now());
      }

      if (event.key === 'Shift' || event.key === 'CapsLock') {
        return;
      }

      if (event.repeat) return;

      const typedKeyCode = event.code;
      let typedKey = event.key;
      if (typedKey !== 'Backspace') {
        antiCheatRef.current.recordKeyDown(typedKeyCode, event.key, event.keyCode);
        if (antiCheatRef.current.evaluate().flagged) {
          botDetectedRef.current = true;
          toast.error('🛡️ ตรวจพบสคริปต์พิมพ์อัตโนมัติ (Auto-Typer) — หยุดนับคะแนนด่านนี้', { id: 'lesson-anticheat', duration: 5000 });
          return;
        }
      }
      setPressedKey(typedKeyCode);

      // เล่นเสียงคีย์บอร์ดที่ผู้ใช้เลือกไว้
      soundManager.playKeySound(undefined, event);

      // ป้องกัน Default action เช่น Spacebar เลื่อนหน้าจอ
      if (typedKey === ' ' || typedKey.length === 1) {
        event.preventDefault();
      }

      // --- Logic ปุ่ม Backspace ---
      if (typedKey === 'Backspace') {
        setErrorKey(null);
        setErrorEffect('none');

        let newCharIndex = currentCharIndexInLine;
        let newLineIndex = currentLineIndex;

        if (newCharIndex > 0) {
          newCharIndex--;
        } else if (newLineIndex > 0) {
          newLineIndex--;
          newCharIndex = lines[newLineIndex].length - 1;
        } else {
          return;
        }

        const newStatuses = [...statuses];
        if (newStatuses[newLineIndex]) {
          const updatedLineStatus = [...newStatuses[newLineIndex]];
          updatedLineStatus[newCharIndex] = 'pending';
          newStatuses[newLineIndex] = updatedLineStatus;
          setStatuses(newStatuses);
        }

        setCurrentLineIndex(newLineIndex);
        setCurrentCharIndexInLine(newCharIndex);
        return;
      }
      // --- สิ้นสุด Logic Backspace ---

      if (event.key.length > 1 && event.key !== 'Space') return;
      const { typedChar: resolvedChar, isEffectiveShift: shiftPressed } = resolveThaiKeyWithCapsLock(event);
      typedKey = resolvedChar;
      let isCorrect = typedKey === expectedChar;

      // ตรวจสอบ Shift
      if (isShiftRequired && !shiftPressed) isCorrect = false;
      // ถ้าไม่ได้ต้องการ Shift แต่กด Shift (ยกเว้น Spacebar)
      if (!isShiftRequired && shiftPressed && typedKey !== ' ') isCorrect = false;

      const newStatuses = [...statuses];

      if (isCorrect) {
        if (newStatuses[currentLineIndex]) {
          const newLineStatus = [...newStatuses[currentLineIndex]];
          newLineStatus[currentCharIndexInLine] = 'correct';
          newStatuses[currentLineIndex] = newLineStatus;
          setStatuses(newStatuses);
        }
        setErrorKey(null);
        setCombo(prev => prev + 1);
        moveCursorForward();
      } else {
        setErrorKey(typedKeyCode);
        setCombo(0);
        setTotalErrors((prev) => prev + 1);
        const char = expectedChar;
        setProblemKeys((prev) => ({
          ...prev,
          [char]: (prev[char] || 0) + 1,
        }));

        let prevCharStatus: CharStatus | null = null;
        if (currentCharIndexInLine > 0 && statuses[currentLineIndex]) {
          prevCharStatus = statuses[currentLineIndex][currentCharIndexInLine - 1];
        } else if (currentLineIndex > 0 && statuses[currentLineIndex - 1]) {
          const prevLine = statuses[currentLineIndex - 1];
          prevCharStatus = prevLine[prevLine.length - 1];
        }

        if (prevCharStatus === 'incorrect') {
          setErrorEffect('shake-text');
          setTimeout(() => { setErrorEffect('none'); }, 300);
        } else {
          setErrorEffect('shake-box');
          if (newStatuses[currentLineIndex]) {
            const newLineStatus = [...newStatuses[currentLineIndex]];
            newLineStatus[currentCharIndexInLine] = 'incorrect';
            newStatuses[currentLineIndex] = newLineStatus;
            setStatuses(newStatuses);
          }

          setTimeout(() => {
            setErrorEffect('none');
            moveCursorForward();
          }, 200);
        }
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (!event.isTrusted) return;
      antiCheatRef.current.recordKeyUp(event.code, event.key);
      setPressedKey(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };

  }, [lines, statuses, currentLineIndex, currentCharIndexInLine, expectedChar, isShiftRequired, errorEffect, startTime, totalErrors, isFinished, showIntro]);
  // เอา initialText ออกจาก dependency array ของ useEffect นี้เพราะไม่ได้ใช้โดยตรง

  return (
    <div className="pt-4 pb-10 flex flex-col items-center gap-8">
      <Toaster position="top-center" reverseOrder={false} />
      {isFinished ? (
        <PracticeResultModal
          wpm={finalWPM}
          acc={finalAcc}
          stars={finalStars}
          time={finalTime}
          problemKeys={problemKeys}
          onRetry={() => resetLesson()}
          onGoToLessons={goToLessonsPage}
          onNextLesson={handleNextLesson}
          isTestMode={isTestMode}
          earnedXP={earnedXP}
          xpBreakdown={xpBreakdown}
          questText={questText}
          totalXP={totalXP}
          dailyQuests={dailyQuests}
          isLoadingXP={isSavingXP}
        />
      ) : showIntro && hasNewKeys ? (
        // Intro Screen - แสดงเฉพาะเมื่อมี newKeys
        <>
          <NewKeyIntro
            targetChar={introTargetChar}
            onComplete={() => setShowIntro(false)}
            onCorrectPress={() => setIsIntroPhase1Complete(true)}
          />
          {/* Show Keyboard during intro highlighting the target key */}
          <Keyboard
            pressedKey={pressedKey}
            errorKey={null}
            expectedKey={!isIntroPhase1Complete ? introExpectedKey : 'Enter'}
            highlightedShiftKey={null}
            useBlueBlink={!isIntroPhase1Complete}
          />
        </>
      ) : (
        <>
          <ConveyorBox
            lines={lines}
            statuses={statuses}
            currentLineIndex={currentLineIndex}
            currentCharIndexInLine={currentCharIndexInLine}
            lineHeightPx={60}
            errorEffect={errorEffect}
          />
          <LessonLiveHud
            completedChars={
              lines.slice(0, currentLineIndex).reduce((sum, l) => sum + l.length, 0) +
              currentCharIndexInLine
            }
            totalChars={lines.reduce((sum, l) => sum + l.length, 0)}
            liveAcc={(() => {
              const done =
                lines.slice(0, currentLineIndex).reduce((sum, l) => sum + l.length, 0) +
                currentCharIndexInLine;
              const total = done + totalErrors;
              return total > 0 ? Math.round((done / total) * 100) : 100;
            })()}
            currentStars={(() => {
              const done =
                lines.slice(0, currentLineIndex).reduce((sum, l) => sum + l.length, 0) +
                currentCharIndexInLine;
              const total = done + totalErrors;
              const acc = total > 0 ? Math.round((done / total) * 100) : 100;
              return acc >= 90 ? 3 : acc >= 80 ? 2 : 1;
            })()}
            combo={combo}
            startTime={startTime}
            isFinished={isFinished}
          />
          <Keyboard
            pressedKey={pressedKey}
            errorKey={errorKey}
            expectedKey={expectedKeyCode}
            highlightedShiftKey={highlightedShiftKey}
          />
        </>
      )}
    </div>
  );
}