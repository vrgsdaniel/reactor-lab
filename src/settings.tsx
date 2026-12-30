import { savePreferences } from "./storage/preferences";
import { feedback, type Preferences } from "./feedback";
import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { CircleUserRound, X } from "lucide-react";

const options = ["sound", "haptics"] as const;

export function ProfileSettings({ preferences, onChange }: {
  preferences: Preferences;
  onChange: (next: Preferences) => void;
}) {
  const { t } = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);
  const [unsaved, setUnsaved] = useState(false);

  function save(next: Preferences) {
    onChange(next);
    feedback({
      sound: next.sound && !preferences.sound,
      haptics: next.haptics && !preferences.haptics,
    });
    setUnsaved(!savePreferences(next));
  }

  return (
    <>
      <button aria-label={t("profile")} onClick={() => dialog.current?.showModal()}>
        <CircleUserRound aria-hidden />
      </button>
      <dialog ref={dialog} aria-labelledby="profile">
        <button className="float-right" aria-label={t("close")} onClick={() => dialog.current?.close()}>
          <X aria-hidden />
        </button>
        <h2 id="profile">{t("profile")}</h2>
        {options.map(option => (
          <label key={option} className="flex min-h-14 cursor-pointer items-center justify-between border-t border-slate-600">
            {t(option)}
            <input type="checkbox" role="switch" className="size-6 accent-teal-300"
              checked={preferences[option]}
              onChange={event => save({ ...preferences, [option]: event.target.checked })}
            />
          </label>
        ))}
        {unsaved && <p role="status">{t("unsaved")}</p>}
      </dialog>
    </>
  );
}
