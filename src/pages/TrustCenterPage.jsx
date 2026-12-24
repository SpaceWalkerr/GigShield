import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EyeletRing from "../components/selfie/EyeletRing";
import PageCover from "../components/shell/PageCover";
import { TriggerIcon } from "../components/ui/icons";
import { triggerCopy } from "../data/triggerCopy";
import { cityName } from "../data/cityPlaces";
import { useT } from "../hooks/useT";
import { fetchOperationsInsights } from "../services/backend/operationsInsightsService";
import { formatCurrency } from "../utils/format";
import { fetchPhase3OpsSnapshot } from "../utils/phase3Analytics";
import { ago } from "../utils/when";
import "../components/selfie/selfie.css";
import "./trust/trust.css";

const levelBySeverity = { low: "go", medium: "watch", high: "warn", critical: "stop" };

/** What the payout records say. With no records it says so, and shows no numbers. */
export default function TrustCenterPage() {
  const t = useT();
  const [facts, setFacts] = useState(null);
  const [stops, setStops] = useState([]);
  const [scans, setScans] = useState([]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const snapshot = await fetchPhase3OpsSnapshot();
      if (!alive) return;
      const base = snapshot?.trustMetrics ?? {};
      setFacts({ count: base.payoutCount || 0, success: base.payoutSuccessRatePct || 0, minutes: base.settledCount ? base.medianSettlementMins || 0 : 0, held: base.fraudBlockedAmount || 0 });

      const insights = await fetchOperationsInsights();
      if (!alive || !insights) return;
      const live = insights.trustMetrics ?? {};
      setFacts((current) => ({
        count: current.count,
        success: current.count ? (live.payoutSuccessRatePct ?? current.success) : current.success,
        minutes: live.medianSettlementMins || current.minutes,
        held: live.fraudBlockedAmount || current.held,
      }));
      setStops(insights.recentDisruptions || []);
      setScans(insights.recentAutomationScans || []);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const measured = Boolean(facts?.count);
  const tied = measured ? Math.floor(facts.success / 10) : 0;

  const promises = [
    [
      t("Every payout keeps its trail", "हर भुगतान का पूरा हिसाब", "Har payout ka poora hisaab"),
      t("Each step is saved with its time, from what stopped work to when the money left.", "हर कदम समय के साथ सेव होता है, काम रुकने से पैसा निकलने तक।", "Har kadam time ke saath save hota hai, kaam rukne se paisa nikalne tak."),
      "/payout-history",
      t("See your payouts", "अपने भुगतान देखें", "Apne payouts dekho"),
    ],
    [
      t("Every forecast shows its working", "हर पूर्वानुमान अपना हिसाब दिखाता है", "Har forecast apna hisaab dikhata hai"),
      t("You can open one and see the five signals behind it.", "किसी को भी खोलें और उसके पांच सिग्नल देखें।", "Kisi ko bhi kholo aur uske paanch signals dekho."),
      "/predictive-history",
      t("See your forecasts", "अपने पूर्वानुमान देखें", "Apne forecasts dekho"),
    ],
    [
      t("The limit and the selfie come first", "पहले सीमा और सेल्फी", "Pehle limit aur selfie"),
      t("Nothing is sent until the daily limit and the selfie check both pass.", "रोज़ की सीमा और सेल्फी जांच दोनों पास होने तक कुछ नहीं भेजा जाता।", "Roz ki limit aur selfie check dono pass hone tak kuch nahin bheja jaata."),
      "/fraud-guard",
      t("How checks work", "जांच कैसे होती है", "Check kaise hota hai"),
    ],
  ];

  return (
    <main>
      <PageCover>
        <h1 className="t-1">{t("Check us yourself", "खुद जांच लें", "Khud check kar lo")}</h1>
        <p className="lede">
          {t(
            "How often we pay, how fast, and what we held back. All of it is counted from payout records.",
            "हम कितनी बार भुगतान करते हैं, कितनी जल्दी, और क्या रोका। सब भुगतान के रिकॉर्ड से गिना गया है।",
            "Hum kitni baar pay karte hain, kitni jaldi, aur kya roka. Sab payout records se gina gaya hai.",
          )}
        </p>
      </PageCover>

      <section className="proof" aria-busy={!facts}>
        <div className="wrap">
          <h2 className="t-1">
            {!facts
              ? t("Counting", "गिन रहे हैं", "Gin rahe hain")
              : measured
                ? t(`${facts.success}% of payouts reached the rider`, `${facts.success}% भुगतान राइडर तक पहुंचे`, `${facts.success}% payouts rider tak pahunche`)
                : t("No payouts to count yet", "अभी गिनने को कोई भुगतान नहीं", "Abhi ginne ko koi payout nahin")}
          </h2>
        </div>
        <div className="proof-line">
          <span className="rope" aria-hidden="true" />
          <ol className="wrap" aria-hidden="true">
            {Array.from({ length: 10 }, (_, index) => (
              <li key={index}>
                <span className="knot" data-on={index < tied} style={{ "--i": index }} />
              </li>
            ))}
          </ol>
        </div>
        <p className="wrap soft">
          {measured
            ? t(
                `Counted from ${facts.count} payouts. Each knot is one in ten.`,
                `${facts.count} भुगतानों से गिना गया। हर गांठ दस में से एक है।`,
                `${facts.count} payouts se gina gaya. Har gaanth das mein se ek hai.`,
              )
            : facts
              ? t("The knots get tied as payouts are made.", "भुगतान होने पर गांठें बंधती जाएंगी।", "Payout hone par gaanthein bandhti jayengi.")
              : null}
        </p>
      </section>

      {measured ? (
        <section className="wrap proof-two">
          <div>
            <EyeletRing style={{ "--held": Math.min(1, facts.minutes / 60) }}>
              <p className="proof-time">
                <strong className="display num">{facts.minutes || "–"}</strong>
                {facts.minutes === 1 ? t("minute", "मिनट", "minute") : t("minutes", "मिनट", "minute")}
              </p>
            </EyeletRing>
            <div>
              <h2 className="t-2">{t("How long it takes", "कितना समय लगता है", "Kitna time lagta hai")}</h2>
              <p className="soft">
                {facts.minutes
                  ? t("Half of all payouts arrive in this time or less, selfie included.", "आधे भुगतान इतने या इससे कम समय में पहुंचते हैं, सेल्फी समेत।", "Aadhe payouts itne ya isse kam time mein pahunchte hain, selfie samet.")
                  : t("We need a finished payout to time.", "समय नापने के लिए एक पूरा भुगतान चाहिए।", "Time naapne ke liye ek poora payout chahiye.")}
              </p>
            </div>
          </div>
          <div className="proof-held">
            <p className="display num">{formatCurrency(facts.held)}</p>
            <h2 className="t-2">{t("Held back", "रोका गया", "Roka gaya")}</h2>
            <p className="soft">
              {t("Payouts that stopped because a check or a rule failed.", "वे भुगतान जो किसी जांच या नियम पर रुक गए।", "Woh payouts jo kisi check ya rule par ruk gaye.")}
            </p>
          </div>
        </section>
      ) : null}

      <section className="wrap proof-rules">
        <h2 className="t-1">{t("What never gets skipped", "जो कभी नहीं छूटता", "Jo kabhi nahin chhootta")}</h2>
        <ul className="rows">
          {promises.map(([title, text, to, label]) => (
            <li key={to}>
              <h3 className="t-3">{title}</h3>
              <p className="soft">{text}</p>
              <Link to={to} className="link">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap proof-logs">
        <div>
          <h2 className="t-2">{t("Latest stoppages", "हाल की रुकावटें", "Haal ki rukawatein")}</h2>
          {stops.length ? (
            <ul className="rows">
              {stops.map((item) => (
                <li key={item.id}>
                  <TriggerIcon id={item.triggerKey} size={24} />
                  <span>
                    <strong>{t(...(triggerCopy[item.triggerKey]?.name ?? [item.label]))}</strong>
                    <span className="muted">
                      {cityName(item.city, t)}, {ago(item.createdAt, t)}
                    </span>
                  </span>
                  <span className="level" data-level={levelBySeverity[item.severity] || "watch"}>
                    {item.severity}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="soft">{t("Nothing recorded this week.", "इस हफ्ते कुछ दर्ज नहीं।", "Is hafte kuch record nahin.")}</p>
          )}
        </div>
        <div>
          <h2 className="t-2">{t("Latest weather checks", "हाल की मौसम जांच", "Haal ke mausam checks")}</h2>
          {scans.length ? (
            <ul className="rows">
              {scans.map((item) => {
                const risk = String(item.riskLevel || "medium").toLowerCase();
                return (
                  <li key={item.id}>
                    <span className="level" data-level={{ low: "go", medium: "watch", high: "stop" }[risk]}>
                      {{ low: t("Clear", "साफ", "Clear"), medium: t("Careful", "सावधान", "Careful"), high: t("Stopped work", "काम रुका", "Kaam ruka") }[risk]}
                    </span>
                    <span>
                      <strong>{cityName(item.city, t)}</strong>
                      <span className="muted">
                        {ago(item.assessedAt, t)}, {t(`${item.confidence}% sure`, `${item.confidence}% पक्का`, `${item.confidence}% sure`)}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="soft">{t("Checks are listed here once riders are signed in.", "राइडर के साइन इन होने पर जांच यहां दिखेगी।", "Riders ke sign in hone par checks yahan dikhenge.")}</p>
          )}
        </div>
      </section>
    </main>
  );
}
