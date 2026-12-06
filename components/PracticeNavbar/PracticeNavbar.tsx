// components/PracticeNavbar/PracticeNavbar.tsx
"use client";

import Link from 'next/link';
import { ArrowLeft, RotateCcw, Settings, Volume2, VolumeX, Music } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { soundManager } from '@/lib/soundEffects';
import { getGuestLessonsMap, type GuestLessonRecord } from '@/lib/guestProgress';
import QuickAudioModal from '@/components/QuickAudioModal/QuickAudioModal';

export interface PracticeScreenItem {
  id: string;
  href: string;
  title: string;
  mode: 'character' | 'word' | 'game';
  isCompleted?: boolean;
}

type Props = {
  title?: string;
  timer?: string;
  timeProgressPercent?: number;
  currentScreen?: number;
  totalScreens?: number;
  currentMode?: 'character' | 'word' | 'game';
  screenItems?: PracticeScreenItem[];
  backHref?: string;
};

export default function PracticeNavbar({
  title,
  timer,
  timeProgressPercent,
  currentScreen = 1,
  totalScreens = 1,
  currentMode,
  screenItems,
  backHref
}: Props) {
  const pathname = usePathname();
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [selectedKbSound, setSelectedKbSound] = useState('kb1');
  const [isBgmPlaying, setIsBgmPlaying] = useState(false);
  const [guestMap, setGuestMap] = useState<Record<string, GuestLessonRecord>>({});

  useEffect(() => {
    setGuestMap(getGuestLessonsMap());
    const unsubscribe = soundManager.subscribe((state) => {
      setIsBgmPlaying(state.isBgmPlaying);
      setSelectedKbSound(state.selectedKbSound);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const displayTitle = title || "แบบฝึกหัดพิมพ์ดีด";

  const handleRestart = () => {
    window.location.reload();
  };

  const backLink = backHref || (pathname?.includes('test') ? "/tests" : "/lessons");

  return (
    <>
      <nav className="w-full h-14 bg-[#3498db] text-white flex items-center justify-between px-4 shadow-sm z-40 relative">

        {/* ฝั่งซ้าย: ปุ่มย้อนกลับ */}
        <div className="flex-1 flex items-center gap-3">
          <Link href={backLink} className="p-1 rounded-md hover:bg-black/10 transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <span className="font-bold text-xl logo-font">PIMWAI</span>
        </div>

        {/* ตรงกลาง: ชื่อบทเรียน และ ตัวนับด่าน */}
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <span className="text-sm font-semibold line-clamp-1 px-2">{displayTitle}</span>

          {!timer && (
            <div className="flex items-center gap-1.5 text-xs text-white/85">
              <span>
                Screen {currentScreen} of {totalScreens}
              </span>
              {currentMode && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide text-white ${
                    currentMode === 'game'
                      ? 'bg-amber-500'
                      : currentMode === 'character'
                        ? 'bg-indigo-600'
                        : 'bg-emerald-600'
                  }`}
                >
                  {currentMode === 'game' ? 'Game' : currentMode === 'character' ? 'Character' : 'Word'}
                </span>
              )}
            </div>
          )}
        </div>

        {/* ฝั่งขวา: จับเวลา & ปุ่มเครื่องมือ & ปุ่มตั้งค่าเสียง/เพลง */}
        <div className="flex-1 flex items-center justify-end gap-2 sm:gap-3">
          {timer && (
            <div className="flex items-center gap-2 px-3 py-1 rounded-lg mr-2 text-[20px] font-bold bg-white/10">
              <span>{timer}</span>
            </div>
          )}

          <button onClick={handleRestart} className="p-2 rounded-md hover:bg-black/10 transition-colors cursor-pointer" title="เริ่มใหม่ (Restart)">
            <RotateCcw className="w-5 h-5" />
          </button>

          {/* ปุ่มเปิด Quick Audio & YouTube Music Settings Modal */}
          <button
            onClick={() => setShowSettingsModal(true)}
            className="p-2 rounded-md hover:bg-black/10 transition-colors cursor-pointer"
            title="ตั้งค่าเสียงและเพลง (Audio Settings)"
          >
            <Music className="w-5 h-5" />
          </button>
        </div>
      </nav>

      {/* หลอดนับเวลาถอยหลังสำหรับโหมดทดสอบ (ลดจาก 100% -> 0% ติดขอบล่าง Navbar) */}
      {timer && typeof timeProgressPercent === 'number' && (
        <div className="w-full h-1.5 bg-gray-200 overflow-hidden z-40">
          <div
            className={`h-full transition-[width,background-color] duration-1000 linear ${
              timeProgressPercent <= 15
                ? 'bg-red-500'
                : timeProgressPercent <= 30
                  ? 'bg-amber-400'
                  : 'bg-emerald-500'
            }`}
            style={{ width: `${Math.min(100, Math.max(0, timeProgressPercent))}%` }}
          />
        </div>
      )}

      {/* หลอดความคืบหน้าของบทเรียน: ผ่านแล้ว = สีเขียวกดได้, ยังไม่ผ่าน = สีเทากดไม่ได้ */}
      {!timer && totalScreens > 0 && (
        <div
          className="w-full h-2 bg-gray-200 flex z-40"
          title={`ความคืบหน้าบทเรียน ${currentScreen}/${totalScreens} ด่าน`}
        >
          {Array.from({ length: totalScreens }, (_, idx) => {
            const screenNum = idx + 1;
            const isCurrent = screenNum === currentScreen;
            const item = screenItems?.[idx];
            const isCompleted = item
              ? Boolean(item.isCompleted || guestMap[item.id])
              : screenNum < currentScreen;
            const modeText =
              item?.mode === 'game' ? 'Game' : item?.mode === 'character' ? 'Character' : 'Word';
            const segmentTitle = item
              ? `ด่าน ${screenNum}: ${item.title} (โหมด ${modeText})${isCompleted ? ' • ผ่านแล้ว' : ' • ยังไม่ผ่าน'}`
              : `ด่าน ${screenNum}/${totalScreens}`;

            const segmentClass = `flex-1 h-full border-r last:border-r-0 transition-colors duration-200 ${
              isCompleted
                ? 'bg-emerald-500 hover:bg-emerald-400 border-white/75'
                : isCurrent
                  ? 'bg-gray-300 border-gray-400/70'
                  : 'bg-gray-200 border-gray-400/70'
            }`;

            if (isCompleted && item?.href) {
              return (
                <Link
                  key={item.id || screenNum}
                  href={item.href}
                  title={segmentTitle}
                  className={`${segmentClass} cursor-pointer block`}
                />
              );
            }

            return (
              <div
                key={item?.id || screenNum}
                title={segmentTitle}
                className={`${segmentClass} cursor-default`}
              />
            );
          })}
        </div>
      )}

      {/* Unified Quick Audio & YouTube Music Settings Modal */}
      <QuickAudioModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
      />
    </>
  );
}
