// The robot simulator's world, shared by the demo and the Projects page preview: the arena's walls, the five
// distance sensors, the crash test, and the wandering steering used while collecting data.
export const W = 520;
export const H = 420;
export const SENSOR_RANGE = 140;
export const SENSOR_ANGLES = [66, 33, 0, -33, -66];
export const ACTION_REPEAT = 28;
export const ROBOT_LEN = 14;
export const ROBOT_WID = 10;
export const SENSOR_COLORS = ['#f87171', '#fb923c', '#facc15', '#4ade80', '#38bdf8'];

export type Wall = { ax: number; ay: number; bx: number; by: number };

export function wallsForArena(): Wall[] {
  const u = 72;
  const segs: [number, number, number, number][] = [
    [8, 8, W - 8, 8],
    [W - 8, 8, W - 8, H - 8],
    [W - 8, H - 8, 8, H - 8],
    [8, H - 8, 8, 8],
    [u, u, u, H - u],
    [u, H - u, 2 * u, H - u],
    [2 * u, H - u, 2 * u, u],
    [2 * u, u, u, u],
    [W - u, u, W - u, 2 * u],
    [W - u, 2 * u, W - 2 * u, 2 * u],
    [W - 2 * u, 2 * u, W - 2 * u, u],
    [W - 2 * u, u, W - u, u],
    [W - 2 * u, H, W, H - 2 * u],
  ];
  return segs.map(([ax, ay, bx, by]) => ({ ax, ay, bx, by }));
}

export function distPointSeg(px: number, py: number, w: Wall) {
  const dx = w.bx - w.ax;
  const dy = w.by - w.ay;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((px - w.ax) * dx + (py - w.ay) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (w.ax + t * dx), py - (w.ay + t * dy));
}

export function raycast(x: number, y: number, angleDeg: number, walls: Wall[]) {
  const rad = (angleDeg * Math.PI) / 180;
  const dx = Math.cos(rad);
  const dy = Math.sin(rad);
  let best = SENSOR_RANGE;
  for (let d = 0; d < SENSOR_RANGE; d += 2) {
    const px = x + dx * d;
    const py = y + dy * d;
    if (px < 4 || px > W - 4 || py < 4 || py > H - 4) {
      best = d;
      break;
    }
    for (const wall of walls) {
      if (distPointSeg(px, py, wall) < 6) {
        best = d;
        break;
      }
    }
    if (best < SENSOR_RANGE) break;
  }
  return best;
}

export function robotHitsWall(x: number, y: number, walls: Wall[]) {
  if (x < 18 || x > W - 18 || y < 18 || y > H - 18) return true;
  return walls.some((w) => distPointSeg(x, y, w) < 12);
}

export function wanderAction(step: number) {
  const n = Math.sin(step * 0.11) + 0.45 * Math.sin(step * 0.031 + 1.7);
  return Math.max(-5, Math.min(5, Math.round(n * 3.2)));
}
