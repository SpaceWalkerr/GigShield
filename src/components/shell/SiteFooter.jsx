import { Link } from "react-router-dom";
import { Mark } from "../ui/icons";
import { coverLinks, moreLinks, siteLinks } from "./nav";
import { useT } from "../../hooks/useT";

export default function SiteFooter() {
  const t = useT();
  const column = (title, links) => (
    <nav aria-label={title}>
      <h2>{title}</h2>
      <ul>
        {links.map((item) => (
          <li key={item.path}>
            <Link to={item.path}>{t(...item.label)}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <footer className="footer tarp on-tarp">
      <div className="footer-rope" aria-hidden="true" />
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-about">
            <Link to="/" className="nav-logo">
              <Mark size={40} />
              <span>GigShield</span>
            </Link>
            <p>
              {t(
                "Weekly cover for lost delivery income. It does not pay for health, life, accidents or vehicle repair.",
                "डिलीवरी की खोई हुई कमाई के लिए हफ्ते भर का कवर। सेहत, जीवन, दुर्घटना या गाड़ी की मरम्मत इसमें शामिल नहीं है।",
                "Delivery ki khoyi kamai ke liye weekly cover. Health, life, accident ya gaadi ki repair ismein shamil nahin hai.",
              )}
            </p>
            <p>
              {t(
                "This is a working demo. Payouts here are simulated and no real money moves.",
                "यह एक चालू डेमो है। यहां भुगतान नकली हैं, असली पैसा नहीं जाता।",
                "Yeh ek working demo hai. Yahan payouts simulated hain, asli paisa nahin jaata.",
              )}
            </p>
          </div>
          {column(t("GigShield", "GigShield", "GigShield"), siteLinks)}
          {column(t("Your cover", "आपका कवर", "Aapka cover"), coverLinks)}
          {column(t("Behind the scenes", "पर्दे के पीछे", "Parde ke peeche"), moreLinks)}
        </div>
      </div>
    </footer>
  );
}
