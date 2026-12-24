/** Where each zone sits on the drawn map. Positions are for the picture, not for navigation. */
export const zonePlaces = [
  { x: 0.52, y: 0.27 },
  { x: 0.86, y: 0.44 },
  { x: 0.48, y: 0.66 },
  { x: 0.76, y: 0.78 },
];

/** 0..1, how heavy a cloud to park over a zone with this disruption score. */
export function cloudFor(score) {
  return Math.min(1, Math.max(0.05, (score - 56) / 14));
}
