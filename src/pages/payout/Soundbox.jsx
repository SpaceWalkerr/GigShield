import { useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { useT } from "../../hooks/useT";
import { formatCurrency } from "../../utils/format";
import { useSiteLanguage } from "../../utils/siteLanguageContext";
import { languageModes } from "../../utils/i18n";
import PayoutFacts from "./PayoutFacts";

const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;

/** The little speaker on every shop counter that calls out a payment, printing its receipt. */
export default function Soundbox({ receipt }) {
  const t = useT();
  const { languageMode } = useSiteLanguage();
  const [ringing, setRinging] = useState(false);
  const timer = useRef(0);
  const amount = receipt.payoutAmount || 0;

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      if (canSpeak) window.speechSynthesis.cancel();
    },
    [],
  );

  const speak = () => {
    const hindi = languageMode !== languageModes.ENGLISH;
    const words = new SpeechSynthesisUtterance(hindi ? `GigShield पर ${amount} रुपये प्राप्त हुए` : `${amount} rupees received on GigShield`);
    words.lang = hindi ? "hi-IN" : "en-IN";
    words.rate = 0.95;
    const quiet = () => {
      window.clearTimeout(timer.current);
      setRinging(false);
    };
    words.onend = quiet;
    words.onerror = quiet;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(words);
    setRinging(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(quiet, 7000);
  };

  return (
    <div className="box" data-ringing={ringing || undefined}>
      <div className="box-body">
        <p className="box-screen display num">
          <strong>{formatCurrency(amount)}</strong>
          <span>{t("received", "प्राप्त", "mila")}</span>
        </p>
        <span className="box-grille" aria-hidden="true" />
        {canSpeak ? (
          <button type="button" className="btn btn-tarp box-foot" onClick={speak}>
            <Volume2 size={20} aria-hidden="true" />
            {t("Hear it", "सुनें", "Suno")}
          </button>
        ) : null}
      </div>
      <div className="box-slot" aria-hidden="true" />
      <div className="box-paper on-paper">
        <div>
          <PayoutFacts receipt={receipt} />
        </div>
      </div>
    </div>
  );
}
