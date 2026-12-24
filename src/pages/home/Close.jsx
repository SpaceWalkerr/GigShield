import { Link } from "react-router-dom";
import { useT } from "../../hooks/useT";

export default function Close() {
  const t = useT();
  return (
    <section className="close tarp tarp-soft on-tarp">
      <div className="wrap">
        <h2 className="t-hero">{t("Get under before the next one.", "अगली बारिश से पहले अंदर आ जाएं।", "Agli baarish se pehle andar aa jao.")}</h2>
        <div className="close-end">
          <Link to="/get-protected" className="btn btn-rope btn-lg btn-tag">
            <span className="eyelet" aria-hidden="true" />
            {t("Get covered", "कवर लें", "Cover lo")}
          </Link>
          <Link to="/dashboard" className="link">
            {t("Open the demo dashboard", "डेमो डैशबोर्ड खोलें", "Demo dashboard kholo")}
          </Link>
        </div>
      </div>
    </section>
  );
}
