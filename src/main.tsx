import library from "./library.json";
import { Library } from "./Library";
import conversion from "./conversion/en.json";
import { conversionHash, conversionId, restoreConversion } from "./conversion/Conversion";
import fission from "./fission/en.json";
import { fissionHash, fissionId, restoreFission, visitHash } from "./fission/progress";
import energy from "./energy/en.json";
import { energyHash, energyId, restoreEnergy } from "./energy/progress";
import radioactivity from "./radioactivity/en.json";
import { radioHash, radioId, restoreRadio } from "./radioactivity/progress";
import { reading } from "./atom/reading";
import atom from "./atom/en.json";
import { useLayoutEffect, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import i18n from "i18next";
import { initReactI18next, useTranslation } from "react-i18next";
import { Capacitor, registerPlugin } from "@capacitor/core";
import { Atom, Info, X } from "lucide-react";
import "@fontsource-variable/manrope";
import "./style.css";
import en from "./en.json";
import water from "./water.json";
import { ProfileSettings } from "./settings";
import { loadPreferences } from "./storage/preferences";
import { feedback } from "./feedback";
import { mastery } from "./mastery";
import { usePlacement, useLessonProgress } from "./storage/progress";
import { lessonHash, lessonId, restore } from "./atom/progress";
import { currentPage, pages } from "./navigation";
import { completeOnboarding, hasCompletedOnboarding } from "./storage/onboarding";
import { Onboarding } from "./Onboarding";
import { HomePage, SectionPage, icons } from "./pages";

i18n
  .use(initReactI18next)
  .init({ lng: "en", resources: { en: { translation: en, library, water, conversion, fission, radioactivity, energy, atom: { ...atom, reading } } } });
type BuildInfo = { dev: boolean; build: number; commit: string };
const buildInfo = Capacitor.getPlatform() === "android"
  ? registerPlugin<{ get(): Promise<BuildInfo> }>("BuildInfo").get()
  : undefined;

function App() {
  const [preferences, setPreferences] = useState(loadPreferences);
  const [info, setInfo] = useState<BuildInfo>();
  useEffect(() => {
    buildInfo?.then(setInfo).catch(console.error);
  }, []);
  const { t } = useTranslation();
  const { progress, save, unavailable } = useLessonProgress(lessonId, restore);
  const radio = useLessonProgress(radioId, restoreRadio);
  const splitting = useLessonProgress(fissionId, restoreFission);
  const heat = useLessonProgress(conversionId, restoreConversion);
  const binding = useLessonProgress(energyId, restoreEnergy);
  const placement = usePlacement();
  const credit = mastery(
    {
      [lessonId]: progress,
      [radioId]: radio.progress,
      [energyId]: binding.progress,
      [conversionId]: heat.progress,
      [fissionId]: splitting.progress,
    },
    placement.progress ?? [],
  );
  const ready =
    progress &&
    radio.progress &&
    binding.progress &&
    heat.progress &&
    splitting.progress &&
    placement.progress;
  const [route, setRoute] = useState(() =>
    !location.hash && !hasCompletedOnboarding() ? "intro" : location.hash,
  );
  const lesson = {
    [lessonHash]: progress,
    [radioHash]: radio.progress,
    [energyHash]: binding.progress,
    [conversionHash]: heat.progress,
    [fissionHash]: splitting.progress,
  };
  const page = route === "intro" ? "intro"
    : route === "firstExperiment" || route === visitHash ? "lab"
    : Object.hasOwn(lesson, route) ? "learn"
    : currentPage(route);
  // Keep the lesson mounted while browsing so local controls and disclosures survive.
  const [libraryRoute, setLibraryRoute] = useState<string>();
  const position = useRef<{ y: number; width: number; height: number; focus: Element | null } | null>(null);
  const inLesson = page === "learn" && !!lesson[route]?.stage;
  const active = libraryRoute ? "library" : page;
  const about = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    if (!libraryRoute && position.current) {
      const { y, width, height, focus } = position.current;
      position.current = null;
      if (focus instanceof HTMLElement) focus.focus({ preventScroll: true });
      window.scrollTo(0, y);
      if (width !== innerWidth || height !== innerHeight) {
        focus?.scrollIntoView({ block: "center" });
      }
    }
  }, [libraryRoute]);
  useEffect(() => {
    // History traversal can restore the destination scroll between popstate
    // and hashchange. Capture the lesson before the browser moves it.
    function rememberLesson() {
      if (!inLesson || libraryRoute || currentPage(location.hash) !== "library") return;
      position.current ??= {
        y: window.scrollY,
        width: innerWidth,
        height: innerHeight,
        focus: document.activeElement,
      };
    }
    function navigate(event: HashChangeEvent) {
      // A topic click and Return can queue two events before either runs.
      // Only the latest destination may move the viewport.
      if (event.newURL !== location.href) return;
      const next = location.hash;
      if (next === route && !libraryRoute) {
        position.current = null;
        return;
      }
      if ((inLesson || libraryRoute) && currentPage(next) === "library") {
        rememberLesson();
        setLibraryRoute(next);
      } else {
        if (next !== route) position.current = null;
        setLibraryRoute(undefined);
        setRoute(next);
        if (next === route && libraryRoute) return;
      }
      window.scrollTo(0, 0);
    }
    window.addEventListener("popstate", rememberLesson);
    window.addEventListener("hashchange", navigate);
    return () => {
      window.removeEventListener("popstate", rememberLesson);
      window.removeEventListener("hashchange", navigate);
    };
  }, [inLesson, libraryRoute, route]);
  useEffect(() => {
    document.title = active === "intro" ? t("brand") : t(active) + " · " + t("brand");
  }, [active, t]);
  if (page === "intro") {
    return (
      <Onboarding onStart={() => {
        completeOnboarding();
        setRoute("firstExperiment");
      }} />
    );
  }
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
                  onClick={() => feedback(preferences)}
                  href={"#" + key}
                  aria-current={active === key ? "page" : undefined}
                >
                  <Icon size={20} aria-hidden />
                  {t(key)}
                </a>
              );
            })}
          </nav>
          <div className="flex gap-2">
            <ProfileSettings preferences={preferences} onChange={setPreferences} />
            <button
              aria-label={t("about")}
              onClick={() => about.current?.showModal()}
            >
              <Info size={21} />
            </button>
          </div>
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
        {(placement.unavailable ||
          unavailable ||
          radio.unavailable ||
          binding.unavailable ||
          heat.unavailable ||
          splitting.unavailable) && <p role="alert">{t("atom:unsaved")}</p>}
        {!ready && (page === "home" || page === "learn") ? null : page ===
          "home" ? (
          progress && (
            <HomePage
              credit={credit}
              progress={progress}
              radio={radio.progress}
              energy={binding.progress}
              conversion={heat.progress}
              fission={splitting.progress}
            />
          )
        ) : page === "library" ? (
          <Library route={route} />
        ) : (
          <div hidden={!!libraryRoute}>
            <SectionPage
              credit={credit}
              award={placement.save}
              key={page}
              page={page}
              progress={progress}
              save={save}
              lessonRoute={route}
              radio={radio}
              energy={binding}
              fission={splitting}
              conversion={heat}
              firstExperiment={route === "firstExperiment"}
            />
          </div>
        )}
        {libraryRoute && <Library route={libraryRoute} lesson={route} />}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
