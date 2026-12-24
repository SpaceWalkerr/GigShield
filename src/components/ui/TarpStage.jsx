import { useEffect, useRef } from "react";
import { mountTarpSheet } from "../../cover/mountTarpSheet";
import { useReducedMotion } from "../../hooks/useMotion";
import { cn } from "../../lib/utils";

const allTied = [true, true, true, true];

/**
 * A 3D sheet on four ropes, in the rain.
 *
 * ties    which corners are held: back left, back right, front left, front right
 * print   text stencilled on the sheet
 * rain    0 (dry) to 1 (pouring)
 * light   1 is an overcast day; lower for night, higher for harsh sun
 * zoom    how close the camera may come when there is room to spare
 */
export default function TarpStage({ ties = allTied, print = "", rain = 0.75, light = 1, zoom = 1, className, children }) {
  const box = useRef(null);
  const canvas = useRef(null);
  const sheet = useRef(null);
  const latest = useRef({ ties, print, rain, light });
  const still = useReducedMotion();

  useEffect(() => {
    latest.current = { ties, print, rain, light };
  });

  useEffect(() => {
    const now = latest.current;
    const mounted = mountTarpSheet({ canvas: canvas.current, box: box.current, still, ties: now.ties, print: now.print, rain: now.rain, lit: now.light, zoom });
    sheet.current = mounted;
    return () => {
      mounted?.destroy();
      sheet.current = null;
    };
  }, [still, zoom]);

  const tied = ties.map(Number).join("");
  useEffect(() => {
    sheet.current?.setTies(tied.split("").map((bit) => bit === "1"));
  }, [tied]);
  useEffect(() => {
    sheet.current?.setPrint(print);
  }, [print]);
  useEffect(() => {
    sheet.current?.setRain(rain);
  }, [rain]);
  useEffect(() => {
    sheet.current?.setLight(light);
  }, [light]);

  return (
    <div ref={box} className={cn("tarp-stage", className)}>
      <canvas ref={canvas} aria-hidden="true" />
      <div className="tarp-flat" aria-hidden="true" />
      {children}
    </div>
  );
}
