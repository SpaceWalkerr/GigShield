import { useState } from "react";
import { Field, Picks } from "../../components/ui/Field";
import { cityName } from "../../data/cityPlaces";
import { cities, earningsBands, mappedCities, workPatterns } from "../../data/riderCopy";
import { zoneTrouble } from "../../data/zoneCopy";
import { useT } from "../../hooks/useT";
import { updateWorkerProfilePreferences } from "../../services/backend/workerProfileService";
import { getCityZones } from "../../utils/incomeRadar";
import { saveSession } from "../../utils/session";

const backendOn = import.meta.env.VITE_ENABLE_BACKEND_PERSISTENCE === "true";

/** City, hours, earnings and zones. These decide where and when GigShield watches for a rider. */
export default function HowYouWork({ session, setSession }) {
  const t = useT();
  const [draft, setDraft] = useState(() => ({
    city: session?.city || "New Delhi",
    workPattern: session?.workPattern || "peak_hours",
    weeklyEarningsBand: session?.weeklyEarningsBand || "6000_10000",
    preferredZones: Array.isArray(session?.preferredZones) ? session.preferredZones.filter((zone) => zone?.id) : [],
  }));
  const [state, setState] = useState("idle");

  const change = (patch) => {
    setState("idle");
    setDraft((current) => ({ ...current, ...patch }));
  };

  const zones = mappedCities.has(draft.city) ? getCityZones(draft.city) : [];
  const picked = draft.preferredZones;
  const toggleZone = (id) => {
    const zone = zones.find((entry) => entry.id === id);
    change({
      preferredZones: picked.some((entry) => entry.id === id)
        ? picked.filter((entry) => entry.id !== id)
        : [...picked, { id: zone.id, name: zone.name, corridor: zone.corridor }].slice(0, 2),
    });
  };

  const save = async (event) => {
    event.preventDefault();
    setState("saving");

    // Kept on this phone first, so the rest of the app follows straight away.
    // A new city also drops the exact spot saved for the old one.
    const moved = draft.city !== session?.city;
    const next = { ...session, ...draft, ...(moved ? { latitude: undefined, longitude: undefined } : null) };
    saveSession(next);
    setSession?.(next);

    if (!backendOn) {
      setState("saved-here");
      return;
    }
    const result = await updateWorkerProfilePreferences(draft);
    setState(result?.ok ? "saved" : "saved-here-only");
  };

  const cityList = cities.includes(draft.city) ? cities : [draft.city, ...cities];

  return (
    <form className="how" onSubmit={save}>
      <h2 className="t-2">{t("How you work", "आप कैसे काम करते हैं", "Aap kaise kaam karte ho")}</h2>

      <Field id="profile-city" label={t("City", "शहर", "Shehar")} hint={t("Payouts work within 80 km of here.", "भुगतान यहां से 80 किमी के अंदर होता है।", "Payout yahan se 80 km ke andar hota hai.")}>
        <select id="profile-city" className="input" value={draft.city} aria-describedby="profile-city-note" onChange={(event) => change({ city: event.target.value, preferredZones: [] })}>
          {cityList.map((city) => (
            <option key={city} value={city}>
              {cityName(city, t)}
            </option>
          ))}
        </select>
      </Field>

      {zones.length ? (
        <Picks
          legend={t("Your zones", "आपके ज़ोन", "Aapke zones")}
          hint={t(
            "Pick up to two. When one of them stops, your cover starts on its own.",
            "दो तक चुनें। इनमें से कोई बंद हो, तो कवर खुद शुरू होता है।",
            "Do tak chuno. Inmein se koi band ho, toh cover khud shuru hota hai.",
          )}
          name="zones"
          type="checkbox"
          options={zones.map((zone) => ({
            id: zone.id,
            label: zone.name,
            text: t(...(zoneTrouble[zone.disruptionTag] ?? [zone.corridor])),
            disabled: picked.length >= 2 && !picked.some((entry) => entry.id === zone.id),
          }))}
          isPicked={(id) => picked.some((entry) => entry.id === id)}
          onPick={toggleZone}
        />
      ) : null}

      <Picks
        legend={t("When you ride", "आप कब राइड करते हैं", "Aap kab ride karte ho")}
        name="workPattern"
        options={workPatterns.map((entry) => ({ id: entry.id, label: t(...entry.name) }))}
        isPicked={(id) => draft.workPattern === id}
        onPick={(id) => change({ workPattern: id })}
      />

      <Picks
        legend={t("What you make in a week", "एक हफ्ते की कमाई", "Ek hafte ki kamai")}
        name="weeklyEarningsBand"
        options={earningsBands.map((entry) => ({ id: entry.id, label: t(...entry.name) }))}
        isPicked={(id) => draft.weeklyEarningsBand === id}
        onPick={(id) => change({ weeklyEarningsBand: id })}
      />

      <div className="how-save">
        <button type="submit" className="btn btn-rope btn-lg" disabled={state === "saving"}>
          {state === "saving" ? <span className="waiting" aria-hidden="true" /> : null}
          {state === "saving" ? t("Saving", "सेव हो रहा है", "Save ho raha hai") : t("Save changes", "बदलाव सेव करें", "Changes save karo")}
        </button>
        <p role="status" className={state === "saved-here-only" ? "error" : "soft"}>
          {state === "saved" ? t("Saved to your account.", "आपके खाते में सेव हुआ।", "Aapke account mein save hua.") : null}
          {state === "saved-here" ? t("Saved on this device.", "इस डिवाइस में सेव हुआ।", "Is device mein save hua.") : null}
          {state === "saved-here-only"
            ? t(
                "Your account couldn't be reached, so this is only saved on this device. Try again later.",
                "आपके खाते से संपर्क नहीं हुआ, इसलिए यह सिर्फ इस डिवाइस में सेव है। बाद में फिर कोशिश करें।",
                "Aapke account tak nahin pahunch sake, isliye yeh sirf is device mein save hai. Baad mein phir try karo.",
              )
            : null}
        </p>
      </div>
    </form>
  );
}
