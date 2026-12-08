import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getRankFromExp, calculateRankInfo } from '@/lib/rankUtils';
import { getStartOfTodayBangkok } from '@/lib/streakUtils';
import { recordUserActiveDate } from '@/lib/activeDates';
import { evaluateNewlyCompletedQuests } from '@/lib/questUtils';
import { isTelemetrySuspicious } from '@/lib/antiCheat';

// 🛡️ In-memory rate limiting map (userId -> timestamp of last request)
const lastRequestTimeMap = new Map<string, number>();

// 🛡️ In-memory map เพื่อป้องกัน Duplicate Session Creation (sessionId -> timestamp)
const processedSessionsMap = new Map<string, number>();

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.email) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const {
            expEarned,
            wpm,
            accuracy,
            wordsCount,
            timeSpentSeconds,
            isFinalSession,
            sessionDuration,
            sessionWords,
            sessionExp,
            roundId
        } = body;

        const numExp = Number(expEarned) || 0;
        const numWpm = Math.min(300, Math.max(0, Math.round(Number(wpm) || 0)));
        const numAccuracy = Math.min(100, Math.max(0, Math.round(Number(accuracy) || 100)));
        const addedDuration = Math.max(0, Math.min(7200, Math.round(Number(timeSpentSeconds) || 0)));
        const numWords = Math.max(0, Math.round(Number(wordsCount) || 0));

        // ถ้าไม่มีทั้ง EXP, ไม่มีเวลาสะสม, ไม่มีคำ และไม่ได้จบรอบ ให้ผ่านโดยไม่ต้องอัปเดต DB
        if (numExp <= 0 && addedDuration <= 0 && !isFinalSession && Number(sessionExp) <= 0) {
            return NextResponse.json({ success: true, message: "No data to update" });
        }

        // 🛡️ 1. Anti-Cheat: ป้องกัน WPM เกินระดับมนุษย์และพฤติกรรม Auto-Typer
        const acCheck = isTelemetrySuspicious(body?.keyTelemetry, numWpm);
        if (acCheck.suspicious) {
            return NextResponse.json(
                { error: `Suspicious typing behavior detected (${acCheck.reason})` },
                { status: 400 }
            );
        }

        // 🛡️ 2. ปลอดภัยและรองรับตัวคูณ EXP สูงสุดทุก Rank (อนุญาตให้รับ EXP ได้เต็มจำนวนสูงสุดถึง 1,000,000 EXP ต่อเซสชัน)
        const safeExp = Math.min(Math.max(0, numExp), 1000000);

        const userId = session.user.id;
        const userEmail = session.user.email;

        // ⚡ ดึง user อย่างรวดเร็วด้วย Primary Key id หรือ Email (ใช้ Unique Index ความเร็วระดับ O(1) < 1ms)
        const user = userId
            ? await prisma.user.findUnique({
                where: { id: userId },
                select: { id: true, rank: true, currentExp: true, stars: true, farmTimeSeconds: true }
              })
            : await prisma.user.findUnique({
                where: { email: userEmail || undefined },
                select: { id: true, rank: true, currentExp: true, stars: true, farmTimeSeconds: true }
              });

        if (!user) {
            return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
        }

        // 🛡️ ป้องกัน Duplicate FarmSession (Idempotency Check)
        // หากมี roundId ส่งมา และ roundId นั้นเพิ่งถูกบันทึก FarmSession ไปแล้วภายใน 15 วินาที ให้ข้ามการสร้างแถวซ้ำ
        const isDuplicateRound = roundId && processedSessionsMap.has(roundId);
        if (roundId && isFinalSession === true && !isDuplicateRound) {
            processedSessionsMap.set(roundId, Date.now());
            // ทำความสะอาด map ไม่ให้ล้นหน่วยความจำ
            if (processedSessionsMap.size > 2000) {
                const cutoff = Date.now() - 60000;
                for (const [k, v] of processedSessionsMap.entries()) {
                    if (v < cutoff) processedSessionsMap.delete(k);
                }
            }
        }

        // 🚀 ULTRA-OPTIMIZATION: Background Periodic Sync (!isFinalSession)
        // เมื่อเป็นการบันทึกระหว่างพิมพ์ (ไม่ใช่จบรอบ) รันด้วย Single Update Batch คำสั่งเดียวจบใน 15-30ms!
        // ตัด Transaction หลายรอบ, Session creation, Quest loops และ Session aggregate ออกทั้งหมด
        if (!isFinalSession && !isDuplicateRound) {
            const updatedUserRecord = await prisma.user.update({
                where: { id: user.id },
                data: {
                    currentExp: { increment: safeExp },
                    farmTimeSeconds: { increment: addedDuration },
                    lastPlayedAt: new Date()
                },
                select: {
                    id: true,
                    rank: true,
                    currentExp: true,
                    stars: true,
                    farmTimeSeconds: true
                }
            });

            // ตรวจสอบการเลื่อนขั้น Rank แบบไว (ไม่ต้องวิ่ง count top 10 หากแต้มยังไม่ถึงขั้นสูงสุด)
            const currentExpAfterUpdate = updatedUserRecord.currentExp;
            const rankInfo = calculateRankInfo(currentExpAfterUpdate, false);
            if (rankInfo.rank !== updatedUserRecord.rank) {
                await prisma.user.update({
                    where: { id: user.id },
                    data: { rank: rankInfo.rank }
                });
                updatedUserRecord.rank = rankInfo.rank;
            }

            await recordUserActiveDate(prisma, user.id);

            return NextResponse.json({
                success: true,
                updatedUser: updatedUserRecord
            });
        }

        // 🛡️ Atomic Transaction: ป้องกัน Race Condition และ EXP สูญหาย (B8 Fix)
        // 🛡️ ถนอมดาวสะสม: ไม่เขียนทับ User.stars ด้วย rankInfo.stars เพื่อไม่ให้ดาวจากบทเรียนหาย (B7 Fix)
        const result = await prisma.$transaction(async (tx) => {
            const startOfToday = getStartOfTodayBangkok();
            let createdFarmSessionId: string | undefined = undefined;
            let prevFarmSnapshot: { duration: number; wpm: number; accuracy: number; wordsCount: number } | null = null;

            // 🛡️ เก็บ FarmSession แค่ 1 แถวต่อวันต่อคน (อัปเดตบวกรวมเข้าแถวของวันนี้แทนการสร้างแถวใหม่ทุกจบรอบ)
            if (isFinalSession === true && !isDuplicateRound && (Number(sessionDuration) > 0 || addedDuration > 0 || numWords >= 1 || safeExp > 0 || Number(sessionExp) > 0)) {
                const finalDuration = Math.min(7200, Math.max(1, Number(sessionDuration) || addedDuration));
                const finalWords = Math.max(0, Number(sessionWords) || numWords);
                const finalExp = Math.max(0, Number(sessionExp) || safeExp);

                const existingToday = await tx.farmSession.findFirst({
                    where: {
                        userId: user.id,
                        createdAt: { gte: startOfToday }
                    },
                    orderBy: { createdAt: 'asc' }
                });

                if (existingToday) {
                    const prevDur = Math.max(0, existingToday.duration || 0);
                    const prevW = Math.max(1, prevDur);
                    const newW = Math.max(1, finalDuration);
                    const mergedDuration = prevDur + finalDuration;
                    const mergedWpm = Math.round(((existingToday.wpm || 0) * prevW + numWpm * newW) / (prevW + newW));
                    const mergedAcc = Math.round((((existingToday.accuracy !== undefined ? existingToday.accuracy : 100) * prevW) + numAccuracy * newW) / (prevW + newW));

                    prevFarmSnapshot = {
                        duration: existingToday.duration || 0,
                        wpm: existingToday.wpm || 0,
                        accuracy: existingToday.accuracy !== undefined ? existingToday.accuracy : 100,
                        wordsCount: existingToday.wordsCount || 0
                    };

                    await tx.farmSession.update({
                        where: { id: existingToday.id },
                        data: {
                            duration: mergedDuration,
                            expEarned: (existingToday.expEarned || 0) + finalExp,
                            wordsCount: (existingToday.wordsCount || 0) + finalWords,
                            wpm: mergedWpm,
                            accuracy: mergedAcc
                        }
                    });
                    createdFarmSessionId = existingToday.id;
                } else {
                    const newFarmSession = await tx.farmSession.create({
                        data: {
                            userId: user.id,
                            duration: finalDuration,
                            expEarned: finalExp,
                            wpm: numWpm,
                            accuracy: numAccuracy,
                            wordsCount: finalWords
                        }
                    });
                    createdFarmSessionId = newFarmSession.id;
                }
            }

            // ตรวจสอบว่ามีเควสรายวันไหนที่เพิ่งสำเร็จในรอบการซิงค์นี้หรือไม่
            const { newlyCompletedQuests, totalQuestBonusXp } = await evaluateNewlyCompletedQuests({
                tx,
                userId: user.id,
                currentActivity: {
                    type: 'farm',
                    recordId: createdFarmSessionId,
                    prevFarmSession: prevFarmSnapshot
                }
            });

            const totalAddedExp = safeExp + totalQuestBonusXp;

            // บันทึกแบบ Atomic Increment
            const updatedUserRecord = await tx.user.update({
                where: { id: user.id },
                data: {
                    currentExp: { increment: totalAddedExp },
                    farmTimeSeconds: { increment: addedDuration },
                    lastPlayedAt: new Date()
                },
                select: {
                    id: true,
                    rank: true,
                    currentExp: true,
                    stars: true,
                    farmTimeSeconds: true
                }
            });

            const currentExpAfterUpdate = updatedUserRecord.currentExp;
            let isTop10 = false;
            if (currentExpAfterUpdate >= 234000) {
                const higherCount = await tx.user.count({
                    where: {
                        currentExp: { gt: currentExpAfterUpdate }
                    }
                });
                isTop10 = higherCount < 10;
            }

            const rankInfo = calculateRankInfo(currentExpAfterUpdate, isTop10);
            if (rankInfo.rank !== updatedUserRecord.rank) {
                await tx.user.update({
                    where: { id: user.id },
                    data: { rank: rankInfo.rank }
                });
                updatedUserRecord.rank = rankInfo.rank;
            }

            await recordUserActiveDate(tx, user.id);

            const todayFarm = await tx.farmSession.aggregate({
                where: {
                    userId: user.id,
                    createdAt: { gte: startOfToday }
                },
                _sum: {
                    duration: true,
                    expEarned: true
                }
            });

            return {
                updatedUser: {
                    ...updatedUserRecord,
                    todayFarmTimeSeconds: todayFarm._sum.duration || 0,
                    todayFarmExp: todayFarm._sum.expEarned || 0
                },
                completedQuests: newlyCompletedQuests,
                questBonusXp: totalQuestBonusXp
            };
        });

        return NextResponse.json({
            success: true,
            completedQuests: result.completedQuests,
            questBonusXp: result.questBonusXp,
            updatedUser: result.updatedUser
        });

    } catch (error: any) {
        console.error("Error saving farm exp:", error);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}
