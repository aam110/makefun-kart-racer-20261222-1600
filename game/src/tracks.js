// Utility for Catmull-Rom spline (uniform parameterization)
function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
  const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
  return [x, y];
}

/**
 * Returns the position and heading angle (radians) on the track at normalized parameter t.
 * t is wrapped into [0,1).
 */
export function pointAt(track, t) {
  t = ((t % 1) + 1) % 1;

  const pts = track.points;
  const n = pts.length;
  if (n < 2) throw new Error("Track needs at least 2 points");
  // map t to segment index
  const total = n; // each segment between pts[i] and pts[i+1]
  const raw = t * total;
  const i = Math.floor(raw) % n; // start point index
  const localT = raw - Math.floor(raw);
  // get four control points for Catmull-Rom, wrapping around
  const p0 = pts[(i - 1 + n) % n];
  const p1 = pts[i];
  const p2 = pts[(i + 1) % n];
  const p3 = pts[(i + 2) % n];
  const [x, y] = catmullRom(p0, p1, p2, p3, localT);
  // compute derivative for angle
  const delta = 0.0001;
  const [x2, y2] = catmullRom(p0, p1, p2, p3, Math.min(localT + delta, 1));
  const angle = Math.atan2(y2 - y, x2 - x);
  return { x, y, angle };
}

/**
 * Finds the parameter t (0..1) of the point on the track nearest to (x,y).
 * Samples the spline at `samples` evenly spaced t values.
 */
export function nearestT(track, x, y, samples = 140) {
  let bestT = 0;
  let bestDist2 = Infinity;
  for (let i = 0; i < samples; i++) {
    const t = i / samples;
    const { x: px, y: py } = pointAt(track, t);
    const dx = px - x;
    const dy = py - y;
    const d2 = dx * dx + dy * dy;
    if (d2 < bestDist2) {
      bestDist2 = d2;
      bestT = t;
    }
  }
  return bestT;
}

// Helper to generate simple rectangular or circular point sets.
function generateLoop(name, width, height, pointsCount) {
  const pts = [];
  for (let i = 0; i < pointsCount; i++) {
    const theta = (i / pointsCount) * Math.PI * 2;
    const x = width / 2 + (width / 2) * Math.cos(theta);
    const y = height / 2 + (height / 2) * Math.sin(theta);
    pts.push([x, y]);
  }
  return pts;
}

export const TRACKS = [
  {
    id: 1,
    name: "Lampion Loop",
    ground: "#2b2b2b",
    road: "#ffdd55",
    edge: "#ff8800",
    accent: "#ffd700",
    laps: 3,
    width: 150,
    points: generateLoop("Lampion Loop", 2400, 1600, 9),
  },
  {
    id: 2,
    name: "Sate Smoke Circuit",
    ground: "#1e1e1e",
    road: "#aa5555",
    edge: "#552222",
    accent: "#ff4444",
    laps: 3,
    width: 150,
    points: generateLoop("Sate Smoke Circuit", 2400, 1600, 10),
  },
  {
    id: 3,
    name: "Ferris Wheel Ring",
    ground: "#2a2a2a",
    road: "#44aaee",
    edge: "#224466",
    accent: "#88ccff",
    laps: 3,
    width: 150,
    points: generateLoop("Ferris Wheel Ring", 2400, 1600, 8),
  },
  {
    id: 4,
    name: "River Lantern Run",
    ground: "#202020",
    road: "#55aa55",
    edge: "#224422",
    accent: "#88ff88",
    laps: 3,
    width: 150,
    points: generateLoop("River Lantern Run", 2400, 1600, 9),
  },
];
