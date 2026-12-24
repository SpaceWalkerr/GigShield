import { Link } from "react-router-dom";
import SelfieCheck from "../components/selfie/SelfieCheck";
import PageCover from "../components/shell/PageCover";
import { openChat } from "../components/shell/chatBus";
import { TriggerIcon } from "../components/ui/icons";
import { outcomeFor } from "../data/outcomeCopy";
import { failureFor } from "../data/payoutCopy";
import { triggerCopy } from "../data/triggerCopy";
import { useHydratedSession } from "../hooks/useHydratedSession";
import { useT } from "../hooks/useT";
import { formatCurrency } from "../utils/format";
import PayoutFacts from "./payout/PayoutFacts";
import { usePayout } from "./payout/usePayout";
import "./payout/payout.css";

/** Prove it's you, get the money. */
export default function PayoutPage() {
  const t = useT();
  const { session } = useHydratedSession();
  const city = session?.city || "New Delhi";
  const payout = usePayout({ workerId: session?.workerId, city });
  const { receipt, verification, view, begin, approve, reset, receive, retry, retriesLeft, clear } = payout;

  if (view === "none") {
    return (
      <main>
        <PageCover>
          <h1 className="t-1">{t("Nothing to collect", "लेने के लिए कुछ नहीं", "Lene ke liye kuch nahin")}</h1>
          <p className="lede">
            {t(
              "When something stops your work, the payout shows up here.",
              "जब कुछ आपका काम रोकेगा, भुगतान यहां दिखेगा।",
              "Jab kuch aapka kaam rokega, payout yahan dikhega.",
            )}
          </p>
          <div className="payout-links">
            <Link to="/dashboard#stoppage" className="btn btn-rope btn-lg">
              {t("Something stopped my work", "मेरा काम रुक गया", "Mera kaam ruk gaya")}
            </Link>
            <Link to="/payout-history" className="link">
              {t("Past payouts", "पुराने भुगतान", "Purane payouts")}
            </Link>
          </div>
        </PageCover>
      </main>
    );
  }

  const amount = formatCurrency(receipt.payoutAmount || 0);
  const cause = triggerCopy[receipt.triggerId];
  const causeName = cause ? t(...cause.name) : receipt.triggerLabel || "";
  const blocked = view === "blocked" ? outcomeFor(receipt.status) : null;
  const failure = view === "failed" ? failureFor(receipt.failureReasonCode) : null;
  const checking = ["verify", "ready", "sending"].includes(view);

  return (
    <main>
      <PageCover className={checking ? "payout-cover checking" : "payout-cover"}>
        <div className="payout-title">
          <h1>
            <span className="payout-sum num">{blocked ? t("No payout", "भुगतान नहीं", "Payout nahin") : amount}</span>
            <span className="payout-for">
              <TriggerIcon id={receipt.triggerId} size={30} />
              {t(`for ${causeName.toLowerCase()}`, `${causeName} के लिए`, `${causeName} ke liye`)}
            </span>
          </h1>
        </div>

        {checking ? (
          <SelfieCheck verification={verification} city={city} sending={view === "sending"} onBegin={begin} onApprove={approve} onReset={reset}>
            {view === "ready" || view === "sending" ? (
              <button type="button" className="btn btn-rope btn-lg" onClick={receive} disabled={view === "sending"}>
                {view === "sending" ? <span className="waiting" aria-hidden="true" /> : null}
                {view === "sending" ? t(`Sending ${amount}`, `${amount} भेज रहे हैं`, `${amount} bhej rahe hain`) : t(`Get my ${amount}`, `मेरे ${amount} पाएं`, `Mere ${amount} lo`)}
              </button>
            ) : null}
          </SelfieCheck>
        ) : null}

        {blocked ? (
          <div className="payout-stop">
            <h2 className="t-3">{t(...blocked.title)}</h2>
            <p className="lede">{t(...blocked.text(receipt))}</p>
            <div className="payout-links">
              <Link to="/dashboard" className="btn btn-rope btn-lg">
                {t("Back to my cover", "मेरे कवर पर वापस", "Mere cover par wapas")}
              </Link>
              {receipt.status === "blocked-coverage" ? (
                <Link to="/pricing" className="link">
                  {t("Compare plans", "प्लान की तुलना करें", "Plans compare karo")}
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}

        {failure ? (
          <div className="payout-stop" role="alert">
            <h2 className="t-3">{t(...failure.title)}</h2>
            <p className="lede">{t(...failure.text)}</p>
            <div className="payout-links">
              {retriesLeft > 0 ? (
                <button type="button" className="btn btn-rope btn-lg" onClick={retry}>
                  {t("Try again", "फिर कोशिश करें", "Phir try karo")}
                </button>
              ) : (
                <button type="button" className="btn btn-rope btn-lg" onClick={openChat}>
                  {t("Ask CookieByte", "CookieByte से पूछें", "CookieByte se pucho")}
                </button>
              )}
              {receipt.failureReasonCode === "GEO_MISMATCH" ? (
                <Link to="/profile" className="link">
                  {t("Open my profile", "मेरी प्रोफ़ाइल खोलें", "Meri profile kholo")}
                </Link>
              ) : null}
              <span className="small">
                {retriesLeft === 1
                  ? t("1 try left", "1 मौका बचा", "1 try bacha")
                  : t(`${retriesLeft} tries left`, `${retriesLeft} मौके बचे`, `${retriesLeft} tries bache`)}
              </span>
            </div>
          </div>
        ) : null}

        {view === "done" ? (
          <div className="payout-stop">
            <p className="lede">{t("This one has been paid.", "यह भुगतान हो चुका है।", "Yeh payout ho chuka hai.")}</p>
            <div className="payout-links">
              <Link to="/payout-received" className="btn btn-rope btn-lg">
                {t("See the receipt", "रसीद देखें", "Receipt dekho")}
              </Link>
              <Link to="/dashboard" className="link">
                {t("Back to my cover", "मेरे कवर पर वापस", "Mere cover par wapas")}
              </Link>
            </div>
          </div>
        ) : null}
      </PageCover>

      <section className="wrap page-body payout-body">
        <PayoutFacts receipt={receipt} />
        <div className="payout-links">
          <Link to="/payout-history" className="link">
            {t("All payouts", "सभी भुगतान", "Saare payouts")}
          </Link>
          {view === "sending" ? null : (
            <button type="button" className="link" onClick={clear}>
              {t("Clear this payout", "यह भुगतान हटाएं", "Yeh payout hatao")}
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
