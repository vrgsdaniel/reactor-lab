import { Citation } from "../Library";
import { scaleLinear } from "d3-scale";
import { Equation } from "../Equation";
import "./experiment.css";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { stages } from "../atom/progress";
import { decay } from "./model";
import type { RadioProgress } from "./progress";

const x = scaleLinear([0, 2], [166, 286]);
const y = scaleLinear([0, 100], [111, 11]);

type Save = (next: RadioProgress) => Promise<void>;
const trial = () => ({
  time: 0,
  draws: Array.from({ length: 64 }, () => Math.random()),
});

function Experiment({
  progress,
  save,
}: {
  progress: RadioProgress;
  save: Save;
}) {
  const { t } = useTranslation("radioactivity");
  const { time = 0, draws = [] } = progress;
  const [playing, setPlaying] = useState(false);
  const { expected, remaining } = decay(time, draws);
  const count = remaining.filter(Boolean).length;
  const display = useRef<HTMLDivElement>(null);
  function reveal() {
    display.current?.scrollIntoView({ block: "start" });
  }
  const done = time === 2;
  useEffect(() => {
    if (!playing || done) return;
    const pause = () => setPlaying(false);
    window.addEventListener("hashchange", pause);
    const timer = setTimeout(() => save({ ...progress, time: time + 1 }), 1200);
    return () => {
      window.removeEventListener("hashchange", pause);
      clearTimeout(timer);
    };
  }, [playing, done, progress, save, time]);

  return (
    <>
      <div className="decay" ref={display}>
        <figure className="nucleus">
          <svg
            className="mx-auto w-full max-w-[28rem]"
            viewBox="0 0 300 135"
            role="img"
            aria-label={t("summary", { count, time, percent: expected * 100 })}
          >
            {remaining.map((alive, i) => (
              <circle
                key={i}
                cx={10 + (i % 8) * 14}
                cy={13 + Math.floor(i / 8) * 14}
                r="5"
                stroke="var(--mint)"
                fill={alive ? "var(--mint)" : "none"}
              />
            ))}
            <g fill="currentColor" fontSize="13">
              {[0, 25, 50, 100].map((percent) => (
                <g key={percent}>
                  <text x="155" y={y(percent) + 5} textAnchor="end">
                    {percent}
                  </text>
                  <path d={`M160 ${y(percent)}h132`} stroke="#506379" />
                </g>
              ))}
              <path d={`M${x(time)} 5V111`} stroke="#ff977e" strokeWidth="3" />
              {[0, 1, 2].map((step) => (
                <g key={step} transform={`translate(${x(step)} 0)`}>
                  <text y="129" textAnchor="middle">
                    {step}
                  </text>
                  {step <= time && (
                    <path
                      transform={`translate(0 ${y(decay(step, draws).expected * 100)})`}
                      d="M0 -6L6 0L0 6L-6 0Z"
                    />
                  )}
                </g>
              ))}
            </g>
          </svg>
          <figcaption>{t("axes")}</figcaption>
          <div>{t("trial", { count })}</div>
          <strong>{t("expected", { percent: expected * 100 })}</strong>
        </figure>
        <div className="grid grid-cols-2 gap-x-2">
          <button
            disabled={done}
            onClick={() => {
              reveal();
              setPlaying(!playing);
            }}
          >
            {t(playing && !done ? "pause" : "play")}
          </button>
          <button
            disabled={done}
            onClick={() => {
              reveal();
              setPlaying(false);
              save({ ...progress, time: time + 1 });
            }}
          >
            {t("advance")}
          </button>
          <button
            onClick={() => {
              setPlaying(false);
              save({ ...progress, time: 0 });
            }}
          >
            {t("reset")}
          </button>
          <button
            onClick={() => {
              setPlaying(false);
              save({ ...progress, ...trial() });
            }}
          >
            {t("rerun")}
          </button>
        </div>
      </div>
      <p>{t("caption")}</p>
      <p>
        {t("predictionLabel", {
          choice: t(progress.guess === "half" ? "half" : "same"),
        })}
      </p>
      <p role="status">
        {done && (
          <>
            {t(progress.guess === "half" ? "match" : "miss")} {t("result")}
          </>
        )}
      </p>
      <p>{t("limits")}</p>
      <button
        className="cta"
        disabled={!done}
        onClick={() =>
          save({ completed: progress.completed, stage: "explanation" })
        }
      >
        {t("atom:explain")}
      </button>
    </>
  );
}

export function RadioLesson({
  progress,
  save,
}: {
  progress: RadioProgress;
  save: Save;
}) {
  const { t } = useTranslation("radioactivity");
  const { stage = "discovery", completed, answer } = progress;
  const [finishing, setFinishing] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [stage]);
  useEffect(() => {
    if (answer) feedback.current?.scrollIntoView({ block: "nearest" });
  }, [answer]);

  return (
    <section className="atom">
      <small>
        {t("atom:step", {
          step: stages.indexOf(stage) + 1,
          total: stages.length,
          name: t("translation:sections.learn.items.1.name"),
        })}
      </small>
      <h1 ref={title} tabIndex={-1}>
        {t(stage)}
      </h1>
      {stage === "discovery" && (
        <>
          <p>{t("intro")}</p>
          <button
            className="cta"
            onClick={() => save({ completed, stage: "prediction" })}
          >
            {t("atom:predict")}
          </button>
        </>
      )}
      {stage === "prediction" && (
        <>
          <p>{t("prompt")}</p>
          {["same", "half"].map((guess) => (
            <button
              key={guess}
              onClick={() =>
                save({ completed, stage: "experiment", guess, ...trial() })
              }
            >
              {t(guess)}
            </button>
          ))}
        </>
      )}
      {stage === "experiment" && <Experiment progress={progress} save={save} />}
      {stage === "explanation" && (
        <>
          <p>{t("intuition")}</p>
          <strong>
            {t("equation")} · <Equation expression="F = (\frac{1}{2})^n" />
          </strong>
          <details>
            <summary>{t("symbols")}</summary>
            <p>{t("derive")}</p>
          </details>
          <button
            className="cta"
            onClick={() => save({ completed, stage: "challenge" })}
          >
            {t("try")}
          </button>
        </>
      )}
      {stage === "challenge" && (
        <>
          <p>{t("question")}</p>
          {["quarter", "none", "eighth"].map((choice) => (
            <button
              key={choice}
              disabled={finishing}
              aria-pressed={answer === choice}
              onClick={() => save({ ...progress, answer: choice })}
            >
              {t(choice)}
            </button>
          ))}
          <p role="status" ref={feedback}>
            {answer &&
              t(
                answer === "eighth"
                  ? "right"
                  : answer === "quarter"
                    ? "quarterHint"
                    : "noneHint",
              )}
          </p>
          <button
            className="cta"
            disabled={finishing || answer !== "eighth"}
            onClick={() => {
              setFinishing(true);
              save({ completed: true });
            }}
          >
            {t("atom:finish")}
          </button>
        </>
      )}
      <Citation topic="exponents" />
      <a href="#learn">{t("atom:exit")}</a>
      <a
        href="https://openstax.org/books/college-physics/pages/31-5-half-life-and-activity"
        target="_blank"
        rel="noreferrer"
      >
        {t("source")}
      </a>
    </section>
  );
}
