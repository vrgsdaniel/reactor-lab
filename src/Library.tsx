import { useLayoutEffect, useRef } from "react";
import entries from "./library.json";

export function Citation({ topic }: { topic: keyof typeof entries }) {
  return (
    <a href={"#library/" + topic}>Library · {entries[topic].term} and source</a>
  );
}

export function Library({ route, lesson }: { route: string; lesson?: string }) {
  const title = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    title.current?.focus({ preventScroll: true });
  }, [route]);
  const entry = Object.entries(entries).find(
    ([key]) => route === "#library/" + key,
  )?.[1];
  return (
    <section className="atom">
      <small>Foundations · Library</small>
      <h1 ref={title} tabIndex={-1}>
        {entry?.term ?? "Library"}
      </h1>
      {lesson && <a href={lesson}>Return to lesson</a>}
      {entry ? (
        <>
          <p>{entry.definition}</p>
          <div className="rounded-xl bg-[#11263b] p-4 text-xl">
            {entry.equation}
          </div>
          <p>{entry.example}</p>
          <h2>Bibliography</h2>
          <a href={entry.url} target="_blank" rel="noreferrer">
            {entry.source} (online, opens separately)
          </a>
          <a href="#library">Browse all references</a>
        </>
      ) : (
        <>
          {route !== "#library" && (
            <p role="alert">Reference unavailable. Choose a topic below.</p>
          )}
          <h2>Glossary and equations</h2>
          <p>
            Each entry includes a worked example and a bibliography. Only the
            external readings need internet access.
          </p>
          {Object.entries(entries).map(([key, item]) => (
            <div className="rounded-xl bg-[#11263b] mb-3 px-4" key={key}>
              <a href={"#library/" + key}>{item.term}</a>
              <div className="pb-3">{item.equation}</div>
            </div>
          ))}
        </>
      )}
    </section>
  );
}
