import { useState } from "react";
import { observe, type Position } from "./rods";
import "./rods.css";

const positions = { raised: "Raised", partway: "Partway", deep: "Deep" };

function Illustration({ position }: { position: Position }) {
  const depth = { raised: 22, partway: 74, deep: 105 }[position];
  return (
    <svg
      viewBox="0 0 260 128"
      role="img"
      aria-label={
        positions[position] +
        " rod. Dots show neutrons, rings show absorption and stars show fission."
      }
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

export function ControlRods() {
  const [open, setOpen] = useState(false);
  const [prediction, setPrediction] = useState("");
  const [position, setPosition] = useState<Position>("raised");
  const [free, setFree] = useState(false);
  const [answer, setAnswer] = useState<boolean>();
  function reset() {
    setPrediction("");
    setPosition("raised");
    setFree(false);
    setAnswer(undefined);
  }
  const result = observe(position);
  return (
    <div className="rods">
      {!open ? (
        <button onClick={() => setOpen(true)}>Try Control Rods</button>
      ) : !prediction ? (
        <>
          <small>Predict</small>
          <strong>
            When rods absorb more neutrons, what happens to fission heating?
          </strong>
          <div className="choices">
            {["It rises", "It falls", "It stays steady"].map((choice) => (
              <button key={choice} onClick={() => setPrediction(choice)}>
                {choice}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <button onClick={reset}>Reset</button>
          <small>Qualitative comparison · Raised baseline</small>
          <figure>
            <Illustration position={position} />
            <figcaption>● Neutron　○ Absorption　✦ Fission</figcaption>
          </figure>
          <strong>Neutron absorption · {result.absorption}</strong>
          <strong style={{ color: "#ff977e" }}>
            Fission heating · {result.heating}
          </strong>
          <p>
            {free
              ? "Explore freely. Each comparison starts from raised rods."
              : position === "raised"
                ? "Select Partway to compare with raised rods."
                : "Now select Deep. Watch where the neutrons stop."}
          </p>
          <div className="choices">
            {(Object.keys(positions) as Position[]).map((key) => (
              <button
                key={key}
                aria-pressed={position === key}
                disabled={!free && key === "deep" && position === "raised"}
                onClick={() => {
                  setPosition(key);
                  if (key === "deep") setFree(true);
                }}
              >
                {positions[key]}
              </button>
            ))}
          </div>
          {(free || position !== "raised") && (
            <p>
              {prediction === "It falls"
                ? "You predicted correctly."
                : "Revisit your prediction: " + prediction + "."}{" "}
              Absorbed neutrons cannot trigger further fissions. With fewer
              fissions, fission heating falls.
            </p>
          )}
          <p>
            Symbols show a pattern. Their counts do not measure power or
            temperature.
          </p>
          {free && (
            <>
              <small>Final challenge</small>
              <strong>
                If the chain reaction stops, does heat production immediately
                fall to zero?
              </strong>
              <div className="choices">
                <button
                  aria-pressed={answer === false}
                  onClick={() => setAnswer(false)}
                >
                  Yes
                </button>
                <button
                  aria-pressed={answer === true}
                  onClick={() => setAnswer(true)}
                >
                  No
                </button>
              </div>
              {answer !== undefined && (
                <p>
                  {answer ? "Correct." : "Think again."} Radioactive fission
                  products continue to release decay heat even after the chain
                  reaction stops. This separate source of heat gradually fades.
                </p>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
