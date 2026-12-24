import { triggerCopy } from "../../data/triggerCopy";
import { useT } from "../../hooks/useT";
import { onDate } from "../../utils/when";
import { stageOf } from "../../data/payoutCopy";

/** The same few facts wherever a payout is shown in full. */
export default function PayoutFacts({ receipt }) {
  const t = useT();
  const stage = stageOf(receipt.lifecycleStatus);
  const cause = triggerCopy[receipt.triggerId];
  const rows = [
    [t("What for", "किसलिए", "Kis liye"), cause ? t(...cause.name) : receipt.triggerLabel || receipt.triggerId],
    [t("Plan", "प्लान", "Plan"), receipt.planName || receipt.planId],
    [t("Started", "शुरू हुआ", "Shuru hua"), onDate(receipt.createdAt, t, true)],
    receipt.receivedAt ? [t("Paid", "मिला", "Mila"), onDate(receipt.receivedAt, t, true)] : null,
    [t("Payout ID", "भुगतान आईडी", "Payout ID"), receipt.payoutId],
  ].filter((row) => row && row[1]);

  return (
    <dl className="pairs">
      <div>
        <dt>{t("Status", "स्थिति", "Status")}</dt>
        <dd>
          <span className="level" data-level={stage.level}>
            {t(...stage.name)}
          </span>
        </dd>
      </div>
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
