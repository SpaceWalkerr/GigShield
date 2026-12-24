import { useEffect, useMemo, useState } from "react";
import L from "leaflet";
import { LocateFixed } from "lucide-react";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { cityName } from "../../data/cityPlaces";
import { useT } from "../../hooks/useT";

const rainKey = import.meta.env.VITE_OPENWEATHER_API_KEY;

function Follow({ position: [lat, lon] }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lon], map.getZoom());
  }, [map, lat, lon]);
  return null;
}

/** Real streets around the rider, with live rain on top when a weather key is set. */
export default function RainMap({ live, city }) {
  const t = useT();
  const { position, exact, locate, locating } = live;
  const pin = useMemo(() => L.divIcon({ className: "map-pin", html: "<i></i>", iconSize: [28, 40], iconAnchor: [14, 38] }), []);
  const [tilesOff, setTilesOff] = useState(false);
  const place = exact ? t("You are here", "आप यहां हैं", "Aap yahan ho") : cityName(city, t);

  return (
    <div className="rain-map">
      <MapContainer center={position} zoom={12} scrollWheelZoom={false} className="rain-map-box">
        <Follow position={position} />
        <TileLayer eventHandlers={{ tileerror: () => setTilesOff(true), tileload: () => setTilesOff(false) }} attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {rainKey ? <TileLayer opacity={0.6} url={`https://tile.openweathermap.org/map/precipitation_new/{z}/{x}/{y}.png?appid=${rainKey}`} /> : null}
        <Marker position={position} icon={pin} alt={place} title={place} />
      </MapContainer>
      {tilesOff ? (
        <p className="note rain-map-off" role="status" data-level="watch">
          {t("The streets couldn't load. Check your internet.", "सड़कें लोड नहीं हुईं। इंटरनेट जांचें।", "Sadkein load nahin hui. Internet check karo.")}
        </p>
      ) : null}
      <div className="rain-map-foot">
        <p className="soft">
          {rainKey
            ? t("Blue shows where it's raining now.", "नीला रंग बताता है कि अभी बारिश कहां है।", "Neela rang batata hai ki abhi baarish kahan hai.")
            : t(
                "Streets around you. Live rain shows here once a weather key is added to the app.",
                "आपके आसपास की सड़कें। ऐप में मौसम की key जुड़ने पर यहां लाइव बारिश दिखेगी।",
                "Aapke aaspaas ki sadkein. App mein weather key judne par yahan live baarish dikhegi.",
              )}
        </p>
        <button type="button" className="btn btn-line btn-sm" onClick={locate} disabled={locating}>
          <LocateFixed size={18} aria-hidden="true" />
          {locating ? t("Finding you", "आपको ढूंढ रहे हैं", "Aapko dhoond rahe hain") : t("Use my location", "मेरी लोकेशन लें", "Meri location lo")}
        </button>
      </div>
    </div>
  );
}
