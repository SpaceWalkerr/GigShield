import { postToServer } from "../utils/api";
import { checkRiskOnDevice, scanCitiesOnDevice } from "../utils/riskEngine";

/**
 * Weather, air and risk for one rider: from the server, or worked out in the
 * browser. A server that couldn't read the weather reports "low risk", which
 * isn't the same as good weather, so that answer doesn't count.
 */
export async function checkGigShieldRisk(rider) {
  try {
    const json = await postToServer("/api/automation/risk-check", rider);
    if (json.success && json.data?.liveWeather) return json.data;
  } catch (error) {
    console.info("[Risk] Using this device:", error.message);
  }
  return checkRiskOnDevice(rider);
}

/** The same check for several cities at once, for the operations desk. */
export async function scanCities(cities) {
  try {
    const json = await postToServer("/api/automation/signal-sweep", { cities });
    const scans = json.success ? json.data?.scans?.filter((scan) => scan.weather) : null;
    if (scans?.length) return { ...json.data, scans };
  } catch (error) {
    console.info("[Sweep] Using this device:", error.message);
  }
  return scanCitiesOnDevice(cities);
}
