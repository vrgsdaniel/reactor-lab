import Dexie, { type Table } from "dexie";
import { useEffect, useState } from "react";
import { lessonId, restore, type Progress } from "../atom/progress";

function openProgress(): Table<Progress, string> {
  const db = new Dexie("reactor-lab");
  db.version(1).stores({ lessons: "" });
  return db.table("lessons");
}

export function useLessonProgress() {
  const [progress, setProgress] = useState<Progress>();
  const [table, setTable] = useState<Table<Progress, string>>();
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const lessons = openProgress();
        const saved = await lessons.get(lessonId);
        setTable(lessons);
        setProgress(restore(saved));
      } catch {
        setUnavailable(true);
        setProgress({ completed: false });
      }
    }
    void load();
  }, []);

  function save(next: Progress) {
    setProgress(next);
    table?.put(next, lessonId).catch(() => setUnavailable(true));
  }
  return { progress, save, unavailable };
}
