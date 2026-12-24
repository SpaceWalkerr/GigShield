import { useRef } from "react";
import { triggerCopy } from "../../data/triggerCopy";
import triggerEvents from "../../data/triggerEvents.json";
import { useT } from "../../hooks/useT";
import { TriggerIcon } from "./icons";

/** The seven triggers in one row. Scrolls sideways on a phone; arrow keys step through it. */
export default function TriggerRail({ value, onChange, label }) {
  const t = useT();
  const rail = useRef(null);

  const pick = (index) => {
    const at = (index + triggerEvents.length) % triggerEvents.length;
    onChange(triggerEvents[at].id);
    const row = rail.current;
    const button = row.children[at];
    row.scrollTo({ left: button.offsetLeft - (row.clientWidth - button.offsetWidth) / 2, behavior: "smooth" });
    return button;
  };

  const onKeyDown = (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    pick(triggerEvents.findIndex((entry) => entry.id === value) + step).focus({ preventScroll: true });
  };

  return (
    <div ref={rail} className="rail" role="group" aria-label={label} onKeyDown={onKeyDown}>
      {triggerEvents.map((entry, index) => (
        <button key={entry.id} type="button" aria-pressed={entry.id === value} onClick={() => pick(index)}>
          <TriggerIcon id={entry.id} size={24} />
          {t(...triggerCopy[entry.id].name)}
        </button>
      ))}
    </div>
  );
}
