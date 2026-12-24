import planDetails from "../../data/planDetails.json";
import { useT } from "../../hooks/useT";
import { formatCurrency } from "../../utils/format";

/** Basic, Standard or Pro, with the weekly price on each. */
export default function PlanSwitch({ value, onChange, className = "" }) {
  const t = useT();
  return (
    <div className={`seg plan-switch ${className}`} role="group" aria-label={t("Plan", "प्लान", "Plan")}>
      {planDetails.map((plan) => (
        <button key={plan.id} type="button" aria-pressed={plan.id === value} onClick={() => onChange(plan.id)}>
          <span>{plan.name}</span>
          <small className="num">{formatCurrency(plan.weeklyPremium)}</small>
        </button>
      ))}
    </div>
  );
}
