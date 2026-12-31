import { scaleLinear } from "d3-scale";
import katex from "katex";
import { Fragment, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { carbon } from "./model";

function Equation({ expression }: { expression: string }) {
  const __html = katex.renderToString(expression, { output: "mathml" });
  return <span className="text-xl" dangerouslySetInnerHTML={{ __html }} />;
}

const x = scaleLinear([0, 14], [30, 240]);

export function MassExample({ initial }: { initial: 6 | 7 }) {
  const { t } = useTranslation("atom");
  const [symbol, select] = useState("A");
  const [neutrons, choose] = useState(initial);
  const definition = useRef<HTMLParagraphElement>(null);
  function revealDefinition() {
    definition.current?.scrollIntoView({ block: "nearest" });
  }
  const counts = carbon(neutrons);
  const { protons, mass } = counts;
  const values = { A: mass, Z: protons, N: neutrons };
  return (
    <details>
      <summary>{t("explore")}</summary>
      <div className="nucleus p-3">
        <p>{t("inspect")}</p>
        <div className="flex items-baseline gap-2">
          {Object.keys(values).map((key, index) => (
            <Fragment key={key}>
              {index > 0 && (index === 1 ? "=" : "+")}
              <button
                aria-label={key}
                aria-pressed={symbol === key}
                onFocus={(event) => {
                  if (event.currentTarget.matches(":focus-visible"))
                    revealDefinition();
                }}
                onClick={() => {
                  select(key);
                  requestAnimationFrame(revealDefinition);
                }}
              >
                <Equation expression={key} />
              </button>
            </Fragment>
          ))}
        </div>
        <p ref={definition} role="status">
          {symbol} · {t("symbols." + symbol)}
        </p>
        <p>{t("fixed")}</p>
        <div className="flex gap-3">
          {([6, 7] as const).map((count) => (
            <button
              key={count}
              aria-pressed={neutrons === count}
              onClick={() => choose(count)}
            >
              {t("neutrons", { count })}
            </button>
          ))}
        </div>
        <div aria-live="polite" aria-atomic="true" className="my-4">
          <h3>{t("carbon", { mass })} · [1, 2]</h3>
          <div key={mass} className="derivation">
            <Equation expression="A = Z + N" />
            <Equation expression={`A = ${protons} + N`} />
            <Equation expression={`A = ${protons} + ${neutrons} = ${mass}`} />
          </div>
        </div>
        <svg
          role="img"
          aria-label={t("counts", counts)}
          viewBox="0 0 270 145"
          className="mx-auto w-full max-w-sm"
          fill="currentColor"
        >
          {Object.entries(values).map(([key, count], i) => (
            <g key={key} transform={`translate(0 ${i * 30 + 18})`}>
              <text x="6" y="5">
                {key}
              </text>
              <rect
                x={x(0)}
                y="-7"
                width={x(count) - x(0)}
                height="14"
                rx="3"
                fill={key === "A" ? "var(--mint)" : "#ff977e"}
              />
              <text x={x(count) + 6} y="5">
                {count}
              </text>
            </g>
          ))}
          <path d="M30 96H240" stroke="currentColor" />
          {x.ticks(7).map((tick) => (
            <text key={tick} x={x(tick)} y="114" textAnchor="middle">
              {tick}
            </text>
          ))}
          <text x="135" y="138" textAnchor="middle">
            {t("axis")}
          </text>
        </svg>
      </div>
    </details>
  );
}
