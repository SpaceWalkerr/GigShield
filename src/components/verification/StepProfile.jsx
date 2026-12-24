import { useState } from "react";
import { useT } from "../../hooks/useT";
import { getCityZones } from "../../utils/incomeRadar";
import { validateAge, validateCity, validateFullName } from "../../utils/validation";
import { zoneTrouble } from "../../data/zoneCopy";
import { Field, Picks } from "../ui/Field";

const cities = ["New Delhi", "Mumbai", "Bengaluru", "Gurugram", "Noida", "Hyderabad", "Chennai", "Kolkata", "Pune", "Ahmedabad"];
const mappedCities = new Set(["New Delhi", "Mumbai", "Bengaluru"]);

export default function StepProfile({ formData, updateField, onNext }) {
  const t = useT();
  const [checked, setChecked] = useState(false);
  const [otherCity, setOtherCity] = useState(() => Boolean(formData.city) && !cities.includes(formData.city));

  const errors = {
    fullName: validateFullName(formData.fullName) ? "" : t("Enter your name.", "अपना नाम लिखें।", "Apna naam likho."),
    city: validateCity(formData.city) ? "" : t("Choose your city.", "अपना शहर चुनें।", "Apna shehar chuno."),
    age: validateAge(formData.age) ? "" : t("You need to be 18 to 65 to get cover.", "कवर के लिए उम्र 18 से 65 होनी चाहिए।", "Cover ke liye umar 18 se 65 honi chahiye."),
  };
  const show = (field) => (checked ? errors[field] : "");

  const zones = mappedCities.has(formData.city) ? getCityZones(formData.city) : [];
  const picked = Array.isArray(formData.preferredZones) ? formData.preferredZones : [];

  const setCity = (city) => {
    updateField("city", city);
    updateField("preferredZones", []);
  };

  const submit = (event) => {
    event.preventDefault();
    setChecked(true);
    const first = Object.keys(errors).find((field) => errors[field]);
    if (first) {
      document.getElementById(first)?.focus();
      return;
    }
    onNext();
  };

  return (
    <form className="step" onSubmit={submit} noValidate>
      <Field id="fullName" label={t("Your name", "आपका नाम", "Aapka naam")} hint={t("It goes on your tarp.", "यह आपके तिरपाल पर छपेगा।", "Yeh aapke tirpal par chhapega.")} error={show("fullName")}>
        <input
          id="fullName"
          className="input"
          autoComplete="name"
          value={formData.fullName}
          maxLength={60}
          aria-invalid={Boolean(show("fullName"))}
          aria-describedby="fullName-note"
          onChange={(event) => updateField("fullName", event.target.value)}
        />
      </Field>

      <div className="step-two">
        <Field id="city" label={t("City", "शहर", "Shehar")} error={otherCity ? "" : show("city")}>
          <select
            id="city"
            className="input"
            value={otherCity ? "other" : formData.city}
            aria-invalid={Boolean(show("city"))}
            aria-describedby="city-note"
            onChange={(event) => {
              const other = event.target.value === "other";
              setOtherCity(other);
              setCity(other ? "" : event.target.value);
            }}
          >
            <option value="" disabled>
              {t("Choose", "चुनें", "Chuno")}
            </option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
            <option value="other">{t("Another city", "कोई और शहर", "Koi aur shehar")}</option>
          </select>
        </Field>
        <Field id="age" label={t("Age", "उम्र", "Umar")} error={show("age")}>
          <input
            id="age"
            className="input"
            type="number"
            inputMode="numeric"
            min="18"
            max="65"
            value={formData.age}
            aria-invalid={Boolean(show("age"))}
            aria-describedby="age-note"
            onChange={(event) => updateField("age", event.target.value)}
          />
        </Field>
      </div>

      {otherCity ? (
        <Field id="otherCity" label={t("Which city?", "कौन सा शहर?", "Kaun sa shehar?")} error={show("city")}>
          <input
            id="otherCity"
            className="input"
            autoComplete="address-level2"
            value={formData.city}
            aria-invalid={Boolean(show("city"))}
            aria-describedby="otherCity-note"
            onChange={(event) => setCity(event.target.value)}
          />
        </Field>
      ) : null}

      <Picks
        legend={t("When do you usually ride?", "आप आमतौर पर कब राइड करते हैं?", "Aap usually kab ride karte ho?")}
        name="workPattern"
        isPicked={(id) => formData.workPattern === id}
        onPick={(id) => updateField("workPattern", id)}
        options={[
          { id: "full_time", label: t("Full time", "फुल टाइम", "Full time"), text: t("Most days, long hours", "ज़्यादातर दिन, लंबे घंटे", "Zyadatar din, lambe ghante") },
          { id: "peak_hours", label: t("Rush hours", "रश के समय", "Rush hours"), text: t("Lunch and dinner", "लंच और डिनर", "Lunch aur dinner") },
          { id: "flexible", label: t("When I can", "जब समय मिले", "Jab time mile"), text: t("It changes", "बदलता रहता है", "Badalta rehta hai") },
          { id: "weekends", label: t("Weekends", "वीकेंड", "Weekends"), text: t("Mostly Saturday and Sunday", "ज़्यादातर शनिवार, रविवार", "Zyadatar Saturday, Sunday") },
        ]}
      />

      <Picks
        legend={t("What do you earn in a normal week?", "आम हफ्ते में कितना कमाते हैं?", "Normal hafte mein kitna kamate ho?")}
        name="weeklyEarningsBand"
        isPicked={(id) => formData.weeklyEarningsBand === id}
        onPick={(id) => updateField("weeklyEarningsBand", id)}
        options={[
          { id: "under_6000", label: t("Under ₹6,000", "₹6,000 से कम", "₹6,000 se kam") },
          { id: "6000_10000", label: "₹6,000 – ₹10,000" },
          { id: "10000_15000", label: "₹10,000 – ₹15,000" },
          { id: "above_15000", label: t("Over ₹15,000", "₹15,000 से ज़्यादा", "₹15,000 se zyada") },
        ]}
      />

      {zones.length > 0 ? (
        <Picks
          legend={t("Where do you work most?", "सबसे ज़्यादा कहां काम करते हैं?", "Sabse zyada kahan kaam karte ho?")}
          hint={t("Pick up to two zones. We watch these first.", "दो ज़ोन तक चुनें। हम पहले इन पर नज़र रखते हैं।", "Do zone tak chuno. Hum pehle in par nazar rakhte hain.")}
          type="checkbox"
          name="zones"
          isPicked={(id) => picked.some((zone) => zone.id === id)}
          onPick={(id) => {
            const zone = zones.find((entry) => entry.id === id);
            updateField(
              "preferredZones",
              picked.some((entry) => entry.id === id) ? picked.filter((entry) => entry.id !== id) : [...picked, { id: zone.id, name: zone.name, corridor: zone.corridor }],
            );
          }}
          options={zones.map((zone) => ({
            id: zone.id,
            label: zone.name,
            text: zoneTrouble[zone.disruptionTag] ? t(...zoneTrouble[zone.disruptionTag]) : zone.disruptionTag,
            disabled: picked.length >= 2 && !picked.some((entry) => entry.id === zone.id),
          }))}
        />
      ) : null}

      <button type="submit" className="btn btn-rope btn-lg btn-block">
        {t("Tie the first corner", "पहला कोना बांधें", "Pehla kona baandho")}
      </button>
    </form>
  );
}
