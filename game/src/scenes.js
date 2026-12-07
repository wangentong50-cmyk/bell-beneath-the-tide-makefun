// scenes.js — every background and character is painted in code on canvas.
// Four hand-drawn places: the harbour dock at dawn, the lighthouse
// workshop, the tide cave, and the lamp room. No image files anywhere.

const W = 1280, H = 720;

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
function poly(ctx, pts, fill) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function seeded(n) { let s = n; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

function paintSkyAndSea(ctx, t, storm) {
  rect(ctx, 0, 0, W, 400, grad(ctx, 0, 0, 0, 400,
    [[0, '#2c4a6b'], [0.45, '#7d7f8e'], [0.72, '#e8906a'], [1, '#f7c873']]));
  // bruised storm clouds rolling in from the left
  const rnd = seeded(7);
  for (let i = 0; i < 26; i++) {
    const cx = rnd() * 760 - 60 + Math.sin(t * 0.05 + i) * 8, cy = 18 + rnd() * 130;
    ellipse(ctx, cx, cy, 70 + rnd() * 100, 18 + rnd() * 16, `rgba(52,64,88,${0.22 + rnd() * 0.28})`);
  }
  ellipse(ctx, 1080, 330, 120, 46, 'rgba(255,214,140,0.5)'); // dawn glow
  ellipse(ctx, 1080, 338, 44, 44, '#ffd98a');
  // distant headlands
  poly(ctx, [[0, 392], [180, 300], [360, 360], [520, 392]], '#33506b');
  poly(ctx, [[760, 392], [940, 318], [1120, 368], [1280, 392]], '#2a4560');
  // sea
  rect(ctx, 0, 392, W, 190, grad(ctx, 0, 392, 0, 582,
    [[0, '#e8a56b'], [0.18, '#5d7d8c'], [1, '#1d3d52']]));
  ctx.strokeStyle = 'rgba(255,230,180,0.75)'; ctx.lineWidth = 3;
  for (let i = 0; i < 34; i++) {
    const y = 404 + i * 5.2, x = 960 + Math.sin(t * 1.4 + i * 1.7) * 26 - i * 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 90 - i, y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(220,240,255,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const r = seeded(100 + i), y = 402 + r() * 165, x = (r() * W + t * (14 + r() * 22)) % W;
    ctx.beginPath(); ctx.arc(x, y, 12 + r() * 20, Math.PI * 1.08, Math.PI * 1.55); ctx.stroke();
  }
  // gulls
  ctx.strokeStyle = '#20303f'; ctx.lineWidth = 2.6;
  for (let i = 0; i < 7; i++) {
    const gx = ((i * 197 + t * 26) % 1400) - 60, gy = 90 + (i % 3) * 44 + Math.sin(t * 2 + i) * 7;
    const flap = Math.sin(t * 7 + i * 2) * 7;
    ctx.beginPath();
    ctx.moveTo(gx - 15, gy + flap); ctx.quadraticCurveTo(gx - 4, gy - 6, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 6, gx + 15, gy + flap); ctx.stroke();
  }
  if (storm > 0.55) paintRain(ctx, t, (storm - 0.55) * 2);
}

function paintRain(ctx, t, strength) {
  ctx.strokeStyle = `rgba(190,220,255,${0.25 + strength * 0.4})`; ctx.lineWidth = 1.6;
  const rnd = seeded(31);
  ctx.beginPath();
  for (let i = 0; i < 130 * strength; i++) {
    const x = (rnd() * W + t * 260) % W, y = (rnd() * H + t * 620) % H;
    ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 20);
  }
  ctx.stroke();
}

function paintLighthouseTower(ctx, x, baseY, s, lit, t) {
  // striped tower rising off the right of the dock
  const topY = baseY - 430 * s;
  poly(ctx, [[x, baseY], [x + 26 * s, topY], [x + 104 * s, topY], [x + 130 * s, baseY]], '#e8e2d4');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, baseY); ctx.lineTo(x + 26 * s, topY); ctx.lineTo(x + 104 * s, topY); ctx.lineTo(x + 130 * s, baseY);
  ctx.closePath(); ctx.clip();
  for (let i = 0; i < 4; i++) rect(ctx, x - 10, topY + (46 + i * 104) * s, 160 * s, 52 * s, '#b23a2e');
  rect(ctx, x, topY, 30 * s, 440 * s, 'rgba(255,255,255,0.25)');
  rect(ctx, x + 96 * s, topY, 40 * s, 440 * s, 'rgba(20,30,50,0.28)');
  ctx.restore();
  rect(ctx, x + 12 * s, topY - 14 * s, 106 * s, 16 * s, '#26343f');           // gallery
  rect(ctx, x + 30 * s, topY - 74 * s, 70 * s, 62 * s, lit ? '#ffe9a8' : '#33475c'); // lamp glass
  ctx.strokeStyle = '#26343f'; ctx.lineWidth = 4 * s;
  ctx.strokeRect(x + 30 * s, topY - 74 * s, 70 * s, 62 * s);
  ctx.beginPath(); ctx.moveTo(x + 65 * s, topY - 74 * s); ctx.lineTo(x + 65 * s, topY - 12 * s); ctx.stroke();
  poly(ctx, [[x + 20 * s, topY - 74 * s], [x + 65 * s, topY - 118 * s], [x + 110 * s, topY - 74 * s]], '#8c2f24');
  if (lit) {
    const ang = Math.sin(t * 0.5) * 0.5;
    const g = ctx.createRadialGradient(x + 65 * s, topY - 43 * s, 4, x + 65 * s, topY - 43 * s, 190 * s);
    g.addColorStop(0, 'rgba(255,236,170,0.95)'); g.addColorStop(1, 'rgba(255,236,170,0)');
    ellipse(ctx, x + 65 * s, topY - 43 * s, 190 * s, 190 * s, g);
    ctx.save(); ctx.translate(x + 65 * s, topY - 43 * s); ctx.rotate(ang);
    poly(ctx, [[0, 0], [-620, -52], [-620, 52]], 'rgba(255,232,160,0.30)');
    ctx.restore();
  }
}

export function paintDock(ctx, t, s) {
  paintSkyAndSea(ctx, t, s.storm);
  paintLighthouseTower(ctx, 1052, 596, 1.02, s.flags.lampLit, t);
  // stone quay + wooden dock planks
  poly(ctx, [[0, 582], [1280, 560], [1280, 720], [0, 720]], '#4c4238');
  for (let i = 0; i < 9; i++) {
    rect(ctx, 0, 586 + i * 16, 1050, 3, 'rgba(0,0,0,0.35)');
    rect(ctx, 0, 589 + i * 16, 1050, 12, i % 2 ? '#6b543c' : '#755c41');
  }
  for (let x = 60; x < 1040; x += 118) rect(ctx, x, 584, 4, 136, 'rgba(0,0,0,0.3)');
  // Bram's boat, bobbing
  const bob = Math.sin(t * 1.3) * 5;
  ctx.save(); ctx.translate(705, 492 + bob); ctx.rotate(Math.sin(t * 1.3) * 0.02);
  poly(ctx, [[-120, 0], [120, 0], [84, 52], [-78, 52]], '#7a4a2b');
  rect(ctx, -120, -10, 240, 13, '#96603a');
  rect(ctx, -4, -128, 8, 122, '#5d3d24');
  poly(ctx, [[4, -124], [4, -18], [76, -18]], 'rgba(240,230,205,0.92)');
  poly(ctx, [[-4, -110], [-4, -18], [-58, -18]], 'rgba(214,120,90,0.9)');
  ctx.fillStyle = '#ffeec4'; ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('THE GULL', 0, 34);
  ctx.restore();
  // crates, barrels, tide-chart board
  for (const [x, y, w] of [[392, 512, 66], [462, 528, 54], [420, 452, 58]]) {
    rect(ctx, x, y, w, w * 0.82, '#8a6a44');
    ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, w * 0.82);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + w * 0.82);
    ctx.moveTo(x + w, y); ctx.lineTo(x, y + w * 0.82); ctx.stroke();
  }
  rect(ctx, 116, 318, 12, 190, '#5d4630'); rect(ctx, 196, 318, 12, 190, '#5d4630');
  rect(ctx, 100, 300, 124, 152, '#2e4a5e');
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 4; ctx.strokeRect(100, 300, 124, 152);
  ctx.fillStyle = '#ffeec4'; ctx.font = 'bold 19px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('TIDES', 162, 330);
  ctx.strokeStyle = '#a8d8ff'; ctx.lineWidth = 3; ctx.beginPath();
  for (let x = 0; x <= 100; x += 4) ctx.lineTo(112 + x, 386 + Math.sin(x / 13) * 26);
  ctx.stroke();
  ctx.strokeStyle = '#e86a5a'; ctx.beginPath(); ctx.arc(162, 386, 52, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd98a'; ctx.font = '15px Georgia';
  ctx.fillText('storm by noon!', 162, 438);
  // red buoy with the key beneath (until taken)
  ellipse(ctx, 322, 540, 52, 18, 'rgba(0,0,0,0.35)');
  poly(ctx, [[292, 538], [306, 478], [340, 478], [354, 538]], '#c23b2a');
  rect(ctx, 300, 500, 46, 14, '#f3e9d2');
  ellipse(ctx, 323, 476, 17, 9, '#8c2f24');
  if (!s.flags.keyTaken) {
    ctx.font = '26px serif'; ctx.textAlign = 'center';
    ctx.fillText('🔑', 366, 548 + Math.sin(t * 3) * 2);
    ellipse(ctx, 366, 536, 20, 20, `rgba(255,217,138,${0.25 + Math.sin(t * 3) * 0.15})`);
  }
  // rope coil (until taken / traded)
  if (!s.flags.ropeTaken) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.ellipse(510, 566 - i * 7, 46 - i * 8, 15 - i * 2, 0, 0, Math.PI * 2);
      ctx.strokeStyle = i % 2 ? '#b99a68' : '#cdb183'; ctx.lineWidth = 8; ctx.stroke();
    }
  }
  // workshop door in the tower base
  rect(ctx, 1078, 404, 92, 188, '#4a3220');
  ctx.strokeStyle = '#2c1c10'; ctx.lineWidth = 4; ctx.strokeRect(1078, 404, 92, 188);
  for (let x = 1096; x < 1164; x += 17) rect(ctx, x, 408, 3, 180, 'rgba(0,0,0,0.4)');
  ellipse(ctx, 1152, 500, 8, 8, '#c9a24d');
  if (!s.flags.workshopOpen) { ctx.font = '30px serif'; ctx.textAlign = 'center'; ctx.fillText('🔒', 1124, 470); }
  // cave path sign, far left
  poly(ctx, [[0, 720], [0, 520], [70, 560], [120, 720]], '#3a342c');
  rect(ctx, 26, 470, 9, 90, '#5d4630');
  poly(ctx, [[14, 462], [96, 452], [104, 484], [18, 494]], '#6b543c');
  ctx.fillStyle = '#ffeec4'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('TIDE CAVE ◀', 58, 480);
  paintBram(ctx, 906, 586, t, s.flags.hasLantern);
}

export function paintWorkshop(ctx, t, s) {
  rect(ctx, 0, 0, W, H, grad(ctx, 0, 0, 0, H, [[0, '#5a4230'], [0.7, '#6e5138'], [1, '#4a3626']]));
  for (let x = 0; x < W; x += 92) rect(ctx, x, 0, 3, 600, 'rgba(0,0,0,0.22)');
  poly(ctx, [[0, 600], [1280, 600], [1280, 720], [0, 720]], '#3d2c1e');
  for (let i = 0; i < 7; i++) rect(ctx, 0, 606 + i * 17, W, 3, 'rgba(0,0,0,0.4)');
  // round window with the storm outside
  ellipse(ctx, 1090, 190, 96, 96, '#7d93a8');
  ellipse(ctx, 1090, 190, 86, 86, grad(ctx, 0, 104, 0, 276, [[0, '#33475c'], [1, '#e8906a']]));
  ctx.strokeStyle = '#2c1c10'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(1090, 190, 92, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 6; ctx.beginPath();
  ctx.moveTo(998, 190); ctx.lineTo(1182, 190); ctx.moveTo(1090, 98); ctx.lineTo(1090, 282); ctx.stroke();
  if (s.storm > 0.4) paintRain(ctx, t, 0.5);
  // hanging lamp, warm pool of light
  rect(ctx, 638, 0, 4, 96, '#2c1c10');
  poly(ctx, [[596, 140], [640, 92], [684, 140]], '#2e5e4e');
  ellipse(ctx, 640, 152, 16, 20, '#ffd98a');
  const g = ctx.createRadialGradient(640, 160, 10, 640, 160, 430);
  g.addColorStop(0, 'rgba(255,214,140,0.4)'); g.addColorStop(1, 'rgba(255,214,140,0)');
  ellipse(ctx, 640, 300, 460, 330, g);
  // shelf with jars, wicks and the polishing cloth
  rect(ctx, 410, 300, 330, 14, '#4a3220');
  const rnd = seeded(5);
  for (let i = 0; i < 7; i++) {
    const x = 428 + i * 44, h = 44 + rnd() * 34;
    rect(ctx, x, 300 - h, 32, h, ['#7d9db5', '#a8b58a', '#c2a878', '#9db5a8'][i % 4]);
    rect(ctx, x + 3, 300 - h - 8, 26, 9, '#5d4630');
  }
  if (!s.flags.clothTaken) {
    poly(ctx, [[700, 300], [712, 262], [752, 258], [764, 300]], '#e8ddc4');
    ctx.font = '24px serif'; ctx.textAlign = 'center'; ctx.fillText('🧽', 732, 252);
  }
  // oil barrel
  poly(ctx, [[214, 430], [306, 430], [318, 596], [202, 596]], '#5e4a30');
  for (const y of [462, 516, 570]) rect(ctx, 206, y, 108, 9, '#33302c');
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('LAMP', 260, 500); ctx.fillText('OIL', 260, 522);
  // workbench with tools, crank in its chalk outline, oil can beside
  rect(ctx, 392, 486, 262, 20, '#7a5a38');
  rect(ctx, 406, 506, 18, 92, '#5d4630'); rect(ctx, 622, 506, 18, 92, '#5d4630');
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
  ctx.beginPath(); ctx.arc(520, 462, 34, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  if (!s.flags.crankTaken) drawCrank(ctx, 520, 462, 1, t);
  for (const [x, e] of [[436, '🔨'], [588, '🔧'], [618, '🪛']]) {
    ctx.font = '28px serif'; ctx.textAlign = 'center'; ctx.fillText(e, x, 482);
  }
  if (!s.flags.oilCanTaken) { ctx.font = '40px serif'; ctx.fillText('🛢️', 680, 592); }
  // drawer unit with matches
  rect(ctx, 664, 470, 140, 128, '#6b4a2e');
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = '#3d2c1e'; ctx.lineWidth = 3;
    ctx.strokeRect(676, 482 + i * 40, 116, 32);
    ellipse(ctx, 734, 498 + i * 40, 7, 5, '#c9a24d');
  }
  if (!s.flags.matchesTaken) { ctx.font = '26px serif'; ctx.textAlign = 'center'; ctx.fillText('🔥', 734, 462); }
  // logbook on its stand
  poly(ctx, [[884, 596], [906, 470], [928, 596]], '#4a3220');
  poly(ctx, [[838, 470], [906, 446], [974, 470], [974, 512], [906, 490], [838, 512]], '#f6ead0');
  ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#7a6248'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(850, 478 + i * 8); ctx.lineTo(896, 466 + i * 8);
    ctx.moveTo(916, 466 + i * 8); ctx.lineTo(962, 478 + i * 8); ctx.stroke();
  }
  ctx.fillStyle = '#8c2f24'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('LOGBOOK', 906, 440);
  // door back to dock + stairs up
  rect(ctx, 56, 350, 104, 248, '#4a3220');
  ctx.strokeStyle = '#2c1c10'; ctx.lineWidth = 4; ctx.strokeRect(56, 350, 104, 248);
  ellipse(ctx, 142, 478, 8, 8, '#c9a24d');
  for (let i = 0; i < 7; i++) rect(ctx, 1046 + i * 30, 566 - i * 40, 96, 16, i % 2 ? '#6b543c' : '#755c41');
  ctx.strokeStyle = '#3d2c1e'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(1040, 520); ctx.lineTo(1246, 268); ctx.stroke();
}

export function paintCave(ctx, t, s) {
  rect(ctx, 0, 0, W, H, grad(ctx, 0, 0, 0, H, [[0, '#0d2233'], [0.6, '#14384a'], [1, '#0a1c28']]));
  // rock walls
  const rnd = seeded(11);
  for (let i = 0; i < 60; i++) {
    const x = rnd() * W, y = rnd() * 560, r = 40 + rnd() * 110;
    ellipse(ctx, x, y, r, r * 0.62, `rgba(${26 + rnd() * 30},${58 + rnd() * 30},${74 + rnd() * 30},0.5)`);
  }
  // stalactites
  for (let i = 0; i < 17; i++) {
    const x = i * 78 + (i % 3) * 18, len = 90 + ((i * 53) % 130);
    poly(ctx, [[x, 0], [x + 44, 0], [x + 20, len]], '#1d4258');
    poly(ctx, [[x + 8, 0], [x + 22, 0], [x + 20, len]], 'rgba(160,220,235,0.18)');
  }
  poly(ctx, [[0, 600], [1280, 584], [1280, 720], [0, 720]], '#102c3c');
  // glowing tide pools
  for (const [x, y, rx] of [[1010, 566, 170], [1180, 606, 110], [880, 612, 90]]) {
    ellipse(ctx, x, y, rx, 26, 'rgba(64,224,190,0.28)');
    ellipse(ctx, x, y, rx * 0.66, 16, `rgba(120,255,220,${0.3 + Math.sin(t * 2 + x) * 0.12})`);
  }
  ctx.font = '24px serif'; ctx.textAlign = 'center';
  ctx.fillText('🦀', 962, 560); ctx.fillText('⭐', 1086, 580); ctx.fillText('🐚', 1150, 606);
  // bell mural
  rect(ctx, 486, 238, 268, 196, 'rgba(214,196,160,0.14)');
  ctx.strokeStyle = 'rgba(255,217,138,0.55)'; ctx.lineWidth = 3; ctx.strokeRect(486, 238, 268, 196);
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(620, 330, 52, Math.PI, 0); ctx.stroke();
  poly(ctx, [[568, 330], [672, 330], [686, 372], [554, 372]], 'rgba(255,217,138,0.75)');
  ellipse(ctx, 620, 388, 14, 14, '#ffd98a');
  ctx.strokeStyle = 'rgba(140,220,240,0.8)'; ctx.lineWidth = 3;
  for (let r = 0; r < 3; r++) {
    ctx.beginPath();
    for (let x = 0; x <= 220; x += 5) ctx.lineTo(510 + x, 404 + r * 12 + Math.sin(x / 16 + t * 1.5) * 5);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffeec4'; ctx.font = 'bold 16px Georgia';
  ctx.fillText('“WHEN LIGHT FAILS, SOUND REMAINS”', 620, 262);
  // winch + chain + grate
  rect(ctx, 286, 500, 20, 100, '#3d2c1e'); rect(ctx, 392, 500, 20, 100, '#3d2c1e');
  ellipse(ctx, 349, 486, 66, 66, '#4a3a28');
  ellipse(ctx, 349, 486, 48, 48, '#6b543c');
  ellipse(ctx, 349, 486, 15, 15, '#2c1c10');
  if (s.flags.crankFitted) drawCrank(ctx, 349, 486, 1.15, 0);
  ctx.strokeStyle = '#9db5c4'; ctx.lineWidth = 4; ctx.setLineDash([8, 6]);
  ctx.beginPath(); ctx.moveTo(408, 470); ctx.lineTo(700, s.flags.grateOpen ? 392 : 492); ctx.stroke();
  ctx.setLineDash([]);
  const gy = s.flags.grateOpen ? 396 : 500;
  rect(ctx, 648, gy, 210, 92, 'rgba(30,40,50,0.9)');
  ctx.strokeStyle = '#8fa8ba'; ctx.lineWidth = 6;
  for (let x = 660; x <= 846; x += 26) { ctx.beginPath(); ctx.moveTo(x, gy + 4); ctx.lineTo(x, gy + 88); ctx.stroke(); }
  ctx.strokeRect(648, gy, 210, 92);
  if (!s.flags.prismTaken) {
    const glint = 0.6 + Math.sin(t * 4) * 0.4;
    ctx.font = '44px serif'; ctx.fillText('🔷', 753, 548);
    ellipse(ctx, 753, 528, 42, 42, `rgba(140,220,255,${0.22 * glint})`);
  }
  // exit glow
  poly(ctx, [[0, 720], [0, 400], [86, 470], [120, 720]], 'rgba(247,200,115,0.35)');
  // lantern light pool around Mara is drawn by the engine
}

export function paintLampRoom(ctx, t, s) {
  rect(ctx, 0, 0, W, H, grad(ctx, 0, 0, 0, H, [[0, '#26343f'], [0.65, '#33475c'], [1, '#1d2c3a']]));
  // tall storm windows
  for (const x of [196, 936]) {
    rect(ctx, x, 150, 168, 300, grad(ctx, 0, 150, 0, 450, [[0, '#2c4a6b'], [0.7, '#7d7f8e'], [1, '#e8906a']]));
    ctx.strokeStyle = '#141f2a'; ctx.lineWidth = 8; ctx.strokeRect(x, 150, 168, 300);
    ctx.lineWidth = 4; ctx.beginPath();
    ctx.moveTo(x + 84, 150); ctx.lineTo(x + 84, 450);
    ctx.moveTo(x, 300); ctx.lineTo(x + 168, 300); ctx.stroke();
    ctx.strokeStyle = 'rgba(220,240,255,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const wx = x + 12 + ((i * 47 + t * 30) % 144), wy = 160 + ((i * 71 + t * 90) % 280);
      ctx.moveTo(wx, wy); ctx.lineTo(wx - 4, wy + 14);
    }
    ctx.stroke();
  }
  if (s.flags.lampLit) {
    const ang = Math.sin(t * 0.45) * 0.42;
    ctx.save(); ctx.translate(640, 330); ctx.rotate(ang);
    poly(ctx, [[0, 0], [-760, -86], [-760, 86]], 'rgba(255,232,160,0.34)');
    poly(ctx, [[0, 0], [760, -86], [760, 86]], 'rgba(255,232,160,0.22)');
    ctx.restore();
  }
  poly(ctx, [[0, 600], [1280, 600], [1280, 720], [0, 720]], '#223140');
  for (let x = 0; x < W; x += 106) rect(ctx, x, 600, 3, 120, 'rgba(0,0,0,0.4)');
  // the great lens: honeycomb of prisms on a brass pedestal
  poly(ctx, [[540, 600], [580, 512], [700, 512], [740, 600]], '#6b543c');
  rect(ctx, 520, 492, 240, 24, '#8a6a44');
  const lit = s.flags.lampLit;
  ellipse(ctx, 640, 330, 168, 172, lit ? '#ffe9a8' : '#9fc4d8');
  ellipse(ctx, 640, 330, 168, 172, grad(ctx, 472, 158, 808, 502,
    lit ? [[0, 'rgba(255,255,240,0.95)'], [0.5, 'rgba(255,217,138,0.55)'], [1, 'rgba(230,160,60,0.8)']]
        : [[0, 'rgba(230,248,255,0.85)'], [0.5, 'rgba(140,190,215,0.5)'], [1, 'rgba(70,110,140,0.75)']]));
  ctx.strokeStyle = 'rgba(38,52,63,0.75)'; ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath(); ctx.ellipse(640, 330, Math.abs(i) * 46 + 8, 172, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(640, 330, 168, Math.abs(i) * 48 + 8, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = '#26343f'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(640, 330, 172, 0, Math.PI * 2); ctx.stroke();
  // empty / filled prism socket, front and centre
  if (s.flags.prismInstalled) {
    ctx.font = '54px serif'; ctx.textAlign = 'center'; ctx.fillText('💎', 640, 352);
  } else {
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3; ctx.setLineDash([7, 6]);
    ctx.strokeRect(606, 296, 68, 68); ctx.setLineDash([]);
    ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('PRISM?', 640, 388);
  }
  if (lit) {
    const g = ctx.createRadialGradient(640, 330, 8, 640, 330, 330);
    g.addColorStop(0, 'rgba(255,240,190,0.85)'); g.addColorStop(1, 'rgba(255,240,190,0)');
    ellipse(ctx, 640, 330, 330, 330, g);
  }
  // oil reservoir with gauge
  rect(ctx, 838, 452, 116, 148, '#5e4a30');
  ctx.strokeStyle = '#2c1c10'; ctx.lineWidth = 4; ctx.strokeRect(838, 452, 116, 148);
  const oilH = s.flags.oilPoured ? 104 : 8;
  rect(ctx, 848, 600 - oilH, 96, oilH, '#d8a03c');
  ctx.fillStyle = '#ffeec4'; ctx.font = 'bold 16px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(s.flags.oilPoured ? 'OIL ✓' : 'OIL — EMPTY', 896, 440);
  // bell rope with tassel
  ctx.strokeStyle = '#cdb183'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(1052, 60);
  ctx.quadraticCurveTo(1052 + Math.sin(t * 1.2) * 9, 320, 1052 + Math.sin(t * 1.2) * 14, 540); ctx.stroke();
  ctx.font = '40px serif'; ctx.fillText('🔔', 1052 + Math.sin(t * 1.2) * 14, 584);
  // stairs down
  for (let i = 0; i < 6; i++) rect(ctx, 44 + i * 26, 566 - i * 38, 92, 15, i % 2 ? '#3d5266' : '#465e75');
  // ritual checklist plaque — the story's recipe, readable in screenshots
  rect(ctx, 452, 56, 376, 92, 'rgba(10,24,40,0.88)');
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 3; ctx.strokeRect(452, 56, 376, 92);
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 17px Georgia';
  ctx.fillText('THE LIGHTING RITUAL', 640, 82);
  ctx.font = '16px Georgia'; ctx.fillStyle = '#ffeec4';
  const steps = [
    `${s.flags.prismInstalled ? '✓' : '○'} prism`, `${s.flags.oilPoured ? '✓' : '○'} oil`,
    `${s.flags.wound ? '✓' : '○'} crank`, `${s.flags.lampLit ? '✓' : '○'} flame`,
    `${s.flags.bellRung ? '✓' : '○'} bell`,
  ];
  ctx.fillText(steps.join('   ·   '), 640, 112);
  ctx.fillStyle = '#a8d8ff'; ctx.font = 'italic 14px Georgia';
  ctx.fillText('flame last, then ring so the boats hear', 640, 136);
}

function drawCrank(ctx, x, y, scale, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(t ? Math.sin(t * 2) * 0.14 : 0.5); ctx.scale(scale, scale);
  ctx.strokeStyle = '#8fa8ba'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(34, 0); ctx.lineTo(34, -26); ctx.stroke();
  ellipse(ctx, 34, -32, 10, 10, '#b23a2e');
  ellipse(ctx, 0, 0, 11, 11, '#5d6d7a');
  ctx.restore();
}

// Mara: yellow raincoat, red scarf, dark bob — readable by silhouette.
export function paintMara(ctx, x, groundY, facing, walkPhase, moving, t) {
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 5 : Math.sin(t * 1.8) * 1.6;
  const y = groundY - bob;
  ellipse(ctx, x, groundY + 6, 34, 9, 'rgba(0,0,0,0.35)');
  ctx.save(); ctx.translate(x, y); ctx.scale(facing, 1);
  const swing = moving ? Math.sin(walkPhase) * 17 : 0;
  // legs + boots
  ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -62); ctx.lineTo(-6 + swing, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -62); ctx.lineTo(8 - swing, -8); ctx.stroke();
  ellipse(ctx, -4 + swing, -5, 13, 7, '#b23a2e');
  ellipse(ctx, 10 - swing, -5, 13, 7, '#b23a2e');
  // raincoat body
  poly(ctx, [[-27, -58], [-20, -138], [0, -150], [22, -138], [29, -58], [12, -50], [-12, -50]], '#e8b93c');
  poly(ctx, [[8, -146], [22, -138], [29, -58], [12, -50], [6, -96]], 'rgba(160,110,20,0.45)');
  rect(ctx, -24, -92, 50, 8, '#8c6a1c'); // belt
  // arm swinging
  ctx.strokeStyle = '#d8a92e'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(14, -132); ctx.lineTo(24 - swing * 0.7, -84); ctx.stroke();
  ellipse(ctx, 24 - swing * 0.7, -80, 8, 8, '#f0c8a0');
  // head, bob hair, face
  ellipse(ctx, 2, -168, 24, 27, '#f0c8a0');
  ctx.beginPath(); ctx.arc(0, -176, 26, Math.PI * 0.95, Math.PI * 2.05); ctx.fillStyle = '#33302c'; ctx.fill();
  poly(ctx, [[-26, -176], [-24, -138], [-8, -146], [-10, -182]], '#33302c');
  poly(ctx, [[24, -178], [26, -140], [12, -148], [12, -184]], '#33302c');
  ellipse(ctx, 13, -166, 3.4, 4.6, '#26343f');            // eye
  ctx.strokeStyle = '#a85a4a'; ctx.lineWidth = 2.4;       // smile
  ctx.beginPath(); ctx.arc(12, -154, 7, Math.PI * 0.15, Math.PI * 0.75); ctx.stroke();
  ellipse(ctx, 19, -156, 6, 4, 'rgba(232,130,110,0.65)'); // cheek
  // red scarf, fluttering
  const flut = Math.sin(t * 5) * 5;
  poly(ctx, [[-14, -146], [18, -148], [16, -134], [-12, -132]], '#b23a2e');
  poly(ctx, [[-12, -140], [-44, -128 + flut], [-40, -112 + flut], [-10, -126]], '#c23b2a');
  ctx.restore();
}

// Bram: tall fisherman, grey beard, blue sweater, cap, lantern (until traded).
export function paintBram(ctx, x, groundY, t, lanternGiven) {
  const bob = Math.sin(t * 1.4) * 1.8, y = groundY - bob;
  ellipse(ctx, x, groundY + 6, 38, 10, 'rgba(0,0,0,0.35)');
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = '#33475c'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-10, -78); ctx.lineTo(-12, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -78); ctx.lineTo(14, -8); ctx.stroke();
  ellipse(ctx, -10, -5, 15, 8, '#26343f'); ellipse(ctx, 16, -5, 15, 8, '#26343f');
  poly(ctx, [[-34, -72], [-28, -168], [0, -182], [30, -168], [36, -72], [14, -62], [-16, -62]], '#2e5e7a');
  poly(ctx, [[14, -176], [30, -168], [36, -72], [14, -62], [10, -120]], 'rgba(16,40,58,0.5)');
  for (let i = 0; i < 4; i++) rect(ctx, -30, -150 + i * 22, 64, 5, 'rgba(255,255,255,0.16)');
  ctx.strokeStyle = '#2e5e7a'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(-26, -160); ctx.lineTo(-44, -96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(28, -160); ctx.lineTo(46, -104); ctx.stroke();
  ellipse(ctx, -44, -90, 9, 9, '#e0b48e'); ellipse(ctx, 46, -98, 9, 9, '#e0b48e');
  if (!lanternGiven) {
    ctx.font = '34px serif'; ctx.textAlign = 'center';
    ctx.fillText('🏮', 52, -66 + Math.sin(t * 2.2) * 3);
    ellipse(ctx, 52, -78, 34, 34, `rgba(255,205,110,${0.2 + Math.sin(t * 6) * 0.07})`);
  }
  ellipse(ctx, 0, -202, 25, 28, '#e0b48e');
  poly(ctx, [[-22, -196], [22, -196], [14, -140], [0, -132], [-14, -140]], '#c8c2b4'); // beard
  ellipse(ctx, -9, -206, 3.4, 4.6, '#26343f'); ellipse(ctx, 10, -206, 3.4, 4.6, '#26343f');
  ctx.strokeStyle = '#8a8074'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-16, -216); ctx.lineTo(-3, -214); ctx.moveTo(4, -214); ctx.lineTo(17, -216); ctx.stroke();
  poly(ctx, [[-27, -224], [27, -224], [20, -244], [-20, -244]], '#8c2f24'); // cap
  rect(ctx, -34, -228, 68, 7, '#6e241b');
  ctx.restore();
}

export function paintHotspotMarkers(ctx, hotspots, t, hoverId) {
  for (const h of hotspots) {
    const active = h.id === hoverId;
    ctx.save();
    ctx.strokeStyle = active ? '#ffd98a' : 'rgba(255,217,138,0.75)';
    ctx.lineWidth = active ? 4 : 2.5;
    ctx.setLineDash([9, 7]); ctx.lineDashOffset = -t * 22;
    ctx.beginPath();
    ctx.roundRect(h.x, h.y, h.w, h.h, 14); ctx.stroke();
    ctx.setLineDash([]);
    const label = h.label;
    ctx.font = 'bold 15px Georgia';
    const tw = ctx.measureText(label).width + 18;
    const lx = Math.max(4, Math.min(W - tw - 4, h.x + h.w / 2 - tw / 2));
    const ly = Math.max(52, h.y - 30);
    rect(ctx, lx, ly, tw, 24, active ? 'rgba(140,100,10,0.95)' : 'rgba(8,20,34,0.88)');
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 1.5; ctx.strokeRect(lx, ly, tw, 24);
    ctx.fillStyle = '#ffeec4'; ctx.textAlign = 'center';
    ctx.fillText(label, lx + tw / 2, ly + 17);
    ctx.restore();
  }
}

export const PAINTERS = { dock: paintDock, workshop: paintWorkshop, cave: paintCave, lamp: paintLampRoom };
