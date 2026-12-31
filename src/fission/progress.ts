import { stages, type Progress } from "../atom/progress";

export const fissionId = "splitting-the-atom";
export const fissionHash = "#learn/" + fissionId;
export const visitHash = "#lab/control-rods/from-splitting-the-atom";

export function restoreFission(saved?: Progress): Progress {
  const completed = saved?.completed === true;
  if (!saved?.stage || !stages.includes(saved.stage)) return { completed };
  const { stage, guess, answer } = saved;
  if (stage === "experiment")
    return guess === "neutron" || guess === "heat"
      ? { completed, stage, guess }
      : { completed, stage: "prediction" };
  if (stage === "challenge" && (answer === "decay" || answer === "splits"))
    return { completed, stage, answer };
  return { completed, stage };
}
