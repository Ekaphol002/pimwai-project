"use client";

import React, { useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { KeystrokeAntiCheat } from '@/lib/antiCheat';
import {
    Clock,
    Timer,
    Type,
    Hash,
    AtSign,
    Volume2,
    VolumeX,
    RotateCcw,
    RefreshCw,
    Flame,
    Zap,
    Sparkles,
    Star,
    Infinity as InfinityIcon,
    CheckCircle2,
    Shield,
    ShieldAlert,
    Award,
    ChevronRight,
    Info,
    X,
    Lock,
    Check,
    BookOpen,
    Music,
    Keyboard
} from 'lucide-react';
import ExpBar from '@/components/ExpBar/ExpBar';
import QuickAudioModal from '@/components/QuickAudioModal/QuickAudioModal';
import { calculateRankInfo, getRankMultiplierConfig } from '@/lib/rankUtils';
import { soundManager } from '@/lib/soundEffects';
import { thaiKeyDisplayMap, thaiShiftKeyDisplayMap, subscribeCapsLock, resolveThaiKeyWithCapsLock } from '@/lib/keyMaps';
import toast, { Toaster } from 'react-hot-toast';
import { MONKEYTYPE_THAI_WORDS } from '@/lib/thaiWords';
import { MONKEYTYPE_ENGLISH_WORDS, getEnglishCharFromEvent } from '@/lib/englishWords';
import { getRandomArticle, tokenizeArticle, ArticleItem } from '@/lib/articles';
import RankUpOverlay from '@/components/PracticeResultModal/RankUpOverlay';

// คลังคำภาษาไทยมาตรฐาน Monkeytype (1,000 คำความถี่สูง ตรงตาม Monkeytype Official)
const BASE_THAI_WORDS = MONKEYTYPE_THAI_WORDS;

const TRAILING_PUNCTUATIONS = [",", ".", "-", "?", "!"];
const NUMBERS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
const UPPER_VOWELS = 'ิีึืั็';
const LOWER_VOWELS = 'ฺุู';
const TONES = '่้๊๋์';
const ALL_COMBINING_MARKS = UPPER_VOWELS + LOWER_VOWELS + TONES;

// ตรวจวรรณยุกต์ก่อนสระ ำ ตามลำดับการพิมพ์และ Unicode มาตรฐาน: พยัญชนะ -> วรรณยุกต์ -> สระ ำ (เช่น น้ำ = น + ้ + ำ)
export function toTypingOrder(text: string): string {
    return text.replace(/(\u0E33)([\u0E48-\u0E4B])/g, '$2$1');
}

// ลำดับการแสดงผลมาตรฐาน OpenType: วรรณยุกต์ ก่อน สระอำ
export function toStandardDisplayOrder(text: string): string {
    return text.replace(/(\u0E33)([\u0E48-\u0E4B])/g, '$2$1');
}

// ฟังก์ชันสุ่มคำโดยเน้นคำง่าย/คำที่ใช้บ่อยมากกว่าคำยาก เพื่อความลื่นไหลในการพิมพ์ (75% คำง่าย, 20% คำกลาง, 5% คำยาก)
function pickWeightedWord(pool: string[], isThai: boolean): string {
    if (!pool || pool.length === 0) return '';
    const roll = Math.random();
    if (isThai) {
        if (roll < 0.75) {
            // 75% คำง่ายระดับพื้นฐานในชีวิตประจำวัน (Top 600 คำความถี่สูงสุด)
            const maxIdx = Math.min(600, pool.length);
            return pool[Math.floor(Math.random() * maxIdx)];
        } else if (roll < 0.95) {
            // 20% คำระดับกลาง (อันดับ 600 - 1,800)
            const minIdx = Math.min(600, pool.length);
            const maxIdx = Math.min(1800, pool.length);
            return pool[minIdx + Math.floor(Math.random() * (maxIdx - minIdx))];
        } else {
            // 5% คำระดับสูง/คำเฉพาะ (อันดับ 1,800 ขึ้นไป)
            const minIdx = Math.min(1800, pool.length - 1);
            return pool[minIdx + Math.floor(Math.random() * (pool.length - minIdx))];
        }
    } else {
        // ภาษาอังกฤษ: 75% คำง่าย Top 200, 25% คำระดับกลาง/คลังคำรวม
        if (roll < 0.75) {
            const maxIdx = Math.min(200, pool.length);
            return pool[Math.floor(Math.random() * maxIdx)];
        } else {
            const minIdx = Math.min(200, pool.length);
            return pool[minIdx + Math.floor(Math.random() * (pool.length - minIdx))];
        }
    }
}

// ฟังก์ชันสุ่มชุดคำ (รองรับทั้งภาษาไทยและอังกฤษ พร้อมบัฟ Golden Rush: เพิ่มโอกาสเจอคำสีทองเป็น 15%)
function generateWordList(
    count: number,
    withPunct: boolean,
    withNum: boolean,
    hasIntermediatePerk: boolean = false,
    currentLanguage: 'thai' | 'english' = 'thai'
): { word: string; isGolden: boolean }[] {
    const list: { word: string; isGolden: boolean }[] = [];
    const goldenChance = hasIntermediatePerk ? 0.15 : 0.08;
    const isThai = currentLanguage === 'thai';
    const pool = currentLanguage === 'english' ? MONKEYTYPE_ENGLISH_WORDS : BASE_THAI_WORDS;
    const usedWords = new Set<string>();

    for (let i = 0; i < count; i++) {
        // ป้องกันคำซ้ำในรอบเดียวกัน (Deduplication) พร้อมเลือกคำง่ายเป็นหลัก
        let base = pickWeightedWord(pool, isThai);
        let attempts = 0;
        while (usedWords.has(base) && attempts < 10 && usedWords.size < pool.length) {
            base = pickWeightedWord(pool, isThai);
            attempts++;
        }
        usedWords.add(base);

        if (withNum && Math.random() < 0.25) {
            const num = NUMBERS[Math.floor(Math.random() * NUMBERS.length)];
            base = Math.random() < 0.5 ? `${base}${num}` : `${num}${base}`;
        }

        // เครื่องหมายวรรคตอน: จัดรูปแบบสมบูรณ์ (วงเล็บครบคู่, เครื่องหมายคำพูดครบคู่ ไม่ปล่อยวงเล็บเปิดตัวเดียว)
        if (withPunct && Math.random() < 0.25) {
            const punctRoll = Math.random();
            if (punctRoll < 0.2) {
                base = `(${base})`;
            } else if (punctRoll < 0.35) {
                base = `"${base}"`;
            } else {
                const p = TRAILING_PUNCTUATIONS[Math.floor(Math.random() * TRAILING_PUNCTUATIONS.length)];
                base = `${base}${p}`;
            }
        }

        // จัดลำดับการพิมพ์ภาษาไทยให้ถูกต้อง: ตรวจ ำ ก่อนวรรณยุกต์ (เฉพาะภาษาไทย)
        if (currentLanguage === 'thai') {
            base = toTypingOrder(base);
        }

        const isGolden = Math.random() < goldenChance;
        list.push({ word: base, isGolden });
    }
    return list;
}

export default function FarmPage() {
    const { data: session, status } = useSession();

    // Settings
    const [language, setLanguage] = useState<'thai' | 'english'>('thai');
    const [mode, setMode] = useState<'time' | 'words' | 'zen' | 'quote'>('zen');
    const [zenType, setZenType] = useState<'words' | 'quote'>('words');
    const [quoteLength, setQuoteLength] = useState<'all' | 'short' | 'medium' | 'long'>('all');
    const [currentArticle, setCurrentArticle] = useState<ArticleItem | null>(null);
    const currentArticleRef = useRef<ArticleItem | null>(null);
    const [timeLimit, setTimeLimit] = useState<number>(30);
    const [wordLimit, setWordLimit] = useState<number>(50);
    const isArticleMode = mode === 'quote' || (mode === 'zen' && zenType === 'quote');
    const [includePunctuation, setIncludePunctuation] = useState<boolean>(false);
    const [includeNumbers, setIncludeNumbers] = useState<boolean>(false);
    const [isSoundOn, setIsSoundOn] = useState<boolean>(true);
    const [isAudioModalOpen, setIsAudioModalOpen] = useState<boolean>(false);
    const [isBgmPlaying, setIsBgmPlaying] = useState<boolean>(false);

    // 📱 Mobile Typing Support
    const mobileInputRef = useRef<HTMLInputElement>(null);
    const [isMobileFocused, setIsMobileFocused] = useState<boolean>(false);

    // ซิงค์สถานะเสียงคีย์บอร์ดและเพลงพื้นหลังกับ soundManager แบบเรียลไทม์
    useEffect(() => {
        const unsub = soundManager.subscribe((state) => {
            setIsSoundOn(state.selectedKbSound !== 'none');
            setIsBgmPlaying(state.isBgmPlaying);
        });
        return () => unsub();
    }, []);

    // 💾 บันทึกและจดจำตัวเลือกทั้งหมดของผู้ใช้ในรหัสนั้นๆ (Account-specific Settings Memory)
    useEffect(() => {
        try {
            const email = session?.user?.email;
            const prefix = email ? `pimwai_farm_${email}_` : 'pimwai_farm_';

            const savedLang = localStorage.getItem(prefix + 'lang') || localStorage.getItem('pimwai_farm_lang');
            if (savedLang === 'thai' || savedLang === 'english') {
                setLanguage(savedLang);
            }

            const savedMode = localStorage.getItem(prefix + 'mode') || localStorage.getItem('pimwai_farm_mode');
            if (savedMode === 'time' || savedMode === 'words' || savedMode === 'zen' || savedMode === 'quote') {
                setMode(savedMode);
            }

            const savedZenType = localStorage.getItem(prefix + 'zen_type') || localStorage.getItem('pimwai_farm_zen_type');
            if (savedZenType === 'words' || savedZenType === 'quote') {
                setZenType(savedZenType);
            }

            const savedQuoteLength = localStorage.getItem(prefix + 'quote_length');
            if (savedQuoteLength === 'all' || savedQuoteLength === 'short' || savedQuoteLength === 'medium' || savedQuoteLength === 'long') {
                setQuoteLength(savedQuoteLength);
            }

            const savedTimeLimit = localStorage.getItem(prefix + 'time_limit');
            if (savedTimeLimit && !isNaN(Number(savedTimeLimit))) {
                setTimeLimit(Number(savedTimeLimit));
            }

            const savedWordLimit = localStorage.getItem(prefix + 'word_limit');
            if (savedWordLimit && !isNaN(Number(savedWordLimit))) {
                setWordLimit(Number(savedWordLimit));
            }

            const savedPunct = localStorage.getItem(prefix + 'punct');
            if (savedPunct !== null) {
                setIncludePunctuation(savedPunct === 'true');
            }

            const savedNum = localStorage.getItem(prefix + 'num');
            if (savedNum !== null) {
                setIncludeNumbers(savedNum === 'true');
            }

            const savedSound = localStorage.getItem(prefix + 'sound');
            if (savedSound !== null) {
                setIsSoundOn(savedSound === 'true');
            }
        } catch (e) { }
    }, [session?.user?.email]);

    // บันทึกการเปลี่ยนแปลงค่าตัวเลือกลง LocalStorage อัตโนมัติสำหรับรหัสนั้นๆ
    useEffect(() => {
        try {
            const email = session?.user?.email;
            const prefix = email ? `pimwai_farm_${email}_` : 'pimwai_farm_';

            localStorage.setItem(prefix + 'lang', language);
            localStorage.setItem(prefix + 'mode', mode);
            localStorage.setItem(prefix + 'zen_type', zenType);
            localStorage.setItem(prefix + 'quote_length', quoteLength);
            localStorage.setItem(prefix + 'time_limit', String(timeLimit));
            localStorage.setItem(prefix + 'word_limit', String(wordLimit));
            localStorage.setItem(prefix + 'punct', String(includePunctuation));
            localStorage.setItem(prefix + 'num', String(includeNumbers));
            localStorage.setItem(prefix + 'sound', String(isSoundOn));

            // บันทึกแบบ fallback สำหรับ guest
            localStorage.setItem('pimwai_farm_lang', language);
            localStorage.setItem('pimwai_farm_mode', mode);
            localStorage.setItem('pimwai_farm_zen_type', zenType);
        } catch (e) { }
    }, [session?.user?.email, language, mode, zenType, quoteLength, timeLimit, wordLimit, includePunctuation, includeNumbers, isSoundOn]);

    // Database & User EXP State
    const [userTotalExp, setUserTotalExp] = useState<number>(0);
    const [isTop10User, setIsTop10User] = useState<boolean>(false);
    const isTop10UserRef = useRef<boolean>(false);
    const [isUserLoaded, setIsUserLoaded] = useState<boolean>(false);
    const [rankUpData, setRankUpData] = useState<{ prevRank: number; currentRank: number; currentRankName: string } | null>(null);
    const [starUpData, setStarUpData] = useState<{ rank: number; stars: number } | null>(null);
    const lastSeenRankRef = useRef<number | null>(null);
    const lastSeenStarsRef = useRef<number | null>(null);

    // 🎖️ Lesson Perks System
    const [realLessonPerks, setRealLessonPerks] = useState<{
        beginner: boolean;
        intermediate: boolean;
        advanced: boolean;
    }>({
        beginner: false,
        intermediate: false,
        advanced: false
    });

    const [lessonPerks, setLessonPerks] = useState<{
        beginner: boolean;
        intermediate: boolean;
        advanced: boolean;
    }>({
        beginner: false,
        intermediate: false,
        advanced: false
    });

    // 🛡️ Perk State: Double Shield (Beginner)
    const [shieldsLeft, setShieldsLeft] = useState<number>(0);

    // 🔥 Perk State: Fever Mode (Advanced)
    const [isFeverActive, setIsFeverActive] = useState<boolean>(false);
    const [feverTimeLeft, setFeverTimeLeft] = useState<number>(0);

    // Modal State
    const [isPerkModalOpen, setIsPerkModalOpen] = useState<boolean>(false);
    const [isSeoExpanded, setIsSeoExpanded] = useState<boolean>(false);
    const seoToggleButtonRef = useRef<HTMLButtonElement>(null);
    const seoToggleButtonTopRef = useRef<number | null>(null);

    useLayoutEffect(() => {
        const previousTop = seoToggleButtonTopRef.current;
        const button = seoToggleButtonRef.current;
        if (previousTop === null || !button) return;

        seoToggleButtonTopRef.current = null;
        const topShift = button.getBoundingClientRect().top - previousTop;
        if (Math.abs(topShift) > 1) window.scrollBy(0, topShift);
    }, [isSeoExpanded]);

    useEffect(() => {
        try {
            const savedSeo = localStorage.getItem('pimwai_seo_expanded');
            if (savedSeo === 'true') {
                setIsSeoExpanded(true);
            }
        } catch {
            // ignore
        }
    }, []);

    const toggleSeoExpanded = () => {
        seoToggleButtonTopRef.current = seoToggleButtonRef.current?.getBoundingClientRect().top ?? null;
        setIsSeoExpanded(prev => {
            const next = !prev;
            try {
                localStorage.setItem('pimwai_seo_expanded', String(next));
            } catch {
                // ignore
            }
            return next;
        });
    };

    // Floating Notification Toasts
    const [bountyToast, setBountyToast] = useState<{ id: number; text: string; amount: number; isGolden?: boolean } | null>(null);
    const [shieldToast, setShieldToast] = useState<{ id: number; text: string } | null>(null);

    // 🎈 Floating Word Badges (Bounty & Shield Protection บนหัวคำโดยตรง)
    const [wordFloatingBadges, setWordFloatingBadges] = useState<{
        id: number;
        wordIdx: number;
        type: 'bounty' | 'golden_bounty' | 'fever_bounty' | 'shield';
        text: string;
        amount?: number;
    }[]>([]);

    // Words & Typing State
    const [wordList, setWordList] = useState<{ word: string; isGolden: boolean }[]>([]);
    const [activeWordIdx, setActiveWordIdx] = useState<number>(0);
    const [inputBuffer, setInputBuffer] = useState<string>("");
    const [completedWordsStatus, setCompletedWordsStatus] = useState<('correct' | 'incorrect')[]>([]);
    const [typedWordsHistory, setTypedWordsHistory] = useState<string[]>([]);
    const [caretCoords, setCaretCoords] = useState<{ left: number; top: number; height: number }>({
        left: 0,
        top: 0,
        height: 0
    });
    const [isTyping, setIsTyping] = useState<boolean>(false);
    const [isCapsLockOn, setIsCapsLockOn] = useState<boolean>(false);
    const isCapsLockOnRef = useRef<boolean>(false);

    // Live Metrics
    const [combo, setCombo] = useState<number>(0);
    const [maxCombo, setMaxCombo] = useState<number>(0);
    const [multiplier, setMultiplier] = useState<number>(1.0);
    const [roundExpEarned, setRoundExpEarned] = useState<number>(0);
    const [todayExpEarned, setTodayExpEarned] = useState<number>(0);
    const [currentWpm, setCurrentWpm] = useState<number>(0);
    const [accuracy, setAccuracy] = useState<number>(100);

    // ⏱️ Farm Playtime Tracking States (เวลาฟาร์มสะสม, เวลาฟาร์มวันนี้, และ เวลาเซสชันปัจจุบัน)
    const [totalFarmTimeSeconds, setTotalFarmTimeSeconds] = useState<number>(0);
    const [todayFarmTimeSeconds, setTodayFarmTimeSeconds] = useState<number>(() => {
        if (typeof window !== 'undefined') {
            try {
                const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
                const cached = localStorage.getItem(`pimwai_today_farm_time_${todayKey}`);
                return cached ? Math.max(0, parseInt(cached, 10)) : 0;
            } catch (e) { }
        }
        return 0;
    });
    const todayFarmTimeSecondsRef = useRef<number>(todayFarmTimeSeconds);
    useEffect(() => {
        todayFarmTimeSecondsRef.current = todayFarmTimeSeconds;
        if (typeof window !== 'undefined' && todayFarmTimeSeconds > 0) {
            try {
                const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
                const prev = parseInt(localStorage.getItem(`pimwai_today_farm_time_${todayKey}`) || '0', 10);
                if (todayFarmTimeSeconds > prev) {
                    localStorage.setItem(`pimwai_today_farm_time_${todayKey}`, String(todayFarmTimeSeconds));
                }
            } catch (e) { }
        }
    }, [todayFarmTimeSeconds]);

    // บันทึก EXP วันนี้ลง LocalStorage แยกตามบัญชีและวันที่ (เวลาไทย) เพื่อคงค่าทันทีแม้รีเฟรชหน้า
    useEffect(() => {
        if (typeof window === 'undefined' || !isUserLoaded) return;
        try {
            const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
            const userKey = session?.user?.email || 'guest';
            localStorage.setItem(`pimwai_today_farm_exp_${userKey}_${todayKey}`, String(todayExpEarned));
        } catch (e) { }
    }, [todayExpEarned, isUserLoaded, session?.user?.email]);
    const [sessionPlayTimeSeconds, setSessionPlayTimeSeconds] = useState<number>(0);
    const roundIdRef = useRef<string>(`rnd_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`);

    // Counters for Stats
    const [correctKeystrokes, setCorrectKeystrokes] = useState<number>(0);
    const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);
    const [startTime, setStartTime] = useState<number | null>(null);
    const [timeLeft, setTimeLeft] = useState<number>(30);
    const [isFinished, setIsFinished] = useState<boolean>(false);
    const isFinishedRef = useRef<boolean>(false);
    const isRepeatPracticeRef = useRef<boolean>(false);
    const [isRepeatPractice, setIsRepeatPractice] = useState<boolean>(false);
    const roundExpEarnedRef = useRef<number>(0);
    const [endTime, setEndTime] = useState<number | null>(null);

    // แปลงเวลาเป็นข้อความภาษาไทย (เช่น "1 ชม. 25 นาที" หรือ "45 นาที 10 วิ" หรือ "15 วิ")
    const formatFarmTimeDetailed = (totalSec: number) => {
        if (!totalSec || totalSec <= 0) return "0 วิ";
        const hours = Math.floor(totalSec / 3600);
        const minutes = Math.floor((totalSec % 3600) / 60);
        const seconds = totalSec % 60;

        if (hours > 0) {
            return `${hours} ชม. ${minutes > 0 ? `${minutes} นาที` : ''} ${seconds > 0 ? `${seconds} วิ` : ''}`.trim();
        }
        if (minutes > 0) {
            return `${minutes} นาที ${seconds > 0 ? `${seconds} วิ` : ''}`.trim();
        }
        return `${seconds} วิ`;
    };

    const formatSessionTimer = (sec: number) => {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    };

    const typingContainerRef = useRef<HTMLDivElement>(null);
    const caretElementRef = useRef<HTMLDivElement>(null);
    const wordElementsRef = useRef<(HTMLSpanElement | null)[]>([]);
    const typedPartRef = useRef<HTMLSpanElement>(null);
    const pendingSyncExpRef = useRef<number>(0);
    const isSyncingRef = useRef<boolean>(false);
    const lastSyncTimeRef = useRef<number>(Date.now());
    const lastTypingTimeRef = useRef<number>(0); // บันทึก timestamp ของการกดแป้นพิมพ์ครั้งล่าสุด
    const lastTimerTickTimeRef = useRef<number>(0); // บันทึก timestamp ของรอบตรวจจับเวลาก่อนหน้า
    const activeTypingAccumulatedMsRef = useRef<number>(0); // สะสมมิลลิวินาทีที่พิมพ์จริง เพื่อตัดเป็น 1 วินาทีเป๊ะๆ
    const unsyncedPlayTimeSecondsRef = useRef<number>(0); // สะสมเวลาที่พิมพ์จริงเพื่อส่งไปบันทึก
    const unsyncedWordsCountRef = useRef<number>(0); // สะสมจำนวนคำที่พิมพ์จบเพื่อส่งไปบันทึก
    const sessionPlayTimeSecondsRef = useRef<number>(0); // บันทึกเวลาเล่นในเซสชันปัจจุบันเพื่อคำนวณ WPM แม่นยำ
    const startTimeRef = useRef<number | null>(null); // บันทึกเวลาเริ่มพิมพ์จริง
    const recentCorrectKeyTimesRef = useRef<number[]>([]); // บันทึกเวลาที่พิมพ์ถูกของแต่ละตัวอักษรเพื่อคำนวณ WPM แบบสด
    const totalCorrectKeystrokesCountRef = useRef<number>(0);
    const totalAllKeystrokesCountRef = useRef<number>(0);
    const maxExpCharIdxRef = useRef<number>(0);
    const wordExpEarnedRef = useRef<number>(0); // สะสม EXP ที่ได้จากตัวอักษรในคำปัจจุบัน เพื่อนำไปสรุปรวมแสดงตอนเคาะจบคำ
    const currentRoundStartingWordsRef = useRef<{ word: string; isGolden: boolean }[]>([]);

    // 🔒 Anti-Exploit Tracking Refs
    // 1. ตรวจจับการกด Backspace ในคำปัจจุบัน (ถ้ากด จะหมดสิทธิ์รับ Flawless Bounty ทันที)
    const wordHasBackspaceRef = useRef<boolean>(false);
    // 2. ป้องกันการปั๊ม EXP: แต่ละ index ของคำจะได้รางวัล Flawless เพียง 1 ครั้งเท่านั้น
    const rewardedWordIndicesRef = useRef<Set<number>>(new Set());

    // Sync Live Refs เพื่อป้องกัน Stale Closures ใน Event Listeners
    const shieldsLeftRef = useRef<number>(0);
    const lessonPerksRef = useRef(lessonPerks);
    const isFeverActiveRef = useRef<boolean>(false);
    const comboRef = useRef<number>(0);
    const userTotalExpRef = useRef<number>(userTotalExp);

    useEffect(() => { shieldsLeftRef.current = shieldsLeft; }, [shieldsLeft]);
    useEffect(() => { lessonPerksRef.current = lessonPerks; }, [lessonPerks]);
    useEffect(() => { isFeverActiveRef.current = isFeverActive; }, [isFeverActive]);
    useEffect(() => { comboRef.current = combo; }, [combo]);
    useEffect(() => { userTotalExpRef.current = userTotalExp; }, [userTotalExp]);

    useEffect(() => {
        const unsubscribe = subscribeCapsLock((isOn) => {
            setIsCapsLockOn(isOn);
            isCapsLockOnRef.current = isOn;
        });
        return () => unsubscribe();
    }, []);

    // เมื่อสลับ CapsLock ในโหมดคำศัพท์ภาษาอังกฤษ ให้ปรับตัวอักษรที่พิมพ์ค้างอยู่ในคำปัจจุบันให้ตรงกับตัวพิมพ์ใหญ่/เล็กทันที
    useEffect(() => {
        const isCurrentArticle = mode === 'quote' || (mode === 'zen' && zenType === 'quote');
        if (language === 'english' && !isCurrentArticle) {
            setInputBuffer(prev => prev ? (isCapsLockOn ? prev.toUpperCase() : prev.toLowerCase()) : prev);
        }
    }, [isCapsLockOn, language, mode, zenType]);

    // Helper Functions สำหรับแจ้งเตือน Toast
    const triggerBountyToast = useCallback((text: string, amount: number, isGolden: boolean = false) => {
        const id = Date.now();
        setBountyToast({ id, text, amount, isGolden });
        setTimeout(() => {
            setBountyToast(prev => prev?.id === id ? null : prev);
        }, 1800);
    }, []);

    const triggerShieldToast = useCallback((text: string) => {
        const id = Date.now();
        setShieldToast({ id, text });
        setTimeout(() => {
            setShieldToast(prev => prev?.id === id ? null : prev);
        }, 1800);
    }, []);

    // 🎈 ทริกเกอร์ให้ป๊อปอัปเด้งลอยขึ้นบนหัวคำนั้นโดยตรง (โบนัสเคาะถูก / โบนัสคำทอง / โบนัสฟีเวอร์ / เกราะป้องกัน)
    const triggerWordFloater = useCallback((wordIdx: number, type: 'bounty' | 'golden_bounty' | 'fever_bounty' | 'shield', text: string, amount?: number) => {
        const id = Date.now() + Math.random();
        setWordFloatingBadges(prev => [...prev.slice(-5), { id, wordIdx, type, text, amount }]);
        setTimeout(() => {
            setWordFloatingBadges(prev => prev.filter(item => item.id !== id));
        }, 1450);
    }, []);

    // ตรวจจับการเลื่อนเมาส์: ให้เคอร์เซอร์กลับมากระพริบเมื่อเลื่อนเมาส์
    useEffect(() => {
        const handleMouseMove = () => {
            setIsTyping(false);
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    // คำนวณตำแหน่งเคอร์เซอร์ระดับคอนเทนเนอร์ ให้เลื่อนสมูทระดับ 60fps ทันทีในเฟรมเดียวกัน (Zero Re-render Lag)
    const updateCaretPosition = useCallback(() => {
        const currentWordEl = wordElementsRef.current[activeWordIdx];
        if (!currentWordEl) return;

        let typedWidth = 0;
        if (typedPartRef.current) {
            typedWidth = typedPartRef.current.getBoundingClientRect().width;
        }

        const left = currentWordEl.offsetLeft + typedWidth;
        const top = currentWordEl.offsetTop + 4;
        const height = Math.max(26, currentWordEl.offsetHeight - 8);

        if (caretElementRef.current) {
            caretElementRef.current.style.height = `${height}px`;
            caretElementRef.current.style.transform = `translate3d(${left}px, ${top}px, 0)`;
        }
    }, [activeWordIdx]);

    useLayoutEffect(() => {
        updateCaretPosition();
    }, [inputBuffer, activeWordIdx, wordList, isCapsLockOn, updateCaretPosition]);

    useEffect(() => {
        const handleResize = () => updateCaretPosition();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [updateCaretPosition]);

    // 🎯 ตรวจจับการเลื่อนแรงค์ และการขึ้นดาวอัตโนมัติระหว่างเล่น
    useEffect(() => {
        if (!isUserLoaded || lastSeenRankRef.current === null) return;
        const currentInfo = calculateRankInfo(userTotalExp, isTop10User);

        // 1. ตรวจจับ Rank Up
        if (currentInfo.rank > lastSeenRankRef.current) {
            const prevR = lastSeenRankRef.current;
            lastSeenRankRef.current = currentInfo.rank;
            lastSeenStarsRef.current = currentInfo.stars;
            setRankUpData({
                prevRank: prevR,
                currentRank: currentInfo.rank,
                currentRankName: currentInfo.thaiRankName || currentInfo.rankName
            });
        }
        // 2. ตรวจจับ Star Up (เฉพาะ Rank 1 - 6 ที่มีระบบดาว)
        else if (
            currentInfo.rank === lastSeenRankRef.current &&
            currentInfo.rank < 7 &&
            lastSeenStarsRef.current !== null &&
            currentInfo.stars > lastSeenStarsRef.current
        ) {
            lastSeenStarsRef.current = currentInfo.stars;
            setStarUpData({
                rank: currentInfo.rank,
                stars: currentInfo.stars
            });
        }
    }, [userTotalExp, isTop10User, isUserLoaded]);

    // 1. Fetch User Profile เมื่อเปิดหน้าเว็บ (รวม Lesson Perks และ Guest Mode)
    useEffect(() => {
        // รอให้สถานะ session ตรวจสอบเสร็จก่อน เพื่อป้องกัน race condition ที่คิดว่าเป็น Guest ชั่วคราว
        if (status === 'loading') return;

        fetch('/api/user/profile', { cache: 'no-store' })
            .then(res => res.json())
            .then(data => {
                if (data.success && data.user) {
                    let exp = data.user.currentExp || 0;

                    // 🌟 ถ้ามีแต้ม Guest ที่กำลังรอซิงค์เข้าบัญชีผ่าน GuestProgressSync ให้รวมแสดงผลทันทีโดยไม่ลบทิ้งก่อนซิงค์เสร็จ
                    try {
                        const savedGuestExp = localStorage.getItem('pimwai_guest_exp');
                        if (savedGuestExp) {
                            const parsedGuestExp = parseInt(savedGuestExp, 10);
                            if (!isNaN(parsedGuestExp) && parsedGuestExp > 0) {
                                exp = exp === 0 ? parsedGuestExp : exp + parsedGuestExp;
                            }
                        }
                    } catch (e) { }

                    setUserTotalExp(exp);
                    userTotalExpRef.current = exp;

                    if (typeof data.user.farmTimeSeconds === 'number') {
                        setTotalFarmTimeSeconds(data.user.farmTimeSeconds);
                    }
                    if (typeof data.user?.todayFarmTimeSeconds === 'number') {
                        setTodayFarmTimeSeconds(prev => Math.max(prev, data.user.todayFarmTimeSeconds));
                    }
                    try {
                        const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
                        const userKey = data.user.email || session?.user?.email || 'guest';
                        const cachedTodayExp = parseInt(localStorage.getItem(`pimwai_today_farm_exp_${userKey}_${todayKey}`) || '0', 10) || 0;
                        const serverTodayExp = typeof data.user?.todayFarmExp === 'number' ? data.user.todayFarmExp : 0;
                        setTodayExpEarned(Math.max(cachedTodayExp, serverTodayExp));
                    } catch (e) {
                        if (typeof data.user?.todayFarmExp === 'number') {
                            setTodayExpEarned(data.user.todayFarmExp);
                        }
                    }

                    const isTop10 = Boolean(data.isTop10 || data.user?.isTop10 || data.user?.rank === 7);
                    setIsTop10User(isTop10);
                    isTop10UserRef.current = isTop10;

                    const perks = data.lessonPerks || data.user.lessonPerks || {
                        beginner: false,
                        intermediate: false,
                        advanced: false
                    };
                    setRealLessonPerks(perks);
                    setLessonPerks(perks);
                    lessonPerksRef.current = perks;
                    if (perks.beginner) {
                        setShieldsLeft(2);
                        shieldsLeftRef.current = 2;
                    }
                    // อัปเดตตัวคูณเริ่มต้นตามโปรไฟล์จริง
                    const rInfo = calculateRankInfo(exp, isTop10);
                    lastSeenRankRef.current = rInfo.rank;
                    lastSeenStarsRef.current = rInfo.stars;
                    const rCfg = getRankMultiplierConfig(rInfo.rank, rInfo.stars);
                    const baseMul = rCfg.totalBaseMultiplier + (perks.advanced ? 0.5 : 0);
                    setMultiplier(baseMul);
                    setIsUserLoaded(true);
                } else {
                    // 🌟 Guest Mode (ผู้เล่นไม่ได้ล็อกอิน): โหลด EXP ที่เคยบันทึกไว้ใน localStorage
                    try {
                        const savedGuestExp = localStorage.getItem('pimwai_guest_exp');
                        const guestExp = savedGuestExp ? parseInt(savedGuestExp, 10) || 0 : 0;
                        setUserTotalExp(guestExp);
                        userTotalExpRef.current = guestExp;
                        const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
                        const cachedGuestTodayExp = parseInt(localStorage.getItem(`pimwai_today_farm_exp_guest_${todayKey}`) || '0', 10) || 0;
                        setTodayExpEarned(cachedGuestTodayExp);
                        const rInfo = calculateRankInfo(guestExp);
                        lastSeenRankRef.current = rInfo.rank;
                        const rCfg = getRankMultiplierConfig(rInfo.rank, rInfo.stars);
                        setMultiplier(rCfg.totalBaseMultiplier);
                    } catch (e) {
                        setUserTotalExp(0);
                        userTotalExpRef.current = 0;
                    }
                    setIsUserLoaded(true);
                }
            })
            .catch(() => {
                // 🌟 Guest Mode Fallback
                try {
                    const savedGuestExp = localStorage.getItem('pimwai_guest_exp');
                    const guestExp = savedGuestExp ? parseInt(savedGuestExp, 10) || 0 : 0;
                    setUserTotalExp(guestExp);
                    userTotalExpRef.current = guestExp;
                    const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
                    const cachedGuestTodayExp = parseInt(localStorage.getItem(`pimwai_today_farm_exp_guest_${todayKey}`) || '0', 10) || 0;
                    setTodayExpEarned(cachedGuestTodayExp);
                    const rInfo = calculateRankInfo(guestExp);
                    const rCfg = getRankMultiplierConfig(rInfo.rank, rInfo.stars);
                    setMultiplier(rCfg.totalBaseMultiplier);
                } catch (e) {
                    setUserTotalExp(0);
                    userTotalExpRef.current = 0;
                }
                setIsUserLoaded(true);
            });
    }, [session?.user?.email, (session?.user as any)?.id, status]);

    // 2. เริ่มต้นหรือเริ่มรอบคำต่อไป (คำต่อไป / Next Words)
    const nextNewWords = useCallback((overrideLang?: 'thai' | 'english' | unknown) => {
        // 🛡️ หากกดข้าม/เริ่มใหม่กลางคัน
        if (!isFinishedRef.current && (roundExpEarnedRef.current > 0 || pendingSyncExpRef.current > 0)) {
            if (activeWordIdxRef.current >= 3 || roundExpEarnedRef.current >= 50) {
                // ถ้าพิมพ์ไปได้น้ำได้เนื้อแล้ว (เช่น Zen mode หรือเล่นไปยาวๆ แล้วกดคำถัดไป) ให้ซิงค์แต้มขึ้นฐานข้อมูลทันที ไม่ทิ้งแต้มเด็ดขาด
                syncExpToDatabase(undefined, true);
            } else {
                const expToCancel = roundExpEarnedRef.current;
                if (expToCancel > 0) {
                    setUserTotalExp(prev => Math.max(0, prev - expToCancel));
                    userTotalExpRef.current = Math.max(0, userTotalExpRef.current - expToCancel);
                    setTodayExpEarned(prev => Math.max(0, prev - expToCancel));
                }
                pendingSyncExpRef.current = 0;
                unsyncedWordsCountRef.current = 0;
                unsyncedPlayTimeSecondsRef.current = 0;
            }
        }

        // รีเซ็ตสถานะโหมดฝึกซ้ำ เพื่อให้รอบคำใหม่ได้รับ EXP ปกติ
        isRepeatPracticeRef.current = false;
        setIsRepeatPractice(false);

        const activeLang = (overrideLang === 'thai' || overrideLang === 'english') ? overrideLang : language;
        let newWords: { word: string; isGolden: boolean }[] = [];

        const isCurrentArticleMode = mode === 'quote' || (mode === 'zen' && zenType === 'quote');

        if (isCurrentArticleMode) {
            const article = getRandomArticle(activeLang, quoteLength, currentArticleRef.current?.id);
            currentArticleRef.current = article;
            setCurrentArticle(article);
            const tokens = tokenizeArticle(article.text, activeLang);
            newWords = tokens.map((t, idx) => ({
                word: activeLang === 'thai' ? toTypingOrder(t) : t,
                isGolden: mode === 'quote' && idx === tokens.length - 1
            }));
        } else {
            const count = mode === 'words' ? wordLimit : 100;
            newWords = generateWordList(count, includePunctuation, includeNumbers, lessonPerksRef.current.intermediate, activeLang);
            currentArticleRef.current = null;
            setCurrentArticle(null);
        }

        currentRoundStartingWordsRef.current = newWords;
        setWordList(newWords);
        setActiveWordIdx(0);
        activeWordIdxRef.current = 0;
        setInputBuffer("");
        maxExpCharIdxRef.current = 0;
        wordExpEarnedRef.current = 0;
        setCompletedWordsStatus([]);
        setTypedWordsHistory([]);
        comboRef.current = 0;
        setCombo(0);

        // รีเซ็ตการป้องกันบั๊ก & ฟาร์ม EXP
        wordHasBackspaceRef.current = false;
        rewardedWordIndicesRef.current.clear();
        setWordFloatingBadges([]);

        // รีเซ็ตเกราะและ Fever
        setShieldsLeft(lessonPerksRef.current.beginner ? 2 : 0);
        setIsFeverActive(false);
        setFeverTimeLeft(0);

        // คำนวณ Base Multiplier จาก Rank ปัจจุบัน
        const rInfo = calculateRankInfo(userTotalExpRef.current, isTop10UserRef.current);
        const rCfg = getRankMultiplierConfig(rInfo.rank, rInfo.stars);
        const baseMul = rCfg.totalBaseMultiplier + (lessonPerksRef.current.advanced ? 0.5 : 0);
        const initialMul = Number((baseMul + (newWords[0]?.isGolden ? 1.0 : 0)).toFixed(2));
        setMultiplier(initialMul);

        setCurrentWpm(0);
        currentWpmRef.current = 0;
        setAccuracy(100);
        accuracyRef.current = 100;
        setCorrectKeystrokes(0);
        setTotalKeystrokes(0);
        setRoundExpEarned(0);
        roundExpEarnedRef.current = 0;
        setSessionPlayTimeSeconds(0);
        sessionPlayTimeSecondsRef.current = 0;
        lastTypingTimeRef.current = 0;
        lastTimerTickTimeRef.current = 0;
        activeTypingAccumulatedMsRef.current = 0;
        unsyncedPlayTimeSecondsRef.current = 0;
        recentCorrectKeyTimesRef.current = [];
        totalCorrectKeystrokesCountRef.current = 0;
        totalAllKeystrokesCountRef.current = 0;
        setStartTime(null);
        startTimeRef.current = null;
        setTimeLeft(timeLimit);
        setIsFinished(false);
        isFinishedRef.current = false;
        antiCheatRef.current.reset();
        botDetectedRef.current = false;
        roundIdRef.current = `rnd_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        setEndTime(null);
    }, [mode, zenType, wordLimit, timeLimit, includePunctuation, includeNumbers, language, quoteLength]);

    const handleLanguageChange = (newLang: 'thai' | 'english') => {
        if (newLang === language) return;
        setLanguage(newLang);
        try {
            localStorage.setItem('pimwai_farm_lang', newLang);
        } catch (e) { }
        nextNewWords(newLang);
    };

    // เล่นซ้ำคำเดิม (คำเดิม / Repeat Same Words)
    const repeatSameWords = useCallback(() => {
        // 🛡️ หากกดรีสตาร์ทกลางคัน
        if (!isFinishedRef.current && (roundExpEarnedRef.current > 0 || pendingSyncExpRef.current > 0)) {
            if (activeWordIdxRef.current >= 3 || roundExpEarnedRef.current >= 50) {
                // ซิงค์แต้มที่พิมพ์ไปแล้วขึ้นฐานข้อมูล
                syncExpToDatabase(undefined, true);
            } else {
                const expToCancel = roundExpEarnedRef.current;
                if (expToCancel > 0) {
                    setUserTotalExp(prev => Math.max(0, prev - expToCancel));
                    userTotalExpRef.current = Math.max(0, userTotalExpRef.current - expToCancel);
                    setTodayExpEarned(prev => Math.max(0, prev - expToCancel));
                }
                pendingSyncExpRef.current = 0;
                unsyncedWordsCountRef.current = 0;
                unsyncedPlayTimeSecondsRef.current = 0;
            }
        }

        // 🛡️ ทำเครื่องหมายว่ารอบนี้คือการ "เริ่มใหม่ (คำเดิม)" -> ครั้งที่สองคะแนนจะไม่ขึ้น เพื่อป้องกันการปั๊มแต้ม
        isRepeatPracticeRef.current = true;
        setIsRepeatPractice(true);
        toast("โหมดเริ่มใหม่ (คำเดิม): รอบฝึกซ้ำนี้คะแนนจะไม่ขึ้น", {
            id: 'repeat-practice-notice',
            icon: <RefreshCw size={18} className="text-amber-500 shrink-0" />,
            duration: 3000
        });

        const wordsToRepeat = currentRoundStartingWordsRef.current.length > 0
            ? currentRoundStartingWordsRef.current
            : wordList;
        setWordList([...wordsToRepeat]);
        setActiveWordIdx(0);
        activeWordIdxRef.current = 0;
        setInputBuffer("");
        maxExpCharIdxRef.current = 0;
        wordExpEarnedRef.current = 0;
        setCompletedWordsStatus([]);
        setTypedWordsHistory([]);
        comboRef.current = 0;
        setCombo(0);

        wordHasBackspaceRef.current = false;
        rewardedWordIndicesRef.current.clear();
        setWordFloatingBadges([]);

        setShieldsLeft(lessonPerksRef.current.beginner ? 2 : 0);
        setIsFeverActive(false);
        setFeverTimeLeft(0);

        const rInfo = calculateRankInfo(userTotalExpRef.current, isTop10UserRef.current);
        const rCfg = getRankMultiplierConfig(rInfo.rank, rInfo.stars);
        const baseMul = rCfg.totalBaseMultiplier + (lessonPerksRef.current.advanced ? 0.5 : 0);
        const initialMul = Number((baseMul + (wordsToRepeat[0]?.isGolden ? 1.0 : 0)).toFixed(2));
        setMultiplier(initialMul);

        setCurrentWpm(0);
        currentWpmRef.current = 0;
        setAccuracy(100);
        accuracyRef.current = 100;
        setCorrectKeystrokes(0);
        setTotalKeystrokes(0);
        setRoundExpEarned(0);
        roundExpEarnedRef.current = 0;
        setSessionPlayTimeSeconds(0);
        sessionPlayTimeSecondsRef.current = 0;
        lastTypingTimeRef.current = 0;
        lastTimerTickTimeRef.current = 0;
        activeTypingAccumulatedMsRef.current = 0;
        unsyncedPlayTimeSecondsRef.current = 0;
        recentCorrectKeyTimesRef.current = [];
        totalCorrectKeystrokesCountRef.current = 0;
        totalAllKeystrokesCountRef.current = 0;
        setStartTime(null);
        startTimeRef.current = null;
        setTimeLeft(timeLimit);
        setIsFinished(false);
        isFinishedRef.current = false;
        antiCheatRef.current.reset();
        botDetectedRef.current = false;
        roundIdRef.current = `rnd_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        setEndTime(null);
    }, [timeLimit, wordList]);

    const resetGame = nextNewWords;

    useEffect(() => {
        resetGame();
    }, [resetGame]);

    // 3. Auto Scroll ข้อความตามคำที่กำลังพิมพ์ (แสดง 3 บรรทัด และเมื่อพิมพ์จบบรรทัดที่ 2 ให้เลื่อนแถว 2 ขึ้นไปแทนที่แถว 1)
    useEffect(() => {
        const currentEl = wordElementsRef.current[activeWordIdx];
        const container = typingContainerRef.current;
        if (!currentEl || !container) return;

        const firstWordEl = wordElementsRef.current[0];
        if (!firstWordEl) return;

        const baseTop = firstWordEl.offsetTop;
        const relativeTop = currentEl.offsetTop - baseTop;

        // คำนวณความสูงของแต่ละบรรทัด (Line Height) แบบไดนามิกตามขนาดหน้าจอจริง
        let detectedLineHeight = 58;
        for (let i = 1; i < wordElementsRef.current.length; i++) {
            const el = wordElementsRef.current[i];
            if (el && el.offsetTop > baseTop + 10) {
                detectedLineHeight = el.offsetTop - baseTop;
                break;
            }
        }

        // เมื่อพิมพ์อยู่บรรทัดที่ 1 หรือบรรทัดที่ 2 (relativeTop <= detectedLineHeight + 10):
        // ให้คง scroll อยู่ที่ 0 เสมอ (มองเห็นบรรทัด 1, 2, 3)
        // เมื่อพิมพ์จบบรรทัดที่ 2 และเริ่มคำแรกของบรรทัดที่ 3 เป็นต้นไป:
        // ให้เลื่อนบรรทัดที่ 2 ขึ้นไปเป็นบรรทัดที่ 1 (Scroll เลื่อนขึ้นไป 1 บรรทัดพอดี)
        if (relativeTop > detectedLineHeight + 10) {
            const scrollY = relativeTop - detectedLineHeight;
            container.scrollTo({ top: scrollY, behavior: 'smooth' });
        } else {
            container.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [activeWordIdx]);

    // 4. Time Mode Timer
    useEffect(() => {
        if (mode !== 'time' || !startTime || isFinished) return;

        const interval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - startTime) / 1000);
            const remaining = Math.max(0, timeLimit - elapsed);
            setTimeLeft(remaining);

            if (remaining === 0) {
                setEndTime(Date.now());
                setIsFinished(true);
                isFinishedRef.current = true;
                clearInterval(interval);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [mode, startTime, timeLimit, isFinished]);

    // 5. Fever Mode Timer (บัฟ Advanced: 5 วินาที EXP x2)
    useEffect(() => {
        if (!isFeverActive) return;

        const interval = setInterval(() => {
            setFeverTimeLeft(prev => {
                if (prev <= 1) {
                    setIsFeverActive(false);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [isFeverActive]);

    // ⚡ คำนวณความเร็วคำต่อนาที (WPM - Words Per Minute) และ Accuracy แบบ Real-Time
    const updateRealtimeWpm = useCallback(() => {
        const sTime = startTimeRef.current;
        if (!sTime) return;

        const now = Date.now();
        const elapsedSec = mode === 'zen'
            ? Math.max(1, sessionPlayTimeSecondsRef.current)
            : Math.max(1, Math.round((now - sTime) / 1000));

        const charsPerWord = language === 'thai' ? 4 : 5;

        // คำนวณความเร็วคำต่อนาที (WPM) ตามสูตรมาตรฐานสากล:
        // WPM = (จำนวนตัวอักษรที่พิมพ์ถูก / จำนวนตัวอักษรต่อคำ) / (เวลาที่ใช้ไปเป็นนาที)
        if (totalCorrectKeystrokesCountRef.current >= 2 && elapsedSec >= 1) {
            const elapsedMin = elapsedSec / 60;
            const liveWpm = Math.max(0, Math.round((totalCorrectKeystrokesCountRef.current / charsPerWord) / elapsedMin));
            setCurrentWpm(liveWpm);
        }

        // คำนวณ Accuracy แบบเรียลไทม์จากจำนวนการกดจริง ป้องกัน State Stale
        if (totalAllKeystrokesCountRef.current > 0) {
            const acc = Math.round((totalCorrectKeystrokesCountRef.current / totalAllKeystrokesCountRef.current) * 100);
            setAccuracy(Math.min(100, Math.max(0, acc)));
        }
    }, [language, mode]);

    // ⏱️ นับเวลาเล่นเฉพาะขณะกำลังพิมพ์อยู่จริง (ความแม่นยำสูง ตรวจจับทุก 200ms และหยุดทันทีเมื่อหยุดพิมพ์)
    useEffect(() => {
        if (!startTime || isFinished) return;

        lastTimerTickTimeRef.current = Date.now();

        const interval = setInterval(() => {
            const now = Date.now();
            const lastTick = lastTimerTickTimeRef.current || now;
            const deltaMs = Math.min(1000, Math.max(0, now - lastTick));
            lastTimerTickTimeRef.current = now;

            // ตรวจจับว่ากำลังพิมพ์อยู่จริง: มีการกดปุ่มพิมพ์ภายใน 1.2 วินาทีที่ผ่านมา
            const timeSinceLastKeypress = now - (lastTypingTimeRef.current || 0);
            const isActivelyTyping = timeSinceLastKeypress < 1200;

            if (isActivelyTyping) {
                activeTypingAccumulatedMsRef.current += deltaMs;

                // สะสมเวลาพิมพ์จริงครบทุกๆ 1,000 มิลลิวินาที (1 วินาทีเต็ม)
                while (activeTypingAccumulatedMsRef.current >= 1000) {
                    activeTypingAccumulatedMsRef.current -= 1000;
                    setSessionPlayTimeSeconds(prev => {
                        const nextVal = prev + 1;
                        sessionPlayTimeSecondsRef.current = nextVal;
                        return nextVal;
                    });
                    setTodayFarmTimeSeconds(prev => prev + 1);
                    setTotalFarmTimeSeconds(prev => prev + 1);
                    unsyncedPlayTimeSecondsRef.current += 1;
                }
            } else {
                // ถ้าหยุดพิมพ์เกิน 1.2 วินาที ให้ตัดเศษ ms ทิ้ง เพื่อหยุดเวลาทันทีอย่างสมบูรณ์
                activeTypingAccumulatedMsRef.current = 0;
            }

            // อัปเดตความเร็วคำต่อนาที (WPM) สดตลอดเวลา
            const sTime = startTimeRef.current;
            if (sTime && isActivelyTyping && totalCorrectKeystrokesCountRef.current >= 2) {
                const elapsedSec = mode === 'zen'
                    ? Math.max(1, sessionPlayTimeSecondsRef.current)
                    : Math.max(1, Math.round((now - sTime) / 1000));
                if (elapsedSec >= 1) {
                    const elapsedMin = elapsedSec / 60;
                    const charsPerWord = language === 'thai' ? 4 : 5;
                    const liveWpm = Math.max(0, Math.round((totalCorrectKeystrokesCountRef.current / charsPerWord) / elapsedMin));
                    setCurrentWpm(liveWpm);
                }
            }
        }, 200);

        return () => clearInterval(interval);
    }, [startTime, isFinished, language, mode]);

    // Refs เพื่อให้การซิงค์ข้อมูลไม่สร้างฟังก์ชันใหม่ทุกตัวอักษร (แก้ปัญหา React Error #185 Maximum update depth exceeded 100%)
    const currentWpmRef = useRef(currentWpm);
    useEffect(() => { currentWpmRef.current = currentWpm; }, [currentWpm]);
    const accuracyRef = useRef(accuracy);
    useEffect(() => { accuracyRef.current = accuracy; }, [accuracy]);
    const activeWordIdxRef = useRef(activeWordIdx);
    useEffect(() => { activeWordIdxRef.current = activeWordIdx; }, [activeWordIdx]);

    // 6. ซิงค์ EXP สะสมขึ้นฐานข้อมูลอัตโนมัติ (Atomic Queue & Periodic Sync ป้องกัน EXP ตกหล่น)
    // 🛡️ ปรับใหม่: บันทึกแถว FarmSession เพียง 1 แถวต่อเมื่อจบรอบ/ออกจากหน้า (isFinal = true)
    const syncExpToDatabase = useCallback(async (forcedExp?: number, isFinal: boolean = false) => {
        // 🌟 บันทึกลง LocalStorage เฉพาะเมื่อไม่ได้ล็อกอิน (Guest Mode) เท่านั้น ป้องกันแต้มรั่วไปบัญชีอื่น
        if (!session?.user) {
            try {
                localStorage.setItem('pimwai_guest_exp', String(userTotalExpRef.current));
            } catch (e) { }
            return;
        }

        // 🛡️ หากอยู่ในโหมดเริ่มใหม่ (คำเดิม) ครั้งสองคะแนนจะไม่ขึ้น ไม่ต้องซิงค์แต้ม
        if (isRepeatPracticeRef.current) return;

        // ดึงแต้มที่จะส่งออกจากคิว (ถ้าไม่ระบุ forcedExp ให้ดึงแต้มทั้งหมดที่ค้างอยู่ในคิว)
        const expToSync = typeof forcedExp === 'number' && forcedExp > 0
            ? forcedExp
            : pendingSyncExpRef.current;

        const activeSecondsToSync = unsyncedPlayTimeSecondsRef.current;
        const wordsToSync = unsyncedWordsCountRef.current;
        const isSessionFinished = isFinal || isFinishedRef.current;

        // 🛡️ Anti-Cheat: ห้ามซิงค์ EXP/WPM หากตรวจพบสคริปต์พิมพ์อัตโนมัติ
        if (botDetectedRef.current) return;

        // ถ้าไม่มีทั้ง EXP ที่ค้าง และไม่มีเวลาที่ต้องซิงค์ และไม่ได้เป็นการปิดรอบ ให้ข้ามได้เลย
        if (expToSync <= 0 && activeSecondsToSync <= 0 && !isSessionFinished) return;

        // ถ้ากำลังซิงค์อยู่ แต่ไม่ใช่รอบจบ ให้รอรอบถัดไป แต่ถ้ารอบนี้คือรอบจบ (isSessionFinished) ให้ยอมให้ส่งได้
        if (isSyncingRef.current && !isSessionFinished && typeof forcedExp !== 'number') return;

        // หักแต้มออกจากคิวทันทีก่อนเริ่มยิง API เพื่อป้องกันการส่งซ้ำ
        pendingSyncExpRef.current = Math.max(0, pendingSyncExpRef.current - expToSync);

        isSyncingRef.current = true;
        unsyncedPlayTimeSecondsRef.current = 0;
        unsyncedWordsCountRef.current = 0;
        lastSyncTimeRef.current = Date.now();

        // คำนวณ WPM ที่เหมาะสมในการส่งไปบันทึก
        const roundDurationMin = Math.max(0.05, sessionPlayTimeSecondsRef.current / 60);
        const avgRoundWpm = Math.round((totalCorrectKeystrokesCountRef.current / 4) / roundDurationMin);
        const wpmToSync = currentWpmRef.current > 0 ? currentWpmRef.current : Math.max(0, avgRoundWpm);

        const payload = JSON.stringify({
            expEarned: expToSync,
            wpm: wpmToSync,
            accuracy: accuracyRef.current,
            wordsCount: wordsToSync,
            timeSpentSeconds: activeSecondsToSync,
            isFinalSession: isSessionFinished,
            sessionDuration: sessionPlayTimeSecondsRef.current,
            sessionWords: activeWordIdxRef.current,
            sessionExp: roundExpEarnedRef.current,
            roundId: roundIdRef.current,
            keyTelemetry: antiCheatRef.current.evaluate()
        });

        // 🌟 Backup ลง LocalStorage เผื่อเน็ตหลุดหรือออกจากหน้ากะทันหัน
        try {
            localStorage.setItem('pimwai_pending_farm_payload', payload);
        } catch (e) { }

        try {
            const res = await fetch('/api/farm/save', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: payload,
                keepalive: true // 🌟 สำคัญที่สุด: รับประกันว่าบราวเซอร์จะส่งข้อมูลเสร็จแม้จะเปลี่ยนหน้าหรือสลับเมนู
            });

            const data = await res.json().catch(() => null);
            if (!res.ok || !data?.success) {
                // 🔄 Re-queue: หากติด Rate Limit หรือเซิร์ฟเวอร์ตอบกลับไม่สำเร็จ ให้นำ EXP และเวลา ก้อนนี้ทบกลับเข้าคิว
                pendingSyncExpRef.current += expToSync;
                unsyncedPlayTimeSecondsRef.current += activeSecondsToSync;
                unsyncedWordsCountRef.current += wordsToSync;
                console.warn("Farm EXP save deferred, returned to queue:", data);
            } else {
                try {
                    localStorage.removeItem('pimwai_pending_farm_payload');
                } catch (e) { }

                if (data?.updatedUser?.rank === 7) {
                    setIsTop10User(true);
                    isTop10UserRef.current = true;
                }
                if (typeof data?.updatedUser?.farmTimeSeconds === 'number') {
                    setTotalFarmTimeSeconds(prev => Math.max(prev, data.updatedUser.farmTimeSeconds));
                }
                if (typeof data?.updatedUser?.todayFarmTimeSeconds === 'number') {
                    setTodayFarmTimeSeconds(prev => Math.max(prev, data.updatedUser.todayFarmTimeSeconds));
                }
                if (typeof data?.updatedUser?.todayFarmExp === 'number') {
                    setTodayExpEarned(prev => Math.max(prev, data.updatedUser.todayFarmExp));
                }
                // แจ้งเตือนเมื่อมีภารกิจรายวันสำเร็จระหว่างพิมพ์ด่วน พร้อมบวก EXP รางวัลเควส
                if (Array.isArray(data?.completedQuests) && data.completedQuests.length > 0) {
                    const questBonus = Number(data.questBonusXp) || 0;
                    if (questBonus > 0) {
                        setRoundExpEarned(prev => prev + questBonus);
                        roundExpEarnedRef.current += questBonus;
                        setTodayExpEarned(prev => prev + questBonus);
                        setUserTotalExp(prev => {
                            const nextTotal = Math.max(prev + questBonus, Number(data?.updatedUser?.currentExp) || 0);
                            userTotalExpRef.current = nextTotal;
                            return nextTotal;
                        });
                    }
                    for (const q of data.completedQuests) {
                        toast(`ภารกิจสำเร็จ: ${q.text} (+${q.xp} EXP)`, {
                            id: `quest-toast-${q.id}`,
                            icon: <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />,
                            duration: 4000
                        });
                    }
                }
            }
        } catch (e) {
            // 🔄 Re-queue: เครือข่ายหลุดหรือ error ให้นำกลับเข้าคิวส่งรอบถัดไป
            pendingSyncExpRef.current += expToSync;
            unsyncedPlayTimeSecondsRef.current += activeSecondsToSync;
            unsyncedWordsCountRef.current += wordsToSync;
            console.error("Sync farm exp error (re-queued):", e);
        } finally {
            isSyncingRef.current = false;
        }
    }, [session?.user]);

    // 🛡️ ซิงค์แต้มอย่างประหยัด CPU (ลดภาระ Serverless / Fluid CPU ลงกว่า 92%):
    // 1. ซิงค์เมื่อผู้ใช้หยุดพักมือพิมพ์เกิน 4.5 วินาที (Idle sync)
    // 2. หรือซิงค์เป็นระยะทุกๆ 35 วินาทีขณะพิมพ์ต่อเนื่อง (Periodic background sync)
    // 3. ซิงค์ทันทีเมื่อพิมพ์จบรอบ (isFinal: true) หรือเมื่อปิดแท็บ (beforeunload)
    useEffect(() => {
        let lastSyncAttempt = Date.now();

        const interval = setInterval(() => {
            if (isRepeatPracticeRef.current || isSyncingRef.current) return;
            const hasPendingData = pendingSyncExpRef.current > 0 || unsyncedPlayTimeSecondsRef.current > 0;
            if (!hasPendingData) return;

            const now = Date.now();
            const timeSinceLastKeypress = now - (lastTypingTimeRef.current || 0);
            const timeSinceLastSync = now - lastSyncAttempt;

            // ก. ผู้ใช้หยุดพักมือเกิน 4.5 วินาที (และไม่ได้เพิ่งซิงค์ไปภายใน 10 วินาที)
            // ข. หรือ พิมพ์ต่อเนื่องมานานเกิน 35 วินาทีแล้ว
            const isIdlePause = timeSinceLastKeypress >= 4500 && timeSinceLastSync >= 10000;
            const isPeriodicDue = timeSinceLastSync >= 35000;

            if (isIdlePause || isPeriodicDue) {
                lastSyncAttempt = now;
                syncExpToDatabase();
            }
        }, 2000);

        return () => clearInterval(interval);
    }, [syncExpToDatabase]);

    // 🌟 กู้คืนแต้มที่ค้างอยู่ใน LocalStorage อัตโนมัติเมื่อเปิดหน้า Farm
    useEffect(() => {
        if (!session?.user) return;
        try {
            const pendingPayload = localStorage.getItem('pimwai_pending_farm_payload');
            if (pendingPayload) {
                localStorage.removeItem('pimwai_pending_farm_payload');
                fetch('/api/farm/save', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: pendingPayload,
                    keepalive: true
                })
                .then(r => r.json())
                .then(data => {
                    if (data?.success) {
                        if (typeof data?.updatedUser?.currentExp === 'number') {
                            setUserTotalExp(data.updatedUser.currentExp);
                            userTotalExpRef.current = data.updatedUser.currentExp;
                        }
                        if (typeof data?.updatedUser?.farmTimeSeconds === 'number') {
                            setTotalFarmTimeSeconds(prev => Math.max(prev, data.updatedUser.farmTimeSeconds));
                        }
                        if (typeof data?.updatedUser?.todayFarmTimeSeconds === 'number') {
                            setTodayFarmTimeSeconds(prev => Math.max(prev, data.updatedUser.todayFarmTimeSeconds));
                        }
                    }
                })
                .catch(() => {});
            }
        } catch (e) { }
    }, [session?.user]);

    // 🌟 ซิงค์แต้มเมื่อผู้ใช้สลับเมนู (Route Change / Unmount) หรือปิดหน้าต่างเว็บ
    useEffect(() => {
        const flushFarmData = () => {
            if (isRepeatPracticeRef.current) return;
            if (!session?.user) return;

            const remainingExp = pendingSyncExpRef.current;
            const remainingSeconds = unsyncedPlayTimeSecondsRef.current;
            const remainingWords = unsyncedWordsCountRef.current;
            const isDone = isFinishedRef.current;

            if (remainingExp > 0 || remainingSeconds > 0 || isDone || roundExpEarnedRef.current > 0) {
                const roundDurationMin = Math.max(0.05, sessionPlayTimeSecondsRef.current / 60);
                const avgRoundWpm = Math.round((totalCorrectKeystrokesCountRef.current / 4) / roundDurationMin);
                const wpmToSync = currentWpmRef.current > 0 ? currentWpmRef.current : Math.max(0, avgRoundWpm);

                const payload = JSON.stringify({
                    expEarned: remainingExp,
                    wpm: wpmToSync,
                    accuracy: accuracyRef.current,
                    wordsCount: remainingWords,
                    timeSpentSeconds: remainingSeconds || 1,
                    isFinalSession: true,
                    sessionDuration: sessionPlayTimeSecondsRef.current,
                    sessionWords: activeWordIdxRef.current,
                    sessionExp: roundExpEarnedRef.current,
                    roundId: roundIdRef.current
                });

                // สำรองลง LocalStorage ทันที
                try {
                    localStorage.setItem('pimwai_pending_farm_payload', payload);
                } catch (e) { }

                // ส่งด้วย fetch keepalive: true (ทำงานได้ทั้งบน desktop/mobile และ SPA route changes)
                try {
                    fetch('/api/farm/save', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: payload,
                        keepalive: true
                    }).then(r => {
                        if (r.ok) {
                            try { localStorage.removeItem('pimwai_pending_farm_payload'); } catch (e) { }
                        }
                    }).catch(() => {});
                } catch (e) { }

                pendingSyncExpRef.current = 0;
                unsyncedPlayTimeSecondsRef.current = 0;
                unsyncedWordsCountRef.current = 0;
            }
        };

        const handleVisibilityChange = () => {
            if (document.visibilityState === 'hidden') {
                flushFarmData();
            }
        };

        window.addEventListener('beforeunload', flushFarmData);
        window.addEventListener('pagehide', flushFarmData);
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            window.removeEventListener('beforeunload', flushFarmData);
            window.removeEventListener('pagehide', flushFarmData);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            flushFarmData(); // 🌟 จะถูกเรียกทันทีเมื่อ Next.js เปลี่ยนหน้าหรือสลับเมนู!
        };
    }, [session?.user]);

    // 🌟 ฟังก์ชันจบรอบสำหรับโหมดพิมพ์ชิว (Zen Mode) เมื่อผู้เล่นพิมพ์ไปเรื่อยๆ จนพอใจแล้ว


    // ซิงค์แต้มและเวลาทันทีเมื่อจบรอบในทุกโหมด (บันทึก FarmSession เป็น 1 แถวสรุปจบรอบ)
    useEffect(() => {
        if (isFinished) {
            isFinishedRef.current = true;
            if (!isRepeatPracticeRef.current) {
                syncExpToDatabase(undefined, true);
            }
        }
    }, [isFinished, syncExpToDatabase]);

    // 7. Core Typing Actions (รองรับทั้ง Keyboard คอมพิวเตอร์ และ คีย์บอร์ดมือถือ)
    const startTypingSessionIfNeeded = useCallback(() => {
        setIsTyping(true);
        lastTypingTimeRef.current = Date.now();
        if (lastTimerTickTimeRef.current === 0) {
            lastTimerTickTimeRef.current = Date.now();
        }
        if (!startTime) {
            const nowTime = Date.now();
            setStartTime(nowTime);
            startTimeRef.current = nowTime;
        }
    }, [startTime]);

    const processSpaceAction = useCallback((e?: KeyboardEvent) => {
        if (isFinished) return;
        startTypingSessionIfNeeded();

        const targetWordObj = wordList[activeWordIdx];
        if (!targetWordObj) return;

        const targetWord = (language === 'english' && !isArticleMode && isCapsLockOnRef.current)
            ? targetWordObj.word.toUpperCase()
            : targetWordObj.word;

        if (inputBuffer.length === 0) return;

        if (isSoundOn) soundManager.playKeySound(undefined, e);

        const rInfo = calculateRankInfo(userTotalExpRef.current, isTop10UserRef.current);
        const rCfg = getRankMultiplierConfig(rInfo.rank, rInfo.stars);
        const baseRankMul = rCfg.totalBaseMultiplier + (lessonPerksRef.current.advanced ? 0.5 : 0);
        const maxCap = rCfg.maxMultiplierCap + (lessonPerksRef.current.advanced ? 10.0 : 0);

        const isWordFullyCorrect = inputBuffer === targetWord;

        const updatedHistory = [...typedWordsHistory];
        updatedHistory[activeWordIdx] = inputBuffer;
        setTypedWordsHistory(updatedHistory);

        const updatedStatus = [...completedWordsStatus];
        updatedStatus[activeWordIdx] = isWordFullyCorrect ? 'correct' : 'incorrect';
        setCompletedWordsStatus(updatedStatus);

        totalAllKeystrokesCountRef.current += 1;
        setTotalKeystrokes(prev => prev + 1);
        if (isWordFullyCorrect) {
            totalCorrectKeystrokesCountRef.current += 1;
            setCorrectKeystrokes(prev => prev + 1);
            recentCorrectKeyTimesRef.current.push(Date.now());
            unsyncedWordsCountRef.current += 1;
        }
        updateRealtimeWpm();

        if (!isWordFullyCorrect) {
            if (shieldsLeftRef.current > 0) {
                const nextShields = Math.max(0, shieldsLeftRef.current - 1);
                setShieldsLeft(nextShields);
                shieldsLeftRef.current = nextShields;
                triggerWordFloater(activeWordIdx, 'shield', '-1 ป้องกัน');
            } else {
                comboRef.current = 0;
                setCombo(0);
                const nextWordIsGolden = wordList[activeWordIdx + 1]?.isGolden;
                setMultiplier(Number((baseRankMul + (nextWordIsGolden ? 1.0 : 0)).toFixed(2)));
            }
        } else {
            if (!isArticleMode && !wordHasBackspaceRef.current && !rewardedWordIndicesRef.current.has(activeWordIdx)) {
                rewardedWordIndicesRef.current.add(activeWordIdx);
                let bountyExp = 0;
                let isGoldenBounty = false;

                if (targetWordObj.isGolden && lessonPerksRef.current.intermediate) {
                    const wordLen = targetWord.length;
                    bountyExp = 20 + Math.min(15, Math.max(0, (wordLen - 4) * 2));
                    isGoldenBounty = true;
                } else if (lessonPerksRef.current.beginner) {
                    const wordLen = targetWord.length;
                    if (wordLen <= 3) {
                        bountyExp = 5;
                    } else if (wordLen <= 6) {
                        bountyExp = 8;
                    } else if (wordLen <= 9) {
                        bountyExp = 12;
                    } else {
                        bountyExp = Math.min(20, 14 + Math.floor((wordLen - 9) * 1.5));
                    }
                }

                if (!isRepeatPracticeRef.current && bountyExp > 0) {
                    setRoundExpEarned(prev => prev + bountyExp);
                    roundExpEarnedRef.current += bountyExp;
                    setTodayExpEarned(prev => prev + bountyExp);
                    setUserTotalExp(prev => {
                        const nextTotal = prev + bountyExp;
                        userTotalExpRef.current = nextTotal;
                        if (!session?.user) {
                            try {
                                localStorage.setItem('pimwai_guest_exp', String(nextTotal));
                            } catch (e) { }
                        }
                        return nextTotal;
                    });
                    pendingSyncExpRef.current += bountyExp;
                }

                const totalWordExp = isRepeatPracticeRef.current ? 0 : (wordExpEarnedRef.current + bountyExp);
                if (totalWordExp > 0) {
                    const floaterType = isFeverActiveRef.current
                        ? 'fever_bounty'
                        : targetWordObj.isGolden
                            ? 'golden_bounty'
                            : 'bounty';
                    triggerWordFloater(activeWordIdx, floaterType, `+${totalWordExp} EXP`, totalWordExp);
                }
            } else {
                const totalWordExp = wordExpEarnedRef.current;
                if (totalWordExp > 0) {
                    const floaterType = isFeverActiveRef.current
                        ? 'fever_bounty'
                        : targetWordObj.isGolden
                            ? 'golden_bounty'
                            : 'bounty';
                    triggerWordFloater(activeWordIdx, floaterType, `+${totalWordExp} EXP`, totalWordExp);
                }
            }
        }

        if (mode === 'zen' && activeWordIdx + 15 >= wordList.length) {
            if (zenType === 'words') {
                const extraWords = generateWordList(50, includePunctuation, includeNumbers, lessonPerksRef.current.intermediate, language);
                setWordList(prev => [...prev, ...extraWords]);
            } else {
                const nextArticle = getRandomArticle(language, quoteLength, currentArticleRef.current?.id);
                currentArticleRef.current = nextArticle;
                setCurrentArticle(nextArticle);
                const nextTokens = tokenizeArticle(nextArticle.text, language);
                const extraWords = nextTokens.map((t) => ({
                    word: language === 'thai' ? toTypingOrder(t) : t,
                    isGolden: false
                }));
                setWordList(prev => [...prev, ...extraWords]);
            }
        }

        if ((mode === 'words' && activeWordIdx + 1 >= wordLimit) || (mode === 'quote' && activeWordIdx + 1 >= wordList.length)) {
            setEndTime(Date.now());
            setIsFinished(true);
            isFinishedRef.current = true;
            setIsTyping(false);
            if (!isRepeatPracticeRef.current) {
                syncExpToDatabase(undefined, true);
            }
            return;
        }

        const nextWordObj = wordList[activeWordIdx + 1];
        if (nextWordObj && isWordFullyCorrect) {
            const comboBoost = Math.floor(comboRef.current / 10) * 0.2;
            const goldenBoost = nextWordObj.isGolden ? 1.0 : 0;
            const nextMul = Math.min(maxCap, Number((baseRankMul + comboBoost + goldenBoost).toFixed(2)));
            setMultiplier(nextMul);
        }

        wordHasBackspaceRef.current = false;
        setActiveWordIdx(prev => prev + 1);
        setInputBuffer("");
        maxExpCharIdxRef.current = 0;
        wordExpEarnedRef.current = 0;
    }, [isFinished, startTypingSessionIfNeeded, wordList, activeWordIdx, language, isArticleMode, inputBuffer, isSoundOn, typedWordsHistory, completedWordsStatus, updateRealtimeWpm, mode, zenType, quoteLength, wordLimit, session, syncExpToDatabase, triggerWordFloater, includePunctuation, includeNumbers]);

    const processBackspaceAction = useCallback((e?: KeyboardEvent) => {
        if (isFinished) return;
        startTypingSessionIfNeeded();

        if (isSoundOn) soundManager.playKeySound(undefined, e);

        wordHasBackspaceRef.current = true;

        if (inputBuffer.length > 0) {
            setInputBuffer(prev => prev.slice(0, -1));
        } else if (activeWordIdx > 0) {
            const prevIdx = activeWordIdx - 1;
            const prevTyped = typedWordsHistory[prevIdx] ?? "";
            setActiveWordIdx(prevIdx);
            setInputBuffer(prevTyped);
            maxExpCharIdxRef.current = prevTyped.length;
        }
    }, [isFinished, startTypingSessionIfNeeded, isSoundOn, inputBuffer.length, activeWordIdx, typedWordsHistory]);

    const processCharacterAction = useCallback((typedChar: string, e?: KeyboardEvent) => {
        if (isFinished || typedChar.length !== 1) return;
        startTypingSessionIfNeeded();

        const targetWordObj = wordList[activeWordIdx];
        if (!targetWordObj) return;

        const targetWord = (language === 'english' && !isArticleMode && isCapsLockOnRef.current)
            ? targetWordObj.word.toUpperCase()
            : targetWordObj.word;

        if (isSoundOn) soundManager.playKeySound(undefined, e);

        const rInfo = calculateRankInfo(userTotalExpRef.current, isTop10UserRef.current);
        const rCfg = getRankMultiplierConfig(rInfo.rank, rInfo.stars);
        const baseRankMul = rCfg.totalBaseMultiplier + (lessonPerksRef.current.advanced ? 0.5 : 0);
        const maxCap = rCfg.maxMultiplierCap + (lessonPerksRef.current.advanced ? 10.0 : 0);

        setTotalKeystrokes(prev => prev + 1);
        totalAllKeystrokesCountRef.current += 1;

        const nextCharIdx = inputBuffer.length;
        const targetChar = targetWord[nextCharIdx];
        let isCharCorrect = targetChar === typedChar;

        // 🎯 สัญลักษณ์วรรคตอน: รองรับทั้งคีย์บอร์ดไทยและอังกฤษ (เช่น จุด . ใน พล.ท. หรือ วงเล็บ ( / ในอังกฤษ)
        if (!isCharCorrect && targetChar) {
            if (targetChar === '.' && (e?.key === '.' || e?.code === 'Period' || e?.code === 'NumpadDecimal' || (e?.shiftKey && e?.code === 'Quote'))) {
                isCharCorrect = true;
                typedChar = '.';
            } else if (targetChar === '(' && ((e?.shiftKey && e?.code === 'KeyZ') || e?.key === '(' || (e?.shiftKey && e?.code === 'Digit9'))) {
                isCharCorrect = true;
                typedChar = '(';
            } else if (targetChar === ')' && ((e?.shiftKey && e?.code === 'KeyX') || e?.key === ')' || (e?.shiftKey && e?.code === 'Digit0'))) {
                isCharCorrect = true;
                typedChar = ')';
            } else if (targetChar === '/' && (e?.key === '/' || e?.code === 'Slash' || e?.code === 'Digit2')) {
                isCharCorrect = true;
                typedChar = '/';
            } else if (targetChar === '-' && (e?.key === '-' || e?.code === 'Minus' || e?.code === 'Digit3')) {
                isCharCorrect = true;
                typedChar = '-';
            } else if (targetChar === '"' && (e?.key === '"' || (e?.shiftKey && (e?.code === 'Quote' || e?.code === 'KeyW')))) {
                isCharCorrect = true;
                typedChar = '"';
            } else if (targetChar === '?' && (e?.key === '?' || (e?.shiftKey && (e?.code === 'Slash' || e?.code === 'KeyM')))) {
                isCharCorrect = true;
                typedChar = '?';
            } else if (targetChar === '!' && (e?.key === '!' || (e?.shiftKey && (e?.code === 'Digit1' || e?.code === 'Equal')))) {
                isCharCorrect = true;
                typedChar = '!';
            } else if (e?.key === targetChar) {
                isCharCorrect = true;
                typedChar = targetChar;
            }
        }

        if (isCharCorrect) {
            setCorrectKeystrokes(prev => prev + 1);
            totalCorrectKeystrokesCountRef.current += 1;
            recentCorrectKeyTimesRef.current.push(Date.now());

            // 🎯 Combo Ref Sync: อัปเดตทันทีผ่าน Ref ไม่พึ่งพา Closure (แก้ปัญหา Combo ค้างที่ 0)
            comboRef.current += 1;
            const newCombo = comboRef.current;
            setCombo(newCombo);
            setMaxCombo(prev => Math.max(prev, newCombo));

            if (lessonPerksRef.current.advanced && newCombo > 0 && newCombo % 50 === 0) {
                setIsFeverActive(true);
                setFeverTimeLeft(7);
                toast('เข้าสู่โหมด Fever Mode! (7 วินาที)', {
                    id: 'fever-mode-toast',
                    icon: <Zap size={18} className="fill-purple-600 text-purple-600 shrink-0" />,
                    duration: 3000
                });
            }

            const comboBoost = Math.floor(newCombo / 10) * 0.2;
            const goldenBoost = targetWordObj.isGolden ? 1.0 : 0;
            const targetMul = baseRankMul + comboBoost + goldenBoost;
            const newMul = Math.min(maxCap, Number(targetMul.toFixed(2)));
            setMultiplier(newMul);

            if (nextCharIdx >= maxExpCharIdxRef.current) {
                maxExpCharIdxRef.current = nextCharIdx + 1;
                let charExpGain = Math.max(1, Math.round(1 * newMul));

                if (isFeverActiveRef.current) {
                    charExpGain *= 2;
                }

                // 🛡️ Anti-Cheat WPM Cap: เพดาน WPM เกินมนุษย์ (> 250 WPM)
                // ผู้เล่นยศสูงที่ได้ EXP เยอะจาก Base Multiplier สูงลิ่ว (x18 - x25) จะได้รับ EXP ครบถ้วน 100% ไม่มีลดทอน
                // จะตัดเฉพาะบอทสคริปต์ที่ WPM เกิน 250 ขึ้นไปเท่านั้น
                const isOverHumanSpeed = currentWpmRef.current > 250;

                // 🛡️ หากอยู่ในโหมดเริ่มใหม่ (คำเดิม) ครั้งสองคะแนนจะไม่ขึ้น
                if (!isRepeatPracticeRef.current && !isOverHumanSpeed) {
                    setRoundExpEarned(prev => prev + charExpGain);
                    roundExpEarnedRef.current += charExpGain;
                    setTodayExpEarned(prev => prev + charExpGain);
                    wordExpEarnedRef.current += charExpGain;
                    setUserTotalExp(prev => {
                        const nextTotal = prev + charExpGain;
                        userTotalExpRef.current = nextTotal;
                        if (!session?.user) {
                            try {
                                localStorage.setItem('pimwai_guest_exp', String(nextTotal));
                            } catch (e) { }
                        }
                        return nextTotal;
                    });
                    pendingSyncExpRef.current += charExpGain;
                }
            }
        } else {
            if (shieldsLeftRef.current > 0) {
                const nextShields = Math.max(0, shieldsLeftRef.current - 1);
                setShieldsLeft(nextShields);
                shieldsLeftRef.current = nextShields;
                triggerWordFloater(activeWordIdx, 'shield', '-1 ป้องกัน');
            } else {
                comboRef.current = Math.floor(comboRef.current / 2);
                setCombo(comboRef.current);
                const resetMul = Number((baseRankMul + (targetWordObj.isGolden ? 1.0 : 0)).toFixed(2));
                setMultiplier(resetMul);
            }
        }

        const newInput = inputBuffer + typedChar;
        setInputBuffer(newInput);

        if (((mode === 'words' && activeWordIdx === wordLimit - 1) || (mode === 'quote' && activeWordIdx === wordList.length - 1)) && newInput === targetWord) {
            const updatedHistory = [...typedWordsHistory];
            updatedHistory[activeWordIdx] = newInput;
            setTypedWordsHistory(updatedHistory);

            const updatedStatus = [...completedWordsStatus];
            updatedStatus[activeWordIdx] = 'correct';
            setCompletedWordsStatus(updatedStatus);

            if (!isArticleMode && !wordHasBackspaceRef.current && !rewardedWordIndicesRef.current.has(activeWordIdx)) {
                rewardedWordIndicesRef.current.add(activeWordIdx);
                let bountyExp = 0;
                let isGoldenBounty = false;
                if (targetWordObj.isGolden && lessonPerksRef.current.intermediate) {
                    bountyExp = 30;
                    isGoldenBounty = true;
                } else if (lessonPerksRef.current.beginner) {
                    bountyExp = 5;
                }
                if (!isRepeatPracticeRef.current && bountyExp > 0) {
                    if (isFeverActiveRef.current) bountyExp *= 2;
                    setRoundExpEarned(prev => prev + bountyExp);
                    roundExpEarnedRef.current += bountyExp;
                    setTodayExpEarned(prev => prev + bountyExp);
                    setUserTotalExp(prev => prev + bountyExp);
                    pendingSyncExpRef.current += bountyExp;
                    triggerWordFloater(activeWordIdx, isGoldenBounty ? 'golden_bounty' : 'bounty', `+${bountyExp} EXP`, bountyExp);
                }
            }

            setEndTime(Date.now());
            setIsFinished(true);
            isFinishedRef.current = true;
            setIsTyping(false);
            if (!isRepeatPracticeRef.current) {
                syncExpToDatabase(undefined, true);
            }
            return;
        }

        updateRealtimeWpm();
    }, [isFinished, startTypingSessionIfNeeded, wordList, activeWordIdx, language, isArticleMode, isSoundOn, inputBuffer, combo, setMaxCombo, session, syncExpToDatabase, triggerWordFloater, mode, wordLimit, typedWordsHistory, completedWordsStatus, updateRealtimeWpm]);

    // 📱 Mobile Event Handlers (สำหรับ Input เสมือนบนมือถือ)
    const handleMobileBeforeInput = useCallback((e: any) => {
        if (isFinished) return;
        const inputType = e.inputType;
        const data = e.data;

        // 🛡️ ปฏิเสธการสั่งพิมพ์ด้วยเสียง (Dictation) และการวางข้อความ (Paste)
        if (inputType === 'insertFromDictation' || inputType === 'insertFromPaste' || inputType === 'insertFromDrop') {
            e.preventDefault();
            toast.error('ไม่อนุญาตให้ใช้การพิมพ์ด้วยเสียงหรือวางข้อความ', { id: 'no-voice' });
            return;
        }

        if (inputType === 'deleteContentBackward') {
            e.preventDefault();
            processBackspaceAction();
            return;
        }

        if (data) {
            e.preventDefault();

            // 🛡️ Anti-Cheat: การกดแป้นพิมพ์จริงจะส่งมาครั้งละ 1 ตัวอักษร (หรือสระอำ 2 ตัวอักษร)
            // ถ้าส่งมาเป็นก้อนยาว (length > 2) แสดงว่ามาจากการพูดด้วยเสียง (Voice Typing) หรือ Autocomplete
            if (data.length > 2) {
                toast.error('ไม่อนุญาตให้ใช้การพิมพ์ด้วยเสียงหรือวางข้อความ', { id: 'no-voice' });
                return;
            }

            for (const char of data) {
                if (char === ' ') {
                    processSpaceAction();
                } else {
                    processCharacterAction(char);
                }
            }
        }
    }, [isFinished, processBackspaceAction, processSpaceAction, processCharacterAction]);

    const handleMobileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        if (val) {
            // 🛡️ บล็อกข้อความที่เข้ามาเป็นก้อนยาวจากการพูดด้วยเสียงหรือวาง
            if (val.length > 2) {
                e.target.value = '';
                toast.error('ไม่อนุญาตให้ใช้การพิมพ์ด้วยเสียงหรือวางข้อความ', { id: 'no-voice' });
                return;
            }

            for (const char of val) {
                if (char === ' ') {
                    processSpaceAction();
                } else {
                    processCharacterAction(char);
                }
            }
            e.target.value = '';
        }
    }, [processSpaceAction, processCharacterAction]);

    // 8. Desktop Keyboard Event Handler
    const antiCheatRef = useRef<KeystrokeAntiCheat>(new KeystrokeAntiCheat());
    const botDetectedRef = useRef<boolean>(false);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // 🛡️ Anti-Cheat: ปฏิเสธ Synthetic Event / บอทสคริปต์ที่รันผ่าน Console หรือ Browser Extension (ต้องมาจากคีย์บอร์ดจริงเท่านั้น)
            if (!e.isTrusted) return;
            if (botDetectedRef.current) {
                if (e.key === 'Tab') {
                    e.preventDefault();
                    resetGame();
                } else if (e.key.length === 1 || e.key === ' ') {
                    e.preventDefault();
                }
                return;
            }

            if (isAudioModalOpen) {
                if (e.key === 'Escape') {
                    setIsAudioModalOpen(false);
                }
                return;
            }

            // ข้ามการตรวจจับหากผู้ใช้กำลังพิมพ์อยู่ใน input หรือ textarea ใดๆ (ยกเว้น mobileInputRef)
            const target = e.target as HTMLElement | null;
            if (
                target && target !== mobileInputRef.current && (
                    target.tagName === 'INPUT' ||
                    target.tagName === 'TEXTAREA' ||
                    target.isContentEditable ||
                    target.closest('input, textarea, [contenteditable="true"]')
                )
            ) {
                return;
            }

            // Ignore Special Navigation Keys
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            if (e.code === 'CapsLock' || e.key === 'CapsLock') return;
            if (e.key === 'Tab') {
                e.preventDefault();
                resetGame();
                return;
            }

            if (isFinished) return;

            // A. Spacebar
            if (e.key === ' ' || e.code === 'Space') {
                e.preventDefault();
                antiCheatRef.current.recordKeyDown(e.code, e.key, e.keyCode);
                const ac = antiCheatRef.current.evaluate();
                if (ac.flagged) {
                    botDetectedRef.current = true;
                    toast.error('🛡️ ตรวจพบสคริปต์พิมพ์อัตโนมัติ (Auto-Typer) — หยุดนับคะแนนและไม่บันทึก EXP รอบนี้ (กด Tab เพื่อเริ่มใหม่ด้วยมือ)', { id: 'farm-anticheat', duration: 6000 });
                    return;
                }
                processSpaceAction(e);
                return;
            }

            // B. Backspace
            if (e.key === 'Backspace') {
                e.preventDefault();
                processBackspaceAction(e);
                return;
            }

            // C. Character Keys
            let typedChar = e.key;
            if (language === 'thai') {
                if (e.code && (e.key.length === 1 || e.key === 'Dead')) {
                    const { typedChar: resolvedThai } = resolveThaiKeyWithCapsLock(e);
                    if (resolvedThai) {
                        typedChar = resolvedThai;
                    }
                }
            } else {
                typedChar = getEnglishCharFromEvent(e);
            }

            if (typedChar.length === 1) {
                e.preventDefault();
                antiCheatRef.current.recordKeyDown(e.code, e.key, e.keyCode);
                const ac = antiCheatRef.current.evaluate();
                if (ac.flagged) {
                    botDetectedRef.current = true;
                    toast.error('🛡️ ตรวจพบสคริปต์พิมพ์อัตโนมัติ (Auto-Typer) — หยุดนับคะแนนและไม่บันทึก EXP รอบนี้ (กด Tab เพื่อเริ่มใหม่ด้วยมือ)', { id: 'farm-anticheat', duration: 6000 });
                    return;
                }
                processCharacterAction(typedChar, e);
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
    }, [
        isAudioModalOpen,
        isFinished,
        resetGame,
        processSpaceAction,
        processBackspaceAction,
        processCharacterAction,
        language
    ]);

    // คำนวณข้อมูล Rank และดาวจาก EXP สะสมจริง (พร้อมเงื่อนไข Top 10)
    const {
        rank,
        rankName,
        stars,
        currentBarExp,
        maxBarExp,
        badgeBg,
        isTop10Eligible
    } = calculateRankInfo(userTotalExp, isTop10User);

    // 📊 คำนวณสถิติเมื่อจบเกมสำหรับแสดงผลหน้า Result สไตล์ Monkeytype (แสดงข้อมูลตรงตามโหมดจริง)
    const finalElapsedSec = mode === 'time'
        ? timeLimit
        : (startTime && endTime
            ? Math.max(1, Math.round((endTime - startTime) / 1000))
            : (startTime
                ? Math.max(1, Math.round((Date.now() - startTime) / 1000))
                : (mode === 'words' ? 1 : timeLimit)
            )
        );
    const finalElapsedMin = Math.max(0.016, finalElapsedSec / 60);
    const charsPerWord = language === 'thai' ? 4 : 5;
    const finalCorrectKeys = totalCorrectKeystrokesCountRef.current > 0 ? totalCorrectKeystrokesCountRef.current : correctKeystrokes;
    const finalTotalKeys = totalAllKeystrokesCountRef.current > 0 ? totalAllKeystrokesCountRef.current : totalKeystrokes;
    const finalWpm = Math.max(0, Math.round((finalCorrectKeys / charsPerWord) / finalElapsedMin));
    const finalRawWpm = Math.max(0, Math.round((finalTotalKeys / charsPerWord) / finalElapsedMin));
    const finalAcc = finalTotalKeys > 0 ? Math.round((finalCorrectKeys / finalTotalKeys) * 100) : 100;
    const incorrectCount = Math.max(0, finalTotalKeys - finalCorrectKeys);

    // 🎯 Monkeytype-Standard Consistency (%): คำนวณความสม่ำเสมอของจังหวะการกดปุ่มจากค่าเบี่ยงเบนมาตรฐาน
    const finalConsistency = useMemo(() => {
        const times = recentCorrectKeyTimesRef.current;
        if (!times || times.length < 5) return 100;
        const intervals: number[] = [];
        for (let i = 1; i < times.length; i++) {
            const diff = times[i] - times[i - 1];
            if (diff > 0 && diff < 3000) {
                intervals.push(diff);
            }
        }
        if (intervals.length < 4) return 100;
        const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        if (mean <= 0) return 100;
        const variance = intervals.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / intervals.length;
        const stdDev = Math.sqrt(variance);
        const cov = stdDev / mean;
        return Math.max(0, Math.min(100, Math.round(100 - (cov * 100))));
    }, [isFinished]);
    const isFocusMode = isTyping && !isFinished;
    const isFocusModeRef = useRef(isFocusMode);

    // 🌟 ซิงค์สถานะการพิมพ์ไปยัง Widget เสนอสิ่งที่อยากให้ทำเพิ่ม เมื่อค่าเปลี่ยนจริงเท่านั้น (ป้องกัน dispatch ซ้ำทุกตัวอักษร)
    useEffect(() => {
        if (isFocusModeRef.current !== isFocusMode) {
            isFocusModeRef.current = isFocusMode;
            window.dispatchEvent(new CustomEvent('pimwai-typing-state', { detail: { isTyping: isFocusMode } }));
        }
    }, [isFocusMode]);

    useEffect(() => {
        return () => {
            window.dispatchEvent(new CustomEvent('pimwai-typing-state', { detail: { isTyping: false } }));
        };
    }, []);

    // 🎈 เรนเดอร์ข้อความลอยบนหัวคำ (Top-Center Floating Text ลอยขึ้นบนหัวคำตรงๆ ตามเดิม)
    const renderWordFloaters = (wordIdx: number) => {
        const floaters = wordFloatingBadges.filter(b => b.wordIdx === wordIdx);
        if (floaters.length === 0) return null;

        return (
            <span className="pointer-events-none select-none" aria-hidden="true">
                {floaters.map(floater => (
                    <span
                        key={floater.id}
                        className={`absolute left-1/2 bottom-full -mb-1 z-40 text-xs sm:text-sm font-black tracking-tight whitespace-nowrap pointer-events-none select-none ${floater.type === 'fever_bounty'
                            ? 'text-purple-600'
                            : floater.type === 'golden_bounty'
                                ? 'text-amber-500'
                                : floater.type === 'bounty'
                                    ? 'text-emerald-500'
                                    : 'text-blue-500'
                            }`}
                        style={{
                            animation: 'wordFloatUp 1.35s forwards',
                            willChange: 'transform, opacity'
                        }}
                    >
                        {floater.text}
                    </span>
                ))}
            </span>
        );
    };

    return (
        <div className="min-h-screen bg-[#f4f7fb] flex flex-col font-sans relative overflow-x-hidden selection:bg-[#5cb5db]/30 selection:text-[#0c648b]">
            <Toaster position="top-center" reverseOrder={false} />

            <main className={`flex-1 w-full max-w-6xl mx-auto px-2 sm:px-4 py-4 sm:py-8 pb-24 sm:pb-8 flex flex-col items-center justify-center transition-all ${isFocusMode ? 'cursor-none' : ''}`}>

                {/* 🌟 Top Quick Config Bar (ซ่อนอัตโนมัติเมื่อเริ่มพิมพ์ จนกว่าจะขยับเมาส์) */}
                <div className={`w-full sm:w-auto max-w-6xl flex justify-center mb-4 sm:mb-6 transition-all duration-300 ease-in-out ${isFocusMode
                    ? 'opacity-0 pointer-events-none -translate-y-4'
                    : 'opacity-100 translate-y-0'
                    }`}>
                    <div className="w-full sm:w-auto bg-white px-3 sm:px-6 py-2.5 sm:py-3 rounded-2xl sm:rounded-3xl shadow-lg shadow-blue-500/5 flex flex-col sm:flex-row items-start sm:items-center justify-start sm:justify-center gap-2 sm:gap-4 text-xs sm:text-sm font-bold text-gray-500">

                        {/* แถวที่ 1 บนมือถือ (ชิดซ้าย): ภาษา + ตัวเลือกย่อย (เวลา/คำ/บทความ) + ปุ่มเสียง */}
                        <div className="w-full sm:w-auto flex items-center justify-start gap-2 sm:gap-3 flex-wrap sm:flex-nowrap">
                            {/* Sub-Group: Language */}
                            <div className="flex items-center gap-1 sm:gap-1.5 pr-2 border-r border-gray-200 shrink-0">
                                <button
                                    onClick={() => handleLanguageChange('thai')}
                                    className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg transition-all cursor-pointer ${language === 'thai' ? 'bg-[#5cb5db] text-white shadow-xs font-bold' : 'hover:text-[#5cb5db]'
                                        }`}
                                >
                                    <span>ไทย</span>
                                </button>
                                <button
                                    onClick={() => handleLanguageChange('english')}
                                    className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg transition-all cursor-pointer ${language === 'english' ? 'bg-[#5cb5db] text-white shadow-xs font-bold' : 'hover:text-[#5cb5db]'
                                        }`}
                                >
                                    <span>English</span>
                                </button>
                            </div>

                            {/* Sub-Group: Values / Sub-options (Time / Words / Zen / Quote) */}
                            <div className="flex items-center justify-start gap-1.5 sm:gap-2">
                                {mode === 'time' && (
                                    <div className="flex items-center gap-1 sm:gap-1">
                                        {[15, 30, 60, 120].map((t) => (
                                            <button
                                                key={t}
                                                onClick={() => setTimeLimit(t)}
                                                className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${timeLimit === t ? 'text-[#5cb5db] font-black underline underline-offset-4' : 'hover:text-gray-800'
                                                    }`}
                                            >
                                                {t}
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {mode === 'words' && (
                                    <div className="flex items-center gap-1 sm:gap-1">
                                        {[10, 25, 50, 100].map((w) => (
                                            <button
                                                key={w}
                                                onClick={() => setWordLimit(w)}
                                                className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${wordLimit === w ? 'text-[#5cb5db] font-black underline underline-offset-4' : 'hover:text-gray-800'
                                                    }`}
                                            >
                                                {w}
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {mode === 'zen' && (
                                    <div className="flex items-center gap-2">
                                        <div className="flex items-center gap-1 sm:gap-1">
                                            <button
                                                onClick={() => setZenType('words')}
                                                className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${zenType === 'words' ? 'text-[#5cb5db] font-black underline underline-offset-4' : 'hover:text-gray-800'
                                                    }`}
                                            >
                                                คำ
                                            </button>
                                            <button
                                                onClick={() => setZenType('quote')}
                                                className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${zenType === 'quote' ? 'text-[#5cb5db] font-black underline underline-offset-4' : 'hover:text-gray-800'
                                                    }`}
                                            >
                                                บทความ
                                            </button>
                                        </div>
                                        {zenType === 'quote' && (
                                            <div className="flex items-center gap-1 border-l border-gray-200 pl-2">
                                                {(['all', 'short', 'medium', 'long'] as const).map((qLen) => {
                                                    const labels: Record<string, string> = {
                                                        all: 'สุ่มทั้งหมด',
                                                        short: 'สั้น',
                                                        medium: 'ปานกลาง',
                                                        long: 'ยาว'
                                                    };
                                                    return (
                                                        <button
                                                            key={qLen}
                                                            onClick={() => setQuoteLength(qLen)}
                                                            className={`px-1.5 py-0.5 rounded-md text-[12px] sm:text-[13px] transition-all cursor-pointer ${quoteLength === qLen ? 'text-[#5cb5db] font-black underline underline-offset-4' : 'hover:text-gray-800'
                                                                }`}
                                                        >
                                                            {labels[qLen]}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {mode === 'quote' && (
                                    <div className="flex items-center gap-1">
                                        {(['all', 'short', 'medium', 'long'] as const).map((qLen) => {
                                            const labels: Record<string, string> = {
                                                all: 'สุ่มทั้งหมด',
                                                short: 'สั้น',
                                                medium: 'ปานกลาง',
                                                long: 'ยาว'
                                            };
                                            return (
                                                <button
                                                    key={qLen}
                                                    onClick={() => setQuoteLength(qLen)}
                                                    className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${quoteLength === qLen ? 'text-[#5cb5db] font-black underline underline-offset-4' : 'hover:text-gray-800'
                                                        }`}
                                                >
                                                    {labels[qLen]}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* 🎵 ปุ่มตั้งค่าเสียงคีย์บอร์ด & เพลง (บนมือถือ อยู่แถวบน) */}
                            <div className="w-[1px] h-3.5 bg-gray-200 sm:hidden"></div>
                            <button
                                type="button"
                                onClick={() => setIsAudioModalOpen(true)}
                                title="ตั้งค่าเสียงคีย์บอร์ด & เพลงพื้นหลัง"
                                className="sm:hidden p-1 rounded-lg text-gray-400 hover:text-[#5cb5db] hover:bg-gray-50 transition-all cursor-pointer flex items-center justify-center shrink-0 ml-auto sm:ml-0"
                            >
                                {isSoundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
                            </button>
                        </div>

                        {/* เส้นคั่นบน Desktop */}
                        <div className="w-[1px] h-4 bg-gray-200 hidden sm:block"></div>

                        {/* แถวที่ 2 บนมือถือ (ชิดซ้าย): Main Mode (เวลา, คำ, Zen, บทความ) */}
                        <div className="w-full sm:w-auto flex items-center justify-start gap-1.5 sm:gap-2 flex-wrap sm:flex-nowrap">
                            <button
                                onClick={() => setMode('time')}
                                className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg transition-all cursor-pointer ${mode === 'time' ? 'bg-[#5cb5db] text-white shadow-xs' : 'hover:text-[#5cb5db]'
                                    }`}
                            >
                                <Clock size={14} />
                                <span>เวลา</span>
                            </button>

                            <button
                                onClick={() => setMode('words')}
                                className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg transition-all cursor-pointer ${mode === 'words' ? 'bg-[#5cb5db] text-white shadow-xs' : 'hover:text-[#5cb5db]'
                                    }`}
                            >
                                <Type size={14} />
                                <span>คำ</span>
                            </button>

                            <button
                                onClick={() => setMode('zen')}
                                className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg transition-all cursor-pointer ${mode === 'zen' ? 'bg-[#5cb5db] text-white shadow-xs' : 'hover:text-[#5cb5db]'
                                    }`}
                            >
                                <InfinityIcon size={14} />
                                <span className="hidden sm:inline">พิมพ์ชิลล์ (Zen)</span>
                                <span className="sm:hidden">Zen</span>
                            </button>

                            <button
                                onClick={() => setMode('quote')}
                                className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg transition-all cursor-pointer ${mode === 'quote' ? 'bg-[#5cb5db] text-white shadow-xs' : 'hover:text-[#5cb5db]'
                                    }`}
                            >
                                <BookOpen size={14} />
                                <span>บทความ</span>
                            </button>
                        </div>

                        {/* 🎵 ปุ่มตั้งค่าเสียงคีย์บอร์ด & เพลง (Desktop) */}
                        <div className="w-[1px] h-4 bg-gray-200 hidden sm:block mx-0.5"></div>
                        <button
                            type="button"
                            onClick={() => setIsAudioModalOpen(true)}
                            title="ตั้งค่าเสียงคีย์บอร์ด & เพลงพื้นหลัง"
                            className="hidden sm:flex p-1 sm:px-2.5 sm:py-1 rounded-lg text-gray-400 hover:text-[#5cb5db] hover:bg-gray-50 transition-all cursor-pointer items-center justify-center shrink-0"
                        >
                            {isSoundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
                        </button>
                    </div>
                </div>

                {/* ⌨️ Main Typing Stream Box */}
                <div className="w-full max-w-6xl bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-8 shadow-lg shadow-blue-500/5 relative min-h-[380px] sm:min-h-[420px] flex flex-col justify-between overflow-hidden">

                    {/* CSS Keyframes สำหรับ Pop-up ข้อความลอยกลางบนหัวคำ (Hold at Top-Center then Smooth Float Up) */}
                    <style dangerouslySetInnerHTML={{
                        __html: `
                            @keyframes wordFloatUp {
                                0% {
                                    opacity: 0;
                                    transform: translate3d(-50%, 2px, 0);
                                    animation-timing-function: ease-out;
                                }
                                12% {
                                    opacity: 1;
                                    transform: translate3d(-50%, 0, 0);
                                    animation-timing-function: linear;
                                }
                                45% {
                                    opacity: 1;
                                    transform: translate3d(-50%, 0, 0);
                                    animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
                                }
                                100% {
                                    opacity: 0;
                                    transform: translate3d(-50%, -24px, 0);
                                }
                            }
                        `
                    }} />

                    {/* Floating Shield Toast */}
                    {shieldToast && (
                        <div
                            key={shieldToast.id}
                            className="absolute top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-5 py-2.5 rounded-2xl shadow-xl border bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 text-white border-cyan-300 font-black shadow-cyan-500/30 animate-pulse"
                        >
                            <Shield size={18} className="fill-white text-white" />
                            <span className="text-xs sm:text-sm tracking-wide">{shieldToast.text}</span>
                        </div>
                    )}

                    {isFinished ? (
                        /* 🏆 Monkeytype-Style Result Screen (PIMWAI Font & Large Balanced Layout) */
                        <div className="flex-1 flex flex-col justify-between py-4 sm:py-6 animate-in fade-in zoom-in-95 duration-200">
                            {/* Main Content Area: Left (WPM & ACC vertically stacked, large font) + Right (Structured Stats Grid) */}
                            <div className="flex flex-col md:flex-row items-stretch gap-8 lg:gap-14 py-2 sm:py-4">
                                {/* Left: WPM & ACC (Vertical Stack in Pimwai font, bold & large) */}
                                <div className="flex flex-row md:flex-col justify-around md:justify-center gap-8 sm:gap-10 shrink-0 md:w-56 lg:w-64 select-none border-b md:border-b-0 md:border-r border-gray-100 pb-6 md:pb-0 md:pr-8">
                                    <div>
                                        <div className="text-sm sm:text-base font-bold text-gray-400 tracking-wider lowercase mb-1 logo-font">wpm</div>
                                        <div className="text-6xl sm:text-7xl lg:text-8xl font-black text-[#5cb5db] tracking-tight leading-none logo-font">
                                            {finalWpm}
                                        </div>
                                        <div className="text-xs text-gray-400 font-medium mt-1">ความเร็วคำต่อนาที</div>
                                    </div>
                                    <div>
                                        <div className="text-sm sm:text-base font-bold text-gray-400 tracking-wider lowercase mb-1 logo-font">acc</div>
                                        <div className="text-6xl sm:text-7xl lg:text-8xl font-black text-gray-800 tracking-tight leading-none logo-font">
                                            {finalAcc}%
                                        </div>
                                    </div>
                                </div>

                                {/* Right: Detailed Stats Grid (Pimwai font, larger & prominent) */}
                                <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 gap-y-8 gap-x-8 sm:gap-x-12 items-center text-left py-2">
                                    <div>
                                        <div className="text-sm sm:text-base font-bold text-gray-400 tracking-wider lowercase mb-1 logo-font">test type</div>
                                        <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-gray-800 leading-tight logo-font">
                                            {mode === 'quote' ? (currentArticle ? `บทความ: ${currentArticle.title}` : 'บทความ') : `${mode} ${mode === 'time' ? timeLimit : wordLimit}`}
                                        </div>
                                        <div className="text-xs sm:text-sm text-gray-400 font-medium mt-1">
                                            {language === 'english' ? 'ภาษาอังกฤษ' : 'ภาษาไทย'}{includePunctuation ? ' + สัญลักษณ์' : ''}{includeNumbers ? ' + ตัวเลข' : ''}
                                        </div>
                                    </div>

                                    <div>
                                        <div className="text-sm sm:text-base font-bold text-gray-400 tracking-wider lowercase mb-1 logo-font">other</div>
                                        <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-emerald-600 leading-tight logo-font">
                                            +{roundExpEarned} exp
                                        </div>
                                        <div className="text-xs sm:text-sm text-gray-400 font-medium mt-1">
                                            max {maxCombo} combo
                                        </div>
                                    </div>

                                    <div>
                                        <div className="text-sm sm:text-base font-bold text-gray-400 tracking-wider lowercase mb-1 logo-font">raw</div>
                                        <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-gray-800 leading-tight logo-font">
                                            {finalRawWpm}
                                        </div>
                                        <div className="text-xs sm:text-sm text-gray-400 font-medium mt-1">
                                            wpm
                                        </div>
                                    </div>

                                    <div>
                                        <div className="text-sm sm:text-base font-bold text-gray-400 tracking-wider lowercase mb-1 logo-font">characters</div>
                                        <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-gray-800 tracking-tight leading-tight logo-font">
                                            {finalCorrectKeys}/{incorrectCount}/0/0
                                        </div>
                                        <div className="text-xs sm:text-sm text-gray-400 font-medium mt-1">
                                            ถูก / ผิด / เกิน / ตก
                                        </div>
                                    </div>

                                    <div>
                                        <div className="text-sm sm:text-base font-bold text-gray-400 tracking-wider lowercase mb-1 logo-font">consistency</div>
                                        <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-gray-800 leading-tight logo-font">
                                            {finalConsistency}%
                                        </div>
                                        <div className="text-xs sm:text-sm text-gray-400 font-medium mt-1">
                                            ความสม่ำเสมอ
                                        </div>
                                    </div>

                                    <div>
                                        <div className="text-sm sm:text-base font-bold text-gray-400 tracking-wider lowercase mb-1 logo-font">time</div>
                                        <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-gray-800 leading-tight logo-font">
                                            {finalElapsedSec}s
                                        </div>
                                        <div className="text-xs sm:text-sm text-gray-400 font-medium mt-1">
                                            เวลาในรอบนี้ (สะสมในไอดี: {formatFarmTimeDetailed(totalFarmTimeSeconds)})
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Bottom Controls: Large Icon-only buttons (ChevronRight on left & RefreshCw on right) */}
                            <div className="flex flex-col items-center justify-center gap-4 pt-8 border-t border-gray-100 mt-4">
                                <div className="flex items-center justify-center gap-10 sm:gap-14">
                                    {/* 1. ปุ่มต่อไป (คำต่อไป) */}
                                    <button
                                        type="button"
                                        onClick={nextNewWords}
                                        className="text-gray-400 hover:text-gray-800 transition-all duration-150 hover:scale-115 active:scale-90 cursor-pointer p-3 rounded-2xl select-none"
                                        title="คำต่อไป (Tab)"
                                    >
                                        <ChevronRight size={34} strokeWidth={2.8} />
                                    </button>

                                    {/* 2. ปุ่มเริ่มใหม่ (คำเดิม) */}
                                    <button
                                        type="button"
                                        onClick={repeatSameWords}
                                        className="text-gray-400 hover:text-gray-800 transition-all duration-150 hover:scale-115 active:scale-90 cursor-pointer p-3 rounded-2xl select-none"
                                        title="เริ่มใหม่ (คำเดิม)"
                                    >
                                        <RefreshCw size={28} strokeWidth={2.8} />
                                    </button>
                                </div>

                                {/* 🌟 แนะนำการสร้างบัญชีสำหรับผู้เล่นที่เป็น Guest (ไม่บังคับ แต่ช่วยให้เซฟแรงค์ถาวร) */}
                                {!session?.user && (
                                    <div className="mt-2 px-4 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 rounded-2xl flex items-center gap-3 text-xs text-blue-900 shadow-xs">
                                        <Sparkles size={16} className="text-amber-500 shrink-0 fill-amber-400" />
                                        <span>คุณกำลังเล่นในโหมดทดลองพิมพ์</span>
                                        <Link
                                            href="/login"
                                            className="font-bold underline text-blue-600 hover:text-blue-800 hover:scale-105 transition-all"
                                        >
                                            เข้าสู่ระบบเพื่อบันทึก EXP และติดอันดับ Leaderboard
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* 👑 Integrated Rank, Star & EXP Progress Header (แสดง Skeleton ตอนโหลดเพื่อป้องกันการกระพริบเป็น Rank 1) */}
                            {!isUserLoaded ? (
                                <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 pb-3 mb-2 border-b border-gray-100/90 animate-pulse">
                                    {/* Skeleton Left: Rank Image & Info */}
                                    <div className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-2.5 sm:gap-3 shrink-0">
                                        <div className="flex items-center gap-2.5 shrink-0">
                                            <div className="w-10 sm:w-12 h-10 sm:h-12 bg-gray-200/80 rounded-2xl shrink-0"></div>
                                            <div className="flex flex-col gap-1 justify-center">
                                                <div className="flex items-center gap-1.5">
                                                    <div className="w-20 h-4 sm:h-5 bg-gray-200/80 rounded-full"></div>
                                                    <div className="hidden sm:block w-12 h-5 bg-gray-200/60 rounded-full"></div>
                                                </div>
                                                <div className="w-14 h-3 bg-gray-200/60 rounded"></div>
                                            </div>
                                        </div>
                                        <div className="sm:hidden w-16 h-4 bg-gray-200/60 rounded"></div>
                                    </div>

                                    {/* Skeleton Middle: Combo & Speed Badges */}
                                    <div className="w-full sm:w-auto flex items-center justify-between sm:justify-center gap-1 sm:gap-2 flex-nowrap py-0.5">
                                        <div className="flex items-center gap-1 sm:gap-2 flex-nowrap shrink-0">
                                            <div className="w-12 sm:w-22 h-6 sm:h-8 bg-gray-200/70 rounded-xl shrink-0"></div>
                                            <div className="w-14 sm:w-22 h-6 sm:h-8 bg-gray-200/70 rounded-xl shrink-0"></div>
                                            <div className="w-10 sm:w-16 h-6 sm:h-8 bg-gray-200/70 rounded-xl shrink-0"></div>
                                            <div className="w-12 sm:w-16 h-6 sm:h-8 bg-gray-200/70 rounded-xl shrink-0"></div>
                                        </div>
                                        <div className="sm:hidden w-16 h-4 bg-gray-200/50 rounded shrink-0"></div>
                                    </div>

                                    {/* Skeleton Right: EXP Progress Bar */}
                                    <div className="hidden sm:flex w-72 flex-col justify-center px-1 shrink-0 gap-1.5">
                                        <div className="flex justify-between items-center">
                                            <div className="w-20 h-3 bg-gray-200/70 rounded"></div>
                                            <div className="w-24 h-3 bg-gray-200/70 rounded"></div>
                                        </div>
                                        <div className="w-full h-2.5 sm:h-3.5 bg-gray-200/70 rounded-full"></div>
                                    </div>
                                </div>
                            ) : (
                                <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-4 pb-3 mb-2 border-b border-gray-100/90 animate-in fade-in duration-300">

                                    {/* 1. Left (อันที่วงบน): Rank Image + Badge + Stars/TOP 10 + Base Multiplier (แถวเดียวกัน) */}
                                    <div className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-2 sm:gap-3.5 shrink-0">
                                        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                                            <div className="relative group shrink-0 flex items-center justify-center">
                                                <Image
                                                    src={`/Rank${rank}.png`}
                                                    width={75}
                                                    height={50}
                                                    alt={rankName}
                                                    className="relative object-contain drop-shadow-sm h-9 sm:h-12 w-auto shrink-0"
                                                    onError={(e) => { e.currentTarget.srcset = "/Rank1.png" }}
                                                />
                                            </div>

                                            <div className="flex flex-col justify-center shrink-0">
                                                <div className="flex items-center gap-1.5">
                                                    <span className={`px-2 sm:px-2.5 py-0.5 bg-gradient-to-r ${badgeBg} text-white font-black text-[10px] sm:text-[11px] rounded-full tracking-wider uppercase shadow-xs shrink-0`}>
                                                        {rankName}
                                                    </span>
                                                    <span className="hidden sm:inline-flex px-2 py-0.5 bg-gray-100 border border-gray-200 text-gray-600 font-bold text-[10px] rounded-full shrink-0">
                                                        Base x{(getRankMultiplierConfig(rank, stars).totalBaseMultiplier + (lessonPerks.advanced ? 0.5 : 0)).toFixed(2)}
                                                    </span>
                                                </div>

                                                {/* 🌟 แสดงดาว (เฉพาะ Rank 1 - 6) หรือ ป้าย TOP 10 สำหรับ Rank 7 (อยู่ใต้ชื่อ) */}
                                                {rank === 7 ? (
                                                    <div className="flex items-center mt-0.5 sm:mt-1">
                                                        <span className="text-[9px] font-black px-2 py-0.5 bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-500 text-white rounded-full uppercase tracking-wider shadow-xs shrink-0">
                                                            TOP 10
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <div className="flex gap-0.5 sm:gap-1 items-center mt-0.5 sm:mt-1 pl-0.5">
                                                        {[1, 2, 3, 4, 5].map((s) => (
                                                            <Star
                                                                key={s}
                                                                size={11}
                                                                className={`${s <= stars ? "fill-yellow-400 text-yellow-400 drop-shadow-xs" : "fill-gray-200 text-gray-200"}`}
                                                            />
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Mobile-only Progress summary on the right side of Row 1 (รวมทั้งหลอด ExpBar ขนาดกะทัดรัด มาอยู่แถวเดียวกันกับด้านบน 100%) */}
                                        <div className="sm:hidden flex flex-col items-end shrink-0 pl-1">
                                            <div className="flex items-center gap-1.5">
                                                <span className="text-gray-700 font-mono font-bold text-[11px]">
                                                    {userTotalExp.toLocaleString()} XP
                                                </span>
                                                <span className="text-emerald-600 font-bold text-[10px] flex items-center gap-0.5">
                                                    <Sparkles size={10} className="text-yellow-500 fill-yellow-500 shrink-0" />
                                                    +{todayExpEarned.toLocaleString()}
                                                </span>
                                            </div>
                                            {/* 🌟 หลอด ExpBar ย้ายขึ้นมาอยู่แถวเดียวกันตรงนี้เลย! */}
                                            <div className="w-24 mt-1">
                                                <ExpBar
                                                    currentExp={(rank === 7 || isTop10Eligible) ? 100 : currentBarExp}
                                                    maxExp={(rank === 7 || isTop10Eligible) ? 100 : maxBarExp}
                                                    barColor={`bg-gradient-to-r ${badgeBg}`}
                                                    showText={false}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* 2. Middle (ตรงกลาง): Combo + EXP Multiplier + Shield + Speed (ซ้าย) + ปุ่มเปิดแป้นพิมพ์ (ขวา) อยู่แถวเดียวกัน */}
                                    <div className="w-full sm:w-auto flex items-center justify-between sm:justify-center gap-1 sm:gap-2 flex-nowrap py-0.5">
                                        {/* Left Side: Badges */}
                                        <div className="flex items-center gap-1 sm:gap-2 flex-nowrap shrink-0">
                                            {/* Combo Badge */}
                                            <div className={`text-white px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-xl flex items-center gap-1 shadow-xs transition-all shrink-0 ${isFeverActive
                                                ? 'bg-purple-600 border border-purple-500'
                                                : 'bg-gradient-to-r from-orange-500 to-amber-500 shadow-orange-500/20'
                                                }`}>
                                                <Flame size={12} className="fill-white" />
                                                <span className="font-black text-[10px] sm:text-xs logo-font">{combo} <span className="hidden sm:inline">COMBO</span></span>
                                            </div>

                                            {/* EXP Multiplier Badge */}
                                            {isFeverActive ? (
                                                <div className="bg-purple-600 border border-purple-500 text-white px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-xl flex items-center gap-1 shadow-xs shrink-0">
                                                    <Flame size={11} className="fill-white text-white" />
                                                    <span className="font-black text-[10px] sm:text-xs logo-font">FEVER x{multiplier.toFixed(2)}</span>
                                                </div>
                                            ) : (
                                                <div className="bg-cyan-500 border border-cyan-400 text-white px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-xl flex items-center gap-1 shadow-xs shrink-0">
                                                    <Zap size={11} className="fill-white text-white" />
                                                    <span className="font-black text-[10px] sm:text-xs logo-font"><span className="hidden sm:inline">EXP </span>x{multiplier.toFixed(2)}</span>
                                                </div>
                                            )}

                                            {/* Double Shield Status (ถ้ามี Perk Beginner) */}
                                            {lessonPerks.beginner && (
                                                <div
                                                    className={`px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-xl flex items-center gap-1 text-[10px] sm:text-xs font-black shadow-xs transition-all shrink-0 ${shieldsLeft > 0
                                                        ? 'bg-emerald-500 text-white border border-emerald-400'
                                                        : 'bg-gray-100 text-gray-400 border border-gray-200'
                                                        }`}
                                                    title="เกราะป้องกันคอมโบจากการกดพลาด"
                                                >
                                                    <Shield size={11} className={shieldsLeft > 0 ? "fill-white" : "text-gray-400"} />
                                                    <span className="logo-font">{shieldsLeft}/2<span className="hidden sm:inline"> เกราะ</span></span>
                                                </div>
                                            )}

                                            {/* Live Speed */}
                                            <div
                                                className="bg-gray-500 text-white px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-xl flex items-center gap-1 shadow-xs shrink-0"
                                                title="ความเร็วคำต่อนาที (Words Per Minute)"
                                            >
                                                <span className="text-[10px] sm:text-xs font-black logo-font">{currentWpm} WPM</span>
                                            </div>

                                            {/* Caps Lock Indicator */}
                                            {isCapsLockOn && (
                                                <div
                                                    className="bg-indigo-600 text-white px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-xl flex items-center gap-1 shadow-xs shrink-0"
                                                    title="เปิด Caps Lock อยู่ (พิมพ์ตัวใหญ่ / ตัวยกแคร่ตลอด)"
                                                >
                                                    <span className="text-[10px] sm:text-xs font-black logo-font">CAPS</span>
                                                </div>
                                            )}

                                            {/* Time Countdown (ถ้าเป็นโหมดเวลา) */}
                                            {mode === 'time' && (
                                                <div className="bg-[#5cb5db] text-white px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-xl text-[10px] sm:text-xs font-black logo-font shrink-0">
                                                    {timeLeft}s
                                                </div>
                                            )}
                                        </div>

                                        {/* Right Side (Mobile เท่านั้น): ปุ่มเปิดแป้นพิมพ์ อยู่แถวเดียวกันกับป้ายสถานะ! */}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (isMobileFocused) {
                                                    mobileInputRef.current?.blur();
                                                } else {
                                                    mobileInputRef.current?.focus();
                                                }
                                            }}
                                            className={`sm:hidden inline-flex items-center gap-1 py-1 px-1 text-xs font-bold transition-colors select-none shrink-0 ${
                                                isMobileFocused
                                                    ? 'text-[#5cb5db]'
                                                    : 'text-gray-400 hover:text-gray-600 active:text-[#5cb5db]'
                                            }`}
                                        >
                                            <Keyboard size={14} />
                                            <span>{isMobileFocused ? 'ปิดแป้นพิมพ์' : 'เปิดแป้นพิมพ์'}</span>
                                        </button>
                                    </div>

                                    {/* 3. Right (Desktop เท่านั้น): EXP Bar + EXP สะสมรอบนี้ */}
                                    <div className="hidden sm:flex w-72 flex-col justify-center px-1 shrink-0">
                                        <div className="hidden sm:flex justify-between items-center text-xs font-bold text-gray-400 mb-1.5">
                                            <span>RANK PROGRESS</span>
                                            {rank === 7 ? (
                                                <span className="text-purple-600 font-mono font-bold text-xs">{userTotalExp.toLocaleString()} XP</span>
                                            ) : isTop10Eligible ? (
                                                <span className="text-rose-600 font-mono font-bold text-xs flex items-center gap-1.5">
                                                    <span>{userTotalExp.toLocaleString()} XP</span>
                                                </span>
                                            ) : (
                                                <span className="text-gray-500 font-mono font-bold text-xs">
                                                    <span className="text-gray-700 font-bold">{Math.floor(currentBarExp).toLocaleString()}</span> / {maxBarExp.toLocaleString()} XP
                                                </span>
                                            )}
                                        </div>

                                        <ExpBar
                                            currentExp={(rank === 7 || isTop10Eligible) ? 100 : currentBarExp}
                                            maxExp={(rank === 7 || isTop10Eligible) ? 100 : maxBarExp}
                                            barColor={`bg-gradient-to-r ${badgeBg}`}
                                            showText={false}
                                        />

                                        {/* แสดง EXP ที่ได้รับวันนี้ (Desktop) */}
                                        <div className="hidden sm:flex items-center justify-center gap-2 text-xs sm:text-sm font-bold mt-2 px-1">
                                            <span className="text-gray-500 font-semibold">EXP วันนี้:</span>
                                            <span className="text-emerald-600 font-black text-sm sm:text-base flex items-center gap-1 logo-font">
                                                <Sparkles size={15} className="text-yellow-500 fill-yellow-500 shrink-0" />
                                                +{todayExpEarned.toLocaleString()} EXP
                                            </span>
                                        </div>
                                    </div>

                                </div>
                            )}


                            {/* Hidden input for mobile virtual keyboard */}
                            <input
                                ref={mobileInputRef}
                                type="text"
                                inputMode="text"
                                autoCapitalize="none"
                                autoComplete="off"
                                autoCorrect="off"
                                spellCheck={false}
                                className="absolute -top-96 left-0 opacity-0 pointer-events-none w-1 h-1 select-none"
                                aria-hidden="true"
                                tabIndex={-1}
                                onBeforeInput={handleMobileBeforeInput}
                                onChange={handleMobileChange}
                                onPaste={(e) => {
                                    e.preventDefault();
                                    toast.error('ไม่อนุญาตให้วางข้อความ', { id: 'no-voice' });
                                }}
                                onFocus={() => setIsMobileFocused(true)}
                                onBlur={() => setIsMobileFocused(false)}
                            />



                            {/* Words Stream Box with Smooth Scrolling (3 Full Visible Lines) */}
                            <div
                                ref={typingContainerRef}
                                onClick={() => {
                                    mobileInputRef.current?.focus();
                                    if (document.activeElement instanceof HTMLElement && document.activeElement !== mobileInputRef.current) {
                                        document.activeElement.blur();
                                    }
                                }}
                                className="flex-1 overflow-hidden max-w-full overflow-x-hidden h-[180px] max-h-[180px] sm:h-[220px] sm:max-h-[220px] relative flex flex-wrap items-baseline gap-x-2.5 sm:gap-x-4 gap-y-2.5 sm:gap-y-3.5 text-xl sm:text-3xl font-medium leading-normal select-none my-1 pt-6 sm:pt-8 pb-2 antialiased cursor-text"
                            >
                                {/* 🎯 Container-Level Ultra-Smooth Floating Caret (อัปเดตผ่าน DOM Ref ทันทีในเฟรมเดียว ลื่น 60/120fps) */}
                                {!isFinished && (
                                    <div
                                        ref={caretElementRef}
                                        className={`absolute left-0 top-0 w-[2.5px] bg-[#5cb5db] rounded-full pointer-events-none z-30 transform-gpu ${isTyping ? 'opacity-100' : 'animate-pulse'
                                            }`}
                                        style={{
                                            height: '32px',
                                            transform: 'translate3d(0px, 32px, 0)',
                                            transition: 'transform 95ms cubic-bezier(0.2, 0.9, 0.3, 1), height 95ms ease-out',
                                            willChange: 'transform',
                                        }}
                                    />
                                )}

                                {wordList.map((wObj, idx) => {
                                    const isCompleted = idx < activeWordIdx;
                                    const isActive = idx === activeWordIdx;

                                    // Helper เรนเดอร์ตัวอักษรและวรรณยุกต์ภาษาไทย
                                    // ใช้วิธี Cluster Base Display เพื่อให้วรรณยุกต์และสระทุกตัวมีพื้นที่แสดงผล 100% ไม่ถูกตัดหรือหาย
                                    const renderThaiWordWithColors = (
                                        word: string,
                                        currentTypedLen: number,
                                        isWordActive: boolean,
                                        currentBuffer: string,
                                        isGoldenWord: boolean
                                    ) => {
                                        const isGolden = isGoldenWord;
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
                                            // \u0E31 = ั, \u0E33-\u0E3A = ำ ิ ี ึ ื ุ ู ฺ, \u0E47-\u0E4E = ็ ่ ้ ๊ ๋ ์ ํ ๎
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
                                            // รวมทุกตัวอักษรใน cluster ตามลำดับ: [พยัญชนะต้น, สระ/วรรณยุกต์1, สระ/วรรณยุกต์2]
                                            const allItems = [cluster.base, ...cluster.marks];
                                            const allColors = allItems.map(item => getColor(item.index, item.char));
                                            // แปลงเป็นลำดับการแสดงผลมาตรฐานของ Unicode/OpenType ให้วรรณยุกต์อยู่ตำแหน่งถูกต้อง
                                            const displayClusterText = toStandardDisplayOrder(cluster.fullClusterText);

                                            // กรณี 1: ทุกตัวอักษรใน cluster มีสีเดียวกันทั้งหมด
                                            // (เช่น ยังไม่ได้พิมพ์ทั้งคู่ = สีเทา, พิมพ์ถูกทั้งหมด = สีดำ, พิมพ์ผิดทั้งหมด = สีแดง)
                                            // เรนเดอร์เป็น <span> ชั้นเดียวเดี่ยวๆ ไม่มีการซ้อนทับ ความหนาและสีจึงเท่ากับตัวอักษรอื่นเป๊ะ 100%
                                            const allSameColor = allColors.every(c => c === allColors[0]);
                                            if (allSameColor) {
                                                return (
                                                    <span key={clIdx} className={allColors[0]}>
                                                        {displayClusterText}
                                                    </span>
                                                );
                                            }

                                            // กรณี 2: สีระหว่างพยัญชนะกับสระ/วรรณยุกต์ต่างกัน
                                            // เราต้องแยกเลเยอร์ แต่จำกัดจำนวนเลเยอร์ให้น้อยที่สุดและไม่มีการซ้อนสีซ้ำซ้อน
                                            const numMarks = cluster.marks.length;

                                            if (numMarks === 1) {
                                                // พยัญชนะ 1 ตัว + สระหรือวรรณยุกต์ 1 ตัว (เช่น ลั, ต้, ดู, ยำ, ทำ)
                                                const isAm = cluster.marks[0].char === 'ำ';

                                                if (isAm) {
                                                    // สำหรับสระ ำ: ถ้าใช้พยัญชนะเดี่ยวๆ (เช่น "ท") มาทับ จะมี kerning กว้างไม่เท่ากับ "ท" ในคำว่า "ทำ"
                                                    // ทำให้ขอบแดงของตัวล่างแลบออกมาได้
                                                    // วิธีแก้ 100%: ใช้รูปคำ "ทำ" ทั้งคำทับ แล้ว clip เอาเฉพาะพยัญชนะต้น พิกเซลจะทับกันเนียนสนิท 100%
                                                    return (
                                                        <span key={clIdx} className="relative inline-block align-baseline select-none">
                                                            {/* เลเยอร์ล่าง: รูปคำ "ทำ" ทั้งก้อน เป็นสีของสระ ำ (allColors[1]) */}
                                                            <span className={allColors[1]}>
                                                                {displayClusterText}
                                                            </span>
                                                            {/* เลเยอร์บน: รูปคำ "ทำ" ทั้งก้อน ตัดขอบเอาเฉพาะพยัญชนะต้น ทับพอดีเป๊ะทุกพิกเซล */}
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
                                                        {/* เลเยอร์ล่าง: ข้อความทั้ง cluster เป็นสีของวรรณยุกต์/สระ */}
                                                        <span className={allColors[1]}>
                                                            {displayClusterText}
                                                        </span>
                                                        {/* เลเยอร์บน: พยัญชนะต้น ทับด้วยสีของพยัญชนะต้น */}
                                                        <span className={`absolute left-0 top-0 pointer-events-none select-none ${allColors[0]}`}>
                                                            {cluster.base.char}
                                                        </span>
                                                    </span>
                                                );
                                            }

                                            if (numMarks === 2) {
                                                // พยัญชนะ 1 ตัว + วรรณยุกต์ 1 ตัว + สระ ำ 1 ตัว (เช่น น้ำ) หรือ พยัญชนะ + สระ + วรรณยุกต์ (เช่น สิ่, ตั้ง)
                                                // allColors[0] = พยัญชนะ (เช่น น)
                                                // allColors[1] = เครื่องหมายแรก (เช่น ้ ในคำว่า น้ำ หรือ ิ ในคำว่า สิ่)
                                                // allColors[2] = เครื่องหมายสอง (เช่น ำ ในคำว่า น้ำ หรือ ่ ในคำว่า สิ่)
                                                const color0 = allColors[0];
                                                const color1 = allColors[1];
                                                const color2 = allColors[2];

                                                const isAmAndTone = cluster.marks.some(m => m.char === 'ำ') && cluster.marks.some(m => /[\u0E48-\u0E4B]/.test(m.char));

                                                const subCluster0 = cluster.base.char;
                                                const subCluster1 = isAmAndTone ? displayClusterText : cluster.fullClusterText.slice(0, 2);
                                                const subCluster2 = displayClusterText;

                                                const needLayer1 = color1 !== color2;
                                                const baseColorUnderneath = needLayer1 ? color1 : color2;
                                                // สำหรับกรณีสระ ำ กับวรรณยุกต์: เลเยอร์กลางจะครอบคลุมเฉพาะวรรณยุกต์ด้านบนสุด (ไม่คลุมพยัญชนะ)
                                                // ดังนั้นเลเยอร์บนสุดจึงต้องแสดงพยัญชนะต้นเสมอถ้าสีต่างกับเลเยอร์ล่าง (color0 !== color2)
                                                const needLayer0 = isAmAndTone ? (color0 !== color2) : (color0 !== baseColorUnderneath);

                                                return (
                                                    <span key={clIdx} className="relative inline-block align-baseline select-none">
                                                        {/* เลเยอร์ 1 (ล่างสุด): รูปคำทั้งก้อน แสดงด้วยสีของเครื่องหมายท้ายสุด (color2 = สระำ หรือ วรรณยุกต์) */}
                                                        <span className={color2}>
                                                            {subCluster2}
                                                        </span>

                                                        {/* เลเยอร์ 2 (กลาง): สำหรับสระำ+วรรณยุกต์ จะตัดเอาเฉพาะวรรณยุกต์ด้านบนสุด (top ~18.5%) เท่านั้น 
                                                    จุดตัดอยู่ที่รอยต่อช่องว่างระหว่างไม้โทกับวงกลมอย่างสมบูรณ์แบบ ทำให้วงกลม (นิคหิต) และสระอาด้านล่างเป็นสีเทา 100% ไม่ติดขอบดำแน่นอน */}
                                                        {needLayer1 && (
                                                            <span
                                                                className={`absolute left-0 top-0 pointer-events-none select-none ${color1}`}
                                                                style={isAmAndTone ? { clipPath: 'inset(0 35% 81.5% 0)' } : undefined}
                                                            >
                                                                {subCluster1}
                                                            </span>
                                                        )}

                                                        {/* เลเยอร์ 3 (บนสุด): subCluster0 ทับด้วยสีของพยัญชนะต้น (color0) */}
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
                                    };

                                    if (isCompleted) {
                                        const effectiveWord = (language === 'english' && !isArticleMode && isCapsLockOn)
                                            ? wObj.word.toUpperCase()
                                            : wObj.word;
                                        const rawTypedWord = typedWordsHistory[idx] ?? effectiveWord;
                                        const typedWord = (language === 'english' && !isArticleMode)
                                            ? (isCapsLockOn ? rawTypedWord.toUpperCase() : rawTypedWord.toLowerCase())
                                            : rawTypedWord;
                                        const targetWord = effectiveWord;
                                        const isWordFullyCorrect = typedWord === targetWord;

                                        if (isWordFullyCorrect) {
                                            return (
                                                <span
                                                    key={idx}
                                                    ref={el => { wordElementsRef.current[idx] = el; }}
                                                    className={`relative inline-block align-baseline whitespace-nowrap ${wObj.isGolden ? 'text-amber-500' : 'text-gray-800'}`}
                                                >
                                                    {toStandardDisplayOrder(targetWord)}
                                                    {renderWordFloaters(idx)}
                                                </span>
                                            );
                                        }

                                        const typedLen = typedWord.length;
                                        const targetLen = targetWord.length;
                                        const hasOverflow = typedLen > targetLen;
                                        const overflowChars = hasOverflow ? typedWord.slice(targetLen) : "";

                                        return (
                                            <span
                                                key={idx}
                                                ref={el => { wordElementsRef.current[idx] = el; }}
                                                className="relative inline-block align-baseline whitespace-nowrap underline decoration-red-500 underline-offset-4 decoration-2"
                                            >
                                                <span className="inline">
                                                    {renderThaiWordWithColors(targetWord, typedLen, false, typedWord, wObj.isGolden)}
                                                    {hasOverflow && (
                                                        <span className="text-red-900/70">
                                                            {overflowChars}
                                                        </span>
                                                    )}
                                                </span>
                                                {renderWordFloaters(idx)}
                                            </span>
                                        );
                                    }

                                    if (isActive) {
                                        const targetWord = (language === 'english' && !isArticleMode && isCapsLockOn)
                                            ? wObj.word.toUpperCase()
                                            : wObj.word;
                                        const typedLen = inputBuffer.length;
                                        const targetLen = targetWord.length;
                                        const hasOverflow = typedLen > targetLen;
                                        const overflowChars = hasOverflow ? inputBuffer.slice(targetLen) : "";

                                        return (
                                            <span
                                                key={idx}
                                                ref={el => { wordElementsRef.current[idx] = el; }}
                                                className="relative inline-block align-baseline whitespace-nowrap"
                                            >
                                                <span className="inline">
                                                    {renderThaiWordWithColors(targetWord, typedLen, true, inputBuffer, wObj.isGolden)}

                                                    {/* ตัวอักษรที่พิมพ์เกิน */}
                                                    {hasOverflow && (
                                                        <span className="text-red-900/70">
                                                            {overflowChars}
                                                        </span>
                                                    )}
                                                </span>

                                                {renderWordFloaters(idx)}

                                                {/* Reference span สำหรับวัดความกว้างที่พิมพ์แล้วไปอัปเดตตำแหน่ง Floating Careต */}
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

                                    const pendingDisplayWord = (language === 'english' && !isArticleMode && isCapsLockOn)
                                        ? wObj.word.toUpperCase()
                                        : wObj.word;

                                    return (
                                        <span
                                            key={idx}
                                            ref={el => { wordElementsRef.current[idx] = el; }}
                                            className={`relative inline-block align-baseline whitespace-nowrap ${wObj.isGolden
                                                ? "text-amber-400"
                                                : "text-gray-300"
                                                }`}
                                        >
                                            {toStandardDisplayOrder(pendingDisplayWord)}
                                            {renderWordFloaters(idx)}
                                        </span>
                                    );
                                })}
                            </div>

                            {/* Bottom Controls inside Box */}
                            <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-0 pt-3 sm:pt-4 border-t border-gray-100">
                                {/* Action Buttons: ปุ่มถัดไป (>) และ ปุ่มเริ่มใหม่ (🔄) + เวลาวันนี้ */}
                                <div className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-3 sm:gap-4 select-none">
                                    <div className="flex items-center gap-1.5 sm:gap-2">
                                        {/* 1. ปุ่มถัดไป (คำต่อไป) */}
                                        <button
                                            type="button"
                                            onClick={nextNewWords}
                                            className="text-gray-400 hover:text-gray-800 transition-all duration-150 hover:scale-115 active:scale-90 cursor-pointer p-1.5 select-none"
                                            title="คำต่อไป (Tab)"
                                        >
                                            <ChevronRight size={22} strokeWidth={2.8} />
                                        </button>

                                        {/* 2. ปุ่มเริ่มใหม่ (คำเดิม) */}
                                        <button
                                            type="button"
                                            onClick={repeatSameWords}
                                            className="text-gray-400 hover:text-gray-800 transition-all duration-150 hover:scale-115 active:scale-90 cursor-pointer p-1.5 select-none"
                                            title="เริ่มใหม่ (คำเดิม)"
                                        >
                                            <RefreshCw size={18} strokeWidth={2.8} />
                                        </button>

                                    </div>

                                    <div className="w-[1px] h-4 bg-gray-200 hidden sm:block mx-0.5"></div>

                                    {/* ⏱️ เวลาวันนี้: สไตล์เดียวกับ Accuracy ด้านขวา */}
                                    <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-base font-bold text-gray-400" title="เวลาพิมพ์ในโหมดฟาร์มของวันนี้ทั้งหมด">
                                        <span>เวลาวันนี้:</span>
                                        <strong className="text-sm sm:text-xl font-black text-gray-800 logo-font">
                                            {formatFarmTimeDetailed(todayFarmTimeSeconds)}
                                        </strong>
                                    </div>
                                </div>

                                {/* Right Area: EXP รอบนี้ + Accuracy */}
                                <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-3 sm:gap-6 select-none border-t sm:border-t-0 pt-2.5 sm:pt-0 border-gray-100/70">
                                    {/* 🌟 EXP ได้เท่าไหร่รอบนี้ */}
                                    <div className="flex items-center gap-1.5 sm:gap-2">
                                        <span className="text-xs sm:text-sm font-bold text-gray-400">EXP รอบนี้:</span>
                                        <span className="text-sm sm:text-xl font-black text-emerald-600 flex items-center gap-1 logo-font">
                                            <Sparkles size={15} className="text-yellow-500 fill-yellow-500 shrink-0" />
                                            +{roundExpEarned.toLocaleString()} EXP
                                        </span>
                                    </div>

                                    <div className="w-[1px] h-4 bg-gray-200 hidden sm:block"></div>

                                    {/* Accuracy */}
                                    <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-base font-bold text-gray-400">
                                        <span>Accuracy:</span>
                                        <strong className="text-sm sm:text-xl font-black text-gray-800 logo-font">{accuracy}%</strong>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                </div>

                <div className="w-full max-w-6xl mt-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-start">
                {/* 🎖️ Lesson Perks Ribbon (ซ่อนอัตโนมัติเมื่อเริ่มพิมพ์ จนกว่าจะขยับเมาส์) */}
                <div className={`w-full min-w-0 sm:col-span-3 bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:px-5 sm:py-3.5 shadow-lg shadow-blue-500/5 flex flex-col sm:flex-row sm:flex-nowrap items-center justify-between gap-2 text-xs transition-all duration-300 ease-in-out ${isFocusMode
                    ? 'opacity-0 pointer-events-none translate-y-4'
                    : 'opacity-100 translate-y-0'
                    }`}>
                    <div className="w-full min-w-0 sm:w-auto flex items-center justify-between sm:justify-start gap-1.5 font-bold text-gray-700 sm:shrink-0">
                        <span className="whitespace-nowrap text-xs">บัฟติดตัวจากบทเรียน:</span>
                        <button
                            type="button"
                            onClick={() => setIsPerkModalOpen(true)}
                            className="flex items-center gap-1 whitespace-nowrap text-[11px] font-bold text-white bg-[#5cb5db] px-2.5 py-1 rounded-lg transition-all cursor-pointer"
                            title="คลิกเพื่ออ่านรายละเอียดบัฟทั้งหมด"
                        >
                            <Info size={13} className="text-white" />
                            <span>ดูคำอธิบายบัฟ</span>
                        </button>
                    </div>

                    <div className="grid grid-cols-3 sm:flex sm:flex-nowrap items-center gap-1 sm:gap-1.5 w-full min-w-0 sm:w-auto sm:flex-1 sm:justify-end">
                        {/* 1. Beginner Perk */}
                        <button
                            type="button"
                            onClick={() => setIsPerkModalOpen(true)}
                            className={`flex items-center justify-center gap-1 sm:gap-1.5 px-2 py-1.5 rounded-xl font-bold text-[10px] sm:text-xs whitespace-nowrap transition-all cursor-pointer shadow-xs ${lessonPerks.beginner
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-500 shadow-emerald-600/20'
                                : 'bg-gray-100/90 text-gray-400 border border-gray-200/60'
                                }`}
                            title="คลิกเพื่อดูรายละเอียด: เกราะกันพลาด 2 ครั้ง + จบคำถูกต้อง 100% รับ +5 EXP"
                        >
                            <Shield size={13} className={lessonPerks.beginner ? "fill-white text-white shrink-0" : "text-gray-400 shrink-0"} />
                            <span className="truncate">เกราะกันพลาด</span>
                        </button>

                        {/* 2. Intermediate Perk */}
                        <button
                            type="button"
                            onClick={() => setIsPerkModalOpen(true)}
                            className={`flex items-center justify-center gap-1 sm:gap-1.5 px-2 py-1.5 rounded-xl font-bold text-[10px] sm:text-xs whitespace-nowrap transition-all cursor-pointer shadow-xs ${lessonPerks.intermediate
                                ? 'bg-amber-500 hover:bg-amber-600 text-white border border-amber-400 shadow-amber-500/20'
                                : 'bg-gray-100/90 text-gray-400 border border-gray-200/60'
                                }`}
                            title="คลิกเพื่อดูรายละเอียด: โอกาสเจอคำทองคำ 15% + จบคำทองคำรับ +30 EXP"
                        >
                            <Sparkles size={13} className={lessonPerks.intermediate ? "fill-white text-white shrink-0" : "text-gray-400 shrink-0"} />
                            <span className="truncate">คำทองคำ 15%</span>
                        </button>

                        {/* 3. Advanced Perk */}
                        <button
                            type="button"
                            onClick={() => setIsPerkModalOpen(true)}
                            className={`flex items-center justify-center gap-1 sm:gap-1.5 px-2 py-1.5 rounded-xl font-bold text-[10px] sm:text-xs whitespace-nowrap transition-all cursor-pointer shadow-xs ${lessonPerks.advanced
                                ? 'bg-purple-600 hover:bg-purple-700 text-white border border-purple-500 shadow-purple-600/20'
                                : 'bg-gray-100/90 text-gray-400 border border-gray-200/60'
                                }`}
                            title="คลิกเพื่อดูรายละเอียด: ตัวคูณ +0.5x ถาวร + ทะลุ Max Cap + ทุก 50 คอมโบเข้า Fever x2 EXP"
                        >
                            <Zap size={13} className={lessonPerks.advanced ? "fill-white text-white shrink-0" : "text-gray-400 shrink-0"} />
                            <span className="truncate">ตัวคูณ +0.5x</span>
                        </button>
                    </div>

                    {/* Quick Link to Lessons */}
                    {(!lessonPerks.beginner || !lessonPerks.intermediate || !lessonPerks.advanced) && (
                        <Link
                            href="/lessons"
                            className="text-[10px] sm:text-[11px] font-bold text-[#5cb5db] hover:text-[#429ec5] flex items-center justify-end sm:justify-start gap-0.5 whitespace-nowrap hover:underline transition-all w-full sm:w-auto sm:shrink-0"
                        >
                            <span>เล่นบทเรียนเพื่อปลดล็อกบัฟ</span>
                            <ChevronRight size={13} />
                        </Link>
                    )}
                </div>

                {/* 📖 ป๊อปอัปคำอธิบายบัฟถาวรจากบทเรียน (Lesson Perks Modal - เรียบง่าย สะอาดตา) */}
                {isPerkModalOpen && (
                    <div
                        onClick={() => setIsPerkModalOpen(false)}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 overscroll-none"
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-gray-100 flex flex-col gap-5 text-gray-800"
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                    <div>
                                        <h3 className="text-base font-black text-gray-800">
                                            บัฟติดตัวจากบทเรียน
                                        </h3>
                                        <p className="text-[11px] text-gray-400 font-medium">
                                            เรียนจบครบแต่ละระดับเพื่อปลดล็อกบัฟถาวรในโหมดฟาร์ม
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsPerkModalOpen(false)}
                                    className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition cursor-pointer"
                                    aria-label="ปิด"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            {/* Perk Tiers List */}
                            <div className="flex flex-col gap-2.5">
                                {/* 1. Beginner */}
                                <div className={`p-4 rounded-2xl flex flex-col gap-1.5 transition-colors ${lessonPerks.beginner
                                    ? 'bg-emerald-600 text-white shadow-sm'
                                    : 'bg-gray-50 border border-gray-100 text-gray-800'
                                    }`}>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Shield size={16} className={lessonPerks.beginner ? 'text-white' : 'text-gray-400'} />
                                            <span className={`text-xs sm:text-sm font-bold ${lessonPerks.beginner ? 'text-white' : 'text-gray-800'}`}>1. ระดับต้น (Beginner)</span>
                                        </div>
                                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${lessonPerks.beginner
                                            ? 'bg-white/20 text-white'
                                            : 'bg-gray-200/70 text-gray-400'
                                            }`}>
                                            {lessonPerks.beginner ? <><Check size={11} strokeWidth={3} /> ปลดล็อกแล้ว</> : <><Lock size={11} /> ล็อกอยู่</>}
                                        </span>
                                    </div>
                                    <p className={`text-xs pl-6 leading-relaxed ${lessonPerks.beginner ? 'text-emerald-50' : 'text-gray-500'}`}>
                                        ได้รับเกราะกันพลาด 2 ครั้งต่อรอบ (พิมพ์ผิดคอมโบไม่หลุด) และโบนัสพิมพ์คำถูกครบโดยไม่กดลบ <span className={`font-bold ${lessonPerks.beginner ? 'text-white' : 'text-gray-700'}`}>+5 ถึง +20 EXP</span>
                                    </p>
                                </div>

                                {/* 2. Intermediate */}
                                <div className={`p-4 rounded-2xl flex flex-col gap-1.5 transition-colors ${lessonPerks.intermediate
                                    ? 'bg-amber-500 text-white shadow-sm'
                                    : 'bg-gray-50 border border-gray-100 text-gray-800'
                                    }`}>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Sparkles size={16} className={lessonPerks.intermediate ? 'text-white' : 'text-gray-400'} />
                                            <span className={`text-xs sm:text-sm font-bold ${lessonPerks.intermediate ? 'text-white' : 'text-gray-800'}`}>2. ระดับกลาง (Intermediate)</span>
                                        </div>
                                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${lessonPerks.intermediate
                                            ? 'bg-white/20 text-white'
                                            : 'bg-gray-200/70 text-gray-400'
                                            }`}>
                                            {lessonPerks.intermediate ? <><Check size={11} strokeWidth={3} /> ปลดล็อกแล้ว</> : <><Lock size={11} /> ล็อกอยู่</>}
                                        </span>
                                    </div>
                                    <p className={`text-xs pl-6 leading-relaxed ${lessonPerks.intermediate ? 'text-amber-50' : 'text-gray-500'}`}>
                                        เพิ่มโอกาสเจอคำสีทองเป็น <span className={`font-bold ${lessonPerks.intermediate ? 'text-white' : 'text-gray-700'}`}>15%</span> และรับโบนัสพิเศษ <span className={`font-bold ${lessonPerks.intermediate ? 'text-white' : 'text-gray-700'}`}>+15 EXP</span> ทันทีเมื่อพิมพ์คำสีทองถูกครบโดยไม่กดลบ
                                    </p>
                                </div>

                                {/* 3. Advanced */}
                                <div className={`p-4 rounded-2xl flex flex-col gap-1.5 transition-colors ${lessonPerks.advanced
                                    ? 'bg-purple-600 text-white shadow-sm'
                                    : 'bg-gray-50 border border-gray-100 text-gray-800'
                                    }`}>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Zap size={16} className={lessonPerks.advanced ? 'text-white' : 'text-gray-400'} />
                                            <span className={`text-xs sm:text-sm font-bold ${lessonPerks.advanced ? 'text-white' : 'text-gray-800'}`}>3. ระดับสูง (Advanced)</span>
                                        </div>
                                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${lessonPerks.advanced
                                            ? 'bg-white/20 text-white'
                                            : 'bg-gray-200/70 text-gray-400'
                                            }`}>
                                            {lessonPerks.advanced ? <><Check size={11} strokeWidth={3} /> ปลดล็อกแล้ว</> : <><Lock size={11} /> ล็อกอยู่</>}
                                        </span>
                                    </div>
                                    <p className={`text-xs pl-6 leading-relaxed ${lessonPerks.advanced ? 'text-purple-50' : 'text-gray-500'}`}>
                                        บวกตัวคูณพื้นฐานถาวร <span className={`font-bold ${lessonPerks.advanced ? 'text-white' : 'text-gray-700'}`}>+0.5x</span> ขยายเพดานคอมโบสูงสุด <span className={`font-bold ${lessonPerks.advanced ? 'text-white' : 'text-gray-700'}`}>+10.0x</span> และเข้าโหมด Fever ทุกๆ 50 คอมโบ
                                    </p>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setIsPerkModalOpen(false)}
                                    className="px-4 py-2 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-100 transition cursor-pointer"
                                >
                                    ปิด
                                </button>
                                <Link
                                    href="/lessons"
                                    className="px-4 py-2 rounded-xl bg-[#5cb5db] hover:bg-[#4a9ec2] text-white text-xs font-bold flex items-center gap-1 transition cursor-pointer shadow-xs"
                                >
                                    <span>ไปหน้าบทเรียน</span>
                                    <ChevronRight size={14} />
                                </Link>
                            </div>
                        </div>
                    </div>
                )}

                {/* 🔍 SEO Semantic Section & Sitelinks Hub (Googlebot Crawl Content): กดซ่อน/พับเก็บได้ และซ่อนอัตโนมัติเมื่อเริ่มพิมพ์ (Focus Mode) */}
                <section
                    aria-label="ข้อมูลการฝึกพิมพ์ดีดและพิมพ์สัมผัส 10 นิ้ว"
                    className={`w-full sm:col-span-1 text-gray-600 text-xs sm:text-sm leading-relaxed transition-all duration-300 ease-in-out ${isFocusMode
                        ? 'opacity-0 pointer-events-none translate-y-4'
                        : 'opacity-100 translate-y-0'
                        }`}
                >
                    {/* แถบหัวข้อแบบพับเก็บได้ (มี H1 อยู่ใน DOM ตลอดเวลาเพื่อ SEO แต่ดูคลีนตาและกดซ่อน/เปิดได้) */}
                    <div className="bg-white rounded-3xl p-3 sm:px-4 sm:py-3.5 shadow-lg shadow-blue-500/5 flex flex-nowrap items-center justify-between gap-2 overflow-hidden">
                        <h1 className="min-w-0 flex-1 whitespace-nowrap overflow-hidden text-ellipsis text-[10px] sm:text-xs font-bold text-gray-700">
                            ฝึกพิมพ์สัมผัส 10 นิ้วฟรี | ทดสอบ WPM PIMWAI
                        </h1>

                        <button
                            type="button"
                            onClick={toggleSeoExpanded}
                            ref={seoToggleButtonRef}
                            aria-expanded={isSeoExpanded}
                            aria-controls="farm-seo-details"
                            className="inline-flex shrink-0 items-center gap-1 px-2 py-1 rounded-xl bg-gray-100 hover:bg-gray-200/80 text-gray-600 font-bold text-[9px] sm:text-[10px] whitespace-nowrap transition-colors cursor-pointer select-none"
                        >
                            <span>{isSeoExpanded ? 'ซ่อนคู่มือ' : 'คู่มือ 10 นิ้ว'}</span>
                            <ChevronRight
                                size={14}
                                className={`transition-transform duration-200 ${isSeoExpanded ? '-rotate-90' : 'rotate-90'}`}
                            />
                        </button>
                    </div>
                </section>

                <section
                    id="farm-seo-details"
                    aria-label="รายละเอียดคู่มือและข้อมูลการฝึกพิมพ์"
                    className={`w-full sm:col-span-4 mb-6 text-gray-600 text-xs sm:text-sm leading-relaxed transition-all duration-300 ease-in-out ${isFocusMode
                        ? 'opacity-0 pointer-events-none translate-y-4'
                        : 'opacity-100 translate-y-0'
                        }`}
                >
                    {/* เนื้อหา SEO ทั้งหมดคงอยู่ใน HTML DOM เสมอเพื่อให้ Googlebot เก็บข้อมูลได้ 100% แต่พับซ่อนด้วย CSS ได้ */}
                    <div
                        className={`space-y-4 transition-all duration-300 ease-in-out ${isSeoExpanded
                            ? 'max-h-[2500px] opacity-100 mt-4 pb-4'
                            : 'max-h-0 opacity-0 pointer-events-none mt-0 overflow-hidden'
                            }`}
                    >
                        {/* 1. คำอธิบายหลัก */}
                        <div className="bg-white p-5 sm:p-6 rounded-3xl shadow-lg shadow-blue-500/5">
                            <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">
                                <strong>PIMWAI (พิมพ์ไว)</strong> คือแพลตฟอร์ม<strong>ฝึกพิมพ์ดีดออนไลน์ฟรี</strong>และโปรแกรม<strong>ฝึกพิมพ์สัมผัส 10 นิ้ว</strong>สำหรับคนไทย ออกแบบมาเพื่อช่วยให้คุณฝึกวางนิ้วบนแป้นพิมพ์ภาษาไทย (แป้นเหย้า <strong>ฟ ห ก ด ่ า ส ว</strong>) และภาษาอังกฤษ (<strong>A S D F - J K L ;</strong>) ได้อย่างถูกต้องตามหลักสรีรศาสตร์ พร้อมระบบ<strong>ทดสอบความเร็วพิมพ์ดีด (Typing Test)</strong> วัดค่าความเร็วคำต่อนาที (WPM) และความแม่นยำ (Accuracy) แบบเรียลไทม์ เล่นได้ทันทีบนเว็บเบราว์เซอร์โดยไม่ต้องดาวน์โหลดโปรแกรมและไม่ต้องสมัครสมาชิก
                            </p>
                        </div>

                        {/* 2. Internal Links Hub (ช่วยให้ Google สร้าง Sitelinks หน้าบทเรียน, ทดสอบ WPM, จัดอันดับ แทนหน้าเข้าสู่ระบบ) */}
                        <nav aria-label="หมวดหมู่การฝึกพิมพ์ดีดหลักบน PIMWAI" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <Link
                                href="/lessons"
                                className="group bg-white p-4 sm:p-5 rounded-3xl shadow-lg shadow-blue-500/5 hover:shadow-xl hover:shadow-blue-500/10 transition-all flex flex-col justify-between"
                            >
                                <div>
                                    <h2 className="font-bold text-gray-800 group-hover:text-[#0c648b] text-sm mb-1.5 flex items-center justify-between">
                                        <span>บทเรียนฝึกพิมพ์สัมผัส 10 นิ้ว</span>
                                        <ChevronRight size={15} className="text-gray-400 group-hover:text-[#5cb5db] transition-transform group-hover:translate-x-0.5" />
                                    </h2>
                                    <p className="text-gray-500 text-xs">
                                        แบบฝึกหัดพิมพ์ดีดกว่า 100 ด่าน เริ่มตั้งแต่ฝึกพิมพ์แป้นเหย้า <strong>ฟ ห ก ด ่ า ส ว</strong> แป้นบน แป้นล่าง สระ และวรรณยุกต์ ไปจนถึงระดับสูง
                                    </p>
                                </div>
                            </Link>

                            <Link
                                href="/tests"
                                className="group bg-white p-4 sm:p-5 rounded-3xl shadow-lg shadow-blue-500/5 hover:shadow-xl hover:shadow-blue-500/10 transition-all flex flex-col justify-between"
                            >
                                <div>
                                    <h2 className="font-bold text-gray-800 group-hover:text-emerald-700 text-sm mb-1.5 flex items-center justify-between">
                                        <span>ทดสอบความเร็วพิมพ์ดีด (WPM)</span>
                                        <ChevronRight size={15} className="text-gray-400 group-hover:text-emerald-500 transition-transform group-hover:translate-x-0.5" />
                                    </h2>
                                    <p className="text-gray-500 text-xs">
                                        สอบวัดความเร็วการพิมพ์ดีดแบบจับเวลา 1 นาที, 3 นาที และ 5 นาที พร้อมกราฟวิเคราะห์ตัวอักษรที่พิมพ์ผิดบ่อยเพื่อแก้ไขจุดอ่อน
                                    </p>
                                </div>
                            </Link>

                            <Link
                                href="/rankings"
                                className="group bg-white p-4 sm:p-5 rounded-3xl shadow-lg shadow-blue-500/5 hover:shadow-xl hover:shadow-blue-500/10 transition-all flex flex-col justify-between"
                            >
                                <div>
                                    <h2 className="font-bold text-gray-800 group-hover:text-amber-600 text-sm mb-1.5 flex items-center justify-between">
                                        <span>จัดอันดับคนพิมพ์เร็ว (Leaderboard)</span>
                                        <ChevronRight size={15} className="text-gray-400 group-hover:text-amber-500 transition-transform group-hover:translate-x-0.5" />
                                    </h2>
                                    <p className="text-gray-500 text-xs">
                                        ตารางจัดอันดับนักพิมพ์สัมผัสที่มีความเร็ว WPM และระดับแรงค์สูงสุดในไทย แข่งขันเก็บ EXP และสะสมดาวไปกับเพื่อนๆ
                                    </p>
                                </div>
                            </Link>

                            <Link
                                href="/news"
                                className="group bg-white p-4 sm:p-5 rounded-3xl shadow-lg shadow-blue-500/5 hover:shadow-xl hover:shadow-blue-500/10 transition-all flex flex-col justify-between"
                            >
                                <div>
                                    <h2 className="font-bold text-gray-800 group-hover:text-purple-700 text-sm mb-1.5 flex items-center justify-between">
                                        <span>เทคนิคพิมพ์เร็ว & อัปเดตระบบ</span>
                                        <ChevronRight size={15} className="text-gray-400 group-hover:text-purple-500 transition-transform group-hover:translate-x-0.5" />
                                    </h2>
                                    <p className="text-gray-500 text-xs">
                                        ติดตามฟีเจอร์ใหม่ โหมดฝึกพิมพ์บทความ และการปรับปรุงระบบฝึกพิมพ์ดีดบน PIMWAI ให้ลื่นไหลในทุกอุปกรณ์
                                    </p>
                                </div>
                            </Link>
                        </nav>

                        {/* 3. คู่มือวางนิ้วแป้นเหย้า 10 นิ้ว (Home Row Guide: คีย์เวิร์ดหลักที่คนค้นหาเยอะมาก) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-white p-5 sm:p-6 rounded-3xl shadow-lg shadow-blue-500/5">
                                <h2 className="font-bold text-gray-800 text-sm mb-2 flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-[#5cb5db]"></span>
                                    วิธีวางนิ้วพิมพ์สัมผัส 10 นิ้ว แป้นเหย้า (ฟ ห ก ด - ่ า ส ว)
                                </h2>
                                <p className="text-gray-500 text-xs mb-3">
                                    หัวใจสำคัญของการ<strong>ฝึกพิมพ์สัมผัส 10 นิ้ว</strong>ให้เร็วโดยไม่ต้องก้มมองแป้นพิมพ์ คือการวางนิ้วทั้งสองข้างไว้ที่<strong>แป้นเหย้า (Home Row)</strong> เสมอ:
                                </p>
                                <div className="grid grid-cols-2 gap-3 text-xs text-gray-600 bg-gray-50/80 p-3 rounded-xl border border-gray-100">
                                    <div>
                                        <div className="font-bold text-gray-800 mb-1">มือซ้าย (ฟ ห ก ด / A S D F)</div>
                                        <ul className="space-y-0.5 text-[11px] text-gray-500">
                                            <li>• นิ้วก้อยซ้าย: แป้น <strong>ฟ</strong> (A)</li>
                                            <li>• นิ้วนางซ้าย: แป้น <strong>ห</strong> (S)</li>
                                            <li>• นิ้วกลางซ้าย: แป้น <strong>ก</strong> (D)</li>
                                            <li>• นิ้วชี้ซ้าย: แป้น <strong>ด</strong> (F)</li>
                                        </ul>
                                    </div>
                                    <div>
                                        <div className="font-bold text-gray-800 mb-1">มือขวา (่ า ส ว / J K L ;)</div>
                                        <ul className="space-y-0.5 text-[11px] text-gray-500">
                                            <li>• นิ้วชี้ขวา: แป้น <strong>ไม้เอก ่</strong> (J)</li>
                                            <li>• นิ้วกลางขวา: แป้น <strong>า</strong> (K)</li>
                                            <li>• นิ้วนางขวา: แป้น <strong>ส</strong> (L)</li>
                                            <li>• นิ้วก้อยขวา: แป้น <strong>ว</strong> (;)</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white p-5 sm:p-6 rounded-3xl shadow-lg shadow-blue-500/5">
                                <h2 className="font-bold text-gray-800 text-sm mb-2 flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                    มาตรฐานความเร็วพิมพ์ดีด (WPM) และการสอบราชการ
                                </h2>
                                <p className="text-gray-500 text-xs mb-3">
                                    ค่า <strong>WPM (Words Per Minute)</strong> คือจำนวนคำที่พิมพ์ได้ถูกต้องในเวลา 1 นาที ซึ่งใช้เป็นเกณฑ์วัดทักษะการพิมพ์งานและสอบปฏิบัติคอมพิวเตอร์:
                                </p>
                                <ul className="space-y-1.5 text-xs text-gray-500">
                                    <li>• <strong className="text-gray-700">20 – 30 WPM:</strong> ระดับผู้เริ่มต้น คุ้นเคยกับตำแหน่งแป้นเหย้าและสระพื้นฐาน</li>
                                    <li>• <strong className="text-gray-700">35 – 50 WPM:</strong> ระดับมาตรฐานวัยทำงาน และผ่านเกณฑ์สอบพิมพ์ดีดหน่วยงานราชการ/เอกชนส่วนใหญ่</li>
                                    <li>• <strong className="text-gray-700">60 – 80+ WPM:</strong> ระดับนักพิมพ์สัมผัสมืออาชีพ พิมพ์ได้คล่องแคล่วโดยไม่ต้องมองคีย์บอร์ด 100%</li>
                                </ul>
                            </div>
                        </div>

                        {/* 4. คำถามที่พบบ่อย (FAQ Semantic Content สอดคล้องกับ FAQPage Schema) */}
                        <div className="bg-white p-5 sm:p-6 rounded-3xl shadow-lg shadow-blue-500/5">
                            <h2 className="font-bold text-gray-800 text-sm mb-3">
                                คำถามที่พบบ่อยเกี่ยวกับการฝึกพิมพ์ดีด (FAQ)
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                                <div>
                                    <h3 className="font-bold text-gray-700 mb-1">ฝึกพิมพ์ดีดอย่างไรให้พิมพ์เร็วขึ้น?</h3>
                                    <p className="text-gray-500">
                                        เริ่มจากการฝึกวางนิ้วที่แป้นเหย้า (ฟ ห ก ด ่ า ส ว) โดยไม่มองแป้นพิมพ์ เน้นความแม่นยำ (Accuracy 95% ขึ้นไป) ก่อนความเร็ว และฝึกต่อเนื่องวันละ 15–20 นาทีเพื่อให้กล้ามเนื้อจดจำตำแหน่งแป้น (Muscle Memory)
                                    </p>
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-700 mb-1">PIMWAI ใช้งานฟรีไหม ต้องสมัครสมาชิกหรือเปล่า?</h3>
                                    <p className="text-gray-500">
                                        ใช้งานฟรี 100% ไม่มีโฆษณาคั่น สามารถเริ่มฝึกพิมพ์ด่วนและทดสอบความเร็ว WPM ได้ทันทีโดยไม่ต้องล็อกอิน หรือหากเข้าสู่ระบบก็จะสามารถบันทึกสถิติ สะสม EXP และจัดอันดับแรงค์ข้ามอุปกรณ์ได้
                                    </p>
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-700 mb-1">รองรับการฝึกพิมพ์ภาษาอะไรบ้าง?</h3>
                                    <p className="text-gray-500">
                                        รองรับทั้งการฝึกพิมพ์ดีดภาษาไทย (แป้นเกษมณี) และภาษาอังกฤษ (QWERTY) มีทั้งโหมดสุ่มคำศัพท์ความถี่สูง 1,000 คำ โหมดบทความเรื่องสั้น โหมดจับเวลา และบทเรียนสอนวางนิ้วตั้งแต่เริ่มต้น
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
                </div>

            </main>

            {/* 👑 Rank Up & Star Up Animation Overlay */}
            {rankUpData && (
                <RankUpOverlay
                    prevRank={rankUpData.prevRank}
                    currentRank={rankUpData.currentRank}
                    currentRankName={rankUpData.currentRankName}
                    mode="rank"
                    onClose={() => setRankUpData(null)}
                />
            )}
            {starUpData && !rankUpData && (
                <RankUpOverlay
                    currentRank={starUpData.rank}
                    currentStars={starUpData.stars}
                    mode="star"
                    onClose={() => setStarUpData(null)}
                />
            )}

            {/* 🎵 Unified Audio & YouTube Music Settings Modal */}
            <QuickAudioModal
                isOpen={isAudioModalOpen}
                onClose={() => setIsAudioModalOpen(false)}
                onKeyboardSoundChange={(soundId) => setIsSoundOn(soundId !== 'none')}
            />
        </div>
    );
}
