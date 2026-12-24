import { useId } from "react";

const round = 2 * Math.PI * 89;

/** A giant eyelet. Rope winds round it as `--held` goes from 0 to 1. */
export default function EyeletRing({ ref, children, className = "", ...rest }) {
  const mask = useId();
  return (
    <div ref={ref} className={`ring ${className}`} {...rest}>
      <div className="ring-hole">{children}</div>
      <span className="ring-metal" aria-hidden="true" />
      <svg className="ring-rope" viewBox="0 0 200 200" aria-hidden="true">
        <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200">
          <circle cx="100" cy="100" r="89" fill="none" stroke="#fff" strokeWidth="16" style={{ strokeDasharray: `calc(var(--held, 0) * ${round}) ${round}` }} />
        </mask>
        <g fill="none" mask={`url(#${mask})`}>
          <circle cx="100" cy="100" r="89" stroke="#4f6d00" strokeWidth="11" />
          <circle cx="100" cy="100" r="89" stroke="#a9d413" strokeWidth="8.500" />
          <circle cx="100" cy="100" r="89" stroke="#e2ff76" strokeWidth="5.500" strokeDasharray="2.600 4.600" />
        </g>
      </svg>
    </div>
  );
}
