import { cn } from "../../lib/utils";

/** A tarp tied at its four corners, with whatever is printed on it. */
export default function Sheet({ children, className, guys = true, ...rest }) {
  return (
    <div className={cn("sheet on-tarp", className)} {...rest}>
      {guys ? (
        <span className="guys" aria-hidden="true">
          <i className="rope" />
          <i className="rope" />
          <i className="rope" />
          <i className="rope" />
        </span>
      ) : null}
      <span className="sheet-cloth tarp" aria-hidden="true" />
      <span className="eyelets" aria-hidden="true">
        <i className="eyelet" />
        <i className="eyelet" />
        <i className="eyelet" />
        <i className="eyelet" />
      </span>
      <div className="sheet-in">{children}</div>
    </div>
  );
}
