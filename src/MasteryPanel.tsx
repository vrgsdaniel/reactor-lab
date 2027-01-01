import { useState } from "react";
import { useTranslation } from "react-i18next";
import { curriculum, type mastery } from "./mastery";

export type Credit = ReturnType<typeof mastery>;

export function MasteryPanel({
  credit,
  award,
}: {
  credit: Credit;
  award?: (ids: string[]) => Promise<void>;
}) {
  const { t } = useTranslation();
  const [retry, setRetry] = useState<string[]>([]);
  const total = curriculum.length;
  const summary = t("mastery.summary", { xp: credit.xp, total });
  const answers: Record<string, number> = {
    "inside-the-atom": 1,
    radioactivity: 2,
    "binding-energy": 1,
    "splitting-the-atom": 2,
  };
  return (
    <section className="my-5 rounded-xl border border-slate-700 p-4">
      <strong>{summary}</strong>
      <progress
        className="lesson-progress block my-2 w-full"
        aria-label={summary}
        value={credit.xp}
        max={total}
      />
      {credit.xp > 0 && (
        <p>{t(credit.xp === total ? "mastery.all" : "mastery.first")}</p>
      )}
      <p>{t("mastery.rule")}</p>
      {curriculum.map((id, index) => {
        const earned = credit.earned.includes(id);
        if (!earned && !credit.placed.includes(id)) return null;
        return (
          <p key={id}>
            {t("sections.learn.items." + index + ".name")} ·{" "}
            {t(earned ? "mastery.earned" : "mastery.placed")}
          </p>
        );
      })}
      {!award &&
        curriculum.map((id, index) => {
          const missing = credit.locks[id];
          if (!missing.length) return null;
          return (
            <p key={id}>
              {t("sections.learn.items." + index + ".name")} ·{" "}
              <Lock missing={missing} />
            </p>
          );
        })}
      {award && (
        <details>
          <summary className="cursor-pointer py-3 underline scroll-my-24">
            {t("mastery.test")}
          </summary>
          {Object.entries(answers).map(([id, correct]) => {
            const key = "mastery.questions." + id + ".";
            return (
              <fieldset
                key={id}
                className="my-4 min-w-0 scroll-my-24"
                tabIndex={-1}
              >
                <legend>{t(key + 0)}</legend>
                <p>{t(key + 3)}</p>
                {credit.earned.includes(id) || credit.placed.includes(id) ? (
                  <strong>
                    {t(
                      credit.earned.includes(id)
                        ? "mastery.earned"
                        : "mastery.placed",
                    )}
                  </strong>
                ) : (
                  <>
                    {[1, 2].map((option) => (
                      <button
                        key={option}
                        className="cta lesson-start"
                        onClick={(event) => {
                          if (option === correct)
                            event.currentTarget.closest("fieldset")?.focus();
                          return option === correct
                            ? award([id])
                            : setRetry((old) =>
                                old.includes(id) ? old : [...old, id],
                              );
                        }}
                      >
                        {t(key + option)}
                      </button>
                    ))}
                    {retry.includes(id) && (
                      <p role="status">{t("mastery.retry")}</p>
                    )}
                  </>
                )}
              </fieldset>
            );
          })}
        </details>
      )}
    </section>
  );
}

export function Lock({ missing }: { missing: string[] }) {
  const { t } = useTranslation();
  return t("mastery.locked", {
    names: missing
      .map((id) =>
        t("sections.learn.items." + curriculum.indexOf(id) + ".name"),
      )
      .join(", "),
    xp: missing.length,
  });
}
