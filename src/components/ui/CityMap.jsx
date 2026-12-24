import { useEffect, useRef } from "react";
import { drawCity, mountAir } from "../../cover/cityFromAbove";
import { useReducedMotion } from "../../hooks/useMotion";
import { cn } from "../../lib/utils";

/**
 * The city from above, with weather parked over the zones that need it.
 *
 * places  [{ id, x, y, wet }]  x and y in 0..1 of the map
 * focus   { x, y } the camera leans towards, or null
 */
export default function CityMap({ places, focus = null, seed = 7, zoom = 1.32, className, children }) {
  const box = useRef(null);
  const ground = useRef(null);
  const air = useRef(null);
  const live = useRef(null);
  const latest = useRef(places);
  const still = useReducedMotion();

  useEffect(() => {
    latest.current = places;
    live.current?.update(places);
  }, [places]);

  useEffect(() => {
    const element = box.current;
    let drawnFor = 0;
    const build = () => {
      const { offsetWidth: width, offsetHeight: height } = element;
      if (!width || !height || Math.abs(width - drawnFor) < 24) return;
      drawnFor = width;
      const scale = Math.min(window.devicePixelRatio || 1, width > 900 ? 1.5 : 2);
      const { roads } = drawCity(ground.current, { width, height, scale: scale * 1.15, seed });
      live.current?.destroy();
      live.current = mountAir(air.current, { width, height, scale: Math.min(scale, 1.5), roads, places: latest.current, seed, still });
    };
    build();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(build);
    observer?.observe(element);
    return () => {
      observer?.disconnect();
      live.current?.destroy();
      live.current = null;
    };
  }, [seed, still]);

  const lean = focus ? { transform: `scale(${zoom})`, transformOrigin: `${focus.x * 100}% ${focus.y * 100}%` } : undefined;

  return (
    <div ref={box} className={cn("city", className)}>
      <div className="city-world" style={lean}>
        <canvas ref={ground} aria-hidden="true" />
        <canvas ref={air} aria-hidden="true" />
        {children}
      </div>
    </div>
  );
}
