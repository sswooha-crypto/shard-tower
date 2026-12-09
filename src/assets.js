/**
 * assets.js — Curated Moonlight Forge K-Dot 2.5D Asset & Warm Web-Audio SFX Loader (v2.2)
 * Loads all 5 Joseon Weapons (쌍수도/환도/비수/각궁/법장 × 5 tiers) + Shield Stance prop + 20 MIT pixelfx VFX sheets!
 */

const V = 'v9140polish';

export const VFX_META = {
  sword_slash:       { w: 136, h: 104, px: 44,  py: 92,  cols: 5,  count: 24,  fps: 42, scale: 1.05 },
  double_slash:      { w: 164, h: 108, px: 44,  py: 92,  cols: 5,  count: 25,  fps: 44, scale: 1.02 },
  heavy_cleave:      { w: 208, h: 116, px: 68,  py: 96,  cols: 6,  count: 58,  fps: 52, scale: 0.96 },
  spin_slash:        { w: 208, h: 104, px: 104, py: 84,  cols: 4,  count: 25,  fps: 44, scale: 1.05 },
  hit_spark:         { w: 136, h: 80,  px: 44,  py: 64,  cols: 4,  count: 16,  fps: 38, scale: 0.88 },
  crit_hit:          { w: 216, h: 136, px: 84,  py: 106, cols: 5,  count: 28,  fps: 44, scale: 0.72 },
  parry:             { w: 200, h: 112, px: 100, py: 96,  cols: 5,  count: 31,  fps: 46, scale: 0.88 },
  magic_hit:         { w: 144, h: 112, px: 76,  py: 56,  cols: 5,  count: 28,  fps: 46, scale: 0.76 },
  sunburst:          { w: 128, h: 128, px: 64,  py: 64,  cols: 6,  count: 18,  fps: 46, scale: 0.68 },
  feather_burst:     { w: 136, h: 136, px: 68,  py: 68,  cols: 6,  count: 18,  fps: 44, scale: 0.72 },
  small_explosion:   { w: 144, h: 115, px: 72,  py: 82,  cols: 4,  count: 16,  fps: 42, scale: 0.95 },
  flame_pillar:      { w: 104, h: 144, px: 52,  py: 120, cols: 6,  count: 18,  fps: 46, scale: 0.82 },
  smite:             { w: 224, h: 176, px: 112, py: 148, cols: 9,  count: 85,  fps: 64, scale: 0.94 },
  holy_pillar:       { w: 192, h: 232, px: 96,  py: 204, cols: 12, count: 106, fps: 72, scale: 0.86 },
  lightning_strike:  { w: 240, h: 264, px: 120, py: 228, cols: 11, count: 91,  fps: 68, scale: 0.88 },
  thunderclap:       { w: 288, h: 156, px: 144, py: 124, cols: 6,  count: 58,  fps: 56, scale: 0.86 },
  magic_circle_cast: { w: 200, h: 220, px: 100, py: 192, cols: 12, count: 118, fps: 74, scale: 0.72 },
  star_fall:         { w: 232, h: 172, px: 124, py: 150, cols: 8,  count: 76,  fps: 62, scale: 0.92 },
  dark_explosion:    { w: 280, h: 248, px: 140, py: 206, cols: 11, count: 115, fps: 72, scale: 0.80 },
  arcane_beam:       { w: 264, h: 100, px: 26,  py: 84,  cols: 4,  count: 36,  fps: 52, scale: 1.28 },
};

const HERO_KEYS = [
  'hero_base', 'hero_berserker', 'hero_paladin', 'hero_ranger', 'hero_sniper',
  'hero_sorcerer', 'hero_summoner', 'hero_blade_dancer', 'hero_arcane_blade',
  'hero_railgun_archer', 'hero_star_emperor',
];
const MOB_KEYS = ['mob_slime', 'mob_archer', 'mob_golem', 'mob_goblin', 'boss_warden', 'boss_dragon'];
const RANGER_POSES = ['run0', 'run1', 'atk0', 'atk1'];
const FORGE_POSES = ['idle0', 'idle1', 'windup', 'slam'];
const SWORD_POSES = ['idle', 'windup', 'slash', 'slam'];
const ACTION_POSES = ['idle', 'windup', 'slash', 'slam'];
const MOB_4POSE_KEYS = ['boss_warden', 'boss_dragon', 'mob_slime', 'mob_archer', 'mob_golem'];
const MOB_POSES = ['idle', 'windup', 'attack', 'hurt'];

export const CHAPTER_THEMES = {
  hanok:    { key: 'hanok',    label: '달빛 한옥', icon: '🏯', particle: 'petal',  colA: '#fbcfe8', colB: '#fef08a' },
  bamboo:   { key: 'bamboo',   label: '청옥 대숲', icon: '🎋', particle: 'bamboo', colA: '#6ee7b7', colB: '#a7f3d0' },
  fortress: { key: 'fortress', label: '도깨비 성', icon: '🔥', particle: 'ember',  colA: '#fb923c', colB: '#f43f5e' },
  snow:     { key: 'snow',     label: '설산 천궁', icon: '❄️', particle: 'snow',   colA: '#e0f2fe', colB: '#fde047' },
};

export function getChapterBgKey(floor = 1, isDuelTower = false, towerNum = 1) {
  const fl = Math.max(1, Number(floor || 1));
  if (isDuelTower) {
    if (towerNum >= 2 || fl >= 100) return 'snow';
    if (fl >= 70) return 'fortress';
    if (fl >= 40) return 'bamboo';
    return 'hanok';
  }
  // v9.13.0 Rotate across all 4 Joseon Wuxia realms every 25 floors (1~25F 한옥 / 26~50F 대숲 / 51~75F 도깨비 성 / 76~100F 설산 천궁 / 101F+ 순환!)
  const order = ['hanok', 'bamboo', 'fortress', 'snow'];
  return order[Math.floor((fl - 1) / 25) % 4];
}

export function getChapterTheme(bgKey) {
  return CHAPTER_THEMES[bgKey] || CHAPTER_THEMES.hanok;
}

export const ART = {
  bg: null,
  bgs: { hanok: null, bamboo: null, fortress: null, snow: null },
  forgeBg: null,
  anvil: null,
  hammer: null,
  weapons: { sword: [], hwando: [], dagger: [], bow: [], staff: [], shield: [] },
  entities: {},
  mobPoses: {},
  rangerPoses: {},
  forgePoses: {},
  swordPoses: {},
  hwandoPoses: {},
  spearPoses: {},
  staffPoses: {},
  vfx: {},
};

const _whiteCache = new Map();
const _featheredVfxCache = new Map();
const TALL_PILLAR_VFX = new Set(['magic_circle_cast', 'holy_pillar', 'lightning_strike']);

/**
 * v9.10.0 One-time cached top-edge alpha feathering for tall pillar VFX sprite sheets
 * (eliminates flat rectangular horizontal top cutoff on magic_circle_cast / holy_pillar / lightning_strike!)
 */
export function getVfxSheet(key) {
  const img = ART.vfx[key];
  if (!img || !img.naturalWidth) return null;
  if (!TALL_PILLAR_VFX.has(key)) return img;
  if (_featheredVfxCache.has(key)) return _featheredVfxCache.get(key);
  const m = VFX_META[key];
  if (!m) return img;
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const rows = Math.ceil(m.count / m.cols);
  const fadeH = Math.max(18, Math.round(m.h * 0.28));
  g.globalCompositeOperation = 'destination-in';
  for (let row = 0; row < rows; row++) {
    const y0 = row * m.h;
    const grad = g.createLinearGradient(0, y0, 0, y0 + fadeH);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0.65)');
    grad.addColorStop(1, 'rgba(255,255,255,1)');
    g.fillStyle = grad;
    g.fillRect(0, y0, c.width, fadeH);
    g.fillStyle = '#ffffff';
    g.fillRect(0, y0 + fadeH, c.width, m.h - fadeH);
  }
  _featheredVfxCache.set(key, c);
  return c;
}

function loadImg(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth > 0 ? img : null);
    img.onerror = () => resolve(null);
    img.src = `${src}?v=${V}`;
  });
}

export async function loadAllAssets() {
  const jobs = [
    loadImg('./art/arena_moonlight_hanok.jpg').then(i => { ART.bg = i; ART.bgs.hanok = i; }),
    loadImg('./art/arena_bamboo_forest.jpg').then(i => { ART.bgs.bamboo = i; }),
    loadImg('./art/arena_crimson_fortress.jpg').then(i => { ART.bgs.fortress = i; }),
    loadImg('./art/arena_snow_palace.jpg').then(i => { ART.bgs.snow = i; }),
    loadImg('./art/forge_moonlight_hanok.jpg').then(i => { ART.forgeBg = i; }),
    loadImg('./art/sprites/anvil.png').then(i => { ART.anvil = i; }),
    loadImg('./art/sprites/forge_hammer.png').then(i => { ART.hammer = i; }),
  ];
  for (const cls of ['sword', 'hwando', 'dagger', 'bow', 'staff', 'shield']) {
    for (let t = 0; t < 5; t++) {
      jobs.push(loadImg(`./art/sprites/${cls}_t${t}.png`).then(i => { ART.weapons[cls][t] = i; }));
    }
  }
  for (const k of [...HERO_KEYS, ...MOB_KEYS]) {
    ART.entities[k] = [null, null];
    jobs.push(loadImg(`./art/entities/${k}_0.png`).then(i => { ART.entities[k][0] = i; }));
    jobs.push(loadImg(`./art/entities/${k}_1.png`).then(i => { ART.entities[k][1] = i; }));
  }
  for (const pose of RANGER_POSES) {
    jobs.push(loadImg(`./art/entities/hero_ranger_${pose}.png`).then(i => { ART.rangerPoses[pose] = i; }));
  }
  for (const pose of FORGE_POSES) {
    jobs.push(loadImg(`./art/entities/hero_forge_${pose}.png`).then(i => { ART.forgePoses[pose] = i; }));
  }
  for (const pose of SWORD_POSES) {
    jobs.push(loadImg(`./art/entities/hero_sword_${pose}.png`).then(i => { ART.swordPoses[pose] = i; }));
  }
  for (const pose of ACTION_POSES) {
    jobs.push(loadImg(`./art/entities/hero_hwando_${pose}.png`).then(i => { ART.hwandoPoses[pose] = i; }));
    jobs.push(loadImg(`./art/entities/hero_spear_${pose}.png`).then(i => { ART.spearPoses[pose] = i; }));
    jobs.push(loadImg(`./art/entities/hero_staff_${pose}.png`).then(i => { ART.staffPoses[pose] = i; }));
  }
  for (const mk of MOB_4POSE_KEYS) {
    ART.mobPoses[mk] = {};
    for (const pose of MOB_POSES) {
      jobs.push(loadImg(`./art/entities/${mk}_${pose}.png`).then(i => { ART.mobPoses[mk][pose] = i; }));
    }
  }
  for (const vk of Object.keys(VFX_META)) {
    jobs.push(loadImg(`./art/vfx/vfx_${vk}.png`).then(i => { ART.vfx[vk] = i; }));
  }
  const BATCH = 12;
  for (let i = 0; i < jobs.length; i += BATCH) {
    await Promise.all(jobs.slice(i, i + BATCH));
  }
}

export function getEntityFrame(key, frame = 0) {
  const pair = ART.entities[key];
  if (!pair) return ART.entities.hero_base?.[0] || null;
  return pair[frame % 2] || pair[0] || pair[1] || null;
}

export function getWhiteFlash(img) {
  if (!img || !img.naturalWidth) return null;
  const cached = _whiteCache.get(img.src);
  if (cached) return cached;
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, c.width, c.height);
  _whiteCache.set(img.src, c);
  return c;
}

export function drawCover(ctx, img, w, h, alignY = 0.5) {
  if (!img || !img.naturalWidth) return null;
  const sc = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * sc, dh = img.naturalHeight * sc;
  const dx = (w - dw) / 2;
  const dy = (h - dh) * alignY;
  ctx.drawImage(img, dx, dy, dw, dh);
  return { dx, dy, dw, dh };
}

/**
 * Draws an authentic Joseon K-Dot Arrow (화살) at local (0,0) pointing +X:
 * feathered fletching vanes (tail) + crisp bamboo/gilded shaft + sharp steel broadhead (tip)
 * + subtle wind slipstream (zero sci-fi neon laser bars!).
 */
export function drawKDotArrow(ctx, {
  mega = false,
  scale = 1,
  shaftCol = '#e6c387',
  tipCol = '#f8fafc',
  rimCol = '#fde047',
  featherCol = '#fef3c7',
  windCol = 'rgba(254,249,195,0.45)',
} = {}) {
  const s = (mega ? 1.24 : 1.0) * scale;
  ctx.save();
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 1. Subtle aerodynamic wind slipstream behind fletching (thin air streak, NOT a laser!)
  ctx.strokeStyle = windCol;
  ctx.lineWidth = mega ? 2.0 : 1.3;
  ctx.beginPath();
  ctx.moveTo(mega ? -36 : -28, 0);
  ctx.lineTo(-14, 0);
  ctx.stroke();

  // 2. Dark K-Dot ink silhouette outline (fletching + shaft + broadhead)
  ctx.strokeStyle = '#140c1e';
  ctx.lineWidth = mega ? 5.2 : 4.2;
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(11, 0);
  ctx.stroke();

  // 3. Angled Fletching Feathers (« tail vanes)
  const drawFeather = (x0, sign) => {
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0 - 6.5, sign * 5.6);
    ctx.lineTo(x0 - 1.5, sign * 5.2);
    ctx.lineTo(x0 + 3.5, 0);
    ctx.closePath();
    ctx.fillStyle = featherCol;
    ctx.fill();
    ctx.strokeStyle = '#140c1e';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  };
  drawFeather(-12, -1);
  drawFeather(-12, 1);
  if (mega) {
    drawFeather(-6.5, -1);
    drawFeather(-6.5, 1);
  }

  // 4. Crisp Arrow Shaft (bamboo/iron wood tone + subtle upper sheen)
  ctx.strokeStyle = shaftCol;
  ctx.lineWidth = mega ? 2.8 : 2.1;
  ctx.beginPath();
  ctx.moveTo(-15.5, 0);
  ctx.lineTo(10.5, 0);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-13, -0.6);
  ctx.lineTo(9.5, -0.6);
  ctx.stroke();

  // 5. Sharp Barbed Broadhead Arrowhead (▶ gleaming steel + tier rim)
  ctx.beginPath();
  ctx.moveTo(19.5, 0);
  ctx.lineTo(8.5, -5.2);
  ctx.lineTo(11.2, 0);
  ctx.lineTo(8.5, 5.2);
  ctx.closePath();
  ctx.fillStyle = tipCol;
  ctx.fill();
  ctx.strokeStyle = '#140c1e';
  ctx.lineWidth = 2.0;
  ctx.stroke();

  // Razor leading edge accent along the arrowhead
  ctx.strokeStyle = rimCol;
  ctx.lineWidth = mega ? 1.8 : 1.3;
  ctx.beginPath();
  ctx.moveTo(10.5, -3.6);
  ctx.lineTo(18.5, 0);
  ctx.lineTo(10.5, 3.6);
  ctx.stroke();

  // 6. Sleek Aerodynamic Wind-Break Chevron for Heavy/Piercing Arrows (replaces sci-fi laser!)
  if (mega) {
    ctx.strokeStyle = rimCol;
    ctx.globalAlpha = 0.80;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(4, -10.5);
    ctx.quadraticCurveTo(13, -5, 21.5, 0);
    ctx.quadraticCurveTo(13, 5, 4, 10.5);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(9, -6.5);
    ctx.lineTo(20, 0);
    ctx.lineTo(9, 6.5);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws a fluttering Joseon Paper Talisman (조선 부적) for Robe (✨도포) aura — replaces generic pink orbs!
 */
export function drawKDotTalisman(ctx, {
  scale = 1,
  paperCol = '#fef08a',
  borderCol = '#c084fc',
  glyphCol = '#dc2626',
} = {}) {
  ctx.save();
  ctx.scale(scale, scale);
  // Crisp dark ink outline + rectangular Korean talisman slip
  ctx.fillStyle = '#140c1e';
  ctx.fillRect(-6, -9, 12, 18);
  ctx.fillStyle = paperCol;
  ctx.fillRect(-4.5, -7.5, 9, 15);
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 1.1;
  ctx.strokeRect(-4.5, -7.5, 9, 15);
  // Miniature crimson ink brush glyph strokes inside
  ctx.strokeStyle = glyphCol;
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2, -4.5); ctx.lineTo(2, -4.5);
  ctx.moveTo(0, -5); ctx.lineTo(0, 4.5);
  ctx.moveTo(-2.2, 0.5); ctx.lineTo(2.2, -1);
  ctx.moveTo(-1.8, 3.8); ctx.lineTo(2, 3.2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a razor-sharp flying Joseon Talisman Blade (부적 비검) for Robe bonus spirit shots — zero pink marble!
 */
export function drawKDotTalismanDart(ctx, {
  bodyCol = '#f5d0fe',
  rimCol = '#c084fc',
  glyphCol = '#e11d48',
} = {}) {
  ctx.save();
  // Crisp wind tail behind the talisman dart
  ctx.strokeStyle = 'rgba(216,180,254,0.52)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-22, 0); ctx.lineTo(-8, 0);
  ctx.stroke();
  // Sharp diamond-pointed talisman blade
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.lineTo(2, -5.2);
  ctx.lineTo(-10, -3.4);
  ctx.lineTo(-7.5, 0);
  ctx.lineTo(-10, 3.4);
  ctx.lineTo(2, 5.2);
  ctx.closePath();
  ctx.fillStyle = bodyCol;
  ctx.fill();
  ctx.strokeStyle = '#140c1e';
  ctx.lineWidth = 2.0;
  ctx.stroke();
  // Inner crimson seal stripe & bright edge
  ctx.strokeStyle = glyphCol;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-5, 0); ctx.lineTo(6, 0);
  ctx.stroke();
  ctx.strokeStyle = rimCol;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(2, -4.0); ctx.lineTo(12.5, 0); ctx.lineTo(2, 4.0);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a sharp Dokkaebi Flame Shard (도깨비 불꽃 화탄) for enemy/boss projectiles — replaces plain red marbles!
 */
export function drawKDotFlameDart(ctx, { r = 6 } = {}) {
  const s = Math.max(0.85, r / 6);
  ctx.save();
  ctx.scale(s, s);
  // Pointed teardrop flame silhouette facing +X
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.quadraticCurveTo(3, -6.5, -5, -4.5);
  ctx.lineTo(-13, 0);
  ctx.lineTo(-5, 4.5);
  ctx.quadraticCurveTo(3, 6.5, 10, 0);
  ctx.closePath();
  ctx.fillStyle = '#fb7185';
  ctx.fill();
  ctx.strokeStyle = '#140812';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // Bright ember core
  ctx.beginPath();
  ctx.moveTo(6.5, 0);
  ctx.quadraticCurveTo(1.5, -3.2, -3.5, 0);
  ctx.quadraticCurveTo(1.5, 3.2, 6.5, 0);
  ctx.closePath();
  ctx.fillStyle = '#fef08a';
  ctx.fill();
  ctx.restore();
}

/**
 * v9.9.1 Sleek Razor-Thin Golden Crescent Blade (월광 초승달 칼날) for synMoonAura — zero clunky outline!
 */
export function drawKDotCrescentBlade(ctx, { r = 10, col = '#fde047' } = {}) {
  const R = Math.max(7, r);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.beginPath();
  ctx.moveTo(-R * 0.42, -R * 1.15);
  ctx.bezierCurveTo(R * 0.20, -R * 0.80, R * 0.56, -R * 0.36, R * 0.56, 0);
  ctx.bezierCurveTo(R * 0.56, R * 0.36, R * 0.20, R * 0.80, -R * 0.42, R * 1.15);
  ctx.bezierCurveTo(R * 0.06, R * 0.72, R * 0.34, R * 0.32, R * 0.34, 0);
  ctx.bezierCurveTo(R * 0.34, -R * 0.32, R * 0.06, -R * 0.72, -R * 0.42, -R * 1.15);
  ctx.closePath();
  ctx.fillStyle = col;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-R * 0.22, -R * 0.92);
  ctx.bezierCurveTo(R * 0.24, -R * 0.62, R * 0.54, -R * 0.28, R * 0.54, 0);
  ctx.bezierCurveTo(R * 0.54, R * 0.28, R * 0.24, R * 0.62, -R * 0.22, R * 0.92);
  ctx.stroke();
  ctx.restore();
}

/**
 * v9.9.1 Razor-Thin Swept Moonlight Crescent Sword Wave (진정한 초승달 검기 — 13:1 초슬림 비율!):
 * Tall sweeping needle-tip crescent (max belly thickness ONLY 0.18R!), crescent-hugging glow (ZERO round blob!),
 * blazing white razor edge, and delicate curved wind-shear echo. Looks razor-sharp even in slow-mo freeze!
 */
export function drawKDotSwordWave(ctx, { r = 26, col = '#fde047', coreCol = '#ffffff', alpha = 1, inkCol = null } = {}) {
  const R = Math.max(20, Math.min(36, r));
  const traceCrescent = () => {
    ctx.beginPath();
    ctx.moveTo(-R * 0.46, -R * 1.32);
    ctx.bezierCurveTo(R * 0.14, -R * 0.96, R * 0.54, -R * 0.44, R * 0.54, 0);
    ctx.bezierCurveTo(R * 0.54, R * 0.44, R * 0.14, R * 0.96, -R * 0.46, R * 1.32);
    ctx.bezierCurveTo(R * 0.04, R * 0.90, R * 0.36, R * 0.40, R * 0.36, 0);
    ctx.bezierCurveTo(R * 0.36, -R * 0.40, R * 0.04, -R * 0.90, -R * 0.46, -R * 1.32);
    ctx.closePath();
  };

  ctx.save();
  ctx.globalAlpha = Math.min(1, alpha);

  // 1. Crescent-hugging soft additive aura (strictly follows the thin arc — ZERO round blob!)
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = Math.min(1, alpha) * 0.26;
  ctx.strokeStyle = col;
  ctx.lineWidth = Math.max(4.5, R * 0.22);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-R * 0.32, -R * 1.12);
  ctx.bezierCurveTo(R * 0.18, -R * 0.80, R * 0.47, -R * 0.38, R * 0.47, 0);
  ctx.bezierCurveTo(R * 0.47, R * 0.38, R * 0.18, R * 0.80, -R * 0.32, R * 1.12);
  ctx.stroke();

  // 2. Single ultra-delicate curved wind-shear echo arc trailing behind
  ctx.globalAlpha = Math.min(1, alpha) * 0.30;
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-R * 0.56, -R * 0.92);
  ctx.bezierCurveTo(-R * 0.08, -R * 0.64, R * 0.16, -R * 0.28, R * 0.16, 0);
  ctx.bezierCurveTo(R * 0.16, R * 0.28, -R * 0.08, R * 0.64, -R * 0.56, R * 0.92);
  ctx.stroke();
  ctx.restore();

  // 3. Razor-thin luminous crescent blade body (0.18R max thickness, needle tips)
  const bodyGrad = ctx.createLinearGradient(-R * 0.46, 0, R * 0.54, 0);
  bodyGrad.addColorStop(0, `${col}22`);
  bodyGrad.addColorStop(0.50, `${col}dd`);
  bodyGrad.addColorStop(0.84, col);
  bodyGrad.addColorStop(1, coreCol);
  traceCrescent();
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  if (inkCol) {
    ctx.strokeStyle = inkCol;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  // 4. Pure white-hot razor leading edge filament
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.strokeStyle = coreCol;
  ctx.lineWidth = Math.max(1.6, R * 0.075);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-R * 0.28, -R * 1.12);
  ctx.bezierCurveTo(R * 0.20, -R * 0.82, R * 0.53, -R * 0.38, R * 0.53, 0);
  ctx.bezierCurveTo(R * 0.53, R * 0.38, R * 0.20, R * 0.82, -R * 0.28, R * 1.12);
  ctx.stroke();
  ctx.restore();

  // 5. Two crisp micro spark flecks peeling off the needle tips
  ctx.fillStyle = coreCol;
  ctx.fillRect(Math.round(-R * 0.58), Math.round(-R * 1.02), 2, 2);
  ctx.fillRect(Math.round(-R * 0.64), Math.round(R * 0.78), 2, 2);

  ctx.restore();
}

/**
 * v9.10.0 Authentic Joseon Piercing Spear Wind-Lance (창풍 관통 기운 — replaces curved sword wave on 장창!):
 * Sleek horizontal azure/gold spearhead lance + 2 angled spiral wind rings + needle-white spine.
 */
export function drawKDotSpearWave(ctx, { r = 28, col = '#38bdf8', coreCol = '#ffffff', alpha = 1, inkCol = null } = {}) {
  const L = Math.max(26, Math.min(48, r * 1.35));
  const H = Math.max(5.5, L * 0.16);
  ctx.save();
  ctx.globalAlpha = Math.min(1, alpha);

  // 1. Subtle lance-hugging additive glow
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = Math.min(1, alpha) * 0.30;
  ctx.beginPath();
  ctx.moveTo(L * 0.85, 0);
  ctx.quadraticCurveTo(L * 0.15, -H * 1.65, -L * 0.95, 0);
  ctx.quadraticCurveTo(L * 0.15, H * 1.65, L * 0.85, 0);
  ctx.closePath();
  ctx.fillStyle = col;
  ctx.fill();

  // 2. Two delicate spiral wind-break rings trailing along the lance shaft
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.4;
  ctx.globalAlpha = Math.min(1, alpha) * 0.65;
  ctx.beginPath();
  ctx.ellipse(L * 0.10, 0, 3.2, H * 1.35, 0.22, -Math.PI * 0.75, Math.PI * 0.75);
  ctx.stroke();
  ctx.globalAlpha = Math.min(1, alpha) * 0.42;
  ctx.beginPath();
  ctx.ellipse(-L * 0.28, 0, 2.8, H * 1.05, 0.22, -Math.PI * 0.75, Math.PI * 0.75);
  ctx.stroke();
  ctx.restore();

  // 3. Razor-sharp horizontal spearhead energy lance body
  const grad = ctx.createLinearGradient(-L * 0.92, 0, L * 0.82, 0);
  grad.addColorStop(0, `${col}00`);
  grad.addColorStop(0.42, `${col}cc`);
  grad.addColorStop(0.82, col);
  grad.addColorStop(1, coreCol);
  ctx.beginPath();
  ctx.moveTo(L * 0.82, 0);
  ctx.lineTo(L * 0.18, -H);
  ctx.lineTo(-L * 0.92, 0);
  ctx.lineTo(L * 0.18, H);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  if (inkCol) {
    ctx.strokeStyle = inkCol;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // 4. White-hot needle spine core
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.strokeStyle = coreCol;
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-L * 0.45, 0);
  ctx.lineTo(L * 0.78, 0);
  ctx.stroke();
  ctx.restore();

  // 5. Trailing micro air flecks
  ctx.fillStyle = coreCol;
  ctx.fillRect(Math.round(-L * 0.65), Math.round(-H * 0.85), 2, 2);
  ctx.fillRect(Math.round(-L * 0.82), Math.round(H * 0.65), 2, 2);

  ctx.restore();
}

/**
 * v9.10.0 Delicate orbiting 4-point celestial sparkles for +4↑ 4-pose heroes
 * (cleanly signals tier evolution without floating an awkward duplicate mini-weapon behind the hero!)
 */
export function drawKDotTierSparkles(ctx, cx, cy, rx, ry, ts, col = '#fde047', count = 2) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < count; i++) {
    const a = ts * 0.0024 + (i * Math.PI * 2) / count;
    const sx = cx + Math.cos(a) * rx;
    const sy = cy + Math.sin(a) * ry;
    const r = 3.0 + 1.4 * (0.5 + 0.5 * Math.sin(ts * 0.006 + i * 2.1));
    ctx.globalAlpha = 0.45 + 0.40 * (0.5 + 0.5 * Math.sin(a));
    ctx.fillStyle = i % 2 === 0 ? '#ffffff' : col;
    ctx.beginPath();
    ctx.moveTo(sx, sy - r);
    ctx.lineTo(sx + r * 0.28, sy - r * 0.28);
    ctx.lineTo(sx + r, sy);
    ctx.lineTo(sx + r * 0.28, sy + r * 0.28);
    ctx.lineTo(sx, sy + r);
    ctx.lineTo(sx - r * 0.28, sy + r * 0.28);
    ctx.lineTo(sx - r, sy);
    ctx.lineTo(sx - r * 0.28, sy - r * 0.28);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * v9.9.0 Refined Tapered Slash / Pierce Lance Trail (날카로운 일섬·찌르기 궤적 — ZERO neon sausage line!)
 */
export function drawKDotSlashTrail(ctx, x1, y1, x2, y2, { col = '#fde047', a = 1, pierce = false, width = 7, inkCol = null } = {}) {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len, ny = dx / len;
  const peakFrac = pierce ? 0.68 : 0.52;
  const mx = x1 + dx * peakFrac, my = y1 + dy * peakFrac;
  const halfW = width * (0.45 + 0.55 * a);
  ctx.save();
  ctx.globalAlpha = Math.min(1, a * 1.25);

  // Soft outer energy glow
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = a * 0.42;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(mx + nx * halfW * 1.75, my + ny * halfW * 1.75);
  ctx.lineTo(x2, y2);
  ctx.lineTo(mx - nx * halfW * 1.75, my - ny * halfW * 1.75);
  ctx.closePath();
  ctx.fillStyle = col;
  ctx.fill();
  ctx.restore();

  // Crisp diamond-tapered slash body
  const grad = ctx.createLinearGradient(x1, y1, x2, y2);
  grad.addColorStop(0, `${col}22`);
  grad.addColorStop(0.35, col);
  grad.addColorStop(0.85, '#ffffff');
  grad.addColorStop(1, col);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(mx + nx * halfW, my + ny * halfW);
  ctx.lineTo(x2, y2);
  ctx.lineTo(mx - nx * halfW, my - ny * halfW);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  if (inkCol) {
    ctx.strokeStyle = inkCol;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Razor-thin white core filament
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.1, halfW * 0.34);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1 + dx * 0.12, y1 + dy * 0.12);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  // Crisp 4-point impact cross-glint near tip
  if (a > 0.35) {
    const gx = x1 + dx * 0.88, gy = y1 + dy * 0.88;
    const gr = (pierce ? 9 : 7) * a;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(gx - gr, gy); ctx.lineTo(gx + gr, gy);
    ctx.moveTo(gx, gy - gr); ctx.lineTo(gx, gy + gr);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * v9.9.0 Refined Multi-Segment Branched Lightning Bolt (세련된 도술 뇌전 — ZERO 2-segment V-line!)
 */
export function drawKDotLightning(ctx, x1, y1, x2, y2, { col = '#38bdf8', a = 1, thick = false, seed = 1 } = {}) {
  const segs = 6;
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len, ny = dx / len;
  const pts = [{ x: x1, y: y1 }];
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const jig = Math.sin(seed * 13.7 + i * 7.3) * (thick ? 14 : 9) * Math.sin(t * Math.PI);
    pts.push({ x: x1 + dx * t + nx * jig, y: y1 + dy * t + ny * jig });
  }
  pts.push({ x: x2, y: y2 });

  ctx.save();
  ctx.globalAlpha = Math.min(1, a);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft outer electric bloom
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.strokeStyle = col;
  ctx.globalAlpha = a * 0.45;
  ctx.lineWidth = thick ? 11 : 7.5;
  ctx.beginPath();
  pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
  ctx.stroke();
  ctx.restore();

  // Sharp colored core + white-hot filament
  ctx.strokeStyle = col;
  ctx.lineWidth = thick ? 4.4 : 2.8;
  ctx.beginPath();
  pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
  ctx.stroke();

  ctx.strokeStyle = '#f0f9ff';
  ctx.lineWidth = thick ? 2.0 : 1.3;
  ctx.stroke();

  // Micro side branch off midpoint
  const mid = pts[3];
  const bAng = Math.atan2(dy, dx) + (seed % 2 === 0 ? 0.55 : -0.55);
  const bLen = Math.min(28, len * 0.24);
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(mid.x, mid.y);
  ctx.lineTo(mid.x + Math.cos(bAng) * bLen, mid.y + Math.sin(bAng) * bLen);
  ctx.stroke();
  ctx.restore();
}

/**
 * v9.9.0 Refined Joseon Ward Shield Barrier (세련된 조선 팔괘 결계 — replaces flat plain circles!)
 */
export function drawKDotWardShield(ctx, cx, cy, r, ts, { col = '#fde047', fillRgba = 'rgba(253,224,71,0.10)' } = {}) {
  ctx.save();
  ctx.translate(cx, cy);
  const grad = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, r);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.72, fillRgba);
  grad.addColorStop(1, `${col}44`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Rotating subtle dashed ward ring
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.rotate(ts * 0.0014);
  ctx.strokeStyle = `${col}bb`;
  ctx.lineWidth = 1.8;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // 4 cardinal diamond talisman ticks
  ctx.fillStyle = '#fffbeb';
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI * 0.5;
    const tx = Math.cos(a) * r, ty = Math.sin(a) * r;
    ctx.beginPath();
    ctx.moveTo(tx, ty - 3.2); ctx.lineTo(tx + 3.2, ty);
    ctx.lineTo(tx, ty + 3.2); ctx.lineTo(tx - 3.2, ty);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

/**
 * v9.13.0 High-Enhancement Korean Wuxia Color & Sumi-e Ink Evolution (+10 / +20 / +35 / +50)
 * Makes high-level forged weapons visibly evolve with jade, crimson flame, royal ink-gold, and celestial ink auras!
 */
export function getEnhanceWuxiaStyle(lv = 0) {
  const n = Number(lv || 0);
  if (n >= 50) return { tier: 4, col: '#fbbf24', edge: '#fef9c3', ink: '#0b0a14', ember: '#38bdf8', label: '성좌 수묵' };
  if (n >= 35) return { tier: 3, col: '#c084fc', edge: '#fef08a', ink: '#1e0b36', ember: '#fde047', label: '자금 수묵' };
  if (n >= 20) return { tier: 2, col: '#fb7185', edge: '#fed7aa', ink: '#2b0912', ember: '#fb923c', label: '적염 검기' };
  if (n >= 10) return { tier: 1, col: '#22d3ee', edge: '#e0f2fe', ink: '#082f49', ember: '#67e8f9', label: '청옥 검기' };
  return { tier: 0, col: null, edge: '#fffbeb', ink: null, ember: '#fde047', label: '강철' };
}

/**
 * v9.13.0 Korean Sumi-e (수묵화) Rotating Brushstroke Ground Ring + Rising Qi Wisps for +10↑ Heroes!
 * Drawn in PASS 1 under/behind the hero so faces & weapon poses stay 100% razor-crisp.
 */
export function drawWuxiaInkAura(ctx, x, y, lv = 0, ts = 0) {
  const st = getEnhanceWuxiaStyle(lv);
  if (st.tier < 1) return;
  const t = ts * 0.001;
  const rx = 28 + st.tier * 4.5;
  const ry = 8.5 + st.tier * 1.4;

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  // 1. Deep Sumi-e (먹물) brushstroke calligraphy ground arcs
  const arcCount = st.tier >= 3 ? 3 : 2;
  for (let k = 0; k < arcCount; k++) {
    const baseA = t * (st.tier >= 3 ? 1.55 : 1.05) + (k * Math.PI * 2) / arcCount;
    const span = 1.35 + st.tier * 0.14;
    ctx.save();
    ctx.scale(1, ry / rx);
    ctx.strokeStyle = st.ink || '#090710';
    ctx.globalAlpha = 0.56 + st.tier * 0.06;
    ctx.lineWidth = 4.2 + st.tier * 1.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, rx, baseA, baseA + span);
    ctx.stroke();
    ctx.globalCompositeOperation = 'screen';
    ctx.strokeStyle = st.col;
    ctx.globalAlpha = 0.52 + st.tier * 0.09;
    ctx.lineWidth = 1.9 + st.tier * 0.35;
    ctx.beginPath();
    ctx.arc(0, 0, rx + 1.5, baseA + 0.12, baseA + span - 0.08);
    ctx.stroke();
    ctx.restore();
  }

  // 2. Rising Sumi-e Qi Embers / Ink Flakes behind the hero
  const wispCount = st.tier === 1 ? 3 : (st.tier === 2 ? 5 : (st.tier === 3 ? 6 : 8));
  for (let i = 0; i < wispCount; i++) {
    const phase = ((t * (0.75 + (i % 3) * 0.22) + i * 0.37) % 1);
    const wx = Math.sin(t * 2.1 + i * 1.9) * (18 + st.tier * 3);
    const wy = -6 - phase * (44 + st.tier * 8);
    const a = Math.sin(phase * Math.PI);
    const r = (1.6 + (i % 2) * 1.1) * (1 - phase * 0.4);
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(phase * 2.4 + i);
    if (st.tier >= 2 && i % 3 === 0) {
      ctx.globalAlpha = a * 0.65;
      ctx.fillStyle = '#090710';
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.6, r * 0.75, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = a * 0.85;
      ctx.fillStyle = i % 2 === 0 ? st.col : st.ember;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.5); ctx.lineTo(r * 0.7, 0); ctx.lineTo(0, r * 1.5); ctx.lineTo(-r * 0.7, 0);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

/**
 * v9.13.0 Non-Blocking Korean Wuxia Sumi-e Brushstroke Calligraphy Ribbon + Vermilion Seal Stamp (낙관)
 * Renders cleanly in the upper sky (y=124..160) — never covers combat action!
 */
export function drawWuxiaUltCalligraphy(ctx, W, bb) {
  if (!bb) return;
  const u = Math.max(0, bb.life / bb.maxLife);
  const enter = Math.min(1, (1 - u) / 0.12);
  const fade = Math.min(1, u * 2.8);
  const a = enter * fade;
  const col = bb.col || '#fde047';
  const seal = bb.seal || null;
  const cx = W * 0.5;
  const cy = 144;

  ctx.save();
  ctx.globalAlpha = a;
  ctx.font = '900 12.5px -apple-system, sans-serif';
  const textW = ctx.measureText(bb.txt).width;
  const bw = Math.min(W - 20, textW + (seal ? 62 : 30));
  const bh = seal ? 32 : 26;
  const x0 = cx - bw / 2;
  const y0 = cy - bh / 2;

  if (seal) {
    const swipeW = bw * (0.45 + 0.55 * enter);
    const sx0 = cx - swipeW / 2;
    const grad = ctx.createLinearGradient(sx0, cy, sx0 + swipeW, cy);
    grad.addColorStop(0, 'rgba(9,7,18,0)');
    grad.addColorStop(0.14, 'rgba(11,9,22,0.92)');
    grad.addColorStop(0.86, 'rgba(11,9,22,0.92)');
    grad.addColorStop(1, 'rgba(9,7,18,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(sx0 + 10, y0);
    ctx.lineTo(sx0 + swipeW, y0 + 2);
    ctx.lineTo(sx0 + swipeW - 10, y0 + bh);
    ctx.lineTo(sx0, y0 + bh - 2);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = col;
    ctx.lineWidth = 1.4;
    ctx.globalAlpha = a * 0.85;
    ctx.beginPath();
    ctx.moveTo(sx0 + 18, y0 + 1.5); ctx.lineTo(sx0 + swipeW - 14, y0 + 1.5);
    ctx.moveTo(sx0 + 14, y0 + bh - 1.5); ctx.lineTo(sx0 + swipeW - 18, y0 + bh - 1.5);
    ctx.stroke();

    ctx.globalAlpha = a;
    const sealX = x0 + 8;
    const sealY = cy - 11;
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#fecaca';
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.roundRect(sealX, sealY, 28, 22, 3); ctx.fill(); ctx.stroke();
    ctx.font = '900 10px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff5f5';
    ctx.fillText(seal, sealX + 14, sealY + 14.5);

    ctx.font = '900 12.5px -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.strokeStyle = '#090710'; ctx.lineWidth = 3;
    ctx.strokeText(bb.txt, sealX + 35, cy + 4.5, bw - 50);
    ctx.fillStyle = col;
    ctx.fillText(bb.txt, sealX + 35, cy + 4.5, bw - 50);
  } else {
    ctx.fillStyle = 'rgba(14,11,28,0.92)';
    ctx.strokeStyle = col; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(x0, y0, bw, bh, 8); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = col;
    ctx.fillText(bb.txt, cx, cy + 4.5, bw - 14);
  }
  ctx.restore();
}

/**
 * v9.13.0 Chapter-Matched Ambient Drifting Particles (Cherry Petals / Bamboo Leaves / Crimson Embers / Snow)
 */
export function drawChapterAmbientParticles(ctx, W, H, bgKey, ts, count = 8) {
  const th = getChapterTheme(bgKey);
  ctx.save();
  const ambT = ts * 0.00055;
  for (let i = 0; i < count; i++) {
    let px, py, rot = ambT * 1.5 + i * 1.3;
    if (th.particle === 'ember') {
      px = ((i * 71.7 + Math.sin(ambT * 3.1 + i * 2) * 18) % (W + 20) + W + 20) % (W + 20) - 10;
      py = H - (((i * 63.3 + ambT * (38 + (i % 3) * 14)) % (H + 24)) - 12);
    } else {
      px = ((i * 67.3 + ambT * (24 + (i % 3) * 9)) % (W + 30)) - 15;
      py = ((i * 59.1 + ambT * (18 + (i % 4) * 7) + Math.sin(ambT * 2.2 + i) * 14) % (H + 24)) - 12;
    }
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    if (th.particle === 'bamboo') {
      ctx.globalAlpha = i % 3 === 0 ? 0.36 : 0.25;
      ctx.fillStyle = i % 3 === 0 ? th.colB : th.colA;
      ctx.beginPath(); ctx.ellipse(0, 0, 4.6, 1.3, 0, 0, Math.PI * 2); ctx.fill();
    } else if (th.particle === 'ember') {
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.42 + 0.22 * Math.sin(ambT * 7 + i);
      ctx.fillStyle = i % 2 === 0 ? th.colA : th.colB;
      ctx.beginPath(); ctx.arc(0, 0, i % 3 === 0 ? 2.1 : 1.5, 0, Math.PI * 2); ctx.fill();
    } else if (th.particle === 'snow') {
      ctx.globalAlpha = i % 3 === 0 ? 0.48 : 0.30;
      ctx.fillStyle = i % 4 === 0 ? th.colB : th.colA;
      ctx.beginPath(); ctx.arc(0, 0, i % 3 === 0 ? 2.1 : 1.4, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.globalAlpha = i % 3 === 0 ? 0.34 : 0.24;
      ctx.fillStyle = i % 4 === 0 ? th.colB : th.colA;
      ctx.beginPath();
      ctx.ellipse(0, 0, i % 4 === 0 ? 1.8 : 3.2, i % 4 === 0 ? 1.8 : 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

// Pre-rendered radial glow discs (replaces expensive per-frame ctx.shadowBlur & createRadialGradient!)
const _glowCache = new Map();
export function getGlowDisc(col = '#fde047') {
  if (_glowCache.has(col)) return _glowCache.get(col);
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 3, 32, 32, 30);
  grad.addColorStop(0, col);
  grad.addColorStop(0.45, `${col}77`);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  _glowCache.set(col, c);
  return c;
}

// =========================================================================
// STUDIO-GRADE HD-2D WEB-AUDIO SFX ENGINE (v9.11.0)
// - Multi-Sample No-Repeat Pools (kills machine-gun repetition across all 5 weapons!)
// - 6.2kHz Open Studio Warmth + 3.1kHz Gentle De-Harshing Dip + Compressor + Polyphony Cap
// - Perceptual Squared Volume Curve + Dedicated MusicDuck Bus (Sony ASWG-R001 safe headroom!)
// =========================================================================
const SFX_POOLS = {
  strike:  ['./sfx/forge_strike_1.wav', './sfx/forge_strike_2.wav', './sfx/forge_strike_3.wav'],
  ok:      ['./sfx/enhance_success.wav'],
  pure:    ['./sfx/forge_success_pure.wav'],
  jackpot: ['./sfx/enhance_jackpot.wav'],
  crack:   ['./sfx/forge_fake_crack.wav'],
  fail:    ['./sfx/enhance_fail.wav'],
  shatter: ['./sfx/forge_shatter_v2.wav'],
  sword:   ['./sfx/combat_sword_slash_1.wav', './sfx/combat_sword_slash_2.wav', './sfx/combat_sword_slash_3.wav'],
  hwando:  ['./sfx/combat_hwando_slash_1.wav', './sfx/combat_hwando_slash_2.wav', './sfx/combat_hwando_slash_3.wav'],
  dagger:  ['./sfx/combat_spear_thrust_1.wav', './sfx/combat_spear_thrust_2.wav', './sfx/combat_spear_thrust_3.wav'],
  bow:     ['./sfx/combat_bow_shot_1.wav', './sfx/combat_bow_shot_2.wav'],
  staff:   ['./sfx/combat_staff_bolt_1.wav', './sfx/combat_staff_bolt_2.wav'],
  hit:     ['./sfx/combat_hit_1.wav', './sfx/combat_hit_2.wav', './sfx/combat_hit_3.wav'],
  crit:    ['./sfx/combat_crit_1.wav', './sfx/combat_crit_2.wav'],
  parry:   ['./sfx/combat_parry.wav'],
  dodge:   ['./sfx/combat_just_dodge.wav'],
  ult:     ['./sfx/combat_ult_slash.wav'],
  clear:   ['./sfx/floor_clear.wav'],
  ui:      ['./sfx/coin_pickup.wav'],
};

// v9.13.1: Guard ONLY Electron built-in IDE preview (prevents tab-close crash) unless user explicitly enables audio!
// - External Chrome / Safari on localhost, GitHub Pages, mobile, and store builds ALWAYS play 100% full stereo audio!
// - Inside Electron IDE preview, pass `?audio=1` or click "🔊 이 탭에서 소리 켜기" in Settings to unlock immediately.
let _forcePreviewAudio = false;
try { _forcePreviewAudio = sessionStorage.getItem('mf_force_preview_audio') === '1'; } catch { /* ignore */ }

export function setForcePreviewAudio(on = true) {
  _forcePreviewAudio = !!on;
  try {
    if (_forcePreviewAudio) sessionStorage.setItem('mf_force_preview_audio', '1');
    else sessionStorage.removeItem('mf_force_preview_audio');
  } catch { /* ignore */ }
}

export function isPreviewAudioGuarded() {
  try {
    if (_forcePreviewAudio || /[?&]audio=1\b/.test(String(location?.search || ''))) return false;
    const ua = String(navigator?.userAgent || '');
    if (/Electron\//i.test(ua) || typeof window?.process?.versions?.electron === 'string') return true;
  } catch { /* ignore */ }
  return false;
}

if (typeof window !== 'undefined') {
  const _silenceOnUnload = () => {
    try { bgm?.stop?.(); sfx?.ctx?.suspend?.(); } catch { /* ignore */ }
  };
  window.addEventListener('pagehide', _silenceOnUnload);
  window.addEventListener('beforeunload', _silenceOnUnload);
}

class WarmSfx {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.inNode = null;
    this.pools = new Map();
    this.lastIdx = new Map();
    this.lastPlayed = new Map();
    this.keyVoices = new Map(); // plinkfx-style per-key polyphony cap (prevents AoE "train noise"!)
    this.activeVoices = 0;
    this.enabled = true;
    this.volume = 0.72;
    this.turbo = 1;
    this._loading = false;
  }

  _effGain() {
    if (!this.enabled || this.volume <= 0.005) return 0;
    // Perceptual squared slider curve (audio-design best practice)
    return Math.min(1, this.volume * this.volume * 1.15);
  }

  unlock() {
    if (isPreviewAudioGuarded()) return;
    if (!this.enabled && !bgm.enabled) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      // Studio-grade SFX chain: 6.2kHz open silk/steel top-end -> gentle 3.1kHz de-harsh dip -> glue compressor -> master gain
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 6200;
      lp.Q.value = 0.65;
      const dip = this.ctx.createBiquadFilter();
      dip.type = 'peaking';
      dip.frequency.value = 3100;
      dip.Q.value = 1.2;
      dip.gain.value = -2.2;
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 16;
      comp.ratio.value = 5;
      comp.attack.value = 0.003;
      comp.release.value = 0.14;
      this.master = this.ctx.createGain();
      this.master.gain.value = this._effGain();
      lp.connect(dip);
      dip.connect(comp);
      comp.connect(this.master);
      this.master.connect(this.ctx.destination);
      this.inNode = lp;
      this._preload();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().then(() => bgm.kick()).catch(() => {});
    } else if (this.ctx && this.ctx.state === 'running') {
      bgm.kick();
    }
    // plinkfx iOS Safari 16.4+ fix: allow game audio even when hardware silent switch is toggled
    try {
      if (navigator?.audioSession && navigator.audioSession.type !== 'playback') {
        navigator.audioSession.type = 'playback';
      }
    } catch { /* ignore */ }
  }

  setConfig({ sfxOn, sfxVol, turbo }) {
    if (typeof sfxOn === 'boolean') this.enabled = sfxOn;
    if (typeof sfxVol === 'number') this.volume = Math.max(0, Math.min(1, sfxVol / 100));
    if (typeof turbo === 'number') this.turbo = Math.max(1, turbo);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this._effGain(), this.ctx.currentTime, 0.02);
    }
  }

  async _preload() {
    if (this._loading || !this.ctx) return;
    this._loading = true;
    // Sequential/small-batch decode so local HTTP server never drops sockets
    for (const [k, urls] of Object.entries(SFX_POOLS)) {
      const loaded = [];
      for (const url of urls) {
        try {
          const res = await fetch(`${url}?v=${V}`);
          if (!res.ok) continue;
          const arr = await res.arrayBuffer();
          const buf = await this.ctx.decodeAudioData(arr);
          loaded.push(buf);
        } catch { /* ignore */ }
      }
      if (loaded.length > 0) this.pools.set(k, loaded);
    }
  }

  _pickFromPool(key) {
    const arr = this.pools.get(key);
    if (!arr || arr.length === 0) return null;
    if (arr.length === 1) return arr[0];
    const prev = this.lastIdx.get(key);
    let idx = Math.floor(Math.random() * arr.length);
    if (idx === prev) idx = (idx + 1) % arr.length;
    this.lastIdx.set(key, idx);
    return arr[idx];
  }

  play(key, vol = 0.65, rate = 1.0, minGapMs = 110) {
    if (isPreviewAudioGuarded() || !this.enabled || this.volume <= 0.01) return;
    if (!this.ctx) this.unlock();
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = performance.now();
    const effGap = this.turbo > 1 ? Math.round(minGapMs * 1.35) : minGapMs;
    if (now - (this.lastPlayed.get(key) || 0) < effGap) return;
    this.lastPlayed.set(key, now);

    // Smooth non-pumping BGM ducking on climax cues (uses dedicated MusicDuck bus!)
    if (key === 'jackpot' || key === 'shatter' || key === 'ult' || key === 'clear') {
      bgm.duck(0.32, 0.58);
    }

    // Procedural Joseon Accent Foley Layers (Extreme Gong · Charm Bell · Warm Loot Pouch · Floor Drum)
    if (key === 'extreme') { this._synthExtremeGong(vol, rate); return; }
    if (key === 'charm') { this._synthCharmBell(vol, rate); return; }
    if (key === 'loot_soft') { this._synthLootPouch(vol, rate); return; }
    if (key === 'floor_step') { this._synthFloorStep(vol, rate); return; }

    // Cap simultaneous one-shot voices (global + plinkfx per-key cap of 3 with 10ms click-free fade-out)
    if (this.activeVoices >= 14 && key !== 'ult' && key !== 'jackpot' && key !== 'shatter' && key !== 'clear') return;
    const maxPerKey = (key === 'hit' || key === 'crit' || key === 'ui') ? 2 : 3;
    let list = this.keyVoices.get(key);
    if (!list) { list = []; this.keyVoices.set(key, list); }
    while (list.length >= maxPerKey) {
      const oldest = list.shift();
      try {
        const t = this.ctx.currentTime;
        oldest.g.gain.setTargetAtTime(0, t, 0.003);
        oldest.src.stop(t + 0.015);
      } catch { /* ignore */ }
    }

    const buf = this._pickFromPool(key) || (key === 'hwando' || key === 'dagger' ? this._pickFromPool('sword') : null);
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      // Subtle ±4% pitch jitter & ±6% gain micro-variation (Hades/Skul organic feel!)
      src.playbackRate.value = Math.max(0.72, Math.min(1.42, rate * (0.96 + Math.random() * 0.08)));
      const g = this.ctx.createGain();
      g.gain.value = Math.min(1, vol * (0.94 + Math.random() * 0.12));
      src.connect(g);
      g.connect(this.inNode);
      const entry = { src, g };
      list.push(entry);
      this.activeVoices++;
      src.onended = () => {
        this.activeVoices = Math.max(0, this.activeVoices - 1);
        const idx = list.indexOf(entry);
        if (idx >= 0) list.splice(idx, 1);
      };
      src.start(0);
    } catch { /* ignore */ }
  }

  _synthExtremeGong(vol = 0.44, rate = 1.0) {
    try {
      const t = this.ctx.currentTime;
      // Resonant Korean bronze Jing (징) fifth + warm sub shimmer
      for (const [freq, amp, dur] of [[293.66 * rate, 0.18, 0.62], [587.33 * rate, 0.16, 0.48], [880.0 * rate, 0.10, 0.40]]) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = freq < 400 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp * vol, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(g); g.connect(this.inNode);
        osc.start(t); osc.stop(t + dur + 0.04);
      }
    } catch { /* ignore */ }
  }

  _synthLootPouch(vol = 0.18, rate = 1.0) {
    try {
      const t = this.ctx.currentTime;
      // Soft tactile wooden/jade pouch clink (no shrill arcade coin beep!)
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(380 * rate, t);
      osc.frequency.exponentialRampToValueAtTime(240 * rate, t + 0.045);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(Math.min(0.12, vol * 0.45), t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
      osc.connect(g); g.connect(this.inNode);
      osc.start(t); osc.stop(t + 0.065);
    } catch { /* ignore */ }
  }

  _synthFloorStep(vol = 0.28, rate = 1.0) {
    try {
      const t = this.ctx.currentTime;
      // Warm deep Korean Buk drum pulse for normal floor advance
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(126 * rate, t);
      osc.frequency.exponentialRampToValueAtTime(50, t + 0.14);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(Math.min(0.24, vol * 0.70), t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
      osc.connect(g); g.connect(this.inNode);
      osc.start(t); osc.stop(t + 0.19);
    } catch { /* ignore */ }
  }

  _synthCharmBell(vol = 0.44, rate = 1.0) {
    try {
      const t = this.ctx.currentTime;
      for (const [freq, delay] of [[880 * rate, 0], [1318.5 * rate, 0.045], [1760 * rate, 0.09]]) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + delay);
        g.gain.setValueAtTime(0.0001, t + delay);
        g.gain.linearRampToValueAtTime(0.14 * vol, t + delay + 0.010);
        g.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.36);
        osc.connect(g); g.connect(this.inNode);
        osc.start(t + delay); osc.stop(t + delay + 0.40);
      }
    } catch { /* ignore */ }
  }
}

export const sfx = new WarmSfx();

// =========================================================================
// STUDIO-GRADE PHYSICAL-MODELING JOSEON HD-2D BGM ENGINE (v9.11.0)
// - True Karplus-Strong Silk-String Gayageum (가야금) & Deep Geomungo (거문고) Buffers
// - Breathy Bandpass-Filtered Daegeum (대금) Bamboo Flute w/ Vibrato & Nonghyeon
// - 2-Head Korean Janggu (장구) + War Buk (북) Percussion
// - Procedural Stereo Wooden Hanok Pavilion Convolution Reverb (`ConvolverNode`)
// - 64-Step (4-Bar A -> A' -> B -> C) Composition + Dedicated MusicDuck Bus!
// =========================================================================
// D Pyeongjo (평조: D4, E4, G4, A4, B4, D5, E5, A5)
const FORGE_SCALE = [293.66, 329.63, 392.00, 440.00, 493.88, 587.33, 659.25, 880.00];
// D Gyemyeonjo (계면조: D4, F4, G4, A4, C5, D5, F5, A5)
const BATTLE_SCALE = [293.66, 349.23, 392.00, 440.00, 523.25, 587.33, 698.46, 880.00];

// 64-step (4-bar A / A' / B-lift / C-resolve) Moonlit Hanok Forge Melody (-1 = breathing rest)
const FORGE_MELODY = [
  // Bar 1 (A: Moonlight arrives)
  0, -1, 3, -1, 2, 4, -1, 3,   5, -1, 3, 2, 1, -1, 0, -1,
  // Bar 2 (A': Gentle lantern glow)
  0, -1, 2, 3, 5, -1, 4, 3,    2, -1, 1, 2, 3, -1, -1, -1,
  // Bar 3 (B: Nocturnal cherry-blossom lift)
  5, -1, 6, -1, 7, 6, 5, -1,   4, -1, 5, 3, 2, -1, 3, -1,
  // Bar 4 (C: Serene resolution to hearth)
  5, -1, 3, 2, 1, -1, 2, 0,    3, -1, 2, -1, 0, -1, -1, -1,
];
const FORGE_BASS_ROOTS = [0, 3, 2, 3, 0, 2, 3, 0]; // 1 root per 8 steps (half-bar)

// 64-step (4-bar A / A' / B-climax / C-drive) Heroic Joseon Battle Theme
const BATTLE_MELODY = [
  // Bar 1 (A: Marching into the Tower)
  0, -1, 0, 3, 2, -1, 3, 5,    4, -1, 3, 2, 1, -1, 0, -1,
  // Bar 2 (A': Rising blade momentum)
  0, -1, 2, 3, 5, -1, 4, 5,    6, -1, 5, 4, 3, -1, 2, -1,
  // Bar 3 (B: Heroic climax crest)
  5, -1, 6, 7, 6, -1, 5, 4,    5, -1, 6, 5, 4, 3, 2, -1,
  // Bar 4 (C: Driving cadence back to D)
  3, -1, 5, 4, 3, -1, 2, 1,    2, -1, 3, 1, 0, -1, 0, -1,
];
const BATTLE_BASS_ROOTS = [0, 0, 1, 2, 3, 2, 1, 0];

class JoseonBgm {
  constructor() {
    this.enabled = true;
    this.mood = 'forge'; // 'forge' | 'battle'
    this.bus = null;
    this.duckBus = null;
    this.lp = null;
    this.reverb = null;
    this.wetGain = null;
    this.dryGain = null;
    this.baseVol = 0.16;
    this.step = 0;
    this._timer = null;
    this._hidden = false;
    this._ksCache = new Map();
    this._noiseBuf = null;
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        this._hidden = !!document.hidden;
        if (this._hidden) {
          this._stopLoop();
          try { if (sfx.ctx && sfx.ctx.state === 'running') sfx.ctx.suspend().catch(() => {}); } catch { /* ignore */ }
        } else {
          try {
            if (sfx.ctx && sfx.ctx.state === 'suspended') {
              sfx.ctx.resume().then(() => { if (!this._hidden && this.enabled) this._startLoop(); }).catch(() => {});
            } else if (this.enabled && sfx.ctx && sfx.ctx.state === 'running') {
              this._startLoop();
            }
          } catch { /* ignore */ }
        }
      });
    }
    if (typeof window !== 'undefined') {
      const silenceOnExit = () => {
        this._hidden = true;
        this._stopLoop();
      };
      window.addEventListener('pagehide', silenceOnExit);
      window.addEventListener('beforeunload', silenceOnExit);
    }
  }

  _buildPavilionIR(ctx) {
    // 1.55s stereo wooden Hanok courtyard impulse response (warm early reflections + silky decay)
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * 1.55);
    const ir = ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      let lp = 0;
      let s = (ch === 0 ? 12345 : 67891) >>> 0;
      for (let i = 0; i < len; i++) {
        s = (Math.imul(1664525, s) + 1013904223) >>> 0;
        const white = (s / 4294967296) * 2 - 1;
        const u = i / len;
        const env = Math.pow(1 - u, 3.2) * (i < sr * 0.015 ? i / (sr * 0.015) : 1);
        lp = lp * 0.58 + white * 0.42; // Warm wooden absorption (kills metallic hiss!)
        data[i] = lp * env * 0.42;
      }
    }
    return ir;
  }

  _ensureNoiseBuf(ctx) {
    if (this._noiseBuf) return this._noiseBuf;
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let s = 424242 >>> 0;
    for (let i = 0; i < len; i++) {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      d[i] = (s / 4294967296) * 2 - 1;
    }
    this._noiseBuf = buf;
    return buf;
  }

  _getKarplusBuffer(freq, isBass = false) {
    const key = `${Math.round(freq * 10)}_${isBass ? 'b' : 'm'}`;
    if (this._ksCache.has(key)) return this._ksCache.get(key);
    const ctx = sfx.ctx;
    const sr = ctx.sampleRate;
    const dur = isBass ? 1.55 : 1.05;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);
    const delay = Math.max(2, Math.round(sr / freq));
    const ring = new Float32Array(delay);
    let s = (Math.round(freq * 97) + (isBass ? 777 : 13)) >>> 0;
    const bright = isBass ? 0.28 : 0.48;
    const damp = isBass ? 0.9965 : 0.9945;
    let prev = 0;
    for (let i = 0; i < delay; i++) {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      const raw = (s / 4294967296) * 2 - 1;
      prev = prev * (1 - bright) + raw * bright;
      ring[i] = prev * Math.sin((i / delay) * Math.PI);
    }
    let idx = 0;
    for (let i = 0; i < len; i++) {
      const cur = ring[idx];
      const next = ring[(idx + 1) % delay];
      const fade = i > len * 0.8 ? (len - i) / (len * 0.2) : 1;
      out[i] = cur * fade;
      ring[idx] = damp * 0.5 * (cur + next);
      idx = (idx + 1) % delay;
    }
    this._ksCache.set(key, buf);
    return buf;
  }

  _ensureBus() {
    if (!sfx.ctx) return false;
    if (!this.bus) {
      const ctx = sfx.ctx;
      this.lp = ctx.createBiquadFilter();
      this.lp.type = 'lowpass';
      this.lp.frequency.value = 3400; // Open silk strings & bamboo breath (was muffled 1180Hz!)
      this.lp.Q.value = 0.6;

      this.dryGain = ctx.createGain();
      this.dryGain.gain.value = 0.72;
      this.reverb = ctx.createConvolver();
      this.reverb.buffer = this._buildPavilionIR(ctx);
      this.wetGain = ctx.createGain();
      this.wetGain.gain.value = 0.30;

      // Separate Music -> MusicDuck -> Destination so ducking never clobbers player toggle!
      this.bus = ctx.createGain();
      this.bus.gain.value = this.enabled ? this.baseVol : 0;
      this.duckBus = ctx.createGain();
      this.duckBus.gain.value = 1.0;

      this.lp.connect(this.dryGain);
      this.lp.connect(this.reverb);
      this.reverb.connect(this.wetGain);
      this.dryGain.connect(this.bus);
      this.wetGain.connect(this.bus);
      this.bus.connect(this.duckBus);
      this.duckBus.connect(ctx.destination);
    }
    return true;
  }

  setEnabled(on) {
    this.enabled = !!on;
    if (this.bus && sfx.ctx) {
      const t = sfx.ctx.currentTime;
      this.bus.gain.cancelScheduledValues(t);
      this.bus.gain.setTargetAtTime(this.enabled ? this.baseVol : 0.0001, t, 0.08);
    }
    if (this.enabled && !this._hidden) this.kick();
    else this._stopLoop();
  }

  setMood(mood) {
    const next = mood === 'battle' ? 'battle' : 'forge';
    if (this.mood === next) return;
    this.mood = next;
    if (this._timer) {
      this._stopLoop();
      if (this.enabled && !this._hidden) this._startLoop();
    }
  }

  duck(scale = 0.35, holdSec = 0.55) {
    if (!this.enabled || !this.duckBus || !sfx.ctx) return;
    try {
      const t = sfx.ctx.currentTime;
      this.duckBus.gain.cancelScheduledValues(t);
      this.duckBus.gain.setTargetAtTime(scale, t, 0.035);
      this.duckBus.gain.setTargetAtTime(1.0, t + holdSec, 0.28);
    } catch { /* ignore */ }
  }

  kick() {
    if (isPreviewAudioGuarded() || !this.enabled || this._hidden) return;
    if (!sfx.ctx || sfx.ctx.state !== 'running') return;
    if (!this._ensureBus()) return;
    if (!this._timer) this._startLoop();
  }

  _startLoop() {
    if (this._timer || !this.enabled || this._hidden) return;
    const stepMs = this.mood === 'battle' ? 265 : 420;
    this._timer = setInterval(() => this._tick(), stepMs);
  }

  _stopLoop() {
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
  }

  _routeWithPan(node, panVal) {
    const ctx = sfx.ctx;
    if (typeof ctx.createStereoPanner === 'function') {
      const p = ctx.createStereoPanner();
      p.pan.value = panVal;
      node.connect(p);
      p.connect(this.lp);
    } else {
      node.connect(this.lp);
    }
  }

  _pluckSilkString(freq, t, vol = 0.28, isBass = false, pan = -0.22) {
    const ctx = sfx.ctx;
    const buf = this._getKarplusBuffer(freq, isBass);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    // Subtle Korean Nonghyeon (농현) silk pitch shimmer on held melody notes
    if (!isBass && Math.random() < 0.35) {
      src.playbackRate.setValueAtTime(1.0, t);
      src.playbackRate.linearRampToValueAtTime(1.007, t + 0.16);
      src.playbackRate.linearRampToValueAtTime(1.0, t + 0.38);
    }
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(g);
    this._routeWithPan(g, pan);
    src.start(t);
  }

  _blowDaegeum(freq, t, dur = 1.75, vol = 0.12, pan = 0.24) {
    const ctx = sfx.ctx;
    // 1. Warm Bamboo Fundamental + soft 2nd harmonic + human vibrato LFO
    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoG = ctx.createGain();
    const g = ctx.createGain();
    osc.type = 'sine';
    harm.type = 'triangle';
    // Organic Korean flute scoop into pitch
    osc.frequency.setValueAtTime(freq * 0.986, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.22);
    harm.frequency.setValueAtTime(freq * 2 * 0.986, t);
    harm.frequency.exponentialRampToValueAtTime(freq * 2, t + 0.22);

    lfo.frequency.value = 5.1;
    lfoG.gain.value = freq * 0.008; // Gentle bamboo vibrato
    lfo.connect(lfoG);
    lfoG.connect(osc.frequency);

    const hg = ctx.createGain();
    hg.gain.value = 0.14;
    harm.connect(hg);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.30);
    g.gain.setTargetAtTime(0.0001, t + dur * 0.65, 0.26);

    osc.connect(g);
    hg.connect(g);

    // 2. Breathy Daegeum Chiff (bandpass-filtered air turbulence tracking pitch!)
    const nSrc = ctx.createBufferSource();
    nSrc.buffer = this._ensureNoiseBuf(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = Math.min(2800, freq * 2.0);
    bp.Q.value = 5.0;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.linearRampToValueAtTime(vol * 0.24, t + 0.18);
    ng.gain.setTargetAtTime(0.0001, t + dur * 0.55, 0.22);
    nSrc.connect(bp); bp.connect(ng); ng.connect(g);

    this._routeWithPan(g, pan);
    osc.start(t); harm.start(t); lfo.start(t); nSrc.start(t, Math.random() * 0.5);
    const endT = t + dur + 0.18;
    osc.stop(endT); harm.stop(endT); lfo.stop(endT); nSrc.stop(endT);
  }

  _hitJanggu(kind, t) {
    const ctx = sfx.ctx;
    if (kind === 'gung') {
      // 궁편 / 북 (Deep warm leather drum boom)
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(104, t);
      osc.frequency.exponentialRampToValueAtTime(45, t + 0.13);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.30, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(g);
      this._routeWithPan(g, 0);
      osc.start(t); osc.stop(t + 0.18);
    } else {
      // 채편 (Crisp bamboo-stick Janggu rim tick)
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = this._ensureNoiseBuf(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1850;
      bp.Q.value = 2.6;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
      nSrc.connect(bp); bp.connect(g);
      this._routeWithPan(g, 0.16);
      nSrc.start(t, Math.random());
      nSrc.stop(t + 0.055);
    }
  }

  _tick() {
    if (!this.enabled || this._hidden || !sfx.ctx || sfx.ctx.state !== 'running') return;
    if (!this._ensureBus()) return;
    const t = sfx.ctx.currentTime + 0.025;
    const i = this.step % 64;
    this.step++;

    if (this.mood === 'forge') {
      // 🌙 Moonlit Hanok Forge: 64-Step Karplus-Strong Gayageum + Geomungo Bass + Breathy Daegeum
      const deg = FORGE_MELODY[i];
      if (deg >= 0) {
        const freq = FORGE_SCALE[deg];
        const accent = (i % 8 === 0) ? 0.30 : 0.21;
        this._pluckSilkString(freq, t, accent, false, -0.22);
      }
      if (i % 8 === 0) {
        const rootIdx = FORGE_BASS_ROOTS[Math.floor(i / 8)];
        this._pluckSilkString(FORGE_SCALE[rootIdx] * 0.5, t, 0.28, true, 0.0);
      }
      if (i === 4 || i === 20 || i === 36 || i === 52) {
        const fluteDeg = [5, 3, 6, 3][Math.floor(i / 16)];
        this._blowDaegeum(FORGE_SCALE[fluteDeg], t, 2.2, 0.11, 0.26);
      }
    } else {
      // ⚔️ Heroic Joseon Tower Battle: Driving Janggu/Buk + Geomungo + Gayageum + Daegeum
      const deg = BATTLE_MELODY[i];
      if (deg >= 0) {
        const freq = BATTLE_SCALE[deg];
        const accent = (i % 4 === 0) ? 0.26 : 0.18;
        this._pluckSilkString(freq, t, accent, false, -0.24);
      }
      if (i % 8 === 0 || i % 8 === 6) {
        const rootIdx = BATTLE_BASS_ROOTS[Math.floor(i / 8)];
        this._pluckSilkString(BATTLE_SCALE[rootIdx] * 0.5, t, i % 8 === 0 ? 0.30 : 0.18, true, 0.0);
      }
      // Traditional Joseon Semachi / Jajinmori-inspired Janggu groove
      if (i % 8 === 0 || i % 8 === 3) this._hitJanggu('gung', t);
      else if (i % 4 === 2 || i % 8 === 7) this._hitJanggu('chae', t);
      if (i === 0 || i === 16 || i === 32 || i === 48) {
        const fluteDeg = [3, 5, 6, 3][Math.floor(i / 16)];
        this._blowDaegeum(BATTLE_SCALE[fluteDeg], t, 1.85, 0.10, 0.24);
      }
    }
  }
}

export const bgm = new JoseonBgm();
