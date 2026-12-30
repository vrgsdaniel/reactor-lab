import { BoilingPoint } from "./BoilingPoint";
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
export function HomePage() {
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
  );
}
export function SectionPage({ page }: { page: keyof typeof en.sections }) {
  const { t } = useTranslation();
  return (
    <section className="inside">
      <small>{t("series")}</small>
      <h1>{t(page)}</h1>
      <p>{t("sections." + page + ".summary")}</p>
      {en.sections[page].items.map((item, index) => (
        <article key={item.name}>
          <span>0{index + 1}</span>
          <div>
            <h3>{t("sections." + page + ".items." + index + ".name")}</h3>
            <p>{t("sections." + page + ".items." + index + ".detail")}</p>
            {page === "lab" && "activity" in item && item.activity === "boiling-point" && <BoilingPoint />}
          </div>
        </article>
      ))}
    </section>
  );
}
