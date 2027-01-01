import { Lock, MasteryPanel, type Credit } from "./MasteryPanel";
import {
  ConversionLab,
  ConversionLesson,
  conversionHash,
  conversionId,
} from "./conversion/Conversion";
import { FissionLesson } from "./fission/FissionLesson";
import { fissionHash, fissionId, visitHash } from "./fission/progress";
import { EnergyLesson } from "./energy/EnergyLesson";
import { energyHash, energyId, type EnergyProgress } from "./energy/progress";
import { RadioLesson } from "./radioactivity/RadioLesson";
import {
  radioHash,
  radioId,
  type RadioProgress,
} from "./radioactivity/progress";
import { BoilingPoint } from "./BoilingPoint";
import { useEffect, useRef } from "react";
import { lessonHash, lessonId, stages, type Progress } from "./atom/progress";
import { AtomLesson } from "./atom/AtomLesson";
import { ControlRods } from "./ControlRods";
import {
  House,
  BookOpen,
  FlaskConical,
  LibraryBig,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { pages } from "./navigation";
import en from "./en.json";
export const icons = {
  home: House,
  learn: BookOpen,
  lab: FlaskConical,
  library: LibraryBig,
};
function LessonStatus({
  progress,
  placed,
}: {
  progress: Progress;
  placed: boolean;
}) {
  const { t } = useTranslation("atom");
  const { stage, completed } = progress;
  const step = stage ? stages.indexOf(stage) + 1 : 0;
  return (
    <div className="mt-4">
      {completed && <strong>{t("complete")}</strong>}
      {stage ? (
        <div>{t("step", { step, total: stages.length, name: t(stage) })}</div>
      ) : (
        !completed && (placed ? t("translation:mastery.placed") : t("new"))
      )}
      <progress
        className="lesson-progress block my-2 w-full max-w-xs"
        aria-label={t(atomName)}
        value={completed || placed ? stages.length : Math.max(0, step - 1)}
        max={stages.length}
      />
    </div>
  );
}

export function HomePage({
  credit,
  progress,
  radio,
  energy,
  fission,
  conversion,
}: {
  credit: Credit;
  progress: Progress;
  radio?: RadioProgress;
  energy?: Progress;
  fission?: Progress;
  conversion?: Progress;
}) {
  const { t } = useTranslation();
  return (
    <>
      <section className="hero">
        <small>{t("series")}</small>
        <h1>
          {t("title")}
          <br />
          <span>{t("highlight")}</span>
        </h1>
        {!progress.stage && !progress.completed && <p>{t("intro")}</p>}
        <h3>{t(atomName)}</h3>
        <LessonStatus
          progress={progress}
          placed={credit.placed.includes(lessonId)}
        />
        {progress.stage ? (
          <a href={lessonHash} className="cta">
            {t("atom:resume")} <ArrowRight size={19} />
          </a>
        ) : (
          <a href="#learn" className="cta">
            {t("start")} <ArrowRight size={19} />
          </a>
        )}
      </section>
      <div className="mt-5">
        <strong>
          {t("atom:next", {
            name:
              progress.completed || credit.placed.includes(lessonId)
                ? t("controlRods.start")
                : t("atom:challenge"),
          })}
        </strong>
        {(progress.completed || credit.placed.includes(lessonId)) && (
          <a className="underline ml-2" href="#lab">
            {t("lab")}
          </a>
        )}
        <p>{t("atom:reactors")}</p>
      </div>
      {radio?.stage && (
        <a className="cta" href={radioHash}>
          {t("radioactivity:resume")}
        </a>
      )}
      {energy?.stage && (
        <a className="cta" href={energyHash}>
          {t("energy:resume")}
        </a>
      )}
      {conversion?.stage && (
        <a className="cta" href={conversionHash}>
          {t("conversion:resume")}
        </a>
      )}
      {fission?.stage && (
        <a className="cta" href={fissionHash}>
          {t("fission:resume")}
        </a>
      )}
      <MasteryPanel credit={credit} />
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
  );
}
const atomIndex = en.sections.learn.items.findIndex(
  (item) => item.id === lessonId,
);

const atomName = "translation:sections.learn.items." + atomIndex + ".name";

function LessonStart({
  ref,
  progress,
  save,
  hash,
  namespace,
}: {
  ref: React.Ref<HTMLButtonElement>;
  progress: Progress;
  save: (next: Progress) => Promise<void>;
  hash: string;
  namespace: "atom" | "radioactivity" | "energy" | "fission" | "conversion";
}) {
  const { t } = useTranslation(namespace);
  return (
    <>
      {namespace !== "atom" && (
        <>
          {progress.completed && <strong>{t("complete")}</strong>}
          {progress.stage && (
            <p>
              {t("atom:step", {
                step: stages.indexOf(progress.stage) + 1,
                total: stages.length,
                name: t(progress.stage),
              })}
            </p>
          )}
        </>
      )}
      <button
        className="cta lesson-start"
        ref={ref}
        onClick={() => {
          if (!progress.stage)
            save({ completed: progress.completed, stage: "discovery" });
          location.hash = hash;
        }}
      >
        {t(progress.stage ? "resume" : progress.completed ? "review" : "start")}
      </button>
    </>
  );
}

export function SectionPage({
  credit,
  award,
  page,
  progress,
  save,
  lessonRoute,
  radio,
  energy,
  fission,
  conversion,
  firstExperiment,
}: {
  credit: Credit;
  award: (ids: string[]) => Promise<void>;
  page: keyof typeof en.sections;
  progress: Progress | undefined;
  save: (next: Progress) => Promise<void>;
  lessonRoute: string;
  conversion: { progress?: Progress; save: (next: Progress) => Promise<void> };
  fission: {
    progress?: Progress;
    save: (next: Progress) => Promise<void>;
  };
  energy: {
    progress?: EnergyProgress;
    save: (next: EnergyProgress) => Promise<void>;
  };
  radio: {
    progress?: RadioProgress;
    save: (next: RadioProgress) => Promise<void>;
  };
  firstExperiment: boolean;
}) {
  const start = useRef<HTMLButtonElement>(null);
  const isRadio = lessonRoute === radioHash;
  const isEnergy = lessonRoute === energyHash;
  const energyStart = useRef<HTMLButtonElement>(null);
  const isFission = lessonRoute === fissionHash;
  const conversionStart = useRef<HTMLButtonElement>(null);
  const fissionStart = useRef<HTMLButtonElement>(null);
  const radioStart = useRef<HTMLButtonElement>(null);
  const lessons = {
    [lessonHash]: { progress, start },
    [radioHash]: { progress: radio.progress, start: radioStart },
    [energyHash]: { progress: energy.progress, start: energyStart },
    [conversionHash]: { progress: conversion.progress, start: conversionStart },
    [fissionHash]: { progress: fission.progress, start: fissionStart },
  };
  const current = lessons[lessonRoute];
  const started = !!current?.progress?.stage;
  const wasOpen = useRef<{ route: string; start: typeof start } | null>(null);
  useEffect(() => {
    if (wasOpen.current && !started) {
      // Only leave the lesson if its checkpoint cleared while still on this route.
      if (location.hash === wasOpen.current.route) {
        location.hash = "learn";
        // Keep the target until the hashchange handler has reset scrolling.
        return;
      }
      if (lessonRoute === "#learn") {
        const button = wasOpen.current.start.current;
        button?.focus({ preventScroll: true });
        button?.scrollIntoView({ block: "center" });
      }
    }
    wasOpen.current = started
      ? { route: lessonRoute, start: current.start }
      : null;
  }, [started, lessonRoute, current?.start]);
  const { t } = useTranslation();
  if (page === "learn" && !progress) return null;
  if (lessonRoute === conversionHash && started && conversion.progress)
    return (
      <ConversionLesson progress={conversion.progress} save={conversion.save} />
    );
  if (isFission && started && fission.progress)
    return <FissionLesson progress={fission.progress} save={fission.save} />;
  if (isEnergy && started && energy.progress)
    return <EnergyLesson progress={energy.progress} save={energy.save} />;
  if (isRadio && started && radio.progress)
    return <RadioLesson progress={radio.progress} save={radio.save} />;
  return (
    <section className="inside">
      {page === "learn" && progress && started ? (
        <AtomLesson
          name={t(atomName)}
          progress={progress}
          save={save}
          onExit={() => {
            location.hash = "learn";
          }}
        />
      ) : (
        <>
          <small>{t("series")}</small>
          <h1>{t(page)}</h1>
          <p>{t("sections." + page + ".summary")}</p>
          {page === "learn" && <MasteryPanel credit={credit} award={award} />}
          {en.sections[page].items.map((item, index) => {
            const missing =
              page === "learn" && "id" in item && item.id
                ? credit.locks[item.id]
                : [];
            return (
              <article key={item.name}>
                <span>0{index + 1}</span>
                <div>
                  <h3>{t("sections." + page + ".items." + index + ".name")}</h3>
                  <p>{t("sections." + page + ".items." + index + ".detail")}</p>
                  {page === "lab" &&
                    "id" in item &&
                    item.id === "controlRods" && (
                      <>
                        <ControlRods
                          startOpen={
                            firstExperiment || lessonRoute === visitHash
                          }
                        />
                        {lessonRoute === visitHash && (
                          <button
                            className="cta lesson-start"
                            onClick={() => (location.hash = fissionHash)}
                          >
                            {t("fission:return")}
                          </button>
                        )}
                      </>
                    )}
                  {page === "lab" &&
                    "activity" in item &&
                    item.activity === "boiling-point" && <BoilingPoint />}
                  {"activity" in item && item.activity === "conversion" && (
                    <ConversionLab />
                  )}
                  {missing.length ? (
                    <p className="mt-3 font-semibold">
                      <Lock missing={missing} />
                    </p>
                  ) : (
                    <>
                      {"id" in item &&
                        item.id === conversionId &&
                        conversion.progress && (
                          <LessonStart
                            ref={conversionStart}
                            progress={conversion.progress}
                            save={conversion.save}
                            hash={conversionHash}
                            namespace="conversion"
                          />
                        )}
                      {"id" in item &&
                        item.id === fissionId &&
                        fission.progress && (
                          <LessonStart
                            ref={fissionStart}
                            progress={fission.progress}
                            save={fission.save}
                            hash={fissionHash}
                            namespace="fission"
                          />
                        )}
                      {"id" in item &&
                        item.id === energyId &&
                        energy.progress && (
                          <LessonStart
                            ref={energyStart}
                            progress={energy.progress}
                            save={energy.save}
                            hash={energyHash}
                            namespace="energy"
                          />
                        )}
                      {"id" in item &&
                        item.id === radioId &&
                        radio.progress && (
                          <LessonStart
                            ref={radioStart}
                            progress={radio.progress}
                            save={radio.save}
                            hash={radioHash}
                            namespace="radioactivity"
                          />
                        )}
                      {page === "learn" && progress && index === atomIndex && (
                        <>
                          <LessonStatus
                            progress={progress}
                            placed={credit.placed.includes(lessonId)}
                          />
                          <LessonStart
                            ref={start}
                            progress={progress}
                            save={save}
                            hash={lessonHash}
                            namespace="atom"
                          />
                        </>
                      )}
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </>
      )}
    </section>
  );
}
