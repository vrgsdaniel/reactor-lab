import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import { observe, type Position } from "./rods";
import "./rods.css";

const positions: Position[] = ["raised", "partway", "deep"];
const predictions = ["rise", "fall", "steady"] as const;
const glossary = "https://www.nrc.gov/education-regulatory-research/glossary/";
function useRodText() {
  return useTranslation(undefined, { keyPrefix: "controlRods" }).t;
}

function Illustration({ position }: { position: Position }) {
  const t = useRodText();
  const depth = { raised: 22, partway: 74, deep: 105 }[position];
  return (
    <svg
      viewBox="0 0 260 128"
      role="img"
      aria-label={t("diagram", { position: t("position." + position) })}
    >
      <rect x="116" y="0" width="28" height={depth} rx="7" fill="#53e2cb" />
      {[38, 64, 90, 111].map((y, i) => {
        const caught = y < depth;
        const end = caught ? 116 : 210;
        return (
          <g key={y} transform={`translate(0 ${y})`}>
            <path d={`M30 0 H${end}`} stroke="#92b6d4" strokeDasharray="4 4" />
            <circle cx={45 + i * 14} r="4" fill="white" />
            {caught ? (
              <circle
                cx={end}
                r="6"
                stroke="white"
                strokeWidth="2"
                fill="#10263b"
              />
            ) : (
              <path
                transform="translate(210)"
                d="M0 -11 3 -3 11 0 3 3 0 11 -3 3 -11 0 -3 -3Z"
                fill="#ff977e"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function ControlRods({ startOpen }: { startOpen: boolean }) {
  const t = useRodText();
  const [open, setOpen] = useState(startOpen);
  const question = useRef<HTMLElement>(null);
  useEffect(() => {
    if (startOpen) {
      question.current?.focus();
      question.current?.scrollIntoView({ block: "center" });
    }
  }, [startOpen]);
  const [prediction, setPrediction] = useState<(typeof predictions)[number]>();
  const [position, setPosition] = useState<Position>("raised");
  const [free, setFree] = useState(false);
  const [answer, setAnswer] = useState<"yes" | "no">();
  function reset() {
    setPrediction(undefined);
    setPosition("raised");
    setFree(false);
    setAnswer(undefined);
  }
  const result = observe(position);
  return (
    <div className="rods">
      {!open ? (
        <button onClick={() => setOpen(true)}>{t("start")}</button>
      ) : !prediction ? (
        <>
          <small>{t("predict")}</small>
          <strong tabIndex={-1} ref={question}>{t("question")}</strong>
          <div className="choices">
            {predictions.map((choice) => (
              <button key={choice} onClick={() => setPrediction(choice)}>
                {t("choices." + choice)}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <button onClick={reset}>{t("reset")}</button>
          <small>{t("comparison")}</small>
          <figure>
            <Illustration position={position} />
            <figcaption>{t("legend")}</figcaption>
          </figure>
          <strong>{t("absorption." + result.absorption)}</strong>
          <strong style={{ color: "#ff977e" }}>
            {t("heating." + result.heating)}
          </strong>
          <p>{t(free ? "free" : position === "raised" ? "first" : "next")}</p>
          <div className="choices">
            {positions.map((key) => (
              <button
                key={key}
                aria-pressed={position === key}
                disabled={!free && key === "deep" && position === "raised"}
                onClick={() => {
                  setPosition(key);
                  if (key === "deep") setFree(true);
                }}
              >
                {t("position." + key)}
              </button>
            ))}
          </div>
          {(free || position !== "raised") && (
            <p>
              {prediction === "fall"
                ? t("correctPrediction")
                : t("revisit", { prediction: t("choices." + prediction) })}{" "}
              {t("explain")}
            </p>
          )}
          <p>
            {t("limits")}{" "}
            <a
              className="underline"
              href={glossary + "control-rod"}
              target="_blank"
              rel="noreferrer"
            >
              {t("rodSource")}
            </a>
          </p>
          {free && (
            <>
              <small>{t("challenge")}</small>
              <strong>{t("prompt")}</strong>
              <div className="choices">
                {(["yes", "no"] as const).map((id) => (
                  <button
                    key={id}
                    aria-pressed={answer === id}
                    onClick={() => setAnswer(id)}
                  >
                    {t(id)}
                  </button>
                ))}
              </div>
              {answer && (
                <p>
                  {t(answer === "no" ? "correct" : "retry")} {t("decay")}{" "}
                  <a
                    className="underline"
                    href={glossary + "decay-heat"}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t("decaySource")}
                  </a>
                </p>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
