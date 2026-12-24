import { languageModes } from "../utils/i18n";

const options = [
  { mode: languageModes.ENGLISH, label: "English", short: "EN" },
  { mode: languageModes.HINDI, label: "हिन्दी", short: "हि" },
  { mode: languageModes.HINGLISH, label: "Hinglish", short: "Hing" },
];

function LanguageToggle({ languageMode, setLanguageMode, fullWidth = false }) {
  return (
    <div
      role="group"
      aria-label="Language"
      className={`items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1 ${
        fullWidth ? "grid grid-cols-3" : "flex"
      }`}
    >
      {options.map(({ mode, label, short }) => {
        const selected = languageMode === mode;
        return (
          <button
            key={mode}
            type="button"
            onClick={() => setLanguageMode(mode)}
            aria-pressed={selected}
            aria-label={label}
            className={`rounded-full font-semibold transition-colors ${
              fullWidth ? "min-h-11 px-3 text-sm" : "px-3 py-1.5 text-xs"
            } ${
              selected
                ? "bg-white text-zinc-950"
                : "text-zinc-300 hover:text-white"
            }`}
          >
            {fullWidth ? label : short}
          </button>
        );
      })}
    </div>
  );
}

export default LanguageToggle;
