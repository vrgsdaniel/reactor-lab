import { Citation } from "../Library";
import { scaleLinear } from "d3-scale";
import { comparison, separateMass } from "./model";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Equation } from "../Equation";
import { stages } from "../atom/progress";
import { answers, predictions, type EnergyProgress } from "./progress";

const massWidth = scaleLinear([0, separateMass], [0, 100]);

function MassChart({ boundMass }: { boundMass: number }) {
  const { t } = useTranslation("energy");
  return (
    <figure className="nucleus px-4">
      <figcaption>{t("scale")}</figcaption>
      <div className="mt-3">{t("free", { mass: separateMass })}</div>
      <div className="h-3 rounded bg-[var(--mint)]" />
      <div className="mt-3">{t("bound", { mass: boundMass })}</div>
      <div className="rounded border border-dashed border-current">
        <div
          className="h-3 rounded bg-[#ff977e]"
          style={{ width: massWidth(boundMass) + "%" }}
        />
      </div>
    </figure>
  );
}

function WorkedExample() {
  const { t } = useTranslation("energy");
  const [open, setOpen] = useState(false);
  return (
    <details onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>{t("derive")}</summary>
      {open && (
        <>
          <p>{t("limits")}</p>
          <MassChart boundMass={8} />
          <div className="derivation mt-4">
            <span>{t("subtract")}</span>
            <span>{t("gap")}</span>
            <span>{t("calculate")}</span>
          </div>
        </>
      )}
    </details>
  );
}

export function EnergyLesson({
  progress,
  save,
}: {
  progress: EnergyProgress;
  save: (next: EnergyProgress) => Promise<void>;
}) {
  const { t } = useTranslation("energy");
  const { stage = "discovery", completed, guess, doubled, answer } = progress;
  const boundMass = doubled ? 8 : 9;
  const [finishing, setFinishing] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [stage]);
  useEffect(() => {
    if (answer || doubled)
      feedback.current?.scrollIntoView({ block: "nearest" });
  }, [answer, doubled]);
  return (
    <section className="atom">
      <small>
        {t("atom:step", {
          step: stages.indexOf(stage) + 1,
          total: stages.length,
          name: t("translation:sections.learn.items.2.name"),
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
          {predictions.map((choice) => (
            <button
              key={choice}
              onClick={() =>
                save({ completed, stage: "experiment", guess: choice })
              }
            >
              {t(choice)}
            </button>
          ))}
        </>
      )}
      {stage === "experiment" && (
        <>
          <p>{t("limits")}</p>
          <MassChart boundMass={boundMass} />
          <button onClick={() => save({ ...progress, doubled: !doubled })}>
            {t(doubled ? "reset" : "double")}
          </button>
          <p role="status" ref={feedback}>
            {t("result", comparison(boundMass))}{" "}
            {doubled && (
              <>
                {t(guess === "larger" ? "match" : "miss")} {t("pattern")}
              </>
            )}
          </p>
          <button
            className="cta"
            disabled={!doubled}
            onClick={() => save({ completed, stage: "explanation" })}
          >
            {t("atom:explain")}
          </button>
        </>
      )}
      {stage === "explanation" && (
        <>
          <p>{t("idea")}</p>
          <Equation expression="B = \Delta m\, c^2" />
          <p>{t("symbols")}</p>
          {["B", "Δm", "c"].map((symbol) => (
            <details key={symbol}>
              <summary>{symbol}</summary>
              <p>{t(symbol)}</p>
            </details>
          ))}
          <WorkedExample />
          <button
            className="cta"
            onClick={() => save({ completed, stage: "challenge" })}
          >
            {t("radioactivity:try")}
          </button>
        </>
      )}
      {stage === "challenge" && (
        <>
          <p>{t("question")}</p>
          <div className="lesson-choices">
            {answers.map((choice) => (
              <button
                key={choice}
                disabled={finishing}
                aria-pressed={answer === choice}
                onClick={() => save({ ...progress, answer: choice })}
              >
                {t(choice)}
              </button>
            ))}
          </div>
          <p role="status" ref={feedback}>
            {answer && t(answer + "Hint")}
          </p>
          <button
            className="cta"
            disabled={finishing || answer !== "triple"}
            onClick={() => {
              setFinishing(true);
              save({ completed: true });
            }}
          >
            {t("atom:finish")}
          </button>
        </>
      )}
      <Citation topic="scientific-notation" />
      <a href="#learn">{t("atom:exit")}</a>
      {stage !== "discovery" && stage !== "prediction" && (
        <>
          <a
            href="https://openstax.org/books/university-physics-volume-3/pages/10-2-nuclear-binding-energy"
            target="_blank"
            rel="noreferrer"
          >
            {t("source")}
          </a>
          <a
            href="https://physics.nist.gov/cuu/Constants/Value/c.html"
            target="_blank"
            rel="noreferrer"
          >
            {t("constant")}
          </a>
        </>
      )}
    </section>
  );
}
