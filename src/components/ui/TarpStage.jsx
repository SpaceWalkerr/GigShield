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
 * ground  height of the road an untied sheet lands on; leave out for open air
 */
export default function TarpStage({ ties = allTied, print = "", rain = 0.75, light = 1, zoom = 1, ground, camera, className, children }) {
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
    const mounted = mountTarpSheet({ canvas: canvas.current, box: box.current, still, ties: now.ties, print: now.print, rain: now.rain, lit: now.light, zoom, ...(ground === undefined ? null : { ground }), ...(camera ? { cameraStart: camera } : null) });
    sheet.current = mounted;
    return () => {
      mounted?.destroy();
      sheet.current = null;
    };
    // the camera and the ground are fixed for the life of a stage
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
