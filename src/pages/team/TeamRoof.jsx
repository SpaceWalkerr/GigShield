import { X } from "lucide-react";
import { useT } from "../../hooks/useT";

export const maxRiders = 9;

/** One zigzag of rope lacing two panels together. */
function Lace({ upright = false, delay = 0 }) {
  const stitches = 7;
  const step = 100 / stitches;
  const d = Array.from({ length: stitches }, (_, i) => {
    const a = (i * step).toFixed(2);
    const b = ((i + 0.55) * step).toFixed(2);
    return upright ? `M2 ${a}L18 ${b}M18 ${a}L2 ${b}` : `M${a} 2L${b} 18M${b} 2L${a} 18`;
  }).join("");
  return (
    <svg className={upright ? "lace upright" : "lace"} viewBox={upright ? "0 0 20 100" : "0 0 100 20"} preserveAspectRatio="none" aria-hidden="true" style={{ "--wait": `${delay}ms` }}>
      <path d={d} stroke="#4f6d00" strokeWidth="6" vectorEffect="non-scaling-stroke" />
      <path d={d} stroke="#c4f130" strokeWidth="3.500" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * Everyone's tarp laced into one roof. Your own runs along the top; each rider
 * who joins adds a panel under it, three to a row, nine at most.
 */
export default function TeamRoof({ you, members, justAdded, onRemove }) {
  const t = useT();
  const panels = Array.from({ length: maxRiders }, (_, index) => members[index] || null);

  return (
    <div className="roof">
      <span className="roof-line rope" aria-hidden="true" />
      <div className="patch yours" style={{ "--fx": "12%", "--fy": "8%" }}>
        <i className="eyelet" aria-hidden="true" />
        <i className="eyelet" aria-hidden="true" />
        <p className="display">{you}</p>
        <span>{t("Your tarp", "आपका तिरपाल", "Aapka tirpal")}</span>
      </div>
      <ol>
        {panels.map((member, index) => {
          const column = index % 3;
          const fresh = member?.id === justAdded;
          return (
            <li key={member?.id ?? `empty-${index}`} data-filled={Boolean(member) || undefined} data-fresh={fresh || undefined}>
              {member ? (
                <>
                  <div className="patch" style={{ "--fx": `${(index * 37) % 100}%`, "--fy": `${(index * 53) % 100}%` }}>
                    <p className="display">{member.name}</p>
                    <button type="button" className="icon-btn" onClick={() => onRemove(member.id)} aria-label={t(`Remove ${member.name}`, `${member.name} को हटाएं`, `${member.name} ko hatao`)}>
                      <X size={18} aria-hidden="true" />
                    </button>
                  </div>
                  <Lace delay={fresh ? 260 : 0} />
                  {column > 0 ? <Lace upright delay={fresh ? 420 : 0} /> : null}
                </>
              ) : (
                <span className="patch-gap">
                  <span className="sr-only">{t("Empty place", "खाली जगह", "Khaali jagah")}</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
