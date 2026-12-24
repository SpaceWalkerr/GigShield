import { useState } from "react";
import { Link } from "react-router-dom";
import PageCover from "../components/shell/PageCover";
import { TriggerIcon } from "../components/ui/icons";
import { triggerCopy } from "../data/triggerCopy";
import { useT } from "../hooks/useT";
import { formatCurrency } from "../utils/format";
import { downloadReceiptJson, downloadReceiptPdf, getPayoutReceipt } from "../utils/payoutReceipt";
import Soundbox from "./payout/Soundbox";
import "./payout/payout.css";

/** The money is in. Say it out loud, print it, move on. */
export default function PayoutReceivedPage() {
  const t = useT();
  const [receipt] = useState(getPayoutReceipt);
  const [popupBlocked, setPopupBlocked] = useState(false);

  if (!receipt?.receivedAt) {
    return (
      <main>
        <PageCover>
          <h1 className="t-1">{t("No payout received yet", "अभी कोई भुगतान नहीं मिला", "Abhi koi payout nahin mila")}</h1>
          <p className="lede">
            {t("Your latest receipt shows up here once a payout is done.", "भुगतान पूरा होते ही रसीद यहां दिखेगी।", "Payout poora hote hi receipt yahan dikhegi.")}
          </p>
          <div className="got-links">
            <Link to="/dashboard" className="btn btn-rope btn-lg">
              {t("Go to my cover", "मेरे कवर पर जाएं", "Mere cover par jao")}
            </Link>
            <Link to="/payout-history" className="link">
              {t("Past payouts", "पुराने भुगतान", "Purane payouts")}
            </Link>
          </div>
        </PageCover>
      </main>
    );
  }

  const cause = triggerCopy[receipt.triggerId];
  const causeName = cause ? t(...cause.name) : receipt.triggerLabel || "";

  return (
    <main>
      <PageCover className="got-cover">
        <div className="got">
          <div>
            <h1>
              <span className="payout-sum num">{formatCurrency(receipt.payoutAmount || 0)}</span>
              <span className="payout-for">
                <TriggerIcon id={receipt.triggerId} size={30} />
                {t(`paid for ${causeName.toLowerCase()}`, `${causeName} के लिए मिले`, `${causeName} ke liye mile`)}
              </span>
            </h1>
            <p className="lede">
              {t(
                "This is a demo, so no real money moved.",
                "यह एक डेमो है, इसलिए असली पैसा नहीं भेजा गया।",
                "Yeh ek demo hai, isliye asli paisa nahin bheja gaya.",
              )}
            </p>
            <div className="got-links">
              <Link to="/dashboard" className="btn btn-rope btn-lg">
                {t("Back to my cover", "मेरे कवर पर वापस", "Mere cover par wapas")}
              </Link>
              <Link to="/payout-history" className="link">
                {t("All payouts", "सभी भुगतान", "Saare payouts")}
              </Link>
            </div>
          </div>
          <Soundbox receipt={receipt} />
        </div>
      </PageCover>

      <section className="wrap page-body got-body">
        <h2 className="t-3">{t("Keep a copy", "एक कॉपी रखें", "Ek copy rakho")}</h2>
        <div className="got-links">
          <button type="button" className="btn btn-tarp" onClick={() => setPopupBlocked(!downloadReceiptPdf(receipt))}>
            {t("Print or save as PDF", "प्रिंट करें या PDF बनाएं", "Print karo ya PDF banao")}
          </button>
          <button type="button" className="link" onClick={() => downloadReceiptJson(receipt)}>
            {t("Download the data", "डेटा डाउनलोड करें", "Data download karo")}
          </button>
        </div>
        {popupBlocked ? (
          <p className="error" role="alert">
            {t(
              "Your browser blocked the receipt window. Allow pop-ups for this site, then try again.",
              "ब्राउज़र ने रसीद की विंडो रोक दी। इस साइट के लिए पॉप-अप चालू करें, फिर कोशिश करें।",
              "Browser ne receipt window rok di. Is site ke liye pop-ups allow karo, phir try karo.",
            )}
          </p>
        ) : null}
      </section>
    </main>
  );
}
