import { useEffect, useMemo, useRef, useState } from "react";
import { TriggerIcon } from "../../components/ui/icons";
import PlanSwitch from "../../components/ui/PlanSwitch";
import planDetails from "../../data/planDetails.json";
import triggerEvents from "../../data/triggerEvents.json";
import { useOnScreen } from "../../hooks/useMotion";
import { useT } from "../../hooks/useT";
import { formatCurrency } from "../../utils/format";
import { getPayoutForTrigger } from "../../utils/payout";

/* A made-up week for a rider on two apps. Payouts are not made up: they come
   from the same function the dashboard uses. */
const week = [
  { day: ["Mon", "सोम", "Som"], full: ["Monday", "सोमवार", "Monday"], usual: 1180, earned: 1180 },
  { day: ["Tue", "मंगल", "Mangal"], full: ["Tuesday", "मंगलवार", "Tuesday"], usual: 1200, earned: 480, trigger: "heavy-rain" },
  { day: ["Wed", "बुध", "Budh"], full: ["Wednesday", "बुधवार", "Wednesday"], usual: 1220, earned: 1220 },
  { day: ["Thu", "गुरु", "Guru"], full: ["Thursday", "गुरुवार", "Thursday"], usual: 1150, earned: 520, trigger: "aqi-spike" },
  { day: ["Fri", "शुक्र", "Shukra"], full: ["Friday", "शुक्रवार", "Friday"], usual: 1300, earned: 560, trigger: "platform-outage" },
  { day: ["Sat", "शनि", "Shani"], full: ["Saturday", "शनिवार", "Saturday"], usual: 1460, earned: 1460 },
  { day: ["Sun", "रवि", "Ravi"], full: ["Sunday", "रविवार", "Sunday"], usual: 1340, earned: 1340 },
];
const tallest = Math.max(...week.map((entry) => entry.usual));
const earnedTotal = week.reduce((sum, entry) => sum + entry.earned, 0);

const story = {
  "heavy-rain": ["heavy rain from 6 to 9 pm", "शाम 6 से 9 बजे तेज़ बारिश", "shaam 6 se 9 baje tez baarish"],
  "aqi-spike": ["air too dirty to ride", "हवा इतनी खराब कि राइड मुश्किल", "hawa itni kharab ki ride mushkil"],
  "platform-outage": ["the app stopped sending orders", "ऐप ने ऑर्डर भेजना बंद किया", "app ne orders bhejna band kiya"],
};

export default function WeekUnderCover() {
  const t = useT();
  const stage = useRef(null);
  const seen = useOnScreen(stage, { once: true, threshold: 0.45 });
  const [planId, setPlanId] = useState("standard");
  const [pulled, setPulled] = useState(null);
  const [dragging, setDragging] = useState(false);

  // Until the rider touches it, the tarp pulls itself over the first bad day.
  const edge = pulled ?? (seen ? 3 : 0.55);

  const plan = planDetails.find((entry) => entry.id === planId);
  const payouts = useMemo(
    () => week.map((entry) => (entry.trigger ? getPayoutForTrigger(triggerEvents, entry.trigger, planId).payoutAmount : 0)),
    [planId],
  );
  const covered = (index) => edge >= index + 0.62;
  const paid = payouts.reduce((sum, amount, index) => (covered(index) ? sum + amount : sum), 0);
  const cost = edge > 0.05 ? plan.weeklyPremium : 0;

  const toEdge = (clientX) => {
    const columns = stage.current.querySelector(".week-days").getBoundingClientRect();
    return Math.min(7, Math.max(0, ((clientX - columns.left) / columns.width) * 7));
  };

  useEffect(() => {
    if (!dragging) return undefined;
    const move = (event) => setPulled(toEdge(event.clientX));
    const end = () => setDragging(false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
  }, [dragging]);

  const onKeyDown = (event) => {
    const now = Math.round(edge);
    const next = { ArrowRight: now + 1, ArrowUp: now + 1, ArrowLeft: now - 1, ArrowDown: now - 1, Home: 0, End: 7 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setPulled(Math.min(7, Math.max(0, next)));
  };

  const whole = Math.round(edge);
  const valueText =
    whole === 0
      ? t("Nothing covered", "कुछ भी कवर नहीं", "Kuch bhi cover nahin")
      : t(`Covered to ${week[whole - 1].full[0]}`, `${week[whole - 1].full[1]} तक कवर`, `${week[whole - 1].full[2]} tak cover`);

  return (
    <section id="week" className="week">
      <div className="wrap week-head">
        <div>
          <h2 className="t-1">{t("Pull the cover over a bad week", "खराब हफ्ते पर कवर खींचिए", "Kharab hafte par cover kheencho")}</h2>
          <p className="lede">
            {t(
              "One rider, two apps, three bad days. Drag the tarp across and watch the lost money come back.",
              "एक राइडर, दो ऐप, तीन खराब दिन। तिरपाल खींचें और खोया पैसा लौटते देखें।",
              "Ek rider, do apps, teen kharab din. Tirpal kheencho aur khoya paisa wapas aate dekho.",
            )}
          </p>
        </div>
        <PlanSwitch value={planId} onChange={setPlanId} />
      </div>

      <div
        ref={stage}
        className="week-stage"
        data-dragging={dragging || undefined}
        style={{ "--f": edge / 7 }}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          setPulled(toEdge(event.clientX));
          setDragging(true);
        }}
      >
        <div className="week-sky sky" aria-hidden="true" />
        <div className="week-weather week-cols" aria-hidden="true">
          {week.map((entry) => (
            <div key={entry.day[0]} data-weather={entry.trigger}>
              {entry.trigger === "heavy-rain" ? <span className="rainfall" /> : null}
              {entry.trigger ? <TriggerIcon id={entry.trigger} size={34} /> : null}
            </div>
          ))}
        </div>
        <div className="week-shade" aria-hidden="true" />
        <div className="week-road" aria-hidden="true" />

        <ol className="week-days week-cols">
          {week.map((entry, index) => {
            const lost = entry.usual - entry.earned;
            const back = payouts[index];
            const isCovered = covered(index);
            return (
              <li key={entry.day[0]} data-covered={isCovered || undefined}>
                <span className="sr-only">
                  {t(...entry.full)}: {t("earned", "कमाई", "kamai")} {formatCurrency(entry.earned)}
                  {lost ? `, ${t("lost", "नुकसान", "nuksaan")} ${formatCurrency(lost)}` : ""}
                  {lost && isCovered ? `, ${t("cover paid", "कवर से मिला", "cover se mila")} ${formatCurrency(back)}` : ""}
                </span>
                <div className="week-bar" aria-hidden="true" style={{ "--earned": entry.earned / tallest, "--lost": lost / tallest, "--back": back / tallest }}>
                  {lost ? <span className="week-lost" /> : null}
                  {lost ? <span className="week-back num">+{back}</span> : null}
                  <span className="week-earned num">{entry.earned.toLocaleString("en-IN")}</span>
                </div>
                <span className="week-day" aria-hidden="true">
                  {t(...entry.day)}
                </span>
              </li>
            );
          })}
        </ol>

        <div className="week-awning" aria-hidden="true">
          <div className="week-cloth" />
        </div>
        <div className="week-rope rope" aria-hidden="true" />
        <div className="week-awning" aria-hidden="true">
          <div className="week-rings" />
        </div>
        <div
          className="week-handle"
          role="slider"
          tabIndex={0}
          aria-label={t("Pull the cover", "कवर खींचें", "Cover kheencho")}
          aria-valuemin={0}
          aria-valuemax={7}
          aria-valuenow={whole}
          aria-valuetext={valueText}
          onKeyDown={onKeyDown}
        >
          <span aria-hidden="true">{t("Pull", "खींचें", "Kheencho")}</span>
        </div>
      </div>

      <div className="wrap">
        <dl className="week-sum">
          <div>
            <dt>{t("Earned", "कमाया", "Kamaya")}</dt>
            <dd>{formatCurrency(earnedTotal)}</dd>
          </div>
          <div data-sign="+">
            <dt>{t("Cover paid back", "कवर से लौटा", "Cover se wapas")}</dt>
            <dd>
              <output>{formatCurrency(paid)}</output>
            </dd>
          </div>
          <div data-sign="−">
            <dt>{t(`${plan.name} plan`, `${plan.name} प्लान`, `${plan.name} plan`)}</dt>
            <dd>{formatCurrency(cost)}</dd>
          </div>
          <div data-sign="=">
            <dt>{t("The week ends at", "हफ्ते का कुल", "Hafte ka total")}</dt>
            <dd>{formatCurrency(earnedTotal + paid - cost)}</dd>
          </div>
        </dl>

        <ul className="week-why">
          {week.map((entry, index) =>
            entry.trigger ? (
              <li key={entry.trigger}>
                <TriggerIcon id={entry.trigger} size={22} />
                <span>
                  <strong>{t(...entry.full)}</strong>, {t(...story[entry.trigger])}.{" "}
                  {t(
                    `Lost ${formatCurrency(entry.usual - entry.earned)}, cover pays ${formatCurrency(payouts[index])}.`,
                    `${formatCurrency(entry.usual - entry.earned)} का नुकसान, कवर देता है ${formatCurrency(payouts[index])}।`,
                    `${formatCurrency(entry.usual - entry.earned)} ka nuksaan, cover deta hai ${formatCurrency(payouts[index])}.`,
                  )}
                </span>
              </li>
            ) : null,
          )}
        </ul>
        <p className="small muted">
          {t(
            "The rider's earnings are an example. The cover amounts are the real ones for each plan.",
            "राइडर की कमाई एक उदाहरण है। कवर की रकम हर प्लान की असली रकम है।",
            "Rider ki kamai ek example hai. Cover ki rakam har plan ki asli rakam hai.",
          )}
        </p>
      </div>
    </section>
  );
}
