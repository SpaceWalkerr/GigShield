import { useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus } from "lucide-react";
import Rider from "../components/scene/Rider";
import PageCover from "../components/shell/PageCover";
import TarpClose from "../components/ui/TarpClose";
import planDetails from "../data/planDetails.json";
import triggerEvents from "../data/triggerEvents.json";
import { useT } from "../hooks/useT";
import { clock, coverHours, shiftCover } from "../utils/dayHours";
import { formatCurrency } from "../utils/format";
import { getDailyPayoutCap } from "../utils/payout";
import { calculateWeeklyPremium, supportedRiskLevels } from "../utils/pricing";
import "../components/scene/scene.css";
import "./pricing/pricing.css";

const maxApps = 4;
const rain = triggerEvents.find((event) => event.id === "heavy-rain");
const outage = triggerEvents.find((event) => event.id === "platform-outage");

export default function PricingPage() {
  const t = useT();
  const [start, setStart] = useState(11);
  const [end, setEnd] = useState(23);
  const [apps, setApps] = useState(1);
  const [risk, setRisk] = useState("Low");

  const plans = planDetails.map((plan) => ({
    ...plan,
    hours: coverHours(plan.coverageHours),
    price: calculateWeeklyPremium({ basePremium: plan.weeklyPremium, platformCount: apps, riskLevel: risk }),
    ...shiftCover(plan.coverageHours, start, end),
  }));
  const best = plans.find((plan) => plan.covered === plan.length) ?? plans[plans.length - 1];
  const hoursWord = (count) => t(`${count} ${count === 1 ? "hour" : "hours"}`, `${count} घंटे`, `${count} ghante`);
  const riskWord = {
    Low: t("Low", "कम", "Kam"),
    Medium: t("Medium", "मध्यम", "Medium"),
    High: t("High", "ज़्यादा", "Zyada"),
  };
  const query = `platforms=${apps}&risk=${risk}`;
  const band = end > start ? [[start, end]] : [[start, 24], [0, end]].filter(([a, b]) => b > a);

  const faqs = [
    [
      t("When do I pay?", "भुगतान कब करना है?", "Payment kab karna hai?"),
      t("Once a week. The plan renews on its own, and you can cancel any time.", "हफ्ते में एक बार। प्लान अपने आप रिन्यू होता है, और आप कभी भी बंद कर सकते हैं।", "Hafte mein ek baar. Plan apne aap renew hota hai, aur aap kabhi bhi band kar sakte ho."),
    ],
    [
      t("Which apps can I link?", "कौन से ऐप जोड़ सकते हैं?", "Kaun se apps jod sakte hain?"),
      t("Zomato, Swiggy, Blinkit and Zepto. The first is included and each extra one adds ₹12 before the area factor.", "Zomato, Swiggy, Blinkit और Zepto। पहला शामिल है, हर अतिरिक्त ऐप पर इलाके के हिसाब से पहले ₹12 जुड़ते हैं।", "Zomato, Swiggy, Blinkit aur Zepto. Pehla shamil hai, har extra app par area factor se pehle ₹12 judte hain."),
    ],
    [
      t("Do all plans cover the same things?", "क्या सभी प्लान में एक जैसी चीज़ें कवर हैं?", "Kya sab plans mein same cheezein cover hain?"),
      t("Yes, all seven events. What changes is the hours, the amount for each event and the most you can get in a day.", "हां, सातों घटनाएं। फर्क घंटों, हर घटना की रकम और दिन की सीमा में है।", "Haan, saaton events. Farak ghanton, har event ki rakam aur din ki limit mein hai."),
    ],
    [
      t("How fast is a payout?", "पैसा कितनी जल्दी मिलता है?", "Paisa kitni jaldi milta hai?"),
      t("As soon as the checks pass. If your risk score is high, you take a quick selfie first.", "जांच पूरी होते ही। जोखिम स्कोर ज़्यादा हो तो पहले एक सेल्फी लेनी होती है।", "Checks pass hote hi. Risk score zyada ho toh pehle ek selfie leni hoti hai."),
    ],
    [
      t("What is never covered?", "क्या कभी कवर नहीं होता?", "Kya kabhi cover nahin hota?"),
      t("Health, life, accidents and vehicle repair. GigShield only covers lost income.", "सेहत, जीवन, दुर्घटना और गाड़ी की मरम्मत। GigShield सिर्फ खोई हुई कमाई कवर करता है।", "Health, life, accident aur gaadi ki repair. GigShield sirf khoyi hui kamai cover karta hai."),
    ],
  ];

  return (
    <main>
      <PageCover>
        <h1 className="t-1">{t("Plans by the week", "हफ्ते के हिसाब से प्लान", "Hafte ke hisaab se plans")}</h1>
        <p className="lede">
          {t(
            "You're paid by the week, so cover is priced by the week. Set your shift and see how much of it each plan reaches.",
            "आपकी कमाई हफ्ते के हिसाब से है, तो कवर का दाम भी। अपनी शिफ्ट बताएं और देखें हर प्लान कितने घंटे ढकता है।",
            "Aapki kamai hafte ke hisaab se hai, toh cover ka price bhi. Apni shift batao aur dekho har plan kitne ghante dhakta hai.",
          )}
        </p>
      </PageCover>

      <section className="shift wrap">
        <div className="shift-ask">
          <h2 className="t-2">{t("When do you ride?", "आप कब राइड करते हैं?", "Aap kab ride karte ho?")}</h2>
          <p className="lede num">
            {t(`${clock(start)} to ${clock(end)}, ${hoursWord(best.length)}`, `${clock(start)} से ${clock(end)}, ${hoursWord(best.length)}`, `${clock(start)} se ${clock(end)}, ${hoursWord(best.length)}`)}
          </p>
        </div>

        <div className="shift-day">
          <div className="day-sky" aria-hidden="true">
            <div className="day-rope rope" />
            <div className="day-tarp" style={{ left: `${(best.hours[0] / 24) * 100}%`, width: `${((best.hours[1] - best.hours[0]) / 24) * 100}%` }}>
              <span />
            </div>
            <div className="shift-road">
              {band.map(([a, b]) => (
                <i key={a} style={{ left: `${(a / 24) * 100}%`, width: `${((b - a) / 24) * 100}%` }} />
              ))}
            </div>
            <div className="shift-rider" style={{ left: `${(start / 24) * 100}%` }}>
              <Rider parked />
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="23.5"
            step="0.5"
            value={start}
            aria-label={t("Shift starts", "शिफ्ट शुरू", "Shift shuru")}
            aria-valuetext={clock(start)}
            onChange={(event) => {
              const next = Number(event.target.value);
              if (next !== end) setStart(next);
            }}
          />
          <input
            type="range"
            min="0"
            max="24"
            step="0.5"
            value={end}
            aria-label={t("Shift ends", "शिफ्ट खत्म", "Shift khatam")}
            aria-valuetext={clock(end)}
            onChange={(event) => {
              const next = Number(event.target.value);
              if (next !== start) setEnd(next);
            }}
          />
          <div className="day-ticks" aria-hidden="true">
            {[0, 6, 12, 18, 24].map((hour) => (
              <span key={hour}>{clock(hour)}</span>
            ))}
          </div>
        </div>

        <div className="shift-more">
          <div className="field">
            <span className="label" id="apps-label">
              {t("Delivery apps you use", "आप कितने डिलीवरी ऐप चलाते हैं", "Kitne delivery apps chalate ho")}
            </span>
            <div className="stepper" role="group" aria-labelledby="apps-label">
              <button type="button" className="icon-btn" onClick={() => setApps(apps - 1)} disabled={apps === 1} aria-label={t("One app fewer", "एक ऐप कम", "Ek app kam")}>
                <Minus size={20} strokeWidth={2.8} aria-hidden="true" />
              </button>
              <output className="display">{apps}</output>
              <button type="button" className="icon-btn" onClick={() => setApps(apps + 1)} disabled={apps === maxApps} aria-label={t("One app more", "एक ऐप ज़्यादा", "Ek app zyada")}>
                <Plus size={20} strokeWidth={2.8} aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="field">
            <span className="label" id="risk-label">
              {t("How often work stops in your area", "आपके इलाके में काम कितना रुकता है", "Aapke ilaake mein kaam kitna rukta hai")}
            </span>
            <div className="seg" role="group" aria-labelledby="risk-label">
              {supportedRiskLevels.map((level) => (
                <button key={level} type="button" aria-pressed={risk === level} onClick={() => setRisk(level)}>
                  {riskWord[level]}
                </button>
              ))}
            </div>
          </div>
          <p className="shift-sum" aria-live="polite">
            <strong className="t-3 display">
              {t(
                `${best.name} covers ${best.covered === best.length ? "your whole shift" : `${best.covered} of ${best.length} hours`} for ${formatCurrency(best.price.adjustedPremium)} a week.`,
                `${best.name} आपकी ${best.covered === best.length ? "पूरी शिफ्ट" : `${best.length} में से ${best.covered} घंटे`} कवर करता है, हफ्ते के ${formatCurrency(best.price.adjustedPremium)} में।`,
                `${best.name} aapki ${best.covered === best.length ? "poori shift" : `${best.length} mein se ${best.covered} ghante`} cover karta hai, hafte ke ${formatCurrency(best.price.adjustedPremium)} mein.`,
              )}
            </strong>
            <span className="soft num">
              {best.price.adjustedPremium === best.price.basePremium
                ? t("One app, low-risk area.", "एक ऐप, कम जोखिम वाला इलाका।", "Ek app, kam risk wala ilaaka.")
                : [
                    formatCurrency(best.price.basePremium),
                    best.price.platformLoadFee ? `+ ${formatCurrency(best.price.platformLoadFee)} ${t("for extra apps", "अतिरिक्त ऐप के", "extra apps ke")}` : "",
                    best.price.riskMultiplier === 1 ? "" : `× ${best.price.riskMultiplier} ${t("for your area", "आपके इलाके के लिए", "aapke ilaake ke liye")}`,
                    `= ${formatCurrency(best.price.adjustedPremium)}`,
                  ]
                    .filter(Boolean)
                    .join(" ")}
            </span>
          </p>
        </div>
      </section>

      <section className="drops">
        <h2 className="sr-only">{t("The three plans", "तीनों प्लान", "Teeno plans")}</h2>
        <div className="drops-rope rope" aria-hidden="true" />
        <ul className="wrap">
          {plans.map((plan) => {
            const whole = plan.covered === plan.length;
            return (
              <li key={plan.id} data-best={plan.id === best.id || undefined}>
                <div className="drop-tarp on-tarp" style={{ "--hours": plan.hours[1] - plan.hours[0] }}>
                  <span className="eyelet" aria-hidden="true" />
                  <span className="eyelet" aria-hidden="true" />
                  <h3 className="t-2">{plan.name}</h3>
                  <p className="drop-price">
                    <strong className="display num">{formatCurrency(plan.price.adjustedPremium)}</strong>
                    {t("a week", "हर हफ्ते", "har hafte")}
                  </p>
                </div>
                <div className="drop-text">
                  <p className="level" data-level={whole ? "go" : "watch"}>
                    {whole
                      ? t("Covers your whole shift", "आपकी पूरी शिफ्ट कवर", "Aapki poori shift cover")
                      : t(`Covers ${plan.covered} of your ${plan.length} hours`, `${plan.length} में से ${plan.covered} घंटे कवर`, `${plan.length} mein se ${plan.covered} ghante cover`)}
                  </p>
                  <dl className="pairs">
                    <div>
                      <dt>{t("Hours", "घंटे", "Ghante")}</dt>
                      <dd>
                        {plan.hours[1] - plan.hours[0] === 24
                          ? t("All day, all night", "दिन-रात", "Din-raat")
                          : `${clock(plan.hours[0])} – ${clock(plan.hours[1])}`}
                      </dd>
                    </div>
                    <div>
                      <dt>{t("Most in a day", "दिन में ज़्यादा से ज़्यादा", "Din mein zyada se zyada")}</dt>
                      <dd>{formatCurrency(getDailyPayoutCap(plan.id))}</dd>
                    </div>
                    <div>
                      <dt>{t("Heavy rain pays", "तेज़ बारिश पर", "Tez baarish par")}</dt>
                      <dd>{formatCurrency(rain.payoutByPlan[plan.id])}</dd>
                    </div>
                    <div>
                      <dt>{t("App outage pays", "ऐप बंद होने पर", "App band hone par")}</dt>
                      <dd>{formatCurrency(outage.payoutByPlan[plan.id])}</dd>
                    </div>
                    <div>
                      <dt>{t("Help", "मदद", "Madad")}</dt>
                      <dd>
                        {
                          {
                            basic: t("By email", "ईमेल से", "Email se"),
                            standard: t("Priority", "प्राथमिकता", "Priority"),
                            pro: t("Priority, faster checks", "प्राथमिकता, तेज़ जांच", "Priority, tez checks"),
                          }[plan.id]
                        }
                      </dd>
                    </div>
                  </dl>
                  <Link to={`/get-protected?plan=${plan.id}&${query}`} className={plan.id === best.id ? "btn btn-rope btn-block" : "btn btn-line btn-block"}>
                    {t(`Choose ${plan.name}`, `${plan.name} चुनें`, `${plan.name} chuno`)}
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="asks wrap">
        <h2 className="t-1">{t("Before you choose", "चुनने से पहले", "Chunne se pehle")}</h2>
        <div>
          {faqs.map(([question, answer]) => (
            <details key={question} className="fold">
              <summary className="t-4">{question}</summary>
              <div className="soft">{answer}</div>
            </details>
          ))}
        </div>
      </section>

      <TarpClose title={t("One week at a time.", "एक बार में एक हफ्ता।", "Ek baar mein ek hafta.")} to={`/get-protected?plan=${best.id}&${query}`} label={t(`Start with ${best.name}`, `${best.name} से शुरू करें`, `${best.name} se shuru karo`)} />
    </main>
  );
}
