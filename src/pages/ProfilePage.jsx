import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PageCover from "../components/shell/PageCover";
import planDetails from "../data/planDetails.json";
import { useT } from "../hooks/useT";
import { getPayoutHistory, hydratePayoutHistory } from "../utils/payoutReceipt";
import { getPredictiveAssessments, hydratePredictiveAssessments } from "../utils/predictiveSafetyNet";
import { computeReputationProfile } from "../utils/reputation";
import HowYouWork from "./profile/HowYouWork";
import Messages from "./profile/Messages";
import RiderBadge from "./profile/RiderBadge";
import "./profile/profile.css";

const tierCopy = {
  Gold: {
    name: ["Gold", "गोल्ड", "Gold"],
    text: ["You finish what you start. Keep it up to stay here.", "आप हर भुगतान पूरा करते हैं। ऐसे ही रहें।", "Aap har payout poora karte ho. Aise hi raho."],
  },
  Silver: {
    name: ["Silver", "सिल्वर", "Silver"],
    text: ["Pass a few more selfie checks to reach Gold.", "गोल्ड तक पहुंचने के लिए कुछ और सेल्फी जांच पास करें।", "Gold tak pahunchne ke liye kuch aur selfie check pass karo."],
  },
  Bronze: {
    name: ["Bronze", "ब्रॉन्ज़", "Bronze"],
    text: ["Finish your open payouts this week to reach Silver.", "सिल्वर तक पहुंचने के लिए इस हफ्ते बाकी भुगतान पूरे करें।", "Silver tak pahunchne ke liye is hafte baaki payouts poore karo."],
  },
};

export default function ProfilePage({ session, setSession }) {
  const t = useT();
  const [records, setRecords] = useState(() => ({ payouts: getPayoutHistory(), forecasts: getPredictiveAssessments({ limit: 100 }) }));

  useEffect(() => {
    let alive = true;
    Promise.all([hydratePayoutHistory({ limit: 100 }), hydratePredictiveAssessments({ workerId: session?.workerId, limit: 100 })]).then(([payouts, forecasts]) => {
      if (alive) setRecords({ payouts, forecasts });
    });
    return () => {
      alive = false;
    };
  }, [session?.workerId]);

  const standing = useMemo(() => computeReputationProfile({ payoutHistory: records.payouts, predictiveHistory: records.forecasts }), [records]);
  const tier = tierCopy[standing.tier];
  const plan = planDetails.find((entry) => entry.id === session?.selectedPlanId) ?? planDetails[0];
  const name = session?.name || "Rider";
  const contact = [session?.phone, session?.email].filter(Boolean).join(", ");

  return (
    <main>
      <PageCover className="profile-cover">
        <div className="profile-top">
          <div>
            <h1 className="t-1">{name}</h1>
            <p className="lede">{contact || t("No phone or email saved.", "कोई फ़ोन या ईमेल सेव नहीं है।", "Koi phone ya email save nahin hai.")}</p>
            {session?.mode === "direct" ? (
              <p className="profile-sample">
                {t("This is a sample rider.", "यह एक नमूना राइडर है।", "Yeh ek sample rider hai.")}{" "}
                <Link to="/get-protected">{t("Get covered to make it yours", "अपना बनाने के लिए कवर लें", "Apna banane ke liye cover lo")}</Link>
              </p>
            ) : null}
            <div className="profile-links">
              <Link to="/dashboard" className="btn btn-rope">
                {t("My cover", "मेरा कवर", "Mera cover")}
              </Link>
              <Link to="/dashboard?tab=plan" className="link">
                {t("Change apps or plan", "ऐप या प्लान बदलें", "Apps ya plan badlo")}
              </Link>
            </div>
          </div>
          <RiderBadge name={name} riderId={session?.workerId || "–"} city={session?.city || "New Delhi"} planName={plan.name} />
        </div>
      </PageCover>

      <div className="wrap page-body profile-body">
        <HowYouWork key={session?.workerId} session={session} setSession={setSession} />

        <div className="profile-side">
          <section className="slab standing">
            <h2 className="t-3">{t("Your standing", "आपका भरोसा स्तर", "Aapka standing")}</h2>
            <p className="standing-score">
              <span className="t-1 display">{t(...tier.name)}</span>
              <span className="num">{t(`${standing.score} out of 100`, `100 में से ${standing.score}`, `100 mein se ${standing.score}`)}</span>
            </p>
            <div className="standing-scale" style={{ "--at": `${standing.score}%` }} aria-hidden="true">
              <i />
            </div>
            <div className="standing-bands small" aria-hidden="true">
              <span>{t(...tierCopy.Bronze.name)}</span>
              <span>{t(...tierCopy.Silver.name)}</span>
              <span>{t(...tierCopy.Gold.name)}</span>
            </div>
            {records.payouts.length ? (
              <>
                <p className="soft">{t(...tier.text)}</p>
                <dl className="pairs">
                  <div>
                    <dt>{t("Payouts finished", "पूरे हुए भुगतान", "Poore hue payouts")}</dt>
                    <dd>{standing.settlementRatePct}%</dd>
                  </div>
                  {records.forecasts.length ? (
                    <div>
                      <dt>{t("Forecasts that reached the line", "सीमा तक पहुंचे पूर्वानुमान", "Line tak pahunche forecasts")}</dt>
                      <dd>{standing.predictiveSuccessRatePct}%</dd>
                    </div>
                  ) : null}
                </dl>
              </>
            ) : (
              <p className="soft">
                {t("Everyone starts here. It moves once you've had a payout.", "सब यहीं से शुरू करते हैं। पहले भुगतान के बाद यह बदलता है।", "Sab yahin se shuru karte hain. Pehle payout ke baad yeh badalta hai.")}
              </p>
            )}
          </section>
          <Messages />
        </div>
      </div>
    </main>
  );
}
