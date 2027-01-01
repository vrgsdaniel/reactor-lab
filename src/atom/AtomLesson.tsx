import { Citation } from "../Library";
import { MassExample } from "./MassExample";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { carbon } from "./model";
import lesson from "./en.json";
import "./lesson.css";

import { stages, type Progress } from "./progress";

function Reading({ name }: { name: string }) {
  const { t } = useTranslation("atom");
  const paragraphs = t("reading." + name, { returnObjects: true }) as string[];
  return paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>);
}

function Carbon({ neutrons }: { neutrons: 6 | 7 }) {
  const { t } = useTranslation("atom");
  const { protons, mass } = carbon(neutrons);
  return (
    <figure className="nucleus">
      <h3>{t("carbon", { mass })}</h3>
      <div aria-hidden="true" className="positive">
        {"⊕".repeat(protons)}
      </div>
      {t("protons", { count: protons })}
      <div aria-hidden="true" className="neutral">
        {"●".repeat(neutrons)}
      </div>
      <div>{t("neutrons", { count: neutrons })}</div>
    </figure>
  );
}

export function AtomLesson({
  name,
  progress,
  save,
  onExit,
}: {
  name: string;
  progress: Progress;
  save: (progress: Progress) => Promise<void>;
  onExit: () => void;
}) {
  const { t } = useTranslation("atom");
  const { stage = "discovery", added = null } = progress;
  const guess = lesson.predictions.findIndex((p) => p.id === progress.guess);
  const answer = lesson.answers.findIndex((a) => a.id === progress.answer);
  const passed = lesson.answers[answer]?.correct;
  const [finishing, setFinishing] = useState(false);
  const comparison = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function revealComparison() {
      if (document.activeElement === neutronControl.current)
        comparison.current?.scrollIntoView({ block: "start" });
    }
    window.addEventListener("resize", revealComparison);
    return () => window.removeEventListener("resize", revealComparison);
  }, []);
  const title = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLParagraphElement>(null);
  const neutronControl = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (added !== null) neutronControl.current?.focus({ preventScroll: true });
  }, [added]);
  useEffect(() => {
    if (neutronControl.current && window.innerHeight <= 420)
      comparison.current?.scrollIntoView({ block: "start" });
    else if (feedback.current?.textContent)
      feedback.current.scrollIntoView({ block: "nearest" });
  }, [added, answer]);
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [stage]);

  return (
    <div className="atom">
      <small>
        {name} · {stages.indexOf(stage) + 1} / {stages.length}
      </small>
      <h1 ref={title} tabIndex={-1}>
        {t(stage)}
      </h1>
      <Reading name={stage} />
      {(stage === "discovery" || stage === "experiment") && (
        <>
          <small>{t("diagram")}</small>
          <div
            ref={comparison}
            className={
              stage === "experiment" ? "comparison grid grid-cols-2 gap-2" : ""
            }
          >
            <Carbon neutrons={6} />
            {stage === "experiment" && <Carbon neutrons={added ? 7 : 6} />}
          </div>
        </>
      )}
      {stage === "discovery" && (
        <button
          className="cta"
          onClick={() => save({ ...progress, stage: "prediction" })}
        >
          {t("predict")}
        </button>
      )}
      {stage === "prediction" &&
        lesson.predictions.map(({ id }, index) => (
          <button
            key={id}
            onClick={() => {
              save({ ...progress, stage: "experiment", guess: id });
            }}
          >
            {t("predictions." + index + ".choice")}
          </button>
        ))}
      {stage === "experiment" && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <button
              ref={!added ? neutronControl : null}
              disabled={!!added}
              onClick={() => save({ ...progress, added: true })}
            >
              {t("add")}
            </button>
            <button
              ref={added ? neutronControl : null}
              disabled={!added}
              onClick={() => save({ ...progress, added: false })}
            >
              {t("remove")}
            </button>
          </div>
          <p>{t("guess", { choice: t("predictions." + guess + ".choice") })}</p>
          <p ref={feedback} role="status">
            {added &&
              t(lesson.predictions[guess].correct ? "match" : "mismatch")}{" "}
            {added !== null && t(added ? "result" : "reset")}
          </p>
          <button
            className="cta"
            disabled={added === null}
            onClick={() => save({ ...progress, stage: "explanation" })}
          >
            {t("explain")}
          </button>
        </>
      )}
      {stage === "explanation" && (
        <>
          <MassExample initial={added ? 7 : 6} />
          <details>
            <summary>{t("backwards")}</summary>
            <Reading name="backwards" />
            <details>
              <summary>{t("solution")}</summary>
              <Reading name="solution" />
            </details>
          </details>
          <button
            className="cta"
            onClick={() => save({ ...progress, stage: "challenge" })}
          >
            {t("try")}
          </button>
        </>
      )}
      {stage === "challenge" && (
        <>
          <div className="lesson-choices">
            {lesson.answers.map((option, index) => (
              <button
                key={option.id}
                disabled={finishing}
                aria-pressed={answer === index}
                onClick={() => save({ ...progress, answer: option.id })}
              >
                {t("answers." + index + ".choice")}
              </button>
            ))}
          </div>
          <p ref={feedback} role="status">
            {answer >= 0 && t("answers." + answer + ".feedback")}
          </p>
        </>
      )}
      <Citation topic="mass-number" />
      <button
        className={passed ? "cta" : ""}
        disabled={finishing}
        onClick={() => {
          if (!passed) return onExit();
          setFinishing(true);
          void save({ completed: true });
        }}
      >
        {t(passed ? "finish" : "exit")}
      </button>
      <details>
        <summary>{t("sources")}</summary>
        {lesson.references.map(({ url }, index) => (
          <a key={url} href={url} target="_blank" rel="noreferrer">
            {t("references." + index + ".label")}
          </a>
        ))}
      </details>
    </div>
  );
}
