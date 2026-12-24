import { clock, coverHours } from "../utils/dayHours";
import { formatCurrency } from "../utils/format";
import { getDailyPayoutCap } from "../utils/payout";
import planDetails from "./planDetails.json";
import { triggerCopy } from "./triggerCopy";
import triggerEvents from "./triggerEvents.json";

const weatherCauses = ["heavy-rain", "heatwave", "aqi-spike"];

function amount(id, plan) {
  return formatCurrency(triggerEvents.find((event) => event.id === id).payoutByPlan[plan.id]);
}

function hoursOf(plan, t) {
  const [from, to] = coverHours(plan.coverageHours);
  if (to - from >= 24) return t("day and night", "दिन-रात", "din-raat");
  return t(`${clock(from)} to ${clock(to)}`, `${clock(from)} से ${clock(to)}`, `${clock(from)} se ${clock(to)}`);
}

// "How much" about money, not "how much time"
const howMuch = /how much(?! time)|कितन[ाेी](?! (समय|देर|टाइम))|\bkitn[aei](?! (time|samay|der)\b)/i;

const causeWords = {
  "heavy-rain": /rain|storm|बारिश|बरसात|baa?rish|barsaat/i,
  heatwave: /heat|\bhot\b|\bloo\b|garmi|गर्मी|(^|\s)लू(\s|$)/i,
  "aqi-spike": /\bair\b|aqi|pollut|smog|हवा|प्रदूषण|hawa|pradushan/i,
  "platform-outage": /outage|crash|\bapp\b.*(down|band)|ऐप.*बंद/i,
  "curfew-lockdown": /curfew|lockdown|कर्फ्यू/i,
  "local-strike": /strike|bandh|हड़ताल|hadtaal/i,
  "zone-closure": /(zone|area).*(clos|band)|clos.*(zone|area)|ज़ोन.*बंद/i,
};
const namedCause = (text) => Object.keys(causeWords).find((id) => causeWords[id].test(text));

const list = (rows) => rows.map((row) => `- ${row}`).join("\n");

/**
 * What CookieByte answers by itself, from the numbers the app itself uses.
 * `ask` is the question on the button, `words` spots the same question typed by
 * hand in any of the three languages. `answer` gets the rider's plan and the
 * question itself. The first topic that matches wins.
 */
export const topics = [
  {
    id: "hello",
    words: /^\W*(hi+|hello|hey|namaste|namaskar|thanks?|thank you|shukriya|dhanyavaad|ok(ay)?|नमस्ते|नमस्कार|धन्यवाद|शुक्रिया)\W*(cookiebyte|ji|जी)?\W*$/i,
    answer: (t) => t("Hello! Ask me about your cover, payouts or price.", "नमस्ते! कवर, भुगतान या दाम के बारे में पूछें।", "Namaste! Cover, payout ya price ke baare mein pucho."),
  },
  {
    id: "not-covered",
    words: /accident|hospital|injur|medical|health|doctor|repair|puncture|stolen|theft|damage|दुर्घटना|एक्सीडेंट|अस्पताल|इलाज|बीमार|चोट|मरम्मत|चोरी|bimaar|ilaaj|chot|chori|marammat/i,
    answer: (t) =>
      t(
        "GigShield covers lost income only. It doesn't pay for accidents, hospital bills, bike repairs or a stolen phone.",
        "GigShield सिर्फ खोई कमाई कवर करता है। दुर्घटना, अस्पताल का बिल, बाइक की मरम्मत या चोरी हुआ फ़ोन कवर नहीं है।",
        "GigShield sirf khoyi kamai cover karta hai. Accident, hospital bill, bike repair ya chori hua phone cover nahin hai.",
      ),
  },
  {
    id: "stopped",
    words: /(not|n't|never|no)\b.*\b(paid|payout|money|received?|tries)|reject|blocked|failed|declined|नहीं (मिला|मिले|आया|आए)|रुक गया|nahi+n? (mila|mile|aaya|aaye)|ruk gaya/i,
    answer: (t) =>
      `${t("A payout stops for one of these reasons:", "भुगतान इन वजहों से रुकता है:", "Payout in wajahon se rukta hai:")}\n${list([
        t("It happened outside your covered hours", "यह कवर के समय से बाहर हुआ", "Yeh cover ke time se bahar hua"),
        t("Today's limit is used up", "आज की सीमा पूरी हो गई", "Aaj ki limit poori ho gayi"),
        t("The selfie check didn't pass", "सेल्फी जांच पास नहीं हुई", "Selfie check pass nahin hua"),
        t("You were more than 80 km from your city", "आप अपने शहर से 80 किमी से ज़्यादा दूर थे", "Aap apne shehar se 80 km se zyada door the"),
      ])}\n${t("Open **Payouts** to see the reason for each one.", "हर एक की वजह **भुगतान** में दिखेगी।", "Har ek ki wajah **Payouts** mein dikhegi.")}`,
  },
  {
    id: "amount",
    words: { test: (text) => howMuch.test(text) && Boolean(namedCause(text)) },
    answer: (t, plan, text) => {
      const id = namedCause(text);
      const cap = formatCurrency(getDailyPayoutCap(plan.id));
      return t(
        `${triggerCopy[id].name[0]}: **${amount(id, plan)}** on the ${plan.name} plan.\nYour limit is ${cap} a day.`,
        `${triggerCopy[id].name[1]}: ${plan.name} प्लान पर **${amount(id, plan)}**।\nआपकी सीमा दिन में ${cap} है।`,
        `${triggerCopy[id].name[2]}: ${plan.name} plan par **${amount(id, plan)}**.\nAapki limit din mein ${cap} hai.`,
      );
    },
  },
  {
    id: "selfie",
    words: /selfie|photo|camera|picture|\bface\b|hand ?sign|सेल्फी|फोटो|फ़ोटो|कैमरा|चेहरा|हाथ/i,
    answer: (t) =>
      t(
        "You copy one hand sign for 3 seconds, and we check that you're in your city. The photo stays on your phone and isn't saved.",
        "3 सेकंड तक एक हाथ का इशारा दिखाएं, और हम जांचते हैं कि आप अपने शहर में हैं। फ़ोटो आपके फ़ोन पर रहती है और सेव नहीं होती।",
        "3 second tak ek hand sign dikhao, aur hum check karte hain ki aap apne shehar mein ho. Photo aapke phone par rehti hai aur save nahin hoti.",
      ),
  },
  {
    id: "team",
    words: /team|friend|together|दोस्त|टीम|साथ|\bdost/i,
    answer: (t) =>
      t(
        "Each rider in your team takes 2% off your week, up to 18%. Open **Team cover** to add them.",
        "टीम का हर राइडर आपके हफ्ते का 2% कम करता है, ज़्यादा से ज़्यादा 18%। जोड़ने के लिए **टीम कवर** खोलें।",
        "Team ka har rider aapke hafte ka 2% kam karta hai, zyada se zyada 18%. Jodne ke liye **Team cover** kholo.",
      ),
  },
  {
    id: "change",
    ask: ["How do I change my plan?", "मैं अपना प्लान कैसे बदलूं?", "Main apna plan kaise badlun?"],
    words: /(change|switch|upgrade|downgrade).*plan|plan.*(change|badal|badl|upgrade)|(badal|badl).*plan|प्लान.*बदल|बदल.*प्लान/i,
    answer: (t) =>
      t(
        "Open **Plans**, pick the one you want and go through the four short steps again. Your cover moves to the new plan at the end.",
        "**प्लान** खोलें, अपना प्लान चुनें और चार छोटे कदम फिर से पूरे करें। आखिर में आपका कवर नए प्लान पर आ जाएगा।",
        "**Plans** kholo, apna plan chuno aur chaar chhote steps phir se poore karo. End mein aapka cover naye plan par aa jayega.",
      ),
  },
  {
    id: "time",
    ask: ["How long does a payout take?", "पैसा आने में कितना समय लगता है?", "Paisa aane mein kitna time lagta hai?"],
    words: /how (long|soon|fast|quick|much time)|when.*(paid|money|payout)|कितना समय|कितनी देर|कब (मिल|आए|आएगा)|kitna (time|samay)|kitni der|kab (mil|aay)/i,
    answer: (t) =>
      t(
        "A few seconds after your selfie check. The check itself takes about 3 seconds.\nThis is a demo, so no real money moves.",
        "सेल्फी जांच के कुछ सेकंड बाद। जांच में करीब 3 सेकंड लगते हैं।\nयह डेमो है, इसलिए असली पैसा नहीं भेजा जाता।",
        "Selfie check ke kuch second baad. Check mein kareeb 3 second lagte hain.\nYeh demo hai, isliye asli paisa nahin bheja jaata.",
      ),
  },
  {
    id: "price",
    ask: ["What sets my weekly price?", "मेरा साप्ताहिक दाम कैसे तय होता है?", "Mera weekly price kaise tay hota hai?"],
    words: /price|premium|expensive|why.*(pay|cost)|दाम|कीमत|महंगा|\bdaam\b|ke+mat|mehnga/i,
    answer: (t) =>
      `${t("Three things set it:", "तीन बातों से:", "Teen baaton se:")}\n${list([
        t(
          `Your plan: ${planDetails.map((plan) => formatCurrency(plan.weeklyPremium)).join(", ")} a week`,
          `आपका प्लान: ${planDetails.map((plan) => formatCurrency(plan.weeklyPremium)).join(", ")} प्रति हफ्ता`,
          `Aapka plan: ${planDetails.map((plan) => formatCurrency(plan.weeklyPremium)).join(", ")} per hafta`,
        ),
        t("Each extra delivery app: ₹12 more", "हर अतिरिक्त डिलीवरी ऐप: ₹12 ज़्यादा", "Har extra delivery app: ₹12 zyada"),
        t("Your risk level: medium adds 10%, high adds 25%", "आपका जोखिम: मध्यम पर 10%, ज़्यादा पर 25% जुड़ता है", "Aapka risk level: medium par 10%, high par 25% judta hai"),
      ])}\n${t("The full sum is in **My cover**, under Plan and apps.", "पूरा हिसाब **मेरा कवर** में, प्लान और ऐप के नीचे है।", "Poora hisaab **Mera cover** mein, Plan aur apps ke neeche hai.")}`,
  },
  {
    id: "start",
    words: /sign ?up|\bjoin|register|get (cover|protected)|start (my )?cover|new account|जुड़|रजिस्टर|कवर (कैसे )?(लूं|लें|लेना)|cover kaise|kaise (lu|loon|le)\b|judna|cover lena/i,
    answer: (t) =>
      t(
        "Choose **Get covered**. You tell us your city and delivery app, then pick a plan. It's four short steps.",
        "**कवर लें** चुनें। अपना शहर और डिलीवरी ऐप बताएं, फिर प्लान चुनें। बस चार छोटे कदम हैं।",
        "**Cover lo** chuno. Apna shehar aur delivery app batao, phir plan chuno. Bas chaar chhote steps hain.",
      ),
  },
  {
    id: "plans",
    // a question that also names a cause is about that cause
    words: {
      test: (text) => /plan|basic|standard|\bpro\b|cost|how much|limit|\bhours?\b|night|per day|प्लान|कितने|कितना|सीमा|रात|kitna|kitne|\braat\b/i.test(text) && !namedCause(text),
    },
    answer: (t) =>
      `${t("There are three weekly plans:", "तीन साप्ताहिक प्लान हैं:", "Teen weekly plans hain:")}\n${list(
        planDetails.map((plan) => {
          const cap = formatCurrency(getDailyPayoutCap(plan.id));
          const price = formatCurrency(plan.weeklyPremium);
          return t(
            `**${plan.name}**, ${price}: ${hoursOf(plan, t)}, up to ${cap} a day`,
            `**${plan.name}**, ${price}: ${hoursOf(plan, t)}, दिन में ${cap} तक`,
            `**${plan.name}**, ${price}: ${hoursOf(plan, t)}, din mein ${cap} tak`,
          );
        }),
      )}`,
  },
  {
    id: "causes",
    ask: ["Which weather starts a payout?", "किस मौसम में पैसा मिलता है?", "Kis mausam mein paisa milta hai?"],
    words: /rain|weather|heat|\bhot\b|\bair\b|aqi|pollut|smog|outage|down|crash|strike|curfew|zone|cover|trigger|zomato|swiggy|blinkit|zepto|बारिश|मौसम|गर्मी|हवा|प्रदूषण|हड़ताल|कर्फ्यू|कवर|बंद|baa?rish|mausam|garmi|hawa|hadtaal|band\b/i,
    answer: (t, plan) =>
      `${t(`On the ${plan.name} plan:`, `${plan.name} प्लान पर:`, `${plan.name} plan par:`)}\n${list(
        weatherCauses.map((id) => `${t(...triggerCopy[id].name)}: **${amount(id, plan)}**`),
      )}\n${t(
        "It also pays for an app outage, a sudden curfew, a local strike and a closed zone.",
        "ऐप बंद होने, अचानक कर्फ्यू, स्थानीय हड़ताल और ज़ोन बंद होने पर भी पैसा मिलता है।",
        "App band hone, achanak curfew, local hadtaal aur zone band hone par bhi paisa milta hai.",
      )}`,
  },
  {
    id: "demo",
    words: /demo|\breal\b|\bfake\b|असली|नकली|डेमो|\basli\b|nakli/i,
    answer: (t) => t("This is a demo. Nothing is charged, and no real money moves.", "यह डेमो है। कोई पैसा नहीं कटता और असली पैसा नहीं भेजा जाता।", "Yeh demo hai. Koi paisa nahin katta aur asli paisa nahin bheja jaata."),
  },
];

/** The questions offered as buttons, weather first. */
export const quickTopics = ["causes", "time", "price", "change"].map((id) => topics.find((topic) => topic.id === id));

export function topicFor(text) {
  return topics.find((topic) => topic.words.test(text)) || null;
}

/** The plan named in the question, else the rider's own, else Standard. */
export function chatPlan(session, text = "") {
  return (
    planDetails.find((plan) => new RegExp(`\\b${plan.name}\\b`, "i").test(text)) ||
    planDetails.find((plan) => plan.id === session?.selectedPlanId) ||
    planDetails.find((plan) => plan.id === "standard")
  );
}
