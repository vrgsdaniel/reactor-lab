import { useLayoutEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Equation } from "./Equation";
import library from "./library.json";

const topics = Object.keys(library.entries) as (keyof typeof library.entries)[];

export function Citation({ topic }: { topic: keyof typeof library.entries }) {
  const { t } = useTranslation("library");
  return (
    <a href={"#library/" + topic}>
      {t("citation", { term: t("entries." + topic + ".term") })}
    </a>
  );
}

export function Library({ route, lesson }: { route: string; lesson?: string }) {
  const { t } = useTranslation("library");
  const title = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    title.current?.focus({ preventScroll: true });
  }, [route]);
  const topic = topics.find((key) => route === "#library/" + key);
  const prefix = "entries." + topic + ".";
  return (
    <section className="atom">
      <small>{t("series")}</small>
      <h1 ref={title} tabIndex={-1}>
        {topic ? t(prefix + "term") : t("translation:library")}
      </h1>
      {lesson && <a href={lesson}>{t("back")}</a>}
      {topic ? (
        <>
          <p>{t(prefix + "definition")}</p>
          <div className="rounded-xl bg-[#11263b] p-4">
            <Equation expression={t(prefix + "equation")} />
          </div>
          <p>{t(prefix + "example")}</p>
          <h2>{t("sources")}</h2>
          <a href={library.entries[topic].url} target="_blank" rel="noreferrer">
            {t("online", { source: t(prefix + "source") })}
          </a>
          <a href="#library">{t("browse")}</a>
        </>
      ) : (
        <>
          {route !== "#library" && <p role="alert">{t("missing")}</p>}
          <h2>{t("heading")}</h2>
          <p>{t("intro")}</p>
          {topics.map((key) => (
            <div className="rounded-xl bg-[#11263b] mb-3 px-4 pb-4" key={key}>
              <a href={"#library/" + key}>{t("entries." + key + ".term")}</a>
              <Equation expression={t("entries." + key + ".equation")} />
            </div>
          ))}
        </>
      )}
    </section>
  );
}
