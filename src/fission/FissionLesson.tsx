import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { stages, type Progress } from "../atom/progress";
import en from "../en.json";
import { fissionId, visitHash } from "./progress";

const index = en.sections.learn.items.findIndex((item) => item.id === fissionId);
const glossary = "https://www.nrc.gov/education-regulatory-research/glossary/";

export function FissionLesson({
  progress,
  save,
}: {
  progress: Progress;
  save: (next: Progress) => Promise<void>;
}) {
  const { t } = useTranslation("fission");
  const { completed, stage = "discovery", guess, answer } = progress;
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

  const fissionSource = (
    <a href={glossary + "fission-fissioning"} target="_blank" rel="noreferrer">
      {t("source")}
    </a>
  );
  const decaySource = (
    <a href={glossary + "decay-heat"} target="_blank" rel="noreferrer">
      {t("translation:controlRods.decaySource")}
    </a>
  );
  return (
    <section className="atom">
      <small>
        {t("atom:step", {
          step: stages.indexOf(stage) + 1,
          total: stages.length,
          name: t("translation:sections.learn.items." + index + ".name"),
        })}
      </small>
      <h1 ref={title} tabIndex={-1}>
        {t(stage)}
      </h1>
      {stage === "discovery" && (
        <>
          <p>{t("intro")}</p>
          {fissionSource}
          <button
            className="cta"
            onClick={() => save({ completed, stage: "prediction" })}
          >
            {t("atom:predict")}
          </button>
        </>
      )}
      {stage === "prediction" &&
        ["heat", "neutron"].map((choice) => (
          <button
            key={choice}
            onClick={() =>
              save({ completed, stage: "experiment", guess: choice })
            }
          >
            {t(choice)}
          </button>
        ))}
      {stage === "experiment" && (
        <>
          <p role="status">
            {t(guess === "heat" ? "correction" : "confirmed")}
          </p>
          <p className="nucleus">{t("chain")}</p>
          <a
            href={glossary + "chain-reaction"}
            target="_blank"
            rel="noreferrer"
          >
            {t("translation:onboarding.source")}
          </a>
          <p>{t("observe")}</p>
          <button className="cta" onClick={() => (location.hash = visitHash)}>
            {t("open")}
          </button>
          <button onClick={() => save({ completed, stage: "explanation" })}>
            {t("compare")}
          </button>
        </>
      )}
      {stage === "explanation" && (
        <>
          <p>{t("now")}</p>
          {fissionSource}
          <p>{t("later")}</p>
          {decaySource}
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
          <div className="lesson-choices">
            {["splits", "decay"].map((choice) => (
              <button
                key={choice}
                disabled={finishing}
                aria-pressed={answer === choice}
                onClick={() => save({ completed, stage, answer: choice })}
              >
                {t(choice)}
              </button>
            ))}
          </div>
          <p role="status" ref={feedback}>
            {answer && t(answer === "decay" ? "right" : "wrong")}
          </p>
          {answer && decaySource}
          <button
            className="cta"
            disabled={finishing || answer !== "decay"}
            onClick={() => {
              setFinishing(true);
              save({ completed: true });
            }}
          >
            {t("atom:finish")}
          </button>
        </>
      )}
      <a href="#learn">{t("atom:exit")}</a>
    </section>
  );
}
