import lesson from "./en.json";

export const lessonId = "inside-the-atom";
export const lessonHash = "#learn/" + lessonId;
export const stages = [
  "discovery",
  "prediction",
  "experiment",
  "explanation",
  "challenge",
] as const;

export type Progress = {
  completed: boolean;
  stage?: (typeof stages)[number];
  guess?: string;
  added?: boolean;
  answer?: string;
};

export function restore(saved?: Progress): Progress {
  const completed = saved?.completed === true;
  if (!saved?.stage || !stages.includes(saved.stage)) return { completed };
  if (
    saved.stage === "experiment" &&
    !lesson.predictions.some((p) => p.id === saved.guess)
  )
    return { completed, stage: "prediction" };
  return {
    completed,
    stage: saved.stage,
    guess: saved.guess,
    added: typeof saved.added === "boolean" ? saved.added : undefined,
    answer: saved.stage === "challenge" ? saved.answer : undefined,
  };
}
