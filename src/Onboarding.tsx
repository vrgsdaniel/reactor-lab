import { ArrowRight, Atom } from "lucide-react";
import { useTranslation } from "react-i18next";
import "./onboarding.css";

export function Onboarding({ onStart }: { onStart: () => void }) {
  const { t } = useTranslation();
  return (
    <main className="introduction">
      <div className="station" aria-hidden />
      <div className="opening">
        <small className="flex items-center gap-3"><Atom aria-hidden />{t("brand")}</small>
        <h1>{t("onboarding.title")}</h1>
        <p>{t("onboarding.prompt")}</p>
        <button className="cta" onClick={onStart}>
          {t("controlRods.start")} <ArrowRight size={19} aria-hidden />
        </button>
        <a className="inline-block mt-3 text-sm underline"
          href="https://www.nrc.gov/education-regulatory-research/glossary/chain-reaction"
          target="_blank" rel="noreferrer">
          {t("onboarding.source")}
        </a>
      </div>
    </main>
  );
}
