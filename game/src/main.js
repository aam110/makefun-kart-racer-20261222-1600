import { TRACKS, pointAt } from './tracks.js';
import Race from './race.js';
import { drawWorld } from './world.js';
import { drawHud, drawMenu } from './hud.js';
import { ITEMS } from './racers.js';

const canvas = document.getElementById('game');
canvas.width = 1280;
canvas.height = 720;
const ctx = canvas.getContext('2d');

let mode = 'menu';
let selectedTrack = 0;
let race = null;
let countdown = 3;
let lastTime = 0;
const input = {
  up: false,
  down: false,
  left: false,
  right: false,
  drift: false,
  useItem: false,
};

function resetInput() {
  for (const k in input) input[k] = false;
}

function onKey(e, down) {
  if (e.key === 'Escape') {
    mode = 'menu';
    return;
  }
  if (e.key === 'r' && down) {
    if (mode === 'race') startRace(); else mode = 'menu';
    return;
  }
  if (mode === 'menu') {
    if (e.key === 'ArrowUp') {
      selectedTrack = (selectedTrack - 1 + TRACKS.length) % TRACKS.length;
      return;
    }
    if (e.key === 'ArrowDown') {
      selectedTrack = (selectedTrack + 1) % TRACKS.length;
      return;
    }
    if (down && (e.key === 'Enter' || e.key === ' ')) {
      startRace();
      return;
    }
  }
  if (mode === 'race') {
    if (e.key === 'ArrowUp' || e.key === 'w') input.up = down;
    if (e.key === 'ArrowDown' || e.key === 's') input.down = down;
    if (e.key === 'ArrowLeft' || e.key === 'a') input.left = down;
    if (e.key === 'ArrowRight' || e.key === 'd') input.right = down;
    if (e.key === 'Shift') input.drift = down;
    if (e.key === ' ' && down) {
      if (race) race.useItem();
    }
  }
}

document.addEventListener('keydown', (e) => onKey(e, true));
document.addEventListener('keyup', (e) => onKey(e, false));
canvas.addEventListener('click', (e) => {
  if (mode !== 'menu') return;
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  if (y >= 300 && y <= 540) {
    const quarterWidth = canvas.width / 4;
    let index = Math.floor(x / quarterWidth);
    if (index < 0) index = 0;
    if (index >= TRACKS.length) index = TRACKS.length - 1;
    
    selectedTrack = index;
    startRace();
  }
});

function startRace() {
  race = new Race(selectedTrack);
  mode = 'countdown';
  countdown = 3;
}

function update(dt) {
  if (mode === 'countdown') {
    countdown -= dt;
    if (countdown <= 0) {
      mode = 'race';
      countdown = 0;
    }
    return;
  }
  if (mode === 'race' && race) {
    race.update(dt, input);
    if (race.state().finished) mode = 'finished';
  }
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (mode === 'menu') {
    drawMenu(ctx, TRACKS, selectedTrack);
  } else if (mode === 'countdown') {
    const state = race.state();
    state.countdown = Math.ceil(countdown);
    drawWorld(ctx, state);
    drawHud(ctx, state);
  } else if (mode === 'race' && race) {
    drawWorld(ctx, race.state());
    drawHud(ctx, race.state());
  } else if (mode === 'finished') {
    const state = race.state();
    state.banner = 'FINISH!';
    const standings = state.standings || [];
    state.subBanner = standings.length > 0 ? standings[0] + ' wins' : '';
    drawWorld(ctx, state);
    drawHud(ctx, state);
  }
}

function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  update(dt);
  render();
  if (mode !== 'finished') requestAnimationFrame(loop);
}

function getQueryParam(name) {
  const match = location.search.match(new RegExp('[?&]' + name + '=([^&]*)'));
  return match ? decodeURIComponent(match[1]) : null;
}

async function shootStage() {
  const shot = getQueryParam('shot');
  if (!shot) return;
  
  race = new Race(0);
  mode = 'race';
  
  const steps = { grid: 150, race: 1500, item: 1000, finish: 2900 }[shot] || 1500;
  
  if (shot === 'item' && race.karts && race.karts[0]) {
    race.karts[0].item = ITEMS[0].id;
  }
  
  for (let i = 0; i < steps; i++) {
    if (!race) break;
    
    const p = race.karts[0];
    if (!p) break;
    
    const target = pointAt(race.track, p.progress + 0.014);
    const pos = { x: p.x, y: p.y };
    const dir = { x: target.x - pos.x, y: target.y - pos.y };
    const angle = Math.atan2(dir.y, dir.x);
    
    let diff = angle - p.angle;
    while (diff > Math.PI) diff -= 2 * Math.PI;
    while (diff < -Math.PI) diff += 2 * Math.PI;
    
    const shotInput = {
      up: true,
      left: diff < -0.08,
      right: diff > 0.08,
      drift: Math.abs(diff) > 0.55,
      useItem: false,
      down: false
    };
    
    race.update(1/60, shotInput);
  }
  
  if (shot === 'finish') {
     const state = race.state();
     state.banner = 'FINISH!';
     const standings = state.standings || [];
     state.subBanner = standings.length > 0 ? standings[0] + ' wins' : '';
     mode = 'finished';
  }
  
  render();
}

const shotParam = getQueryParam('shot');
if (shotParam) {
  shootStage();
} else {
  requestAnimationFrame(loop);
}
