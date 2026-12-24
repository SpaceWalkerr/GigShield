import { Link } from "react-router-dom";
import Knots from "../../components/ui/Knots";
import { useT } from "../../hooks/useT";

export default function Steps() {
  const t = useT();
  const steps = [
    {
      title: t("Tie it on", "बांध लें", "Baandh lo"),
      text: t(
        "Pick a weekly plan, link the app you ride for and show your rider ID.",
        "साप्ताहिक प्लान चुनें, अपना डिलीवरी ऐप जोड़ें और राइडर आईडी दिखाएं।",
        "Weekly plan chuno, apna delivery app jodo aur rider ID dikhao.",
      ),
    },
    {
      title: t("We watch the sky", "आसमान पर नज़र हमारी", "Aasmaan par nazar hamari"),
      text: t(
        "Weather, air quality and app status are checked while you ride. You don't file anything.",
        "राइड के दौरान मौसम, हवा और ऐप की हालत देखी जाती है। आपको कोई फॉर्म नहीं भरना।",
        "Ride ke dauran mausam, hawa aur app ki haalat dekhi jaati hai. Aapko koi form nahin bharna.",
      ),
    },
    {
      title: t("The money lands", "पैसा आ जाता है", "Paisa aa jaata hai"),
      text: t(
        "When something on the list hits in your cover hours, confirm it's you and the fixed amount is paid.",
        "कवर के घंटों में लिस्ट की कोई रुकावट आए, तो अपनी पहचान की पुष्टि करें और तय रकम मिल जाती है।",
        "Cover ke ghanton mein list ki koi rukawat aaye, toh apni pehchaan confirm karo aur tay rakam mil jaati hai.",
      ),
    },
  ];

  return (
    <section className="steps sky">
      <div className="wrap">
        <div className="steps-head">
          <h2 className="t-1">{t("Three knots and you're under", "तीन गांठ, और आप कवर में", "Teen gaanth, aur aap cover mein")}</h2>
          <Link to="/product" className="link">
            {t("See a shift, minute by minute", "एक शिफ्ट मिनट दर मिनट देखें", "Ek shift minute by minute dekho")}
          </Link>
        </div>
        <Knots steps={steps} />
      </div>
    </section>
  );
}
