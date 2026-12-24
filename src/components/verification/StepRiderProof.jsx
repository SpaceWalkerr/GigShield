import { useRef, useState } from "react";
import { ImageUp, Trash2 } from "lucide-react";
import { useT } from "../../hooks/useT";

const maxBytes = 10 * 1024 * 1024;

export default function StepRiderProof({ formData, updateField, onNext }) {
  const t = useT();
  const input = useRef(null);
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);

  const take = (file) => {
    setOver(false);
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError(t("That's not a picture. Choose a PNG, JPG or WebP.", "यह तस्वीर नहीं है। PNG, JPG या WebP चुनें।", "Yeh picture nahin hai. PNG, JPG ya WebP chuno."));
      return;
    }
    if (file.size > maxBytes) {
      setError(t("That picture is over 10 MB. Choose a smaller one.", "यह तस्वीर 10 MB से बड़ी है। छोटी चुनें।", "Yeh picture 10 MB se badi hai. Chhoti chuno."));
      return;
    }
    setError("");
    updateField("riderProof", file);
    const reader = new FileReader();
    reader.onloadend = () => updateField("riderProofPreview", reader.result);
    reader.readAsDataURL(file);
  };

  const remove = () => {
    updateField("riderProof", null);
    updateField("riderProofPreview", null);
    if (input.current) input.current.value = "";
  };

  return (
    <div className="step">
      <p className="lede soft">
        {t(
          "Add a screenshot of your profile in the delivery app. It shows that the rider ID is yours.",
          "डिलीवरी ऐप में अपने प्रोफ़ाइल का स्क्रीनशॉट जोड़ें। इससे पता चलता है कि राइडर आईडी आपकी है।",
          "Delivery app mein apne profile ka screenshot jodo. Isse pata chalta hai ki rider ID aapki hai.",
        )}
      </p>

      <input ref={input} id="proof" type="file" accept="image/*" className="sr-only" onChange={(event) => take(event.target.files[0])} />

      {formData.riderProofPreview ? (
        <figure className="proof">
          <img src={formData.riderProofPreview} alt={t("Your screenshot", "आपका स्क्रीनशॉट", "Aapka screenshot")} />
          <figcaption>
            <span>{formData.riderProof?.name}</span>
            <button type="button" className="link" onClick={remove}>
              <Trash2 size={18} strokeWidth={2.4} aria-hidden="true" />
              {t("Remove", "हटाएं", "Hatao")}
            </button>
          </figcaption>
        </figure>
      ) : (
        <label
          htmlFor="proof"
          className="drop-zone"
          data-over={over || undefined}
          onDragOver={(event) => {
            event.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            take(event.dataTransfer.files[0]);
          }}
        >
          <ImageUp size={30} strokeWidth={2.2} aria-hidden="true" />
          <strong>{t("Choose a screenshot", "स्क्रीनशॉट चुनें", "Screenshot chuno")}</strong>
          <span className="hint">{t("PNG, JPG or WebP, up to 10 MB", "PNG, JPG या WebP, 10 MB तक", "PNG, JPG ya WebP, 10 MB tak")}</span>
        </label>
      )}
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}

      <p className="hint">
        {t(
          "In this demo the picture stays on your phone. Nobody checks it and nothing is uploaded.",
          "इस डेमो में तस्वीर आपके फ़ोन में ही रहती है। कोई इसे जांचता नहीं और कुछ अपलोड नहीं होता।",
          "Is demo mein picture aapke phone mein hi rehti hai. Koi ise check nahin karta aur kuch upload nahin hota.",
        )}
      </p>

      <button type="button" className="btn btn-rope btn-lg btn-block" onClick={onNext}>
        {formData.riderProof
          ? t("Tie the third corner", "तीसरा कोना बांधें", "Teesra kona baandho")
          : t("Skip and tie the third corner", "छोड़ें और तीसरा कोना बांधें", "Skip karo aur teesra kona baandho")}
      </button>
    </div>
  );
}
