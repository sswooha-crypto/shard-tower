/**
 * tower.js — Moonlight Hanok 2.5D K-Dot Musou Action Tower (1F ~ 50F)
 * Research-backed player dopamine systems (Archero 2 · Survivor.io · Vampire Survivors · Hades · Slayer Legend):
 * - 3 Distinct Weapon Kits + Cinematic Signature Ultimates (Moon Cross-Slash / Meteor Arrow Rain / Starfall Storm)
 * - 3 Auto-Evolving God-Run Synergies (Meteor Split / Thunder Storm / Moonlight Orbit Aura)
 * - 5F/10F Multi-Pattern Bosses (Telegraph Ring, 5-Orb Flame Fan, Dragon Breath Line) + 0.18s Slow-Mo Just-Dodge Counter
 * - Physical Bouncing Coin & Stone Drops + Full-Arena Magnetic Vacuum Sweep w/ Pitch-Escalating Chime
 * - ZERO Motion Sickness Camera (<= 2.6px ONLY on Ult/Boss Kill/Counter, 0px on normal hits & Shake OFF)
 */

import {
  WEAPON_CLASSES, RULE1_ACTS, RULE3_MOVES, MAX_V1_FLOOR, MAX_HUNT_BUFF_STACKS,
  getWeaponTierIndex, getWeaponTierVisual, calcLoadoutStats, calcMobScale, calcBossScale,
  calcHuntEnemyDmg, countHuntBuffStacks, pickSmartAutoHuntBuff,
  calcFloorClearGold, getActiveSynergies, normalizeRules, getCatchupBonus, getBlackMarketPerk,
} from './balance.js?v=9200';
import {
  getAvatarLoadout, getEquippedWeapon, getActiveHeroKey, getAvatarThemeColor,
} from './state.js?v=9200';
import {
  ART, VFX_META, getVfxSheet, getEntityFrame, getWhiteFlash, drawCover, getGlowDisc,
  getChapterBgKey, drawChapterAmbientParticles, getEnhanceWuxiaStyle, drawWuxiaInkAura, drawWuxiaUltCalligraphy,
  drawKDotArrow, drawKDotTalisman, drawKDotTalismanDart, drawKDotFlameDart, drawKDotCrescentBlade,
  drawKDotSwordWave, drawKDotSpearWave, drawKDotSlashTrail, drawKDotLightning, drawKDotWardShield, drawKDotTierSparkles, sfx,
} from './assets.js?v=9200';

export class TowerController {
  constructor(canvas, getState, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.getState = getState;
    this.cb = callbacks; // { onHud, onFloorClear, onDefeat }
    this.w = 390; this.h = 560; this.dpr = 1;
    this.active = false;
    this.paused = false;
    this._bgCache = null;
    this._bgW = 0; this._bgH = 0; this._bgDpr = 0;
    this._loCache = null; this._loFrame = -1; this._frameId = 0;
    this._synIds = new Set(); this._synList = [];
    this._vfxLast = new Map();
    this._drawList = [];
    this._hudLastTs = 0;
    this.resetRunState();
  }

  resetRunState() {
    this.floor = 1;
    this.streak = 0;
    this.farmCycles = 0;
    this.isBreakthrough = true;
    this.floorElapsed = 0;
    this.bossBanner = null;
    this.vaultGold = 0;
    this.farmedGold = 0;
    this.vaultStones = 0;
    this.vaultElixirs = 0;
    this.buffs = { hAtk: 0, hSpd: 0, hArea: 0, hVamp: 0, hUlt: 0, hGold: 0 };
    this.player = {
      x: 110, y: 340, hp: 100, maxHp: 100, face: 1, aimAng: 0,
      atkCd: 0, dashCd: 0, dashT: 0, invuln: 0, ult: 0, swingCount: 0,
      swingAnim: 0, swingDir: 1, recoil: 0, moving: false,
      muzzleX: 130, muzzleY: 312, hurtFlash: 0, auraTick: 0,
      lungeX: 0, lungeY: 0, paladinCd: 2.5, spiritCd: 0.7,
      swordPose: 'idle', swordPoseT: 0, actionPose: 'idle', actionPoseT: 0,
      gStack: 0, peelCd: 0, frostBlockLeft: 0, hasteT: 0, hwandoIcd: 0,
      shieldHp: 0, aegisUsed: false,
    };
    this.enemies = [];
    this.projs = [];
    this.enemyProjs = [];
    this.bolts = [];
    this.slashes = [];
    this.bladeArcs = [];
    this.groundRings = [];
    this.magicCircles = [];
    this.pendingHits = [];
    this.drops = [];
    this.vfx = [];
    this.floats = [];
    this.sparks = [];
    this.groundZones = [];
    this.ultQueue = [];
    this.waveLeft = 0;
    this.waveTotal = 0;
    this.flankAlerted = false;
    this.bossPending = false;
    this._spawnToggle = 0;
    this.spawnCd = 0;
    this.kills = 0;
    this.trauma = 0;
    this.camZoom = 1.0;
    this.camFocusX = 200;
    this.hitstop = 0;
    this.hitstopCd = 0;
    this.slowMoT = 0;
    this.clearHarvestT = 0;
    this.lootChimeStep = 0;
    this.boss = null;
    this.telegraph = null;
    this.beamTelegraph = null;
    this.bossPatternIdx = 0;
    this.drag = { active: false, tx: 0, ty: 0 };
    this.keys = {};
    this._vfxLast?.clear();
    this._hudLastTs = 0;
    this._refreshSynergyCache();
  }

  _refreshSynergyCache() {
    this._synList = getActiveSynergies(this.buffs || {});
    this._synIds = new Set(this._synList.map(s => s.id));
  }

  _ensureBgCache() {
    const bgKey = getChapterBgKey(this.floor || 1, false);
    const bgImg = ART.bgs?.[bgKey] || ART.bg;
    if (!bgImg || !bgImg.naturalWidth || this.w < 10 || this.h < 10) return null;
    if (this._bgCache && this._bgKey === bgKey && this._bgW === this.w && this._bgH === this.h && this._bgDpr === this.dpr) {
      return this._bgCache;
    }
    const c = document.createElement('canvas');
    c.width = Math.round(this.w * this.dpr);
    c.height = Math.round(this.h * this.dpr);
    const g = c.getContext('2d');
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.imageSmoothingEnabled = true;
    drawCover(g, bgImg, this.w, this.h);
    // v9.16.1 Dramatic Arena Spotlight & Floor Depth Contrast (matches 1:1 Duel — makes telegraphs & slashes pop 2x!)
    const vg = g.createRadialGradient(this.w * 0.5, this.h * 0.58, this.w * 0.20, this.w * 0.5, this.h * 0.54, this.w * 0.84);
    vg.addColorStop(0, 'rgba(10,8,24,0.04)');
    vg.addColorStop(0.68, 'rgba(9,7,20,0.30)');
    vg.addColorStop(1, 'rgba(6,4,14,0.62)');
    g.fillStyle = vg;
    g.fillRect(0, 0, this.w, this.h);
    this._bgCache = c;
    this._bgKey = bgKey;
    this._bgW = this.w; this._bgH = this.h; this._bgDpr = this.dpr;
    return c;
  }

  _triggerHitstop(dur, force = false) {
    if (!force && this.hitstopCd > 0) return;
    const S = this.getState();
    const turbo = Number(S.cfg?.turbo || 1);
    const effDur = turbo >= 2 ? Math.min(0.026, dur * 0.55) : Math.min(0.044, dur);
    this.hitstop = Math.max(this.hitstop, effDur);
    this.hitstopCd = force ? 0.16 : (turbo >= 2 ? 0.30 : 0.24);
  }

  resize() {
    const r = this.canvas.parentElement?.getBoundingClientRect();
    if (!r || r.width < 10 || r.height < 10) return;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = Math.round(r.width);
    this.h = Math.round(r.height);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
  }

  _bindControls() {
    const pos = (e) => {
      const r = this.canvas.getBoundingClientRect();
      const t = e.touches ? e.touches[0] : e;
      return { x: t.clientX - r.left, y: t.clientY - r.top };
    };
    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.active || this.paused) return;
      const p = pos(e);
      this.drag = { active: true, tx: p.x, ty: p.y };
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.drag.active) return;
      const p = pos(e);
      this.drag.tx = p.x; this.drag.ty = p.y;
    });
    const end = () => { this.drag.active = false; };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      if (e.code === 'Space' && this.active && !this.paused) { e.preventDefault(); this.triggerDash(); }
    });
    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });
  }

  hasSynergy(id) {
    return this._synIds.has(id);
  }

  applyHuntBuff(id) {
    if (countHuntBuffStacks(this.buffs) >= MAX_HUNT_BUFF_STACKS) return false;
    if (id && Object.prototype.hasOwnProperty.call(this.buffs, id)) {
      this.buffs[id] = (this.buffs[id] || 0) + 1;
      this._refreshSynergyCache();
      return true;
    }
    return false;
  }

  _loadout() {
    if (this._loCache && this._loFrame === this._frameId) return this._loCache;
    const S = this.getState();
    const av = getAvatarLoadout(S);
    this._loCache = { mw: av.weapon, ...calcLoadoutStats(av.weapon, av.armor.id, av.offhand.id, this.buffs.hAtk, av.rules, av.enchant.id) };
    this._loFrame = this._frameId;
    return this._loCache;
  }

  startExpedition(startFloor = 1) {
    this.resetRunState();
    this.active = true;
    this.paused = false;
    this.floor = Math.max(1, Math.min(MAX_V1_FLOOR, startFloor));
    const lo = this._loadout();
    this.player.maxHp = lo.maxHp;
    this.player.hp = this.player.maxHp;
    this._setupFloor(this.floor);
  }

  continueNextFloor() {
    this.floor = Math.min(MAX_V1_FLOOR, this.floor + 1);
    this.paused = false;
    this.player.hp = Math.min(this.player.maxHp, Math.round(this.player.hp + this.player.maxHp * 0.25));
    this._setupFloor(this.floor);
  }

  stop() {
    this.active = false;
    this.paused = false;
  }

  cashoutAndStop() {
    const out = { gold: this.vaultGold || 0, stones: this.vaultStones || 0, elixirs: this.vaultElixirs || 0 };
    this.vaultGold = 0; this.vaultStones = 0; this.vaultElixirs = 0;
    this.stop();
    return out;
  }

  _bounds() {
    return { top: Math.max(150, Math.round(this.h * 0.36)), bot: this.h - (this.boss ? 104 : 84) };
  }

  _setupFloor(fl) {
    const S = this.getState();
    this.isBreakthrough = (fl > (S.bestFloor || 0));
    this.floorElapsed = 0;
    this.bossBanner = null;
    this._resetSeq = (this._resetSeq || 0) + 1;
    this.enemies = []; this.projs = []; this.enemyProjs = []; this.bolts = []; this.slashes = [];
    this.bladeArcs = []; this.groundRings = []; this.magicCircles = []; this.pendingHits = [];
    this.player.swordPose = 'idle'; this.player.swordPoseT = 0;
    this.player.actionPose = 'idle'; this.player.actionPoseT = 0;
    this.drops = []; this.vfx = []; this.floats = []; this.sparks = []; this.groundZones = []; this.ultQueue = [];
    this.telegraph = null; this.beamTelegraph = null; this.boss = null;
    this.camZoom = 1.0;
    this.bossPending = false;
    this.flankAlerted = false;
    this._spawnToggle = 0;
    this.clearHarvestT = 0; this.slowMoT = 0; this.lootChimeStep = 0; this.bossPatternIdx = 0;
    const isBoss = (fl % 5 === 0);
    const lo = this._loadout();
    const { top, bot } = this._bounds();
    this.player.maxHp = lo.maxHp;
    this.player.hp = Math.min(this.player.maxHp, Math.max(this.player.hp, Math.round(this.player.maxHp * 0.45)));
    // v9.4.4: Clean 2.5D side-scrolling frontline — Hero anchored left facing RIGHT, dense frontal hordes charge from the right!
    this.player.x = Math.round(this.w * 0.22);
    this.player.y = Math.round((top + bot) * 0.54);
    this.player.face = 1;
    this.player.aegisUsed = false;
    this.player.shieldHp = 0;
    this.player.gStack = 0;
    this.player.peelCd = 0;
    this.player.hasteT = 0;
    this.player.hwandoIcd = 0;
    this.player.frostBlockLeft = lo.enchant?.ccBlockCharges || 0;
    if (lo.enchant?.startUlt > 0) this.player.ult = Math.min(100, Math.max(this.player.ult, lo.enchant.startUlt));
    this.waveTotal = isBoss
      ? (this.isBreakthrough ? 20 : 16)
      : (this.isBreakthrough ? Math.min(40, 26 + Math.floor(fl * 0.22)) : Math.min(32, 22 + Math.floor(fl * 0.18)));
    this.waveLeft = this.waveTotal;
    this.bossPending = isBoss;
    this.spawnCd = 0.42;
    this.kills = 0;

    // Opening dense frontal horde (6 mobs staggered right-side charging head-on!)
    const initPack = 6;
    for (let i = 0; i < initPack && this.waveLeft > 0; i++) {
      this._spawnMob(true, i, initPack);
      this.waveLeft--;
    }
    this.cb.onHud(this._hudSnap());
  }

  _spawnBoss() {
    const fl = this.floor;
    const { top, bot } = this._bounds();
    const bScale = calcBossScale(fl);
    const bHp = Math.round(420 * bScale);
    const bKey = (fl % 10 === 0) ? 'boss_dragon' : 'boss_warden';
    this.boss = {
      id: 'boss', key: bKey, boss: true,
      x: Math.round(this.w * 0.86),
      y: Math.round((top + bot) * 0.54),
      hp: bHp, maxHp: bHp, hpTrail: bHp, r: 34, spd: 46,
      atkCd: 1.55, hitFlash: 0, sx: 1, sy: 1, recoilX: 0,
      pose: 'idle', poseT: 0,
      stunT: 0, rootT: 0, slowT: 0, shredT: 0, burnT: 0, burnTick: 0, burnDmg: 0,
    };
    this.enemies.push(this.boss);
    this.bossPending = false;
    this.bossBanner = {
      txt: bKey === 'boss_dragon'
        ? `🐉 ${fl}F 심연 청룡 용왕 강림! 정면 총공격`
        : `👹 ${fl}F 화염 도깨비 대장 출현! 정면 돌파 개시`,
      seal: '등장',
      col: '#fde047', life: 2.3, maxLife: 2.3,
    };
    sfx.play('floor_step', 0.34, 0.78, 200);
    // Frontal escort pack charging right alongside the Boss
    for (let k = 0; k < 3 && this.waveLeft > 0; k++) {
      this._spawnMob(false, k, 3);
      this.waveLeft--;
    }
  }

  _spawnMob(initial = false, laneIdx = -1, laneTotal = 0) {
    const { top, bot } = this._bounds();
    const fl = this.floor;
    const keys = fl >= 10 ? ['mob_slime', 'mob_archer', 'mob_golem'] : (fl >= 4 ? ['mob_slime', 'mob_archer'] : ['mob_slime', 'mob_goblin']);
    const key = keys[Math.floor(Math.random() * keys.length)];
    const hp = Math.round((key === 'mob_golem' ? 66 : 48) * calcMobScale(fl));
    // 100% Frontal right-side horde wave formation (zero rear ambush!)
    const minX = initial ? Math.round(this.w * 0.66) : Math.round(this.w * 0.86);
    const maxX = initial ? (this.w - 18) : (this.w - 10);
    const sx = minX + Math.random() * Math.max(20, maxX - minX);
    const laneSpan = Math.max(40, bot - top - 28);
    const sy = (laneIdx >= 0 && laneTotal > 1)
      ? top + 14 + ((laneIdx + 0.25 + Math.random() * 0.5) / laneTotal) * laneSpan
      : top + 14 + Math.random() * laneSpan;
    this.enemies.push({
      id: Math.random().toString(36).slice(2),
      key, boss: false,
      x: Math.max(Math.round(this.w * 0.58), Math.min(this.w - 14, sx)),
      y: Math.max(top + 12, Math.min(bot - 10, sy)),
      hp, maxHp: hp, hpTrail: hp,
      r: key === 'mob_golem' ? 22 : 17,
      spd: key === 'mob_golem' ? 50 : (key === 'mob_goblin' ? 84 : 68),
      atkCd: 0.85 + Math.random() * 0.55,
      hitFlash: 0, sx: 1, sy: 1, recoilX: 0,
      pose: 'idle', poseT: 0,
      stunT: 0, rootT: 0, slowT: 0, shredT: 0, burnT: 0, burnTick: 0, burnDmg: 0,
    });
  }

  triggerDash() {
    const p = this.player;
    if (p.dashCd > 0) return;
    const inRingWindow = !!(this.telegraph && this.telegraph.t > this.telegraph.dur * 0.42);
    const inBeamWindow = !!(this.beamTelegraph && this.beamTelegraph.t > this.beamTelegraph.dur * 0.42);
    const nearBullet = this.enemyProjs.some(ep => Math.hypot(ep.x - p.x, ep.y - (p.y - 12)) < 56);
    const isJust = inRingWindow || inBeamWindow || nearBullet;

    p.dashT = 0.22; p.invuln = 0.40; p.dashCd = 3.2;
    if (isJust) {
      // Auto-Avatar Just-Dodge Counterstrike (Balanced 3.2s CD & 1.65x so +0 can't cheese 10F Boss!)
      this.telegraph = null;
      this.beamTelegraph = null;
      this.enemyProjs = this.enemyProjs.filter(ep => Math.hypot(ep.x - p.x, ep.y - (p.y - 12)) > 96);
      this.slowMoT = 0.14;
      p.ult = Math.min(100, p.ult + 18);
      this.spawnVfx('parry', p.x, p.y - 16, { scale: 1.12 });
      this.spawnVfx('sunburst', p.x, p.y - 16, { scale: 0.82 });
      this._addMicroShake(0.36);
      this._pushFloat({ x: p.x, y: p.y - 86, vy: -26, txt: '⚡ 자동 회피 반격! ×1.65', col: '#5eead4', sz: 14, life: 0.90, maxLife: 0.90 });
      sfx.play('dodge', 0.82, 1.14, 80);
      const dmg = this._calcAtk() * 1.65;
      for (const e of this.enemies) {
        if (e.hp > 0 && Math.hypot(e.x - p.x, e.y - p.y) < 200) this._hitEnemy(e, dmg, true, 'phys', true);
      }
    } else {
      sfx.play('dodge', 0.48, 0.94, 100);
    }
  }

  _spawnGroundZone(kind, opts = {}) {
    if (!this.groundZones) this.groundZones = [];
    if (this.groundZones.length >= 14) this.groundZones.shift();
    const life = opts.life || (kind === 'crack' ? 1.10 : (kind === 'dash_rect' ? 0.44 : 0.60));
    this.groundZones.push({
      kind,
      x: opts.x || 0,
      y: opts.y || 0,
      x2: opts.x2 ?? (opts.x || 0),
      y2: opts.y2 ?? (opts.y || 0),
      r: opts.r || 64,
      hw: opts.hw || 16,
      col: opts.col || '#5eead4',
      life,
      maxLife: life,
      seed: Math.random() * 1000,
    });
  }

  _pulseCamZoom(boost = 0.032, focusX = null) {
    this.camZoom = Math.min(1.052, Math.max(this.camZoom || 1.0, 1.0 + boost));
    if (typeof focusX === 'number' && Number.isFinite(focusX)) {
      this.camFocusX = Math.max(this.w * 0.25, Math.min(this.w * 0.75, focusX));
    }
  }

  triggerUlt() {
    const p = this.player;
    if (p.ult < 100) return;
    p.ult = 0;
    const lo = this._loadout();
    const w = lo.mw;
    const oh = lo.offhand;
    const wCls = w?.cls || 'hwando';
    const baseDmg = this._calcAtk();

    this._addMicroShake(0.52);
    this._triggerHitstop(0.044, true);
    this._pulseCamZoom(0.044, p.x);
    sfx.play('ult', 0.84, 1.0, 150);

    if (wCls === 'dagger') {
      // 🔱 JOSEON SPEAR ULTIMATE: 3 Piercing Azure/Gold Dragon Lances + Ground Dash Rail!
      const midY = (this._bounds().top + this._bounds().bot) * 0.52;
      this._spawnGroundZone('ward_hex', { x: p.x, y: p.y + 4, r: 58, col: '#5eead4', life: 0.72 });
      this._spawnGroundZone('dash_rect', { x: Math.max(20, p.x - 6), y: midY, x2: this.w - 18, y2: midY, hw: 24, col: '#38bdf8', life: 0.56 });
      for (let k = -1; k <= 1; k++) {
        this.slashes.push({
          x1: Math.max(16, p.x - 10), y1: midY + k * 26,
          x2: this.w - 14, y2: midY + k * 14,
          col: k === 0 ? '#38bdf8' : '#5eead4', pierce: true, life: 0.42, maxLife: 0.42,
        });
        this.projs.push({
          kind: 'spear_wave', x: p.x + 28, y: p.y - 24 + k * 18,
          vx: 560, vy: k * 45, r: 34, dmg: baseDmg * 1.45,
          pierce: 12, hit: new Set(), dmgType: 'phys', life: 0.56, lv: w?.lv || 0, col: k === 0 ? '#38bdf8' : '#5eead4',
        });
      }
      this.spawnVfx('spin_slash', p.x + p.face * 14, p.y + 4, { scale: 1.32 });
      for (let wave = 0; wave < 2; wave++) {
        this.ultQueue.push({ delay: wave * 0.14, cls: 'dagger', dmg: baseDmg * 2.15 });
      }
      this.bossBanner = { txt: '🔱 장창 3연 관통!!', seal: '관통', col: '#5eead4', life: 1.35, maxLife: 1.35 };
    } else if (wCls === 'sword' || wCls === 'hwando') {
      const cY = (this._bounds().top + this._bounds().bot) * 0.54;
      this._spawnGroundZone('ward_hex', { x: p.x, y: p.y + 4, r: 58, col: '#fde047', life: 0.70 });
      this._spawnGroundZone('circle_zone', { x: this.w * 0.5, y: cY, r: 96, col: wCls === 'sword' ? '#f97316' : '#5eead4', life: 0.74 });
      this._spawnGroundZone('crack', { x: this.w * 0.5, y: cY, r: 78, col: '#fbbf24', life: 1.30 });
      this.slashes.push(
        { x1: 14, y1: this._bounds().top + 10, x2: this.w - 14, y2: this._bounds().bot - 10, col: '#fef08a', life: 0.42, maxLife: 0.42 },
        { x1: this.w - 14, y1: this._bounds().top + 10, x2: 14, y2: this._bounds().bot - 10, col: '#fb923c', life: 0.42, maxLife: 0.42 },
      );
      this.spawnVfx(oh.id === 'shield' ? 'smite' : 'heavy_cleave', this.w * 0.5, (this._bounds().top + this._bounds().bot) * 0.5, { scale: 1.45, startFrame: oh.id === 'shield' ? 10 : 0 });
      this.spawnVfx('spin_slash', p.x, p.y + 4, { scale: 1.30 });
      for (let wave = 0; wave < 2; wave++) {
        this.ultQueue.push({ delay: wave * 0.14, cls: 'sword', dmg: baseDmg * 2.15 });
      }
      const ultLabel = oh.id === 'shield' ? '🛡️ 방패 충격파!!'
        : (oh.id === 'solo' ? '🗡️ 달빛 발도 일격!!' : (wCls === 'sword' ? '⚔️ 대도 폭쇄 강타!!' : '🗡️ 쾌검 연쇄 일섬!!'));
      const ultSeal = oh.id === 'shield' ? '충격' : (wCls === 'sword' ? '폭쇄' : '일섬');
      this.bossBanner = { txt: ultLabel, seal: ultSeal, col: '#fef08a', life: 1.35, maxLife: 1.35 };
    } else if (wCls === 'bow') {
      // 🏹 METEOR ARROW RAIN + Ground Volley Zone!
      const cY = (this._bounds().top + this._bounds().bot) * 0.54;
      this._spawnGroundZone('dash_rect', { x: p.x, y: p.y + 4, x2: this.w * 0.72, y2: cY, hw: 18, col: '#fbbf24', life: 0.55 });
      this._spawnGroundZone('circle_zone', { x: this.w * 0.62, y: cY, r: 92, col: '#fb923c', life: 0.76 });
      this.spawnVfx('sunburst', p.muzzleX + p.face * 14, p.muzzleY, { scale: 0.76 });
      this.spawnVfx('feather_burst', p.muzzleX + p.face * 16, p.muzzleY, { scale: 0.72 });
      for (let k = 0; k < 6; k++) {
        this.ultQueue.push({ delay: k * 0.08, cls: 'bow', dmg: baseDmg * 1.45 });
      }
      this.bossBanner = { txt: '🏹 유성 화살비 폭격!!', seal: '폭격', col: '#fb923c', life: 1.35, maxLife: 1.35 };
    } else {
      // ⚡ CONSTELLATION THUNDERSTORM + Celestial Hex Sanctuary & Ground Zone!
      const cY = (this._bounds().top + this._bounds().bot) * 0.54;
      this._spawnGroundZone('ward_hex', { x: p.x, y: p.y + 4, r: 64, col: '#818cf8', life: 0.80 });
      this._spawnGroundZone('circle_zone', { x: this.w * 0.54, y: cY, r: 94, col: '#38bdf8', life: 0.80 });
      this._spawnGroundZone('crack', { x: this.w * 0.54, y: cY, r: 72, col: '#38bdf8', life: 1.25 });
      this.spawnVfx('magic_circle_cast', p.x, p.y + 4, { scale: 0.92, startFrame: 20 });
      this.spawnVfx('thunderclap', p.x, p.y + 4, { scale: 1.05, startFrame: 3 });
      for (let wave = 0; wave < 3; wave++) {
        this.ultQueue.push({ delay: wave * 0.16, cls: 'staff', dmg: baseDmg * 1.55 });
      }
      this.bossBanner = { txt: '⚡ 도술 벼락 폭풍!!', seal: '낙뢰', col: '#7dd3fc', life: 1.35, maxLife: 1.35 };
    }
  }

  _execUltBeat(item) {
    const alive = this.enemies.filter(e => e.hp > 0);
    if (!alive.length) return;
    if (item.cls === 'dagger') {
      sfx.play('dagger', 0.65, 1.05, 60);
      for (const e of alive) {
        this.spawnVfx('crit_hit', e.x, e.y - 10, { scale: 0.85 });
        this._hitEnemy(e, item.dmg, true, 'phys', false);
      }
    } else if (item.cls === 'sword') {
      sfx.play('sword', 0.65, 0.85, 60);
      for (const e of alive) {
        this.spawnVfx('double_slash', e.x, e.y + 2, { scale: 1.05 });
        this._hitEnemy(e, item.dmg, true, 'phys', false);
      }
    } else if (item.cls === 'bow') {
      const target = alive[Math.floor(Math.random() * alive.length)];
      this.spawnVfx('star_fall', target.x, target.y + 4, { scale: 0.96, startFrame: 8 });
      this.spawnVfx('flame_pillar', target.x, target.y + 8, { scale: 0.85 });
      sfx.play('crit', 0.55, 1.05, 50);
      for (const e of alive) {
        if (Math.hypot(e.x - target.x, e.y - target.y) <= 95) {
          this._hitEnemy(e, item.dmg, true, 'phys', false);
        }
      }
    } else {
      sfx.play('staff', 0.65, 0.92, 60);
      for (const e of alive) {
        this.spawnVfx('lightning_strike', e.x, e.y + 6, { scale: 0.92, startFrame: 15 });
        this._hitEnemy(e, item.dmg, true, 'magic', false);
      }
    }
  }

  _calcAtk() {
    return this._loadout().atk;
  }

  _addMicroShake(amount) {
    const S = this.getState();
    if (S.cfg?.shake === false) return;
    this.trauma = Math.min(0.60, Math.max(this.trauma, amount));
  }

  _pushFloat(f) {
    let x = Math.max(34, Math.min((this.w || 390) - 34, f.x));
    let y = Math.max(122, f.y);
    for (let tries = 0; tries < 4; tries++) {
      const clash = this.floats.some(o => Math.abs(o.x - x) < 42 && Math.abs(o.y - y) < 15);
      if (!clash) break;
      y -= 15;
      x = Math.max(34, Math.min((this.w || 390) - 34, x + (tries % 2 === 0 ? 16 : -16)));
    }
    if (this.floats.length >= 6) this.floats.shift();
    this.floats.push({ ...f, x, y: Math.max(118, y) });
  }

  spawnVfx(key, x, y, opts = {}) {
    if (!ART.vfx[key] || !VFX_META[key]) return;
    const now = performance.now();
    const minGap = (key === 'hit_spark' || key === 'magic_hit') ? 45 : (key === 'small_explosion' || key === 'crit_hit' || key === 'sunburst' ? 35 : 22);
    if (!opts.force && now - (this._vfxLast.get(key) || 0) < minGap) return;
    this._vfxLast.set(key, now);
    const m = VFX_META[key];
    const startFrame = Math.max(0, Math.min(m.count - 1, opts.startFrame || 0));
    const endFrame = Math.max(startFrame + 1, Math.min(m.count, opts.endFrame || m.count));
    const frameSpan = endFrame - startFrame;
    const defaultBehind = (key === 'magic_circle_cast' || key === 'holy_pillar');
    const behind = opts.behind ?? defaultBehind;
    if (this.vfx.length >= 16) this.vfx.shift();
    this.vfx.push({
      key, x, y, t: 0, dur: frameSpan / (opts.fps || m.fps),
      startFrame, endFrame, behind,
      flip: !!opts.flip, rot: opts.rot || 0,
      scale: (opts.scale || 1) * m.scale, alpha: opts.alpha ?? (behind ? 0.72 : 1),
    });
  }

  update(rawDt, ts) {
    if (!this.active) return;
    this._frameId++;
    const S = this.getState();
    const turbo = Number(S.cfg?.turbo || 1);
    const wallDt = Math.min(0.05, rawDt);
    if (this.trauma > 0) this.trauma = Math.max(0, this.trauma - wallDt * 6.5);
    if (this.hitstopCd > 0) this.hitstopCd = Math.max(0, this.hitstopCd - wallDt);
    if (this.paused) { this._render(ts); return; }
    if (this.hitstop > 0) { this.hitstop -= wallDt; this._render(ts); return; }

    let timeScale = turbo;
    if (this.slowMoT > 0) {
      this.slowMoT = Math.max(0, this.slowMoT - wallDt);
      timeScale *= 0.30; // Crisp Hades-style slow-mo feel on Just Dodge!
    }
    const dt = wallDt * timeScale;
    const runSeq = this._resetSeq || 0;
    const p = this.player;
    const lo = this._loadout();
    const w = lo.mw;
    const arm = lo.armor;
    const oh = lo.offhand;
    const cb = lo.combat;
    const wCls = w?.cls || 'hwando';
    const wMeta = lo.wMeta;
    const { top, bot } = this._bounds();
    if (lo.maxHp && lo.maxHp !== p.maxHp) {
      const ratio = p.maxHp > 0 ? Math.min(1, p.hp / p.maxHp) : 1;
      p.maxHp = lo.maxHp;
      p.hp = Math.max(1, Math.round(p.maxHp * ratio));
    }

    // 0. Process Staggered Ultimate Waves & pixelfx Act-Synced Sword Contact Frames!
    for (let i = this.ultQueue.length - 1; i >= 0; i--) {
      this.ultQueue[i].delay -= wallDt;
      if (this.ultQueue[i].delay <= 0) {
        const item = this.ultQueue.splice(i, 1)[0];
        this._execUltBeat(item);
      }
    }
    for (let i = this.pendingHits.length - 1; i >= 0; i--) {
      const ph = this.pendingHits[i];
      ph.delay -= dt;
      if (ph.delay <= 0) {
        this.pendingHits.splice(i, 1);
        if (ph.kind === 'bow') this._execBowRelease(ph);
        else if (ph.kind === 'staff') this._execStaffContact(ph);
        else this._execSwordContact(ph);
      }
    }
    if (p.swordPoseT > 0) {
      p.swordPoseT = Math.max(0, p.swordPoseT - dt);
      if (p.swordPoseT <= 0) p.swordPose = 'idle';
    }
    if (p.actionPoseT > 0) {
      p.actionPoseT = Math.max(0, p.actionPoseT - dt);
      if (p.actionPoseT <= 0) p.actionPose = 'idle';
    }

    // 0B. End-of-Floor Magnetic Vacuum Harvest Beat (0.52s — Vampire Survivors Dopamine!)
    if (this.clearHarvestT > 0) {
      this.clearHarvestT -= wallDt;
      for (let i = this.drops.length - 1; i >= 0; i--) {
        const dr = this.drops[i];
        const dx = p.x - dr.x, dy = (p.y - 16) - dr.y, d = Math.max(1, Math.hypot(dx, dy));
        dr.x += (dx / d) * 920 * wallDt; dr.y += (dy / d) * 920 * wallDt;
        if (d < 24) {
          this.drops.splice(i, 1);
          this._playLootChime();
        }
      }
      this._updateEffectsOnly(dt);
      if (this.clearHarvestT <= 0) {
        this.drops = [];
        this._completeFloorClear(S);
      }
      this.cb.onHud(this._hudSnap());
      this._render(ts);
      return;
    }

    // 1. Spawn dense frontal hordes from the right (plus Wave-2 Boss entrance on 5F/10F floors!)
    if (this.bossPending && this.waveLeft <= 8 && this.enemies.length <= 4) {
      this._spawnBoss();
    }
    if (this.waveLeft > 0 && this.enemies.length < 13) {
      this.spawnCd -= dt;
      if (this.spawnCd <= 0) {
        const packSz = Math.min(this.waveLeft, 13 - this.enemies.length, this.boss ? 2 : 2);
        for (let k = 0; k < packSz; k++) {
          this._spawnMob(false, k, packSz);
          this.waveLeft--;
        }
        // Mid-floor frontal horde surge (4-mob wall from the right — exciting & clean!)
        if (!this.bossPending && !this.boss && !this.flankAlerted && this.waveLeft <= Math.floor(this.waveTotal * 0.48) && this.waveLeft > 0) {
          this.flankAlerted = true;
          const surgeSz = Math.min(4, this.waveLeft, Math.max(0, 14 - this.enemies.length));
          for (let k = 0; k < surgeSz; k++) {
            this._spawnMob(false, k, surgeSz);
            this.waveLeft--;
          }
          if (!this.bossBanner) {
            this.bossBanner = { txt: '🌊 정면 대군 쇄도! 일망타진!', col: '#5eead4', life: 1.5, maxLife: 1.5 };
          }
        }
        this.spawnCd = this.boss ? 0.68 : 0.48;
      }
    }

    // 2. 100% Autonomous Avatar Auto-Hunt Driven by Your Dedicated Hunt Deck 3-Line Tactics!
    const rules = normalizeRules(lo.rules);
    const mv = RULE3_MOVES[rules.r3Move] || RULE3_MOVES.balanced;
    const r1Act = RULE1_ACTS[rules.r1Act] || RULE1_ACTS.parry_counter;

    // 2.0 Autonomous Rule ① Reaction (Auto-Just-Dodge / Spirit Heal / Breath!)
    if (p.dashCd <= 0) {
      const inRing = !!(this.telegraph && this.telegraph.t > this.telegraph.dur * 0.45 && Math.hypot(p.x - this.telegraph.x, p.y - this.telegraph.y) <= this.telegraph.r + 12);
      const inBeam = !!(this.beamTelegraph && this.beamTelegraph.t > this.beamTelegraph.dur * 0.45 && Math.abs((p.y - 12) - this.beamTelegraph.y) <= this.beamTelegraph.h * 0.65);
      const nearBul = this.enemyProjs.some(ep => Math.hypot(ep.x - p.x, ep.y - (p.y - 12)) < 48);
      if (inRing || inBeam || nearBul) {
        this.triggerDash();
      } else if (r1Act.id === 'spirit_heal' && p.hp / p.maxHp <= 0.56) {
        p.dashCd = 4.2;
        const heal = Math.round(p.maxHp * 0.14);
        p.hp = Math.min(p.maxHp, p.hp + heal);
        this.spawnVfx('holy_pillar', p.x, p.y + 6, { scale: 0.68, startFrame: 16 });
        this.floats.push({ x: p.x, y: p.y - 48, vy: -24, txt: `① 💚+${heal} HP`, col: '#4ade80', sz: 13.5, life: 0.85, maxLife: 0.85 });
      } else if (r1Act.id === 'breath' && p.ult < 80 && this.enemies.length > 0) {
        p.dashCd = 3.8;
        p.ult = Math.min(100, p.ult + 22);
        this.groundRings.push({ x: p.x, y: p.y - 4, r: 12, maxR: 62, col: '#38bdf8', life: 0.36, maxLife: 0.36 });
        this.floats.push({ x: p.x, y: p.y - 48, vy: -22, txt: '① 💥 필살기 +22%', col: '#38bdf8', sz: 12.5, life: 0.75, maxLife: 0.75 });
      }
    }

    // 2.0B Autonomous Rule ② Weapon Signature Finisher
    if (p.ult >= 100 && this.enemies.length > 0) {
      const bossDanger = !!(this.telegraph || this.beamTelegraph);
      const bossLow = !!(this.boss && this.boss.hp > 0 && this.boss.hp / this.boss.maxHp <= 0.55);
      const shouldUlt = rules.r2Cond === 'stam_ready'
        || (rules.r2Cond === 'foe_heavy' && (bossDanger || this.enemies.length >= 4 || this.waveLeft === 0))
        || ((rules.r2Cond === 'foe_hp_half' || rules.r2Cond === 'foe_exhausted') && (bossLow || this.enemies.length >= 5 || (this.waveLeft === 0 && this.enemies.length <= 3)));
      if (shouldUlt) this.triggerUlt();
    }

    let near = null, minD = 9999;
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d < minD) { minD = d; near = e; }
    }
    let mvx = 0, mvy = 0;
    if (near) {
      const isMelee = (wCls === 'sword' || wCls === 'hwando' || wCls === 'dagger');
      let desired = isMelee ? 54 : 155;
      if (rules.r3Move === 'rush') desired = isMelee ? 46 : 126;
      else if (rules.r3Move === 'kite') desired = isMelee ? 68 : 182;

      // v9.4.4: Hold clean left-frontline stance facing RIGHT so hero never flips back-and-forth!
      const maxHeroX = Math.round(this.w * (isMelee ? 0.46 : 0.34));
      const targetX = Math.max(36, Math.min(maxHeroX, near.x - desired));
      const targetY = near.y;
      const dx = targetX - p.x;
      const dy = targetY - p.y;
      const dd = Math.hypot(dx, dy);
      if (dd > 14) {
        mvx = dx / dd;
        mvy = dy / dd;
      }
    }
    const spd = (p.dashT > 0 ? 320 : 148) * (cb.moveSpdMult || 1.0) * (rules.r3Move === 'rush' ? 1.08 : 1.0);
    p.moving = (mvx !== 0 || mvy !== 0);
    if (p.moving) {
      const n = Math.hypot(mvx, mvy) || 1;
      p.x = Math.max(30, Math.min(Math.round(this.w * 0.52), p.x + (mvx / n) * spd * dt));
      p.y = Math.max(top + 10, Math.min(bot - 6, p.y + (mvy / n) * spd * dt));
    }
    if (near) {
      p.aimAng = Math.atan2((near.y - 12) - (p.y - 24), Math.max(12, near.x - p.x));
      p.face = 1;
    }

    p.dashT = Math.max(0, p.dashT - dt);
    p.dashCd = Math.max(0, p.dashCd - dt);
    p.invuln = Math.max(0, p.invuln - dt);
    p.peelCd = Math.max(0, (p.peelCd || 0) - dt);
    p.hasteT = Math.max(0, (p.hasteT || 0) - dt);
    p.hwandoIcd = Math.max(0, (p.hwandoIcd || 0) - dt);
    this.floorElapsed = (this.floorElapsed || 0) + dt;
    if (this.bossBanner) {
      this.bossBanner.life -= wallDt;
      if (this.bossBanner.life <= 0) this.bossBanner = null;
    }
    p.swingAnim = Math.max(0, p.swingAnim - dt * 3.6);
    p.recoil = Math.max(0, p.recoil - dt * 4.5);
    p.hurtFlash = Math.max(0, p.hurtFlash - dt * 3.5);
    p.lungeX *= Math.pow(0.002, dt);
    p.lungeY *= Math.pow(0.002, dt);

    // 2.5 Ranged Weapon Peel CC in Auto-Hunt (🏹 각궁 돌풍 화살 / ⚡ 법장 서리 파동!)
    if (near && minD < 72 && p.peelCd <= 0 && (wCls === 'bow' || wCls === 'staff')) {
      p.peelCd = 4.5;
      const isBow = (wCls === 'bow');
      this.spawnVfx(isBow ? 'feather_burst' : 'magic_circle_cast', p.x, p.y, { scale: 0.92 });
      this.groundRings.push({ x: p.x, y: p.y - 4, r: 16, maxR: 96, col: isBow ? '#5eead4' : '#38bdf8', life: 0.40, maxLife: 0.40 });
      this._pushFloat({ x: p.x, y: p.y - 82, vy: -22, txt: isBow ? '🌪️ 돌풍 속박!' : '❄️ 서리 둔화!', col: isBow ? '#5eead4' : '#7dd3fc', sz: 13, life: 0.85, maxLife: 0.85 });
      for (const e of this.enemies) {
        if (e.hp > 0 && Math.hypot(e.x - p.x, e.y - p.y) <= 95 + e.r) {
          this._hitEnemy(e, this._calcAtk() * 0.72, false, isBow ? 'phys' : 'magic', false, true);
          const dir = e.x >= p.x ? 1 : -1;
          if (!e.boss) e.x = Math.min(this.w - 48, Math.max(36, e.x + dir * (isBow ? 54 : 44)));
          if (isBow) e.rootT = Math.max(e.rootT || 0, e.boss ? 0.55 : 1.25);
          else e.slowT = Math.max(e.slowT || 0, e.boss ? 0.90 : 1.85);
        }
      }
    }

    // 2A. Free Offhand & Armor Passives: Shield Sanctuary Whirlwind (4s) & Robe Moonlight Orbs!
    const hasShield = (oh.id === 'shield');
    const hasSpiritOrb = (arm.id === 'robe' && (wCls === 'bow' || wCls === 'staff'));
    if (hasShield && this.enemies.length > 0) {
      p.paladinCd -= dt;
      if (p.paladinCd <= 0) {
        p.paladinCd = 4.0;
        p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.06));
        this.groundRings.push({ x: p.x, y: p.y - 4, r: 16, maxR: 122, col: '#fef08a', life: 0.45, maxLife: 0.45 });
        this.spawnVfx('spin_slash', p.x, p.y + 4, { scale: 1.25 });
        this.spawnVfx('holy_pillar', p.x, p.y + 6, { scale: 0.65, startFrame: 16 });
        const holyDmg = this._calcAtk() * 1.18;
        for (const e of this.enemies) {
          if (e.hp > 0 && Math.hypot(e.x - p.x, e.y - p.y) <= 122 + e.r) {
            this._hitEnemy(e, holyDmg, false, 'magic', false, true);
            if (!e.boss) e.x = Math.min(this.w - 22, Math.max(22, e.x + (e.x >= p.x ? 22 : -22)));
          }
        }
      }
    }
    if (hasSpiritOrb && near) {
      p.spiritCd -= dt;
      if (p.spiritCd <= 0) {
        p.spiritCd = 1.05;
        for (let k = 0; k < 2; k++) {
          const ang = ts * 0.0045 + k * Math.PI;
          const ox = p.x + Math.cos(ang) * 34, oy = p.y - 34 + Math.sin(ang) * 14;
          const aim = Math.atan2((near.y - 12) - oy, near.x - ox);
          this.projs.push({
            kind: 'spirit', x: ox, y: oy, vx: Math.cos(aim) * 460, vy: Math.sin(aim) * 460,
            r: 10, dmg: this._calcAtk() * 0.55, pierce: 1, hit: new Set(), dmgType: 'magic', life: 0.85,
          });
        }
      }
    }

    // 2B. Evolution Synergy: Moonlight Orbit Aura (synMoonAura)
    if (this.hasSynergy('synMoonAura')) {
      p.auraTick -= dt;
      if (p.auraTick <= 0) {
        p.auraTick = 0.42;
        const auraR = 84 * (1 + this.buffs.hArea * 0.15);
        for (const e of this.enemies) {
          if (e.hp > 0 && Math.hypot(e.x - p.x, e.y - p.y) <= auraR + e.r) {
            this._hitEnemy(e, this._calcAtk() * 0.58, false, 'magic', false, true);
          }
        }
      }
    }

    // 3. Auto-Attack with Overdrive DPS Invariance driven by Weapon + Armor/Offhand + Enchant + Rule ③ Move!
    p.atkCd -= dt;
    if (near && p.atkCd <= 0 && minD <= wMeta.range + 68) {
      const openStorm = (lo.enchant?.id === 'stormstart' && this.floorElapsed <= (lo.enchant.openingSec || 4.5));
      const openSpd = openStorm ? (lo.enchant.openingSpdMult || 1.08) : 1.0;
      const openAtk = openStorm ? (lo.enchant.openingAtkMult || 1.155) : 1.0;
      const daggerHaste = (p.hasteT || 0) > 0 ? 1.20 : 1.0;
      const bmPerk = getBlackMarketPerk(w?.bmPerk);
      const bmSpd = bmPerk?.huntSpdMult || 1.0;
      const hasteMult = (cb.spdMult || 1.0) * (mv.spdBon || 1.0) * (1 + this.buffs.hSpd * 0.22) * openSpd * daggerHaste * bmSpd;
      const rawCd = Math.max(0.10, wMeta.baseCd / hasteMult);
      const finalCd = Math.max(wMeta.visMinCd, rawCd);
      const overdrive = rawCd < wMeta.visMinCd ? (wMeta.visMinCd / rawCd) : 1.0;
      p.atkCd = finalCd;
      this._fireAttack(wCls, arm, oh, w?.lv || 0, near, this._calcAtk() * overdrive * openAtk);
    }

    // 4. Update Player Projectiles
    for (let i = this.projs.length - 1; i >= 0; i--) {
      const pr = this.projs[i];
      pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.life -= dt;
      if (pr.life <= 0 || pr.x < -30 || pr.x > this.w + 30 || pr.y < 40 || pr.y > this.h + 20) {
        this.projs.splice(i, 1); continue;
      }
      for (const e of this.enemies) {
        if (e.hp <= 0 || pr.hit.has(e.id)) continue;
        if (Math.hypot(e.x - pr.x, (e.y - 12) - pr.y) <= e.r + pr.r) {
          pr.hit.add(e.id);
          const ang = Math.atan2(pr.vy, pr.vx);
          const cx = Math.cos(ang), sy = Math.sin(ang);
          this._hitEnemy(e, pr.dmg, !!pr.forceCrit, pr.dmgType, false, !!pr.isSplit);
          if (pr.kind === 'mega_arrow') {
            // 💥 Crisp Piercing Through-Streak + Exit-Cone Sparks + Bright Impact BOOM (ZERO Dark Orb!)
            const pCol = pr.sniperShot ? '#e879f9' : '#fb923c';
            if (this.slashes.length < 10) {
              this.slashes.push({
                x1: e.x - cx * 24, y1: (e.y - 14) - sy * 24,
                x2: e.x + cx * 64, y2: (e.y - 14) + sy * 64,
                col: pCol, life: 0.22, maxLife: 0.22, pierce: true,
              });
            }
            if (this.groundRings.length < 10) {
              this.groundRings.push({ x: e.x, y: e.y - 8, r: 10, maxR: 62, col: pCol, life: 0.30, maxLife: 0.30 });
            }
            // Directional punch-through recoil & exit-side spark shower!
            e.sx = 1.40; e.sy = 0.66;
            if (!e.boss) e.x = Math.min(this.w - 48, Math.max(36, e.x + cx * 18));
            for (let s = 0; s < 8 && this.sparks.length < 48; s++) {
              const sa = ang + (Math.random() - 0.5) * 0.65;
              const spd = 210 + Math.random() * 220;
              this.sparks.push({ x: e.x + cx * 10, y: e.y - 14 + sy * 10, vx: Math.cos(sa) * spd, vy: Math.sin(sa) * spd, col: s % 2 === 0 ? '#ffffff' : pCol, life: 0.26 });
            }
            this.spawnVfx('small_explosion', e.x + cx * 8, e.y - 6, { scale: pr.sniperShot ? 0.88 : 0.80 });
            this.spawnVfx('crit_hit', e.x, e.y - 14, { scale: 0.94 });
            if (!pr.sniperShot) this.spawnVfx('flame_pillar', e.x, e.y + 8, { scale: 0.68 });
            else this.spawnVfx('sunburst', e.x, e.y - 12, { scale: 0.78 });
            sfx.play('crit', 0.68, pr.sniperShot ? 0.92 : 0.98, 65);
            this._triggerHitstop(0.036);
            this._addMicroShake(0.26);
          } else if (pr.kind === 'arrow') {
            // Sharp directional pierce-tick & exit sparks so even normal arrows bite cleanly!
            const aCol = pr.sniperShot ? '#e879f9' : '#fde047';
            if (this.slashes.length < 10) {
              this.slashes.push({
                x1: e.x - cx * 10, y1: (e.y - 14) - sy * 10,
                x2: e.x + cx * 30, y2: (e.y - 14) + sy * 30,
                col: aCol, life: 0.12, maxLife: 0.12, pierce: true,
              });
            }
            for (let s = 0; s < 3 && this.sparks.length < 48; s++) {
              const sa = ang + (Math.random() - 0.5) * 0.55;
              const spd = 150 + Math.random() * 140;
              this.sparks.push({ x: e.x + cx * 8, y: e.y - 14 + sy * 8, vx: Math.cos(sa) * spd, vy: Math.sin(sa) * spd, col: s === 0 ? '#ffffff' : aCol, life: 0.20 });
            }
          } else if (pr.kind === 'spirit') {
            // Joseon Talisman Blade seal-pop burst!
            this.spawnVfx('sunburst', e.x, e.y - 12, { scale: 0.56 });
            if (this.groundRings.length < 10) {
              this.groundRings.push({ x: e.x, y: e.y - 8, r: 8, maxR: 38, col: '#c084fc', life: 0.22, maxLife: 0.22 });
            }
          }
          // Evolution Synergy: Meteor Split (synMeteor) -> spawns 2 explosive split shards!
          if (!pr.isSplit && this.hasSynergy('synMeteor')) {
            const baseA = Math.atan2(pr.vy, pr.vx);
            for (const off of [-0.52, 0.52]) {
              const a = baseA + off;
              this.projs.push({
                kind: 'split', x: pr.x, y: pr.y, vx: Math.cos(a) * 440, vy: Math.sin(a) * 440,
                r: 9, dmg: pr.dmg * 0.45, pierce: 1, hit: new Set([e.id]), dmgType: pr.dmgType, life: 0.36, isSplit: true,
              });
            }
          }
          pr.pierce--;
          if (pr.pierce <= 0) { this.projs.splice(i, 1); break; }
        }
      }
    }

    // 4B. Update Boss / Enemy Projectiles (Bullet Hell!)
    for (let i = this.enemyProjs.length - 1; i >= 0; i--) {
      const ep = this.enemyProjs[i];
      if (!ep) continue;
      ep.x += ep.vx * dt; ep.y += ep.vy * dt; ep.life -= dt;
      if (ep.life <= 0 || ep.x < -24 || ep.x > this.w + 24 || ep.y < 60 || ep.y > this.h + 24) {
        this.enemyProjs.splice(i, 1); continue;
      }
      if (Math.hypot(ep.x - p.x, ep.y - (p.y - 14)) <= ep.r + 12) {
        this.enemyProjs.splice(i, 1);
        this._damagePlayer(ep.dmg);
        if ((this._resetSeq || 0) !== runSeq || this.paused || !this.active) { this._render(ts); return; }
      }
    }

    // 5. Update Enemies & Multi-Pattern Boss AI (With CC, Shred, Thorns Burn & Scaled Damage!)
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (!e) continue;
      if (e.hp <= 0) { this.enemies.splice(i, 1); continue; }
      e.hpTrail += (e.hp - e.hpTrail) * Math.min(1, dt * 7);
      e.hitFlash = Math.max(0, e.hitFlash - dt * 9);
      e.sx += (1 - e.sx) * Math.min(1, dt * 12);
      e.sy += (1 - e.sy) * Math.min(1, dt * 12);
      e.recoilX *= Math.pow(0.02, dt);
      if ((e.poseT || 0) > 0) {
        e.poseT = Math.max(0, e.poseT - dt);
        if (e.poseT <= 0) e.pose = 'idle';
      }
      e.stunT = Math.max(0, (e.stunT || 0) - dt);
      e.rootT = Math.max(0, (e.rootT || 0) - dt);
      e.slowT = Math.max(0, (e.slowT || 0) - dt);
      e.shredT = Math.max(0, (e.shredT || 0) - dt);
      if ((e.burnT || 0) > 0) {
        e.burnT -= dt; e.burnTick = (e.burnTick || 0) - dt;
        if (e.burnTick <= 0) {
          e.burnTick = 0.65;
          this._hitEnemy(e, Math.max(4, e.burnDmg || 6), false, 'magic', false, true);
          if (e.hp <= 0) { this.enemies.splice(i, 1); continue; }
        }
      }
      if (e.stunT > 0) continue;

      const dx = p.x - e.x, dy = p.y - e.y, d = Math.max(1, Math.hypot(dx, dy));
      const spdM = e.slowT > 0 ? 0.55 : 1.0;
      if (e.boss) {
        if (d > e.r + 48 && e.rootT <= 0) {
          e.x = Math.max(42, Math.min(this.w - 48, e.x + (dx / d) * e.spd * spdM * dt));
          e.y = Math.max(top + 14, Math.min(bot - 12, e.y + (dy / d) * e.spd * spdM * dt));
        }
        e.atkCd -= dt;
        if (e.atkCd <= 0 && !this.telegraph && !this.beamTelegraph) {
          e.atkCd = 1.95;
          const pat = this.bossPatternIdx % 2;
          this.bossPatternIdx++;
          const bDmg = calcHuntEnemyDmg(this.floor, true);
          if (pat === 0) {
            this.telegraph = { x: p.x, y: p.y, r: 62, t: 0, dur: 0.92, dmg: bDmg };
            e.pose = 'windup'; e.poseT = 0.92;
          } else if (e.key === 'boss_dragon') {
            this.beamTelegraph = { y: p.y - 10, h: 42, t: 0, dur: 0.95, dmg: Math.round(bDmg * 1.15) };
            e.pose = 'windup'; e.poseT = 0.95;
          } else {
            e.pose = 'attack'; e.poseT = 0.42;
            const aim = Math.atan2((p.y - 12) - (e.y - 18), p.x - e.x);
            for (let k = -2; k <= 2; k++) {
              const a = aim + k * 0.23;
              this.enemyProjs.push({
                x: e.x, y: e.y - 18, vx: Math.cos(a) * 195, vy: Math.sin(a) * 195,
                r: 8, dmg: Math.round(bDmg * 0.72), life: 2.2,
              });
            }
            this.spawnVfx('flame_pillar', e.x, e.y + 4, { scale: 0.6 });
          }
        }
      } else if (d > e.r + 22 && e.rootT <= 0) {
        const minFrontX = Math.max(36, p.x + e.r + 14);
        e.x = Math.max(minFrontX, Math.min(this.w - 18, e.x + (dx / d) * e.spd * spdM * dt));
        e.y = Math.max(top + 10, Math.min(bot - 6, e.y + (dy / d) * e.spd * spdM * dt));
      } else if (d <= e.r + 28) {
        e.atkCd -= dt;
        if (e.atkCd > 0 && e.atkCd <= 0.28 && e.pose === 'idle') {
          e.pose = 'windup'; e.poseT = 0.28;
        }
        if (e.atkCd <= 0) {
          e.atkCd = 1.15;
          e.pose = 'attack'; e.poseT = 0.28;
          const mDmg = calcHuntEnemyDmg(this.floor, false);
          this._damagePlayer(mDmg, e);
          if ((this._resetSeq || 0) !== runSeq || this.paused || !this.active) { this._render(ts); return; }
        }
      }
    }

    if (this.telegraph) {
      const tg = this.telegraph;
      tg.t += dt;
      if (tg.t >= tg.dur) {
        this.telegraph = null;
        if (this.boss && this.boss.hp > 0) { this.boss.pose = 'attack'; this.boss.poseT = 0.42; }
        this.spawnVfx('small_explosion', tg.x, tg.y - 6, { scale: 1.05 });
        if (Math.hypot(p.x - tg.x, p.y - tg.y) <= tg.r) {
          this._damagePlayer(tg.dmg);
          if ((this._resetSeq || 0) !== runSeq || this.paused || !this.active) { this._render(ts); return; }
        }
      }
    }
    if (this.beamTelegraph) {
      const bt = this.beamTelegraph;
      bt.t += dt;
      if (bt.t >= bt.dur) {
        this.beamTelegraph = null;
        if (this.boss && this.boss.hp > 0) { this.boss.pose = 'attack'; this.boss.poseT = 0.48; }
        this.spawnVfx('flame_pillar', p.x, bt.y + 18, { scale: 1.1 });
        if (Math.abs((p.y - 12) - bt.y) <= bt.h * 0.55) {
          this._damagePlayer(bt.dmg);
          if ((this._resetSeq || 0) !== runSeq || this.paused || !this.active) { this._render(ts); return; }
        }
      }
    }

    // 6. Physical Bouncing Drops + Magnetic Pull
    const magR = this.buffs.hGold > 0 ? 185 : 95;
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const dr = this.drops[i];
      dr.age += dt;
      if (dr.age < 0.28) {
        dr.x += dr.vx * dt;
        dr.y += dr.vy * dt;
        dr.vy += 420 * dt;
        if (dr.y > dr.floorY) { dr.y = dr.floorY; dr.vy *= -0.45; dr.vx *= 0.6; }
      } else {
        const dx = p.x - dr.x, dy = (p.y - 16) - dr.y, d = Math.max(1, Math.hypot(dx, dy));
        if (d < magR || dr.age > 0.72) {
          dr.x += (dx / d) * 720 * dt; dr.y += (dy / d) * 720 * dt;
          if (d < 22) {
            this.drops.splice(i, 1);
            this._playLootChime();
            continue;
          }
        }
      }
    }

    // 7. Update VFX, Bolts, Slashes, Sparks, Floats
    this._updateEffectsOnly(dt);

    // 8. Trigger 0.52s Full-Arena Magnet Sweep Before Floor Clear Modal!
    if (this.waveLeft <= 0 && this.enemies.length === 0 && !this.bossPending) {
      this.enemyProjs = [];
      this.telegraph = null;
      this.beamTelegraph = null;
      if (this.drops.length > 0) {
        this.clearHarvestT = 0.50;
        this._pushFloat({ x: p.x, y: p.y - 96, vy: -22, txt: '🧲 전리품 싹쓸이!!', col: '#fde047', sz: 14, life: 0.65, maxLife: 0.65 });
      } else {
        this._completeFloorClear(S);
      }
    }

    if (!this._hudLastTs || ts - this._hudLastTs >= 70) {
      this._hudLastTs = ts;
      this.cb.onHud(this._hudSnap());
    }
    this._render(ts);
  }

  _playLootChime() {
    // v9.3.6: Soft throttled wooden/pouch pickup (replaces shrill 45ms rising coin "ding-ding-dong"!)
    const rate = 0.86 + (this.lootChimeStep % 3) * 0.05;
    this.lootChimeStep++;
    sfx.play('loot_soft', 0.18, rate, 260);
  }

  _updateEffectsOnly(dt) {
    for (let i = this.vfx.length - 1; i >= 0; i--) {
      this.vfx[i].t += dt;
      if (this.vfx[i].t >= this.vfx[i].dur) this.vfx.splice(i, 1);
    }
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      this.bolts[i].life -= dt;
      if (this.bolts[i].life <= 0) this.bolts.splice(i, 1);
    }
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].life -= dt;
      if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
    }
    for (let i = this.bladeArcs.length - 1; i >= 0; i--) {
      this.bladeArcs[i].life -= dt;
      if (this.bladeArcs[i].life <= 0) this.bladeArcs.splice(i, 1);
    }
    for (let i = this.groundRings.length - 1; i >= 0; i--) {
      const g = this.groundRings[i];
      g.r += (g.maxR - g.r) * Math.min(1, dt * 11);
      g.life -= dt;
      if (g.life <= 0) this.groundRings.splice(i, 1);
    }
    for (let i = this.magicCircles.length - 1; i >= 0; i--) {
      this.magicCircles[i].life -= dt;
      if (this.magicCircles[i].life <= 0) this.magicCircles.splice(i, 1);
    }
    if (this.groundZones) {
      for (let i = this.groundZones.length - 1; i >= 0; i--) {
        this.groundZones[i].life -= dt;
        if (this.groundZones[i].life <= 0) this.groundZones.splice(i, 1);
      }
    }
    if ((this.camZoom || 1.0) > 1.0005) {
      this.camZoom = 1.0 + (this.camZoom - 1.0) * Math.pow(0.002, dt);
    } else {
      this.camZoom = 1.0;
    }
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.life -= dt;
      if (sp.life <= 0) this.sparks.splice(i, 1);
    }
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.y += f.vy * dt; f.life -= dt;
      if (f.life <= 0) this.floats.splice(i, 1);
    }
  }

  _completeFloorClear(S) {
    const auraBon = this.hasSynergy('synMoonAura') ? 1.18 : 1.0;
    const isBoss = (this.floor % 5 === 0);
    const firstClearMult = this.isBreakthrough ? 1.50 : 1.0;
    const catchupMult = getCatchupBonus(S?.bestFloor || 0).goldMult;
    const eqW = getEquippedWeapon(S);
    const bmGoldMult = getBlackMarketPerk(eqW?.bmPerk)?.huntGoldMult || 1.0;
    const clearGold = Math.round(calcFloorClearGold(this.floor, this.streak, this.buffs.hGold) * auraBon * firstClearMult * catchupMult * bmGoldMult);
    const addStones = isBoss ? 3 : 1;
    // v8.1 🧿 호신부 희소화: 오토 사냥 반복 드랍 완전 제거! 최초 10F 입문 돌파 1회만 체험 지급!
    const addElixir = (isBoss && this.floor === 10 && this.isBreakthrough && (S.bestFloor || 0) < 10) ? 1 : 0;
    this.streak += 1;
    if (isBoss) this._addMicroShake(0.45);
    // v9.3.6: Play bell fanfare ONLY on first-time 5F Boss breakthroughs; soft drum pulse on normal floors/farm!
    if (this.isBreakthrough && isBoss) {
      sfx.play('clear', 0.56, 0.96, 400);
    } else {
      sfx.play('floor_step', 0.26, 0.95, 350);
    }

    if (this.isBreakthrough) {
      const prevBest = Number(S.bestFloor || 0);
      if (this.floor > prevBest) {
        S.bestFloor = this.floor;
        S.selectedFloor = this.floor;
        S.huntFloorManual = false;
      }
      const autoClimbOn = (S.cfg?.autoClimb !== false);
      const canGrantBuff = isBoss && countHuntBuffStacks(this.buffs) < MAX_HUNT_BUFF_STACKS;

      if (!autoClimbOn && canGrantBuff && this.floor < MAX_V1_FLOOR) {
        // Manual 5F Boss Buff Selection Mode
        this.paused = true;
        this.vaultGold += clearGold;
        this.vaultStones += addStones;
        this.vaultElixirs += addElixir;
        this.cb.onFloorClear({
          floor: this.floor, clearGold, addStones, addElixir, isBoss, streak: this.streak,
          vaultGold: this.vaultGold, vaultStones: this.vaultStones, vaultElixirs: this.vaultElixirs,
          firstClear: true, autoContinue: false, autoBuff: null,
        });
      } else {
        // 🔁 HANDS-FREE AUTO-CLIMB (or normal non-boss floor): Deposit rewards live & climb smoothly with ZERO modal freeze!
        let autoBuff = null;
        if (canGrantBuff) {
          autoBuff = pickSmartAutoHuntBuff(this.buffs);
          if (autoBuff) this.applyHuntBuff(autoBuff.id);
        }
        this.farmedGold += clearGold;
        this.cb.onFloorClear({
          floor: this.floor, clearGold, addStones, addElixir, isBoss, streak: this.streak,
          vaultGold: this.vaultGold + this.farmedGold, vaultStones: this.vaultStones, vaultElixirs: this.vaultElixirs,
          firstClear: true, autoContinue: true, autoBuff,
        });
        const clearedFl = this.floor;
        this.player.hp = Math.min(this.player.maxHp, Math.round(this.player.hp + this.player.maxHp * 0.30));
        if (clearedFl < MAX_V1_FLOOR && autoClimbOn) {
          this.floor = clearedFl + 1;
          this._setupFloor(this.floor);
          const buffTag = autoBuff ? ` · 자동버프[${autoBuff.icon}${autoBuff.name}]` : '';
          this.bossBanner = {
            txt: `🔥 ${clearedFl}F 돌파! (+${clearGold.toLocaleString()}G${buffTag}) → ${this.floor}F 자동 돌입!`,
            col: isBoss ? '#fde047' : '#5eead4', life: 2.1, maxLife: 2.1,
          };
        } else {
          this._setupFloor(clearedFl);
          this.bossBanner = {
            txt: clearedFl >= MAX_V1_FLOOR
              ? `👑 ${MAX_V1_FLOOR}F 최종 정복 완료! 연속 파밍 전환 (+${clearGold.toLocaleString()}G)`
              : `🔥 ${clearedFl}F 돌파 완료! (+${clearGold.toLocaleString()}G · 수동 대기)`,
            col: '#fde047', life: 2.2, maxLife: 2.2,
          };
        }
      }
    } else {
      // ♻️ CONTINUOUS AUTO-FARM: ZERO modal interruption! Deposit rewards live (zero double-credit!) & spawn next wave!
      this.farmCycles += 1;
      this.farmedGold += clearGold;
      if (this.cb.onFarmWave) {
        this.cb.onFarmWave({
          floor: this.floor, clearGold, addStones, addElixir, isBoss, farmCycles: this.farmCycles,
        });
      }
      this.player.hp = Math.min(this.player.maxHp, Math.round(this.player.hp + this.player.maxHp * 0.35));
      this._setupFloor(this.floor);
      this.bossBanner = {
        txt: `♻️ ${this.floor}F 연속 #${this.farmCycles} 완료! +${clearGold.toLocaleString()}G · 🪨+${addStones}${addElixir ? ' · 🧿호신부+1!' : ''}`,
        col: '#5eead4', life: 1.9, maxLife: 1.9,
      };
    }
  }

  _fireAttack(wCls, arm, oh, lv, target, dmg) {
    const p = this.player;
    const areaM = 1 + this.buffs.hArea * 0.25;
    p.swingCount++;
    const is2nd = (p.swingCount % 2 === 0);
    const is3rd = (p.swingCount % 3 === 0);
    p.ult = Math.min(100, p.ult + Math.round((this.buffs.hUlt > 0 ? 15 : 10) * (arm.ultGainMult || 1)));

    if (wCls === 'sword' || wCls === 'hwando' || wCls === 'dagger') {
      // ⚔️ MELEE (쌍수도 / 환도 / 비수): patch-gg/pixelfx ACT-SYNCED 3-HIT + OFFHAND/ARMOR IDENTITY!
      const step = ((p.swingCount - 1) % 3) + 1;
      const isDagger = wCls === 'dagger';
      const isHwando = wCls === 'hwando';
      const isShieldOh = oh.id === 'shield';
      p.swingAnim = 1.0;
      p.swingDir = step === 2 ? 1 : -1;
      p.swordPose = 'windup';
      p.swordPoseT = step === 3 ? 0.50 : 0.30;
      p.actionPose = 'windup';
      p.actionPoseT = p.swordPoseT;
      p.lungeX = -p.face * (step === 3 ? 8 : 5);

      const bladeCol = isDagger ? '#38bdf8' : (arm.col || '#fde047');
      if (step === 1) {
        if (!isDagger) {
          this.spawnVfx('sword_slash', p.x + p.face * 12, p.y + 4, { flip: p.face < 0, scale: isHwando ? 1.24 : 1.38 });
        } else {
          this.spawnVfx('hit_spark', p.x + p.face * 42, p.y - 24, { flip: p.face < 0, scale: 0.78 });
        }
        sfx.play(isDagger ? 'dagger' : (isHwando ? 'hwando' : 'sword'), 0.62, isDagger ? 1.04 : (isHwando ? 1.02 : 0.92), 70);
        this.pendingHits.push({
          kind: 'sword', delay: isDagger ? 0.042 : (isHwando ? 0.048 : 0.055), pose: 'slash', poseHold: 0.22, lunge: isDagger ? 14 : 10,
          rng: (isDagger ? 116 : 120) * areaM, dmg: dmg * 1.12, forceCrit: false, stop: isDagger ? 0.028 : 0.044,
          kb: isShieldOh ? 24 : 16, shake: 0, bladeCol, lv, areaM, fireWave: lv >= 3, isHeavy: false, is360: false, face: p.face, step: 1, wCls, arm, oh, target,
        });
      } else if (step === 2) {
        if (!isDagger) {
          this.spawnVfx('double_slash', p.x + p.face * 12, p.y + 4, { flip: p.face < 0, scale: isHwando ? 1.25 : 1.36 });
        } else {
          this.spawnVfx('hit_spark', p.x + p.face * 48, p.y - 24, { flip: p.face < 0, scale: 0.88 });
        }
        sfx.play(isDagger ? 'dagger' : (isHwando ? 'hwando' : 'sword'), 0.66, isDagger ? 1.10 : (isHwando ? 1.06 : 0.96), 70);
        this.pendingHits.push({
          kind: 'sword', delay: 0.048, pose: 'slash', poseHold: 0.14, lunge: isDagger ? 12 : 9,
          rng: 118 * areaM, dmg: dmg * 0.72, forceCrit: false, stop: 0.024,
          kb: 10, shake: 0, bladeCol, lv, areaM, fireWave: false, isHeavy: false, is360: false, face: p.face, step: 2, wCls, arm, oh, target,
        });
        this.pendingHits.push({
          kind: 'sword', delay: 0.130, pose: 'slash', poseHold: 0.24, lunge: isDagger ? 16 : 13,
          rng: 124 * areaM, dmg: dmg * 0.88, forceCrit: false, stop: 0.048,
          kb: 18, shake: 0.15, bladeCol, lv, areaM, fireWave: lv >= 3 || wCls === 'sword', isHeavy: false, is360: false, face: p.face, step: 2, wCls, arm, oh, target,
        });
      } else {
        p.atkCd = Math.max(p.atkCd, isDagger ? 0.42 : (isHwando ? 0.48 : 0.54));
        const isSpinFinisher = (oh.id === 'dual' || oh.id === 'solo');
        if (isDagger) {
          this.spawnVfx('spin_slash', p.x + p.face * 14, p.y + 4, { flip: p.face < 0, scale: 1.18 });
        } else if (oh.id === 'dual') {
          this.spawnVfx('spin_slash', p.x + p.face * 10, p.y + 4, { flip: p.face < 0, scale: 1.28 });
        } else if (isShieldOh) {
          this.spawnVfx('heavy_cleave', p.x + p.face * 14, p.y + 4, { flip: p.face < 0, scale: 1.32 });
          this.spawnVfx('parry', p.x + p.face * 22, p.y - 16, { scale: 1.05 });
        } else {
          this.spawnVfx('heavy_cleave', p.x + p.face * 16, p.y + 4, { flip: p.face < 0, scale: 1.54 });
          if (oh.id === 'solo') this.spawnVfx('spin_slash', p.x, p.y + 4, { flip: p.face < 0, scale: 1.26 });
        }
        sfx.play(isDagger ? 'dagger' : (isHwando ? 'hwando' : 'sword'), 0.76, isDagger ? 0.96 : (isHwando ? 0.94 : 0.84), 70);
        this.pendingHits.push({
          kind: 'sword', delay: isDagger ? 0.125 : (isHwando ? 0.155 : 0.195), pose: 'slam', poseHold: 0.34, lunge: 15,
          rng: 144 * areaM, dmg: dmg * 1.72, forceCrit: true, stop: isDagger ? 0.056 : 0.076,
          kb: 32, shake: 0.34, bladeCol, lv, areaM, fireWave: true, isHeavy: true, is360: isSpinFinisher, face: p.face, step: 3, wCls, arm, oh, target,
        });
      }
    } else if (wCls === 'bow') {
      const isRobe = (arm.id === 'robe');
      const drawDelay = is3rd ? (isRobe ? 0.118 : 0.098) : 0.058;
      p.actionPose = 'windup';
      p.actionPoseT = drawDelay + 0.24;
      p.lungeX = -p.face * (is3rd ? 6 : 3);
      if (is3rd) {
        p.atkCd = Math.max(p.atkCd, 0.44);
        this.spawnVfx('hit_spark', p.muzzleX, p.muzzleY, { scale: 0.52 });
      }
      this.pendingHits.push({
        kind: 'bow', delay: drawDelay, is2nd, is3rd, lv, dmg, areaM, arm, target,
      });
    } else {
      const chantDelay = is3rd ? 0.150 : 0.072;
      p.actionPose = 'windup';
      p.actionPoseT = chantDelay + 0.28;
      p.lungeX = -p.face * (is3rd ? 6 : 3);
      if (is3rd) {
        p.atkCd = Math.max(p.atkCd, 0.54);
        this.spawnVfx('magic_circle_cast', p.x, p.y + 4, { scale: 0.84, startFrame: 22 });
      }
      this.pendingHits.push({
        kind: 'staff', delay: chantDelay, is2nd, is3rd, lv, dmg, areaM, arm, target,
      });
    }
  }

  _execSwordContact(ph) {
    const p = this.player;
    p.swordPose = ph.pose;
    p.swordPoseT = ph.poseHold;
    p.actionPose = ph.isHeavy ? 'finish' : 'attack';
    p.actionPoseT = ph.poseHold;
    p.lungeX = p.face * ph.lunge;
    p.lungeY = Math.sin(p.aimAng) * 6;

    let hitCount = 0;
    let mainHit = null;
    const atkFace = ph.face || p.face;
    const maxVert = Math.max(62, ph.rng * 0.65);
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      const dist = Math.hypot(e.x - p.x, e.y - p.y);
      if (dist > ph.rng + e.r) continue;
      // v9.3.8: Forward-only directional hitbox! Rear enemies NEVER get hit by forward slashes (only true 360 spin_slash hits behind)
      if (!ph.is360) {
        const fwd = (e.x - p.x) * atkFace;
        if (fwd < -14 || Math.abs(e.y - p.y) > maxVert + e.r) continue;
      }
      {
        hitCount++;
        if (!mainHit) mainHit = e;
        if (ph.wCls === 'sword' && ph.isHeavy) {
          e.shredT = Math.max(e.shredT || 0, 3.0);
        }
        this._hitEnemy(e, ph.dmg, ph.forceCrit, 'phys', false);
        if (!e.boss) e.x = Math.min(this.w - 48, Math.max(36, e.x + (e.x >= p.x ? ph.kb : -ph.kb)));
        for (let s = 0; s < (ph.isHeavy ? 8 : 4); s++) {
          const sa = p.aimAng + (Math.random() - 0.5) * 0.9;
          const sp = 165 + Math.random() * 215;
          this.sparks.push({ x: e.x, y: e.y - 16, vx: Math.cos(sa) * sp, vy: Math.sin(sa) * sp - 42, col: s % 2 === 0 ? '#ffffff' : ph.bladeCol, life: 0.28 });
        }
      }
    }
    if (ph.wCls === 'sword' && ph.isHeavy && hitCount > 0) {
      this._pushFloat({ x: p.x, y: p.y - 84, vy: -22, txt: '💥 갑옷 파괴!', col: '#fde047', sz: 12.5, life: 0.78, maxLife: 0.78 });
    }
    if (ph.wCls === 'dagger' && (hitCount > 0 || ph.isHeavy)) {
      const spLen = ph.isHeavy ? 132 : 98;
      this.slashes.push({
        x1: p.x + p.face * 16, y1: p.y - 24,
        x2: p.x + p.face * spLen, y2: p.y - 24 + Math.sin(p.aimAng) * 26,
        col: ph.isHeavy ? '#38bdf8' : '#5eead4', pierce: true, life: 0.19, maxLife: 0.19,
      });
    }
    if (hitCount > 0 || ph.isHeavy) {
      this._triggerHitstop(hitCount > 0 ? ph.stop : ph.stop * 0.5);
      sfx.play(ph.isHeavy ? 'crit' : 'hit', ph.isHeavy ? 0.74 : 0.56, ph.isHeavy ? 0.88 : 0.96, 55);
      if (ph.shake > 0) this._addMicroShake(ph.shake);
    }
    const fxTarget = mainHit || (ph.target && ph.target.hp > 0 ? ph.target : null);
    if (ph.isHeavy) {
      if (this.groundRings.length < 10) {
        this.groundRings.push({ x: p.x + p.face * 46, y: p.y - 2, r: 22, maxR: 130 * Math.min(1.3, ph.areaM), col: ph.bladeCol, life: 0.42, maxLife: 0.42 });
      }
      if (ph.wCls === 'dagger') {
        this._spawnGroundZone('dash_rect', { x: p.x, y: p.y + 4, x2: p.x + p.face * 138, y2: p.y + 4 + Math.sin(p.aimAng) * 26, hw: 15, col: '#38bdf8', life: 0.42 });
      } else if (fxTarget) {
        this._spawnGroundZone('circle_zone', { x: fxTarget.x, y: fxTarget.y + 4, r: 64 * Math.min(1.25, ph.areaM), col: ph.bladeCol, life: 0.50 });
        if (ph.wCls === 'sword') this._spawnGroundZone('crack', { x: fxTarget.x, y: fxTarget.y + 4, r: 54, col: ph.bladeCol, life: 1.05 });
      }
      if (fxTarget) {
        this.spawnVfx('small_explosion', fxTarget.x, fxTarget.y - 6, { scale: 0.84 });
        if (ph.wCls === 'dagger') {
          this.spawnVfx('spin_slash', fxTarget.x, fxTarget.y + 4, { scale: 1.15 });
          this.spawnVfx('crit_hit', fxTarget.x, fxTarget.y - 12, { scale: 0.92 });
        } else if (ph.oh?.id === 'shield') this.spawnVfx('smite', fxTarget.x, fxTarget.y + 6, { scale: 0.92, startFrame: 10 });
        else if (ph.oh?.id === 'solo') this.spawnVfx('sunburst', fxTarget.x, fxTarget.y - 8, { scale: 0.95 });
        else this.spawnVfx('flame_pillar', fxTarget.x, fxTarget.y + 8, { scale: 1.02 });
      }
    }
    if (ph.fireWave) {
      const isSpearWave = (ph.wCls === 'dagger');
      const offsets = (ph.lv >= 8 && ph.isHeavy) ? [-0.20, 0, 0.20] : ((ph.lv >= 8 || ph.wCls === 'sword') ? [-0.12, 0.12] : [0]);
      for (const off of offsets) {
        const a = p.aimAng + off;
        this.projs.push({
          kind: isSpearWave ? 'spear_wave' : 'wave',
          x: p.x + Math.cos(a) * (isSpearWave ? 42 : 32), y: p.y - 24 + Math.sin(a) * 14,
          vx: Math.cos(a) * (isSpearWave ? 520 : 440), vy: Math.sin(a) * (isSpearWave ? 520 : 440),
          r: (ph.isHeavy ? 32 : 24) * ph.areaM, dmg: ph.dmg * 0.68,
          pierce: 6, hit: new Set(), dmgType: 'phys', life: 0.60, lv: ph.lv, col: isSpearWave ? '#38bdf8' : ph.bladeCol,
        });
      }
    }
  }

  _execBowRelease(ph) {
    const p = this.player;
    const { is3rd, lv, dmg, areaM, arm } = ph;
    const isRobe = (arm?.id === 'robe');

    p.recoil = 1.0;
    p.actionPose = is3rd ? 'finish' : 'attack';
    p.actionPoseT = is3rd ? 0.28 : 0.18;
    p.lungeX = -p.face * (is3rd ? (isRobe ? 14 : 11) : 6);
    sfx.play('bow', is3rd ? 0.66 : 0.52, is3rd ? 0.86 : 1.06, 90);

    const cnt = (lv >= 8 ? 3 : (lv >= 3 ? 2 : 1)) + (this.buffs.hSpd >= 2 ? 1 : 0);
    for (let k = 0; k < cnt; k++) {
      const a = p.aimAng + (k - (cnt - 1) / 2) * (isRobe ? 0.09 : 0.14);
      const spd = isRobe ? 650 : 540;
      this.projs.push({
        kind: 'arrow', x: p.muzzleX, y: p.muzzleY,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        r: 11 * areaM, dmg: dmg * (cnt > 1 ? 0.72 : 1.0), pierce: (lv >= 6 ? 3 : 2) + (isRobe ? 2 : 0),
        hit: new Set(), dmgType: 'phys', life: 0.72, lv, sniperShot: isRobe,
      });
    }
    if (is3rd) {
      this._spawnGroundZone('dash_rect', {
        x: p.x + Math.cos(p.aimAng) * 14, y: p.y + 4,
        x2: p.x + Math.cos(p.aimAng) * 210, y2: p.y + 4 + Math.sin(p.aimAng) * 90,
        hw: isRobe ? 15 : 12, col: isRobe ? '#e879f9' : '#fbbf24', life: 0.40,
      });
      if (isRobe) {
        // 🏹 Spirit Piercing War-Arrow (Robe 3rd Shot — Blazing Moonlight Great-Arrow, ZERO Laser Beam!)
        this.spawnVfx('feather_burst', p.muzzleX, p.muzzleY, { scale: 0.86 });
        this.spawnVfx('sunburst', p.muzzleX, p.muzzleY, { scale: 0.62 });
        sfx.play('bow', 0.78, 0.78, 70);
        this.projs.push({
          kind: 'mega_arrow', x: p.muzzleX, y: p.muzzleY,
          vx: Math.cos(p.aimAng) * 760, vy: Math.sin(p.aimAng) * 760,
          r: 22 * areaM, dmg: dmg * 1.78, pierce: 14,
          hit: new Set(), dmgType: 'phys', life: 0.75, lv, sniperShot: true, forceCrit: true,
        });
        for (const sgn of [-1, 1]) {
          const a2 = p.aimAng + sgn * 0.11;
          this.projs.push({
            kind: 'arrow', x: p.muzzleX, y: p.muzzleY,
            vx: Math.cos(a2) * 680, vy: Math.sin(a2) * 680,
            r: 12 * areaM, dmg: dmg * 0.65, pierce: 5,
            hit: new Set(), dmgType: 'phys', life: 0.68, lv, sniperShot: true,
          });
        }
        this._triggerHitstop(0.032);
        this._addMicroShake(0.26);
      } else {
        this.spawnVfx('feather_burst', p.muzzleX, p.muzzleY, { scale: 0.72 });
        this.projs.push({
          kind: 'mega_arrow', x: p.muzzleX, y: p.muzzleY,
          vx: Math.cos(p.aimAng) * 640, vy: Math.sin(p.aimAng) * 640,
          r: 20 * areaM, dmg: dmg * 1.54, pierce: 10,
          hit: new Set(), dmgType: 'phys', life: 0.72, lv, sniperShot: false, forceCrit: true,
        });
      }
    }
  }

  _execStaffContact(ph) {
    const p = this.player;
    const { is3rd, lv, dmg, areaM, arm } = ph;
    const isRobe = (arm?.id === 'robe');

    p.recoil = 1.0;
    p.actionPose = is3rd ? 'finish' : 'attack';
    p.actionPoseT = is3rd ? 0.34 : 0.22;
    p.lungeX = p.face * (is3rd ? 14 : 9);
    sfx.play('staff', is3rd ? 0.72 : 0.54, is3rd ? 0.80 : 1.04, 80);

    const chainN = (lv >= 6 ? 4 : (lv >= 3 ? 3 : 2)) + (this.buffs.hArea > 0 ? 1 : 0) + (isRobe ? 1 : 0);
    const sorted = [...this.enemies].filter(e => e.hp > 0).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, chainN);
    let prevX = p.muzzleX, prevY = p.muzzleY;
    for (const e of sorted) {
      this.bolts.push({ x1: prevX, y1: prevY, x2: e.x, y2: e.y - 14, col: isRobe ? '#c084fc' : '#38bdf8', life: 0.20, thick: is3rd });
      if (is3rd) e.stunT = Math.max(e.stunT || 0, e.boss ? 0.45 : 0.80);
      this._hitEnemy(e, dmg * (is3rd ? 1.40 : 0.98), is3rd, 'magic', false);
      prevX = e.x; prevY = e.y - 14;
    }
    if (is3rd && sorted.length > 0) {
      p.ult = Math.min(100, p.ult + 14);
      this._pushFloat({ x: sorted[0].x, y: sorted[0].y - 60, vy: -24, txt: '⚡ 번개 감전 기절!', col: '#38bdf8', sz: 12.5, life: 0.78, maxLife: 0.78 });
    }

    if (sorted.length > 0) {
      const primary = sorted[0];
      if (!is3rd) {
        this.spawnVfx('lightning_strike', primary.x, primary.y + 6, { scale: 0.72, startFrame: 18 });
        this._triggerHitstop(0.022);
      } else {
        this._spawnGroundZone('ward_hex', { x: p.x, y: p.y + 4, r: 52, col: isRobe ? '#c084fc' : '#38bdf8', life: 0.56 });
        this._spawnGroundZone('circle_zone', { x: primary.x, y: primary.y + 4, r: 68, col: isRobe ? '#e879f9' : '#38bdf8', life: 0.56 });
        this._spawnGroundZone('crack', { x: primary.x, y: primary.y + 4, r: 50, col: isRobe ? '#e879f9' : '#38bdf8', life: 0.95 });
        this.groundRings.push({ x: p.x + p.face * 18, y: p.y - 2, r: 18, maxR: 112, col: isRobe ? '#e879f9' : '#38bdf8', life: 0.42, maxLife: 0.42 });
        const skyTargets = isRobe ? sorted.slice(0, 2) : [primary];
        for (const t0 of skyTargets) {
          if (isRobe) {
            this.spawnVfx('star_fall', t0.x, t0.y + 4, { scale: 0.98, startFrame: 8 });
            this.spawnVfx('holy_pillar', t0.x, t0.y + 6, { scale: 0.78, startFrame: 15 });
          } else {
            this.spawnVfx('lightning_strike', t0.x, t0.y + 6, { scale: 1.04, startFrame: 15 });
            this.spawnVfx('thunderclap', t0.x, t0.y + 4, { scale: 0.96, startFrame: 4 });
          }
          this.spawnVfx('small_explosion', t0.x, t0.y - 6, { scale: 0.76 });
          if (this.groundRings.length < 10) {
            this.groundRings.push({ x: t0.x, y: t0.y - 4, r: 12, maxR: 72, col: isRobe ? '#e879f9' : '#38bdf8', life: 0.30, maxLife: 0.30 });
          }
          for (const e of this.enemies) {
            if (e.hp > 0 && e.id !== t0.id && Math.hypot(e.x - t0.x, e.y - t0.y) <= 78 * areaM) {
              this._hitEnemy(e, dmg * 0.70, false, 'magic', false, true);
            }
          }
        }
        sfx.play('crit', 0.72, 0.86, 70);
        this._triggerHitstop(0.042);
        this._addMicroShake(0.30);
      }
    }
  }

  _hitEnemy(e, rawDmg, forceCrit, dmgType, isCounter, noChain = false) {
    const lo = this._loadout();
    const w = lo.mw, cb = lo.combat;
    const p = this.player;
    const bowLongRange = (w?.cls === 'bow' && Math.hypot(e.x - p.x, e.y - p.y) >= 120);
    const critChance = 0.14 + (cb.critAdd || 0) + (this.buffs.hAtk || 0) * 0.08 + (bowLongRange ? 0.22 : 0);
    const isCrit = forceCrit || Math.random() < critChance;
    const critMult = cb.critDmg || 1.85;
    const shredMult = (e.shredT || 0) > 0 ? 1.20 : 1.0;
    const bowMult = bowLongRange ? 1.18 : 1.0;
    const finalDmg = Math.max(1, Math.round(rawDmg * (isCrit ? critMult : 1.0) * shredMult * bowMult));

    e.hp -= finalDmg;
    e.hitFlash = 1.0;
    e.sx = 1.28; e.sy = 0.76;
    e.recoilX = (e.x >= this.player.x ? 1 : -1) * (e.boss ? 5 : 10);
    if (!e.boss) e.x = Math.min(this.w - 48, Math.max(36, e.x + e.recoilX * 0.55));
    // Trigger 4-pose hit-recoil animation (don't interrupt boss attack telegraph roar!)
    if (!e.boss || e.pose !== 'windup') {
      e.pose = 'hurt';
      e.poseT = e.boss ? 0.20 : 0.24;
    }

    // 🔱 SPEAR GIMMICK: 5 Spear-Wind stacks -> Piercing AoE Spear-Wind Burst + 2.5s Haste (+20% SPD)!
    if (!noChain && w?.cls === 'dagger') {
      p.gStack = (p.gStack || 0) + (lo.offhand?.id === 'dual' ? 2 : 1);
      if (p.gStack >= 5) {
        p.gStack = 0;
        p.hasteT = Math.max(p.hasteT || 0, 2.5);
        this.spawnVfx('small_explosion', e.x, e.y - 6, { scale: 0.85 });
        this.spawnVfx('spin_slash', e.x, e.y + 4, { scale: 1.15 });
        if (this.groundRings.length < 10) this.groundRings.push({ x: e.x, y: e.y - 4, r: 12, maxR: 86, col: '#38bdf8', life: 0.32, maxLife: 0.32 });
        this._pushFloat({ x: e.x, y: e.y - 60, vy: -24, txt: '🔱 장창 출혈 폭발!!', col: '#5eead4', sz: 12.5, life: 0.78, maxLife: 0.78 });
        const burst = this._calcAtk() * 1.55;
        for (const o of this.enemies) {
          if (o.hp > 0 && Math.hypot(o.x - e.x, o.y - e.y) <= 88 + o.r) this._hitEnemy(o, burst, true, 'phys', false, true);
        }
      }
    }

    if (isCrit || isCounter) {
      this.spawnVfx('sunburst', e.x, e.y - 12, { scale: e.boss ? 0.78 : 0.52 });
      this.spawnVfx('crit_hit', e.x, e.y - 12, { scale: e.boss ? 1.0 : 0.80 });
      if (e.boss || isCounter) this._triggerHitstop(0.028);
      sfx.play('crit', 0.56, 1.0, 115);

      // Evolution Synergy: Thunder Storm (synStorm) -> Crits strike 3 nearby foes with chain lightning!
      if (!noChain && this.hasSynergy('synStorm')) {
        const others = this.enemies.filter(o => o.hp > 0 && o.id !== e.id).slice(0, 3);
        let px = e.x, py = e.y - 14;
        for (const o of others) {
          this.bolts.push({ x1: px, y1: py, x2: o.x, y2: o.y - 14, col: '#fef08a', life: 0.22 });
          this._hitEnemy(o, rawDmg * 0.52, false, 'magic', false, true);
          px = o.x; py = o.y - 14;
        }
      }
    } else if (dmgType === 'magic') {
      this.spawnVfx('magic_hit', e.x, e.y - 14, { scale: 0.78 });
      sfx.play('hit', 0.34, 0.94, 175);
    } else {
      this.spawnVfx('hit_spark', e.x, e.y - 12, { scale: 0.92 });
      sfx.play('hit', 0.34, 0.92, 175);
    }

    // v9.10.0 Slim & per-enemy merged damage numbers (eliminates giant vertical number walls hiding monsters!)
    const nowFl = performance.now();
    if (e._lastFl && this.floats.includes(e._lastFl) && (nowFl - (e._lastFlAt || 0)) < 160) {
      e._lastFl._acc = (e._lastFl._acc || 0) + finalDmg;
      e._lastFl.txt = (isCrit || e._lastFl._crit) ? `${e._lastFl._acc.toLocaleString()}!` : e._lastFl._acc.toLocaleString();
      e._lastFl._crit = e._lastFl._crit || isCrit;
      if (e._lastFl._crit) { e._lastFl.col = '#fde047'; e._lastFl.sz = 14; }
      e._lastFl.life = 0.56;
      e._lastFlAt = nowFl;
    } else {
      const flObj = {
        x: e.x + (Math.random() - 0.5) * 18, y: e.y - 38, vy: -34,
        txt: isCrit ? `${finalDmg.toLocaleString()}!` : finalDmg.toLocaleString(),
        col: isCrit ? '#fde047' : '#ffffff', sz: isCrit ? 14 : 11.5, life: 0.54, maxLife: 0.54,
        _acc: finalDmg, _crit: isCrit,
      };
      this._pushFloat(flObj);
      e._lastFl = this.floats[this.floats.length - 1];
      e._lastFlAt = nowFl;
    }

    if (e.hp <= 0) {
      this.kills++;
      if (this.buffs.hVamp > 0) this.player.hp = Math.min(this.player.maxHp, this.player.hp + this.buffs.hVamp * 7);
      const loKill = this._loadout();
      if (loKill.combat?.lifestealPct > 0) {
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + Math.max(2, Math.round(this.player.maxHp * loKill.combat.lifestealPct * 0.35)));
      }
      const bmKillHeal = getBlackMarketPerk(loKill?.weapon?.bmPerk)?.huntKillHealPct || 0;
      if (bmKillHeal > 0) {
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + Math.max(2, Math.round(this.player.maxHp * bmKillHeal)));
      }
      const isOverkill = finalDmg >= e.maxHp * 1.15 || e.boss;
      if (isOverkill) {
        this.spawnVfx('small_explosion', e.x, e.y - 6, { scale: e.boss ? 1.15 : 0.86 });
        this._addMicroShake(e.boss ? 0.34 : 0.16);
        if (e.boss) {
          this._spawnGroundZone('circle_zone', { x: e.x, y: e.y + 4, r: 92, col: '#fb923c', life: 0.72 });
          this._spawnGroundZone('crack', { x: e.x, y: e.y + 4, r: 74, col: '#fde047', life: 1.35 });
          this._pulseCamZoom(0.044, e.x);
        }
      }
      if (this.groundRings.length < 10) {
        this.groundRings.push({ x: e.x, y: e.y - 4, r: 8, maxR: e.boss ? 96 : 44, col: isOverkill ? '#fb923c' : '#fde047', life: 0.26, maxLife: 0.26 });
      }
      const dropCnt = e.boss ? 9 : (this.hasSynergy('synMoonAura') ? 3 : 2);
      for (let d = 0; d < dropCnt && this.drops.length < 28; d++) {
        const isStone = e.boss ? (d < 3) : (d === 0 && Math.random() < 0.22);
        this.drops.push({
          kind: isStone ? 'stone' : 'gold',
          x: e.x, y: e.y - 10, floorY: e.y + 4 + Math.random() * 10,
          vx: (Math.random() - 0.5) * 150, vy: -95 - Math.random() * 90, age: 0,
        });
      }
      for (let s = 0; s < 7 && this.sparks.length < 48; s++) {
        const a = Math.random() * Math.PI * 2;
        this.sparks.push({ x: e.x, y: e.y - 10, vx: Math.cos(a) * 165, vy: Math.sin(a) * 165, col: s % 2 === 0 ? '#ffffff' : '#fde047', life: 0.28 });
      }
    }
  }

  _damagePlayer(amt, attacker = null) {
    const p = this.player;
    if (p.invuln > 0) return;
    const lo = this._loadout();
    // ❄️ FROSTVEIL ENCHANT: Block first heavy hit/CC completely per floor!
    if ((p.frostBlockLeft || 0) > 0 && amt >= Math.max(12, p.maxHp * 0.08)) {
      p.frostBlockLeft -= 1;
      p.invuln = 0.65;
      this.groundRings.push({ x: p.x, y: p.y - 4, r: 14, maxR: 72, col: '#38bdf8', life: 0.42, maxLife: 0.42 });
      this._pushFloat({ x: p.x, y: p.y - 84, vy: -24, txt: '❄️ 빙결 완전 방어!', col: '#7dd3fc', sz: 13, life: 0.85, maxLife: 0.85 });
      sfx.play('dodge', 0.65, 1.2, 60);
      return;
    }
    let dmgTaken = Math.max(1, Math.round(amt * (lo.combat?.dmgTakenMult || 1.0)));
    if ((p.shieldHp || 0) > 0) {
      const abs = Math.min(p.shieldHp, dmgTaken);
      p.shieldHp -= abs;
      dmgTaken -= abs;
    }
    p.hp = Math.max(0, p.hp - dmgTaken);
    if (!p.aegisUsed && lo.enchant?.id === 'aegis' && p.hp > 0 && p.hp / p.maxHp <= 0.48) {
      p.aegisUsed = true;
      p.shieldHp = Math.round(p.maxHp * 0.16);
      this.groundRings.push({ x: p.x, y: p.y - 4, r: 14, maxR: 72, col: '#fde047', life: 0.42, maxLife: 0.42 });
      this._pushFloat({ x: p.x, y: p.y - 84, vy: -24, txt: `🛡️ 방패 보호막 +${p.shieldHp}!`, col: '#fde047', sz: 13, life: 0.85, maxLife: 0.85 });
    }
    // 🔥 THORNS / SHIELD REFLECT + BURN DoT!
    if ((lo.combat?.reflectPct || 0) > 0) {
      const refD = Math.max(4, Math.round(this._calcAtk() * lo.combat.reflectPct * 2.4));
      const burnPct = lo.combat?.burnPct || 0;
      for (const e of this.enemies) {
        if (e.hp > 0 && (e === attacker || Math.hypot(e.x - p.x, e.y - p.y) <= 105 + e.r)) {
          this._hitEnemy(e, refD, false, 'phys', false, true);
          if (burnPct > 0) {
            e.burnT = Math.max(e.burnT || 0, 2.2);
            e.burnDmg = Math.max(e.burnDmg || 0, Math.round(this._calcAtk() * burnPct));
          }
        }
      }
    }
    // 🗡️ HWANDO GIMMICK: Taking hits charges 🌙 4 stacks -> Moonlight Draw Cleave + 6% HP Heal!
    if (lo.mw?.cls === 'hwando' && p.hp > 0 && (p.hwandoIcd || 0) <= 0) {
      p.hwandoIcd = 0.65;
      p.gStack = (p.gStack || 0) + 1;
      if (p.gStack >= 4) {
        p.gStack = 0;
        const heal = Math.round(p.maxHp * 0.06);
        p.hp = Math.min(p.maxHp, p.hp + heal);
        this._spawnGroundZone('ward_hex', { x: p.x, y: p.y + 4, r: 60, col: '#fde047', life: 0.58 });
        this.spawnVfx('heavy_cleave', p.x + p.face * 24, p.y + 4, { flip: p.face < 0, scale: 1.38 });
        this._pushFloat({ x: p.x, y: p.y - 84, vy: -24, txt: `🌙 검기 발도!! (+${heal}HP)`, col: '#fde047', sz: 13.5, life: 0.88, maxLife: 0.88 });
        const cleave = this._calcAtk() * 1.45;
        for (const e of this.enemies) {
          if (e.hp > 0 && (e.x - p.x) * p.face >= -14 && Math.abs(e.y - p.y) <= 84 + e.r && Math.hypot(e.x - p.x, e.y - p.y) <= 130 + e.r) {
            this._hitEnemy(e, cleave, true, 'phys', false, true);
          }
        }
      }
    }
    p.invuln = 0.44; p.hurtFlash = 1.0;
    if (p.hp <= 0) {
      this.paused = true;
      const rescuedGold = Math.round(this.vaultGold * 0.5);
      const bossHpPct = (this.boss && this.boss.hp > 0) ? Math.max(1, Math.round((this.boss.hp / this.boss.maxHp) * 100)) : null;
      this.cb.onDefeat({
        floor: this.floor, rescuedGold, vaultStones: this.vaultStones, vaultElixirs: this.vaultElixirs,
        bossHpPct, leftEnemies: this.waveLeft + this.enemies.length,
      });
    }
  }

  _hudSnap() {
    const S = this.getState();
    return {
      floor: this.floor, streak: this.streak, farmCycles: this.farmCycles,
      isBreakthrough: this.isBreakthrough,
      nextBreakFloor: Math.min(MAX_V1_FLOOR, (S.bestFloor || 0) + 1),
      left: this.waveLeft + this.enemies.length + (this.bossPending ? 1 : 0),
      hp: this.player.hp, maxHp: this.player.maxHp, ult: Math.floor(this.player.ult),
      dashReady: this.player.dashCd <= 0, vaultGold: this.vaultGold + this.farmedGold,
      bossHp: this.boss && this.boss.hp > 0 ? this.boss.hp : 0,
      bossMaxHp: this.boss ? this.boss.maxHp : 0,
      synergies: this._synList,
      buffCount: Object.values(this.buffs).reduce((a, b) => a + b, 0),
    };
  }

  _drawGroundZones(ctx, ts) {
    if (!this.groundZones || !this.groundZones.length) return;
    for (const gz of this.groundZones) {
      const u = 1 - Math.max(0, gz.life / gz.maxLife);
      const fade = gz.kind === 'crack'
        ? Math.min(1, (1 - u) * 2.2)
        : Math.min(1, u * 6.5) * Math.min(1, (1 - u) * 2.6);
      if (fade <= 0.01) continue;
      const col = gz.col || '#5eead4';
      ctx.save();
      if (gz.kind === 'dash_rect') {
        const dx = gz.x2 - gz.x;
        const dy = (gz.y2 - gz.y) * 0.45;
        const len = Math.max(36, Math.hypot(dx, dy));
        const ang = Math.atan2(dy, dx);
        const hw = gz.hw || 16;
        ctx.translate(gz.x, gz.y - 2);
        ctx.rotate(ang);
        ctx.globalAlpha = fade * 0.90;
        const laneGrad = ctx.createLinearGradient(0, -hw, 0, hw);
        laneGrad.addColorStop(0, 'rgba(10,8,24,0.10)');
        laneGrad.addColorStop(0.5, 'rgba(12,10,28,0.58)');
        laneGrad.addColorStop(1, 'rgba(10,8,24,0.10)');
        ctx.fillStyle = laneGrad;
        ctx.fillRect(0, -hw, len, hw * 2);
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = col;
        ctx.globalAlpha = fade * 0.20;
        ctx.fillRect(0, -hw, len, hw * 2);
        ctx.globalAlpha = fade * 0.92;
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.4;
        ctx.strokeRect(0, -hw, len, hw * 2);
        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = fade * 0.74;
        ctx.lineWidth = 2.4 * (1 - u * 0.45);
        ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(len - 4, 0); ctx.stroke();
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.8;
        ctx.globalAlpha = fade * 0.82;
        for (let k = 0; k < 3; k++) {
          const cx = ((u * 2.2 + k * 0.33) % 1) * (len - 14) + 7;
          ctx.beginPath();
          ctx.moveTo(cx - 7, -hw * 0.62);
          ctx.lineTo(cx + 3, 0);
          ctx.lineTo(cx - 7, hw * 0.62);
          ctx.stroke();
        }
      } else if (gz.kind === 'circle_zone') {
        const rx = gz.r * (0.76 + Math.min(1, u * 3.2) * 0.24);
        const ry = rx * 0.42;
        ctx.translate(gz.x, gz.y);
        ctx.globalAlpha = fade * 0.42;
        ctx.fillStyle = '#090716';
        ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = fade * 0.30;
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.94, ry * 0.94, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = fade * 0.90;
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.3;
        ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
        const pr = rx * (0.28 + u * 0.72);
        ctx.strokeStyle = '#fffaf0';
        ctx.globalAlpha = fade * (1 - u) * 0.80;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(0, 0, pr, pr * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = col;
        ctx.globalAlpha = fade * 0.75;
        ctx.lineWidth = 1.8;
        for (const [tx, ty] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          ctx.beginPath();
          ctx.moveTo(tx * rx * 0.82, ty * ry * 0.82);
          ctx.lineTo(tx * rx * 1.08, ty * ry * 1.08);
          ctx.stroke();
        }
      } else if (gz.kind === 'ward_hex') {
        const rx = gz.r * (0.82 + Math.min(1, u * 3.5) * 0.18);
        const rot = ts * 0.0018 + gz.seed;
        ctx.translate(gz.x, gz.y);
        ctx.globalCompositeOperation = 'screen';
        for (let k = -1; k <= 1; k++) {
          const bx = k * rx * 0.42;
          const bh = 62 + (1 - Math.abs(k)) * 20;
          const bg = ctx.createLinearGradient(bx, 0, bx, -bh);
          bg.addColorStop(0, col);
          bg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = bg;
          ctx.globalAlpha = fade * 0.22;
          ctx.fillRect(bx - 4, -bh, 8, bh);
        }
        ctx.globalAlpha = fade * 0.88;
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i <= 6; i++) {
          const a = rot + (i * Math.PI) / 3;
          const hx = Math.cos(a) * rx;
          const hy = Math.sin(a) * rx * 0.44;
          if (i === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
        }
        ctx.stroke();
        ctx.strokeStyle = '#fffaf0';
        ctx.globalAlpha = fade * 0.52;
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.68, rx * 0.30, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (gz.kind === 'crack') {
        ctx.translate(gz.x, gz.y + 2);
        const rays = 6;
        ctx.globalAlpha = fade * 0.84;
        ctx.strokeStyle = '#07050f';
        ctx.lineWidth = 3.0;
        ctx.lineCap = 'round';
        for (let i = 0; i < rays; i++) {
          const a = (i / rays) * Math.PI * 2 + (gz.seed % 1.2);
          const r1 = gz.r * (0.42 + ((i * 37) % 10) * 0.025);
          const r2 = gz.r * (0.78 + ((i * 23) % 10) * 0.032);
          const mx = Math.cos(a + 0.14) * r1;
          const my = Math.sin(a + 0.14) * r1 * 0.40;
          const ex = Math.cos(a) * r2;
          const ey = Math.sin(a) * r2 * 0.40;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(mx, my); ctx.lineTo(ex, ey); ctx.stroke();
        }
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = fade * 0.70;
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.4;
        for (let i = 0; i < rays; i++) {
          const a = (i / rays) * Math.PI * 2 + (gz.seed % 1.2);
          const r1 = gz.r * (0.36 + ((i * 37) % 10) * 0.02);
          const mx = Math.cos(a + 0.14) * r1;
          const my = Math.sin(a + 0.14) * r1 * 0.40;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(mx, my); ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  _render(ts) {
    if (this.w < 10 || this.h < 10) this.resize();
    if (this.w < 10 || this.h < 10) return;
    const ctx = this.ctx, S = this.getState(), W = this.w, H = this.h;
    const shakeOn = !(S.cfg && S.cfg.shake === false);
    const tr = shakeOn ? this.trauma : 0;
    const shk = tr * tr;
    const sx = shk > 0.01 ? 2.6 * shk * Math.sin(ts * 0.045) : 0;
    const sy = shk > 0.01 ? 1.8 * shk * Math.cos(ts * 0.055) : 0;
    const zm = shakeOn ? (this.camZoom || 1.0) : 1.0;
    const fx = this.camFocusX || (W * 0.5);
    const fy = H * 0.58;
    ctx.setTransform(
      this.dpr * zm, 0, 0, this.dpr * zm,
      (sx + fx * (1 - zm)) * this.dpr,
      (sy + fy * (1 - zm)) * this.dpr,
    );

    // 1. Dynamic 4-Chapter Joseon Wuxia Arena (1~100F 한옥 / 101~300F 대숲 / 301~600F 도깨비 성 / 601F+ 설산 천궁)
    const bgKey = getChapterBgKey(this.floor || 1, false);
    const bgC = this._ensureBgCache();
    if (bgC) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(bgC, 0, 0, W, H);
    } else if (ART.bgs?.[bgKey] || ART.bg) {
      ctx.imageSmoothingEnabled = true;
      drawCover(ctx, ART.bgs?.[bgKey] || ART.bg, W, H);
    } else {
      ctx.fillStyle = '#181a2c'; ctx.fillRect(0, 0, W, H);
    }

    // 1B. v9.13.0 Chapter-Matched Drifting Ambient Particles (Petals / Bamboo Leaves / Crimson Embers / Snow)
    drawChapterAmbientParticles(ctx, W, H, bgKey, ts, 9);

    // 2. Boss Telegraph Ring & Breath Line (100% Auto-Avatar Callouts — Zero Stale Manual Prompts!)
    if (this.telegraph) {
      const tg = this.telegraph;
      const u = Math.min(1, tg.t / tg.dur);
      const hot = u > 0.48;
      ctx.save();
      ctx.fillStyle = hot ? `rgba(251,146,60,${0.20 + u * 0.16})` : `rgba(239,68,68,${0.15 + u * 0.20})`;
      ctx.strokeStyle = hot ? '#fdba74' : '#fb7185';
      ctx.lineWidth = hot ? 3 : 1.8;
      ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.r * u, 0, Math.PI * 2); ctx.stroke();
      if (hot) {
        ctx.font = '900 12px -apple-system, sans-serif'; ctx.textAlign = 'center';
        ctx.strokeStyle = '#090710'; ctx.lineWidth = 3; ctx.strokeText('⚠️ 보스 강타 예고!', tg.x, tg.y - tg.r - 6);
        ctx.fillStyle = '#fde68a'; ctx.fillText('⚠️ 보스 강타 예고!', tg.x, tg.y - tg.r - 6);
      }
      ctx.restore();
    }
    if (this.beamTelegraph) {
      const bt = this.beamTelegraph;
      const u = Math.min(1, bt.t / bt.dur);
      const hot = u > 0.48;
      ctx.save();
      ctx.fillStyle = hot ? 'rgba(251,146,60,0.24)' : 'rgba(239,68,68,0.20)';
      ctx.fillRect(0, bt.y - bt.h / 2, W, bt.h);
      ctx.strokeStyle = hot ? '#fdba74' : '#fb7185'; ctx.lineWidth = 2.5;
      ctx.strokeRect(0, bt.y - bt.h / 2, W, bt.h);
      ctx.fillStyle = hot ? 'rgba(253,186,116,0.45)' : 'rgba(251,113,133,0.42)';
      ctx.fillRect(0, bt.y - (bt.h * u) / 2, W, bt.h * u);
      ctx.font = '900 12.5px -apple-system, sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = '#090710'; ctx.lineWidth = 3;
      const lbl = hot ? '⚠️ 심연 용왕 브레스 발사 직전!' : '⚠️ 용왕 브레스 충전 중!';
      ctx.strokeText(lbl, W / 2, bt.y - bt.h / 2 - 6);
      ctx.fillStyle = hot ? '#fde68a' : '#fda4af'; ctx.fillText(lbl, W / 2, bt.y - bt.h / 2 - 6);
      ctx.restore();
    }

    // 2B. Floor Ground Telegraphs, Shockwaves & Dosa Magic Circles (PASS 1 — Under Entities!)
    this._drawGroundZones(ctx, ts);
    for (const gr of this.groundRings) {
      const a = Math.max(0, gr.life / gr.maxLife);
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * 0.85;
      ctx.strokeStyle = gr.col; ctx.lineWidth = 2.5 + a * 3.5;
      ctx.beginPath(); ctx.ellipse(gr.x, gr.y, gr.r, gr.r * 0.36, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(gr.x, gr.y, gr.r * 0.82, gr.r * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    for (const mc of this.magicCircles) {
      const a = Math.max(0, mc.life / mc.maxLife);
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * 0.85;
      ctx.strokeStyle = mc.col; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(mc.x, mc.y, mc.r, mc.r * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(mc.x, mc.y, mc.r * 0.62, mc.r * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // 2C. Moonlight Orbit Aura (synMoonAura) — Spinning Golden Crescent Blades (ZERO generic orbs!)
    if (this.hasSynergy('synMoonAura')) {
      const p = this.player;
      const auraR = 72 * (1 + this.buffs.hArea * 0.12);
      ctx.save();
      ctx.strokeStyle = 'rgba(254,240,138,0.32)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(p.x, p.y - 10, auraR, auraR * 0.52, 0, 0, Math.PI * 2); ctx.stroke();
      for (let k = 0; k < 3; k++) {
        const a = ts * 0.0065 + (k * Math.PI * 2) / 3;
        const bx = p.x + Math.cos(a) * auraR, by = p.y - 10 + Math.sin(a) * auraR * 0.52;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(a + Math.PI * 0.5);
        drawKDotCrescentBlade(ctx, { r: 8.5, col: '#fde047' });
        ctx.restore();
      }
      ctx.restore();
    }

    // 3. Physical Gold Coins & Purple Stone Crystals
    for (const dr of this.drops) {
      if (dr.kind === 'stone') {
        ctx.fillStyle = '#c084fc'; ctx.strokeStyle = '#3b0764'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(dr.x, dr.y - 6); ctx.lineTo(dr.x + 5, dr.y); ctx.lineTo(dr.x, dr.y + 6); ctx.lineTo(dr.x - 5, dr.y);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(dr.x, dr.y, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef9c3'; ctx.fillRect(dr.x - 1.5, dr.y - 2, 2, 2);
      }
    }

    // 3B. PASS 1 Ground/Cast VFX (Behind Entities — top-edge feathered so sky pillars NEVER show a flat box cutoff!)
    for (const v of this.vfx) {
      if (!v.behind) continue;
      const img = getVfxSheet(v.key), m = VFX_META[v.key];
      if (!img || !m) continue;
      const sf = v.startFrame || 0, ef = v.endFrame || m.count;
      const idx = Math.min(ef - 1, sf + Math.floor((v.t / v.dur) * (ef - sf)));
      const col = idx % m.cols, row = Math.floor(idx / m.cols);
      ctx.save(); ctx.imageSmoothingEnabled = false;
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = v.alpha;
      ctx.translate(Math.round(v.x), Math.round(v.y));
      if (v.rot) ctx.rotate(v.rot);
      if (v.flip) ctx.scale(-1, 1);
      const dw = Math.round(m.w * v.scale), dh = Math.round(m.h * v.scale);
      ctx.drawImage(img, col * m.w, row * m.h, m.w, m.h, -Math.round(m.px * v.scale), -Math.round(m.py * v.scale), dw, dh);
      ctx.restore();
    }

    // 4. Y-Sorted Enemies & Player (Reusable Buffer — ZERO Per-Frame Array/Object Churn!)
    const drawables = this._drawList;
    drawables.length = 0;
    for (let i = 0; i < this.enemies.length; i++) drawables.push(this.enemies[i]);
    drawables.push(this.player);
    drawables.sort((a, b) => a.y - b.y);

    const fr = Math.floor(ts / 260) % 2;
    for (let i = 0; i < drawables.length; i++) {
      const obj = drawables[i];
      if (obj === this.player) this._drawPlayer(ctx, obj, fr, ts);
      else this._drawEnemy(ctx, obj, fr);
    }

    // 5. Player Projectiles (with v9.13.0 High-Enhance Wuxia Ink & Color Evolution!)
    const wuxiaSt = getEnhanceWuxiaStyle(this._loadout().mw?.lv || 0);
    for (const pr of this.projs) {
      const ang = Math.atan2(pr.vy, pr.vx);
      const pWux = (pr.lv != null) ? getEnhanceWuxiaStyle(pr.lv) : wuxiaSt;
      const inkOutline = pWux.tier >= 2 ? pWux.ink : null;
      ctx.save(); ctx.translate(pr.x, pr.y); ctx.rotate(ang);
      if (pr.kind === 'mega_arrow') {
        drawKDotArrow(ctx, {
          mega: true, scale: 1.06,
          shaftCol: pr.sniperShot ? '#f5d0fe' : (pWux.tier >= 1 ? pWux.edge : '#fde68a'),
          rimCol: pr.sniperShot ? '#e879f9' : (pWux.col || '#fb923c'),
          featherCol: pr.sniperShot ? '#d8b4fe' : (pWux.tier >= 2 ? pWux.col : '#fb7185'),
          windCol: pr.sniperShot ? 'rgba(216,180,254,0.55)' : (pWux.col ? `${pWux.col}88` : 'rgba(251,146,60,0.52)'),
        });
      } else if (pr.kind === 'arrow') {
        const hiLv = (pr.lv || 0) >= 10;
        drawKDotArrow(ctx, {
          mega: false, scale: 0.96,
          shaftCol: pr.sniperShot ? '#e9d5ff' : '#e6c387',
          rimCol: pr.sniperShot ? '#e879f9' : (pWux.col || (hiLv ? '#fb923c' : '#fde047')),
          featherCol: pr.sniperShot ? '#f5d0fe' : (pWux.tier >= 1 ? pWux.ember : '#fef3c7'),
          windCol: pr.sniperShot ? 'rgba(232,121,249,0.46)' : (pWux.col ? `${pWux.col}77` : 'rgba(254,249,195,0.44)'),
        });
      } else if (pr.kind === 'split') {
        drawKDotArrow(ctx, {
          mega: false, scale: 0.72,
          shaftCol: '#fed7aa', rimCol: pWux.col || '#fb923c', featherCol: '#fef08a',
          windCol: 'rgba(251,146,60,0.42)',
        });
      } else if (pr.kind === 'spirit') {
        drawKDotTalismanDart(ctx, { bodyCol: '#fef08a', rimCol: pWux.col || '#c084fc', glyphCol: '#dc2626' });
      } else if (pr.kind === 'spear_wave') {
        // v9.13.0 Joseon Piercing Spear Wind-Lance w/ High-Enhance Color & Sumi-e Ink Evolution!
        drawKDotSpearWave(ctx, {
          r: Math.max(22, Math.min(38, pr.r || 26)),
          col: pWux.col || pr.col || '#38bdf8',
          coreCol: pWux.edge || '#f0f9ff',
          alpha: Math.min(1, (pr.life || 1) * 4.2),
          inkCol: inkOutline,
        });
      } else {
        // v9.13.0 Razor-Thin Moonlight Crescent Sword Wave w/ High-Enhance Sumi-e Ink Evolution!
        drawKDotSwordWave(ctx, {
          r: Math.max(22, Math.min(36, pr.r || 26)),
          col: pWux.col || pr.col || '#fde047',
          coreCol: pWux.edge || '#fffbeb',
          alpha: Math.min(1, (pr.life || 1) * 4.2),
          inkCol: inkOutline,
        });
      }
      ctx.restore();
    }

    // 5A. v9.9.1 Razor-Thin Luminous Crescent Slash Arcs (ZERO pie-slice wedge, ZERO thick cartoon ribbon!)
    for (const ba of this.bladeArcs) {
      const u = Math.max(0, ba.life / ba.maxLife);
      const span = ba.heavy ? 2.15 : 1.78;
      const a0 = ba.ang - span * 0.52 * ba.dir;
      const a1 = ba.ang + span * 0.52 * ba.dir;
      const steps = 18;
      const maxThick = (ba.heavy ? 14 : 9.5) * (0.44 + 0.56 * u);
      const outerPts = [];
      const innerPts = [];
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const a = a0 + (a1 - a0) * f;
        const taper = Math.pow(Math.sin(f * Math.PI), 1.18) * (0.55 + 0.55 * f);
        const rOut = ba.r + (ba.heavy ? 3 : 0);
        const rIn = Math.max(12, rOut - maxThick * taper);
        outerPts.push({ x: Math.cos(a) * rOut, y: Math.sin(a) * rOut });
        innerPts.push({ x: Math.cos(a) * rIn, y: Math.sin(a) * rIn });
      }
      ctx.save();
      ctx.translate(ba.x, ba.y);
      ctx.globalCompositeOperation = 'screen';

      // Sleek razor-thin crescent ribbon (ZERO pie-wedge fill to center!) + v9.13.0 high-enhance color evolution
      const baCol = wuxiaSt.col || ba.col;
      ctx.globalAlpha = Math.min(0.92, u * 1.45);
      const midPt = outerPts[Math.floor(steps * 0.55)];
      const arcGrad = ctx.createLinearGradient(midPt.x * 0.55, midPt.y * 0.55, midPt.x, midPt.y);
      arcGrad.addColorStop(0, `${baCol}00`);
      arcGrad.addColorStop(0.45, `${baCol}cc`);
      arcGrad.addColorStop(0.88, baCol);
      arcGrad.addColorStop(1, '#ffffff');
      ctx.beginPath();
      outerPts.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
      for (let i = innerPts.length - 1; i >= 0; i--) ctx.lineTo(innerPts[i].x, innerPts[i].y);
      ctx.closePath();
      ctx.fillStyle = arcGrad;
      ctx.fill();

      // Blazing white-hot razor cutting rim
      ctx.globalAlpha = Math.min(1, u * 1.65);
      ctx.beginPath();
      for (let i = 2; i < outerPts.length - 1; i++) {
        const pt = outerPts[i];
        if (i === 2) ctx.moveTo(pt.x * 0.99, pt.y * 0.99);
        else ctx.lineTo(pt.x * 0.99, pt.y * 0.99);
      }
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = (ba.heavy ? 2.6 : 1.8) * u;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }

    // 5B. High-Contrast Boss/Yokai Flame Darts (Sharp Dokkaebi Flame Shards — ZERO plain marbles!)
    for (const ep of this.enemyProjs) {
      const eAng = Math.atan2(ep.vy || 0, ep.vx || 1);
      ctx.save();
      ctx.translate(ep.x, ep.y);
      ctx.rotate(eAng);
      drawKDotFlameDart(ctx, { r: ep.r || 6 });
      ctx.restore();
    }

    // 6. v9.9.0 Multi-Segment Branched Lightning & Tapered Slash Trails
    for (let bi = 0; bi < this.bolts.length; bi++) {
      const b = this.bolts[bi];
      drawKDotLightning(ctx, b.x1, b.y1, b.x2, b.y2, {
        col: wuxiaSt.col || b.col || '#38bdf8',
        a: Math.min(1, b.life * 5.2),
        thick: !!b.thick,
        seed: bi + Math.floor(ts / 45),
      });
    }
    for (const sl of this.slashes) {
      const a = Math.max(0, sl.life / sl.maxLife);
      drawKDotSlashTrail(ctx, sl.x1, sl.y1, sl.x2, sl.y2, {
        col: sl.col || '#fde047',
        a,
        pierce: !!sl.pierce,
        width: sl.pierce ? 6.5 : 8.5,
      });
    }

    // 7. PASS 2 Foreground `pixelfx` VFX Sheets (top-edge feathered pillars + screen blend on thunderclap/star_fall/sunburst!)
    for (const v of this.vfx) {
      if (v.behind) continue;
      const img = getVfxSheet(v.key), m = VFX_META[v.key];
      if (!img || !m) continue;
      const sf = v.startFrame || 0, ef = v.endFrame || m.count;
      const idx = Math.min(ef - 1, sf + Math.floor((v.t / v.dur) * (ef - sf)));
      const col = idx % m.cols, row = Math.floor(idx / m.cols);
      ctx.save(); ctx.imageSmoothingEnabled = false;
      if (v.key === 'thunderclap' || v.key === 'star_fall' || v.key === 'sunburst' || v.key === 'lightning_strike') {
        ctx.globalCompositeOperation = 'screen';
      }
      ctx.globalAlpha = v.key === 'thunderclap' ? v.alpha * 0.78 : v.alpha;
      ctx.translate(Math.round(v.x), Math.round(v.y));
      if (v.rot) ctx.rotate(v.rot);
      if (v.flip) ctx.scale(-1, 1);
      const dw = Math.round(m.w * v.scale), dh = Math.round(m.h * v.scale);
      ctx.drawImage(img, col * m.w, row * m.h, m.w, m.h, -Math.round(m.px * v.scale), -Math.round(m.py * v.scale), dw, dh);
      ctx.restore();
    }

    // 8. v9.16.1 High-Contrast Directional Impact Spark Needles & Elastic Damage Floats
    ctx.save();
    ctx.lineCap = 'round';
    for (const sp of this.sparks) {
      const spd = Math.max(1, Math.hypot(sp.vx || 0, sp.vy || 0));
      const nx = (sp.vx || 0) / spd, ny = (sp.vy || 0) / spd;
      const slen = 7.5 * Math.min(1.2, (sp.life / 0.28) + 0.35);
      const x1 = sp.x, y1 = sp.y;
      const x2 = sp.x - nx * slen, y2 = sp.y - ny * slen;
      ctx.strokeStyle = sp.col;
      ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = '#fffaf0';
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - nx * slen * 0.62, y1 - ny * slen * 0.62); ctx.stroke();
    }
    ctx.restore();
    ctx.textAlign = 'center';
    for (const f of this.floats) {
      const u = Math.max(0, f.life / f.maxLife);
      const pop = u > 0.78 ? (1.35 - ((1 - u) / 0.22) * 0.35) : 1.0;
      ctx.save(); ctx.translate(Math.round(f.x), Math.round(f.y)); ctx.scale(pop, pop);
      ctx.globalAlpha = Math.min(1, u * 2.2);
      ctx.font = `900 ${f.sz}px -apple-system, sans-serif`;
      ctx.strokeStyle = '#090710'; ctx.lineWidth = 3.5; ctx.lineJoin = 'round'; ctx.strokeText(f.txt, 0, 0);
      ctx.fillStyle = f.col; ctx.fillText(f.txt, 0, 0);
      ctx.restore();
    }

    // 8B. v9.13.0 Sumi-e Brushstroke Calligraphy Ribbon + Vermilion Seal Stamp (낙관) — reset zoom for crisp HUD!
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (this.bossBanner) {
      drawWuxiaUltCalligraphy(ctx, W, this.bossBanner);
    }
  }

  _drawEnemy(ctx, e, fr) {
    const poseMap = ART.mobPoses?.[e.key];
    const has4Pose = !!(poseMap && poseMap.idle);
    const pKey = e.pose || 'idle';
    const spr = has4Pose ? (poseMap[pKey] || poseMap.idle) : getEntityFrame(e.key, fr);
    if (!spr) return;
    const isBoss = !!e.boss;
    const drawSz = has4Pose
      ? (e.key === 'boss_dragon' ? 152 : (e.key === 'boss_warden' ? 148 : (e.key === 'mob_golem' ? 98 : (e.key === 'mob_archer' ? 102 : 94))))
      : (isBoss ? 114 : (e.key === 'mob_golem' ? 78 : 68));
    const cxFrac = e.key === 'boss_warden' ? 0.58 : (e.key === 'boss_dragon' || e.key === 'mob_slime' ? 0.56 : (e.key === 'mob_archer' || e.key === 'mob_golem' ? 0.54 : 0.50));
    const shR = isBoss ? 44 : (e.key === 'mob_golem' ? 28 : 24);
    ctx.fillStyle = 'rgba(0,0,0,0.44)';
    ctx.beginPath(); ctx.ellipse(e.x, e.y + 2, shR, Math.round(shR * 0.28), 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.imageSmoothingEnabled = false;
    const idleBob = (has4Pose && pKey === 'idle') ? Math.sin((performance.now() * 0.007) + (e.y * 0.1)) * 2.2 : 0;
    ctx.translate(Math.round(e.x + e.recoilX), Math.round(e.y + idleBob));
    ctx.scale((e.x > this.player.x ? 1 : -1) * (has4Pose ? (0.5 + 0.5 * e.sx) : e.sx), has4Pose ? (0.5 + 0.5 * e.sy) : e.sy);
    if (has4Pose) {
      const offX = Math.round(drawSz * cxFrac);
      const offY = Math.round(drawSz * 0.96);
      ctx.drawImage(spr, -offX, -offY, drawSz, drawSz);
      if (e.hitFlash > 0.15) {
        const wf = getWhiteFlash(spr);
        if (wf) { ctx.globalAlpha = Math.min(0.88, e.hitFlash); ctx.drawImage(wf, -offX, -offY, drawSz, drawSz); }
      }
    } else {
      ctx.drawImage(spr, -Math.round(drawSz / 2), -Math.round(drawSz * 0.85), drawSz, drawSz);
      if (e.hitFlash > 0.15) {
        const wf = getWhiteFlash(spr);
        if (wf) { ctx.globalAlpha = Math.min(0.92, e.hitFlash); ctx.drawImage(wf, -Math.round(drawSz / 2), -Math.round(drawSz * 0.85), drawSz, drawSz); }
      }
    }
    ctx.restore();

    if (!e.boss && e.hp < e.maxHp) {
      const bw = 38, bx = Math.round(e.x - bw / 2), by = Math.round(e.y - (has4Pose ? 76 : drawSz * 0.90));
      ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(bx - 1, by - 1, bw + 2, 6);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(bx, by, Math.round(bw * Math.max(0, e.hpTrail / e.maxHp)), 4);
      ctx.fillStyle = '#ef4444'; ctx.fillRect(bx, by, Math.round(bw * Math.max(0, e.hp / e.maxHp)), 4);
    }
  }

  _drawPlayer(ctx, p, fr, ts) {
    const S = this.getState();
    const lo = this._loadout();
    const w = lo.mw, arm = lo.armor, oh = lo.offhand;
    const wCls = w?.cls || 'hwando';
    const tv = getWeaponTierVisual(w?.lv || 0);
    const tIdx = tv.idx;
    const auraCol = tIdx >= 3 ? tv.col : (getAvatarThemeColor(S) || arm.col || '#fde047');
    const isHigh = (w?.lv || 0) >= 10;

    const heroKey = getActiveHeroKey(S);
    const isGatArcher4Pose = (wCls === 'bow' && !!ART.rangerPoses?.atk0);
    const isSword4Pose = (wCls === 'sword' && !!ART.swordPoses?.idle);
    const isHwando4Pose = (wCls === 'hwando' && !!ART.hwandoPoses?.idle);
    const isSpear4Pose = (wCls === 'dagger' && !!ART.spearPoses?.idle);
    const isStaff4Pose = (wCls === 'staff' && !!ART.staffPoses?.idle);
    const isNewSq4Pose = isHwando4Pose || isSpear4Pose || isStaff4Pose;
    const isAny4Pose = isSword4Pose || isGatArcher4Pose || isNewSq4Pose;

    // v9.10.0 Refined Soft Grounded Floor Aura (matches 1:1 Duel — ZERO harsh neon oval ring under boots!)
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const disc = getGlowDisc(auraCol);
    const rx = isHigh ? 42 : 34, ry = isHigh ? 14 : 11;
    ctx.globalAlpha = isHigh ? 0.42 : 0.32;
    ctx.drawImage(disc, Math.round(p.x - rx), Math.round(p.y - 2 - ry), rx * 2, ry * 2);
    if (arm.id === 'heavy') {
      ctx.strokeStyle = '#fbbf24'; ctx.globalAlpha = 0.34; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, 26, 7.5, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (arm.id === 'light' && p.dashT > 0) {
      ctx.strokeStyle = '#2dd4bf';
      for (let k = 0; k < 2; k++) {
        const ly = p.y - 18 - k * 14;
        ctx.globalAlpha = 0.42 - k * 0.12; ctx.lineWidth = 1.8 - k * 0.4;
        ctx.beginPath(); ctx.moveTo(p.x - p.face * 14, ly); ctx.lineTo(p.x - p.face * (32 + k * 5), ly); ctx.stroke();
      }
    } else if (arm.id === 'robe') {
      // ✨ Joseon Floating Moonlight Talismans (조선 부적 2장 — replaces pink floating orbs!)
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      for (let k = 0; k < 2; k++) {
        const ang = ts * 0.0042 + k * Math.PI;
        const ox = p.x + Math.cos(ang) * 34, oy = p.y - 36 + Math.sin(ang) * 10 + Math.sin(ts * 0.009 + k) * 2.5;
        ctx.save();
        ctx.translate(Math.round(ox), Math.round(oy));
        ctx.rotate(Math.sin(ts * 0.007 + k * 2) * 0.16);
        drawKDotTalisman(ctx, { scale: 0.92, paperCol: '#fef08a', borderCol: '#c084fc', glyphCol: '#dc2626' });
        ctx.restore();
      }
    }
    ctx.restore();

    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 2, 26, 7, 0, 0, Math.PI * 2); ctx.fill();

    // v9.13.0 Korean Sumi-e (수묵화) High-Enhance Rotating Ink Aura & Rising Qi Embers (+10/+20/+35/+50!)
    if ((w?.lv || 0) >= 10) {
      drawWuxiaInkAura(ctx, p.x, p.y, w.lv, ts);
    }

    // 🛡️ v9.9.0 Refined Joseon Ward Shield / ❄️ Frostveil Charge Halo in Auto-Hunt!
    if ((p.shieldHp || 0) > 0) {
      drawKDotWardShield(ctx, p.x, p.y - 34, 38, ts, { col: '#fde047', fillRgba: 'rgba(253,224,71,0.10)' });
    } else if ((p.frostBlockLeft || 0) > 0) {
      drawKDotWardShield(ctx, p.x, p.y - 34, 36, ts, { col: '#38bdf8', fillRgba: 'rgba(56,189,248,0.08)' });
    }

    let spr;
    const ap = p.actionPose || 'idle';
    if (isSword4Pose) {
      spr = ART.swordPoses[p.swordPose || 'idle'] || ART.swordPoses.idle;
    } else if (isHwando4Pose) {
      spr = ART.hwandoPoses[p.swordPose || 'idle'] || ART.hwandoPoses.idle;
    } else if (isSpear4Pose) {
      spr = ART.spearPoses[p.swordPose || 'idle'] || ART.spearPoses.idle;
    } else if (isStaff4Pose) {
      const stKey = ap === 'windup' ? 'windup' : (ap === 'finish' ? 'slam' : (ap === 'attack' ? 'slash' : 'idle'));
      spr = ART.staffPoses[stKey] || ART.staffPoses.idle;
    } else if (isGatArcher4Pose) {
      const pose = ap === 'windup' ? 'atk0'
        : ((ap === 'attack' || ap === 'finish' || p.recoil > 0.25) ? 'atk1'
          : (p.moving ? (fr === 0 ? 'run0' : 'run1') : 'atk0'));
      spr = ART.rangerPoses[pose] || getEntityFrame('hero_ranger', fr);
    } else {
      spr = getEntityFrame(heroKey, fr);
    }
    if (!spr) return;

    const sz = isGatArcher4Pose ? 102 : 96;
    const drawX = Math.round(p.x + (p.lungeX || 0));
    const staffLift = (wCls === 'staff' && !isStaff4Pose && ap === 'windup') ? -7 : ((wCls === 'staff' && !isStaff4Pose && ap === 'finish') ? 3 : 0);
    const drawY = Math.round(p.y + (p.lungeY || 0) + staffLift);
    const bodyLean = (isSword4Pose || isNewSq4Pose) ? 0
      : (ap === 'windup' ? -0.13 : (ap === 'attack' ? 0.14 : (ap === 'finish' ? 0.18 : 0)));
    const squashX = (ap === 'finish' && !isSword4Pose && !isNewSq4Pose) ? 1.08 : (ap === 'windup' && wCls === 'staff' && !isStaff4Pose ? 0.94 : 1.0);
    const squashY = (ap === 'finish' && !isSword4Pose && !isNewSq4Pose) ? 0.92 : (ap === 'windup' && wCls === 'staff' && !isStaff4Pose ? 1.07 : 1.0);

    // v9.0 Spear (장창) is now a full-length Joseon polearm — no floating twin-dagger behind shoulder!

    // v9.4.4: Clean sprite silhouette (removed screen-blend ghost halo that blurred frontal combat)
    if (isHigh) {
      const gDisc = getGlowDisc(auraCol);
      const gr = 32;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.16;
      ctx.drawImage(gDisc, Math.round(drawX - gr), Math.round(drawY - 38 - gr), gr * 2, gr * 2);
      ctx.restore();
    }

    ctx.save(); ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = p.hurtFlash > 0.1 ? 0.65 : 1;
    ctx.translate(drawX, drawY);
    ctx.scale(p.face * squashX, squashY);
    if (bodyLean !== 0) ctx.rotate(bodyLean);
    if (isSword4Pose) {
      // v9.14.0 Unified 256x256 Nano Banana 3 Edit-in-Place Greatsword (matches all 5 heroes' exact 93px height!)
      const drawSz = 140;
      const footOffX = Math.round(drawSz * 0.40);
      const bob = (p.swordPose === 'idle' && p.moving) ? Math.abs(Math.sin(ts * 0.014)) * -3.5 : 0;
      ctx.drawImage(spr, -footOffX, -Math.round(drawSz * 0.97 + bob), drawSz, drawSz);
    } else if (isGatArcher4Pose) {
      // v9.14.0 Unified 256x256 Nano Banana 3 Edit-in-Place Horn-Bow Archer (exact 95px height!)
      const drawSz = 108;
      const footOffX = Math.round(drawSz * 0.44);
      ctx.drawImage(spr, -footOffX, -Math.round(drawSz * 0.97), drawSz, drawSz);
    } else if (isNewSq4Pose) {
      // v9.14.0 SpriteGen v2.1 uniform-scale centroid-locked 4-pose heroes (matches exact 93-96px height!)
      const drawSz = isStaff4Pose ? 134 : 136;
      const cxFrac = isSpear4Pose ? 0.38 : (isStaff4Pose ? 0.42 : 0.40);
      const footOffX = Math.round(drawSz * cxFrac);
      const isIdlePose = isStaff4Pose ? (ap === 'idle') : ((p.swordPose || 'idle') === 'idle');
      const bob = (isIdlePose && p.moving) ? Math.abs(Math.sin(ts * 0.014)) * -3.5 : 0;
      ctx.drawImage(spr, -footOffX, -Math.round(drawSz * 0.97 + bob), drawSz, drawSz);
    } else {
      ctx.drawImage(spr, -Math.round(sz / 2), -Math.round(sz * 0.84), sz, sz);
    }
    ctx.restore();

    if (isAny4Pose) {
      if (isStaff4Pose) {
        p.muzzleX = drawX + p.face * (ap === 'windup' ? 32 : (ap === 'finish' ? 56 : 64));
        p.muzzleY = drawY - (ap === 'windup' ? 92 : (ap === 'finish' ? 24 : 50));
      } else if (isSpear4Pose) {
        p.muzzleX = drawX + p.face * 54;
        p.muzzleY = drawY - 28;
      } else if (isHwando4Pose) {
        p.muzzleX = drawX + p.face * 44;
        p.muzzleY = drawY - 30;
      } else {
        p.muzzleX = drawX + p.face * (isSword4Pose ? 48 : 34);
        p.muzzleY = drawY - 30;
      }
      // v9.10.0 Delicate orbiting tier sparkles for +4↑ 4-pose heroes (zero duplicate floating weapon!)
      if (tIdx >= 1) {
        drawKDotTierSparkles(ctx, drawX, drawY - 40, 32, 16, ts, tv.col, tIdx >= 3 ? 3 : 2);
      }
      if ((isGatArcher4Pose && ap === 'windup') || (isStaff4Pose && (ap === 'windup' || ap === 'attack' || ap === 'finish'))) {
        // Crisp 4-point star glint on drawn arrowhead / jade staff orb (ZERO opaque ball!)
        const r = (isStaff4Pose ? (ap === 'windup' ? 8.5 : 6.5) : 7) + Math.sin(ts * 0.04) * 1.8;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.translate(p.muzzleX, p.muzzleY);
        ctx.strokeStyle = isStaff4Pose ? '#38bdf8' : auraCol; ctx.lineWidth = 1.9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(-r * 0.55, 0); ctx.lineTo(r * 0.55, 0); ctx.moveTo(0, -r * 0.55); ctx.lineTo(0, r * 0.55); ctx.stroke();
        ctx.restore();
      }
      // Physical Joseon Shield on Off-Hand for 환도 + 방패!
      if (oh.id === 'shield') {
        const shSpr = ART.weapons.shield?.[tIdx];
        if (shSpr) {
          ctx.save(); ctx.imageSmoothingEnabled = false;
          ctx.drawImage(shSpr, Math.round(drawX + p.face * 10 - 20), Math.round(drawY - 26 - 20), 40, 40);
          ctx.restore();
        }
      }
      return;
    }

    const wSpr = ART.weapons[wCls]?.[tIdx];
    if (!wSpr) return;
    ctx.save(); ctx.imageSmoothingEnabled = false;
    if (wCls === 'hwando' || wCls === 'dagger') {
      const isSpear = wCls === 'dagger';
      const wsz = isSpear ? 82 : 76;
      // v9.10.0 Smooth eased weapon swing/thrust interpolation (eliminates rigid 2-angle snapping!)
      const sw = Math.max(0, Math.min(1, p.swingAnim || 0));
      const easeSw = 1 - Math.pow(1 - sw, 3);
      const thrustSlide = isSpear
        ? (ap === 'windup' ? -6 : (ap === 'attack' || ap === 'finish' ? 14 + easeSw * 14 : 0))
        : (ap === 'attack' || ap === 'finish' ? 10 : 0);
      const wx = drawX + p.face * (22 + thrustSlide);
      const wy = drawY - (ap === 'windup' ? 38 : (isSpear ? 28 : 26));
      const idleTilt = isSpear ? 0.34 : 0.22;
      const tilt = p.face * (isSpear
        ? (ap === 'windup' ? -0.22 : (ap === 'attack' || ap === 'finish' ? (1.42 + (1 - easeSw) * 0.10) : idleTilt))
        : (ap === 'windup' ? -0.68 : (ap === 'attack' || ap === 'finish' ? (1.18 - easeSw * 0.28) : idleTilt)));
      p.muzzleX = wx + p.face * (isSpear ? 30 : 22); p.muzzleY = wy;
      ctx.translate(Math.round(wx), Math.round(wy)); ctx.rotate(tilt);
      ctx.drawImage(wSpr, -Math.round(wsz / 2), -Math.round(wsz * (isSpear ? 0.62 : 0.72)), wsz, wsz);
    } else if (wCls === 'bow') {
      const wsz = 66;
      const pullOff = ap === 'windup' ? -6 : (ap === 'attack' || ap === 'finish' ? -3 : 0);
      const bx = drawX + Math.cos(p.aimAng) * (25 + pullOff), by = drawY - 28 + Math.sin(p.aimAng) * 10;
      p.muzzleX = bx + Math.cos(p.aimAng) * 18; p.muzzleY = by + Math.sin(p.aimAng) * 18;
      ctx.translate(Math.round(bx), Math.round(by)); ctx.rotate(p.aimAng);
      if (Math.cos(p.aimAng) < 0) ctx.scale(1, -1);
      ctx.drawImage(wSpr, -Math.round(wsz * 0.44), -Math.round(wsz * 0.50), wsz, wsz);
      if (ap === 'windup') {
        const r = 7 + Math.sin(ts * 0.05) * 2;
        ctx.strokeStyle = auraCol; ctx.lineWidth = 2.0; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(14 - r, 0); ctx.lineTo(14 + r, 0); ctx.moveTo(14, -r); ctx.lineTo(14, r); ctx.stroke();
      }
    } else {
      const wsz = 72;
      let sx = drawX + p.face * 24, sy = drawY - 28;
      let tilt = p.face * 0.14;
      let orbR = 5.5;
      if (ap === 'windup') {
        sx = drawX + p.face * 18; sy = drawY - 36;
        tilt = -p.face * 0.36;
        orbR = 8.5 + Math.sin(ts * 0.05) * 1.8;
      } else if (ap === 'attack') {
        sx = drawX + p.face * 32; sy = drawY - 28;
        tilt = p.face * 0.72;
        orbR = 7.5;
      } else if (ap === 'finish') {
        sx = drawX + p.face * 28; sy = drawY - 22;
        tilt = p.face * 0.10;
        orbR = 9.0;
      } else {
        sy += Math.sin(ts * 0.008) * 2.2;
      }
      p.muzzleX = sx + Math.sin(tilt) * 24; p.muzzleY = sy - Math.cos(tilt) * 24;
      ctx.translate(Math.round(sx), Math.round(sy)); ctx.rotate(tilt);
      ctx.drawImage(wSpr, -Math.round(wsz * 0.50), -Math.round(wsz * 0.60), wsz, wsz);
      // v9.10.0 Delicate 4-point star glint ONLY on cast frames (never covers the pixel-art staff crystal!)
      if (ap === 'windup' || ap === 'attack' || ap === 'finish') {
        const sr = ap === 'windup' ? 8.5 : 6.5;
        const gy = -wsz * 0.35;
        ctx.globalCompositeOperation = 'screen';
        ctx.strokeStyle = auraCol; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-sr, gy); ctx.lineTo(sr, gy); ctx.moveTo(0, gy - sr); ctx.lineTo(0, gy + sr); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.0;
        ctx.beginPath(); ctx.moveTo(-sr * 0.55, gy); ctx.lineTo(sr * 0.55, gy); ctx.moveTo(0, gy - sr * 0.55); ctx.lineTo(0, gy + sr * 0.55); ctx.stroke();
      }
    }
    ctx.restore();

    // Physical Joseon Shield on Off-Hand for 환도 + 방패!
    if (oh.id === 'shield') {
      const shSpr = ART.weapons.shield?.[tIdx];
      if (shSpr) {
        ctx.save(); ctx.imageSmoothingEnabled = false;
        ctx.drawImage(shSpr, Math.round(drawX + p.face * 10 - 21), Math.round(drawY - 26 - 21), 42, 42);
        ctx.restore();
      }
    }
  }
}
