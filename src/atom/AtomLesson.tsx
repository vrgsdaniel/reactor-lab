import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import content from "./en.md?raw";
import lesson from "./en.json";
import "./lesson.css";

const stages = [
  "discovery",
  "prediction",
  "experiment",
  "explanation",
  "challenge",
] as const;
const sections = Object.fromEntries(
  content
    .trim()
    .split(/^## /m)
    .filter(Boolean)
    .map((block) => {
      const [key, ...lines] = block.trim().split("\n");
      return [
        key,
        lines
          .join("\n")
          .trim()
          .split(/\n\s*\n/),
      ];
    }),
);

function Reading({ name }: { name: string }) {
  return sections[name].map((paragraph: string) => (
    <p key={paragraph}>{paragraph}</p>
  ));
}

function Carbon({ neutrons }: { neutrons: number }) {
  const { t } = useTranslation("atom");
  return (
    <div className="nucleus">
      <h3>{t("carbon", { mass: 6 + neutrons })}</h3>
      <div aria-hidden="true" className="positive">
        {"⊕".repeat(6)}
      </div>
      {t("protons", { count: 6 })}
      <div aria-hidden="true" className="neutral">
        {"●".repeat(neutrons)}
      </div>
      {t("neutrons", { count: neutrons })}
    </div>
  );
}

export function AtomLesson({ onExit }: { onExit: () => void }) {
  const { t } = useTranslation("atom");
  const [stage, setStage] = useState<(typeof stages)[number]>("discovery");
  const [guess, setGuess] = useState("");
  const [added, setAdded] = useState<boolean | null>(null);
  const [answer, setAnswer] = useState<(typeof lesson.answers)[number]>();
  const title = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLParagraphElement>(null);
  const neutronControl = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (added !== null) neutronControl.current?.focus({ preventScroll: true });
  }, [added]);
  useEffect(() => {
    if (feedback.current?.textContent)
      feedback.current.scrollIntoView({ block: "nearest" });
  }, [added, answer]);
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [stage]);

  return (
    <div className="atom">
      <small>
        {t("translation:sections.learn.items.0.name")} ·{" "}
        {stages.indexOf(stage) + 1} / {stages.length}
      </small>
      <h1 ref={title} tabIndex={-1}>
        {t(stage)}
      </h1>
      <Reading name={stage} />
      {(stage === "discovery" || stage === "experiment") && (
        <div className="grid grid-cols-2 gap-2">
          <Carbon neutrons={6} />
          <Carbon neutrons={stage === "discovery" || added ? 7 : 6} />
        </div>
      )}
      {stage === "discovery" && (
        <button className="cta" onClick={() => setStage("prediction")}>
          {t("predict")}
        </button>
      )}
      {stage === "prediction" &&
        lesson.predictions.map((choice) => (
          <button
            key={choice}
            onClick={() => {
              setGuess(choice);
              setStage("experiment");
            }}
          >
            {choice}
          </button>
        ))}
      {stage === "experiment" && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <button
              ref={!added ? neutronControl : null}
              disabled={!!added}
              onClick={() => setAdded(true)}
            >
              {t("add")}
            </button>
            <button
              ref={added ? neutronControl : null}
              disabled={!added}
              onClick={() => setAdded(false)}
            >
              {t("remove")}
            </button>
          </div>
          <p>{t("guess", { choice: guess })}</p>
          <p ref={feedback} role="status">
            {added !== null && t(added ? "result" : "reset")}
          </p>
          <button
            className="cta"
            disabled={added === null}
            onClick={() => setStage("explanation")}
          >
            {t("explain")}
          </button>
        </>
      )}
      {stage === "explanation" && (
        <>
          <details>
            <summary>{t("backwards")}</summary>
            <Reading name="backwards" />
            <details>
              <summary>{t("solution")}</summary>
              <Reading name="solution" />
            </details>
          </details>
          <button className="cta" onClick={() => setStage("challenge")}>
            {t("try")}
          </button>
        </>
      )}
      {stage === "challenge" && (
        <>
          {lesson.answers.map((option) => (
            <button
              key={option.choice}
              aria-pressed={answer === option}
              onClick={() => setAnswer(option)}
            >
              {option.choice}
            </button>
          ))}
          <p ref={feedback} role="status">
            {answer?.feedback}
          </p>
        </>
      )}
      <button className={answer?.correct ? "cta" : ""} onClick={onExit}>
        {t(answer?.correct ? "finish" : "exit")}
      </button>
      <details>
        <summary>{t("sources")}</summary>
        {lesson.references.map(({ url, label }) => (
          <a key={url} href={url} target="_blank" rel="noreferrer">
            {label}
          </a>
        ))}
      </details>
    </div>
  );
}
