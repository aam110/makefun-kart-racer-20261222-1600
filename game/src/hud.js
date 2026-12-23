import { pointAt } from './tracks.js';

const W = 1280, H = 720;

function panel(ctx, x, y, w, h, r = 12) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fillStyle = 'rgba(10, 12, 28, 0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 210, 90, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export function drawHud(ctx, s) {
  const track = s.track || {};

  // Top-left: title + track name
  panel(ctx, 16, 16, 360, 74);
  ctx.save();
  ctx.fillStyle = '#ffd700';
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText('PASAR MALAM GRAND PRIX', 34, 28);
  ctx.fillStyle = '#ffffff';
  ctx.font = '18px "Trebuchet MS", sans-serif';
  ctx.fillText(track.name || '', 34, 60);
  ctx.restore();

  // Top-right: lap + position
  panel(ctx, W - 256, 16, 240, 74);
  ctx.save();
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#ffd700';
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.fillText(`LAP ${s.lap}/${s.totalLaps}`, W - 34, 28);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`POS ${s.position}/8`, W - 34, 60);
  ctx.restore();

  // Left: standings
  const panelH = 40 + (s.standings.length * 22);
  panel(ctx, 16, 104, 240, panelH);
  ctx.save();
  ctx.textBaseline = 'top';
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  s.standings.forEach((name, i) => {
    const isPlayer = name === s.playerName;
    ctx.fillStyle = isPlayer ? '#ffd700' : '#dddddd';
    ctx.font = isPlayer ? 'bold 16px "Trebuchet MS", sans-serif' : '15px "Trebuchet MS", sans-serif';
    ctx.fillText(`${i + 1}. ${name}`, 32, 124 + i * 22);
  });
  ctx.restore();

  // Bottom-right: speed + item
  panel(ctx, W - 256, H - 130, 240, 114);
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#88ff88';
  ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
  ctx.fillText(`${Math.round(s.speedKmh)} km/h`, W - 34, H - 104);
  ctx.font = '28px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(s.itemIcon || '❓', W - 240, H - 52);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 19px "Trebuchet MS", sans-serif';
  ctx.fillText(s.itemName || 'No item', W - 192, H - 52);
  ctx.restore();

  // Bottom-center: minimap
  const mw = 220, mh = 150;
  const mx = W / 2 - mw / 2, my = H - mh - 16;
  panel(ctx, mx, my, mw, mh);
  ctx.save();
  ctx.beginPath();
  ctx.rect(mx + 4, my + 4, mw - 8, mh - 8);
  ctx.clip();
  const sx = (mw - 24) / 2400, sy = (mh - 24) / 1600;
  ctx.beginPath();
  const steps = 80;
  for (let i = 0; i <= steps; i++) {
    const p = pointAt(track, i / steps);
    const px = mx + 12 + p.x * sx;
    const py = my + 12 + p.y * sy;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.strokeStyle = 'rgba(255, 215, 0, 0.8)';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (s.karts) {
    for (const k of s.karts) {
      ctx.beginPath();
      ctx.arc(mx + 12 + k.x * sx, my + 12 + k.y * sy, 4, 0, Math.PI * 2);
      ctx.fillStyle = k.color || '#fff';
      ctx.fill();
      if (k.name === s.playerName) {
        ctx.beginPath();
        ctx.arc(mx + 12 + k.x * sx, my + 12 + k.y * sy, 6, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  }
  ctx.restore();

  // Bottom-left: controls hint
  panel(ctx, 16, H - 130, 280, 114);
  ctx.save();
  ctx.fillStyle = '#cccccc';
  ctx.font = '14px "Trebuchet MS", sans-serif';
  ctx.textBaseline = 'top';
  const hints = ['W / \u2191  Gas      S / \u2193  Brake', 'A \u2190  Left     D \u2192  Right', 'SPACE  Item       SHIFT  Drift'];
  hints.forEach((h, i) => ctx.fillText(h, 32, H - 116 + i * 22));
  ctx.restore();

  // Center: banner + subbanner
  if (s.banner) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 44px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffd700';
    ctx.shadowColor = '#ff8800';
    ctx.shadowBlur = 18;
    ctx.fillText(s.banner, W / 2, H / 2 - 30);
    if (s.subBanner) {
      ctx.shadowBlur = 0;
      ctx.font = '22px "Trebuchet MS", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(s.subBanner, W / 2, H / 2 + 20);
    }
    ctx.restore();
  }

  // Countdown
  if (s.countdown !== null && s.countdown !== undefined && !(typeof s.countdown === 'string' && s.countdown === '')) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 96px "Trebuchet MS", sans-serif';
    ctx.fillStyle = typeof s.countdown === 'number' && s.countdown > 0 ? '#ffd700' : '#88ff88';
    ctx.fillText(String(s.countdown), W / 2, H / 2 - 60);
    ctx.restore();
  }
}

export function drawMenu(ctx, tracks, selected) {
  // Night gradient
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#050818');
  g.addColorStop(0.5, '#101838');
  g.addColorStop(1, '#1c1430');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // String lights across the top
  const colors = ['#ff5555', '#ffd700', '#55ff88', '#55aaff', '#ff88ff'];
  for (let strand = 0; strand < 2; strand++) {
    const y0 = 60 + strand * 40;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    for (let x = 0; x <= W; x += 40) {
      ctx.quadraticCurveTo(x + 20, y0 + 24 + strand * 6, x + 40, y0);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    for (let x = 20, i = 0; x < W; x += 64, i++) {
      const sag = Math.sin((x / W) * Math.PI);
      const ly = y0 + sag * (18 + strand * 6);
      ctx.beginPath();
      ctx.arc(x, ly, 5, 0, Math.PI * 2);
      ctx.fillStyle = colors[i % colors.length];
      ctx.shadowColor = colors[i % colors.length];
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  // Big title
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 64px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffd700';
  ctx.shadowColor = '#ff8800';
  ctx.shadowBlur = 24;
  ctx.fillText('PASAR MALAM GRAND PRIX', W / 2, 170);
  ctx.shadowBlur = 0;
  ctx.font = '20px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#cccccc';
  ctx.fillText('4 Tracks   \u2022   8 Karts   \u2022   6 Items', W / 2, 216);
  ctx.restore();

  // Track cards
  const cardW = 250, cardH = 170, gap = 30;
  const totalW = tracks.length * cardW + (tracks.length - 1) * gap;
  const x0 = W / 2 - totalW / 2;
  tracks.forEach((t, i) => {
    const x = x0 + i * (cardW + gap);
    const y = 260;
    if (i === selected) {
      ctx.save();
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = 22;
    }
    ctx.fillStyle = i === selected ? 'rgba(40, 34, 8, 0.9)' : 'rgba(14, 16, 34, 0.85)';
    ctx.fillRect(x, y, cardW, cardH);
    if (i === selected) ctx.restore();
    ctx.strokeStyle = i === selected ? '#ffd700' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = i === selected ? 3 : 2;
    ctx.strokeRect(x, y, cardW, cardH);
    // mini preview
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 12, y + 12, cardW - 24, 90);
    ctx.clip();
    ctx.fillStyle = t.ground;
    ctx.fillRect(x + 12, y + 12, cardW - 24, 90);
    const px = (cardW - 48) / 2400, py = (90 - 24) / 1600;
    ctx.beginPath();
    const steps = 60;
    for (let j = 0; j <= steps; j++) {
      const p = pointAt(t, j / steps);
      const cx = x + 24 + p.x * px, cy = y + 24 + p.y * py;
      if (j === 0) ctx.moveTo(cx, cy); else ctx.lineTo(cx, cy);
    }
    ctx.closePath();
    ctx.strokeStyle = t.road;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = 'bold 19px "Trebuchet MS", sans-serif';
    ctx.fillStyle = i === selected ? '#ffd700' : '#ffffff';
    ctx.fillText(t.name, x + cardW / 2, y + 116);
    ctx.font = '14px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#bbbbbb';
    ctx.fillText(`${t.laps} laps`, x + cardW / 2, y + 142);
    ctx.restore();
  });

  // Controls + prompt
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#cccccc';
  ctx.font = '17px "Trebuchet MS", sans-serif';
  ctx.fillText('\u2190 \u2192 select track    W/S gas & brake    A/D steer    SPACE item    SHIFT drift', W / 2, 480);
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffd700';
  ctx.fillText('Press ENTER to race', W / 2, 540);
  ctx.restore();
}