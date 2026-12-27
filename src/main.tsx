import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import i18n from "i18next";
import { initReactI18next, useTranslation } from "react-i18next";
import {
  Atom,
  House,
  BookOpen,
  FlaskConical,
  LibraryBig,
  Info,
  ArrowRight,
  ArrowUpRight,
  X,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "./style.css";
import en from "./en.json";
import { currentPage, pages } from "./navigation";

i18n
  .use(initReactI18next)
  .init({ lng: "en", resources: { en: { translation: en } } });
const icons = {
  home: House,
  learn: BookOpen,
  lab: FlaskConical,
  library: LibraryBig,
};
function App() {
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
      </dialog>
      <main className="wrap" aria-live="polite">
        {page === "home" ? (
          <>
            <section className="hero">
              <small>{t("series")}</small>
              <h1>
                {t("title")}
                <br />
                <span>{t("highlight")}</span>
              </h1>
              <p>{t("intro")}</p>
              <a href="#learn" className="cta">
                {t("start")} <ArrowRight size={19} />
              </a>
            </section>
            <h2>{t("explore")}</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {pages.map((key) => {
                if (key === "home") return null;
                const Icon = icons[key];
                return (
                  <a className={"card " + key} href={"#" + key} key={key}>
                    <div className="flex items-center justify-between">
                      <Icon size={30} />
                      <ArrowUpRight size={21} />
                    </div>
                    <h3>{t(key)}</h3>
                    <p>{t("sections." + key + ".summary")}</p>
                  </a>
                );
              })}
            </div>
          </>
        ) : (
          <section className="inside">
            <small>{t("series")}</small>
            <h1>{t(page)}</h1>
            <p>{t("sections." + page + ".summary")}</p>
            {(
              t("sections." + page + ".items", {
                returnObjects: true,
              }) as string[][]
            ).map(([name, detail], index) => (
              <article key={name}>
                <span>0{index + 1}</span>
                <div>
                  <h3>{name}</h3>
                  <p>{detail}</p>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
