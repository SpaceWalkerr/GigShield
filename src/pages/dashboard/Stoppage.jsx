import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Sheet from "../../components/ui/Sheet";
import TriggerRail from "../../components/ui/TriggerRail";
import { outcomeFor } from "../../data/outcomeCopy";
import { triggerCopy } from "../../data/triggerCopy";
import triggerEvents from "../../data/triggerEvents.json";
import { useT } from "../../hooks/useT";
import { formatCurrency } from "../../utils/format";

/** Pick what stopped you, see what it pays, start the payout or ask how likely it is. */
export default function Stoppage({ dash, start }) {
  const t = useT();
  const { plan, dailyCap, paidTodayAmount, outcome, busyTrigger, runCheck, runForecast } = dash;
  const known = triggerEvents.some((event) => event.id === start);
  const [picked, setPicked] = useState(known ? start : "heavy-rain");
  const box = useRef(null);

  const { hash } = useLocation();
  const jump = known || hash === "#stoppage";

  // Arriving from another page to start a payout
  useEffect(() => {
    if (!jump) return undefined;
    const id = window.setTimeout(() => box.current?.scrollIntoView({ block: "start" }), 350);
    return () => window.clearTimeout(id);
  }, [jump]);

  const event = triggerEvents.find((entry) => entry.id === picked);
  const copy = triggerCopy[picked];
  const base = event.payoutByPlan[plan.id];
  const left = Math.max(0, dailyCap - paidTodayAmount);
  const pays = Math.min(base, left);
  const result = outcome?.triggerId === picked ? outcome : null;
  const story = result ? outcomeFor(result.status) : null;
  const busy = busyTrigger === picked;

  return (
    <section id="stoppage" ref={box} className="stoppage">
      <div className="wrap">
        <h2 className="t-1">{t("What stopped you?", "काम किसने रोका?", "Kaam kisne roka?")}</h2>
        <p className="lede soft">
          {t(
            "GigShield watches for all seven on its own. Pick one here to see exactly what your plan does.",
            "GigShield इन सातों पर खुद नज़र रखता है। एक चुनें और देखें आपका प्लान क्या करता है।",
            "GigShield in saaton par khud nazar rakhta hai. Ek chuno aur dekho aapka plan kya karta hai.",
          )}
        </p>
      </div>

      <div className="wrap stoppage-rail">
        <TriggerRail value={picked} onChange={setPicked} label={t("What stopped you", "काम किसने रोका", "Kaam kisne roka")} />
      </div>

      <div className="wrap stoppage-stage">
        <Sheet className="stoppage-sheet">
          <div className="stoppage-what">
            <h3 className="t-2">{t(...copy.name)}</h3>
            <p>{t(...copy.when)}</p>
          </div>
          <p className="stoppage-pays">
            <span className="display num">{formatCurrency(pays)}</span>
            {pays < base
              ? t("left in today's limit", "आज की सीमा में बचे", "aaj ki limit mein bache")
              : t(`on your ${plan.name} plan`, `आपके ${plan.name} प्लान पर`, `aapke ${plan.name} plan par`)}
          </p>
          <div className="stoppage-do">
            <button type="button" className="btn btn-rope btn-lg" onClick={() => runCheck(picked)}>
              {t("Start the payout", "भुगतान शुरू करें", "Payout shuru karo")}
            </button>
            <button type="button" className="btn btn-line btn-lg" onClick={() => runForecast(picked)} disabled={busy}>
              {busy ? <span className="waiting" aria-hidden="true" /> : null}
              {t("How likely is it?", "कितनी संभावना है?", "Kitna chance hai?")}
            </button>
          </div>
        </Sheet>

        <div aria-live="polite">
          {result ? (
            <div className="note stoppage-result" data-level={story.level}>
              <div>
                <p className="level t-4">{t(...story.title)}</p>
                <p>{t(...story.text(result))}</p>
                {String(result.status).startsWith("predictive") ? (
                  <Link to="/predictive-history" className="link">
                    {t("See past forecasts", "पुराने पूर्वानुमान देखें", "Purane forecasts dekho")}
                  </Link>
                ) : null}
                {result.status === "blocked-coverage" ? (
                  <Link to="/pricing" className="link">
                    {t("Compare plans", "प्लान की तुलना करें", "Plans compare karo")}
                  </Link>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
