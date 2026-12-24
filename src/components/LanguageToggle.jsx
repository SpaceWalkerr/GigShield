import { languageModes } from "../utils/i18n";

const options = [
  { mode: languageModes.ENGLISH, label: "English", short: "EN", lang: "en" },
  { mode: languageModes.HINDI, label: "हिन्दी", short: "हि", lang: "hi" },
  { mode: languageModes.HINGLISH, label: "Hinglish", short: "Hin", lang: "hi-Latn" },
];

function LanguageToggle({ languageMode, setLanguageMode, fullWidth = false }) {
  return (
    <div role="group" aria-label="Language" className={fullWidth ? "lang lang-wide" : "lang"}>
      {options.map(({ mode, label, short, lang }) => (
        <button
          key={mode}
          type="button"
          lang={lang}
          onClick={() => setLanguageMode(mode)}
          aria-pressed={languageMode === mode}
          aria-label={label}
        >
          {fullWidth ? label : short}
        </button>
      ))}
    </div>
  );
}

export default LanguageToggle;
