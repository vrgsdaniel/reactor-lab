import Dexie, { liveQuery, type Table } from "dexie";
import { useEffect, useState } from "react";
import { type Progress } from "../atom/progress";

export function useLessonProgress<T extends Progress>(
  lessonId: string,
  restore: (saved?: T) => T,
) {
  const [progress, setProgress] = useState<T>();
  const [table, setTable] = useState<Table<T, string>>();
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    if (unavailable) return;
    function fallback() {
      setUnavailable(true);
      setProgress((current) => current ?? restore());
    }
    try {
      if (!window.indexedDB) return fallback();
      const db = new Dexie("reactor-lab");
      db.version(1).stores({ lessons: "" });
      const lessons = db.table<T, string>("lessons");
      setTable(lessons);
      // A blocked database open must not leave the app waiting indefinitely.
      const timeout = window.setTimeout(fallback, 5000);
      // Show committed checkpoints, including changes made in other tabs.
      const subscription = liveQuery(() => lessons.get(lessonId)).subscribe({
        next: (saved) => {
          clearTimeout(timeout);
          setProgress(restore(saved));
        },
        error: fallback,
      });
      return () => {
        clearTimeout(timeout);
        subscription.unsubscribe();
        db.close();
      };
    } catch {
      fallback();
    }
  }, [unavailable, lessonId, restore]);

  async function save(next: T) {
    if (table && !unavailable) {
      try {
        await table.db.transaction("rw", table, async () => {
          const saved = await table.get(lessonId);
          // Once finished, only an explicit review may open a new checkpoint.
          // Ignore actions queued by the previous attempt or a stale tab.
          if (saved?.completed && !next.completed) return;
          if (
            saved?.completed &&
            !saved.stage &&
            next.stage &&
            next.stage !== "discovery"
          )
            return;
          await table.put(next, lessonId);
        });
        return;
      } catch {
        setUnavailable(true);
      }
    }
    setProgress(next);
  }
  return { progress, save, unavailable };
}
