import { scaleLinear } from "d3-scale";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { compareWater, pressures, type PressureKPa } from "./boiling";
import "./boiling.css";

const percent = scaleLinear([0, 130], [0, 100]);

export function BoilingPoint() {
  const { t } = useTranslation("water");
  return (
    <details className="water">
      <summary>{t("open")}</summary>
      <Experiment />
    </details>
  );
}

function Experiment() {
  const { t } = useTranslation("water");
  const [prediction, predict] = useState<boolean>();
  const [exploring, explore] = useState(false);
  const [pressure, setPressure] = useState<PressureKPa>(101.325);
  const [initial, setInitial] = useState(90);
  const [answer, answerCheck] = useState<boolean>();
  const { boilingC, relation } = compareWater(initial, pressure);

  function reset() {
    predict(undefined);
    explore(false);
    setPressure(101.325);
    setInitial(90);
    answerCheck(undefined);
  }

  function tryDrop(choice: boolean) {
    predict(choice);
    setPressure(50);
  }

  return (
    <section aria-label={t("name")}>
      <div className="flex items-center justify-between gap-2">
        <small>
          {exploring
            ? t("free")
            : prediction === undefined
              ? t("predict")
              : t("observe")}
        </small>
        <button onClick={reset}>{t("reset")}</button>
      </div>
      {exploring ? (
        <div className="grid gap-2">
          <label>
            {t("pressure")}
            <select
              value={pressure}
              onChange={(event) =>
                setPressure(pressures[event.target.selectedIndex])
              }
            >
              {pressures.map((value) => (
                <option key={value} value={value}>
                  {value} kPa
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("temperature")} · {initial} °C
            <input
              type="range"
              min="70"
              max="130"
              value={initial}
              aria-valuetext={initial + " °C"}
              onChange={(event) => setInitial(event.target.valueAsNumber)}
            />
          </label>
        </div>
      ) : (
        <strong>
          {t("pressure")} · {pressure} kPa{pressure === 101.325 && " (1 atm)"}
        </strong>
      )}
      <figure aria-label={t("plot")}>
        <div>
          {t("initial")} · {initial} °C
        </div>
        <div className="track">
          <div
            style={{ width: percent(initial) + "%", background: "#ff977e" }}
          />
        </div>
        <div>
          {t("boiling")} · {boilingC.toFixed(1)} °C
        </div>
        <div className="track">
          <div
            style={{
              width: percent(boilingC) + "%",
              background: "var(--mint)",
            }}
          />
        </div>
        <figcaption className="flex justify-between text-sm">
          {[0, 50, 100].map((position) => (
            <b key={position}>{percent.invert(position)} °C</b>
          ))}
        </figcaption>
      </figure>
      <strong aria-live="polite">{t(relation, { initial, pressure })}</strong>
      {prediction === undefined ? (
        <>
          <p>{t("question")}</p>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => tryDrop(true)}>{t("boil")}</button>
            <button onClick={() => tryDrop(false)}>{t("liquid")}</button>
          </div>
        </>
      ) : (
        <>
          {!exploring && (
            <p>
              {prediction ? t("predictedBoil") : t("predictedLiquid")}{" "}
              {t("result")}
            </p>
          )}
          <p>{t("explanation")}</p>
          {!exploring ? (
            <button onClick={() => explore(true)}>{t("explore")}</button>
          ) : (
            <>
              <small>{t("check")}</small>
              <p>{t("transfer")}</p>
              <div className="flex gap-2">
                <button onClick={() => answerCheck(true)}>{t("yes")}</button>
                <button onClick={() => answerCheck(false)}>{t("no")}</button>
              </div>
              <p aria-live="polite">
                {answer !== undefined && t(answer ? "correct" : "retry")}
              </p>
            </>
          )}
        </>
      )}
      <p className="text-sm">
        {t("source")}{" "}
        <a
          className="underline"
          href="https://iapws.org/public/documents/UWTF-/IF97-Rev.pdf#page=33"
          target="_blank"
          rel="noreferrer"
        >
          IAPWS-IF97, region 4
        </a>
        .
      </p>
    </section>
  );
}
