/** Where a payout has got to. Keys are lifecycleStatus values. */
export const stageCopy = {
  "pending-verification": { level: "watch", name: ["Waiting for a selfie", "सेल्फी का इंतज़ार", "Selfie ka intezaar"] },
  verified: { level: "go", name: ["Selfie passed", "सेल्फी पास", "Selfie pass"] },
  processing: { level: "watch", name: ["On its way", "रास्ते में", "Raaste mein"] },
  settled: { level: "go", name: ["Paid", "मिल गया", "Mil gaya"] },
  failed: { level: "stop", name: ["Not paid", "नहीं मिला", "Nahin mila"] },
};

export function stageOf(status) {
  return stageCopy[status] || stageCopy["pending-verification"];
}

/** Why a payout stopped and what to do about it. Keys are payoutFailureReasonCodes. */
export const failureCopy = {
  TRIGGER_BLOCKED: {
    title: ["This one can't be paid", "इसका भुगतान नहीं हो सकता", "Iska payment nahin ho sakta"],
    text: ["It didn't meet the rules for a payout.", "यह भुगतान के नियम पूरे नहीं करता।", "Yeh payout ke rules poore nahin karta."],
  },
  POLICY_EXCLUSION: {
    title: ["Not covered", "कवर नहीं है", "Cover nahin hai"],
    text: ["GigShield only covers income lost to the seven listed causes.", "GigShield सिर्फ सात तय कारणों से खोई कमाई कवर करता है।", "GigShield sirf saat tay wajahon se khoyi kamai cover karta hai."],
  },
  AUTH_TOKEN_REQUIRED: {
    title: ["Sign in again", "फिर से साइन इन करें", "Phir se sign in karo"],
    text: ["Your session ended, so we couldn't be sure it's you.", "आपका सेशन खत्म हो गया, इसलिए पक्का नहीं हो सका कि यह आप हैं।", "Aapka session khatam ho gaya, isliye pakka nahin ho saka ki yeh aap ho."],
  },
  CAP_REACHED: {
    title: ["Today's limit is used up", "आज की सीमा पूरी हो गई", "Aaj ki limit poori ho gayi"],
    text: ["Your plan can pay again from tomorrow.", "आपका प्लान कल से फिर भुगतान करेगा।", "Aapka plan kal se phir pay karega."],
  },
  COVERAGE_INACTIVE: {
    title: ["Outside your covered hours", "कवर के समय से बाहर", "Cover ke time se bahar"],
    text: ["It happened when your plan was off. Pro covers day and night.", "यह तब हुआ जब आपका प्लान बंद था। Pro दिन-रात कवर करता है।", "Yeh tab hua jab aapka plan off tha. Pro din-raat cover karta hai."],
  },
  VERIFICATION_REQUIRED: {
    title: ["We need a selfie first", "पहले एक सेल्फी चाहिए", "Pehle ek selfie chahiye"],
    text: ["Do the selfie check, then try again.", "सेल्फी जांच करें, फिर कोशिश करें।", "Selfie check karo, phir try karo."],
  },
  LIVENESS_FAILED: {
    title: ["The selfie didn't pass", "सेल्फी पास नहीं हुई", "Selfie pass nahin hui"],
    text: ["Find brighter light and hold the sign steady.", "ज़्यादा रोशनी में जाएं और हाथ स्थिर रखें।", "Zyada roshni mein jao aur haath steady rakho."],
  },
  VELOCITY_LIMIT: {
    title: ["Too many tries", "बहुत ज़्यादा कोशिशें", "Bahut zyada tries"],
    text: ["You can try three times in 10 minutes. Wait a little, then try again.", "10 मिनट में तीन बार कोशिश कर सकते हैं। थोड़ा रुकें, फिर कोशिश करें।", "10 minute mein teen baar try kar sakte ho. Thoda ruko, phir try karo."],
  },
  GEO_MISMATCH: {
    title: ["You're too far from your city", "आप अपने शहर से दूर हैं", "Aap apne shehar se door ho"],
    text: ["Payouts work within 80 km of the city on your profile. Change the city there if you've moved.", "भुगतान प्रोफ़ाइल वाले शहर के 80 किमी के अंदर होता है। शहर बदल गया हो तो प्रोफ़ाइल में बदलें।", "Payout profile wale shehar ke 80 km ke andar hota hai. Shehar badal gaya ho toh profile mein badlo."],
  },
  RETRY_LIMIT_EXCEEDED: {
    title: ["No tries left", "कोई मौका नहीं बचा", "Koi try nahin bacha"],
    text: ["You've used all three tries for this payout. Ask CookieByte for help.", "इस भुगतान के तीनों मौके खत्म हो गए। CookieByte से मदद लें।", "Is payout ke teeno tries khatam ho gaye. CookieByte se help lo."],
  },
};

export function failureFor(code) {
  return failureCopy[code] || failureCopy.TRIGGER_BLOCKED;
}
