import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Street from "../components/scene/Street";
import PageCover from "../components/shell/PageCover";
import Outside from "../components/ui/Outside";
import TarpClose from "../components/ui/TarpClose";
import TarpStage from "../components/ui/TarpStage";
import { TriggerIcon } from "../components/ui/icons";
import planDetails from "../data/planDetails.json";
import { triggerCopy } from "../data/triggerCopy";
import triggerEvents from "../data/triggerEvents.json";
import { useT } from "../hooks/useT";
import { formatCurrency } from "../utils/format";
import "./triggers/triggers.css";

/* How each kind of trouble treats the tarp */
const weather = {
  "heavy-rain": { rain: 1, light: 0.86 },
  heatwave: { rain: 0, light: 1.3 },
  "aqi-spike": { rain: 0, light: 0.82 },
  "platform-outage": { rain: 0, light: 0.9 },
  "curfew-lockdown": { rain: 0, light: 0.55 },
  "local-strike": { rain: 0, light: 1.05 },
  "zone-closure": { rain: 0, light: 1.05 },
};

function Backdrop({ id, words }) {
  if (id === "heavy-rain") {
    return (
      <div className="hit-back sky">
        <span className="rainfall" />
      </div>
    );
  }
  if (id === "heatwave") return <div className="hit-back hit-sun" />;
  if (id === "aqi-spike") {
    return (
      <div className="hit-back hit-smog">
        <i />
        <i />
        <i />
      </div>
    );
  }
  if (id === "platform-outage") {
    return (
      <div className="hit-back hit-outage display">
        {Array.from({ length: 6 }, (_, row) => (
          <p key={row}>{`${words}  `.repeat(6)}</p>
        ))}
      </div>
    );
  }
  if (id === "curfew-lockdown") return <div className="hit-back hit-curfew" />;
  if (id === "local-strike") {
    return (
      <div className="hit-back hit-strike">
        <Street closed seed={11} />
      </div>
    );
  }
  return <div className="hit-back hit-closed" />;
}

export default function TriggerPage() {
  const t = useT();
  const [params] = useSearchParams();
  const asked = triggerEvents.findIndex((event) => event.id === params.get("trigger"));
  const [index, setIndex] = useState(asked >= 0 ? asked : 0);
  const event = triggerEvents[index];
  const copy = triggerCopy[event.id];

  const source = {
    environmental:
      event.id === "aqi-spike"
        ? t("An air quality feed for your location", "आपके इलाके की हवा की जानकारी", "Aapke ilaake ka air quality feed")
        : t("A weather feed for your location", "आपके इलाके के मौसम की जानकारी", "Aapke ilaake ka weather feed"),
    platform: t("The delivery app's own status", "डिलीवरी ऐप की अपनी स्थिति", "Delivery app ka apna status"),
    social: t("City alerts for your zone", "आपके ज़ोन के शहर अलर्ट", "Aapke zone ke city alerts"),
  }[event.domain];

  const rules = [
    [
      t("It's on the list", "यह लिस्ट में हो", "Yeh list mein ho"),
      t("Only the seven events above count.", "सिर्फ ऊपर की सात घटनाएं गिनी जाती हैं।", "Sirf upar ke saat events gine jaate hain."),
    ],
    [
      t("It's in your hours", "आपके घंटों में हो", "Aapke ghanton mein ho"),
      t(
        "Basic runs 7 am to 10 pm, Standard 6 am to 11 pm, Pro all day.",
        "Basic सुबह 7 से रात 10, Standard सुबह 6 से रात 11, Pro पूरा दिन।",
        "Basic subah 7 se raat 10, Standard subah 6 se raat 11, Pro poora din.",
      ),
    ],
    [
      t("Today's limit has room", "आज की सीमा बाकी हो", "Aaj ki limit baaki ho"),
      t(
        "₹300, ₹650 or ₹1,000 a day. If less is left, you get what's left.",
        "दिन के ₹300, ₹650 या ₹1,000। कम बचा हो तो बची रकम मिलती है।",
        "Din ke ₹300, ₹650 ya ₹1,000. Kam bacha ho toh bachi rakam milti hai.",
      ),
    ],
    [
      t("It's really you", "यह सच में आप हों", "Yeh sach mein aap ho"),
      t(
        "If something looks odd, we ask for a quick selfie first.",
        "कुछ अजीब लगे तो पहले एक सेल्फी मांगी जाती है।",
        "Kuch ajeeb lage toh pehle ek selfie maangi jaati hai.",
      ),
    ],
  ];

  const move = (step) => setIndex((current) => (current + step + triggerEvents.length) % triggerEvents.length);

  return (
    <main>
      <PageCover>
        <h1 className="t-1">{t("Seven things that stop a shift", "सात चीज़ें जो शिफ्ट रोकती हैं", "Saat cheezein jo shift rokti hain")}</h1>
        <p className="lede">
          {t(
            "Pick one to see what counts, how we find out and what it pays.",
            "कोई एक चुनें और देखें क्या गिना जाता है, हमें कैसे पता चलता है और कितना मिलता है।",
            "Koi ek chuno aur dekho kya gina jaata hai, humein kaise pata chalta hai aur kitna milta hai.",
          )}
        </p>
      </PageCover>

      <section className="hits">
        <div className="wrap">
          <div
            className="hits-rail"
            role="group"
            aria-label={t("What stops a shift", "शिफ्ट क्यों रुकती है", "Shift kyun rukti hai")}
            onKeyDown={(e) => {
              const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
              if (!step) return;
              e.preventDefault();
              move(step);
              const buttons = e.currentTarget.querySelectorAll("button");
              buttons[(index + step + buttons.length) % buttons.length].focus();
            }}
          >
            {triggerEvents.map((entry, i) => (
              <button key={entry.id} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>
                <TriggerIcon id={entry.id} size={24} />
                {t(...triggerCopy[entry.id].name)}
              </button>
            ))}
          </div>
        </div>

        <TarpStage className="hits-stage" zoom={1.5} rain={weather[event.id].rain} light={weather[event.id].light}>
          <div className="hit-layer" aria-hidden="true">
            {triggerEvents.map((entry, i) => (
              <div key={entry.id} data-on={i === index || undefined}>
                <Backdrop id={entry.id} words={t("No orders nearby", "पास में ऑर्डर नहीं", "Paas mein order nahin")} />
              </div>
            ))}
          </div>
        </TarpStage>

        <div className="wrap hits-facts" aria-live="polite">
          <div>
            <h2 className="t-1">{t(...copy.name)}</h2>
            <p className="lede soft">{t(...copy.when)}</p>
            <p className="soft">
              {t("How we know: ", "हमें कैसे पता चलता है: ", "Humein kaise pata chalta hai: ")}
              {source}
            </p>
          </div>
          <dl className="hits-pay">
            {planDetails.map((plan) => (
              <div key={plan.id}>
                <dt>{plan.name}</dt>
                <dd className="display">{formatCurrency(event.payoutByPlan[plan.id])}</dd>
              </div>
            ))}
          </dl>
          <Link to={`/dashboard?plan=standard&trigger=${event.id}`} className="btn btn-tarp">
            {t("Try it in the demo", "डेमो में आज़माएं", "Demo mein try karo")}
          </Link>
        </div>
      </section>

      <section className="why wrap">
        <div>
          <h2 className="t-1">{t("Why there's no form to fill", "कोई फॉर्म क्यों नहीं भरना", "Koi form kyun nahin bharna")}</h2>
          <p className="lede soft">
            {t(
              "Ordinary insurance asks you to prove your loss. GigShield pays on a signal anyone can check, like rain in your area. If the signal is there and these four things are true, the money moves.",
              "आम बीमा आपसे नुकसान साबित करने को कहता है। GigShield ऐसे संकेत पर पैसा देता है जिसे कोई भी जांच सकता है, जैसे आपके इलाके में बारिश। संकेत हो और ये चार बातें सही हों, तो पैसा मिलता है।",
              "Aam insurance aapse nuksaan saabit karne ko kehta hai. GigShield aise signal par paisa deta hai jise koi bhi check kar sakta hai, jaise aapke ilaake mein baarish. Signal ho aur yeh chaar baatein sahi hon, toh paisa milta hai.",
            )}
          </p>
        </div>
        <ul className="rows">
          {rules.map(([title, text]) => (
            <li key={title} className="why-row">
              <span className="knot" data-on="true" aria-hidden="true" />
              <div>
                <h3 className="t-3">{title}</h3>
                <p className="soft">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <Outside />
      <TarpClose title={t("Pick your plan before the clouds do.", "बादल आने से पहले प्लान चुनें।", "Baadal aane se pehle plan chuno.")} to="/pricing" label={t("See plans", "प्लान देखें", "Plans dekho")} />
    </main>
  );
}
