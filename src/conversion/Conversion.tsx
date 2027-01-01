import { Citation } from "../Library";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { stages, type Progress as BaseProgress } from "../atom/progress";
import { balance, checkInput } from "./balance";

export const conversionId = "from-heat-to-electricity";
export const conversionHash = "#learn/" + conversionId;
const predictions = ["rise", "fall", "same"];
type Progress = BaseProgress & { percent?: number };
const efficiencies = [20, 30, 40, 50, 60];
const inputs = ["50", "100", "200"];

export function restoreConversion(saved?: Progress): Progress {
  const completed = saved?.completed === true;
  if (!saved?.stage || !stages.includes(saved.stage)) return { completed };
  const { stage, guess, answer, percent } = saved;
  if (stage === "experiment")
    return guess && predictions.includes(guess)
      ? {
          completed,
          stage,
          guess,
          percent: percent && efficiencies.includes(percent) ? percent : 30,
        }
      : { completed, stage: "prediction" };
  if (stage === "challenge" && answer && inputs.includes(answer))
    return { completed, stage, answer };
  return { completed, stage };
}

function Source() {
  const { t } = useTranslation("conversion");
  return (
    <a
      target="_blank"
      rel="noreferrer"
      href="https://openstax.org/books/university-physics-volume-2/pages/4-2-heat-engines"
    >
      {t("source")}
    </a>
  );
}

function Split({
  percent,
  select,
}: {
  percent: number;
  select: (value: number) => void;
}) {
  const { t } = useTranslation("conversion");
  const result = balance(percent);
  return (
    <>
      <p>{t("model")}</p>
      <div className="flex overflow-hidden rounded-full h-4" aria-hidden>
        <div className="bg-teal-300" style={{ width: percent + "%" }} />
        <div className="bg-orange-300 flex-1" />
      </div>
      <p role="status">{t("result", result)}</p>
      <fieldset>
        <legend>{t("efficiency")}</legend>
        <div className="grid grid-cols-3 gap-1">
          {efficiencies.map((value) => (
            <button
              key={value}
              aria-pressed={percent === value}
              onClick={() => select(value)}
            >
              {value}%
            </button>
          ))}
        </div>
      </fieldset>
      <Source />
    </>
  );
}

type Lesson = { progress: Progress; save: (next: Progress) => void };

function Guided({ progress, save, lab = false }: Lesson & { lab?: boolean }) {
  const { t } = useTranslation("conversion");
  const {
    stage = "discovery",
    completed,
    guess,
    percent = 30,
    answer,
  } = progress;

  const title = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLParagraphElement>(null);
  const Heading = lab ? "h4" : "h1";
  const result = answer ? checkInput(Number(answer)) : undefined;
  useEffect(() => {
    if (lab && !title.current?.closest("details")?.open) return;
    title.current?.focus({ preventScroll: true });
    title.current?.scrollIntoView({ block: "center" });
  }, [stage, lab]);
  useEffect(() => {
    if (answer) feedback.current?.scrollIntoView({ block: "center" });
  }, [answer]);
  return (
    <>
      {!lab && (
        <small>
          {t("atom:step", {
            step: stages.indexOf(stage) + 1,
            total: stages.length,
            name: t("title"),
          })}
        </small>
      )}
      <Heading ref={title} tabIndex={-1}>
        {t(stage)}
      </Heading>
      {stage === "discovery" && (
        <>
          <p>{t("intro")}</p>
          <Source />
          <button onClick={() => save({ completed, stage: "prediction" })}>
            {t("atom:predict")}
          </button>
        </>
      )}
      {stage === "prediction" &&
        predictions.map((choice) => (
          <button
            key={choice}
            onClick={() =>
              save({ completed, stage: "experiment", guess: choice })
            }
          >
            {t(choice)}
          </button>
        ))}
      {stage === "experiment" && guess && (
        <>
          <p>
            {percent === 40
              ? t(guess === "fall" ? "confirmed" : "correction")
              : t("guess", { choice: t(guess) })}
          </p>
          <Split
            percent={percent}
            select={(percent) => save({ ...progress, percent })}
          />
          <button
            disabled={percent !== 40}
            onClick={() => save({ completed, stage: "explanation" })}
          >
            {t("explain")}
          </button>
        </>
      )}
      {stage === "explanation" && (
        <>
          <p>{t("why")}</p>
          <Source />
          <button onClick={() => save({ completed, stage: "challenge" })}>
            {t("try")}
          </button>
        </>
      )}
      {stage === "challenge" && (
        <>
          {inputs.map((input) => (
            <button
              key={input}
              aria-pressed={answer === input}
              onClick={() => save({ completed, stage, answer: input })}
            >
              {input} J
            </button>
          ))}
          <p ref={feedback} role="status">
            {result &&
              (result.correct
                ? t("right")
                : t("wrong", { input: answer, output: result.output }))}
          </p>
          {!lab && (
            <button
              className="cta"
              disabled={!result?.correct}
              onClick={() => save({ completed: true })}
            >
              {t("atom:finish")}
            </button>
          )}
        </>
      )}
    </>
  );
}

export function ConversionLesson(props: Lesson) {
  const { t } = useTranslation();
  return (
    <section className="atom">
      <Guided {...props} />
      <Citation topic="percent" />
      <a href="#learn">{t("atom:exit")}</a>
    </section>
  );
}

const initial: Progress = { completed: false, stage: "prediction" };

export function ConversionLab() {
  const { t } = useTranslation("conversion");
  const [progress, save] = useState(initial);
  const freeTitle = useRef<HTMLHeadingElement>(null);
  const [free, setFree] = useState(false);
  useEffect(() => {
    if (free) freeTitle.current?.focus();
  }, [free]);
  const [percent, select] = useState(30);
  return (
    <details className="atom">
      <summary>{t("open")}</summary>
      {free ? (
        <>
          <h4 tabIndex={-1} ref={freeTitle}>
            {t("free")}
          </h4>
          <Split percent={percent} select={select} />
        </>
      ) : (
        <Guided lab progress={progress} save={save} />
      )}
      {!free && <button onClick={() => setFree(true)}>{t("free")}</button>}
      <button
        onClick={() => {
          save(initial);
          select(30);
          setFree(false);
        }}
      >
        {t("reset")}
      </button>
    </details>
  );
}
