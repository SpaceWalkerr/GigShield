import { Link } from "react-router-dom";
import TarpClose from "../../components/ui/TarpClose";
import { useT } from "../../hooks/useT";

export default function Close() {
  const t = useT();
  return (
    <TarpClose title={t("Get under before the next one.", "अगली बारिश से पहले अंदर आ जाएं।", "Agli baarish se pehle andar aa jao.")}>
      <Link to="/dashboard" className="link">
        {t("Open the demo dashboard", "डेमो डैशबोर्ड खोलें", "Demo dashboard kholo")}
      </Link>
    </TarpClose>
  );
}
