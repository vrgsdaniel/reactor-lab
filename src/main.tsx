import { reading } from "./atom/reading";
import atom from "./atom/en.json";
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import i18n from "i18next";
import { initReactI18next, useTranslation } from "react-i18next";
import { Capacitor, registerPlugin } from "@capacitor/core";
import { Atom, Info, X } from "lucide-react";
import "@fontsource-variable/manrope";
import "./style.css";
import en from "./en.json";
import { currentPage, pages } from "./navigation";
import { HomePage, SectionPage, icons } from "./pages";

i18n
  .use(initReactI18next)
  .init({ lng: "en", resources: { en: { translation: en, atom: { ...atom, reading } } } });
type BuildInfo = { dev: boolean; build: number; commit: string };
const buildInfo = Capacitor.getPlatform() === "android"
  ? registerPlugin<{ get(): Promise<BuildInfo> }>("BuildInfo").get()
  : undefined;

function App() {
  const [info, setInfo] = useState<BuildInfo>();
  useEffect(() => {
    buildInfo?.then(setInfo).catch(console.error);
  }, []);
  const { t } = useTranslation();
  const [page, setPage] = useState(() => currentPage(location.hash));
  const about = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    function navigate() {
      setPage(currentPage(location.hash));
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  useEffect(() => {
    document.title = t(page) + " · " + t("brand");
  }, [page, t]);
  return (
    <>
      <header>
        <div className="wrap flex items-center justify-between">
          <a className="brand flex items-center gap-3" href="#home">
            <Atom size={34} aria-hidden />
            {t("brand")}
            {info?.dev && <span className="rounded border px-1.5 py-0.5 text-xs tracking-wide">DEV</span>}
          </a>
          <nav aria-label={t("nav")}>
            {pages.map((key) => {
              const Icon = icons[key];
              return (
                <a
                  key={key}
                  href={"#" + key}
                  aria-current={page === key ? "page" : undefined}
                >
                  <Icon size={20} aria-hidden />
                  {t(key)}
                </a>
              );
            })}
          </nav>
          <button
            aria-label={t("about")}
            onClick={() => about.current?.showModal()}
          >
            <Info size={21} />
          </button>
        </div>
      </header>
      <dialog ref={about} aria-labelledby="about">
        <button
          className="float-right"
          aria-label={t("close")}
          onClick={() => about.current?.close()}
        >
          <X />
        </button>
        <h2 id="about">{t("about")}</h2>
        <p>{t("description")}</p>
        {info && (
          <p>
            {info.dev && "DEV · "}{t("build", { number: info.build })} · {t("commit")} <code>{info.commit}</code>
          </p>
        )}
      </dialog>
      <main className="wrap" aria-live="polite">
        {page === "home" ? <HomePage /> : <SectionPage key={page} page={page} />}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
