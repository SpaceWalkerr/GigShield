import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageCover from "../components/shell/PageCover";
import { useT } from "../hooks/useT";
import { getCommunityHeatmap } from "../utils/communityHeatmap";
import "./community/community.css";

const skyWords = [
  [70, ["Work is stopping", "काम रुक रहा है", "Kaam ruk raha hai"]],
  [50, ["Patchy", "रुक-रुक कर", "Ruk-ruk kar"]],
  [0, ["Mostly clear", "ज़्यादातर साफ", "Zyadatar saaf"]],
];

/** One long monsoon sky, cut into cities. Darker and wetter means more work is stopping there. */
export default function CommunityHeatmapPage() {
  const t = useT();
  const [data, setData] = useState(null);
  const [picked, setPicked] = useState("");

  useEffect(() => {
    let alive = true;
    getCommunityHeatmap({ limit: 500 }).then((next) => {
      if (alive) setData(next);
    });
    return () => {
      alive = false;
    };
  }, []);

  const rows = data ? [...data.rows].sort((a, b) => b.disruptionScore - a.disruptionScore).slice(0, 8) : [];
  const open = rows.find((row) => row.city === picked) || rows[0];
  const word = (score) => t(...skyWords.find(([from]) => score >= from)[1]);

  return (
    <main>
      <PageCover>
        <h1 className="t-1">{t("What riders are seeing", "राइडर क्या देख रहे हैं", "Riders kya dekh rahe hain")}</h1>
        <p className="lede">
          {t(
            "One sky, cut into cities. The darker it is, the more work is stopping there.",
            "एक आसमान, शहरों में बंटा। जितना काला, वहां उतना ज़्यादा काम रुक रहा है।",
            "Ek aasmaan, shehron mein banta hua. Jitna kaala, wahan utna zyada kaam ruk raha hai.",
          )}
        </p>
      </PageCover>

      <section className="skies under-hem" aria-label={t("Cities", "शहर", "Shehar")} aria-busy={!data}>
        {data ? (
          <ol>
            {rows.map((row) => {
              const dark = Math.min(1, Math.max(0, (row.disruptionScore - 25) / 60));
              const isOpen = row === open;
              return (
                <li key={row.city} data-open={isOpen || undefined} style={{ "--dark": dark.toFixed(2) }}>
                  <span className="skies-sky" aria-hidden="true" />
                  <span className="rainfall" aria-hidden="true" />
                  <button type="button" aria-expanded={isOpen} onClick={() => setPicked(row.city)}>
                    <span className="display">{row.city}</span>
                    <strong className="num">{row.disruptionScore}%</strong>
                  </button>
                  <div className="skies-more" aria-hidden={!isOpen}>
                    <p>{word(row.disruptionScore)}</p>
                    <dl>
                      <div>
                        <dt>{t("Got paid for it", "भुगतान मिला", "Payout mila")}</dt>
                        <dd className="num">{row.payoutActivity}%</dd>
                      </div>
                      <div>
                        <dt>{t("How busy it is", "कितनी हलचल", "Kitni halchal")}</dt>
                        <dd className="num">{row.trustPulse}%</dd>
                      </div>
                      <div>
                        <dt>{t("Reports", "रिपोर्ट", "Reports")}</dt>
                        <dd className="num">{row.reports}</dd>
                      </div>
                    </dl>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="skies-wait" role="status">
            <span className="waiting" aria-hidden="true" />
            {t("Looking at the sky", "आसमान देख रहे हैं", "Aasmaan dekh rahe hain")}
          </p>
        )}
      </section>

      <div className="wrap page-body skies-body">
        {data ? (
          <p className="soft">
            {data.source === "live"
              ? t("From forecasts riders have run on GigShield.", "GigShield पर राइडर के किए पूर्वानुमानों से।", "GigShield par riders ke kiye forecasts se.")
              : t("These are sample numbers, not live reports.", "ये नमूना आंकड़े हैं, लाइव रिपोर्ट नहीं।", "Yeh sample numbers hain, live reports nahin.")}{" "}
            {rows.some((row) => row.own)
              ? t(
                  `${rows.find((row) => row.own).city} uses your own forecasts.`,
                  `${rows.find((row) => row.own).city} में आपके अपने पूर्वानुमान हैं।`,
                  `${rows.find((row) => row.own).city} mein aapke apne forecasts hain.`,
                )
              : null}
          </p>
        ) : null}
        <div className="skies-next">
          <h2 className="t-1">{t("See it street by street", "गली-गली देखें", "Gali-gali dekho")}</h2>
          <p className="lede soft">
            {t(
              "Income Radar shows which part of your city to start in, and which to leave.",
              "इनकम रडार बताता है कि शहर के किस हिस्से से शुरू करें और कहां से निकलें।",
              "Income Radar batata hai ki shehar ke kis hisse se shuru karein aur kahan se niklein.",
            )}
          </p>
          <Link to="/income-radar" className="btn btn-tarp btn-lg">
            {t("Open Income Radar", "इनकम रडार खोलें", "Income Radar kholo")}
          </Link>
        </div>
      </div>
    </main>
  );
}
