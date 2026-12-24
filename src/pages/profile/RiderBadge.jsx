import Rider from "../../components/scene/Rider";
import { Mark } from "../../components/ui/icons";
import { cityName } from "../../data/cityPlaces";
import { useT } from "../../hooks/useT";

/** The rider's own ID card, hanging from the green rope. */
export default function RiderBadge({ name, riderId, city, planName }) {
  const t = useT();
  return (
    <div className="badge-hang">
      <span className="badge-rope rope-v" aria-hidden="true" />
      <span className="badge-rope rope-v" aria-hidden="true" />
      <span className="badge-clip" aria-hidden="true" />
      <div className="badge on-paper">
        <div className="badge-top">
          <Mark size={30} />
          <span className="display">GigShield</span>
          <i aria-hidden="true" />
        </div>
        <div className="badge-photo" aria-hidden="true">
          <Rider parked />
        </div>
        <p className="badge-name display">{name}</p>
        <dl>
          <div>
            <dt>{t("Rider ID", "राइडर आईडी", "Rider ID")}</dt>
            <dd>{riderId}</dd>
          </div>
          <div>
            <dt>{t("City", "शहर", "Shehar")}</dt>
            <dd>{cityName(city, t)}</dd>
          </div>
          <div>
            <dt>{t("Plan", "प्लान", "Plan")}</dt>
            <dd>{planName}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
