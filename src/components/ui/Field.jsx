import { useT } from "../../hooks/useT";
import { cn } from "../../lib/utils";

/** Label, control, hint and error, wired together for screen readers. */
export function Field({ id, label, hint, error, optional = false, className, children }) {
  const t = useT();
  return (
    <div className={cn("field", className)}>
      <label htmlFor={id}>
        {label}
        {optional ? <span className="muted"> ({t("optional", "ज़रूरी नहीं", "optional")})</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-note`} className="error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-note`} className="hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Radio or checkbox rows. The mark is an eyelet that gets its knot when picked. */
export function Picks({ legend, hint, error, name, type = "radio", options, isPicked, onPick, columns = 2 }) {
  return (
    <fieldset className="picks">
      <legend>{legend}</legend>
      {hint ? <p className="hint">{hint}</p> : null}
      <div className={columns === 2 ? "picks-grid two" : "picks-grid"}>
        {options.map((option) => (
          <label key={option.id} className="pick">
            <input type={type} name={name} value={option.id} checked={isPicked(option.id)} disabled={option.disabled} onChange={() => onPick(option.id)} />
            <span className="knot" aria-hidden="true" />
            <span className="picks-text">
              <strong>{option.label}</strong>
              {option.text ? <span>{option.text}</span> : null}
            </span>
            {option.end ? <span className="picks-end">{option.end}</span> : null}
          </label>
        ))}
      </div>
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
