import { useState } from "react";
import { Link } from "react-router-dom";
import PageCover from "../components/shell/PageCover";
import TarpClose from "../components/ui/TarpClose";
import TarpStage from "../components/ui/TarpStage";
import { useT } from "../hooks/useT";
import { getRiskLevelFromScore } from "../utils/fraud";
import "./fraud/fraud.css";

/* Corner order matches the 3D sheet: back left, back right, front left, front right */
function useChecks(t) {
  return [
    {
      name: t("Odd patterns", "अजीब पैटर्न", "Ajeeb pattern"),
      check: t(
        "Every session gets a risk score from 0 to 100, based on how often and how fast claims come in.",
        "हर सेशन को 0 से 100 का जोखिम स्कोर मिलता है, क्लेम कितनी बार और कितनी तेज़ी से आते हैं इसके आधार पर।",
        "Har session ko 0 se 100 ka risk score milta hai, claims kitni baar aur kitni tezi se aate hain uske hisaab se.",
      ),
      leak: t(
        "One person could fire off ten claims in an hour and drain everyone's money.",
        "एक आदमी घंटे में दस क्लेम डालकर सबका पैसा खाली कर सकता है।",
        "Ek aadmi ghante mein das claims daal kar sabka paisa khaali kar sakta hai.",
      ),
    },
    {
      name: t("Right place", "सही जगह", "Sahi jagah"),
      check: t(
        "Your phone's location is matched to the city and zone on your cover.",
        "आपके फ़ोन की लोकेशन को कवर वाले शहर और ज़ोन से मिलाया जाता है।",
        "Aapke phone ki location ko cover wale shehar aur zone se milaya jaata hai.",
      ),
      leak: t(
        "Someone sitting in Jaipur could claim for rain in Delhi.",
        "जयपुर में बैठा कोई दिल्ली की बारिश का क्लेम कर सकता है।",
        "Jaipur mein baitha koi Delhi ki baarish ka claim kar sakta hai.",
      ),
    },
    {
      name: t("Really riding", "सच में राइड पर", "Sach mein ride par"),
      check: t(
        "Recent delivery activity is looked at before money moves.",
        "पैसा भेजने से पहले हाल की डिलीवरी देखी जाती है।",
        "Paisa bhejne se pehle haal ki deliveries dekhi jaati hain.",
      ),
      leak: t(
        "A person who hasn't delivered in weeks could claim a lost shift.",
        "हफ्तों से डिलीवरी न करने वाला भी शिफ्ट का पैसा मांग सकता है।",
        "Hafton se delivery na karne wala bhi shift ka paisa maang sakta hai.",
      ),
    },
    {
      name: t("No repeats", "दोहराव नहीं", "Repeat nahin"),
      check: t(
        "One event pays once. Repeats of the same event within five minutes are dropped.",
        "एक घटना का पैसा एक बार। पांच मिनट के अंदर वही घटना दोबारा आए तो हटा दी जाती है।",
        "Ek event ka paisa ek baar. Paanch minute ke andar wahi event dobara aaye toh hata diya jaata hai.",
      ),
      leak: t(
        "The same downpour could be paid two or three times.",
        "एक ही बारिश का पैसा दो-तीन बार जा सकता है।",
        "Ek hi baarish ka paisa do-teen baar ja sakta hai.",
      ),
    },
  ];
}

export default function FraudGuardPage() {
  const t = useT();
  const checks = useChecks(t);
  const [ties, setTies] = useState([true, true, true, true]);
  const [picked, setPicked] = useState(3);
  const [score, setScore] = useState(24);

  const toggle = (index) => {
    setPicked(index);
    setTies((current) => current.map((held, i) => (i === index ? !held : held)));
  };
  const loose = ties.filter((held) => !held).length;

  const level = getRiskLevelFromScore(score);
  const outcome = {
    Low: {
      tone: "go",
      name: t("Low risk", "कम जोखिम", "Kam risk"),
      text: t("Paid straight away. Most riders sit here and never notice the checks.", "तुरंत भुगतान। ज़्यादातर राइडर यहीं होते हैं और जांच का पता भी नहीं चलता।", "Turant payout. Zyadatar riders yahin hote hain aur checks ka pata bhi nahin chalta."),
    },
    Medium: {
      tone: "watch",
      name: t("Medium risk", "मध्यम जोखिम", "Medium risk"),
      text: t("Paid, and the next few claims are watched a little closer.", "भुगतान होता है, और अगले कुछ क्लेम थोड़ा ध्यान से देखे जाते हैं।", "Payout hota hai, aur agle kuch claims thoda dhyaan se dekhe jaate hain."),
    },
    High: {
      tone: "stop",
      name: t("High risk", "ज़्यादा जोखिम", "Zyada risk"),
      text: t("On hold until you pass a quick selfie check. Then it's paid.", "एक छोटी सेल्फी जांच तक रुका रहता है। फिर भुगतान होता है।", "Ek chhoti selfie check tak ruka rehta hai. Phir payout hota hai."),
    },
  }[level];

  const fair = [
    t("Honest riders are paid faster, because the checks run by themselves.", "ईमानदार राइडर को जल्दी पैसा मिलता है, क्योंकि जांच अपने आप होती है।", "Imaandaar riders ko jaldi paisa milta hai, kyunki checks apne aap hote hain."),
    t("Nobody loses cover for one odd day. They're asked for a selfie.", "एक अजीब दिन से किसी का कवर नहीं जाता। बस सेल्फी मांगी जाती है।", "Ek ajeeb din se kisi ka cover nahin jaata. Bas selfie maangi jaati hai."),
    t("When a payout is stopped, the dashboard says why in plain words.", "भुगतान रुके तो डैशबोर्ड सीधी भाषा में वजह बताता है।", "Payout ruke toh dashboard seedhi bhasha mein wajah batata hai."),
  ];

  return (
    <main>
      <PageCover>
        <h1 className="t-1">{t("Four ropes keep it fair", "चार रस्सियां इसे सही रखती हैं", "Chaar rassiyan ise sahi rakhti hain")}</h1>
        <p className="lede">
          {t(
            "Each corner is one check. Untie a corner and see what gets in.",
            "हर कोना एक जांच है। एक कोना खोलें और देखें क्या घुस आता है।",
            "Har kona ek check hai. Ek kona kholo aur dekho kya ghus aata hai.",
          )}
        </p>
      </PageCover>

      <section className="ropes">
        <TarpStage className="ropes-stage under-hem" ties={ties} rain={0.95} zoom={1.18}>
          <div className="ropes-sky sky" aria-hidden="true">
            <span className="rainfall" />
          </div>
          {checks.map((check, index) => (
            <button
              key={check.name}
              type="button"
              className="ropes-tag"
              data-corner={index}
              aria-pressed={ties[index]}
              onClick={() => toggle(index)}
            >
              <span className="knot" data-on={ties[index]} aria-hidden="true" />
              <span>
                {check.name}
                <small>{ties[index] ? t("Tap to untie", "खोलने के लिए टैप करें", "Kholne ke liye tap karo") : t("Tap to tie", "बांधने के लिए टैप करें", "Baandhne ke liye tap karo")}</small>
              </span>
            </button>
          ))}
        </TarpStage>

        <div className="wrap ropes-text" aria-live="polite">
          <div>
            <h2 className="t-2">{checks[picked].name}</h2>
            <p className="lede soft">{checks[picked].check}</p>
          </div>
          <div className="note" data-level={ties[picked] ? "go" : "stop"}>
            <div>
              <strong>{ties[picked] ? t("Without it", "इसके बिना", "Iske bina") : t("Now it's loose", "अब यह खुला है", "Ab yeh khula hai")}</strong>
              <p>{checks[picked].leak}</p>
            </div>
          </div>
          {loose > 0 ? (
            <button type="button" className="btn btn-tarp" onClick={() => setTies([true, true, true, true])}>
              {t("Tie them all back", "सब वापस बांधें", "Sab wapas baandho")}
            </button>
          ) : null}
        </div>
      </section>

      <section className="score wrap">
        <div>
          <h2 className="t-1">{t("What your risk score does", "आपका जोखिम स्कोर क्या करता है", "Aapka risk score kya karta hai")}</h2>
          <p className="lede soft">
            {t("Slide it and see how a payout changes.", "इसे खिसकाएं और देखें भुगतान कैसे बदलता है।", "Ise khiskao aur dekho payout kaise badalta hai.")}
          </p>
        </div>
        <div className="score-try">
          <p className="score-num display" aria-hidden="true">
            {score}
          </p>
          <div className="score-read" data-level={outcome.tone}>
            <p className="level">{outcome.name}</p>
            <p>{outcome.text}</p>
          </div>
          <div className="score-slide">
            <label htmlFor="risk-score" className="sr-only">
              {t("Risk score", "जोखिम स्कोर", "Risk score")}
            </label>
            <input
              id="risk-score"
              type="range"
              className="slider"
              min="0"
              max="100"
              value={score}
              aria-valuetext={`${score}, ${outcome.name}`}
              style={{ "--p": `${score}%` }}
              onChange={(event) => setScore(Number(event.target.value))}
            />
            <div className="score-bands" aria-hidden="true">
              <span data-level="go">0–39</span>
              <span data-level="watch">40–69</span>
              <span data-level="stop">70–100</span>
            </div>
          </div>
        </div>
      </section>

      <section className="fair wrap">
        <h2 className="t-1">{t("Built for the honest rider", "ईमानदार राइडर के लिए बना", "Imaandaar rider ke liye bana")}</h2>
        <ul className="rows">
          {fair.map((line) => (
            <li key={line}>
              <span className="knot" data-on="true" aria-hidden="true" />
              <p className="lede">{line}</p>
            </li>
          ))}
        </ul>
      </section>

      <TarpClose
        title={t("See the checks run live.", "जांच को चलते हुए देखें।", "Checks ko live chalte dekho.")}
        to="/dashboard?trigger=heavy-rain"
        label={t("Open the rain demo", "बारिश का डेमो खोलें", "Baarish ka demo kholo")}
      >
        <Link to="/trust-center" className="link">
          {t("Read the rules in the Trust centre", "भरोसा केंद्र में नियम पढ़ें", "Trust centre mein rules padho")}
        </Link>
      </TarpClose>
    </main>
  );
}
