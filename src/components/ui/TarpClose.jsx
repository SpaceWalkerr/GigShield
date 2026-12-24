import { Link } from "react-router-dom";
import { useT } from "../../hooks/useT";

/** The last thing on a public page: one line, one rope to pull. */
export default function TarpClose({ title, to = "/get-protected", label, children }) {
  const t = useT();
  return (
    <section className="close tarp tarp-soft on-tarp">
      <div className="wrap">
        <h2 className="t-hero">{title}</h2>
        <div className="close-end">
          <Link to={to} className="btn btn-rope btn-lg btn-tag">
            <span className="eyelet" aria-hidden="true" />
            {label || t("Get covered", "कवर लें", "Cover lo")}
          </Link>
          {children}
        </div>
      </div>
    </section>
  );
}
