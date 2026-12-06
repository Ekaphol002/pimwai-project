// app/lesson/[id]/[slug]/page.tsx

import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import PracticeNavbar from '@/components/PracticeNavbar/PracticeNavbar';
import PracticeModeCharacter from '../../PracticeModeCharacter';
import PracticeModeWord from '../../PracticeModeWord';
import PracticeModeBossGame from '../../PracticeModeBossGame';
import { isBossStageSubLesson } from '@/lib/lessonGameStage';
import { cache } from 'react'; // ✅ Import React cache for request memoization

import type { Metadata, ResolvingMetadata } from 'next';

export const dynamic = 'force-dynamic';

// ✅ 1. ใช้ React.cache เพื่อป้องกันการ query ซ้ำ (Request Memoization)
// ฟังก์ชันนี้จะถูกเรียกซ้ำใน generateMetadata และ Page แต่จะ query จริงแค่ครั้งเดียวต่อ Request
const getSubLesson = cache(async (slug: string) => {
  const subLesson = await prisma.subLesson.findUnique({
    where: { id: slug },
    include: {
      lesson: {
        include: {
          subLessons: {
            orderBy: { order: 'asc' },
            select: { id: true, title: true, mode: true, newKeys: true }
          }
        }
      }
    }
  });
  return subLesson;
});

// Dynamic SSR page (no generateStaticParams to avoid build-time connection pool exhaustion)

interface PageProps {
  params: Promise<{
    id: string;
    slug: string;
  }>;
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

// ✅ ส่วน Metadata (ใช้ cached function)
export async function generateMetadata(
  { params }: PageProps,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { id, slug } = await params;
  const subLesson = await getSubLesson(slug); // ✅ ใช้ Cached Function

  const parentIcons = (await parent).icons || {};

  if (!subLesson) {
    return {
      title: 'ไม่พบเนื้อหา | PIMWAI',
      icons: parentIcons
    };
  }

  const pageTitle = `${subLesson.lesson.title}: ${subLesson.title} - แบบฝึกหัดพิมพ์สัมผัส`;

  return {
    title: pageTitle,
    description: `ฝึกพิมพ์ดีดบทเรียน ${subLesson.lesson.title} (${subLesson.title}) หัดวางนิ้วพิมพ์สัมผัส 10 นิ้ว วัดความเร็ว WPM และความแม่นยำฟรีบน PIMWAI`,
    alternates: {
      canonical: `https://pimwai.com/lesson/${id}/${slug}`,
    },
    icons: {
      icon: '/icon.png',
      shortcut: '/favicon-48x48.png',
      apple: '/apple-touch-icon.png',
    },
  };
}

// ✅ ส่วนแสดงผลหลัก (Main Component)
export default async function LessonPlayPage({ params, searchParams }: PageProps) {
  // 1. ดึงค่าจาก Params
  const [{ id, slug }, resolvedSearchParams] = await Promise.all([
    params,
    searchParams ? searchParams : Promise.resolve({} as { [key: string]: string | string[] | undefined })
  ]);
  const lessonId = id;
  const subLessonId = slug;
  const forceGameMode = resolvedSearchParams?.play === 'game';

  // 2. ดึงข้อมูลด่านปัจจุบัน (ใช้ Cached Function)
  const subLesson = await getSubLesson(subLessonId);

  if (!subLesson) {
    return <div className="p-10 text-center text-red-500">ไม่พบข้อมูลบทเรียน...</div>;
  }

  // 3. คำนวณหา Screen X of Y
  const allSubLessons = subLesson.lesson.subLessons;
  const totalScreens = allSubLessons.length;
  const currentIndex = allSubLessons.findIndex(s => s.id === subLesson.id);
  const currentScreen = currentIndex + 1;

  let nextUrl = undefined;
  // กรณี A: ยังมีด่านเหลือในบทเรียนเดิม
  if (currentIndex < allSubLessons.length - 1) {
    const nextSubLessonId = allSubLessons[currentIndex + 1].id;
    nextUrl = `/lesson/${lessonId}/${nextSubLessonId}`;
  }
  // กรณี B: จบบทเรียนนี้แล้ว -> ไปหาบทเรียนถัดไป
  else {
    const nextLesson = await prisma.lesson.findFirst({
      where: {
        level: subLesson.lesson.level,
        order: subLesson.lesson.order + 1
      },
      include: {
        subLessons: {
          orderBy: { order: 'asc' },
          take: 1
        }
      }
    });

    if (nextLesson && nextLesson.subLessons.length > 0) {
      nextUrl = `/lesson/${nextLesson.id}/${nextLesson.subLessons[0].id}`;
    }
  }

  const stageFloor = Math.max(1, (subLesson.lesson.order - 1) * 5 + currentScreen);
  const isStageBoss = currentScreen === totalScreens;
  const hasNewKeys = Boolean(subLesson.newKeys && subLesson.newKeys.length > 0);
  const isAutoBossStage = !hasNewKeys && isBossStageSubLesson(subLesson.lesson.id, currentIndex, totalScreens);
  const isGameMode = forceGameMode || isAutoBossStage;

  const gameProps = {
    initialText: subLesson.content,
    subLessonId: subLesson.id,
    nextUrl: nextUrl,
    newKeys: subLesson.newKeys || []
  };

  // ดึงสถานะด่านที่ผ่านแล้วของผู้ใช้ในบทเรียนนี้
  const completedSubLessonIds = new Set<string>();
  try {
    const session = await getServerSession(authOptions);
    let userId: string | null = (session?.user as { id?: string } | undefined)?.id || null;
    if (!userId && session?.user?.email) {
      const u = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: { id: true }
      });
      userId = u?.id || null;
    }
    if (userId && allSubLessons.length > 0) {
      const progs = await prisma.lessonProgress.findMany({
        where: {
          userId,
          subLessonId: { in: allSubLessons.map((s) => s.id) }
        },
        select: { subLessonId: true }
      });
      for (const p of progs) {
        completedSubLessonIds.add(p.subLessonId);
      }
    }
  } catch {
    // ignore auth/db lookup errors for guest users
  }

  const screenItems = allSubLessons.map((s, idx) => {
    const subHasNewKeys = Array.isArray(s.newKeys) && s.newKeys.length > 0;
    const subIsBoss = !subHasNewKeys && isBossStageSubLesson(subLesson.lesson.id, idx, totalScreens);
    const mode: 'character' | 'word' | 'game' = subIsBoss
      ? 'game'
      : s.mode === 'character'
        ? 'character'
        : 'word';
    return {
      id: s.id,
      href: `/lesson/${lessonId}/${s.id}`,
      title: s.title,
      mode,
      isCompleted: completedSubLessonIds.has(s.id)
    };
  });

  const currentMode: 'character' | 'word' | 'game' = isGameMode
    ? 'game'
    : subLesson.mode === 'character'
      ? 'character'
      : 'word';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">

      {/* Navbar */}
      <PracticeNavbar
        key={`nav-${subLesson.id}`}
        title={`${subLesson.lesson.title} - ${subLesson.title}`}
        currentScreen={currentScreen}
        totalScreens={totalScreens}
        currentMode={currentMode}
        screenItems={screenItems}
        backHref="/lessons" // ✅ Fix: บังคับให้กด Back แล้วกลับไปหน้า Lessons
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-3 lg:p-6">
        <div className="w-full max-w-5xl">
          {isGameMode ? (
            <PracticeModeBossGame
              key={`boss-${subLesson.id}`}
              initialText={subLesson.content}
              subLessonId={subLesson.id}
              subLessonMode={subLesson.mode}
              nextUrl={nextUrl}
              stageFloor={stageFloor}
              isStageBoss={isStageBoss}
            />
          ) : subLesson.mode === 'character' ? (
            <PracticeModeCharacter key={subLesson.id} {...gameProps} />
          ) : subLesson.mode === 'word' ? (
            <PracticeModeWord key={subLesson.id} {...gameProps} />
          ) : (
            <div>ไม่พบโหมด: {subLesson.mode}</div>
          )}
        </div>
      </main>

    </div>
  );
}