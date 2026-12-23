// world.js – renders the race world onto a canvas
// Import the track spline helper
import { pointAt } from "./tracks.js";

// Simple deterministic RNG (Mulberry32) for seeded decor
function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Draw the entire world (track, decor, items, karts) onto the supplied 2d context.
 * @param {CanvasRenderingContext2D} ctx – the canvas context
 * @param {object} s – state object containing:
 *   track, karts, itemsOnTrack, peels, camera {x,y,zoom}
 */
export function drawWorld(ctx, s) {
  const { track, karts, itemsOnTrack, peels, camera } = s;

  // ---------- Background (ground) ----------
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = track.ground;
  ctx.fillRect(0, 0, 1280, 720);

  // ---------- Camera transform ----------
  ctx.translate(640, 360); // canvas centre
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);

  // ---------- Seeded decor (market stalls & lanterns) ----------
  const rng = mulberry32(123456789); // fixed seed
  // Market stalls – dark rectangle + bright awning + warm window
  for (let i = 0; i < 70; i++) {
    const x = rng() * 2400;
    const y = rng() * 1600;
    // base stall
    ctx.fillStyle = "#222";
    ctx.fillRect(x - 12, y - 6, 24, 12);
    // awning (bright triangle)
    ctx.fillStyle = "#ffdd55";
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 6);
    ctx.lineTo(x, y - 24);
    ctx.lineTo(x + 14, y - 6);
    ctx.closePath();
    ctx.fill();
    // window (warm orange)
    ctx.fillStyle = "#ff8800";
    ctx.fillRect(x - 5, y - 14, 10, 7);
  }
  // Lanterns – glowing circles
  for (let i = 0; i < 120; i++) {
    const x = rng() * 2400;
    const y = rng() * 1600;
    ctx.fillStyle = "rgba(255,200,50,0.8)";
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---------- Track geometry ----------
  const samples = 160;
  const pathPoints = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const p = pointAt(track, t);
    pathPoints.push(p);
  }

  // Edge line
  ctx.lineWidth = track.width + 26;
  ctx.strokeStyle = track.edge;
  ctx.setLineDash([]);
  ctx.beginPath();
  pathPoints.forEach((p, idx) => {
    idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();

  // Curb (accent) – dashed
  ctx.lineWidth = track.width + 26;
  ctx.strokeStyle = track.accent;
  ctx.setLineDash([30, 30]);
  ctx.beginPath();
  pathPoints.forEach((p, idx) => {
    idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();
  ctx.setLineDash([]);

  // Road surface
  ctx.lineWidth = track.width;
  ctx.strokeStyle = "#343a45";
  ctx.beginPath();
  pathPoints.forEach((p, idx) => {
    idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();

  // Centre line – white dashed
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#fff";
  ctx.setLineDash([20, 20]);
  ctx.beginPath();
  pathPoints.forEach((p, idx) => {
    idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();
  ctx.setLineDash([]);

  // Start‑grid checkered band (simple white stripe across the road)
  const start = pointAt(track, 0);
  ctx.save();
  ctx.translate(start.x, start.y);
  ctx.rotate(start.angle);
  ctx.fillStyle = "#fff";
  ctx.fillRect(-track.width / 2, -5, track.width, 10);
  ctx.restore();

  // ---------- Items on track ----------
  itemsOnTrack.forEach((it) => {
    ctx.fillStyle = "rgba(255,255,0,0.4)";
    ctx.strokeStyle = "#ff0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(it.x - 20, it.y - 20, 40, 40, 5);
    ctx.fill();
    ctx.stroke();
    // Icon
    ctx.fillStyle = "#000";
    ctx.font = "22px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(it.icon, it.x, it.y);
  });

  // ---------- Peels (banana‑like) ----------
  peels.forEach((p) => {
    ctx.fillStyle = "#ff0";
    ctx.beginPath();
    ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  // ---------- Karts ----------
  karts.forEach((k) => {
    ctx.save();
    ctx.translate(k.x, k.y);
    ctx.rotate(k.angle);

    // Boost flame (simple orange triangle behind kart)
    if (k.boost) {
      ctx.fillStyle = "orange";
      ctx.beginPath();
      ctx.moveTo(-35, 0);
      ctx.lineTo(-45, -10);
      ctx.lineTo(-45, 10);
      ctx.closePath();
      ctx.fill();
    }

    // Kart body
    ctx.fillStyle = k.color;
    ctx.beginPath();
    ctx.roundRect(-29, -17, 58, 34, 8);
    ctx.fill();

    // Wheels (black circles)
    ctx.fillStyle = "#000";
    const wheelOffsets = [
      [-20, -12],
      [20, -12],
      [-20, 12],
      [20, 12],
    ];
    wheelOffsets.forEach(([ox, oy]) => {
      ctx.beginPath();
      ctx.arc(ox, oy, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Helmet (accent colour)
    ctx.fillStyle = k.accent;
    ctx.beginPath();
    ctx.arc(20, 0, 8, 0, Math.PI * 2);
    ctx.fill();

    // Spoiler (simple triangle at rear)
    ctx.beginPath();
    ctx.moveTo(-29, 0);
    ctx.lineTo(-39, -5);
    ctx.lineTo(-39, 5);
    ctx.closePath();
    ctx.fill();

    // Drift smoke (simple grey circles trailing)
    if (k.drift) {
      ctx.fillStyle = "rgba(200,200,200,0.6)";
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(-30 - i * 5, (i % 2 === 0 ? -8 : 8), 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();

    // Name label (above kart)
    ctx.fillStyle = "#fff";
    ctx.font = "14px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(k.name, k.x, k.y - 30);
  });

  ctx.restore(); // end of world drawing (reset transform)
}
