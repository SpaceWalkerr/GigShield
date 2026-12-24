import { afterEach, describe, expect, it, vi } from "vitest";
import { airLevel, checkRiskOnDevice, scanCitiesOnDevice, scoreRisk, skyFor } from "./riskEngine";

const mild = { temperature: 22, feelsLike: 22, humidity: 60, condition: "clear", windSpeed: 6 };

/** Answers like Open-Meteo does. `down` lists what should fail. */
function openMeteo({ code = 0, temperature = 22.8, pm25 = 99, down = [] } = {}) {
  return vi.fn(async (url) => {
    const { host, searchParams } = new URL(url);
    if (down.includes(host) || down.includes(searchParams.get("latitude"))) return { ok: false, status: 503 };
    const current = host.startsWith("air")
      ? { pm2_5: pm25, pm10: 40 }
      : { temperature_2m: temperature, apparent_temperature: temperature + 1, relative_humidity_2m: 66, weather_code: code, wind_speed_10m: 6 };
    return { ok: true, status: 200, json: async () => ({ current }) };
  });
}

afterEach(() => vi.unstubAllGlobals());

describe("reading the sky", () => {
  it("counts showers as rain, not as clear sky", () => {
    expect([61, 65, 80, 81, 82].map(skyFor)).toEqual(["rain", "rain", "rain", "rain", "rain"]);
    expect([0, 2, 45, 75, 86, 95].map(skyFor)).toEqual(["clear", "clouds", "fog", "snow", "snow", "thunderstorm"]);
  });

  it("puts particles on the 1 to 5 scale and keeps the worse of the two", () => {
    expect([5, 10, 27.9, 61.2, 99].map((pm2_5) => airLevel({ pm2_5 }))).toEqual([1, 2, 3, 4, 5]);
    expect(airLevel({ pm2_5: 5, pm10: 112.5 })).toBe(4);
    expect(airLevel({})).toBeNull();
    expect(airLevel(undefined)).toBeNull();
  });
});

describe("scoring", () => {
  it("stops work for bad air, and lets rain come first", () => {
    expect(scoreRisk({ weather: mild, aqi: 5 })).toMatchObject({ riskLevel: "high", triggerType: "poor_aqi" });
    expect(scoreRisk({ weather: mild, aqi: 3 })).toMatchObject({ riskLevel: "low", triggerType: "none" });
    expect(scoreRisk({ weather: { ...mild, condition: "rain" }, aqi: 5 }).triggerType).toBe("heavy_rain");
  });
});

describe("checking without a server", () => {
  it("reads weather and air together", async () => {
    vi.stubGlobal("fetch", openMeteo());
    const result = await checkRiskOnDevice({ latitude: 28.6, longitude: 77.2, currentPremium: 129 });
    expect(result).toMatchObject({ riskLevel: "high", lastTrigger: "poor_aqi", liveWeather: { temperature: 22.8, condition: "clear", aqi: 5 } });
  });

  it("still shows the weather when the air reading fails", async () => {
    vi.stubGlobal("fetch", openMeteo({ code: 81, down: ["air-quality-api.open-meteo.com"] }));
    const result = await checkRiskOnDevice({ latitude: 19, longitude: 72.8, currentPremium: 129 });
    expect(result).toMatchObject({ lastTrigger: "heavy_rain", liveWeather: { condition: "rain", aqi: null } });
  });

  it("says so when there is no weather at all", async () => {
    vi.stubGlobal("fetch", openMeteo({ down: ["api.open-meteo.com"] }));
    await expect(checkRiskOnDevice({ latitude: 19, longitude: 72.8 })).rejects.toThrow("api.open-meteo.com answered 503");
  });

  it("scans the cities it can reach", async () => {
    const cities = [
      { name: "New Delhi", latitude: 28.6, longitude: 77.2 },
      { name: "Mumbai", latitude: 19, longitude: 72.8 },
    ];
    vi.stubGlobal("fetch", openMeteo({ down: ["19"] }));
    const { scans } = await scanCitiesOnDevice(cities);
    expect(scans).toHaveLength(1);
    expect(scans[0]).toMatchObject({ city: "New Delhi", triggerKey: "aqi-spike", severity: "high", aqi: 5 });

    vi.stubGlobal("fetch", openMeteo({ down: ["19", "28.6"] }));
    await expect(scanCitiesOnDevice(cities)).rejects.toThrow();
  });
});
