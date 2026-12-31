import { stages, type Progress } from "../atom/progress";

export const radioId = "radioactivity";
export const radioHash = "#learn/" + radioId;
export type RadioProgress = Progress & { time?: number; draws?: number[] };

export function restoreRadio(saved?: RadioProgress): RadioProgress {
  const completed = saved?.completed === true;
  if (!saved?.stage || !stages.includes(saved.stage)) return { completed };
  if (
    saved.stage === "experiment" &&
    (!Array.isArray(saved.draws) ||
      saved.draws.length !== 64 ||
      !saved.draws.every((x) => Number.isFinite(x) && x >= 0 && x < 1) ||
      !Number.isInteger(saved.time) ||
      saved.time! < 0 ||
      saved.time! > 2)
  )
    return { completed, stage: "prediction" };
  return { ...saved, completed };
}
