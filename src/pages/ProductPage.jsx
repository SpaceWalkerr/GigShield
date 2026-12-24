import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import RideScene from "../components/scene/RideScene";
import PageCover from "../components/shell/PageCover";
import TarpClose from "../components/ui/TarpClose";
import triggerEvents from "../data/triggerEvents.json";
import planDetails from "../data/planDetails.json";
import { useT } from "../hooks/useT";
import { formatCurrency } from "../utils/format";
import { getDailyPayoutCap } from "../utils/payout";
import "./product/product.css";

const plan = planDetails.find((entry) => entry.id === "standard");
const rainPays = formatCurrency(triggerEvents.find((event) => event.id === "heavy-rain").payoutByPlan.standard);
const planPrice = formatCurrency(plan.weeklyPremium);
const dayCap = formatCurrency(getDailyPayoutCap("standard"));

/* What the street looks like at each moment of the story */
const scenes = [
  { dusk: 0 },
  { dusk: 0.3 },
  { dusk: 0.82, rain: true },
  { dusk: 0.82, rain: true, parked: true },
  { dusk: 0.55, rain: true, parked: true, covered: true },
];

function useStory(t) {
  return [
    {
      time: t("Monday, 9:00 am", "सोमवार, सुबह 9:00", "Monday, subah 9:00"),
      title: t("He ties it on", "कवर बांध लिया", "Cover baandh liya"),
      text: t(
        `Ramesh rides for one delivery app in Delhi. He picks Standard: ${planPrice} for the week, covered from 6 am to 11 pm every day.`,
        `रमेश दिल्ली में एक डिलीवरी ऐप के लिए राइड करते हैं। उन्होंने Standard चुना: हफ्ते के ${planPrice}, रोज़ सुबह 6 से रात 11 बजे तक कवर।`,
        `Ramesh Delhi mein ek delivery app ke liye ride karte hain. Unhone Standard chuna: hafte ke ${planPrice}, roz subah 6 se raat 11 baje tak cover.`,
      ),
    },
    {
      time: t("Tuesday, 5:30 pm", "मंगलवार, शाम 5:30", "Tuesday, shaam 5:30"),
      title: t("Orders are good", "ऑर्डर अच्छे चल रहे हैं", "Orders achhe chal rahe hain"),
      text: t(
        "While he rides, GigShield reads the weather, the air and the app's status for his area. He does nothing.",
        "वे राइड करते रहते हैं। GigShield उनके इलाके का मौसम, हवा और ऐप की हालत देखता रहता है। उन्हें कुछ नहीं करना।",
        "Woh ride karte rehte hain. GigShield unke ilaake ka mausam, hawa aur app ki haalat dekhta rehta hai. Unhe kuch nahin karna.",
      ),
    },
    {
      time: t("6:05 pm", "शाम 6:05", "Shaam 6:05"),
      title: t("The rain comes down", "बारिश शुरू", "Baarish shuru"),
      text: t(
        "Orders dry up and the road fills with water. The weather feed reports rain. That's on the rate list, so a claim opens by itself.",
        "ऑर्डर रुक जाते हैं और सड़क पर पानी भर जाता है। मौसम की जानकारी में बारिश आती है। यह रेट लिस्ट में है, इसलिए क्लेम अपने आप खुल जाता है।",
        "Orders ruk jaate hain aur sadak par paani bhar jaata hai. Weather feed mein baarish aati hai. Yeh rate list mein hai, isliye claim apne aap khul jaata hai.",
      ),
      alert: t("Rain in your area. Claim opened.", "आपके इलाके में बारिश। क्लेम खुला।", "Aapke ilaake mein baarish. Claim khula."),
    },
    {
      time: t("6:06 pm", "शाम 6:06", "Shaam 6:06"),
      title: t("Five quick checks", "पांच झटपट जांच", "Paanch jhatpat checks"),
      checks: [
        [t("Is it on the rate list?", "क्या यह रेट लिस्ट में है?", "Kya yeh rate list mein hai?"), t("Yes, heavy rain.", "हां, तेज़ बारिश।", "Haan, tez baarish.")],
        [t("Is it inside his cover hours?", "क्या यह कवर के घंटों में है?", "Kya yeh cover ke ghanton mein hai?"), t("Yes, before 11 pm.", "हां, रात 11 से पहले।", "Haan, raat 11 se pehle.")],
        [t("Is there room in today's limit?", "क्या आज की सीमा बाकी है?", "Kya aaj ki limit baaki hai?"), t(`Yes, all ${dayCap}.`, `हां, पूरे ${dayCap}।`, `Haan, poore ${dayCap}.`)],
        [t("Has this rain been paid already?", "क्या इस बारिश का पैसा मिल चुका है?", "Kya is baarish ka paisa mil chuka hai?"), t("No.", "नहीं।", "Nahin.")],
        [t("Is it really him?", "क्या यह सच में वही हैं?", "Kya yeh sach mein wahi hain?"), t("Low risk, so no selfie needed.", "जोखिम कम है, सेल्फी नहीं चाहिए।", "Risk kam hai, selfie nahin chahiye.")],
      ],
      alert: t("Checking your claim", "आपके क्लेम की जांच हो रही है", "Aapke claim ki jaanch ho rahi hai"),
    },
    {
      time: t("6:08 pm", "शाम 6:08", "Shaam 6:08"),
      title: t(`${rainPays}, done`, `${rainPays}, बस`, `${rainPays}, bas`),
      text: t(
        "That's the fixed amount for heavy rain on Standard. Ramesh waits it out under a shop's tarp, and the evening still counts.",
        "Standard पर तेज़ बारिश की तय रकम यही है। रमेश दुकान के तिरपाल के नीचे रुकते हैं, और शाम बेकार नहीं जाती।",
        "Standard par tez baarish ki tay rakam yahi hai. Ramesh dukaan ke tirpal ke neeche rukte hain, aur shaam bekaar nahin jaati.",
      ),
      alert: t(`${rainPays} sent to your UPI`, `${rainPays} आपके UPI में भेजे`, `${rainPays} aapke UPI mein bheje`),
      money: true,
    },
  ];
}

export default function ProductPage() {
  const t = useT();
  const story = useStory(t);
  const [active, setActive] = useState(0);
  const list = useRef(null);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(Number(entry.target.dataset.index))),
      { rootMargin: "-58% 0px -41% 0px" },
    );
    list.current.querySelectorAll("li[data-index]").forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  const parts = [
    { to: "/triggers", name: t("What's covered", "क्या कवर है", "Kya cover hai"), text: t("Seven events, each with a fixed amount.", "सात घटनाएं, हर एक की तय रकम।", "Saat events, har ek ki tay rakam.") },
    { to: "/pricing", name: t("Plans", "प्लान", "Plans"), text: t("Three plans, priced by the week.", "तीन प्लान, हफ्ते के हिसाब से दाम।", "Teen plans, hafte ke hisaab se price.") },
    { to: "/income-radar", name: t("Income Radar", "इनकम रडार", "Income Radar"), text: t("Which zone to start in, and when to leave.", "किस ज़ोन से शुरू करें, कब निकलें।", "Kis zone se shuru karein, kab niklein.") },
    { to: "/fraud-guard", name: t("Fraud checks", "धोखाधड़ी जांच", "Fraud checks"), text: t("Four checks that keep the money for real riders.", "चार जांच, ताकि पैसा असली राइडर्स को मिले।", "Chaar checks, taaki paisa asli riders ko mile.") },
    { to: "/team-protection", name: t("Team cover", "टीम कवर", "Team cover"), text: t("Tie your cover together with friends and pay less.", "दोस्तों के साथ कवर जोड़ें और कम दें।", "Doston ke saath cover jodo aur kam do.") },
    { to: "/community-heatmap", name: t("Community map", "राइडर मैप", "Community map"), text: t("See where work is stopping, city by city.", "देखें किस शहर में काम रुक रहा है।", "Dekho kis shehar mein kaam ruk raha hai.") },
  ];

  return (
    <main>
      <PageCover>
        <h1 className="t-1">{t("One shift, minute by minute", "एक शिफ्ट, मिनट दर मिनट", "Ek shift, minute by minute")}</h1>
        <p className="lede">
          {t(
            "Follow one rider through a wet evening and see exactly when GigShield steps in.",
            "एक भीगी शाम में एक राइडर के साथ चलें और देखें GigShield कब काम आता है।",
            "Ek bheegi shaam mein ek rider ke saath chalo aur dekho GigShield kab kaam aata hai.",
          )}
        </p>
      </PageCover>

      <section className="story wrap">
        <div className="story-scene">
          <RideScene {...scenes[active]}>
            <p className="story-clock display" aria-hidden="true">
              {story[active].time}
            </p>
            {story[active].alert ? (
              <p key={active} className="story-alert" data-money={story[active].money || undefined} aria-hidden="true">
                <strong>GigShield</strong>
                {story[active].alert}
              </p>
            ) : null}
          </RideScene>
        </div>

        <ol ref={list} className="story-steps">
          {story.map((step, index) => (
            <li key={step.title} data-index={index} data-active={index === active || undefined}>
              {/* the clock in the picture shows this */}
              <p className="sr-only">{step.time}</p>
              <h2 className="t-2">{step.title}</h2>
              {step.text ? <p className="lede soft">{step.text}</p> : null}
              {step.checks ? (
                <dl className="story-checks">
                  {step.checks.map(([question, answer]) => (
                    <div key={question}>
                      <dt>{question}</dt>
                      <dd>{answer}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </li>
          ))}
        </ol>
        <p className="story-note small muted">
          {t(
            "Ramesh is an example. The prices, amounts and checks are the ones the app uses.",
            "रमेश एक उदाहरण हैं। दाम, रकम और जांच वही हैं जो ऐप इस्तेमाल करता है।",
            "Ramesh ek example hain. Price, rakam aur checks wahi hain jo app use karta hai.",
          )}
        </p>
      </section>

      <section className="parts wrap">
        <h2 className="t-1">{t("Everything under the one tarp", "एक ही तिरपाल के नीचे सब कुछ", "Ek hi tirpal ke neeche sab kuch")}</h2>
        <ul className="rows parts-rows">
          {parts.map((part) => (
            <li key={part.to}>
              <Link to={part.to}>
                <span className="display">{part.name}</span>
                <span className="soft">{part.text}</span>
                <ChevronRight size={24} strokeWidth={2.6} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <TarpClose title={t("Ride the next one covered.", "अगली राइड कवर के साथ।", "Agli ride cover ke saath.")} />
    </main>
  );
}
