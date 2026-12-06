/**
 * Deterministic selector: picks 2 non-adjacent sub-lesson indices per lesson to be Boss Game stages.
 * - Never picks index 0 (so new-key intro / first screen stays normal).
 * - Guarantees the 2 Game stages are never adjacent (gap >= 2, or >= 3 when lesson has 6+ screens).
 * - Falls back to 1 Game stage if a lesson has fewer than 4 sub-lessons.
 */
export function getBossStageIndicesForLesson(lessonId: number, totalSubLessons: number): number[] {
  if (totalSubLessons < 2) return [];
  if (totalSubLessons <= 3) return [totalSubLessons - 1];

  const minGap = totalSubLessons >= 6 ? 3 : 2;
  const pairs: [number, number][] = [];

  for (let a = 1; a <= totalSubLessons - 1 - minGap; a++) {
    for (let b = a + minGap; b <= totalSubLessons - 1; b++) {
      pairs.push([a, b]);
    }
  }

  if (pairs.length === 0) return [1];
  const hash = Math.abs((lessonId * 2654435761) >>> 0);
  const [first, second] = pairs[hash % pairs.length];
  return [first, second];
}

export function isBossStageSubLesson(
  lessonId: number,
  subIndex: number,
  totalSubLessons: number
): boolean {
  const indices = getBossStageIndicesForLesson(lessonId, totalSubLessons);
  return indices.includes(subIndex);
}
