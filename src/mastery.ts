import type { Progress } from "./atom/progress";
import en from "./en.json";

export const curriculum = en.sections.learn.items.flatMap((item) =>
  item.id ? [item.id] : [],
);

export function mastery(
  lessons: Record<string, Progress | undefined>,
  placed: string[],
) {
  const missing: string[] = [];
  const locks: Record<string, string[]> = {};
  const earned: string[] = [];
  for (const id of curriculum) {
    const lesson = lessons[id];
    if (lesson?.completed) earned.push(id);
    const credited = lesson?.completed || placed.includes(id);
    locks[id] = lesson?.completed || lesson?.stage ? [] : [...missing];
    if (!credited) missing.push(id);
  }
  return { xp: curriculum.length - missing.length, locks, earned, placed };
}
