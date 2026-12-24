import { useT } from "../hooks/useT";
import { languageModes } from "../utils/i18n";

const options = [
  { mode: languageModes.ENGLISH, label: "English", short: "EN", lang: "en" },
  { mode: languageModes.HINDI, label: "हिन्दी", short: "हि", lang: "hi" },
  { mode: languageModes.HINGLISH, label: "Hinglish", short: "Hin", lang: "hi-Latn" },
];

export default function LanguageToggle({ languageMode, setLanguageMode, fullWidth = false }) {
  const t = useT();
  return (
    <div role="group" aria-label={t("Language", "भाषा", "Bhasha")} className={fullWidth ? "lang lang-wide" : "lang"}>
      {options.map(({ mode, label, short, lang }) => (
        <button key={mode} type="button" lang={lang} aria-pressed={languageMode === mode} onClick={() => setLanguageMode(mode)}>
          {fullWidth ? (
            label
          ) : (
            <>
              <span aria-hidden="true">{short}</span>
              <span className="sr-only">{label}</span>
            </>
          )}
        </button>
      ))}
    </div>
  );
}
