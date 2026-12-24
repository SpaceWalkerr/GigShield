import { useId, useLayoutEffect, useRef } from "react";

/**
 * Tabs that work with a thumb, a mouse or arrow keys.
 * tabs: [{ id, label, body }]. Only the open one is rendered.
 */
export default function Tabs({ tabs, value, onChange, label, className = "" }) {
  const uid = useId();
  const list = useRef(null);
  const open = tabs.find((tab) => tab.id === value) || tabs[0];

  // On a phone the row scrolls: keep the open tab in view, without moving the page
  useLayoutEffect(() => {
    const row = list.current;
    const tab = row.querySelector('[aria-selected="true"]');
    row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
  }, [open.id]);

  const onKeyDown = (event) => {
    const at = tabs.findIndex((tab) => tab.id === open.id);
    const next = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const target = (next + tabs.length) % tabs.length;
    onChange(tabs[target].id);
    list.current.children[target].focus();
  };

  return (
    <div className={className}>
      <div ref={list} className="tabs" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {tabs.map((tab) => {
          const selected = tab.id === open.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`${uid}-${tab.id}`}
              aria-selected={selected}
              aria-controls={`${uid}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <div key={open.id} id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-${open.id}`} tabIndex={-1} className="tab-panel">
        {open.body}
      </div>
    </div>
  );
}
