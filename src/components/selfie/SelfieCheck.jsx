import { useCallback, useRef, useState } from "react";
import { cityName } from "../../data/cityPlaces";
import { useT } from "../../hooks/useT";
import { getCurrentLocation, getCurrentWeather } from "../../utils/selfieVerification";
import EyeletRing from "./EyeletRing";
import HandSign from "./HandSign";
import { gestureByKey, holdMs } from "./gestures";
import { useHandCheck } from "./useHandCheck";
import "./selfie.css";

/**
 * One tap opens the camera. Hold the sign for three seconds, then we check
 * where you are, and the payout unlocks. No other steps.
 */
export default function SelfieCheck({ verification, city, sending = false, onBegin, onApprove, onReset, children }) {
  const t = useT();
  const town = cityName(city, t);
  const ring = useRef(null);
  const [photo, setPhoto] = useState("");
  const [placing, setPlacing] = useState(false);
  const [placeOff, setPlaceOff] = useState(false);
  const passed = verification.status === "verified";
  const sign = verification.gestureKey;
  const name = sign ? t(...gestureByKey[sign].name) : "";

  const onTick = useCallback((part) => ring.current?.style.setProperty("--held", part), []);

  const finish = async (shot) => {
    setPlacing(true);
    setPlaceOff(false);
    const spot = await getCurrentLocation();
    if (!spot.ok) {
      setPlacing(false);
      setPlaceOff(true);
      return;
    }
    const sky = await getCurrentWeather({ lat: spot.coords.lat, lon: spot.coords.lon });
    setPlacing(false);
    onApprove({
      gesture: verification.gesture,
      gestureKey: sign,
      detectedGesture: gestureByKey[sign].name[0],
      handHoldMs: holdMs,
      selfieDataUrl: shot,
      location: spot.coords,
      locationError: "",
      weather: sky.weather,
      weatherError: sky.ok ? "" : sky.error,
      verifiedClientAt: new Date().toISOString(),
    });
  };

  const { videoRef, stage, problem, seen, start, reset } = useHandCheck({
    sign,
    onTick,
    onHeld: ({ photo: shot }) => {
      setPhoto(shot);
      finish(shot);
    },
  });

  const begin = () => {
    setPhoto("");
    setPlaceOff(false);
    ring.current?.style.setProperty("--held", 0);
    onBegin();
    start();
  };

  const again = () => {
    reset();
    setPhoto("");
    setPlaceOff(false);
    ring.current?.style.setProperty("--held", 0);
    onReset();
  };

  const problems = {
    denied: t(
      "The camera is blocked. Allow it in your browser's settings for this site, then try again.",
      "कैमरा बंद है। ब्राउज़र की सेटिंग में इस साइट के लिए कैमरा चालू करें, फिर कोशिश करें।",
      "Camera blocked hai. Browser settings mein is site ke liye camera allow karo, phir try karo.",
    ),
    missing: t(
      "No camera found. Open this page on a phone or laptop with a front camera.",
      "कैमरा नहीं मिला। सामने कैमरे वाले फ़ोन या लैपटॉप पर यह पेज खोलें।",
      "Camera nahin mila. Front camera wale phone ya laptop par yeh page kholo.",
    ),
    detector: t(
      "The hand check couldn't load. Check your internet, then try again in Chrome.",
      "हाथ की जांच लोड नहीं हुई। इंटरनेट देखें, फिर Chrome में कोशिश करें।",
      "Hand check load nahin hua. Internet check karo, phir Chrome mein try karo.",
    ),
  };

  const cameraOn = ["opening", "loading", "looking"].includes(stage);
  const wrongSign = stage === "looking" && seen && seen !== sign;

  const line = passed
    ? t("Check passed. Your payout is unlocked.", "जांच पूरी हुई। आपका भुगतान खुल गया।", "Check pass ho gaya. Aapka payout unlock hai.")
    : placing
      ? t(`Checking you're near ${town}. Allow location if asked.`, `देख रहे हैं कि आप ${town} के पास हैं। पूछे तो लोकेशन की अनुमति दें।`, `Dekh rahe hain ki aap ${town} ke paas ho. Poochhe toh location allow karo.`)
      : stage === "opening"
        ? t("Allow the camera when your browser asks.", "ब्राउज़र पूछे तो कैमरे की अनुमति दें।", "Browser poochhe toh camera allow karo.")
        : stage === "loading"
          ? t("Getting the hand check ready.", "हाथ की जांच तैयार हो रही है।", "Hand check taiyaar ho raha hai.")
          : stage === "looking"
            ? wrongSign
              ? t(`That looks like ${gestureByKey[seen].name[0]}. We need ${name}.`, `यह ${gestureByKey[seen].name[1]} लग रहा है। हमें ${name} चाहिए।`, `Yeh ${gestureByKey[seen].name[2]} lag raha hai. Humein ${name} chahiye.`)
              : t(`Show ${name} and hold still for 3 seconds.`, `${name} दिखाएं और 3 सेकंड स्थिर रखें।`, `${name} dikhao aur 3 second steady rakho.`)
            : t(
                `Copy one hand sign for 3 seconds, and we'll check you're in ${town}. The photo stays on this phone and isn't saved.`,
                `3 सेकंड तक एक हाथ का इशारा दिखाएं, और हम देखेंगे कि आप ${town} में हैं। फ़ोटो इसी फ़ोन में रहती है, सेव नहीं होती।`,
                `3 second tak ek hand sign dikhao, aur hum dekhenge ki aap ${town} mein ho. Photo isi phone mein rehti hai, save nahin hoti.`,
              );

  return (
    <div className="selfie">
      <EyeletRing ref={ring} data-passed={passed || undefined} style={{ "--held": passed ? 1 : undefined }}>
        {photo ? <img src={photo} alt={t("Your selfie", "आपकी सेल्फी", "Aapki selfie")} /> : null}
        <video ref={videoRef} autoPlay playsInline muted hidden={!cameraOn} aria-label={t("Your camera", "आपका कैमरा", "Aapka camera")} />
        {photo || cameraOn ? null : <HandSign sign={sign || "open_palm"} className="ring-hand" />}
        {stage === "opening" || stage === "loading" || placing ? <span className="ring-wait waiting" aria-hidden="true" /> : null}
      </EyeletRing>

      {cameraOn && sign ? (
        <figure className="selfie-sign">
          <HandSign sign={sign} />
          <figcaption className="sr-only">{name}</figcaption>
        </figure>
      ) : null}

      <div className="selfie-say">
        <p className="lede" aria-live="polite">
          {line}
        </p>
        {problem ? (
          <p className="note" data-level="stop" role="alert">
            {problems[problem]}
          </p>
        ) : null}
        {placeOff ? (
          <p className="note" data-level="warn" role="alert">
            {t(
              `We couldn't see where you are. Allow location for this site so we can check you're near ${town}.`,
              `हमें आपकी जगह नहीं दिखी। इस साइट को लोकेशन की अनुमति दें ताकि हम देख सकें कि आप ${town} के पास हैं।`,
              `Humein aapki jagah nahin dikhi. Is site ko location allow karo taaki hum dekh sakein ki aap ${town} ke paas ho.`,
            )}
          </p>
        ) : null}

        <div className="selfie-do">
          {passed ? null : placeOff ? (
            <button type="button" className="btn btn-rope btn-lg" onClick={() => finish(photo)} disabled={placing}>
              {t("Check my location", "मेरी लोकेशन जांचें", "Meri location check karo")}
            </button>
          ) : cameraOn || placing ? null : (
            <button type="button" className="btn btn-rope btn-lg" onClick={begin}>
              {problem ? t("Try the camera again", "कैमरा फिर खोलें", "Camera phir kholo") : t("Open the camera", "कैमरा खोलें", "Camera kholo")}
            </button>
          )}
          {children}
          {cameraOn && !placing ? (
            <button type="button" className="btn btn-line" onClick={() => onBegin(sign)}>
              {t("Give me another sign", "दूसरा इशारा दें", "Doosra sign do")}
            </button>
          ) : null}
          {(cameraOn || placeOff || passed) && !sending ? (
            <button type="button" className="link" onClick={again}>
              {passed ? t("Do it again", "फिर से करें", "Phir se karo") : t("Stop", "रोकें", "Roko")}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
