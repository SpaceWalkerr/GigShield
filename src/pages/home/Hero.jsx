import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { mountTarpHero } from "../../cover/mountTarpHero";
import { NoCover } from "../../components/shell/PageCover";
import { useReducedMotion } from "../../hooks/useMotion";
import { useT } from "../../hooks/useT";

export default function Hero() {
  const t = useT();
  const still = useReducedMotion();
  const track = useRef(null);
  const stage = useRef(null);
  const slot = useRef(null);
  const canvas = useRef(null);

  useEffect(
    () =>
      mountTarpHero({
        canvas: canvas.current,
        stage: stage.current,
        slot: slot.current,
        track: track.current,
        still,
      }),
    [still],
  );

  return (
    <section ref={track} className="hero">
      <NoCover />
      <div ref={stage} className="hero-stage">
        <div className="hero-sky sky" aria-hidden="true" />
        <div className="hero-light" aria-hidden="true" />

        <h1 className="hero-title">
          <span className="hero-rain">{t("When it rains,", "बारिश हुई?", "Baarish hui?")} </span>
          <span ref={slot} className="hero-slot" aria-hidden="true" />
          <span className="hero-paid">{t("you still get paid.", "पैसा आया।", "Paisa aaya.")}</span>
        </h1>

        <div className="hero-foot">
          <p className="lede">
            {t(
              "Weekly income cover for delivery riders. When rain, heat, bad air or an app outage stops your shift, GigShield pays for the lost hours.",
              "डिलीवरी राइडर्स के लिए हफ्ते भर का कमाई कवर। बारिश, लू, खराब हवा या ऐप बंद होने से शिफ्ट रुके, तो खोए घंटों का पैसा GigShield देता है।",
              "Delivery riders ke liye hafte bhar ka kamai cover. Baarish, garmi, kharab hawa ya app band hone se shift ruke, toh khoye ghanton ka paisa GigShield deta hai.",
            )}
          </p>
          <div className="hero-actions">
            <Link to="/get-protected" className="btn btn-rope btn-lg btn-tag">
              <span className="eyelet" aria-hidden="true" />
              {t("Get covered from ₹79 a week", "₹79 हफ्ते से कवर लें", "₹79 hafte se cover lo")}
            </Link>
            <a href="#week" className="link">
              {t("See a week under cover", "कवर वाला हफ्ता देखें", "Cover wala hafta dekho")}
            </a>
          </div>
        </div>

        <p className="hero-under display" aria-hidden="true">
          {t(
            "Out there, a wet evening costs you the evening. Under here, it pays ₹280 to ₹620.",
            "बाहर, भीगी शाम की कमाई गई। यहां, उसी शाम के ₹280 से ₹620 मिलते हैं।",
            "Bahar, bheegi shaam ki kamai gayi. Yahan, usi shaam ke ₹280 se ₹620 milte hain.",
          )}
        </p>

        <canvas ref={canvas} className="hero-canvas" aria-hidden="true" />

        <p className="hero-hint small" aria-hidden="true">
          {t("Tap the tarp to tip the water off", "पानी गिराने के लिए तिरपाल पर टैप करें", "Paani girane ke liye tirpal par tap karo")}
        </p>
      </div>
    </section>
  );
}
