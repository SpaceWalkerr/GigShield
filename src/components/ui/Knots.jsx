/** Steps tied along one rope. The rope runs edge to edge; each step hangs from its knot. */
export default function Knots({ steps }) {
  return (
    <ol className="knots">
      {steps.map((step) => (
        <li key={step.title}>
          <span className="knots-tie" aria-hidden="true">
            <svg viewBox="0 0 72 72" width="72" height="72">
              <g fill="none" strokeLinecap="round">
                {["M-2 34C10 34 14 40 22 46s22 6 24-6-14-18-22-10-4 20 8 20 18-16 42-16", "M40 47c4 8 2 14 0 21"].map((d) => (
                  <g key={d}>
                    <path d={d} stroke="#4f6d00" strokeWidth="10.5" />
                    <path d={d} stroke="#a9d413" strokeWidth="8" />
                    <path d={d} stroke="#e2ff76" strokeWidth="5" strokeDasharray="2.6 4.6" strokeLinecap="butt" />
                  </g>
                ))}
              </g>
            </svg>
          </span>
          <h3 className="t-3">{step.title}</h3>
          <p>{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
