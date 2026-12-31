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
function LessonStatus({ progress }: { progress: Progress }) {
  const { t } = useTranslation("atom");
  const { stage, completed } = progress;
  const step = stage ? stages.indexOf(stage) + 1 : 0;
  return (
    <div className="mt-4">
      {completed && <strong>{t("complete")}</strong>}
      {stage ? (
        <div>{t("step", { step, total: stages.length, name: t(stage) })}</div>
      ) : (
        !completed && t("new")
      )}
      <progress
        className="lesson-progress block my-2 w-full max-w-xs"
        aria-label={t(atomName)}
        value={completed ? stages.length : Math.max(0, step - 1)}
        max={stages.length}
      />
    </div>
  );
}

export function HomePage({
  progress,
  radio,
}: {
  progress: Progress;
  radio?: RadioProgress;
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
        <LessonStatus progress={progress} />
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
            name: progress.completed
              ? t("controlRods.start")
              : t("atom:challenge"),
          })}
        </strong>
        {progress.completed && (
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

export function SectionPage({
  page,
  progress,
  save,
  lessonRoute,
  radio,
  firstExperiment,
}: {
  page: keyof typeof en.sections;
  progress: Progress | undefined;
  save: (next: Progress) => Promise<void>;
  lessonRoute: string;
  radio: {
    progress?: RadioProgress;
    save: (next: RadioProgress) => Promise<void>;
  };
  firstExperiment: boolean;
}) {
  const isRadio = lessonRoute === radioHash;
  const started = isRadio
    ? !!radio.progress?.stage
    : lessonRoute === lessonHash && !!progress?.stage;
  const wasOpen = useRef(started ? lessonRoute : "");
  const radioStart = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (wasOpen.current && !started) {
      // Only leave the lesson if its checkpoint cleared while still on this route.
      if (location.hash === wasOpen.current) location.hash = "learn";
      (wasOpen.current === radioHash ? radioStart : start).current?.focus();
    }
    wasOpen.current = started ? lessonRoute : "";
  }, [started, lessonRoute]);
  const start = useRef<HTMLButtonElement>(null);
  const { t } = useTranslation();
  if (page === "learn" && !progress) return null;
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
          {en.sections[page].items.map((item, index) => (
            <article key={item.name}>
              <span>0{index + 1}</span>
              <div>
                <h3>{t("sections." + page + ".items." + index + ".name")}</h3>
                <p>{t("sections." + page + ".items." + index + ".detail")}</p>
                {page === "lab" &&
                  "id" in item &&
                  item.id === "controlRods" && (
                    <ControlRods startOpen={firstExperiment} />
                  )}
                {page === "lab" &&
                  "activity" in item &&
                  item.activity === "boiling-point" && <BoilingPoint />}
                {"id" in item && item.id === radioId && radio.progress && (
                  <>
                    {radio.progress.completed && (
                      <strong>{t("radioactivity:complete")}</strong>
                    )}
                    {radio.progress.stage && (
                      <p>
                        {t("atom:step", {
                          step: stages.indexOf(radio.progress.stage) + 1,
                          total: stages.length,
                          name: t("radioactivity:" + radio.progress.stage),
                        })}
                      </p>
                    )}
                    <button
                      className="cta lesson-start"
                      ref={radioStart}
                      onClick={() => {
                        if (!radio.progress?.stage)
                          radio.save({
                            completed: !!radio.progress?.completed,
                            stage: "discovery",
                          });
                        location.hash = radioHash;
                      }}
                    >
                      {t(
                        radio.progress.stage
                          ? "radioactivity:resume"
                          : radio.progress.completed
                            ? "radioactivity:review"
                            : "radioactivity:start",
                      )}
                    </button>
                  </>
                )}
                {page === "learn" && progress && index === atomIndex && (
                  <>
                    <LessonStatus progress={progress} />
                    <button
                      className="cta lesson-start"
                      ref={start}
                      onClick={() => {
                        if (!progress.stage)
                          save({
                            completed: progress.completed,
                            stage: "discovery",
                          });
                        location.hash = lessonHash;
                      }}
                    >
                      {t(
                        progress.stage
                          ? "atom:resume"
                          : progress.completed
                            ? "atom:review"
                            : "atom:start",
                      )}
                    </button>
                  </>
                )}
              </div>
            </article>
          ))}
        </>
      )}
    </section>
  );
}
