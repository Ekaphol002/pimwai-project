"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Play, RotateCcw, Star, Check, Swords } from 'lucide-react';
import Link from 'next/link';
import { getGuestLessonsMap, GuestLessonRecord } from '@/lib/guestProgress';
import { isBossStageSubLesson } from '@/lib/lessonGameStage';

export interface SubLesson {
  id: string;
  title?: string;
  mode?: string; // 'character' | 'word'
  hasNewKeys?: boolean;
  status: string; // 'not_started' | 'completed'
  stars?: number;
  wpm?: number;
  acc?: number;
  duration?: number;
}

export interface LessonUnit {
  id: number;
  order: number;
  title: string;
  status: string; // 'completed' | 'resume' | 'start'
  avgSpeed?: string;
  avgAcc?: string;
  time?: string;
  subLessons?: SubLesson[];
}

interface LessonListProps {
  title: string;
  introText?: string;
  lessons: LessonUnit[];
}

function LessonButton({
  status,
  lessonId,
  subLessons = []
}: {
  status: string,
  lessonId: number,
  subLessons?: SubLesson[]
}) {
  const baseStyle = "flex items-center justify-center gap-1 w-24 h-8 text-sm font-bold rounded-lg transition transform duration-200 hover:scale-105";

  if (subLessons.length === 0) return null;

  let targetSubLessonId = subLessons[0].id;

  if (status === 'resume') {
    const nextLesson = subLessons.find(sl => sl.status !== 'completed');
    if (nextLesson) {
      targetSubLessonId = nextLesson.id;
    }
  }

  const targetUrl = `/lesson/${lessonId}/${targetSubLessonId}`;

  if (status === 'completed') {
    return (
      <Link href={targetUrl}>
        <button className={`${baseStyle} bg-white text-green-700 hover:bg-gray-100`}>
          <RotateCcw className="w-3.5 h-3.5" />
          Restart
        </button>
      </Link>
    );
  }
  if (status === 'resume') {
    return (
      <Link href={targetUrl}>
        <button className={`${baseStyle} bg-yellow-400 text-yellow-900 hover:bg-yellow-500`}>
          <Play className="w-3.5 h-3.5 mr-0.5" fill="currentColor" />
          Resume
        </button>
      </Link>
    );
  }
  if (status === 'start') {
    return (
      <Link href={targetUrl}>
        <button className={`${baseStyle} bg-blue-200 text-white hover:bg-blue-200`}>
          <Play className="w-3.5 h-3.5 mr-0.5" fill="currentColor" />
          Start
        </button>
      </Link>
    );
  }
  return null;
}

function InteractiveBar({
  status,
  lessonId,
  subLessonId,
  stars = 0,
  wpm = 0,
  acc = 0,
  isUnitCompleted = false,
  isNextUp = false,
  stageMode = 'word',
  label = ""
}: {
  status: string,
  lessonId: number,
  subLessonId: string,
  stars?: number,
  wpm?: number,
  acc?: number,
  isUnitCompleted?: boolean,
  isNextUp?: boolean,
  stageMode?: 'character' | 'word' | 'game',
  label?: string
}) {
  let colorClass = 'bg-gray-200';
  let isClickable = false;
  const hasPlayed = status === 'completed' || isUnitCompleted || (status === 'resume' && stars > 0);

  if (isUnitCompleted) {
    colorClass = 'bg-[rgb(180,219,155)] hover:bg-[#a3d489]';
    isClickable = true;
  } else {
    if (status === 'completed') {
      colorClass = 'bg-[#5cb5db] hover:bg-[#4ba3c9]';
      isClickable = true;
    } else if (status === 'resume') {
      colorClass = 'bg-yellow-400 hover:bg-yellow-500';
      isClickable = true;
    } else if (isNextUp) {
      colorClass = 'bg-gray-200 hover:bg-yellow-400';
      isClickable = true;
    }
  }

  const barContent = (
    <div className={`h-2 w-full rounded transition-colors duration-200 ${colorClass}`}></div>
  );

  const modeBadge =
    stageMode === 'game' ? (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500 text-[10px] font-extrabold text-white uppercase tracking-wide">
        <Swords className="w-2.5 h-2.5" />
        Game
      </span>
    ) : stageMode === 'character' ? (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-sky-500/90 text-[10px] font-extrabold text-white uppercase tracking-wide">
        Character
      </span>
    ) : (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-500/90 text-[10px] font-extrabold text-white uppercase tracking-wide">
        Word
      </span>
    );

  const tooltipInner = (
    <div className="flex flex-col items-center bg-gray-800/95 hover:bg-gray-800 px-5 py-2.5 rounded-lg backdrop-blur-sm shadow-xl border border-gray-700/60 transition-colors">
      <span className="text-[13px] text-white font-bold mb-1 flex items-center gap-1.5">
        <span>{label}</span>
        {modeBadge}
      </span>
      <div className="flex gap-1 mb-1">
        {[1, 2, 3].map((s) => (
          <Star
            key={s}
            size={14}
            className={
              !hasPlayed
                ? "text-gray-600 fill-gray-600"
                : (s <= stars ? "text-yellow-400 fill-yellow-400" : "text-gray-600 fill-gray-600")
            }
          />
        ))}
      </div>
      <div className="text-[12px] text-gray-300 font-medium px-2 rounded flex gap-2">
        <span>{hasPlayed ? wpm : '-- '} WPM</span>
        <span className="text-gray-500">|</span>
        <span>{hasPlayed ? acc : '-- '}% Acc</span>
      </div>
    </div>
  );

  return (
    <div className="group relative flex-1 transition-[flex] duration-300 ease-out hover:flex-[1.5] hover:z-20 flex flex-col justify-end">
      <div
        className={`absolute bottom-full pb-2 left-1/2 -translate-x-1/2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 whitespace-nowrap z-30 flex flex-col items-center ${
          isClickable ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        {isClickable ? (
          <Link href={`/lesson/${lessonId}/${subLessonId}`} rel="nofollow" className="block cursor-pointer">
            {tooltipInner}
          </Link>
        ) : (
          tooltipInner
        )}
        <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-gray-800/95 -mt-[1px]"></div>
      </div>

      {isClickable ? (
        <Link href={`/lesson/${lessonId}/${subLessonId}`} rel="nofollow" className="block w-full cursor-pointer">
          {barContent}
        </Link>
      ) : (
        <div className="block w-full cursor-default">
          {barContent}
        </div>
      )}
    </div>
  );
}

export default function LessonList({ title, lessons }: LessonListProps) {
  const [guestMap, setGuestMap] = useState<Record<string, GuestLessonRecord>>({});

  useEffect(() => {
    const loadGuest = () => setGuestMap(getGuestLessonsMap());
    loadGuest();
    window.addEventListener('storage', loadGuest);
    window.addEventListener('focus', loadGuest);
    return () => {
      window.removeEventListener('storage', loadGuest);
      window.removeEventListener('focus', loadGuest);
    };
  }, []);

  const mergedLessons = useMemo(() => {
    if (!guestMap || Object.keys(guestMap).length === 0) return lessons;
    return lessons.map((unit) => {
      const subLessons = (unit.subLessons || []).map((sub) => {
        if (sub.status === 'completed') return sub;
        const guestSub = guestMap[sub.id];
        if (!guestSub) return sub;
        return {
          ...sub,
          status: 'completed',
          stars: guestSub.stars,
          wpm: guestSub.wpm,
          acc: guestSub.accuracy,
          duration: guestSub.duration,
        };
      });

      const isAllCompleted = subLessons.length > 0 && subLessons.every((s) => s.status === 'completed');
      const isSomeCompleted = subLessons.some((s) => s.status === 'completed');
      let unitStatus = unit.status;
      if (isAllCompleted) unitStatus = 'completed';
      else if (isSomeCompleted) unitStatus = 'resume';

      const played = subLessons.filter((s) => s.status === 'completed');
      const avgSpeed = played.length > 0
        ? String(Math.round(played.reduce((sum, s) => sum + (s.wpm || 0), 0) / played.length))
        : unit.avgSpeed;
      const avgAcc = played.length > 0
        ? `${Math.round(played.reduce((sum, s) => sum + (s.acc || 0), 0) / played.length)}%`
        : unit.avgAcc;

      const totalSeconds = played.reduce((sum, s) => sum + (s.duration || 0), 0);
      let timeString = unit.time;
      if (totalSeconds > 0) {
        const m = Math.floor(totalSeconds / 60);
        const s = totalSeconds % 60;
        timeString = m > 0 ? `${m}m ${s}s` : `${s}s`;
      }

      return {
        ...unit,
        status: unitStatus,
        avgSpeed,
        avgAcc,
        time: timeString,
        subLessons,
      };
    });
  }, [lessons, guestMap]);

  const cleanTitle = (t: string) => {
    const parts = t.split(':');
    return parts.length > 1 ? parts[1].trim() : t;
  };

  return (
    <div className="w-[90%] bg-[#5cb5db] rounded-b-lg p-6 pt-1 text-white shadow-xl text-left font-logo ml-11">
      <hr className="border-1 mt-4 mb-4" />

      <div className="mb-4 animate-fadeInDown">
        <h1 className="text-2xl font-bold">
          {title} — บทเรียนฝึกพิมพ์สัมผัส 10 นิ้ว
        </h1>
        <p className="text-xs sm:text-sm text-white/90 font-medium mt-1">
          ฝึกวางนิ้วตามหลักการพิมพ์สัมผัสตั้งแต่แป้นเหย้า (ฟ ห ก ด ่ า ส ว) แป้นบน แป้นล่าง สระ และวรรณยุกต์อย่างเป็นระบบ
        </p>
      </div>

      {/* 🏆 Victory Celebration Banner */}
      {mergedLessons.length > 0 && mergedLessons.every(l => l.status === 'completed') && (() => {
        const isBeginner = title.includes('เริ่มต้น') || title.includes('Beginner');
        const isIntermediate = title.includes('ระดับกลาง') || title.includes('ปานกลาง') || title.includes('Intermediate');
        const nextHref = isBeginner ? '/lessons?level=intermediate' : isIntermediate ? '/lessons?level=advanced' : '/';
        const nextLabel = isBeginner || isIntermediate ? 'ระดับต่อไป' : 'ลุยพิมพ์ด่วน';
        const buffName = isBeginner
          ? 'เกราะป้องกัน Double Shield'
          : isIntermediate
            ? 'คำทองคำ Golden Words +15%'
            : 'สถานะปรมาจารย์พิมพ์ไว (Fever Mode)';

        const badgeColor = isBeginner
          ? 'bg-emerald-500 text-white border-emerald-400'
          : isIntermediate
            ? 'bg-amber-500 text-white border-amber-400'
            : 'bg-purple-600 text-white border-purple-500';

        return (
          <div className="mb-4 p-3 px-4 rounded-lg bg-white text-gray-800 animate-fadeInDown flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold shadow-xs">
                <Check className="w-5 h-5 stroke-[2.5]" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-base sm:text-lg font-bold text-gray-800 tracking-tight">
                    สำเร็จการฝึกฝน{title.replace('แบบฝึกหัด - ', '')}ครบทุกบทเรียน
                  </h2>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badgeColor}`}>
                    ปลดล็อก {buffName}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5 font-medium truncate">
                  {isBeginner && 'คุณผ่านเกณฑ์ความแม่นยำแป้นเหย้าทั้งหมดแล้ว พร้อมเริ่มบทเรียนในระดับถัดไป'}
                  {isIntermediate && 'คุณเชี่ยวชาญการก้าวนิ้วข้ามแถวทั้งหมดแล้ว พร้อมฝึกฝนประโยคระดับสูง'}
                  {!isBeginner && !isIntermediate && 'คุณสำเร็จหลักสูตรพิมพ์สัมผัสไทยครบทุกระดับอย่างสมบูรณ์'}
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <Link href={nextHref}>
                <button className="flex items-center justify-center gap-1 w-28 h-8 text-sm font-bold rounded-lg transition transform duration-200 hover:scale-105 bg-yellow-400 text-yellow-900 hover:bg-yellow-500 cursor-pointer shadow-xs">
                  <Play className="w-3.5 h-3.5 mr-0.5" fill="currentColor" />
                  {nextLabel}
                </button>
              </Link>
            </div>
          </div>
        );
      })()}

      <div className="flex flex-col gap-4">
        {mergedLessons.map((unit, index) => (
          <div
            key={unit.id}
            className={`
              flex flex-col gap-3 rounded-lg animate-fadeInDown
              ${unit.status === 'completed' ? 'p-3 bg-[#71b16b] text-white' :
                unit.status === 'start' ? 'p-6 px-3 bg-white text-gray-800' :
                  'p-3 bg-white text-gray-800'
              }
            `}
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <div className="flex items-center gap-4">
              <div className="flex-1 flex items-center gap-4">
                <div className={`
                    flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold
                    border-2
                    ${unit.status === 'completed' ? 'bg-white text-[#71b16b]' : 'border-gray-300 text-gray-500'}
                  `}>
                  {unit.order}
                </div>

                <div className="flex-1">
                  <h2 className={`text-xl font-bold ${unit.status === 'completed' ? 'text-white' : 'text-gray-800'
                    }`}>
                    {unit.title}
                  </h2>

                  {unit.avgSpeed && (
                    <div className="pt-1">
                      <hr className={unit.status === 'completed' ? 'border-[rgb(180,219,155)]' : 'border-gray-300'} />
                      <p className={`text-sm mt-1 ${unit.status === 'completed' ? 'text-green-100' : 'text-gray-500'} flex gap-4`}>
                        <span>Avg Speed: {unit.avgSpeed}</span>
                        <span>Avg Acc: {unit.avgAcc}</span>
                        <span>Time: {unit.time}</span>
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex-shrink-0">
                <LessonButton
                  status={unit.status}
                  lessonId={unit.id}
                  subLessons={unit.subLessons}
                />
              </div>
            </div>

            {/* SubLesson Squares Row */}
            {unit.subLessons && (unit.status === 'completed' || unit.status === 'resume' || unit.status === 'start') && (
              <div className="flex gap-1.5 pt-2 h-3 items-end">
                {unit.subLessons?.map((subLesson, subIndex) => {
                  const displayStars = subLesson.stars || 0;
                  const displayWpm = subLesson.wpm || 0;
                  const displayAcc = subLesson.acc || 0;
                  const subLessonLabel = `${cleanTitle(unit.title)} ${subIndex + 1}`;
                  const isNextUp = subLesson.status === 'not_started' &&
                    (subIndex === 0 || unit.subLessons![subIndex - 1].status === 'completed');
                  const isBossStage =
                    !subLesson.hasNewKeys &&
                    isBossStageSubLesson(unit.id, subIndex, unit.subLessons!.length);
                  const stageMode: 'character' | 'word' | 'game' = isBossStage
                    ? 'game'
                    : subLesson.mode === 'character'
                      ? 'character'
                      : 'word';

                  return (
                    <InteractiveBar
                      key={subLesson.id}
                      status={subLesson.status}
                      lessonId={unit.id}
                      subLessonId={subLesson.id}
                      stars={displayStars}
                      wpm={displayWpm}
                      acc={displayAcc}
                      isUnitCompleted={unit.status === 'completed'}
                      isNextUp={isNextUp}
                      stageMode={stageMode}
                      label={subLessonLabel}
                    />
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
