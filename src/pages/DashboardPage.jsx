import { lazy, Suspense } from "react";
import { Link, useSearchParams } from "react-router-dom";
import IncomeRadarPanel from "../components/IncomeRadarPanel";
import Tabs from "../components/ui/Tabs";
import { useT } from "../hooks/useT";
import CoverNow from "./dashboard/CoverNow";
import ForecastTab from "./dashboard/ForecastTab";
import NearbyTab from "./dashboard/NearbyTab";
import OutsideNow from "./dashboard/OutsideNow";
import PlanTab from "./dashboard/PlanTab";
import Stoppage from "./dashboard/Stoppage";
import TrustTab from "./dashboard/TrustTab";
import WeekOnRope from "./dashboard/WeekOnRope";
import { useDashboard } from "./dashboard/useDashboard";
import { useLiveCheck } from "./dashboard/useLiveCheck";
import "./dashboard/dashboard.css";

const RainMap = lazy(() => import("./dashboard/RainMap"));

/** The rider's own page: cover now, weather outside, start a payout, the week, then the rest. */
export default function DashboardPage({ session, setSession }) {
  const t = useT();
  const [params, setParams] = useSearchParams();
  const dash = useDashboard({ session, setSession });
  const live = useLiveCheck({ session, setSession, plan: dash.plan, apps: dash.apps, saved: dash.assessment });

  const openTab = (id) => {
    const next = new URLSearchParams(params);
    next.delete("trigger");
    next.set("tab", id);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const tabs = [
    {
      id: "radar",
      label: t("Where to ride", "कहां राइड करें", "Kahan ride karein"),
      body: (
        <>
          <IncomeRadarPanel radar={dash.radar} className="radar-in-tab" />
          <p className="tab-foot small muted">
            {t("Sample scores on a drawn map.", "चित्र वाले मैप पर नमूना स्कोर।", "Drawn map par sample scores.")}{" "}
            <Link to="/income-radar">{t("See tomorrow too", "कल का भी देखें", "Kal ka bhi dekho")}</Link>
          </p>
        </>
      ),
    },
    {
      id: "map",
      label: t("Rain map", "बारिश का मैप", "Baarish map"),
      body: (
        <Suspense fallback={<i className="skel rain-map-box" />}>
          <RainMap live={live} city={dash.city} />
        </Suspense>
      ),
    },
    { id: "forecast", label: t("Forecasts", "पूर्वानुमान", "Forecasts"), body: <ForecastTab dash={dash} /> },
    { id: "plan", label: t("Plan and apps", "प्लान और ऐप", "Plan aur apps"), body: <PlanTab dash={dash} /> },
    { id: "trust", label: t("Trust check", "भरोसे की जांच", "Trust check"), body: <TrustTab dash={dash} /> },
    { id: "nearby", label: t("Nearby", "आसपास", "Aaspaas"), body: <NearbyTab dash={dash} /> },
  ];

  const more = [
    ["/community-heatmap", t("Community map", "राइडर मैप", "Community map"), t("What riders near you are reporting", "पास के राइडर क्या बता रहे हैं", "Paas ke riders kya bata rahe hain")],
    ["/team-protection", t("Team cover", "टीम कवर", "Team cover"), t("Ride with friends and pay less each", "दोस्तों के साथ जुड़ें, हर एक का खर्च कम", "Doston ke saath judo, har ek ka kharcha kam")],
    ["/trust-center", t("Trust centre", "भरोसा केंद्र", "Trust centre"), t("How often we pay, and how fast", "हम कितनी बार और कितनी जल्दी भुगतान करते हैं", "Hum kitni baar aur kitni jaldi pay karte hain")],
  ];

  return (
    <main className="dash">
      <CoverNow session={session} dash={dash} />
      <OutsideNow live={live} city={dash.city} plan={dash.plan} onClaim={dash.runCheck} />
      {session?.mode === "direct" ? (
        <p className="wrap dash-sample">
          {t(
            `This is a sample rider, ${session.name}.`,
            `यह एक नमूना राइडर है, ${session.name}।`,
            `Yeh ek sample rider hai, ${session.name}.`,
          )}{" "}
          <Link to="/get-protected">{t("Get covered to make it yours", "अपना बनाने के लिए कवर लें", "Apna banane ke liye cover lo")}</Link>
        </p>
      ) : null}

      <Stoppage dash={dash} start={params.get("trigger")} />
      <WeekOnRope week={dash.week} dailyCap={dash.dailyCap} total={dash.paidThisWeek} />

      <section className="wrap dash-more">
        <h2 className="t-1">{t("More about your cover", "आपके कवर की और जानकारी", "Aapke cover ki aur jaankari")}</h2>
        <Tabs tabs={tabs} value={params.get("tab") || "radar"} onChange={openTab} label={t("More about your cover", "आपके कवर की और जानकारी", "Aapke cover ki aur jaankari")} />
      </section>

      <section className="wrap dash-links">
        <ul className="rows">
          {more.map(([to, name, text]) => (
            <li key={to}>
              <Link to={to}>
                <strong className="t-3 display">{name}</strong>
                <span className="soft">{text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
