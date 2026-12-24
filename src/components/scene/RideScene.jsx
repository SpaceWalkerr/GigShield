import Rider from "./Rider";
import Street from "./Street";
import "./scene.css";

/**
 * A rider on a market street.
 *
 * dusk     0 (bright) to 1 (dark evening)
 * rain     true while it pours
 * covered  the tarp is pulled across above him
 * parked   he has stopped
 */
export default function RideScene({ dusk = 0, rain = false, covered = false, parked = false, className = "", children }) {
  return (
    <div
      className={`ride ${className}`}
      data-rain={rain || undefined}
      data-covered={covered || undefined}
      data-parked={parked || undefined}
      style={{ "--dusk": dusk }}
    >
      <div className="ride-sky" aria-hidden="true" />
      <div className="ride-street" aria-hidden="true">
        <Street />
        <Street />
      </div>
      <div className="ride-dark" aria-hidden="true" />
      <div className="ride-road" aria-hidden="true">
        <i />
      </div>
      <div className="ride-wet rainfall" aria-hidden="true" />
      <div className="ride-tarp" aria-hidden="true">
        <span className="rope" />
        <b />
      </div>
      <div className="ride-rider" aria-hidden="true">
        <Rider parked={parked} />
      </div>
      {children}
    </div>
  );
}
