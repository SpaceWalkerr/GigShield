/**
 * The outside check, worked out in the browser. It follows the same rules as
 * server.js, so the app behaves the same with or without a server.
 * Weather and air come from Open-Meteo, which is free and needs no key.
 */
import { weatherCopy } from "../data/weatherCopy";

/** WMO weather codes to the words the rules use. */
export function skyFor(code) {
  if (code >= 95) return "thunderstorm";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
  if (code === 45 || code === 48) return "fog";
  if (code >= 1 && code <= 3) return "clouds";
  return "clear";
}

const airSteps = {
  pm2_5: [10, 25, 50, 75],
  pm10: [20, 50, 100, 200],
};

/** Particles in µg/m³ to the 1 to 5 scale OpenWeather uses: 1 is good, 5 is very poor. */
export function airLevel(reading) {
  const levels = Object.entries(airSteps)
    .filter(([name]) => Number.isFinite(reading?.[name]))
    .map(([name, steps]) => 1 + steps.filter((step) => reading[name] >= step).length);
  return levels.length ? Math.max(...levels) : null;
}

async function readJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${new URL(url).host} answered ${response.status}`);
  return response.json();
}

async function readAir(lat, lon) {
  try {
    const json = await readJson(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm2_5,pm10`);
    return airLevel(json.current);
  } catch (error) {
    console.info("[Risk] No air reading:", error.message);
    return null;
  }
}

async function readWeather(lat, lon) {
  const { current } = await readJson(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m",
  );
  if (!Number.isFinite(current?.temperature_2m)) throw new Error("No temperature in the weather reading");
  return {
    temperature: current.temperature_2m,
    feelsLike: current.apparent_temperature ?? current.temperature_2m,
    humidity: current.relative_humidity_2m ?? null,
    condition: skyFor(current.weather_code),
    windSpeed: current.wind_speed_10m ?? 0,
    source: "Open-Meteo",
  };
}

export function scoreRisk({ weather, aqi = null, basePremium = 129 }) {
  let riskLevel         = 'low';
  let riskScore         = 15;
  let triggerType       = 'none';
  let premium           = basePremium;
  let confidence        = 82;
  let explanation       = `Conditions are clear at ${weather?.temperature?.toFixed(1) ?? '–'}°C. Ideal delivery conditions.`;
  let recommendedAction = 'No action needed. Continue your deliveries safely.';
  let nextRiskWindow    = 'Next automated check in 6 hours.';
  let claimStatus       = 'no-claim';
  let earningsProtected = 0;
  const claimId         = null;

  if (!weather) {
    return { riskLevel, riskScore, triggerType, premium, confidence, explanation, recommendedAction, nextRiskWindow, claimStatus, claimId, earningsProtected };
  }

  const { temperature, feelsLike, condition, windSpeed, humidity } = weather;

  const isHeavyRain  = condition.includes('rain') || condition.includes('thunder') || condition.includes('drizzle');
  const isSnow       = condition.includes('snow');
  const isExtHeat    = temperature > 40 || (feelsLike && feelsLike > 42);
  const isHighWind   = windSpeed > 40;
  const isModHeat    = temperature > 35 && temperature <= 40;
  const isBadAir     = aqi != null && aqi >= 4;

  if (isHeavyRain || isSnow) {
    riskLevel         = 'high';
    riskScore         = 92;
    triggerType       = isSnow ? 'snowfall' : 'heavy_rain';
    premium           = Math.round(basePremium * 1.4);
    confidence        = 94;
    explanation       = `${isSnow ? 'Snowfall' : 'Heavy ' + condition} detected (${temperature.toFixed(1)}°C). Road visibility and traction severely impacted.`;
    recommendedAction = 'Auto-claim is eligible now. Consider pausing deliveries until conditions improve.';
    nextRiskWindow    = 'Hazardous conditions active. Re-check in 1–2 hours.';
    claimStatus       = 'auto-generated';
    earningsProtected = 1000;
  } else if (isExtHeat) {
    riskLevel         = 'high';
    riskScore         = 88;
    triggerType       = 'extreme_heat';
    premium           = Math.round(basePremium * 1.35);
    confidence        = 90;
    explanation       = `Extreme heat at ${temperature.toFixed(1)}°C. Exceeds the 40°C safety threshold.`;
    recommendedAction = 'Hydrate every 15 minutes. Auto-claim activated for heat disruption.';
    nextRiskWindow    = `Peak heat window expected between 12:00–16:00 today.`;
    claimStatus       = 'auto-generated';
    earningsProtected = 1000;
  } else if (isBadAir) {
    riskLevel         = 'high';
    riskScore         = 80;
    triggerType       = 'poor_aqi';
    premium           = Math.round(basePremium * 1.3);
    confidence        = 85;
    explanation       = `Air quality is ${aqi === 5 ? 'very poor' : 'poor'} (${aqi}/5). Harmful for extended outdoor activity.`;
    recommendedAction = 'Wear N95 mask. Limit continuous riding to under 30 minutes.';
    nextRiskWindow    = 'AQI tends to improve after evening winds. Re-check at 18:00.';
    claimStatus       = 'auto-generated';
    earningsProtected = 750;
  } else if (isHighWind) {
    riskLevel         = 'medium';
    riskScore         = 60;
    triggerType       = 'high_wind';
    premium           = Math.round(basePremium * 1.25);
    confidence        = 80;
    explanation       = `Wind speed at ${windSpeed.toFixed(1)} km/h. Two-wheeler lateral stability is significantly affected.`;
    recommendedAction = 'Reduce speed on open roads. Payout available if orders are disrupted.';
    nextRiskWindow    = 'Winds expected to ease in the next 3 hours.';
    claimStatus       = 'pending-review';
    earningsProtected = 500;
  } else if (isModHeat) {
    riskLevel         = 'medium';
    riskScore         = 45;
    triggerType       = 'moderate_heat';
    premium           = Math.round(basePremium * 1.15);
    confidence        = 76;
    explanation       = `Temperature at ${temperature.toFixed(1)}°C. Elevated heat — manageable but requires precaution.`;
    recommendedAction = 'Stay hydrated. Take breaks every 45 minutes.';
    nextRiskWindow    = 'Monitor temperature — may escalate to extreme heat by afternoon.';
    claimStatus       = 'no-claim';
    earningsProtected = 0;
  } else if (humidity != null && humidity < 20) {
    riskLevel         = 'medium';
    riskScore         = 35;
    triggerType       = 'low_humidity';
    premium           = Math.round(basePremium * 1.08);
    confidence        = 70;
    explanation       = `Very low humidity (${humidity}%). Increased dehydration and fatigue risk for riders.`;
    recommendedAction = 'Increase water intake. Carry an electrolyte drink.';
    nextRiskWindow    = 'Humidity expected to normalize by evening.';
  }

  return {
    riskLevel, riskScore, triggerType, premium, confidence,
    explanation, recommendedAction, nextRiskWindow,
    claimStatus, claimId, earningsProtected,
  };
}

async function readAndScore({ latitude, longitude, basePremium }) {
  const [weather, aqi] = await Promise.all([readWeather(latitude, longitude), readAir(latitude, longitude)]);
  return { weather, aqi, risk: scoreRisk({ weather, aqi, basePremium }) };
}

/** Throws when there is no weather reading, which means no internet. */
export async function checkRiskOnDevice({ latitude, longitude, currentPremium }) {
  const { weather, aqi, risk } = await readAndScore({ latitude, longitude, basePremium: currentPremium });
  return {
    ...risk,
    lastTrigger: risk.triggerType,
    coverageStatus: "active",
    liveWeather: { ...weather, aqi },
    _computedAt: new Date().toISOString(),
    _source: "device",
  };
}

/** Skips a city that can't be read, and throws when none can. */
export async function scanCitiesOnDevice(cities) {
  const results = await Promise.allSettled(
    cities.map(async ({ name, latitude, longitude }) => {
      const { weather, aqi, risk } = await readAndScore({ latitude, longitude });
      return {
        ...risk,
        city: name,
        latitude,
        longitude,
        weather,
        aqi,
        triggerKey: weatherCopy[risk.triggerType]?.trigger || "",
        severity: risk.riskLevel,
        scannedAt: new Date().toISOString(),
      };
    }),
  );
  const scans = results.filter((result) => result.status === "fulfilled").map((result) => result.value);
  if (scans.length === 0) throw results[0]?.reason || new Error("No cities to check");
  return { scannedAt: new Date().toISOString(), scans };
}
