import { Link, useLocation } from "react-router-dom";
import { IndianRupee, MapPinned, Umbrella, UserRound } from "lucide-react";
import { CookieByte } from "../ui/icons";
import { isActive } from "./nav";
import { openChat } from "./chatBus";
import { useT } from "../../hooks/useT";

/** Thumb-reach navigation for riders on a phone. */
export default function TabBar() {
  const { pathname } = useLocation();
  const t = useT();

  const tab = (path, Icon, label) => (
    <Link to={path} aria-current={isActive(path, pathname) ? "page" : undefined}>
      <Icon size={23} strokeWidth={2.3} aria-hidden="true" />
      <span>{label}</span>
    </Link>
  );

  return (
    <nav className="tabbar" aria-label={t("Your cover", "आपका कवर", "Aapka cover")}>
      {tab("/dashboard", Umbrella, t("Cover", "कवर", "Cover"))}
      {tab("/payout-history", IndianRupee, t("Payouts", "भुगतान", "Payouts"))}
      <button type="button" onClick={openChat}>
        <CookieByte size={30} />
        <span>{t("Ask", "पूछें", "Pucho")}</span>
      </button>
      {tab("/community-heatmap", MapPinned, t("Map", "मैप", "Map"))}
      {tab("/profile", UserRound, t("Profile", "प्रोफ़ाइल", "Profile"))}
    </nav>
  );
}
