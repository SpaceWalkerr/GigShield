import PageCover from "../../components/shell/PageCover";
import DayStrip from "../../components/ui/DayStrip";
import { useT } from "../../hooks/useT";
import { formatCurrency } from "../../utils/format";
import "./account.css";

/** Form on the left, the plan it opens on the right. */
export default function AccountLayout({ title, text, plan, children }) {
  const t = useT();
  return (
    <main>
      <PageCover>
        <h1 className="t-1">{title}</h1>
        <p className="lede">{text}</p>
      </PageCover>
      <div className="wrap page-body account">
        {children}
        <aside className="slab account-plan">
          <h2 className="t-3">{t(`${plan.name} plan`, `${plan.name} प्लान`, `${plan.name} plan`)}</h2>
          <p className="soft">{t(`From ${formatCurrency(plan.weeklyPremium)} a week.`, `${formatCurrency(plan.weeklyPremium)} प्रति हफ्ते से।`, `${formatCurrency(plan.weeklyPremium)} per hafte se.`)}</p>
          <DayStrip hours={plan.coverageHours} />
        </aside>
      </div>
    </main>
  );
}
