import { Link } from "react-router-dom";
import fraudScores from "../../data/fraudScores.json";
import { useT } from "../../hooks/useT";
import { requiresVerification } from "../../utils/fraud";

const personas = [
  ["normal", ["A usual week", "आम हफ्ता", "Normal hafta"]],
  ["suspicious", ["Looks unusual", "कुछ अजीब लगा", "Kuch ajeeb laga"]],
];

/** The score that decides whether a payout needs a selfie first. */
export default function TrustTab({ dash }) {
  const t = useT();
  const { persona, setPersona, riskLevel } = dash;
  const { score } = fraudScores[persona];
  const needsSelfie = requiresVerification(riskLevel);

  return (
    <div className="tab-split">
      <div>
        <h3 className="t-2">
          {needsSelfie
            ? t("We'll ask for a selfie first", "पहले सेल्फी मांगी जाएगी", "Pehle selfie maangi jayegi")
            : t("Your payouts go straight through", "आपका भुगतान सीधे जाएगा", "Aapka payout seedha jayega")}
        </h3>
        <p className="soft">
          {needsSelfie
            ? t(
                "Something about this account looks unusual, so a selfie check keeps your money from going to someone else.",
                "इस खाते में कुछ अलग दिखा, इसलिए सेल्फी जांच से आपका पैसा किसी और को नहीं जाता।",
                "Is account mein kuch alag dikha, isliye selfie check se aapka paisa kisi aur ko nahin jaata.",
              )
            : t(
                "Nothing about this account looks unusual. The higher the score, the more we check.",
                "इस खाते में कुछ अजीब नहीं है। स्कोर जितना ज़्यादा, जांच उतनी ज़्यादा।",
                "Is account mein kuch ajeeb nahin hai. Score jitna zyada, check utna zyada.",
              )}
        </p>
        <Link to="/fraud-guard" className="link">
          {t("How the score works", "स्कोर कैसे काम करता है", "Score kaise kaam karta hai")}
        </Link>
      </div>

      <div className="slab trust-slab">
        <div className="seg" role="group" aria-label={t("Example account", "उदाहरण खाता", "Example account")}>
          {personas.map(([key, name]) => (
            <button key={key} type="button" aria-pressed={key === persona} onClick={() => setPersona(key)}>
              {t(...name)}
            </button>
          ))}
        </div>
        <p className="trust-score">
          <span className="t-1 display num">{score}</span> {t("out of 100", "100 में से", "100 mein se")}
        </p>
        <div className="trust-scale" style={{ "--at": `${score}%` }} role="img" aria-label={t(`Risk score ${score} of 100`, `जोखिम स्कोर 100 में से ${score}`, `Risk score 100 mein se ${score}`)}>
          <i />
        </div>
        <div className="trust-bands small" aria-hidden="true">
          <span>{t("Pay now", "तुरंत भुगतान", "Turant payout")}</span>
          <span>{t("Look twice", "दोबारा जांच", "Dobara check")}</span>
          <span>{t("Selfie", "सेल्फी", "Selfie")}</span>
        </div>
        <p className="small muted">
          {t("Switch between two example accounts to see both.", "दोनों देखने के लिए दो उदाहरण खातों में बदलें।", "Dono dekhne ke liye do example accounts mein badlo.")}
        </p>
      </div>
    </div>
  );
}
