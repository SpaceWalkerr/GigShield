import { useT } from "../../hooks/useT";

/** What the tarp does not reach, said as loudly as what it does. */
export default function Outside() {
  const t = useT();
  const items = [
    t("Health", "सेहत", "Health"),
    t("Life", "जीवन", "Life"),
    t("Accidents", "दुर्घटना", "Accident"),
    t("Bike repair", "बाइक की मरम्मत", "Bike repair"),
  ];
  return (
    <section className="outside sky">
      <span className="rainfall" aria-hidden="true" />
      <div className="wrap">
        <h2 className="t-3">
          {t(
            "GigShield covers lost income and nothing else. These stay out in the rain, so keep separate insurance for them.",
            "GigShield सिर्फ खोई हुई कमाई कवर करता है। ये चीज़ें बाहर रहती हैं, इनके लिए अलग बीमा रखें।",
            "GigShield sirf khoyi hui kamai cover karta hai. Yeh cheezein bahar rehti hain, inke liye alag insurance rakho.",
          )}
        </h2>
        <ul>
          {items.map((item) => (
            <li key={item} className="display">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
