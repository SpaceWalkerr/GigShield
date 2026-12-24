import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { subscribeNotifications } from "../utils/notifications";
import { useT } from "../hooks/useT";

const levelByType = { success: "go", error: "stop", warning: "warn", info: "watch" };
const visibleMs = 6000;

function NotificationStack() {
  const t = useT();
  const [items, setItems] = useState([]);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    window.clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setItems((current) => current.filter((entry) => entry.id !== id));
  }, []);

  const schedule = useCallback(
    (id) => {
      window.clearTimeout(timers.current.get(id));
      timers.current.set(id, window.setTimeout(() => dismiss(id), visibleMs));
    },
    [dismiss],
  );

  useEffect(() => {
    const pending = timers.current;
    const unsubscribe = subscribeNotifications((notification) => {
      if (notification.quiet) return;
      setItems((current) => [notification, ...current].slice(0, 4));
      schedule(notification.id);
    });
    return () => {
      unsubscribe();
      pending.forEach((timer) => window.clearTimeout(timer));
      pending.clear();
    };
  }, [schedule]);

  return (
    <div className="toasts no-print" role="status" aria-live="polite">
      {items.map((item) => (
        <article
          key={item.id}
          className="toast"
          data-level={levelByType[item.type] || "watch"}
          onMouseEnter={() => window.clearTimeout(timers.current.get(item.id))}
          onMouseLeave={() => schedule(item.id)}
        >
          <span className="mark" aria-hidden="true" />
          <div>
            <strong>{item.title}</strong>
            {item.message ? <p>{item.message}</p> : null}
          </div>
          <button type="button" className="icon-btn" onClick={() => dismiss(item.id)} aria-label={t("Dismiss", "हटाएं", "Hatao")}>
            <X size={18} strokeWidth={2.5} aria-hidden="true" />
          </button>
        </article>
      ))}
    </div>
  );
}

export default NotificationStack;
