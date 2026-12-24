import { useEffect, useState } from "react";
import { useT } from "../../hooks/useT";
import { clearNotificationHistory, getNotificationHistory, markAllNotificationsRead, markNotificationRead, subscribeNotifications } from "../../utils/notifications";
import { ago } from "../../utils/when";

const levelByType = { success: "go", error: "stop", warning: "warn", info: "watch" };

function categoryOf(item) {
  if (item?.category) return item.category;
  const text = `${item?.title || ""} ${item?.message || ""}`.toLowerCase();
  if (text.includes("claim")) return "claims";
  return text.includes("payout") || text.includes("verification") ? "payouts" : "alerts";
}

/** Everything GigShield has told this rider, newest first. */
export default function Messages() {
  const t = useT();
  const [items, setItems] = useState(() => getNotificationHistory().slice(0, 20));
  const [filter, setFilter] = useState("all");

  useEffect(() => subscribeNotifications((next) => setItems((current) => [next, ...current].slice(0, 20))), []);

  const shown = filter === "all" ? items : items.filter((item) => categoryOf(item) === filter);
  const unread = items.filter((item) => !item.read).length;
  const filters = [
    ["all", t("All", "सभी", "Sab")],
    ["payouts", t("Payouts", "भुगतान", "Payouts")],
    ["claims", t("Claims", "क्लेम", "Claims")],
    ["alerts", t("Alerts", "अलर्ट", "Alerts")],
  ];

  return (
    <section className="messages">
      <div className="messages-head">
        <h2 className="t-2">{t("Messages", "संदेश", "Messages")}</h2>
        {unread ? (
          <button type="button" className="link" onClick={() => setItems(markAllNotificationsRead().slice(0, 20))}>
            {t("Mark all read", "सभी को पढ़ा हुआ करें", "Sab read karo")}
          </button>
        ) : null}
      </div>
      <div className="seg" role="group" aria-label={t("Show", "दिखाएं", "Dikhao")}>
        {filters.map(([id, name]) => (
          <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
            {name}
          </button>
        ))}
      </div>

      {shown.length ? (
        <ul className="rows">
          {shown.map((item) => (
            <li key={item.id} className="message" data-level={levelByType[item.type] || "watch"} data-read={item.read || undefined}>
              <i aria-hidden="true" />
              <div>
                <strong>{item.title}</strong>
                {item.message ? <p>{item.message}</p> : null}
                <p className="small muted">{ago(item.createdAt, t)}</p>
              </div>
              {item.read ? null : (
                <button type="button" className="link" onClick={() => setItems(markNotificationRead(item.id).slice(0, 20))}>
                  {t("Got it", "ठीक है", "Theek hai")}
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="soft messages-none">
          {items.length
            ? t("Nothing of this kind.", "इस तरह का कुछ नहीं।", "Is type ka kuch nahin.")
            : t("No messages. Payout and weather alerts will show up here.", "कोई संदेश नहीं। भुगतान और मौसम के अलर्ट यहां दिखेंगे।", "Koi message nahin. Payout aur mausam ke alerts yahan dikhenge.")}
        </p>
      )}

      {items.length ? (
        <button type="button" className="link" onClick={() => setItems(clearNotificationHistory())}>
          {t("Clear messages", "संदेश हटाएं", "Messages hatao")}
        </button>
      ) : null}
    </section>
  );
}
