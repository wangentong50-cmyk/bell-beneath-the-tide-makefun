// main.js — boot, canvas loop, mouse/keyboard input, screenshot staging.
// The Bell Beneath the Tide: a complete point-and-click adventure.
// Click hotspots to use them; verbs look/talk/walk; select an inventory
// item then click a hotspot or another item. Tab shows hotspots,
// J journal, H hint, M mute, Space advances dialogue.

import { PAINTERS, paintMara, paintHotspotMarkers } from './scenes.js';
import { Game } from './engine.js';
import { UI } from './ui.js';
import { SoundKit } from './audio.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const sound = new SoundKit();
let ui;
const game = new Game(sound, null);
ui = new UI(game);
game.ui = ui;

const GROUND_Y = { dock: 612, workshop: 612, cave: 612, lamp: 612 };
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  game.update(dt);
  PAINTERS[game.scene](ctx, t, game);
  if (game.scene === 'cave' && game.has('lantern')) {
    const g = ctx.createRadialGradient(game.maraX, 520, 20, game.maraX, 520, 330);
    g.addColorStop(0, `rgba(255,214,140,${0.34 + Math.sin(t * 7) * 0.05})`);
    g.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.beginPath(); ctx.ellipse(game.maraX, 520, 340, 300, 0, 0, Math.PI * 2);
    ctx.fillStyle = g; ctx.fill();
    ctx.font = '30px serif'; ctx.textAlign = 'center';
    ctx.fillText('🏮', game.maraX + game.facing * 34, 512);
  }
  paintMara(ctx, game.maraX, GROUND_Y[game.scene], game.facing,
    game.walkPhase, game.maraTarget !== null, t);
  if (game.showHotspots) {
    const taken = { buoyKey: 'keyTaken', ropeCoil: 'ropeTaken' };
    const visible = game.hotspots.filter((h) => h.id !== 'sea' && !(taken[h.id] && game.flags[taken[h.id]]));
    paintHotspotMarkers(ctx, visible, t, game.hoverId);
  }
  const remain = Math.max(0, 720 - (Date.now() - game.startedAt) / 1000);
  const mm = String(Math.floor(remain / 60)).padStart(2, '0');
  const ss = String(Math.floor(remain % 60)).padStart(2, '0');
  ui.el.storm.textContent = remain > 0 ? `🌩 Storm in ${mm}:${ss}` : '🌩 The storm is here!';
  requestAnimationFrame(frame);
}

function scenePos(event) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - r.left) / r.width * 1280,
    y: (event.clientY - r.top) / r.height * 720,
  };
}
function hotspotAt(x, y) {
  // smallest hotspot wins, so nested labels stay clickable
  return game.hotspots
    .filter((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h)
    .sort((a, b) => a.w * a.h - b.w * b.h)[0] || null;
}

canvas.addEventListener('mousemove', (e) => {
  const { x, y } = scenePos(e);
  const h = hotspotAt(x, y);
  game.hoverId = h ? h.id : null;
  canvas.style.cursor = h ? 'pointer' : 'crosshair';
  const verbWord = { use: 'Use', look: 'Look at', talk: 'Talk to', walk: 'Walk to' }[game.verb];
  ui.tooltip(h ? `${verbWord}: ${h.label}` : null,
    x / 1280 * canvas.clientWidth, y / 720 * canvas.clientHeight);
});
canvas.addEventListener('click', (e) => {
  sound.ensure();
  if (game.dialogue.length) { game.advanceDialogue(); return; }
  const { x, y } = scenePos(e);
  const h = hotspotAt(x, y);
  if (h) game.clickHotspot(h);
  else game.clickGround(x);
});
canvas.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  const { x, y } = scenePos(e);
  const h = hotspotAt(x, y);
  if (h) { const old = game.verb; game.verb = 'look'; game.clickHotspot(h); game.verb = old; }
});

document.querySelectorAll('.verb').forEach((b) =>
  b.addEventListener('click', () => { sound.ensure(); game.verb = b.dataset.verb; sound.click(); ui.refresh(); }));
document.getElementById('dialogue').addEventListener('click', () => game.advanceDialogue());
document.getElementById('btn-journal').addEventListener('click', () => ui.toggleJournal());
document.getElementById('btn-journal-close').addEventListener('click', () => ui.toggleJournal());
document.getElementById('btn-hint').addEventListener('click', () => {
  sound.ensure(); game.say('Hint', game.hint());
});
document.getElementById('btn-hotspots').addEventListener('click', () => {
  game.showHotspots = !game.showHotspots; ui.refresh();
});
document.getElementById('btn-sound').addEventListener('click', (e) => {
  sound.ensure();
  e.currentTarget.textContent = sound.toggleMute() ? '🔇' : '🔊';
});
document.getElementById('btn-again').addEventListener('click', () => {
  game.reset(); ui.el.ending.classList.add('hidden'); intro(); ui.refresh();
});

window.addEventListener('keydown', (e) => {
  if (e.key === ' ') { e.preventDefault(); game.advanceDialogue(); }
  else if (e.key === 'Tab') { e.preventDefault(); game.showHotspots = !game.showHotspots; ui.refresh(); }
  else if (e.key.toLowerCase() === 'j') ui.toggleJournal();
  else if (e.key.toLowerCase() === 'h') game.say('Hint', game.hint());
  else if (e.key.toLowerCase() === 'm') document.getElementById('btn-sound').click();
  else if (e.key === '1') game.verb = 'use';
  else if (e.key === '2') game.verb = 'look';
  else if (e.key === '3') game.verb = 'talk';
  else if (e.key === '4') game.verb = 'walk';
  ui.refresh();
});

function intro() {
  game.mara('Dawn, and the lamp is dark. A storm by noon, boats out on the water — I have to relight her.');
  game.mara('Bram will know where to start. He always does. (Click Bram to talk · Tab shows hotspots)');
}

// Screenshot staging: ?shot=cover|workshop|cave|lamp poses a real mid-game
// state — painted scene, character, labelled hotspots, a dialogue line and
// a stocked inventory — exactly as a player would see it.
function stageShot(name) {
  const f = game.flags;
  game.showHotspots = true;
  if (name === 'cover') {
    f.metBram = true; f.ropeTaken = true; f.keyTaken = true;
    game.inventory = ['brassKey', 'rope'];
    game.maraX = 428; game.facing = 1;
    game.bram('Trade you, Mara: a coil of rope for my storm lantern. You will need light in the tide cave.');
  } else if (name === 'workshop') {
    game.scene = 'workshop'; f.metBram = true; f.hasLantern = true;
    f.workshopOpen = true; f.readLogbook = true; f.crankTaken = true;
    game.inventory = ['lantern', 'crank', 'oilCan'];
    game.maraX = 348;
    game.mara('“Prism polished, oil poured, crank wound, flame last.” Right — the whole morning, then.');
  } else if (name === 'cave') {
    game.scene = 'cave'; f.metBram = true; f.hasLantern = true;
    f.workshopOpen = true; f.readLogbook = true; f.crankTaken = true;
    f.grateOpen = true; f.crankFitted = true;
    game.inventory = ['lantern', 'cloth'];
    game.maraX = 600;
    game.mara('The grate rises… and there it is. The spare prism, glinting under the tide cave.');
  } else if (name === 'lamp') {
    game.scene = 'lamp'; f.metBram = true; f.hasLantern = true;
    f.workshopOpen = true; f.readLogbook = true;
    f.prismInstalled = true; f.oilPoured = true; f.wound = true; f.lampLit = true;
    game.inventory = ['lantern', 'matches'];
    game.maraX = 368; game.facing = 1;
    game.mara('SHE IS LIT! Now the bell rope — light for the eyes, sound for the ears.');
  }
  ui.refresh(); ui.showDialogue();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot); else intro();
ui.refresh(); ui.showDialogue();
window.__game = game;
requestAnimationFrame(frame);
setTimeout(() => { window.__shotReady = true; }, 900);
