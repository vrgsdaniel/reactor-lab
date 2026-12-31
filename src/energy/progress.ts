import { stages, type Progress } from "../atom/progress";

export const energyId = "binding-energy";
export const energyHash = "#learn/" + energyId;
export const predictions = ["smaller", "larger"] as const;
export const answers = ["twice", "triple", "once"] as const;

export type EnergyProgress = Progress & { doubled?: boolean };

export function restoreEnergy(saved?: EnergyProgress): EnergyProgress {
  const completed = saved?.completed === true;
  if (!saved?.stage || !stages.includes(saved.stage)) return { completed };
  const { stage, guess, answer } = saved;
  if (stage === "experiment") {
    if (!predictions.some((choice) => choice === guess))
      return { completed, stage: "prediction" };
    return { completed, stage, guess, doubled: saved.doubled === true };
  }
  if (stage === "challenge" && answers.some((choice) => choice === answer))
    return { completed, stage, answer };
  return { completed, stage };
}
