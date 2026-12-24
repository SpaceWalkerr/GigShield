import { useCallback, useEffect, useRef, useState } from "react";
import { placeOf } from "../../data/cityPlaces";
import { weatherCopy } from "../../data/weatherCopy";
import { useT } from "../../hooks/useT";
import { checkGigShieldRisk } from "../../lib/gigshieldApi";
import { saveAutomationAssessmentToBackend } from "../../services/backend/automationAssessmentService";
import { pushNotification } from "../../utils/notifications";

function askForPosition() {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("no-geolocation"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve([coords.latitude, coords.longitude]),
      reject,
      { timeout: 8000, maximumAge: 60000 },
    );
  });
}

/**
 * The outside check: live weather and air for the rider's spot, scored by the
 * risk service (or on this phone when the service is down).
 *
 * It starts from the city centre. The browser's location prompt only appears
 * when the rider asks for it.
 */
export function useLiveCheck({ session, setSession, plan, apps, saved }) {
  const t = useT();
  const city = session?.city || "New Delhi";
  const [state, setState] = useState({ status: "loading", data: null, error: "", place: "city" });
  const [locating, setLocating] = useState(false);
  const [locationOff, setLocationOff] = useState(false);
  const announced = useRef("");
  const latest = useRef(null);
  latest.current = { session, plan, apps, t };

  const [cityLat, cityLon] = placeOf(city);
  const exact = Number.isFinite(session?.latitude) && Number.isFinite(session?.longitude);
  const position = exact ? [session.latitude, session.longitude] : [cityLat, cityLon];
  const [lat, lon] = position;

  const run = useCallback(async () => {
    const now = latest.current;
    setState((current) => ({ ...current, status: "loading", error: "" }));
    try {
      const data = await checkGigShieldRisk({
        workerId: now.session?.workerId || "worker_101",
        workerName: now.session?.name || "Rider",
        phone: now.session?.phone || "",
        email: now.session?.email || "",
        zone: city,
        latitude: lat,
        longitude: lon,
        platform: now.apps[0] || "Swiggy",
        coverageTier: now.plan.name,
        currentPremium: now.plan.weeklyPremium,
        currentRisk: "low",
        activeCoverage: true,
        avgWeeklyClaims: 1,
      });
      const stamped = { ...data, _computedAt: data?._computedAt || new Date().toISOString() };
      setState({ status: "ready", data: stamped, error: "" });
      void saveAutomationAssessmentToBackend(stamped, { city, workerId: now.session?.workerId || null });

      const found = weatherCopy[stamped.lastTrigger || stamped.triggerType];
      if (stamped.riskLevel === "high" && found?.trigger && announced.current !== stamped.lastTrigger) {
        announced.current = stamped.lastTrigger;
        pushNotification({ type: "warning", category: "alerts", quiet: true, title: now.t(...found.title), message: now.t(...found.text) });
      }
    } catch (error) {
      console.warn("[LiveCheck]", error.message);
      setState((current) => ({ ...current, status: current.data ? "ready" : "error", error: error.message }));
    }
  }, [city, lat, lon]);

  useEffect(() => {
    run();
  }, [run]);

  const locate = async () => {
    setLocating(true);
    setLocationOff(false);
    try {
      const [latitude, longitude] = await askForPosition();
      setSession?.((current) => ({ ...current, latitude, longitude }));
    } catch {
      setLocationOff(true);
    } finally {
      setLocating(false);
    }
  };

  // Until the first live reading arrives, show the last one saved on the account
  const data = state.data || saved || null;
  return { ...state, data, position, exact, run, locate, locating, locationOff };
}

/** Which weather story a reading tells. */
export function readingCopy(data) {
  return weatherCopy[data?.lastTrigger || data?.triggerType || "none"] || weatherCopy.none;
}
