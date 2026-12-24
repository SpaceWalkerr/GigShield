import { useState } from "react";
import { useT } from "../../hooks/useT";
import { validateRiderId } from "../../utils/validation";
import { Field, Picks } from "../ui/Field";

export default function StepPlatform({ formData, updateField, onNext }) {
  const t = useT();
  const [checked, setChecked] = useState(false);
  const noApp = !formData.platform;
  const noId = !validateRiderId(formData.riderId);

  const submit = (event) => {
    event.preventDefault();
    setChecked(true);
    if (noApp) {
      document.querySelector('input[name="platform"]')?.focus();
      return;
    }
    if (noId) {
      document.getElementById("riderId")?.focus();
      return;
    }
    onNext();
  };

  return (
    <form className="step" onSubmit={submit} noValidate>
      <Picks
        legend={t("Which app do you ride for?", "आप किस ऐप के लिए राइड करते हैं?", "Aap kis app ke liye ride karte ho?")}
        name="platform"
        isPicked={(id) => formData.platform === id}
        onPick={(id) => updateField("platform", id)}
        error={checked && noApp ? t("Choose an app.", "एक ऐप चुनें।", "Ek app chuno.") : ""}
        options={[
          { id: "zomato", label: "Zomato" },
          { id: "swiggy", label: "Swiggy" },
          { id: "both", label: t("Zomato and Swiggy", "Zomato और Swiggy", "Zomato aur Swiggy"), text: t("₹12 more a week", "हफ्ते के ₹12 ज़्यादा", "Hafte ke ₹12 zyada") },
          { id: "blinkit", label: "Blinkit" },
          { id: "zepto", label: "Zepto" },
        ]}
      />

      <Field
        id="riderId"
        label={t("Your rider ID", "आपकी राइडर आईडी", "Aapki rider ID")}
        hint={t("It's on your profile page in the delivery app. You can leave this page to look; we keep your place.", "यह डिलीवरी ऐप के प्रोफ़ाइल पेज पर है। देखने जा सकते हैं, आपकी जगह बनी रहेगी।", "Yeh delivery app ke profile page par hai. Dekhne ja sakte ho, aapki jagah bani rahegi.")}
        error={checked && noId ? t("Enter your rider ID.", "अपनी राइडर आईडी लिखें।", "Apni rider ID likho.") : ""}
      >
        <input
          id="riderId"
          className="input"
          value={formData.riderId}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck="false"
          maxLength={32}
          aria-invalid={checked && noId}
          aria-describedby="riderId-note"
          onChange={(event) => updateField("riderId", event.target.value)}
        />
      </Field>

      <Field id="vehicleType" label={t("What do you ride?", "आप क्या चलाते हैं?", "Aap kya chalate ho?")} optional>
        <select id="vehicleType" className="input" value={formData.vehicleType} onChange={(event) => updateField("vehicleType", event.target.value)}>
          <option value="">{t("Choose", "चुनें", "Chuno")}</option>
          <option value="Bike">{t("Motorbike", "मोटरसाइकिल", "Motorbike")}</option>
          <option value="Scooter">{t("Scooter", "स्कूटर", "Scooter")}</option>
          <option value="Cycle">{t("Cycle", "साइकिल", "Cycle")}</option>
          <option value="EV">{t("Electric", "इलेक्ट्रिक", "Electric")}</option>
        </select>
      </Field>

      <button type="submit" className="btn btn-rope btn-lg btn-block">
        {t("Tie the second corner", "दूसरा कोना बांधें", "Doosra kona baandho")}
      </button>
    </form>
  );
}
