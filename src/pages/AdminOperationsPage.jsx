import { useSearchParams } from "react-router-dom";
import PageCover from "../components/shell/PageCover";
import Tabs from "../components/ui/Tabs";
import { useHydratedSession } from "../hooks/useHydratedSession";
import { useT } from "../hooks/useT";
import { timeOf } from "../utils/when";
import Health from "./admin/Health";
import Logs from "./admin/Logs";
import Queue from "./admin/Queue";
import Sweeps from "./admin/Sweeps";
import { useOperations } from "./admin/useOperations";
import "./admin/admin.css";

/** The desk behind the app: decide, sweep, measure, look back. */
export default function AdminOperationsPage() {
  const t = useT();
  const { session } = useHydratedSession();
  const [params, setParams] = useSearchParams();
  const ops = useOperations({ session });
  const waiting = ops.queue.length + ops.teams.length;
  const running = ops.sweep.status === "running";

  const tabs = [
    {
      id: "queue",
      label: (
        <>
          {t("To decide", "फैसला बाकी", "Faisla baaki")} {waiting ? <span className="count-pill num">{waiting}</span> : null}
        </>
      ),
      body: <Queue ops={ops} />,
    },
    { id: "sweeps", label: t("Live sweeps", "लाइव जांच", "Live sweeps"), body: <Sweeps ops={ops} /> },
    { id: "health", label: t("How it's going", "कैसा चल रहा है", "Kaisa chal raha hai"), body: <Health ops={ops} /> },
    { id: "logs", label: t("Logs", "रिकॉर्ड", "Logs"), body: <Logs ops={ops} /> },
  ];

  return (
    <main>
      <PageCover>
        <div className="ops-top">
          <div>
            <h1 className="t-1">
              {waiting === 0
                ? t("Nothing needs you", "अभी कोई फैसला बाकी नहीं", "Abhi koi faisla baaki nahin")
                : waiting === 1
                  ? t("1 thing needs you", "1 फैसला बाकी है", "1 faisla baaki hai")
                  : t(`${waiting} things need you`, `${waiting} फैसले बाकी हैं`, `${waiting} faisle baaki hain`)}
            </h1>
            <p className="lede">
              {t("Operations for this demo. Payouts here are simulated.", "इस डेमो का ऑपरेशन्स डेस्क। भुगतान नकली हैं।", "Is demo ka operations desk. Payouts simulated hain.")}
            </p>
          </div>
          <div className="ops-sweep">
            <button type="button" className="btn btn-rope btn-lg" onClick={() => ops.runSweep(true)} disabled={running}>
              {running ? <span className="waiting" aria-hidden="true" /> : null}
              {running ? t("Checking the cities", "शहर जांच रहे हैं", "Shehar check ho rahe hain") : t("Check the cities now", "अभी शहर जांचें", "Abhi shehar check karo")}
            </button>
            <p className="small">
              {ops.sweep.scannedAt
                ? t(`Last checked at ${timeOf(ops.sweep.scannedAt)}`, `पिछली जांच ${timeOf(ops.sweep.scannedAt)} पर`, `Pichla check ${timeOf(ops.sweep.scannedAt)} par`)
                : t("Not checked since you opened this page", "यह पेज खोलने के बाद जांच नहीं हुई", "Yeh page kholne ke baad check nahin hua")}
            </p>
          </div>
        </div>
      </PageCover>

      <div className="wrap page-body ops">
        <Tabs
          tabs={tabs}
          value={params.get("tab") || "queue"}
          onChange={(id) => setParams({ tab: id }, { replace: true, preventScrollReset: true })}
          label={t("Operations", "ऑपरेशन्स", "Operations")}
        />
      </div>
    </main>
  );
}
