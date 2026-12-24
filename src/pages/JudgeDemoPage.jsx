import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import EyeletRing from "../components/selfie/EyeletRing";
import PageCover from "../components/shell/PageCover";
import { useT } from "../hooks/useT";
import { resetDemo } from "../utils/demo";
import "../components/selfie/selfie.css";
import "./judge/judge.css";

const wholeRun = 60;

const stops = [
  {
    from: 0,
    to: "/product",
    title: ["The problem", "समस्या", "Problem"],
    say: [
      "When it pours, a delivery rider's day stops, and so does the money. GigShield pays for those lost hours.",
      "तेज़ बारिश में डिलीवरी राइडर का दिन रुक जाता है, और कमाई भी। GigShield उन खोए घंटों का पैसा देता है।",
      "Tez baarish mein delivery rider ka din ruk jaata hai, aur kamai bhi. GigShield un khoye ghanton ka paisa deta hai.",
    ],
    open: ["Open How it works", "कैसे काम करता है खोलें", "Kaise kaam karta hai kholo"],
  },
  {
    from: 10,
    to: "/income-radar",
    title: ["Dodge it", "पहले बचो", "Pehle bacho"],
    say: [
      "First we help them avoid it. Income Radar shows where to start and when to leave, before the money drops.",
      "पहले हम बचने में मदद करते हैं। इनकम रडार बताता है कहां से शुरू करें और कब निकलें, कमाई घटने से पहले।",
      "Pehle hum bachne mein madad karte hain. Income Radar batata hai kahan se shuru karein aur kab niklein, kamai ghatne se pehle.",
    ],
    open: ["Open Income Radar", "इनकम रडार खोलें", "Income Radar kholo"],
  },
  {
    from: 24,
    to: "/dashboard#stoppage",
    title: ["Work stops", "काम रुका", "Kaam ruka"],
    say: [
      "Now it rains. There's no claim form. The rule is met, so the payout starts by itself.",
      "अब बारिश हुई। कोई क्लेम फ़ॉर्म नहीं। नियम पूरा हुआ, तो भुगतान खुद शुरू होता है।",
      "Ab baarish hui. Koi claim form nahin. Rule poora hua, toh payout khud shuru hota hai.",
    ],
    open: ["Start a stoppage", "रुकावट शुरू करें", "Rukawat shuru karo"],
  },
  {
    from: 40,
    to: "/payout",
    title: ["Money moves", "पैसा मिला", "Paisa mila"],
    say: [
      "One hand sign shows a real person is there. Three seconds later the money goes out.",
      "एक हाथ का इशारा दिखाता है कि असली इंसान सामने है। तीन सेकंड बाद पैसा निकल जाता है।",
      "Ek hand sign dikhata hai ki asli insaan saamne hai. Teen second baad paisa nikal jaata hai.",
    ],
    open: ["Open the payout", "भुगतान खोलें", "Payout kholo"],
  },
  {
    from: 51,
    to: "/admin-ops",
    title: ["Why it holds", "भरोसा क्यों", "Bharosa kyun"],
    say: [
      "Fixed amounts, daily limits and a full trail. Operations can see and undo every decision.",
      "तय रकम, रोज़ की सीमा और पूरा हिसाब। ऑपरेशन्स हर फैसला देख और बदल सकता है।",
      "Tay rakam, roz ki limit aur poora hisaab. Operations har faisla dekh aur badal sakta hai.",
    ],
    open: ["Open Operations", "ऑपरेशन्स खोलें", "Operations kholo"],
  },
];

/** A pitch you can practise: five stops, one line each, a rope that winds round once a minute. */
export default function JudgeDemoPage({ setSession }) {
  const t = useT();
  const navigate = useNavigate();
  const ring = useRef(null);
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [asking, setAsking] = useState(false);
  const passed = useRef(0);

  useEffect(() => {
    if (!running) return undefined;
    const startedAt = performance.now() - passed.current * 1000;
    let frame = 0;
    const tick = (now) => {
      // the first frame can be stamped a hair before we started
      passed.current = Math.min(wholeRun, Math.max(0, (now - startedAt) / 1000));
      ring.current?.style.setProperty("--held", passed.current / wholeRun);
      setSeconds(Math.floor(passed.current));
      if (passed.current >= wholeRun) {
        setRunning(false);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  const restart = () => {
    passed.current = 0;
    setSeconds(0);
    ring.current?.style.setProperty("--held", 0);
    setRunning(true);
  };

  const started = running || seconds > 0;
  const done = seconds >= wholeRun;
  const now = stops.filter((stop) => seconds >= stop.from).length - 1;
  const ends = (index) => stops[index + 1]?.from ?? wholeRun;

  return (
    <main>
      <PageCover className="judge-cover">
        <div className="judge-top">
          <div>
            <h1 className="t-1">{t("GigShield in 60 seconds", "60 सेकंड में GigShield", "60 second mein GigShield")}</h1>
            {started && !done ? (
              <div className="judge-say" aria-live="polite">
                <h2 className="t-3">{t(...stops[now].title)}</h2>
                <p>{t(...stops[now].say)}</p>
              </div>
            ) : (
              <p className="lede">
                {done
                  ? t("That's the minute. Go again, or open the first stop.", "एक मिनट पूरा हुआ। फिर से करें, या पहला पड़ाव खोलें।", "Ek minute poora hua. Phir se karo, ya pehla stop kholo.")
                  : t("Five stops and one line to say at each. Press start to practise.", "पांच पड़ाव, हर एक पर एक लाइन। अभ्यास के लिए शुरू दबाएं।", "Paanch stops, har ek par ek line. Practice ke liye start dabao.")}
              </p>
            )}
            <div className="judge-do">
              {done || !started ? (
                <button type="button" className="btn btn-rope btn-lg" onClick={restart}>
                  {done ? t("Go again", "फिर से", "Phir se") : t("Start the minute", "मिनट शुरू करें", "Minute shuru karo")}
                </button>
              ) : (
                <>
                  <button type="button" className="btn btn-rope btn-lg" onClick={() => setRunning((current) => !current)}>
                    {running ? t("Pause", "रोकें", "Roko") : t("Carry on", "आगे बढ़ें", "Aage badho")}
                  </button>
                  <button type="button" className="link" onClick={restart}>
                    {t("Start over", "शुरू से", "Shuru se")}
                  </button>
                </>
              )}
              {started && !done ? null : (
                <Link to={stops[0].to} className="link">
                  {t("Open the first stop", "पहला पड़ाव खोलें", "Pehla stop kholo")}
                </Link>
              )}
            </div>
          </div>
          <EyeletRing ref={ring}>
            <p className="judge-clock">
              <strong className="display num">{done ? wholeRun : seconds}</strong>
              {t("seconds", "सेकंड", "second")}
            </p>
          </EyeletRing>
        </div>
      </PageCover>

      <section className="stops">
        <span className="stops-rope" aria-hidden="true" />
        <ol className="wrap">
          {stops.map((stop, index) => (
            <li key={stop.to} data-now={(started && !done && index === now) || undefined}>
              <span className="knot" data-on={started && seconds >= stop.from} aria-hidden="true" />
              <p className="num stops-time">
                {stop.from} – {ends(index)} {t("sec", "सेकंड", "sec")}
              </p>
              <h2 className="t-3">{t(...stop.title)}</h2>
              <p className="soft">{t(...stop.say)}</p>
              <Link to={stop.to} className="btn btn-tarp btn-sm">
                {t(...stop.open)}
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap judge-reset">
        <h2 className="t-2">{t("Before you go on stage", "मंच पर जाने से पहले", "Stage par jaane se pehle")}</h2>
        <p className="lede soft">
          {t(
            "Practice runs leave payouts behind, and the same stoppage can't be started again for two minutes. Reset to begin clean with the demo rider.",
            "अभ्यास के भुगतान बचे रहते हैं, और वही रुकावट दो मिनट तक फिर शुरू नहीं होती। साफ शुरुआत के लिए रीसेट करें।",
            "Practice ke payouts bache rehte hain, aur wahi rukawat do minute tak phir shuru nahin hoti. Saaf shuruaat ke liye reset karo.",
          )}
        </p>
        {asking ? (
          <div className="judge-do" role="alert">
            <p>
              <strong>{t("This clears the rider, payouts, forecasts and messages on this device.", "इस डिवाइस से राइडर, भुगतान, पूर्वानुमान और संदेश हट जाएंगे।", "Is device se rider, payouts, forecasts aur messages hat jayenge.")}</strong>
            </p>
            <button
              type="button"
              className="btn btn-stop"
              onClick={() => {
                setSession?.(resetDemo());
                navigate("/dashboard");
              }}
            >
              {t("Clear and start clean", "हटाएं और नया शुरू करें", "Hatao aur naya shuru karo")}
            </button>
            <button type="button" className="link" onClick={() => setAsking(false)}>
              {t("Keep everything", "सब रहने दें", "Sab rehne do")}
            </button>
          </div>
        ) : (
          <button type="button" className="btn btn-line" onClick={() => setAsking(true)}>
            {t("Reset the demo", "डेमो रीसेट करें", "Demo reset karo")}
          </button>
        )}
      </section>
    </main>
  );
}
