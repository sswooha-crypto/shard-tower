/**
 * duel.js — 《모루의 탑 : 달빛 대장간》 v5.0 4-Slot Bazaar × He Is Coming Chain Engine (1:1 Auto-Duel)
 *
 * Certified by 3,550+ Match 20Hz Monte-Carlo Balance Simulator (specs/GAME_SPEC_bazaar_duel_v5.md):
 * - 1 Main Weapon Slot + 3 Joseon Talisman Slots (4-slot sequential chain board, placement matters +46.2%p!)
 * - 4 Time Modifiers: ⚡Haste (2x) · 🔋Charge (+sec) · 🐌Slow (0.5x) · ❄️Freeze (0x, 0.75s hard cap)
 * - 4 Status Layers: 🛡️Shield (absorbs phys, halves Burn) · 🔥Burn (0.5s, 8% decay) · 🩸Poison (1.0s, pierces Shield!) · 💚Cleanse
 * - 5 Distinct Joseon Weapon Engines + 3 Armor Board Passives + 19.0s 🌑 Moon Eclipse Sudden Death
 * - Live K-Dot Hanok visual combat + 4-Slot Contribution Analytics Report!
 */

import {
  DUEL_V5_CONST, DUEL_WEAPONS_V5, DUEL_STAT_CAPS, calcArmorReduction,
  TALISMANS, WEAPON_CLASSES, MARTIAL_SCHOOLS, ASCENSION_MINDS,
  WEAPON_EXTREMES, calcMasteryBonus, normalizeBoardForWeapon,
  normalizeBoard, calcDuelFighterStats, calcAscensionBonus, calcThroneHoldBonus,
  getWeaponTierIndex, getWeaponTierVisual,
  analyzeBoardSynergies, getRivalCounterHint, getUnlockedMartialSlots,
} from './balance.js?v=9200';
import {
  getAvatarLoadout, getHeroKeyForWeapon, getAvatarThemeColor,
} from './state.js?v=9200';
import {
  ART, VFX_META, getVfxSheet, getEntityFrame, getWhiteFlash, drawCover, getGlowDisc,
  getChapterBgKey, drawChapterAmbientParticles, getEnhanceWuxiaStyle, drawWuxiaInkAura,
  drawKDotArrow, drawKDotTalismanDart, drawKDotSwordWave, drawKDotSpearWave, drawKDotSlashTrail, drawKDotLightning, drawKDotWardShield, drawKDotTierSparkles, sfx,
} from './assets.js?v=9200';

const DT = DUEL_V5_CONST.dt;
const MIN_FIRE_INTERVAL = DUEL_V5_CONST.minFireInterval;
const SUDDEN_DEATH_TIME = DUEL_V5_CONST.suddenDeathTime;
const MAX_SIM_TIME = DUEL_V5_CONST.maxSimTime;

export class DuelController {
  constructor(canvas, getState, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.getState = getState;
    this.cb = callbacks; // { onHud, onFinish }
    this.w = 390; this.h = 340; this.dpr = 1;
    this.active = false;
    this.running = false;
    this.rival = null;
    this._bgCache = null; this._bgW = 0; this._bgH = 0; this._bgDpr = 0;
    this.me = null; this.foe = null;
    this.elapsed = 0;
    this.simAcc = 0;
    this.suddenAcc = 0;
    this.suddenPulseT = 0;
    this.vfx = []; this.projs = []; this.waveProjs = []; this.talismanProjs = []; this.bolts = []; this.slashes = []; this.rings = [];
    this.groundZones = [];
    this.afterimages = []; this.dusts = []; this.floats = []; this.sparks = []; this.callouts = []; this.ribbons = [];
    this.trauma = 0; this.hitstop = 0; this.camZoom = 1.0; this.camFocusX = 195;
    this.liveNote = '';
    this._hudAcc = 0;
    this._ro = null;
    if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
      this._ro = new ResizeObserver(() => this.resize());
      this._ro.observe(canvas.parentElement);
    }
  }

  resize() {
    const r = this.canvas.parentElement?.getBoundingClientRect();
    if (!r || r.width < 10 || r.height < 10) return;
    const nw = Math.round(r.width);
    const nh = Math.round(r.height);
    const ndpr = Math.min(2, window.devicePixelRatio || 1);
    const bw = Math.round(nw * ndpr);
    const bh = Math.round(nh * ndpr);
    if (this.w === nw && this.h === nh && this.dpr === ndpr && this.canvas.width === bw && this.canvas.height === bh) return;
    this.dpr = ndpr;
    this.w = nw;
    this.h = nh;
    this.canvas.width = bw;
    this.canvas.height = bh;
    this._layoutFighters(false);
  }

  _layoutFighters(resetX = false) {
    if (!this.me || !this.foe) return;
    const fy = Math.max(98, Math.min(Math.max(98, this.h - 20), Math.round(this.h * 0.80)));
    const minX = 42;
    const maxX = Math.max(120, this.w - 42);
    if (resetX) {
      this.me.x = Math.round(this.w * 0.20);
      this.foe.x = Math.round(this.w * 0.80);
      this.me.yOff = 6;
      this.foe.yOff = -6;
      this.me.targetYOff = 6;
      this.foe.targetYOff = -6;
    } else {
      this.me.x = Math.max(minX, Math.min(maxX, this.me.x));
      this.foe.x = Math.max(minX, Math.min(maxX, this.foe.x));
    }
    this.me.y = fy;
    this.foe.y = fy;
  }

  _ensureBgCache() {
    const bgKey = getChapterBgKey(this.rival?.floor || 10, true, this.rival?.tower || 1);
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
    drawCover(g, bgImg, this.w, this.h, 0.32);
    // v9.16.0 Dramatic Arena Spotlight & Floor Depth Contrast (makes ground telegraphs & slashes pop 2x!)
    const vg = g.createRadialGradient(this.w * 0.5, this.h * 0.66, this.w * 0.16, this.w * 0.5, this.h * 0.56, this.w * 0.80);
    vg.addColorStop(0, 'rgba(10,8,24,0.06)');
    vg.addColorStop(0.65, 'rgba(9,7,20,0.34)');
    vg.addColorStop(1, 'rgba(6,4,14,0.68)');
    g.fillStyle = vg;
    g.fillRect(0, 0, this.w, this.h);
    const flGrad = g.createLinearGradient(0, this.h * 0.66, 0, this.h);
    flGrad.addColorStop(0, 'rgba(8,6,18,0)');
    flGrad.addColorStop(0.5, 'rgba(8,6,18,0.22)');
    flGrad.addColorStop(1, 'rgba(6,4,14,0.52)');
    g.fillStyle = flGrad;
    g.fillRect(0, this.h * 0.66, this.w, this.h * 0.34);
    this._bgCache = c;
    this._bgKey = bgKey;
    this._bgW = this.w; this._bgH = this.h; this._bgDpr = this.dpr;
    return c;
  }

  _makeFighter(isMe, weapon, armorId, offhandId, board, nick, auraCol, maxSlots = 3, extra = null) {
    const cls = WEAPON_CLASSES[weapon?.cls] ? weapon.cls : 'hwando';
    const wObj = { cls, lv: Number(weapon?.lv || 0), pureStars: Number(weapon?.pureStars || 0) };
    const mLv = Math.max(1, Number(extra?.masteryLv || 1));
    const mBon = calcMasteryBonus(mLv);
    const extId = extra?.extremeId && WEAPON_EXTREMES[extra.extremeId]?.weaponCls === cls ? extra.extremeId : null;
    const extMeta = extId ? WEAPON_EXTREMES[extId] : null;
    const fStats = calcDuelFighterStats(wObj, armorId, extId, mLv);
    const { atk: baseAtk, maxHp: baseMaxHp, wMeta, arm } = fStats;
    const normBoard = normalizeBoardForWeapon(board, cls);
    const syn = analyzeBoardSynergies(normBoard, cls);
    const schoolSynergies = syn.schoolSynergies || [];
    const scMap = {};
    for (const ss of schoolSynergies) scMap[ss.schoolId] = ss.tier;

    const ascTier = Math.max(0, Number(extra?.ascensionTier || 0));
    const ascBon = calcAscensionBonus(ascTier);
    const mindId = ascTier >= 1 ? (ASCENSION_MINDS[extra?.ascensionMind] ? extra.ascensionMind : 'mind_sword') : null;
    const chalMult = 1 + Math.max(0, Number(extra?.challengerBuffPct || 0)) / 100;

    const atkMult = ascBon.statMult * chalMult * mBon.statMult * (mindId === 'mind_sword' ? 1.14 : 1.0);
    const hpMult = ascBon.statMult * chalMult * mBon.statMult * (mindId === 'mind_iron' ? 1.18 : 1.0);
    const atk = Math.round(baseAtk * atkMult);
    const maxHp = Math.round(baseMaxHp * hpMult);
    const fy = Math.max(150, Math.round(this.h * 0.81));

    const windReduction = (mindId === 'mind_wind' ? 0.45 : 0) + (extId === 'ext_sp_wind' ? 0.22 : 0);
    const cycleCd = Math.max(3.5, (DUEL_V5_CONST.slotCycleCd || 5.0) - windReduction);
    const startTimes = DUEL_V5_CONST.slotStartTimes || [1.0, 2.5, 4.0];
    const slotLabels = DUEL_V5_CONST.slotLabels || ['1번 선공', '2번 주력', '3번 결전'];

    const slots = normBoard.map((itemId, idx) => {
      const meta = TALISMANS[itemId];
      const startAt = Math.min(cycleCd - 0.2, startTimes[idx] ?? (1.0 + idx * 1.5));
      return {
        idx,
        id: itemId,
        rawToken: itemId,
        isWeapon: false,
        icon: meta.icon,
        label: meta.short || meta.label,
        fullLabel: meta.label,
        slotLabel: slotLabels[idx] || `${idx + 1}번 초식`,
        startAt,
        col: meta.col || '#5eead4',
        baseCd: cycleCd,
        prog: Math.max(0, +(cycleCd - startAt).toFixed(2)),
        freezeT: 0,
        flashT: 0,
        ampGlow: false,
        stats: { fires: 0, dmg: 0, shield: 0, heal: 0, dot: 0, controlSec: 0, hasteSec: 0 },
      };
    });

    return {
      isMe,
      nick,
      auraCol,
      weapon: wObj,
      wClassMeta: WEAPON_CLASSES[cls] || WEAPON_CLASSES.hwando,
      wMeta,
      armor: arm,
      offhandId: offhandId || WEAPON_CLASSES[cls]?.defaultOffhand || 'twohand',
      board: normBoard,
      ascensionTier: ascTier,
      mindId,
      masteryLv: mLv,
      skillMult: mBon.skillMult,
      extremeId: extId,
      extremeMeta: extMeta,
      skillFireCount: 0,
      schoolSynergies,
      schoolTiers: scMap,
      weaponCd: +(wMeta.cd / ((mindId === 'mind_wind' ? 1.18 : 1.0) * (extId === 'ext_sp_wind' ? 1.08 : 1.0))).toFixed(2),
      weaponProg: +(wMeta.cd * (isMe ? 0.64 : 0.28)).toFixed(2),
      weaponAttackCount: 0,
      weaponEchoQueue: 0,
      weaponEchoDelay: 0,
      atkBuffT: 0,
      nextSkillAmp: 1.0,
      lastCastId: null,
      weaponStats: { fires: 0, dmg: 0, shield: 0, heal: 0, dot: 0, controlSec: 0, hasteSec: 0 },
      x: isMe ? Math.round(this.w * 0.20) : Math.round(this.w * 0.80),
      y: fy,
      yOff: isMe ? 6 : -6,
      targetYOff: isMe ? 6 : -6,
      kbVx: 0,
      face: isMe ? 1 : -1,
      dashT: 0,
      dashDur: 0.16,
      dashFromX: 0,
      dashToX: 0,
      swingCount: 0,
      lungeX: 0,
      recoil: 0,
      moving: false,
      vaultCd: 0,
      vaultT: 0,
      vaultDur: 0.28,
      vaultFromX: 0,
      vaultToX: 0,
      jumpY: 0,
      evadeT: 0,
      dustCd: 0,
      afterCd: 0,
      pose: 'idle',
      poseT: 0,
      hitFlash: 0,
      skillAnim: null,
      animSx: 1,
      animSy: 1,
      animRot: 0,
      animWTilt: 0,
      animWSpin: 0,
      atk,
      maxHp,
      hp: maxHp,
      rawHp: maxHp,
      baseCrit: fStats.crit,
      baseCombo: fStats.combo,
      basePen: fStats.pen,
      baseDef: fStats.defense,
      baseDodge: fStats.dodge,
      baseCounter: fStats.counter,
      defBuffT: 0,
      evaBuffT: 0,
      shredT: 0,
      lastDodged: false,
      counterIcd: 0,
      dodges: 0,
      counters: 0,
      combos: 0,
      mitigated: 0,
      shield: 0,
      burn: 0,
      poison: 0,
      thornsT: 0,
      burnTickAcc: 0,
      poisonTickAcc: 0,
      slots,
    };
  }

  startDuel(rival) {
    const S = this.getState();
    const av = getAvatarLoadout(S);
    const myName = S.avatarName || '달빛 검객';
    const myCol = getAvatarThemeColor(S);
    this.rival = rival;

    const mySlots = getUnlockedMartialSlots(S.bestFloor || 0);
    const rawRBoard = Array.isArray(rival.rules?.board) ? rival.rules.board.filter(x => x !== 'weapon' && TALISMANS[x]) : [];
    const foeSlots = Math.max(1, Math.min(3, rawRBoard.length || 3));
    const heldBon = calcThroneHoldBonus(rival.heldMinutes || 0, 0);
    this.me = this._makeFighter(true, av.weapon, 'none', av.offhand.id, av.board, myName, myCol, mySlots, {
      ascensionTier: S.ascensionTier || 0,
      ascensionMind: S.ascensionMind || 'mind_sword',
      challengerBuffPct: heldBon.challengerBuffPct || 0,
      masteryLv: av.mastery?.lv || 1,
      extremeId: av.mastery?.extremeId || null,
    });
    this.foe = this._makeFighter(false, rival.weapon, 'none', rival.offhand, rawRBoard, rival.nick, '#fb7185', foeSlots, {
      ascensionTier: rival.tower >= 2 ? 1 : 0,
      ascensionMind: rival.tower >= 2 ? 'mind_sword' : null,
      masteryLv: rival.masteryLv || 1,
      extremeId: rival.extremeId || null,
    });
    this._layoutFighters(true);

    this.elapsed = 0;
    this.simAcc = 0;
    this.suddenAcc = 0;
    this.suddenPulseT = 0;
    this.vfx = []; this.projs = []; this.waveProjs = []; this.talismanProjs = []; this.bolts = []; this.slashes = []; this.rings = [];
    this.groundZones = [];
    this.afterimages = []; this.dusts = []; this.floats = []; this.sparks = []; this.callouts = []; this.ribbons = [];
    this.trauma = 0; this.hitstop = 0; this.camZoom = 1.0; this.camFocusX = this.w * 0.5;
    this._hudAcc = 0;
    this.active = true;
    this.running = true;
    sfx.play('ult', 0.55, 1.05, 80);

    const myExt = this.me.extremeMeta;
    const foeExt = this.foe.extremeMeta;
    this.liveNote = myExt
      ? `${myExt.icon} ${this.me.wMeta.label} Lv.${this.me.masteryLv} [${myExt.label}] 극의 각성! (${myExt.counterTag})`
      : `⚔️ ${this.me.wMeta.icon}${this.me.wMeta.label} Lv.${this.me.masteryLv} vs ${this.foe.wMeta.icon}${this.foe.wMeta.label} Lv.${this.foe.masteryLv} · 3초식 비무 개시!`;
    this._say(this.me, myExt ? `${myExt.icon} ${myExt.label}` : `${this.me.wMeta.icon} ${this.me.wMeta.label} Lv.${this.me.masteryLv}`, this.me.auraCol);
    this._say(this.foe, foeExt ? `${foeExt.icon} ${foeExt.label}` : `${this.foe.wMeta.icon} ${this.foe.wMeta.label} Lv.${this.foe.masteryLv}`, '#fda4af');
    this.cb.onHud(this._hudSnap());
  }

  stop() {
    this.active = false;
    this.running = false;
  }

  // v9.16.0 Route skill announcements cleanly to Upper-Corner Calligraphy Ribbons (ZERO center overhead bubble clutter!)
  _say(ft, txt, col) {
    if (!ft || !txt) return;
    this.ribbons = this.ribbons.filter(r => r.isMe !== ft.isMe || r.isExtreme);
    const hasExtreme = this.ribbons.some(r => r.isMe === ft.isMe && r.isExtreme);
    if (hasExtreme) return;
    this.ribbons.push({ isMe: ft.isMe, title: txt, col: col || ft.auraCol || '#5eead4', life: 1.18, maxLife: 1.18, isExtreme: false });
  }

  // v9.16.0 PASS 1 Ground-Plane Perspective Telegraphs & Impact Zones (drawn UNDER fighters!)
  _spawnGroundZone(kind, opts = {}) {
    if (this.groundZones.length >= 12) this.groundZones.shift();
    const life = opts.life || (kind === 'crack' ? 1.15 : (kind === 'dash_rect' ? 0.44 : 0.62));
    this.groundZones.push({
      kind,
      x: opts.x || 0,
      y: opts.y || 0,
      x2: opts.x2 ?? (opts.x || 0),
      y2: opts.y2 ?? (opts.y || 0),
      r: opts.r || 64,
      hw: opts.hw || 16,
      col: opts.col || '#5eead4',
      fill: opts.fill || null,
      life,
      maxLife: life,
      seed: Math.random() * 1000,
    });
  }

  _pulseCamZoom(boost = 0.032, focusX = null) {
    this.camZoom = Math.min(1.055, Math.max(this.camZoom || 1.0, 1.0 + boost));
    if (typeof focusX === 'number' && Number.isFinite(focusX)) {
      this.camFocusX = Math.max(this.w * 0.25, Math.min(this.w * 0.75, focusX));
    }
  }

  _float(x, y, txt, col, sz = 12, isCrit = false) {
    let fx = Math.max(34, Math.min((this.w || 390) - 34, x));
    let fy = Math.max(34, y);
    for (let tries = 0; tries < 5; tries++) {
      const clash = this.floats.some(o => Math.abs(o.x - fx) < 46 && Math.abs(o.y - fy) < 15);
      if (!clash) break;
      fy -= 15;
      fx = Math.max(34, Math.min((this.w || 390) - 34, fx + (tries % 2 === 0 ? 18 : -18)));
    }
    if (this.floats.length >= 8) this.floats.shift();
    const fanVx = ((fx >= (this.w || 390) * 0.5 ? 1 : -1) * (10 + Math.random() * 18)) + (Math.random() - 0.5) * 16;
    const finalSz = isCrit ? Math.min(16, Math.max(14.5, sz)) : Math.min(13, sz);
    const maxLife = isCrit ? 0.84 : 0.70;
    this.floats.push({ x: fx, y: Math.max(30, fy), vx: fanVx, vy: isCrit ? -34 : -26, txt, col, sz: finalSz, isCrit, life: maxLife, maxLife });
  }

  spawnVfx(key, x, y, opts = {}) {
    if (!ART.vfx[key] || !VFX_META[key]) return;
    const m = VFX_META[key];
    const startFrame = Math.max(0, Math.min(m.count - 1, opts.startFrame || 0));
    const endFrame = Math.max(startFrame + 1, Math.min(m.count, opts.endFrame || m.count));
    const defaultBehind = (key === 'magic_circle_cast' || key === 'holy_pillar');
    const behind = opts.behind ?? defaultBehind;
    if (this.vfx.length >= 20) this.vfx.shift();
    this.vfx.push({
      key, x, y, t: 0, dur: (endFrame - startFrame) / (opts.fps || m.fps),
      startFrame, endFrame, behind,
      flip: !!opts.flip, rot: opts.rot || 0,
      scale: (opts.scale || 1) * m.scale, alpha: opts.alpha ?? (behind ? 0.74 : 1),
    });
  }

  _pushExtremeRibbon(ft, title, col = '#fde047') {
    if (!ft || !title) return;
    const now = this.elapsed || 0;
    if (ft._lastRibbonAt && now - ft._lastRibbonAt < 2.2) return;
    ft._lastRibbonAt = now;
    this.ribbons = this.ribbons.filter(r => r.isMe !== ft.isMe);
    this.ribbons.push({ isMe: ft.isMe, title, col, life: 1.45, maxLife: 1.45, isExtreme: true });
    this._pulseCamZoom(0.044, (this.me.x + this.foe.x) * 0.5);
    sfx.play('extreme', 0.44, ft.isMe ? 1.06 : 0.94, 420);
  }

  _spawnSparks(x, y, col, n = 8) {
    for (let i = 0; i < n; i++) {
      if (this.sparks.length >= 80) this.sparks.shift();
      const ang = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 195;
      this.sparks.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 42, col, len: 5 + Math.random() * 7, life: 0.24 + Math.random() * 0.20, maxLife: 0.44 });
    }
  }

  _applyRawHpLoss(ft, amount) {
    ft.rawHp -= amount;
    ft.hp = Math.max(0, Math.round(ft.rawHp));
  }

  _gainShield(ft, rawAmount, srcSlot = null) {
    const eoTier = ft.schoolTiers?.eoyeong || 0;
    const mindSh = ft.mindId === 'mind_iron' ? 1.18 : 1.0;
    const eoSh = (eoTier >= 3 ? 1.25 : 1.0) * (ft.extremeId === 'ext_sw_counter' ? 1.32 : 1.0);
    const amt = Math.max(0, Math.round(rawAmount * mindSh * eoSh));
    if (amt <= 0) return 0;
    ft.shield += amt;
    if (srcSlot) srcSlot.stats.shield += amt;
    this.rings.push({ x: ft.x, y: ft.y - 6, r: 12, maxR: 62, col: '#fde047', life: 0.38, maxLife: 0.38 });
    if (ft.weapon.cls === 'hwando' && ft.hp > 0) {
      ft.weaponProg = ft.weaponCd;
      ft.weaponStats.hasteSec += 0.5;
      this._float(ft.x, ft.y - 76, '🗡️방패→발도!', '#fde047', 11);
    }
    return amt;
  }

  _startSkillAnim(ft, opp, kind, col = null) {
    if (!ft || !opp) return;
    const minX = 44;
    const maxX = Math.max(120, this.w - 44);
    const dir = opp.x >= ft.x ? 1 : -1;
    ft.face = dir;
    const durMap = {
      iaido_dash: 0.44,
      leap_slam: 0.48,
      flurry_rush: 0.42,
      rapid_draw: 0.38,
      whirl_guard: 0.44,
      backflip_shot: 0.42,
      warcry_aura: 0.40,
      sky_cast: 0.44,
    };
    const dur = durMap[kind] || 0.40;
    let targetX = ft.x;
    const zCol = col || ft.auraCol || '#5eead4';
    const ftFloorY = ft.y + (ft.yOff || 0);
    const oppFloorY = opp.y + (opp.yOff || 0);
    if (kind === 'iaido_dash') {
      // Full Dokkaebi-style Cross-Through Piercing Dash past opponent with neon ground rail!
      targetX = Math.max(minX, Math.min(maxX, opp.x + dir * 92));
      ft.targetYOff = -(opp.yOff || 0) || (ft.isMe ? 9 : -9);
      this._spawnGroundZone('dash_rect', { x: ft.x, y: ftFloorY, x2: targetX, y2: oppFloorY, hw: 18, col: zCol, life: 0.50 });
      this._pulseCamZoom(0.038, (ft.x + opp.x) * 0.5);
    } else if (kind === 'leap_slam') {
      targetX = Math.max(minX, Math.min(maxX, opp.x - dir * 68));
      this._spawnGroundZone('circle_zone', { x: opp.x, y: oppFloorY, r: 74, col: zCol, life: 0.62 });
      this._spawnGroundZone('crack', { x: opp.x, y: oppFloorY, r: 58, col: zCol, life: 1.20 });
      this._pulseCamZoom(0.042, opp.x);
    } else if (kind === 'backflip_shot') {
      targetX = Math.max(minX, Math.min(maxX, ft.x - dir * 74));
      this._spawnGroundZone('dash_rect', { x: ft.x, y: ftFloorY, x2: opp.x, y2: oppFloorY, hw: 12, col: zCol, life: 0.42 });
    } else if (kind === 'whirl_guard' || kind === 'warcry_aura') {
      this._spawnGroundZone('ward_hex', { x: ft.x, y: ftFloorY, r: 62, col: zCol, life: 0.68 });
    } else if (kind === 'sky_cast') {
      this._spawnGroundZone('ward_hex', { x: ft.x, y: ftFloorY, r: 52, col: zCol, life: 0.58 });
      this._spawnGroundZone('circle_zone', { x: opp.x, y: oppFloorY, r: 70, col: zCol, life: 0.64 });
      this._pulseCamZoom(0.032, opp.x);
    } else if (kind === 'rapid_draw') {
      this._spawnGroundZone('dash_rect', { x: ft.x + dir * 16, y: ftFloorY, x2: opp.x + dir * 24, y2: oppFloorY, hw: 13, col: zCol, life: 0.42 });
    } else if (kind === 'flurry_rush') {
      this._spawnGroundZone('circle_zone', { x: opp.x, y: oppFloorY, r: 58, col: zCol, life: 0.52 });
    }
    ft.skillAnim = {
      kind,
      t: 0,
      dur,
      startX: ft.x,
      targetX,
      dir,
      col: zCol,
      didImpact: false,
      afterAcc: 0,
    };
    ft.pose = 'finish';
    ft.poseT = Math.max(ft.poseT || 0, dur);
  }

  _dealPhysicalDamage(atkFt, defFt, rawDmg, srcStats = null, hitTriggersThorns = true, isCrit = false, tagPrefix = '', shieldPen = 0, sureHit = false) {
    const atkPen = Math.min(DUEL_STAT_CAPS.pen, (atkFt.basePen || 0.08) + Number(shieldPen || 0) * 0.35);
    const dir = defFt.x >= atkFt.x ? 1 : -1;

    // 1. Brotato % + PRD Anti-Streak Evasion Check (bypassed by Sure-Hit skills & magic!)
    if (!sureHit && defFt.hp > 0) {
      let effEva = (defFt.baseDodge || 0.05) + (defFt.evaBuffT > 0 ? 0.12 : 0) - atkPen * 0.5;
      effEva = Math.max(0, Math.min(DUEL_STAT_CAPS.dodge, effEva));
      if (defFt.lastDodged) effEva *= 0.5;
      if (effEva > 0 && Math.random() < effEva) {
        defFt.lastDodged = true;
        defFt.dodges = (defFt.dodges || 0) + 1;
        defFt.evadeT = 0.26;
        defFt.jumpY = -12;
        defFt.lungeX = dir * 28;
        this._spawnAfterimage(defFt, '#5eead4', defFt.x);
        this._float(defFt.x, defFt.y - 58, '💨 회피!', '#5eead4', 13);
        sfx.play('dodge', 0.56, 1.14, 55);
        // Dodge can immediately trigger a swift Counter-Attack!
        if (hitTriggersThorns && defFt.counterIcd <= 0 && atkFt.hp > 0) {
          const cChance = Math.min(DUEL_STAT_CAPS.counter, (defFt.baseCounter || 0.06) + (defFt.thornsT > 0 ? 0.14 : 0));
          if (Math.random() < cChance) this._triggerCounterHit(defFt, atkFt);
        }
        return 0;
      }
      defFt.lastDodged = false;
    }

    const variance = 0.88 + Math.random() * 0.24;
    let total = Math.max(1, Math.round(rawDmg * variance));
    // Extreme branch offensive modifiers (14,800-Match Certified!)
    if (atkFt.extremeId === 'ext_bl_blood' && atkFt.maxHp > 0) {
      const missingFrac = Math.max(0, 1 - atkFt.hp / atkFt.maxHp);
      total = Math.max(1, Math.round(total * (1 + Math.min(0.14, missingFrac * 0.22))));
    }
    if (atkFt.extremeId === 'ext_bw_snipe' && defFt.maxHp > 0 && (defFt.hp / defFt.maxHp) <= 0.45) {
      total = Math.max(1, Math.round(total * 1.22));
      if (isCrit) {
        this.slashes.push({ x1: atkFt.x + atkFt.face * 20, y1: atkFt.y - 30, x2: defFt.x, y2: defFt.y - 26, col: '#fde047', pierce: true, life: 0.22, maxLife: 0.22 });
        this.spawnVfx('sunburst', defFt.x, defFt.y - 26, { scale: 0.78 });
        this._pushExtremeRibbon(atkFt, '🎯 처형 저격궁 · 급소 처형!', '#fde047');
      }
    }
    if (atkFt.extremeId === 'ext_st_freeze' && (defFt.burn > 0 || defFt.poison > 0 || defFt.slots.some(s => s.freezeT > 0))) {
      total = Math.max(1, Math.round(total * 1.19));
    }

    // 2. TFT / Brotato Defense Mitigation: effDef / (effDef + 100) vs 🎯 관통 & 💔 파갑
    const curDef = (defFt.baseDef || 8) + (defFt.defBuffT > 0 ? 24 : 0);
    const armRes = calcArmorReduction(curDef, atkPen, defFt.shredT > 0);
    const defMit = Math.round(total * armRes.dr);
    if (defMit > 0) {
      total = Math.max(1, total - defMit);
      defFt.mitigated = (defFt.mitigated || 0) + defMit;
    }

    // Defensive modifiers (🛡️어영반격)
    const defEoTier = defFt.schoolTiers?.eoyeong || 0;
    if (defFt.shield > 0 && (defEoTier >= 2 || defFt.extremeId === 'ext_sw_counter')) {
      const dr = defFt.extremeId === 'ext_sw_counter' ? 0.74 : (defEoTier >= 3 ? 0.72 : 0.80);
      total = Math.max(1, Math.round(total * dr));
    }
    let dmg = total;
    const extPen = (atkFt.extremeId === 'ext_bl_pacheon' ? 0.32 : 0) + (atkFt.extremeId === 'ext_sp_thunder' ? 0.35 : 0);
    const pen = Math.max(0, Math.min(0.80, Number(shieldPen || 0) + extPen));
    const bypassDmg = Math.round(dmg * pen);
    let blockableDmg = dmg - bypassDmg;
    const hadDefShield = defFt.shield > 0;
    if (defFt.shield > 0 && blockableDmg > 0) {
      const absorbed = Math.min(defFt.shield, blockableDmg);
      defFt.shield -= absorbed;
      blockableDmg -= absorbed;
    }
    if (hadDefShield && defFt.shield <= 0 && atkFt.extremeId === 'ext_bl_pacheon' && atkFt.hp > 0) {
      for (const ms of atkFt.slots) ms.prog = Math.min(ms.baseCd - 0.1, ms.prog + 0.8);
      this.spawnVfx('flame_pillar', defFt.x, defFt.y + 4, { scale: 0.92 });
      this.rings.push({ x: defFt.x, y: defFt.y - 6, r: 14, maxR: 72, col: '#f97316', life: 0.34, maxLife: 0.34 });
      this._pushExtremeRibbon(atkFt, '🔥 방패 파쇄도 · 방패 분쇄!', '#f97316');
      this._float(atkFt.x, atkFt.y - 84, '🔥방패파쇄! 쿨-0.8s', '#fb923c', 11);
    }
    this._applyRawHpLoss(defFt, blockableDmg + bypassDmg);
    if (srcStats) srcStats.dmg += total;
    const leechRatio = (atkFt.mindId === 'mind_leech' ? 0.10 : 0) + (atkFt.extremeId === 'ext_bl_blood' ? 0.075 : 0);
    if (leechRatio > 0 && atkFt.hp > 0) {
      const lAmt = Math.max(1, Math.round(total * leechRatio));
      atkFt.rawHp = Math.min(atkFt.maxHp, atkFt.rawHp + lAmt);
      atkFt.hp = Math.round(atkFt.rawHp);
      if (srcStats) srcStats.heal += lAmt;
      if (atkFt.extremeId === 'ext_bl_blood' && lAmt >= Math.max(18, Math.round(atkFt.maxHp * 0.018))) {
        this.rings.push({ x: atkFt.x, y: atkFt.y - 8, r: 10, maxR: 48, col: '#e11d48', life: 0.28, maxLife: 0.28 });
        this._spawnSparks(atkFt.x, atkFt.y - 26, '#fb7185', 5);
        this._pushExtremeRibbon(atkFt, '🩸 흡혈 광폭도 · 혈기 흡수!', '#fb7185');
      }
    }
    if (atkFt.extremeId === 'ext_bw_poison' && defFt.hp > 0) {
      const addP = Math.max(1, Math.round(atkFt.atk * 0.056));
      defFt.poison += addP;
      if (srcStats) srcStats.dot += addP;
      if (Math.random() < 0.34) {
        this._spawnTalismanProj(atkFt, defFt, '#bbf7d0', '#4ade80', '#166534');
      }
    }
    defFt.hitFlash = 0.85;
    if (isCrit || total >= defFt.maxHp * 0.14) {
      // Crisp knockback slide on heavy/critical strikes (visual arena momentum!)
      defFt.kbVx = (defFt.kbVx || 0) + dir * (isCrit ? 195 : 130);
      if (isCrit) this._pulseCamZoom(0.030, defFt.x);
    }
    const mitTag = (!tagPrefix && armRes.dr >= 0.15 && defMit >= 8) ? '🛡️' : tagPrefix;
    this._float(
      defFt.x + dir * (isCrit ? 14 : 6) + (Math.random() - 0.5) * 18,
      defFt.y + (defFt.yOff || 0) - (isCrit ? 68 : 52),
      `${mitTag}${isCrit ? '💥' : ''}-${total}`,
      isCrit ? '#fde047' : (mitTag === '🛡️' ? '#bae6fd' : (atkFt.isMe ? '#fffaf0' : '#fda4af')),
      isCrit ? 16 : 12.5,
      isCrit,
    );
    this._spawnSparks(defFt.x, defFt.y + (defFt.yOff || 0) - 28, isCrit ? '#fde047' : (mitTag === '🛡️' ? '#7dd3fc' : '#fbbf24'), isCrit ? 13 : 7);

    if (hitTriggersThorns && defFt.thornsT > 0 && atkFt.hp > 0) {
      const refMult = defFt.extremeId === 'ext_sw_counter' ? 0.48 : 0.35;
      const refAtk = defFt.extremeId === 'ext_sw_counter' ? 0.15 : 0.11;
      const refDmg = Math.max(1, Math.round(total * refMult + defFt.atk * refAtk));
      let rem = refDmg;
      if (atkFt.shield > 0) {
        const a = Math.min(atkFt.shield, rem);
        atkFt.shield -= a;
        rem -= a;
      }
      this._applyRawHpLoss(atkFt, rem);
      const thSlot = defFt.slots.find(s => s.id === 'thorns_iron' || s.id === 'sw_heul');
      if (thSlot) thSlot.stats.dmg += refDmg;
      this.spawnVfx('parry', defFt.x + defFt.face * 16, defFt.y - 24, { scale: 0.65 });
      if (defFt.extremeId === 'ext_sw_counter') {
        this.slashes.push({ x1: defFt.x + defFt.face * 18, y1: defFt.y - 32, x2: atkFt.x, y2: atkFt.y - 24, col: '#fde047', pierce: true, life: 0.18, maxLife: 0.18 });
        this._pushExtremeRibbon(defFt, '🛡️ 철벽 방패반격 · 비검 반사!', '#fde047');
      }
      this._float(atkFt.x, atkFt.y - 44, `🛡️반사 -${refDmg}`, '#fb923c', 11.5);
    }

    // 3. 🔄 Counter-Attack Stat Trigger (Capybara/Mushroom reactive clash with 1.15s ICD!)
    if (hitTriggersThorns && defFt.hp > 0 && atkFt.hp > 0 && defFt.counterIcd <= 0) {
      const cChance = Math.min(DUEL_STAT_CAPS.counter, (defFt.baseCounter || 0.06) + (defFt.thornsT > 0 ? 0.12 : 0));
      if (Math.random() < cChance) {
        this._triggerCounterHit(defFt, atkFt);
      }
    }
    return total;
  }

  _triggerCounterHit(defFt, atkFt) {
    defFt.counterIcd = 1.15;
    defFt.counters = (defFt.counters || 0) + 1;
    const cDir = atkFt.x >= defFt.x ? 1 : -1;
    defFt.face = cDir;
    defFt.pose = 'attack';
    defFt.poseT = Math.max(defFt.poseT || 0, 0.24);
    defFt.lungeX = cDir * 16;
    const cDmg = this._dealPhysicalDamage(defFt, atkFt, defFt.atk * 0.46, defFt.weaponStats, false, false, '🔄', 0.15, true);
    this.slashes.push({ x1: defFt.x + cDir * 14, y1: defFt.y - 28, x2: atkFt.x, y2: atkFt.y - 26, col: '#fde047', pierce: false, life: 0.18, maxLife: 0.18 });
    this.spawnVfx('parry', defFt.x + cDir * 14, defFt.y - 24, { scale: 0.68 });
    if (cDmg > 0) this._float(defFt.x, defFt.y - 68, '🔄 반격!', '#fde047', 12);
    sfx.play(defFt.weapon.cls === 'bow' ? 'bow' : (defFt.weapon.cls === 'staff' ? 'staff' : 'hwando'), 0.48, 1.18, 65);
  }

  _applyFreeze(dstFt, slot, sec, srcStats = null) {
    if (!slot) return false;
    slot.freezeT = Math.max(slot.freezeT, +sec.toFixed(2));
    if (srcStats) srcStats.controlSec += sec;
    return true;
  }

  _pickNextTomeSlot(ft) {
    if (!ft.slots || !ft.slots.length) return null;
    let best = null;
    let bestProg = -1;
    for (const s of ft.slots) {
      if (s.freezeT > 0) continue;
      if (s.prog > bestProg) { bestProg = s.prog; best = s; }
    }
    return best || ft.slots[0];
  }

  _spawnAfterimage(ft, col, fromX = ft.x) {
    if (this.afterimages.length >= 16) this.afterimages.shift();
    this.afterimages.push({
      ft,
      x: fromX,
      y: ft.y + (ft.yOff || 0) + (ft.jumpY || 0),
      face: ft.face,
      pose: ft.pose,
      col: col || ft.auraCol || '#5eead4',
      life: 0.28,
      maxLife: 0.28,
    });
  }

  _spawnDust(x, y, count = 3) {
    for (let i = 0; i < count; i++) {
      if (this.dusts.length >= 28) this.dusts.shift();
      this.dusts.push({
        x: x + (Math.random() - 0.5) * 16,
        y: y + (Math.random() - 0.5) * 4,
        vx: (Math.random() - 0.5) * 28,
        vy: -8 - Math.random() * 14,
        r: 3 + Math.random() * 3.5,
        life: 0.26 + Math.random() * 0.14,
        maxLife: 0.40,
      });
    }
  }

  _spawnTalismanProj(srcFt, dstFt, bodyCol, rimCol, glyphCol = '#dc2626') {
    if (this.talismanProjs.length >= 16) this.talismanProjs.shift();
    const dir = dstFt.x >= srcFt.x ? 1 : -1;
    this.talismanProjs.push({
      x: srcFt.x + dir * 16,
      y: srcFt.y - 34,
      tx: dstFt.x - dir * 8,
      ty: dstFt.y - 26,
      bodyCol,
      rimCol,
      glyphCol,
      life: 0.17,
      maxLife: 0.17,
    });
  }

  _animWeaponHit(atkFt, defFt, isCrit) {
    const cls = atkFt.weapon.cls;
    const isRanged = !!atkFt.wClassMeta.ranged;
    const dir = defFt.x >= atkFt.x ? 1 : -1;
    atkFt.face = dir;
    atkFt.swingCount = (atkFt.swingCount || 0) + 1;

    if (!isRanged) {
      const minX = 42;
      const maxX = Math.max(120, this.w - 42);
      const dist = Math.abs(defFt.x - atkFt.x);
      if (dist > 112) {
        atkFt.dashFromX = atkFt.x;
        atkFt.dashToX = Math.max(minX, Math.min(maxX, defFt.x - dir * 86));
        atkFt.dashDur = 0.14;
        atkFt.dashT = 0.14;
        this._spawnAfterimage(atkFt, atkFt.auraCol, atkFt.x);
        this._spawnDust(atkFt.x, atkFt.y + (atkFt.yOff || 0) + 2, 3);
      }
      const isComboFin = isCrit || (atkFt.swingCount % 3 === 0);
      atkFt.lungeX = dir * (isComboFin ? 22 : 14);
      atkFt.pose = isComboFin ? 'finish' : 'attack';
      atkFt.poseT = isComboFin ? 0.34 : 0.26;

      defFt.lungeX = dir * (isComboFin ? 14 : 8);
      defFt.recoil = isComboFin ? 0.80 : 0.42;

      const hitX = defFt.x - dir * 8;
      const hitY = defFt.y - 24;
      if (cls === 'sword') {
        this.spawnVfx(isComboFin ? 'heavy_cleave' : (atkFt.swingCount % 2 === 0 ? 'double_slash' : 'sword_slash'),
          atkFt.x + dir * 20, atkFt.y + 4, { flip: dir < 0, scale: isComboFin ? 1.38 : 1.16 });
      } else if (cls === 'hwando') {
        this.spawnVfx(isComboFin ? 'heavy_cleave' : (atkFt.swingCount % 2 === 0 ? 'double_slash' : 'sword_slash'),
          atkFt.x + dir * 18, atkFt.y + 4, { flip: dir < 0, scale: isComboFin ? 1.24 : 1.08 });
      } else {
        // v9.1 Authentic Joseon Spear (장창) linear piercing thrust beam + 3rd-hit whirlwind!
        const spCol = atkFt.extremeId === 'ext_sp_thunder' ? '#38bdf8' : (atkFt.extremeId === 'ext_sp_wind' ? '#4ade80' : '#5eead4');
        this.slashes.push({
          x1: atkFt.x + dir * 18, y1: atkFt.y - 30,
          x2: defFt.x + dir * 16, y2: defFt.y - 26,
          col: spCol, pierce: true, life: isComboFin ? 0.22 : 0.15, maxLife: isComboFin ? 0.22 : 0.15,
        });
        if (isComboFin) {
          this.spawnVfx('spin_slash', defFt.x - dir * 8, defFt.y + 2, { flip: dir < 0, scale: 1.16 });
        }
      }
      this.spawnVfx(isCrit ? 'crit_hit' : 'hit_spark', hitX, hitY, { scale: isCrit ? 0.90 : 0.78, flip: dir < 0 });
      if (defFt.shield > 0) {
        this.spawnVfx('parry', defFt.x - dir * 10, hitY, { scale: 0.72, flip: dir > 0 });
      }
      sfx.play(isCrit ? 'crit' : cls, 0.56, isCrit ? 1.08 : (0.94 + (atkFt.swingCount % 3) * 0.06), 75);
    } else if (cls === 'bow') {
      const isComboFin = isCrit || (atkFt.swingCount % 3 === 0);
      atkFt.lungeX = -dir * (isComboFin ? 9 : 5);
      atkFt.pose = isComboFin ? 'finish' : 'attack';
      atkFt.poseT = 0.28;
      const hitX = defFt.x - dir * 10;
      const hitY = defFt.y - 26;
      this.projs.push({
        x: atkFt.x + dir * 24, y: atkFt.y - 28, tx: defFt.x, ty: defFt.y - 26,
        mega: isComboFin, scale: isComboFin ? 1.18 : 1.0,
        shaftCol: '#e6c387', rimCol: isComboFin ? '#fef08a' : '#5eead4', featherCol: '#ccfbf1',
        windCol: 'rgba(94,234,212,0.52)', life: 0.16, maxLife: 0.16,
      });
      defFt.lungeX = dir * (isComboFin ? 11 : 6);
      defFt.recoil = 0.40;
      this.spawnVfx('feather_burst', hitX, hitY + 4, { scale: isComboFin ? 1.02 : 0.76 });
      if (isCrit) this.spawnVfx('hit_spark', hitX, hitY, { scale: 0.85, flip: dir < 0 });
      sfx.play('bow', 0.54, isCrit ? 1.12 : 1.0, 75);
    } else {
      const isComboFin = isCrit || (atkFt.swingCount % 3 === 0);
      atkFt.lungeX = dir * 7;
      atkFt.pose = isComboFin ? 'finish' : 'attack';
      atkFt.poseT = 0.28;
      const hitX = defFt.x - dir * 10;
      const hitY = defFt.y - 26;
      this.spawnVfx('magic_circle_cast', atkFt.x + dir * 10, atkFt.y + 4, { scale: 0.56, startFrame: 22 });
      this.bolts.push({ x1: atkFt.x + dir * 18, y1: atkFt.y - 40, x2: hitX, y2: hitY, col: '#38bdf8', life: 0.16 });
      this.spawnVfx('lightning_strike', defFt.x, defFt.y + 4, { scale: 0.92, startFrame: 14 });
      defFt.lungeX = dir * (isComboFin ? 12 : 6);
      defFt.recoil = 0.45;
      sfx.play('staff', 0.56, isCrit ? 1.05 : 0.94, 75);
    }
    if (isCrit) {
      this.hitstop = Math.max(this.hitstop, 0.042);
      this.trauma = Math.max(this.trauma, 0.24);
    }
  }

  _executeWeaponBasic(me, foe, isEcho = false) {
    const wm = me.wMeta;
    const foeWindPenalty = foe.extremeId === 'ext_sp_wind' ? 0.15 : 0;
    const bonCrit = (me.schoolTiers?.bonguk >= 3 ? 0.12 : 0)
      + (me.mindId === 'mind_sword' ? 0.06 : 0)
      + (me.extremeId === 'ext_sw_moon' ? 0.09 : 0)
      + (me.extremeId === 'ext_bw_snipe' ? 0.07 : 0)
      + (me.critBuffT > 0 ? 0.18 : 0)
      - foeWindPenalty;
    const isCrit = Math.random() < Math.max(0.04, wm.critChance + bonCrit);
    const buffMult = me.atkBuffT > 0 ? 1.25 : 1.0;
    const critExtra = me.extremeId === 'ext_bw_snipe' ? 0.26 : 0;
    const hitScale = (isCrit ? (wm.critMult + critExtra) : 1.0) * (isEcho ? 0.65 : 1.0) * buffMult;
    me.weaponAttackCount++;
    me.weaponStats.fires++;
    this._animWeaponHit(me, foe, isCrit);

    if (wm.id === 'sword') {
      if (foe.shield > 0) {
        const shBroke = foe.shield - Math.floor(foe.shield * (1 - wm.shieldShatterPct));
        foe.shield -= shBroke;
        if (shBroke > 0) this._float(foe.x, foe.y - 76, `⚔️방패 -${shBroke}`, '#fb923c', 11.5);
      }
      this._dealPhysicalDamage(me, foe, me.atk * wm.dmgMult * hitScale, me.weaponStats, true, isCrit);
    } else if (wm.id === 'hwando') {
      this._dealPhysicalDamage(me, foe, me.atk * wm.dmgMult * hitScale, me.weaponStats, true, isCrit);
    } else if (wm.id === 'dagger') {
      this._dealPhysicalDamage(me, foe, me.atk * wm.dmgMult * hitScale, me.weaponStats, true, isCrit);
      const addP = Math.max(1, Math.round(me.atk * wm.poisonAtkMult * buffMult * (isEcho ? 0.65 : 1.0)));
      foe.poison += addP;
      me.weaponStats.dot += addP;
      this._float(foe.x, foe.y - 74, `🔱출혈 +${addP}`, '#5eead4', 10.5);
      if (!isEcho && wm.hastedMulticast && me.atkBuffT > 0) {
        me.weaponEchoQueue = 1;
        me.weaponEchoDelay = 0.22;
      }
    } else if (wm.id === 'bow') {
      this._dealPhysicalDamage(me, foe, me.atk * wm.dmgMult * hitScale, me.weaponStats, true, isCrit);
      if (isCrit) {
        const nextOwn = this._pickNextTomeSlot(me);
        if (nextOwn) {
          nextOwn.prog = Math.min(nextOwn.baseCd, nextOwn.prog + wm.critAdjHaste);
          me.weaponStats.hasteSec += wm.critAdjHaste;
          this._float(me.x, me.y - 72, `🏹치명→${nextOwn.label}+${wm.critAdjHaste}s`, '#5eead4', 10.5);
        }
      }
    } else if (wm.id === 'staff') {
      this._dealPhysicalDamage(me, foe, me.atk * wm.dmgMult * hitScale, me.weaponStats, true, isCrit, '', 0, true);
      const addB = Math.max(1, Math.round(me.atk * wm.burnAtkMult * buffMult * (isEcho ? 0.65 : 1.0)));
      foe.burn += addB;
      me.weaponStats.dot += addB;
      if (me.weaponAttackCount % 4 === 0) {
        const nextFoe = this._pickNextTomeSlot(foe);
        if (nextFoe) {
          nextFoe.prog = Math.max(0, nextFoe.prog - wm.freezeSec);
          me.weaponStats.controlSec += wm.freezeSec;
          this._float(foe.x, foe.y - 72, `⚡적 초식 -${wm.freezeSec}s`, '#38bdf8', 10.5);
        }
      }
    }

    // v9.2 ⚡ Combo Stat Trigger (extra follow-up basic strike with crisp afterimage!)
    if (!isEcho && foe.hp > 0 && me.weaponEchoQueue <= 0) {
      const effCombo = Math.min(DUEL_STAT_CAPS.combo, (me.baseCombo || 0.06) + (me.atkBuffT > 0 ? 0.10 : 0));
      if (Math.random() < effCombo) {
        me.weaponEchoQueue = 1;
        me.weaponEchoDelay = 0.16;
        me.combos = (me.combos || 0) + 1;
        this._spawnAfterimage(me, '#fde047', me.x);
        this._float(me.x, me.y - 74, '⚡연격!', '#fde047', 11.5);
      }
    }
  }

  _executeTomeById(me, foe, tomeId, statsObj, elapsed, slotIdx = 0, isEchoHit = false, ampMult = 1.0) {
    const mult = (isEchoHit ? 0.80 : 1.0) * ampMult * (me.skillMult || 1.0);
    const buffMult = me.atkBuffT > 0 ? 1.25 : 1.0;
    const jedokTier = me.schoolTiers?.jedok || 0;
    const dosulTier = me.schoolTiers?.dosul || 0;
    const bongukTier = me.schoolTiers?.bonguk || 0;
    const jedokPen = jedokTier >= 3 ? 0.32 : (jedokTier >= 2 ? 0.20 : 0);
    const dosulCtrl = dosulTier >= 3 ? 1.30 : 1.0;
    me.skillFireCount = (me.skillFireCount || 0) + (isEchoHit ? 0 : 1);
    const skillDir = foe.x >= me.x ? 1 : -1;
    me.face = skillDir;
    me.pose = 'finish';
    me.poseT = Math.max(me.poseT || 0, 0.32);
    if (!me.wClassMeta.ranged) me.lungeX = skillDir * 14;

    switch (tomeId) {
      // ── 1. 🗡️ 쾌검 (hwando) 3초식 (v9.2 3-Phase Choreography + 8-Stat!) ──
      case 'sw_yeon': {
        this._startSkillAnim(me, foe, 'flurry_rush', '#5eead4');
        me.atkBuffT = Math.max(me.atkBuffT, 3.2);
        me.evaBuffT = Math.max(me.evaBuffT, 2.5);
        this._dealPhysicalDamage(me, foe, me.atk * 0.62 * mult, statsObj, true, false, '⚡', jedokPen);
        this._dealPhysicalDamage(me, foe, me.atk * 0.62 * mult, statsObj, true, false, '⚡', jedokPen);
        this._say(me, '⚡ 연속 베기! 2연타·회피↑', '#5eead4');
        this.spawnVfx('double_slash', foe.x - (foe.x >= me.x ? 10 : -10), foe.y, { scale: 1.04, flip: foe.x < me.x });
        sfx.play('hwando', 0.60, 1.12, 45);
        this.liveNote = `⚡ ${me.nick} [연속 베기] 쾌검 2연타 + 공속·회피↑!`;
        break;
      }
      case 'sw_baldo': {
        this._startSkillAnim(me, foe, 'iaido_dash', '#a7f3d0');
        this._dealPhysicalDamage(me, foe, me.atk * 1.01 * mult * buffMult, statsObj, true, false, '🌙', jedokPen);
        me.nextSkillAmp = 1.48;
        for (const s of me.slots) s.ampGlow = (s.idx === slotIdx + 1);
        this.slashes.push({ x1: me.x, y1: me.y - 30, x2: foe.x + skillDir * 44, y2: foe.y - 26, col: '#5eead4', pierce: true, life: 0.24, maxLife: 0.24 });
        this.waveProjs.push({
          kind: 'sword', x: me.x + skillDir * 18, y: me.y - 28, tx: foe.x + skillDir * 24, ty: foe.y - 26,
          col: '#5eead4', r: 28, life: 0.24, maxLife: 0.24,
        });
        this._say(me, '🌙 증폭 발도! 다음 1.48x', '#a7f3d0');
        this.spawnVfx('sword_slash', foe.x, foe.y, { scale: 1.15, flip: foe.x < me.x });
        this.hitstop = Math.max(this.hitstop, 0.048);
        sfx.play('hwando', 0.64, 1.04, 45);
        this.liveNote = `🌙 ${me.nick} [증폭 발도] 관통 일섬 + 다음 초식 1.48배 증폭!`;
        break;
      }
      case 'sw_heul': {
        this._startSkillAnim(me, foe, 'whirl_guard', '#fde047');
        const sh = this._gainShield(me, me.maxHp * 0.13 * mult, { stats: statsObj });
        me.thornsT = Math.max(me.thornsT, 3.2);
        me.defBuffT = Math.max(me.defBuffT, 2.5);
        this._dealPhysicalDamage(me, foe, me.atk * (me.extremeId === 'ext_sw_counter' ? 0.88 : 0.48) * mult, statsObj, false, me.extremeId === 'ext_sw_counter', '🛡️', jedokPen, true);
        this._say(me, `🛡️ 반사 막기! 방패·방어↑`, '#fde047');
        this.spawnVfx('parry', me.x + me.face * 18, me.y - 24, { scale: 0.92 });
        sfx.play('parry', 0.62, 1.04, 45);
        this.liveNote = `🛡️ ${me.nick} [반사 막기] 방패 +${sh} · 방어↑ · 반격 태세!`;
        break;
      }

      // ── 2. ⚔️ 대도 (sword) 3초식 (v9.2 Leap Slam + Armor Sunder!) ──
      case 'bl_naeryeo': {
        this._startSkillAnim(me, foe, 'leap_slam', '#f97316');
        const finMult = slotIdx === 2 ? 1.22 : 1.0;
        const pacheonBon = me.extremeId === 'ext_bl_pacheon' ? 1.32 : 1.0;
        this._dealPhysicalDamage(me, foe, me.atk * 1.05 * finMult * pacheonBon * mult * buffMult, statsObj, true, slotIdx === 2, '💥', jedokPen);
        const addB = Math.max(1, Math.round(me.atk * 0.10 * mult));
        foe.burn += addB;
        statsObj.dot += addB;
        this.rings.push({ x: foe.x, y: foe.y - 4, r: 16, maxR: 74, col: '#f97316', life: 0.34, maxLife: 0.34 });
        this.spawnVfx(me.extremeId === 'ext_bl_pacheon' ? 'heavy_cleave' : 'small_explosion', foe.x, foe.y - 12, { scale: 1.08, flip: foe.x < me.x });
        if (me.extremeId === 'ext_bl_pacheon') {
          this.spawnVfx('flame_pillar', foe.x, foe.y + 4, { scale: 0.92 });
          this._pushExtremeRibbon(me, '🔥 방패 파쇄도 · 대지 양단!', '#f97316');
        }
        this.hitstop = Math.max(this.hitstop, 0.056);
        this._say(me, slotIdx === 2 ? '💥 처형 강타 ×1.22!!' : '💥 처형 강타!', '#f97316');
        sfx.play('sword', 0.68, 0.88, 45);
        this.liveNote = `💥 ${me.nick} [처형 강타] 공중 도약 대도 강타 + 화상 +${addB}!`;
        break;
      }
      case 'bl_pagap': {
        this._startSkillAnim(me, foe, 'leap_slam', '#fbbf24');
        const prevSh = foe.shield;
        foe.shield = 0;
        foe.thornsT = 0;
        foe.shredT = Math.max(foe.shredT || 0, 3.0);
        this._dealPhysicalDamage(me, foe, me.atk * 0.86 * mult * buffMult + prevSh * 1.10, statsObj, false, prevSh > 0, '🔨', jedokPen, true);
        this.spawnVfx('crit_hit', foe.x, foe.y - 24, { scale: 1.05 });
        this.hitstop = Math.max(this.hitstop, 0.052);
        this._say(me, prevSh > 0 ? `🔨 갑옷 깨기! 방패·방어 반감` : '🔨 갑옷 깨기! 적 방어 -50%', '#fbbf24');
        sfx.play('sword', 0.66, 0.86, 45);
        this.liveNote = `🔨 ${me.nick} [갑옷 깨기] 필중 파쇄 · 3초간 적 방어 -50%!`;
        break;
      }
      case 'bl_gihap': {
        this._startSkillAnim(me, foe, 'warcry_aura', '#fb7185');
        me.atkBuffT = Math.max(me.atkBuffT, 3.0);
        me.defBuffT = Math.max(me.defBuffT, 2.5);
        me.nextSkillAmp = 1.24;
        for (const s of me.slots) s.ampGlow = (s.idx === slotIdx + 1);
        const sh = this._gainShield(me, me.maxHp * 0.08 * mult, { stats: statsObj });
        this._dealPhysicalDamage(me, foe, me.atk * 0.34 * mult, statsObj, true, false, '🔥', jedokPen);
        this.rings.push({ x: me.x, y: me.y - 8, r: 12, maxR: 66, col: '#fb7185', life: 0.34, maxLife: 0.34 });
        this.rings.push({ x: me.x, y: me.y - 8, r: 8, maxR: 48, col: '#fde047', life: 0.26, maxLife: 0.26 });
        this._say(me, `🔥 광폭 기합! 공+25%·방어↑`, '#fb7185');
        sfx.play('ult', 0.56, 1.02, 45);
        this.liveNote = `🔥 ${me.nick} [광폭 기합] 공격 +25% · 방어↑ · 방패 +${sh}!`;
        break;
      }

      // ── 3. 🔱 장창 (dagger) 3초식 (v9.2 Flurry Rush + Piercing Iaido + Whirl Guard!) ──
      case 'sp_yeonhwan': {
        this._startSkillAnim(me, foe, 'flurry_rush', '#fb7185');
        me.atkBuffT = Math.max(me.atkBuffT, 2.7);
        for (let k = 0; k < 3; k++) {
          this._dealPhysicalDamage(me, foe, me.atk * 0.36 * mult * buffMult, statsObj, true, k === 2, '🔱', jedokPen);
        }
        const addP = Math.max(1, Math.round(me.atk * 0.19 * mult));
        foe.poison += addP;
        statsObj.dot += addP;
        const sDir = foe.x >= me.x ? 1 : -1;
        for (let k = -1; k <= 1; k++) {
          this.slashes.push({
            x1: me.x + sDir * 16, y1: me.y - 28 + k * 9,
            x2: foe.x + sDir * 18, y2: foe.y - 26 + k * 7,
            col: k === 0 ? '#5eead4' : '#fda4af', pierce: true, life: 0.22, maxLife: 0.22,
          });
        }
        this.waveProjs.push({
          kind: 'spear', x: me.x + sDir * 20, y: me.y - 28, tx: foe.x + sDir * 18, ty: foe.y - 26,
          col: '#5eead4', r: 26, life: 0.20, maxLife: 0.20,
        });
        this.spawnVfx('crit_hit', foe.x, foe.y - 16, { scale: 0.90, flip: foe.x < me.x });
        this._say(me, `🔱 출혈 3연창! 가속·출혈 +${addP}`, '#5eead4');
        sfx.play('dagger', 0.64, 1.15, 45);
        this.liveNote = `🔱 ${me.nick} [출혈 3연창] 3연속 관통 + 가속 2연타 개방 + 출혈 +${addP}!`;
        break;
      }
      case 'sp_doljin': {
        this._startSkillAnim(me, foe, 'iaido_dash', '#38bdf8');
        const dir = foe.x >= me.x ? 1 : -1;
        this._dealPhysicalDamage(me, foe, me.atk * 0.96 * mult * buffMult, statsObj, true, false, '⚡', 0.58, true);
        const target = this._pickNextTomeSlot(foe);
        if (target) {
          target.prog = Math.max(0, target.prog - 1.25);
          statsObj.controlSec += 1.25;
        }
        this.slashes.push({
          x1: me.x + dir * 14, y1: me.y - 30,
          x2: foe.x + dir * 36, y2: foe.y - 26,
          col: '#38bdf8', pierce: true, life: 0.24, maxLife: 0.24,
        });
        this.waveProjs.push({
          kind: 'spear', x: me.x + dir * 18, y: me.y - 28, tx: foe.x + dir * 28, ty: foe.y - 26,
          col: '#38bdf8', r: 30, life: 0.22, maxLife: 0.22,
        });
        this.rings.push({ x: me.x + dir * 16, y: me.y - 26, r: 10, maxR: 54, col: '#5eead4', life: 0.26, maxLife: 0.26 });
        this.spawnVfx('hit_spark', foe.x, foe.y - 24, { scale: 0.95 });
        this.hitstop = Math.max(this.hitstop, 0.048);
        this._say(me, target ? `⚡ 돌진 관통! ${target.label}-1.25s` : '⚡ 돌진 관통!', '#5eead4');
        sfx.play('dagger', 0.62, 1.05, 45);
        this.liveNote = `⚡ ${me.nick} [돌진 뚫기] 필중 관통 돌진 + 적 초식 1.25초 지연!`;
        break;
      }
      case 'sp_hoijeon': {
        this._startSkillAnim(me, foe, 'whirl_guard', '#4ade80');
        me.defBuffT = Math.max(me.defBuffT, 2.5);
        const sh = this._gainShield(me, me.maxHp * 0.115 * mult, { stats: statsObj });
        const hadDot = (me.burn > 0 || me.poison > 0);
        me.burn = 0; me.poison = 0;
        const healAmt = Math.max(1, Math.round(me.maxHp * 0.095 * mult));
        me.rawHp = Math.min(me.maxHp, me.rawHp + healAmt);
        me.hp = Math.round(me.rawHp);
        statsObj.heal += healAmt;
        this.spawnVfx('spin_slash', me.x, me.y + 2, { scale: 0.98 });
        this.spawnVfx('parry', me.x + me.face * 14, me.y - 24, { scale: 0.80 });
        this.rings.push({ x: me.x, y: me.y - 8, r: 12, maxR: 60, col: '#4ade80', life: 0.30, maxLife: 0.30 });
        this._say(me, `🛡️ 회전막기! 방어↑·회복+${healAmt}`, '#4ade80');
        sfx.play('parry', 0.62, 1.08, 45);
        this.liveNote = `🛡️ ${me.nick} [회전 막기] 방패 +${sh} · 방어↑ · 회복 +${healAmt}${hadDot ? ' · 정화!' : ''}`;
        break;
      }

      // ── 4. 🏹 각궁 (bow) 3초식 (v9.10.0 Authentic Archer Draw · Staggered Arrows · Aerial Backstep Shot!) ──
      case 'bw_soksa': {
        this._startSkillAnim(me, foe, 'rapid_draw', '#5eead4');
        me.atkBuffT = Math.max(me.atkBuffT, 3.1);
        me.critBuffT = Math.max(me.critBuffT || 0, 3.1);
        for (let k = 0; k < 2; k++) {
          this._dealPhysicalDamage(me, foe, me.atk * 0.54 * mult * buffMult, statsObj, false, k === 1, '🏹', jedokPen);
          this.projs.push({
            x: me.x + me.face * (18 + k * 8), y: me.y - 30 + k * 6, tx: foe.x, ty: foe.y - 26 + k * 5, mega: k === 1, scale: k === 1 ? 1.10 : 0.96,
            shaftCol: '#e6c387', rimCol: '#5eead4', featherCol: '#ccfbf1', windCol: 'rgba(94,234,212,0.55)', life: 0.14 + k * 0.05, maxLife: 0.14 + k * 0.05,
          });
        }
        this._say(me, '🏹 속사! 2연발·치명↑', '#5eead4');
        sfx.play('bow', 0.62, 1.12, 45);
        this.liveNote = `🏹 ${me.nick} [속사] 공속 1.5배 + 치명 상승 + 2연발 사격!`;
        break;
      }
      case 'bw_gwantong': {
        this._startSkillAnim(me, foe, 'rapid_draw', '#fbbf24');
        const finMult = slotIdx === 2 ? 1.28 : 1.0;
        this._dealPhysicalDamage(me, foe, me.atk * 1.23 * finMult * mult * buffMult, statsObj, false, slotIdx === 2, '🎯', 0.68, true);
        this.projs.push({
          x: me.x + me.face * 22, y: me.y - 28, tx: foe.x + me.face * 18, ty: foe.y - 24, mega: true, scale: 1.24,
          shaftCol: '#fde68a', rimCol: '#fbbf24', featherCol: '#fef3c7', windCol: 'rgba(251,191,36,0.60)', life: 0.16, maxLife: 0.16,
        });
        this.slashes.push({ x1: me.x + me.face * 20, y1: me.y - 28, x2: foe.x, y2: foe.y - 24, col: '#fbbf24', pierce: true, life: 0.20, maxLife: 0.20 });
        this.spawnVfx('feather_burst', foe.x, foe.y - 22, { scale: 0.92 });
        this.hitstop = Math.max(this.hitstop, 0.048);
        this._say(me, slotIdx === 2 ? '🎯 필중 관통화살 ×1.28!!' : '🎯 필중 관통화살!', '#fbbf24');
        sfx.play('crit', 0.62, 1.1, 45);
        this.liveNote = `🎯 ${me.nick} [관통 화살] 필중 방패 68% 관통 ${slotIdx === 2 ? '결전 ×1.28배 ' : ''}저격!`;
        break;
      }
      case 'bw_backstep': {
        this._startSkillAnim(me, foe, 'backflip_shot', '#a7f3d0');
        me.evaBuffT = Math.max(me.evaBuffT, 2.6);
        const sh = this._gainShield(me, me.maxHp * 0.095 * mult, { stats: statsObj });
        this._dealPhysicalDamage(me, foe, me.atk * 0.74 * mult * buffMult, statsObj, false, false, '💨', jedokPen);
        this.projs.push({
          x: me.x + me.face * 16, y: me.y - 34, tx: foe.x, ty: foe.y - 24, mega: false, scale: 1.04,
          shaftCol: '#e6c387', rimCol: '#a7f3d0', featherCol: '#d1fae5', windCol: 'rgba(167,243,208,0.52)', life: 0.16, maxLife: 0.16,
        });
        const target = this._pickNextTomeSlot(foe);
        if (target) {
          target.prog = Math.max(0, target.prog - 1.0);
          statsObj.controlSec += 1.0;
        }
        this._say(me, `💨 공중 뒷걸음! 회피↑·적-1.0s`, '#a7f3d0');
        sfx.play('dodge', 0.56, 1.1, 45);
        this.liveNote = `💨 ${me.nick} [뒷걸음 사격] 공중 백스텝 회피↑ · 방패 +${sh} · 적-1.0s!`;
        break;
      }

      // ── 5. 🔮 도술 (staff) 3초식 (v9.2 Levitation Sky-Cast · Sure-Hit Magic!) ──
      case 'st_fire': {
        this._startSkillAnim(me, foe, 'sky_cast', '#f97316');
        const burnAmp = me.extremeId === 'ext_st_thunder' ? 1.28 : 1.0;
        const addB = Math.max(1, Math.round(me.atk * 0.31 * mult * buffMult * burnAmp));
        this._dealPhysicalDamage(me, foe, me.atk * 1.06 * mult * buffMult, statsObj, false, false, '🔥', jedokPen, true);
        foe.burn += addB;
        statsObj.dot += addB;
        this._spawnTalismanProj(me, foe, '#fed7aa', '#f97316', '#9a3412');
        this.spawnVfx('flame_pillar', foe.x, foe.y + 4, { scale: 0.98 });
        this.hitstop = Math.max(this.hitstop, 0.044);
        this._say(me, `🔥 화염 부적! 필중·화상 +${addB}`, '#f97316');
        sfx.play('staff', 0.62, 1.04, 45);
        this.liveNote = `🔥 ${me.nick} [화염 부적] 공중 부양 주작 화염 + 화상 +${addB}!`;
        break;
      }
      case 'st_frost': {
        this._startSkillAnim(me, foe, 'sky_cast', '#38bdf8');
        const target = this._pickNextTomeSlot(foe);
        const fDur = me.extremeId === 'ext_st_freeze' ? 2.15 : 2.0;
        if (target) this._applyFreeze(foe, target, fDur, statsObj);
        this._dealPhysicalDamage(me, foe, me.atk * 1.04 * mult * buffMult, statsObj, false, false, '❄️', jedokPen, true);
        this._spawnTalismanProj(me, foe, '#bae6fd', '#38bdf8', '#0284c7');
        this.spawnVfx('thunderclap', foe.x, foe.y - 4, { scale: 0.88, startFrame: 3 });
        this._say(me, target ? `❄️ 서리 묶기! ${target.label} ${fDur}초 정지` : '❄️ 서리 묶기!', '#38bdf8');
        sfx.play('staff', 0.60, 1.16, 45);
        this.liveNote = `❄️ ${me.nick} [서리 묶기] 필중 냉기 ${target ? `${target.label} ${fDur}초 동결!` : '강타!'}`;
        break;
      }
      case 'st_ward': {
        this._startSkillAnim(me, foe, 'warcry_aura', '#818cf8');
        me.defBuffT = Math.max(me.defBuffT, 2.6);
        const sh = this._gainShield(me, me.maxHp * 0.132 * mult, { stats: statsObj });
        const hadDot = (me.burn > 0 || me.poison > 0);
        me.burn = 0; me.poison = 0;
        const healAmt = Math.max(1, Math.round(me.maxHp * 0.11 * mult));
        me.rawHp = Math.min(me.maxHp, me.rawHp + healAmt);
        me.hp = Math.round(me.rawHp);
        statsObj.heal += healAmt;
        this._dealPhysicalDamage(me, foe, me.atk * 0.46 * mult, statsObj, false, false, '🛡️', jedokPen, true);
        this.spawnVfx('magic_circle_cast', me.x, me.y + 4, { scale: 0.64, startFrame: 22 });
        this._spawnTalismanProj(me, foe, '#e0e7ff', '#818cf8', '#4338ca');
        this._say(me, `🛡️ 호신 결계! 방어↑·회복+${healAmt}`, '#818cf8');
        sfx.play('charm', 0.56, 1.12, 45);
        this.liveNote = `🛡️ ${me.nick} [호신 부적] 방패 +${sh} · 방어↑ · 회복 +${healAmt}${hadDot ? ' · 정화!' : ''}`;
        break;
      }

      case 'basic_jocheon': {
        this._startSkillAnim(me, foe, 'warcry_aura', '#cbd5e1');
        me.atkBuffT = Math.max(me.atkBuffT, 3.0);
        this._dealPhysicalDamage(me, foe, me.atk * 0.48 * mult, statsObj, true, false, '⚡', jedokPen);
        this._say(me, '⚡ 선공 자세! 공+15%·가속!', '#cbd5e1');
        this.rings.push({ x: me.x, y: me.y - 6, r: 10, maxR: 52, col: '#cbd5e1', life: 0.30, maxLife: 0.30 });
        sfx.play('dodge', 0.50, 1.08, 45);
        this.liveNote = `⚡ ${me.nick} [선공 자세] 1식 선공 자세 돌입!`;
        break;
      }
      case 'basic_baeksa': {
        this._startSkillAnim(me, foe, me.wClassMeta.ranged ? 'rapid_draw' : 'flurry_rush', '#e2e8f0');
        this._dealPhysicalDamage(me, foe, me.atk * 1.10 * mult * buffMult, statsObj, true, false, '🗡️', jedokPen);
        this.slashes.push({ x1: me.x + skillDir * 14, y1: me.y - 28, x2: foe.x, y2: foe.y - 26, col: '#e2e8f0', pierce: true, life: 0.18, maxLife: 0.18 });
        this._say(me, '🗡️ 급소 찌르기!', '#e2e8f0');
        sfx.play('sword', 0.52, 1.04, 45);
        this.liveNote = `🗡️ ${me.nick} [급소 찌르기] 급소 직선 일격!`;
        break;
      }
      case 'basic_yusin': {
        this._startSkillAnim(me, foe, 'whirl_guard', '#cbd5e1');
        const sh = this._gainShield(me, me.maxHp * 0.09 * mult, { stats: statsObj });
        this._dealPhysicalDamage(me, foe, me.atk * 0.38 * mult, statsObj, true, false, '🛡️', jedokPen);
        this._say(me, `🛡️ 기본 방패 +${sh}`, '#cbd5e1');
        sfx.play('parry', 0.56, 0.96, 45);
        this.liveNote = `🛡️ ${me.nick} [기본 방패] 기본 방어막 +${sh} 전개!`;
        break;
      }
      case 'gale_charm': {
        this._startSkillAnim(me, foe, 'warcry_aura', '#5eead4');
        me.atkBuffT = Math.max(me.atkBuffT, 3.5);
        this._dealPhysicalDamage(me, foe, me.atk * 0.55 * mult, statsObj, true, false, '🍃', jedokPen);
        this._say(me, '🍃 질풍 가속! 공+25%·1.5배!', '#5eead4');
        this.rings.push({ x: me.x, y: me.y - 6, r: 10, maxR: 60, col: '#5eead4', life: 0.34, maxLife: 0.34 });
        sfx.play('dodge', 0.58, 1.15, 45);
        this.liveNote = `🍃 ${me.nick} [질풍 가속] 공격+25% & 평타 1.5배 가속!`;
        break;
      }
      case 'yinyang_seal': {
        this._startSkillAnim(me, foe, 'warcry_aura', '#a7f3d0');
        this._dealPhysicalDamage(me, foe, me.atk * 0.85 * mult * buffMult, statsObj, true, false, '🔋', jedokPen);
        me.nextSkillAmp = 1.65;
        this._say(me, '🔋 기세 증폭! 다음 1.65배!', '#a7f3d0');
        this.rings.push({ x: me.x, y: me.y - 8, r: 12, maxR: 64, col: '#2dd4bf', life: 0.30, maxLife: 0.30 });
        sfx.play('dodge', 0.54, 1.08, 45);
        this.liveNote = `🔋 ${me.nick} [기세 증폭] 다음 무공 초식 1.65배 예약!`;
        break;
      }
      case 'moon_mirror': {
        const prevId = (!isEchoHit && me.lastCastId && me.lastCastId !== 'moon_mirror') ? me.lastCastId : null;
        if (prevId && TALISMANS[prevId]) {
          this._say(me, `🪞 ${TALISMANS[prevId].label} 80% 복제!!`, '#e879f9');
          this._executeTomeById(me, foe, prevId, statsObj, elapsed, slotIdx, true, ampMult);
          this.liveNote = `🪞 ${me.nick} [잔상 복제] 직전 [${TALISMANS[prevId].label}] 즉시 복제 발동!`;
        } else {
          this._executeWeaponBasic(me, foe, false);
          this._executeWeaponBasic(me, foe, true);
          this._say(me, '🪞 잔상 무기 2연타!', '#e879f9');
          this.liveNote = `🪞 ${me.nick} [잔상 복제] 무기 2연타 발동!`;
        }
        this.rings.push({ x: me.x, y: me.y - 20, r: 14, maxR: 64, col: '#e879f9', life: 0.35, maxLife: 0.35 });
        sfx.play('ui', 0.58, 1.18, 45);
        break;
      }
      case 'taegeuk_shield': {
        const sh = this._gainShield(me, me.maxHp * 0.14 * mult, { stats: statsObj });
        this._spawnGroundZone('ward_hex', { x: me.x, y: me.y + (me.yOff || 0), r: 62, col: '#fde047', life: 0.65 });
        this._say(me, `🛡️ 태극 방패 +${sh}!`, '#fde047');
        this._float(me.x, me.y - 60, `🛡️+${sh}`, '#fde047', 12.5);
        sfx.play('parry', 0.60, 0.98, 45);
        this.liveNote = `🛡️ ${me.nick} [태극 방패] 단단한 방패 +${sh} 전개!`;
        break;
      }
      case 'dew_cleanse': {
        const hadFreeze = me.slots.some(s => s.freezeT > 0);
        for (const s of me.slots) s.freezeT = 0;
        const hadDot = (me.burn + me.poison) > 0 || hadFreeze;
        const healAmt = Math.round(me.maxHp * (hadDot ? 0.15 : 0.12) * mult);
        me.rawHp = Math.min(me.maxHp, me.rawHp + healAmt);
        me.hp = Math.round(me.rawHp);
        statsObj.heal += healAmt;
        const clrBurn = Math.ceil(me.burn * 0.65);
        const clrPoi = Math.ceil(me.poison * 0.65);
        me.burn = Math.max(0, me.burn - clrBurn);
        me.poison = Math.max(0, me.poison - clrPoi);
        if (hadDot) statsObj.controlSec += 1.0;
        this._spawnGroundZone('ward_hex', { x: me.x, y: me.y + (me.yOff || 0), r: 58, col: '#4ade80', life: 0.64 });
        this._say(me, hadDot ? '💚 회복 + 정화!' : `💚 체력 +${healAmt}`, '#4ade80');
        this.spawnVfx('holy_pillar', me.x, me.y + 8, { scale: 0.72, startFrame: 16 });
        sfx.play('charm', 0.54, 1.04, 45);
        this.liveNote = `💚 ${me.nick} [치유 정화] 회복 +${healAmt}${hadDot ? ' · 상태이상 정화!' : ''}`;
        break;
      }
      case 'thorns_iron': {
        const sh = this._gainShield(me, me.maxHp * 0.10 * mult, { stats: statsObj });
        me.thornsT = Math.max(me.thornsT, 3.2);
        this._spawnGroundZone('ward_hex', { x: me.x, y: me.y + (me.yOff || 0), r: 62, col: '#fb923c', life: 0.68 });
        this._say(me, '🌵 가시 반사 결계!', '#fb923c');
        this._float(me.x, me.y - 60, `🛡️+${sh} 🌵반사`, '#fb923c', 11.5);
        sfx.play('parry', 0.60, 0.92, 45);
        this.liveNote = `🌵 ${me.nick} [가시 방패 반격] 방패 + 3.2초 가시 반사!`;
        break;
      }
      case 'vermilion_burn': {
        const addBurn = Math.max(1, Math.round(me.atk * 0.36 * mult * buffMult));
        foe.burn += addBurn;
        statsObj.dot += addBurn;
        const burst = foe.shield > 0
          ? Math.round(me.atk * 0.90 * mult * buffMult)
          : Math.round(me.atk * 1.45 * mult * buffMult);
        this._dealPhysicalDamage(me, foe, burst, statsObj, false, false, '🔥', jedokPen);
        this._spawnGroundZone('circle_zone', { x: foe.x, y: foe.y + (foe.yOff || 0), r: 68, col: '#f97316', life: 0.62 });
        this._spawnTalismanProj(me, foe, '#fed7aa', '#f97316', '#dc2626');
        this.spawnVfx('flame_pillar', foe.x, foe.y + 4, { scale: 0.76 });
        this.spawnVfx('small_explosion', foe.x, foe.y - 16, { scale: 0.88 });
        foe.recoil = Math.max(foe.recoil, 0.55);
        sfx.play('staff', 0.58, 1.04, 45);
        this.liveNote = `🔥 ${me.nick} [화염 강타] 화염 폭발 + 화상 ${addBurn}!`;
        break;
      }
      case 'venom_needle': {
        const shieldMult = foe.shield > 0 ? 2.0 : 1.0;
        const addP = Math.max(1, Math.round(me.atk * 0.30 * shieldMult * mult * buffMult * dosulCtrl));
        foe.poison += addP;
        statsObj.dot += addP;
        this._dealPhysicalDamage(me, foe, me.atk * 0.65 * mult * buffMult, statsObj, false, false, '🩸', jedokPen);
        this._spawnTalismanProj(me, foe, '#fecdd3', '#fb7185', '#9f1239');
        this._spawnSparks(foe.x, foe.y - 26, '#fb7185', 8);
        foe.recoil = Math.max(foe.recoil, 0.45);
        this._float(foe.x, foe.y - 66, `🩸혈독 +${addP}${foe.shield > 0 ? ' (방패특효 2배!)' : ''}`, '#fb7185', 11.5);
        sfx.play('dagger', 0.56, 1.15, 45);
        this.liveNote = `🩸 ${me.nick} [관통 독침] 방패 관통 독 +${addP}!`;
        break;
      }
      case 'eclipse_leech': {
        const finalBonus = (slotIdx === 2 || elapsed >= 9.0) ? 1.5 : 1.0;
        const dmg = this._dealPhysicalDamage(me, foe, me.atk * 1.25 * finalBonus * mult * buffMult, statsObj, true, finalBonus > 1, '🦇', jedokPen);
        const heal = Math.round(dmg * 0.50);
        me.rawHp = Math.min(me.maxHp, me.rawHp + heal);
        me.hp = Math.round(me.rawHp);
        statsObj.heal += heal;
        this._spawnTalismanProj(me, foe, '#e9d5ff', '#a855f7', '#7e22ce');
        this._spawnTalismanProj(foe, me, '#f3e8ff', '#4ade80', '#16a34a');
        this.spawnVfx('hit_spark', foe.x, foe.y - 24, { scale: 0.9 });
        sfx.play('crit', 0.58, 0.95, 45);
        this.liveNote = `🦇 ${me.nick} [흡혈 일섬] ${finalBonus > 1 ? '결전 ×1.5 ' : ''}흡혈 +${heal}!`;
        break;
      }
      case 'xuanwu_freeze': {
        const target = this._pickNextTomeSlot(foe);
        const fDur = +(2.0 * dosulCtrl).toFixed(2);
        if (target) this._applyFreeze(foe, target, fDur, statsObj);
        this._dealPhysicalDamage(me, foe, me.atk * 0.88 * mult * buffMult, statsObj, false, false, '❄️', jedokPen);
        this._spawnGroundZone('circle_zone', { x: foe.x, y: foe.y + (foe.yOff || 0), r: 68, col: '#38bdf8', life: 0.68 });
        this._spawnTalismanProj(me, foe, '#bae6fd', '#38bdf8', '#0284c7');
        this.spawnVfx('thunderclap', foe.x, foe.y - 4, { scale: 0.85, startFrame: 3 });
        foe.recoil = Math.max(foe.recoil, 0.6);
        this._say(me, target ? `❄️ ${target.label} ${fDur}초 정지!!` : '❄️ 냉기 강타!', '#38bdf8');
        sfx.play('staff', 0.60, 1.16, 45);
        this.liveNote = `❄️ ${me.nick} [서리 동결] ${target ? `${target.label} ${fDur}초 동결!` : '냉기 강타!'}`;
        break;
      }
      case 'armor_shatter': {
        const prevShield = foe.shield;
        const hadThorns = foe.thornsT > 0;
        foe.shield = 0;
        foe.thornsT = 0;
        const dir = foe.x >= me.x ? 1 : -1;
        me.lungeX = dir * 16;
        this._dealPhysicalDamage(me, foe, me.atk * 1.35 * mult * buffMult + prevShield * 1.45, statsObj, false, prevShield > 0, '💥', jedokPen);
        this._spawnGroundZone('circle_zone', { x: foe.x, y: foe.y + (foe.yOff || 0), r: 74, col: '#fbbf24', life: 0.64 });
        this._spawnGroundZone('crack', { x: foe.x, y: foe.y + (foe.yOff || 0), r: 62, col: '#fbbf24', life: 1.2 });
        if (prevShield > 0 && jedokTier >= 3) {
          for (const ms of me.slots) ms.prog = Math.min(ms.baseCd - 0.1, ms.prog + 0.8);
          this._float(me.x, me.y - 84, '💥제독 극의! 전 쿨-0.8s', '#fb923c', 11.5);
        }
        if (prevShield > 0 || hadThorns) this._say(me, `💥 방패 -${prevShield} 분쇄!!`, '#fbbf24');
        this._spawnTalismanProj(me, foe, '#fef08a', '#fbbf24', '#b45309');
        foe.lungeX = dir * 16;
        foe.kbVx = (foe.kbVx || 0) + dir * 210;
        foe.recoil = 0.85;
        this.spawnVfx('small_explosion', foe.x, foe.y - 22, { scale: 1.06 });
        this.trauma = Math.max(this.trauma, 0.28);
        this._pulseCamZoom(0.042, foe.x);
        sfx.play('sword', 0.68, 0.88, 45);
        this.liveNote = `💥 ${me.nick} [방패 분쇄] 방패(${prevShield})·가시 전량 분쇄!`;
        break;
      }
      case 'chrono_reverse': {
        for (const fs of foe.slots) {
          fs.prog = Math.max(0, fs.prog - 1.2 * dosulCtrl);
          statsObj.controlSec += 0.6 * dosulCtrl;
        }
        for (const ms of me.slots) {
          if (ms.idx !== slotIdx) {
            ms.prog = Math.min(ms.baseCd - 0.1, ms.prog + 1.0);
            statsObj.hasteSec += 1.0;
          }
        }
        this._dealPhysicalDamage(me, foe, me.atk * 0.72 * mult * buffMult, statsObj, false, false, '⏳', jedokPen);
        this._spawnGroundZone('circle_zone', { x: foe.x, y: foe.y + (foe.yOff || 0), r: 76, col: '#818cf8', life: 0.72 });
        this._say(me, '⏳ 적 쿨 -1.2s · 내 쿨 +1.0s!', '#818cf8');
        this.rings.push({ x: foe.x, y: foe.y - 10, r: 16, maxR: 84, col: '#818cf8', life: 0.42, maxLife: 0.42 });
        sfx.play('dodge', 0.56, 0.86, 45);
        this.liveNote = `⏳ ${me.nick} [쿨타임 역전] 적 초식 지연 + 내 초식 가속!`;
        break;
      }
    }

    // v8.5 Extreme Branch & School Active Triggers on Skill Cast (13k-Match Certified!)
    if (!isEchoHit && foe.hp > 0) {
      if (me.extremeId === 'ext_sw_moon') {
        this._dealPhysicalDamage(me, foe, me.atk * 0.49 * (me.skillMult || 1.0), statsObj, false, true, '🌙', jedokPen);
        this.waveProjs.push({
          kind: 'sword', x: me.x + skillDir * 18, y: me.y - 28, tx: foe.x + skillDir * 22, ty: foe.y - 26,
          col: '#5eead4', r: 28, life: 0.24, maxLife: 0.24,
        });
        this.spawnVfx('sword_slash', foe.x - (foe.x >= me.x ? 14 : -14), foe.y + 2, { scale: 1.12, flip: foe.x < me.x });
        this.rings.push({ x: foe.x, y: foe.y - 6, r: 10, maxR: 58, col: '#5eead4', life: 0.30, maxLife: 0.30 });
        this._pushExtremeRibbon(me, '🌙 월광 검기연타 · 달빛 검기!', '#5eead4');
      } else if (bongukTier >= 2) {
        const bgMult = bongukTier >= 3 ? 0.80 : 0.45;
        this._dealPhysicalDamage(me, foe, me.atk * bgMult, statsObj, false, bongukTier >= 3, '🌙', jedokPen);
      }
      if (me.extremeId === 'ext_sp_thunder' && me.skillFireCount % 2 === 0 && foe.hp > 0) {
        this._dealPhysicalDamage(me, foe, me.atk * 1.40 * (me.skillMult || 1.0), statsObj, false, true, '⚡', 0.75);
        this._spawnGroundZone('dash_rect', { x: me.x, y: me.y + (me.yOff || 0), x2: foe.x + skillDir * 24, y2: foe.y + (foe.yOff || 0), hw: 16, col: '#38bdf8', life: 0.48 });
        this.bolts.push({ x1: me.x + me.face * 18, y1: me.y - 32, x2: foe.x, y2: foe.y - 26, col: '#38bdf8', life: 0.22 });
        this.spawnVfx('lightning_strike', foe.x, foe.y + 4, { scale: 0.92, startFrame: 12 });
        this._pushExtremeRibbon(me, '⚡ 뇌전 관통창 · 벽력창!', '#38bdf8');
      }
      if (me.extremeId === 'ext_sp_wind' && foe.hp > 0) {
        this._dealPhysicalDamage(me, foe, me.atk * 0.20 * (me.skillMult || 1.0), statsObj, false, false, '🌪️', jedokPen);
        this.spawnVfx('spin_slash', foe.x, foe.y + 2, { scale: 0.96, flip: foe.x < me.x });
        this.rings.push({ x: foe.x, y: foe.y - 6, r: 10, maxR: 54, col: '#4ade80', life: 0.28, maxLife: 0.28 });
        this._pushExtremeRibbon(me, '🌪️ 질풍 고속창 · 회오리 창풍!', '#4ade80');
      }
      if (me.extremeId === 'ext_bw_poison' && foe.hp > 0) {
        this._spawnTalismanProj(me, foe, '#bbf7d0', '#4ade80', '#166534');
        this.rings.push({ x: foe.x, y: foe.y - 6, r: 10, maxR: 50, col: '#4ade80', life: 0.26, maxLife: 0.26 });
        this._pushExtremeRibbon(me, '☠️ 맹독 회피궁 · 맹독 산포!', '#4ade80');
      }
      if (me.extremeId === 'ext_st_thunder' && foe.hp > 0) {
        const ltDmg = Math.max(1, Math.round(me.atk * 0.34 * (me.skillMult || 1.0)));
        this._applyRawHpLoss(foe, ltDmg);
        statsObj.dmg += ltDmg;
        this._spawnGroundZone('circle_zone', { x: foe.x, y: foe.y + (foe.yOff || 0), r: 74, col: '#c084fc', life: 0.66 });
        this._spawnGroundZone('crack', { x: foe.x, y: foe.y + (foe.yOff || 0), r: 54, col: '#c084fc', life: 1.05 });
        this.bolts.push({ x1: foe.x, y1: Math.max(12, foe.y - 165), x2: foe.x, y2: foe.y - 20, col: '#c084fc', life: 0.24 });
        this.spawnVfx('smite', foe.x, foe.y + 4, { scale: 0.78, startFrame: 18 });
        this._pushExtremeRibbon(me, '🌩️ 방무 천벌낙뢰 · 하늘의 벼락!', '#c084fc');
        this._float(foe.x, foe.y - 80, `⚡천벌 -${ltDmg}`, '#c084fc', 12, true);
      }
      if (me.extremeId === 'ext_st_freeze' && foe.hp > 0) {
        const t = this._pickNextTomeSlot(foe);
        if (t) {
          t.prog = Math.max(0, t.prog - 0.38);
          statsObj.controlSec += 0.38;
        }
        this.rings.push({ x: foe.x, y: foe.y - 8, r: 12, maxR: 56, col: '#38bdf8', life: 0.30, maxLife: 0.30 });
        this._pushExtremeRibbon(me, '❄️ 빙결 쿨지연 · 극한 동결!', '#38bdf8');
      }
      const hasFoeStatus = foe.burn > 0 || foe.poison > 0 || foe.slots.some(s => s.freezeT > 0);
      if (dosulTier >= 2 && hasFoeStatus) {
        const dsDmg = Math.max(1, Math.round(me.atk * (dosulTier >= 3 ? 0.55 : 0.32)));
        this._applyRawHpLoss(foe, dsDmg);
        statsObj.dmg += dsDmg;
        this._float(foe.x, foe.y - 82, `❄️도술추딜 -${dsDmg}`, '#38bdf8', 11);
      }
    }
  }

  _executeSlot(me, foe, slot, elapsed) {
    slot.flashT = 0.48;
    let ampMult = 1.0;
    if (me.nextSkillAmp > 1.0 && slot.id !== 'yinyang_seal' && slot.id !== 'sw_baldo' && slot.id !== 'bl_gihap') {
      ampMult = me.nextSkillAmp;
      me.nextSkillAmp = 1.0;
      this._float(me.x, me.y - 84, `🔋×${ampMult.toFixed(2)} 증폭!!`, '#2dd4bf', 12);
    }
    this._executeTomeById(me, foe, slot.id, slot.stats, elapsed, slot.idx, false, ampMult);
    if (slot.id !== 'moon_mirror') {
      me.lastCastId = slot.id;
    }
  }

  _stepSimTick() {
    this.elapsed += DT;

    for (const [me, foe] of [[this.me, this.foe], [this.foe, this.me]]) {
      if (me.hp <= 0 || foe.hp <= 0) continue;

      if (me.atkBuffT > 0) me.atkBuffT = Math.max(0, me.atkBuffT - DT);
      if (me.critBuffT > 0) me.critBuffT = Math.max(0, me.critBuffT - DT);
      if (me.thornsT > 0) me.thornsT = Math.max(0, me.thornsT - DT);
      if (me.defBuffT > 0) me.defBuffT = Math.max(0, me.defBuffT - DT);
      if (me.evaBuffT > 0) me.evaBuffT = Math.max(0, me.evaBuffT - DT);
      if (me.shredT > 0) me.shredT = Math.max(0, me.shredT - DT);
      if (me.counterIcd > 0) me.counterIcd = Math.max(0, me.counterIcd - DT);

      if (me.weaponEchoQueue > 0) {
        me.weaponEchoDelay -= DT;
        if (me.weaponEchoDelay <= 0 && foe.hp > 0) {
          me.weaponEchoQueue--;
          me.weaponEchoDelay = 0.22;
          this._executeWeaponBasic(me, foe, true);
        }
      }

      const wRate = me.atkBuffT > 0 ? 1.5 : 1.0;
      me.weaponProg += DT * wRate;
      if (me.weaponProg >= me.weaponCd && me.hp > 0 && foe.hp > 0) {
        me.weaponProg = 0;
        this._executeWeaponBasic(me, foe, false);
      }

      for (const s of me.slots) {
        if (me.hp <= 0 || foe.hp <= 0) break;
        if (s.freezeT > 0) {
          s.freezeT = Math.max(0, s.freezeT - DT);
          continue;
        }
        s.prog = Math.min(s.baseCd, s.prog + DT);
        if (s.prog >= s.baseCd) {
          s.prog = 0;
          s.stats.fires++;
          this._executeSlot(me, foe, s, this.elapsed);
        }
      }
    }

    for (const ft of [this.me, this.foe]) {
      if (ft.hp <= 0) continue;
      ft.burnTickAcc += DT;
      if (ft.burnTickAcc >= 0.5) {
        ft.burnTickAcc -= 0.5;
        if (ft.burn > 0) {
          let bDmg = ft.burn;
          if (ft.shield > 0) {
            const half = Math.max(1, Math.round(bDmg * 0.5));
            const abs = Math.min(ft.shield, half);
            ft.shield -= abs;
            bDmg = half - abs;
          }
          if (bDmg > 0) {
            this._applyRawHpLoss(ft, bDmg);
            this._float(ft.x + 12, ft.y - 36, `🔥-${bDmg}`, '#f97316', 10.5);
          }
          ft.burn = Math.max(0, ft.burn - Math.ceil(ft.burn * 0.08));
        }
      }
      ft.poisonTickAcc += DT;
      if (ft.poisonTickAcc >= 1.0) {
        ft.poisonTickAcc -= 1.0;
        if (ft.poison > 0) {
          this._applyRawHpLoss(ft, ft.poison);
          this._float(ft.x - 12, ft.y - 36, `🩸-${ft.poison}`, '#fb7185', 11);
        }
      }
    }

    if (this.elapsed >= SUDDEN_DEATH_TIME) {
      this.suddenAcc += DT;
      if (this.suddenAcc >= 0.5) {
        this.suddenAcc -= 0.5;
        this.suddenPulseT = 0.25;
        const pct = 0.05 * (this.elapsed - SUDDEN_DEATH_TIME + 1);
        this._applyRawHpLoss(this.me, Math.round(this.me.maxHp * pct));
        this._applyRawHpLoss(this.foe, Math.round(this.foe.maxHp * pct));
        this.liveNote = `🌑 월식 폭풍!! 양측 최대 체력 ${Math.round(pct * 100)}% 고정 피해!`;
      }
    }

    if (this.me.hp <= 0 || this.foe.hp <= 0 || this.elapsed >= MAX_SIM_TIME) {
      const won = (this.foe.hp <= 0 && this.me.hp > 0)
        || (this.me.hp <= 0 && this.foe.hp <= 0
          ? (this.me.rawHp + this.me.shield >= this.foe.rawHp + this.foe.shield)
          : (this.me.hp > 0 && (this.me.rawHp + this.me.shield >= this.foe.rawHp + this.foe.shield)));
      this._finishDuel(won);
    }
  }

  _buildSlotReport(ft) {
    const entries = [
      {
        idx: -1, id: ft.weapon.cls, isWeapon: true, icon: ft.wMeta.icon,
        label: `${ft.wMeta.label} 평타`, col: ft.wMeta.col || '#fbbf24', stats: ft.weaponStats,
      },
      ...ft.slots.map(s => ({
        idx: s.idx, id: s.id, isWeapon: false, icon: s.icon,
        label: `${s.idx + 1}번 ${s.fullLabel || s.label}`, col: s.col, stats: s.stats,
      })),
    ];
    const scores = entries.map(e => {
      const val = e.stats.dmg + e.stats.shield * 0.9 + e.stats.heal * 1.05 + e.stats.dot * 4.5 + (e.stats.controlSec + e.stats.hasteSec) * (ft.atk * 0.35);
      return { entry: e, score: Math.max(1, Math.round(val)) };
    });
    const maxScore = Math.max(1, ...scores.map(x => x.score));
    const totalScore = Math.max(1, scores.reduce((a, x) => a + x.score, 0));
    return scores.map(({ entry, score }) => ({
      idx: entry.idx,
      id: entry.id,
      isWeapon: entry.isWeapon,
      icon: entry.icon,
      label: entry.label,
      col: entry.col,
      fires: entry.stats.fires,
      dmg: entry.stats.dmg,
      shield: entry.stats.shield,
      heal: entry.stats.heal,
      dot: entry.stats.dot,
      controlSec: +entry.stats.controlSec.toFixed(1),
      hasteSec: +entry.stats.hasteSec.toFixed(1),
      barPct: Math.max(8, Math.round((score / maxScore) * 100)),
      sharePct: Math.round((score / totalScore) * 100),
    }));
  }

  _finishDuel(won) {
    this.running = false;
    this.active = false;
    this.cb.onHud(this._hudSnap());

    const myStats = this._buildSlotReport(this.me);
    const foeStats = this._buildSlotReport(this.foe);
    const totalDmg = myStats.reduce((a, s) => a + s.dmg, 0);
    const totalShield = myStats.reduce((a, s) => a + s.shield, 0);
    const totalHeal = myStats.reduce((a, s) => a + s.heal, 0);
    const mvpSlot = [...myStats].sort((a, b) => b.sharePct - a.sharePct)[0];
    const syn = analyzeBoardSynergies(this.me.board, this.me.weapon.cls);

    let insight;
    if (won) {
      insight = syn.warnings[0]
        ? `🏆 승리! (MVP: ${mvpSlot.icon} ${mvpSlot.label} ${mvpSlot.sharePct}%) — ${syn.warnings[0]}`
        : `🏆 MVP: ${mvpSlot.icon} <b>${mvpSlot.label}</b> (${mvpSlot.fires}회 · 기여도 ${mvpSlot.sharePct}%)! 3초식 타이밍이 적중했습니다.`;
    } else {
      const foeMvp = [...foeStats].sort((a, b) => b.sharePct - a.sharePct)[0];
      const hint = getRivalCounterHint(this.foe.board, this.foe.weapon.cls);
      insight = `👹 상대 MVP는 ${foeMvp.icon} <b>${foeMvp.label}</b> (${foeMvp.fires}회)! ${hint}`;
    }

    sfx.play(won ? 'clear' : 'fail', 0.85, won ? 1.05 : 0.88, 60);
    this.cb.onFinish({
      won,
      elapsed: +this.elapsed.toFixed(1),
      rival: this.rival,
      remainHpPct: Math.max(0, Math.round((this.me.hp / Math.max(1, this.me.maxHp)) * 100)),
      foeHpPct: Math.max(0, Math.round((this.foe.hp / Math.max(1, this.foe.maxHp)) * 100)),
      myBoardStats: myStats,
      foeBoardStats: foeStats,
      totalDmg,
      totalShield,
      totalHeal,
      meCombat: {
        dodges: this.me.dodges || 0,
        counters: this.me.counters || 0,
        combos: this.me.combos || 0,
        mitigated: this.me.mitigated || 0,
      },
      schoolSynergies: this.me.schoolSynergies || [],
      insight,
      report: {
        total: totalDmg,
        mvpIcon: mvpSlot.icon,
        mvpLabel: mvpSlot.label,
      },
    });
  }

  _packFighterHud(ft) {
    return {
      nick: ft.nick,
      weapon: ft.weapon,
      armor: ft.armor,
      hp: ft.hp,
      maxHp: ft.maxHp,
      shield: ft.shield,
      burn: ft.burn,
      poison: ft.poison,
      thorns: ft.thornsT > 0,
      atkBuff: ft.atkBuffT > 0,
      defBuff: ft.defBuffT > 0,
      evaBuff: ft.evaBuffT > 0,
      shred: ft.shredT > 0,
      weaponInfo: {
        cls: ft.weapon.cls,
        icon: ft.wMeta.icon,
        label: ft.wMeta.label,
        cd: ft.weaponCd,
        prog: ft.weaponProg,
      },
      slots: ft.slots.map(s => ({
        idx: s.idx, id: s.id, isWeapon: false,
        icon: s.icon, label: s.label, slotLabel: s.slotLabel, col: s.col,
        baseCd: s.baseCd, prog: s.prog,
        hasteT: 0, slowT: 0, freezeT: s.freezeT,
        mirrorPending: false, flashT: s.flashT,
      })),
    };
  }

  _hudSnap() {
    if (!this.me || !this.foe) return null;
    return {
      elapsed: this.elapsed,
      suddenDeath: this.elapsed >= SUDDEN_DEATH_TIME,
      liveNote: this.liveNote,
      me: this._packFighterHud(this.me),
      foe: this._packFighterHud(this.foe),
    };
  }

  _stepChoreography(visDt, turbo) {
    const moveDt = visDt * (turbo >= 2 ? 1.45 : 1.0);
    const minX = 42;
    const maxX = Math.max(120, this.w - 42);
    const classSpeed = { dagger: 152, hwando: 136, sword: 118, bow: 116, staff: 108 };

    for (const [ft, opp] of [[this.me, this.foe], [this.foe, this.me]]) {
      const prevX = ft.x;
      ft.lungeX *= Math.pow(0.004, visDt);
      if (Math.abs(ft.kbVx || 0) > 4) {
        ft.x = Math.max(minX, Math.min(maxX, ft.x + ft.kbVx * visDt));
        ft.kbVx *= Math.pow(0.0008, visDt);
        if (ft.dustCd <= 0 && Math.abs(ft.kbVx) > 65) {
          ft.dustCd = 0.08;
          this._spawnDust(ft.x, ft.y + (ft.yOff || 0) + 2, 2);
        }
      } else {
        ft.kbVx = 0;
      }
      // Subtle 2.5D arena depth lane separation so close melee duels NEVER stack on identical pixels!
      if (Math.abs(opp.x - ft.x) < 110) {
        ft.targetYOff = ft.isMe ? 9 : -9;
      } else {
        ft.targetYOff = ft.isMe ? 5 : -5;
      }
      ft.yOff = (ft.yOff || 0) + ((ft.targetYOff || 0) - (ft.yOff || 0)) * Math.min(1, visDt * 6.5);
      ft.recoil = Math.max(0, ft.recoil - visDt * 4.8);
      ft.hitFlash = Math.max(0, ft.hitFlash - visDt * 6.0);
      ft.vaultCd = Math.max(0, ft.vaultCd - moveDt);
      ft.evadeT = Math.max(0, ft.evadeT - visDt);
      if (ft.evadeT <= 0 && !ft.skillAnim && ft.vaultT <= 0) ft.jumpY = 0;
      ft.dustCd = Math.max(0, ft.dustCd - visDt);
      ft.afterCd = Math.max(0, ft.afterCd - visDt);
      if (ft.poseT > 0) {
        ft.poseT -= visDt;
        if (ft.poseT <= 0) ft.pose = 'idle';
      }
      for (const s of ft.slots) {
        if (s.flashT > 0) s.flashT = Math.max(0, s.flashT - visDt);
      }

      // v9.16.0 High-Speed Dokkaebi-Style 3-Phase Skill Choreography (Through-Dash, Leap Slam, Backflip)
      ft.animSx = 1; ft.animSy = 1; ft.animRot = 0; ft.animWTilt = 0; ft.animWSpin = 0;
      if (ft.skillAnim) {
        const sa = ft.skillAnim;
        sa.t += visDt;
        const u = Math.min(1, sa.t / Math.max(0.05, sa.dur));
        sa.afterAcc += visDt;
        if (sa.kind === 'iaido_dash') {
          if (u < 0.22) {
            const p = u / 0.22;
            ft.pose = 'windup';
            ft.animSx = 1 + 0.09 * p; ft.animSy = 1 - 0.12 * p; ft.animRot = -0.15 * p; ft.animWTilt = -0.78 * p;
            ft.lungeX = -sa.dir * 10 * p;
          } else if (u < 0.60) {
            const p = (u - 0.22) / 0.38;
            const eased = 1 - Math.pow(1 - p, 4);
            ft.x = sa.startX + (sa.targetX - sa.startX) * eased;
            ft.pose = 'finish';
            ft.animSx = 1.18; ft.animSy = 0.88; ft.animRot = 0.20; ft.animWTilt = 1.08;
            if (sa.afterAcc >= 0.052) {
              sa.afterAcc = 0;
              this._spawnAfterimage(ft, sa.col, ft.x);
            }
          } else {
            ft.pose = 'finish';
            if (!sa.didImpact) { sa.didImpact = true; this._spawnDust(ft.x, ft.y + (ft.yOff || 0) + 2, 5); }
            const r = (u - 0.60) / 0.40;
            const settle = Math.pow(1 - r, 2);
            ft.animSx = 1 + settle * 0.09; ft.animSy = 1 - settle * 0.07; ft.animRot = settle * 0.08;
          }
          ft.moving = true;
        } else if (sa.kind === 'leap_slam') {
          if (u < 0.56) {
            const p = u / 0.56;
            const easeX = 1 - Math.pow(1 - p, 2);
            ft.x = sa.startX + (sa.targetX - sa.startX) * easeX;
            ft.jumpY = -Math.sin(p * Math.PI) * 48;
            ft.pose = p < 0.62 ? 'windup' : 'finish';
            ft.animSx = 0.94; ft.animSy = 1.08; ft.animRot = p < 0.62 ? -0.18 : 0.16; ft.animWTilt = p < 0.62 ? -1.05 : 1.15;
            if (sa.afterAcc >= 0.12) { sa.afterAcc = 0; this._spawnAfterimage(ft, sa.col, ft.x); }
          } else {
            const r = (u - 0.56) / 0.44;
            const settle = Math.pow(1 - r, 2);
            ft.jumpY = 0;
            ft.pose = 'finish';
            if (!sa.didImpact) { sa.didImpact = true; this._spawnDust(ft.x, ft.y + 2, 5); }
            ft.animSx = 1 + settle * 0.15; ft.animSy = 1 - settle * 0.12; ft.animRot = settle * 0.14; ft.animWTilt = settle * 0.95;
          }
          ft.moving = true;
        } else if (sa.kind === 'flurry_rush') {
          // Crisp 3-beat rhythmic forward snap strikes (zero jittery wobble!)
          const beat = (u * 3) % 1;
          const snap = beat < 0.35 ? (beat / 0.35) : Math.max(0, 1 - (beat - 0.35) / 0.65);
          const eased = 1 - Math.pow(1 - snap, 3);
          ft.pose = beat < 0.55 ? 'attack' : 'windup';
          ft.lungeX = sa.dir * (6 + eased * 18);
          ft.animSx = 1 + eased * 0.10; ft.animSy = 1 - eased * 0.06;
          ft.animRot = eased * 0.14; ft.animWTilt = -0.35 + eased * 1.15;
          ft.moving = true;
        } else if (sa.kind === 'rapid_draw') {
          // Authentic planted archer rapid draw & recoil (NEVER lunges archer forward into melee!)
          const beat = (u * 2) % 1;
          const release = beat >= 0.42;
          const rec = release ? Math.max(0, 1 - (beat - 0.42) / 0.58) : 0;
          ft.pose = release ? 'attack' : 'windup';
          ft.lungeX = -sa.dir * (release ? rec * 9 : (beat / 0.42) * 3);
          ft.animSx = release ? (1 - rec * 0.05) : 1.04;
          ft.animSy = release ? (1 + rec * 0.04) : 0.97;
          ft.animRot = release ? -rec * 0.10 : 0.04;
          ft.moving = false;
        } else if (sa.kind === 'whirl_guard') {
          const eased = 1 - Math.pow(1 - u, 3);
          ft.pose = u < 0.35 ? 'windup' : 'finish';
          ft.animSx = 1.05; ft.animSy = 0.96;
          ft.animRot = Math.sin(u * Math.PI) * 0.12;
          ft.animWSpin = eased * Math.PI * 1.15;
          ft.moving = false;
        } else if (sa.kind === 'backflip_shot') {
          const eased = 1 - Math.pow(1 - u, 3);
          ft.x = sa.startX + (sa.targetX - sa.startX) * eased;
          ft.jumpY = -Math.sin(u * Math.PI) * 28;
          ft.pose = u < 0.42 ? 'windup' : 'attack';
          ft.animRot = -Math.sin(u * Math.PI) * 0.18;
          if (sa.afterAcc >= 0.12) { sa.afterAcc = 0; this._spawnAfterimage(ft, sa.col, ft.x); }
          if (u >= 0.9 && !sa.didImpact) { sa.didImpact = true; this._spawnDust(ft.x, ft.y + 2, 4); }
          ft.moving = true;
        } else if (sa.kind === 'warcry_aura') {
          if (u < 0.35) {
            ft.pose = 'windup';
            ft.animSx = 0.94; ft.animSy = 1.06; ft.animWTilt = -0.75;
          } else {
            const r = (u - 0.35) / 0.65;
            ft.pose = 'finish';
            ft.animSx = 1 + Math.sin(r * Math.PI) * 0.10;
            ft.animSy = 1 + Math.sin(r * Math.PI) * 0.08;
            ft.animWTilt = -0.65 * (1 - r);
          }
          ft.moving = false;
        } else if (sa.kind === 'sky_cast') {
          ft.jumpY = -Math.sin(u * Math.PI) * 16;
          ft.pose = u < 0.38 ? 'windup' : 'finish';
          ft.animSx = 0.97; ft.animSy = 1.05; ft.animWTilt = -0.55;
          ft.moving = false;
        }
        if (u >= 1) {
          ft.skillAnim = null;
          ft.jumpY = 0;
          ft.animSx = 1; ft.animSy = 1; ft.animRot = 0; ft.animWTilt = 0; ft.animWSpin = 0;
        }
        ft.face = opp.x >= ft.x ? 1 : -1;
        continue;
      }

      const wFrozen = false;
      const wHasted = ft.atkBuffT > 0;
      const wSlowed = false;
      const effRate = wHasted ? 1.5 : 1.0;
      const ttf = Math.max(0, ft.weaponCd - ft.weaponProg) / effRate;

      if (ft.vaultT > 0) {
        ft.vaultT = Math.max(0, ft.vaultT - visDt);
        const u = 1 - ft.vaultT / Math.max(0.05, ft.vaultDur);
        ft.x = ft.vaultFromX + (ft.vaultToX - ft.vaultFromX) * u;
        ft.jumpY = -Math.sin(u * Math.PI) * 36;
        if (ft.afterCd <= 0) {
          ft.afterCd = 0.06;
          this._spawnAfterimage(ft, '#5eead4', ft.x);
        }
        if (ft.vaultT <= 0) ft.jumpY = 0;
        ft.moving = true;
      } else if (ft.dashT > 0) {
        ft.dashT = Math.max(0, ft.dashT - visDt);
        const u = 1 - ft.dashT / Math.max(0.04, ft.dashDur);
        const eased = 1 - Math.pow(1 - u, 2);
        ft.x = ft.dashFromX + (ft.dashToX - ft.dashFromX) * eased;
        if (ft.afterCd <= 0) {
          ft.afterCd = 0.06;
          this._spawnAfterimage(ft, ft.auraCol, ft.x);
        }
        ft.moving = true;
      } else {
        if (ft.poseT <= 0) {
          ft.pose = (ttf <= 0.36 && !wFrozen) ? 'windup' : 'idle';
        }
        const isRanged = !!ft.wClassMeta.ranged;
        const dirToOpp = opp.x >= ft.x ? 1 : -1;
        const curDist = Math.abs(opp.x - ft.x);
        const baseSpd = classSpeed[ft.weapon.cls] || 98;
        const statusMult = wFrozen ? 0.30 : (wHasted ? 1.20 : (wSlowed ? 0.65 : 1.0));
        const moveSpd = baseSpd * statusMult;

        if (!isRanged) {
          const targetGap = ttf <= 0.40 ? 86 : 104;
          if (curDist > targetGap + 7) {
            const rushMult = ttf <= 0.42 ? 1.42 : 1.05;
            ft.x = Math.max(minX, Math.min(maxX, ft.x + dirToOpp * moveSpd * rushMult * moveDt));
          } else if (curDist < targetGap - 12) {
            ft.x = Math.max(minX, Math.min(maxX, ft.x - dirToOpp * moveSpd * 0.62 * moveDt));
          }
        } else if (ft.pose === 'idle') {
          const nearWall = (ft.x <= minX + 32 || ft.x >= maxX - 32);
          if (ft.vaultCd <= 0 && curDist < 98 && nearWall) {
            ft.vaultFromX = ft.x;
            ft.vaultToX = Math.max(minX + 14, Math.min(maxX - 14, opp.x + dirToOpp * 150));
            ft.vaultDur = 0.28;
            ft.vaultT = 0.28;
            ft.vaultCd = 5.4;
            ft.evadeT = 0.30;
            this.spawnVfx('feather_burst', ft.x, ft.y - 16, { scale: 0.88 });
            this.rings.push({ x: ft.x, y: ft.y - 6, r: 10, maxR: 54, col: '#5eead4', life: 0.36, maxLife: 0.36 });
            this._spawnAfterimage(ft, '#5eead4', ft.x);
            this._say(ft, '🍃 도약 반전!', '#5eead4');
            sfx.play('dodge', 0.48, 1.2, 60);
          } else if (curDist < 164) {
            ft.x = Math.max(minX, Math.min(maxX, ft.x - dirToOpp * moveSpd * 0.90 * moveDt));
          } else if (curDist > 218) {
            ft.x = Math.max(minX, Math.min(maxX, ft.x + dirToOpp * moveSpd * 0.78 * moveDt));
          }
        }

        ft.moving = Math.abs(ft.x - prevX) > 0.55 && ft.pose === 'idle';
        if (ft.moving && ft.dustCd <= 0) {
          ft.dustCd = 0.16;
          this._spawnDust(ft.x - ft.face * 10, ft.y + 2, 2);
        }
        if (wHasted && ft.moving && ft.afterCd <= 0) {
          ft.afterCd = 0.14;
          this._spawnAfterimage(ft, '#2dd4bf', ft.x);
        }
      }
      ft.face = opp.x >= ft.x ? 1 : -1;
    }
  }

  update(rawDt, ts) {
    if (!this.active || !this.running || !this.me || !this.foe) return;
    const S = this.getState();
    const turbo = (S.cfg?.turbo || 1) >= 2 ? 2 : 1;
    const visDt = Math.min(0.05, rawDt);

    if (this.hitstop > 0) {
      this.hitstop = Math.max(0, this.hitstop - visDt);
      this._render(ts);
      return;
    }

    this.trauma = Math.max(0, this.trauma - visDt * 3.0);
    this.suddenPulseT = Math.max(0, this.suddenPulseT - visDt);
    if (this.camZoom > 1.0005) {
      this.camZoom = 1.0 + (this.camZoom - 1.0) * Math.pow(0.002, visDt);
    } else {
      this.camZoom = 1.0;
    }

    this._stepChoreography(visDt, turbo);

    this.simAcc += visDt * turbo;
    let steps = 0;
    while (this.simAcc >= DT && steps < 6 && this.running) {
      this.simAcc -= DT;
      steps++;
      this._stepSimTick();
    }

    for (let i = this.vfx.length - 1; i >= 0; i--) {
      const v = this.vfx[i]; v.t += visDt;
      if (v.t >= v.dur) this.vfx.splice(i, 1);
    }
    for (let i = this.projs.length - 1; i >= 0; i--) {
      this.projs[i].life -= visDt;
      if (this.projs[i].life <= 0) this.projs.splice(i, 1);
    }
    for (let i = this.waveProjs.length - 1; i >= 0; i--) {
      this.waveProjs[i].life -= visDt;
      if (this.waveProjs[i].life <= 0) this.waveProjs.splice(i, 1);
    }
    for (let i = this.talismanProjs.length - 1; i >= 0; i--) {
      this.talismanProjs[i].life -= visDt;
      if (this.talismanProjs[i].life <= 0) this.talismanProjs.splice(i, 1);
    }
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      this.bolts[i].life -= visDt;
      if (this.bolts[i].life <= 0) this.bolts.splice(i, 1);
    }
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].life -= visDt;
      if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const rg = this.rings[i];
      rg.life -= visDt;
      rg.r += (rg.maxR - rg.r) * Math.min(1, visDt * 12);
      if (rg.life <= 0) this.rings.splice(i, 1);
    }
    for (let i = this.groundZones.length - 1; i >= 0; i--) {
      this.groundZones[i].life -= visDt;
      if (this.groundZones[i].life <= 0) this.groundZones.splice(i, 1);
    }
    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      this.afterimages[i].life -= visDt;
      if (this.afterimages[i].life <= 0) this.afterimages.splice(i, 1);
    }
    for (let i = this.dusts.length - 1; i >= 0; i--) {
      const d = this.dusts[i];
      d.x += d.vx * visDt; d.y += d.vy * visDt; d.life -= visDt;
      if (d.life <= 0) this.dusts.splice(i, 1);
    }
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.x += sp.vx * visDt; sp.y += sp.vy * visDt; sp.vy += 280 * visDt; sp.life -= visDt;
      if (sp.life <= 0) this.sparks.splice(i, 1);
    }
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const fl = this.floats[i];
      if (fl.vx) { fl.x += fl.vx * visDt; fl.vx *= Math.pow(0.06, visDt); }
      fl.y += fl.vy * visDt; fl.life -= visDt;
      if (fl.life <= 0) this.floats.splice(i, 1);
    }
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      this.callouts[i].life -= visDt;
      if (this.callouts[i].life <= 0) this.callouts.splice(i, 1);
    }
    for (let i = this.ribbons.length - 1; i >= 0; i--) {
      this.ribbons[i].life -= visDt;
      if (this.ribbons[i].life <= 0) this.ribbons.splice(i, 1);
    }

    this._hudAcc += visDt;
    if (this._hudAcc >= 0.065 && this.running) {
      this._hudAcc = 0;
      this.cb.onHud(this._hudSnap());
    }

    this._render(ts);
  }

  _resolveSpriteInfo(ft, fr, ts, poseOverride = null) {
    const cls = ft.weapon.cls;
    const ohId = ft.offhandId;
    const pose = poseOverride || ft.pose;
    const isSword4 = (cls === 'sword' && !!ART.swordPoses?.idle);
    const isHwando4 = (cls === 'hwando' && !!ART.hwandoPoses?.idle);
    const isSpear4 = (cls === 'dagger' && !!ART.spearPoses?.idle);
    const isStaff4 = (cls === 'staff' && !!ART.staffPoses?.idle);
    const isNewSq4 = isHwando4 || isSpear4 || isStaff4;
    const isBow4 = (cls === 'bow' && !!ART.rangerPoses?.atk0);
    const cxFrac = isSpear4 ? 0.38 : (isStaff4 ? 0.42 : 0.40);
    let spr;
    const spKey = pose === 'windup' ? 'windup'
      : (pose === 'finish' ? 'slam' : (pose === 'attack' ? 'slash' : 'idle'));
    if (isSword4) {
      spr = ART.swordPoses[spKey] || ART.swordPoses.idle;
    } else if (isHwando4) {
      spr = ART.hwandoPoses[spKey] || ART.hwandoPoses.idle;
    } else if (isSpear4) {
      spr = ART.spearPoses[spKey] || ART.spearPoses.idle;
    } else if (isStaff4) {
      spr = ART.staffPoses[spKey] || ART.staffPoses.idle;
    } else if (isBow4) {
      const runFr = Math.floor(ts / 150) % 2;
      const bpKey = pose === 'windup' ? 'atk0'
        : ((pose === 'attack' || pose === 'finish') ? 'atk1'
          : (ft.moving ? (runFr === 0 ? 'run0' : 'run1') : 'atk0'));
      spr = ART.rangerPoses[bpKey] || getEntityFrame('hero_ranger', fr);
    } else {
      spr = getEntityFrame(getHeroKeyForWeapon(ft.weapon, ohId), fr);
    }
    return { spr, isSword4, isBow4, isNewSq4, cxFrac, cls, ohId, pose };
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
        ctx.globalAlpha = fade * 0.94;
        // Dark-tinted inner lane + vivid neon edge (high-contrast Dokkaebi telegraph rail!)
        const laneGrad = ctx.createLinearGradient(0, -hw, 0, hw);
        laneGrad.addColorStop(0, 'rgba(10,8,24,0.12)');
        laneGrad.addColorStop(0.5, 'rgba(12,10,28,0.62)');
        laneGrad.addColorStop(1, 'rgba(10,8,24,0.12)');
        ctx.fillStyle = laneGrad;
        ctx.fillRect(0, -hw, len, hw * 2);
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = col;
        ctx.globalAlpha = fade * 0.22;
        ctx.fillRect(0, -hw, len, hw * 2);
        ctx.globalAlpha = fade * 0.96;
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.6;
        ctx.strokeRect(0, -hw, len, hw * 2);
        // Blazing inner core rail
        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = fade * 0.78;
        ctx.lineWidth = 2.6 * (1 - u * 0.45);
        ctx.beginPath();
        ctx.moveTo(4, 0);
        ctx.lineTo(len - 4, 0);
        ctx.stroke();
        // Racing forward speed chevrons (>>>)
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.8;
        ctx.globalAlpha = fade * 0.85;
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
        // Dark contrast inner base
        ctx.globalAlpha = fade * 0.46;
        ctx.fillStyle = '#090716';
        ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        // Luminous screen radial glow + double neon rings
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = fade * 0.34;
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.94, ry * 0.94, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = fade * 0.92;
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
        // Expanding white-hot inner pulse ring
        const pr = rx * (0.28 + u * 0.72);
        ctx.strokeStyle = '#fffaf0';
        ctx.globalAlpha = fade * (1 - u) * 0.85;
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(0, 0, pr, pr * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
        // 4 cardinal martial ticks
        ctx.strokeStyle = col;
        ctx.globalAlpha = fade * 0.78;
        ctx.lineWidth = 2;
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
        // 3 vertical translucent rising sanctuary light beams
        for (let k = -1; k <= 1; k++) {
          const bx = k * rx * 0.42;
          const bh = 68 + (1 - Math.abs(k)) * 22;
          const bg = ctx.createLinearGradient(bx, 0, bx, -bh);
          bg.addColorStop(0, col);
          bg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = bg;
          ctx.globalAlpha = fade * 0.24;
          ctx.fillRect(bx - 4, -bh, 8, bh);
        }
        // Perspective rotating hexagon
        ctx.globalAlpha = fade * 0.90;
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
        ctx.globalAlpha = fade * 0.55;
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.68, rx * 0.30, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (gz.kind === 'crack') {
        ctx.translate(gz.x, gz.y + 2);
        const rays = 6;
        // Obsidian ink ground fissure
        ctx.globalAlpha = fade * 0.85;
        ctx.strokeStyle = '#07050f';
        ctx.lineWidth = 3.2;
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
        // Glowing ember/neon inner core inside the crack
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = fade * 0.72;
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

  _drawFighter(ctx, ft, fr, ts) {
    const { spr, isSword4, isBow4, isNewSq4, cxFrac, cls, ohId, pose } = this._resolveSpriteInfo(ft, fr, ts);
    const wHasted = ft.atkBuffT > 0;
    const drawX = Math.round(ft.x + ft.lungeX);
    const groundY = Math.round(ft.y + (ft.yOff || 0));
    const walkBob = (ft.moving && pose === 'idle' && ft.vaultT <= 0) ? -Math.abs(Math.sin(ts * 0.018)) * 4.0 : 0;
    const drawY = Math.round(groundY + (ft.jumpY || 0) + walkBob);
    const tv = getWeaponTierVisual(ft.weapon.lv);
    const tIdx = tv.idx;

    // v9.9.0 Soft grounded floor aura (replaces harsh Flash-era neon ellipse!)
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    const floorGlow = getGlowDisc(tIdx >= 3 ? tv.col : ft.auraCol);
    ctx.globalAlpha = 0.30;
    ctx.drawImage(floorGlow, drawX - 38, groundY - 12, 76, 26);
    ctx.restore();

    if (wHasted && ft.moving) {
      ctx.save();
      ctx.strokeStyle = 'rgba(45,212,191,0.42)';
      ctx.lineWidth = 1.4;
      const tailDir = -ft.face;
      for (let k = 0; k < 2; k++) {
        const ly = drawY - 42 + k * 16;
        ctx.beginPath();
        ctx.moveTo(drawX + tailDir * 14, ly);
        ctx.lineTo(drawX + tailDir * (30 + k * 5), ly);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    const shScale = Math.max(0.65, 1 - Math.abs(ft.jumpY || 0) / 90);
    ctx.beginPath(); ctx.ellipse(drawX, groundY + 3, 28 * shScale, 7.5 * shScale, 0, 0, Math.PI * 2); ctx.fill();

    // v9.13.0 Korean Sumi-e High-Enhance Rotating Ink Aura under +10↑ duelists!
    if ((ft.weapon?.lv || 0) >= 10) {
      drawWuxiaInkAura(ctx, drawX, groundY, ft.weapon.lv, ts);
    }

    if (ft.shield > 0) {
      drawKDotWardShield(ctx, drawX, drawY - 34, 40, ts, {
        col: ft.thornsT > 0 ? '#fb923c' : '#fde047',
        fillRgba: ft.thornsT > 0 ? 'rgba(251,146,60,0.10)' : 'rgba(253,224,71,0.10)',
      });
    }

    if (ft.slots.some(s => s.freezeT > 0)) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.40;
      ctx.drawImage(getGlowDisc('#38bdf8'), drawX - 42, drawY - 76, 84, 84);
      ctx.restore();
    }

    if (spr) {
      ctx.save(); ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha = ft.evadeT > 0 ? 0.65 : 1.0;
      const sqX = (((pose === 'attack' || pose === 'finish') && !isSword4 && !isNewSq4) ? 1.07 : ((pose === 'windup' && !isSword4 && !isNewSq4) ? 0.94 : 1.0)) * (ft.animSx || 1);
      const sqY = (((pose === 'attack' || pose === 'finish') && !isSword4 && !isNewSq4) ? 0.94 : ((pose === 'windup' && !isSword4 && !isNewSq4) ? 1.06 : 1.0)) * (ft.animSy || 1);
      const lean = ((isSword4 || isNewSq4) ? (-0.10 * ft.recoil)
        : (pose === 'windup' ? -0.14 : ((pose === 'attack' || pose === 'finish') ? 0.16 : (-0.14 * ft.recoil + (ft.moving ? 0.06 : 0))))) + (ft.animRot || 0);
      ctx.translate(drawX, drawY);
      ctx.scale(ft.face * sqX, sqY);
      if (lean !== 0) ctx.rotate(lean);
      if (isSword4) {
        const dsz = 142, footOff = Math.round(dsz * 0.40);
        ctx.drawImage(spr, -footOff, -Math.round(dsz * 0.97), dsz, dsz);
        if (ft.hitFlash > 0.2) {
          const wf = getWhiteFlash(spr);
          if (wf) { ctx.globalAlpha = ft.hitFlash * 0.85; ctx.drawImage(wf, -footOff, -Math.round(dsz * 0.97), dsz, dsz); }
        }
      } else if (isBow4) {
        const dsz = 110, footOff = Math.round(dsz * 0.44);
        ctx.drawImage(spr, -footOff, -Math.round(dsz * 0.97), dsz, dsz);
        if (ft.hitFlash > 0.2) {
          const wf = getWhiteFlash(spr);
          if (wf) { ctx.globalAlpha = ft.hitFlash * 0.85; ctx.drawImage(wf, -footOff, -Math.round(dsz * 0.97), dsz, dsz); }
        }
      } else if (isNewSq4) {
        // v9.14.0 SpriteGen v2.1 uniform-scale centroid-locked 4-pose fighters (matches 1:1 duel scale!)
        const dsz = 138, footOff = Math.round(dsz * cxFrac);
        ctx.drawImage(spr, -footOff, -Math.round(dsz * 0.97), dsz, dsz);
        if (ft.hitFlash > 0.2) {
          const wf = getWhiteFlash(spr);
          if (wf) { ctx.globalAlpha = ft.hitFlash * 0.85; ctx.drawImage(wf, -footOff, -Math.round(dsz * 0.97), dsz, dsz); }
        }
      } else {
        const sz = 100;
        ctx.drawImage(spr, -Math.round(sz / 2), -Math.round(sz * 0.84), sz, sz);
        if (ft.hitFlash > 0.2) {
          const wf = getWhiteFlash(spr);
          if (wf) { ctx.globalAlpha = ft.hitFlash * 0.85; ctx.drawImage(wf, -Math.round(sz / 2), -Math.round(sz * 0.84), sz, sz); }
        }
      }
      ctx.restore();
    }

    if (!isSword4 && !isBow4 && !isNewSq4) {
      const wSpr = ART.weapons[cls]?.[tIdx];
      if (wSpr) {
        ctx.save(); ctx.imageSmoothingEnabled = false;
        const wsz = cls === 'dagger' ? 82 : (cls === 'hwando' ? 76 : 74);
        const isSpear = cls === 'dagger';
        const wx = drawX + ft.face * (isSpear && (pose === 'attack' || pose === 'finish') ? 32 : 24);
        const wy = drawY - (pose === 'windup' ? 40 : (isSpear ? 30 : 28));
        const tilt = ft.face * ((isSpear
          ? (pose === 'windup' ? -0.35 : ((pose === 'attack' || pose === 'finish') ? 1.42 : 0.36))
          : (pose === 'windup' ? -0.58 : ((pose === 'attack' || pose === 'finish') ? 0.84 : 0.22))) + (ft.animWTilt || 0) + (ft.animWSpin || 0));
        ctx.translate(Math.round(wx), Math.round(wy));
        ctx.rotate(tilt);
        ctx.drawImage(wSpr, -Math.round(wsz / 2), -Math.round(wsz * (isSpear ? 0.62 : 0.72)), wsz, wsz);
        ctx.restore();
      }
    } else if (tIdx >= 1) {
      // v9.10.0 Delicate orbiting tier sparkles for +4↑ 4-pose heroes (removed clunky duplicate floating weapon!)
      drawKDotTierSparkles(ctx, drawX, drawY - 40, 30, 14, ts, tv.col, tIdx >= 3 ? 3 : 2);
    }

    // Overhead Name + Lv (clamped safely & staggered in close quarters so nameplates NEVER overlap!)
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '900 10.5px -apple-system, sans-serif';
    ctx.strokeStyle = '#090710'; ctx.lineWidth = 3;
    const tag = `${ft.wMeta.icon} ${ft.nick} +${ft.weapon.lv}`;
    const oppFt = ft.isMe ? this.foe : this.me;
    const closeClash = oppFt && Math.abs(ft.x - oppFt.x) < 125;
    const xShift = closeClash ? (ft.isMe ? -22 : 22) : 0;
    const yShift = closeClash && !ft.isMe ? -13 : 0;
    const tagX = Math.max(54, Math.min(this.w - 54, drawX + xShift));
    const tagY = Math.max(36, drawY - 102 + yShift);
    ctx.strokeText(tag, tagX, tagY);
    ctx.fillStyle = ft.isMe ? ft.auraCol : '#fda4af';
    ctx.fillText(tag, tagX, tagY);
    ctx.restore();
  }

  _render(ts) {
    const parent = this.canvas.parentElement;
    if (parent && parent.clientWidth >= 10 && parent.clientHeight >= 10) {
      const cw = Math.round(parent.clientWidth);
      const ch = Math.round(parent.clientHeight);
      const bdpr = Math.min(2, window.devicePixelRatio || 1);
      if (cw !== this.w || ch !== this.h || this.canvas.width !== Math.round(cw * bdpr) || this.canvas.height !== Math.round(ch * bdpr)) {
        this.resize();
      }
    }
    const ctx = this.ctx, W = this.w, H = this.h;
    const S = this.getState();
    const shakeOk = S.cfg?.shake !== false;
    const amp = shakeOk ? Math.min(3.2, this.trauma * this.trauma * 7.6) : 0;
    const ox = amp > 0.1 ? (Math.random() - 0.5) * amp * 2 : 0;
    const oy = amp > 0.1 ? (Math.random() - 0.5) * amp * 2 : 0;
    const zm = shakeOk ? (this.camZoom || 1.0) : 1.0;
    const fx = this.camFocusX || (W * 0.5);
    const fy = H * 0.68;
    ctx.setTransform(
      this.dpr * zm, 0, 0, this.dpr * zm,
      (ox + fx * (1 - zm)) * this.dpr,
      (oy + fy * (1 - zm)) * this.dpr,
    );

    const bgKey = getChapterBgKey(this.rival?.floor || 10, true, this.rival?.tower || 1);
    const bgC = this._ensureBgCache();
    if (bgC) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(bgC, 0, 0, W, H);
    } else if (ART.bgs?.[bgKey] || ART.bg) {
      ctx.imageSmoothingEnabled = true;
      drawCover(ctx, ART.bgs?.[bgKey] || ART.bg, W, H, 0.32);
    } else {
      ctx.fillStyle = '#181a2c'; ctx.fillRect(0, 0, W, H);
    }

    if (this.elapsed >= SUDDEN_DEATH_TIME) {
      const pulse = 0.24 + 0.14 * Math.sin(ts * 0.012) + this.suddenPulseT * 0.4;
      const vg = ctx.createRadialGradient(W / 2, H * 0.55, W * 0.22, W / 2, H * 0.55, W * 0.78);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, `rgba(147,51,234,${Math.min(0.65, pulse)})`);
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    }

    // PASS 1: High-Contrast Ground-Plane Telegraphs, Dash Rails, Ward Hexes & Fissures (NEVER occludes fighters!)
    this._drawGroundZones(ctx, ts);

    for (const d of this.dusts) {
      const a = Math.max(0, d.life / d.maxLife) * 0.42;
      ctx.fillStyle = `rgba(203,213,225,${a.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(Math.round(d.x), Math.round(d.y), d.r, 0, Math.PI * 2); ctx.fill();
    }

    for (const rg of this.rings) {
      const a = Math.max(0, rg.life / rg.maxLife);
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * 0.85;
      ctx.strokeStyle = rg.col; ctx.lineWidth = 3 * a + 1;
      ctx.beginPath(); ctx.ellipse(rg.x, rg.y, rg.r, rg.r * 0.36, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // v9.13.0 Chapter-Matched Drifting Ambient Particles (Petals / Bamboo Leaves / Embers / Snow)
    drawChapterAmbientParticles(ctx, W, H, bgKey, ts, 7);

    const fr = Math.floor(ts / 260) % 2;
    for (const af of this.afterimages) {
      const { spr, isSword4, isBow4, isNewSq4, cxFrac } = this._resolveSpriteInfo(af.ft, fr, ts, af.pose);
      if (!spr) continue;
      const a = Math.max(0, af.life / af.maxLife);
      ctx.save(); ctx.imageSmoothingEnabled = false;
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = a * 0.36;
      ctx.translate(Math.round(af.x), Math.round(af.y));
      ctx.scale(af.face, 1);
      if (isSword4) {
        const dsz = 142, footOff = Math.round(dsz * 0.40);
        ctx.drawImage(spr, -footOff, -Math.round(dsz * 0.97), dsz, dsz);
      } else if (isBow4) {
        const dsz = 110, footOff = Math.round(dsz * 0.44);
        ctx.drawImage(spr, -footOff, -Math.round(dsz * 0.97), dsz, dsz);
      } else if (isNewSq4) {
        const dsz = 138, footOff = Math.round(dsz * cxFrac);
        ctx.drawImage(spr, -footOff, -Math.round(dsz * 0.97), dsz, dsz);
      } else {
        const sz = 100;
        ctx.drawImage(spr, -Math.round(sz / 2), -Math.round(sz * 0.84), sz, sz);
      }
      ctx.restore();
    }

    // PASS 1 Behind-Fighter VFX (magic circles & holy pillars never occlude hero faces!)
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
      ctx.drawImage(img, col * m.w, row * m.h, m.w, m.h, -Math.round(m.px * v.scale), -Math.round(m.py * v.scale), Math.round(m.w * v.scale), Math.round(m.h * v.scale));
      ctx.restore();
    }

    // Depth-sorted 2.5D fighter render (background lane draws behind foreground lane!)
    const drawOrder = [this.me, this.foe].filter(Boolean).sort((a, b) => (a.y + (a.yOff || 0)) - (b.y + (b.yOff || 0)));
    for (const ft of drawOrder) this._drawFighter(ctx, ft, fr, ts);

    for (const pr of this.projs) {
      const u = 1 - pr.life / pr.maxLife;
      const x = pr.x + (pr.tx - pr.x) * u, y = pr.y + (pr.ty - pr.y) * u;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(pr.ty - pr.y, pr.tx - pr.x));
      drawKDotArrow(ctx, { mega: !!pr.mega, scale: pr.scale || 1.0, shaftCol: pr.shaftCol, rimCol: pr.rimCol, featherCol: pr.featherCol, windCol: pr.windCol });
      ctx.restore();
    }
    for (const wp of this.waveProjs) {
      const u = 1 - wp.life / wp.maxLife;
      const x = wp.x + (wp.tx - wp.x) * u, y = wp.y + (wp.ty - wp.y) * u;
      const alpha = Math.min(1, (1 - u) * 2.4);
      const wLv = wp.lv ?? (this.me?.weapon?.lv || 0);
      const wux = getEnhanceWuxiaStyle(wLv);
      const inkCol = wux.tier >= 2 ? wux.ink : null;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(wp.ty - wp.y, wp.tx - wp.x));
      if (wp.kind === 'spear') {
        drawKDotSpearWave(ctx, { r: wp.r || 28, col: wux.col || wp.col || '#38bdf8', coreCol: wux.edge || '#f0f9ff', alpha, inkCol });
      } else {
        drawKDotSwordWave(ctx, { r: wp.r || 28, col: wux.col || wp.col || '#5eead4', coreCol: wux.edge || '#ffffff', alpha, inkCol });
      }
      ctx.restore();
    }
    for (const tp of this.talismanProjs) {
      const u = 1 - tp.life / tp.maxLife;
      const x = tp.x + (tp.tx - tp.x) * u;
      const y = tp.y + (tp.ty - tp.y) * u - Math.sin(u * Math.PI) * 14;
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.rotate(Math.atan2(tp.ty - tp.y, tp.tx - tp.x));
      drawKDotTalismanDart(ctx, { bodyCol: tp.bodyCol, rimCol: tp.rimCol, glyphCol: tp.glyphCol });
      ctx.restore();
    }
    for (let bi = 0; bi < this.bolts.length; bi++) {
      const b = this.bolts[bi];
      drawKDotLightning(ctx, b.x1, b.y1, b.x2, b.y2, {
        col: b.col || '#38bdf8',
        a: Math.min(1, b.life * 6),
        thick: false,
        seed: bi + Math.floor(ts / 45),
      });
    }
    for (const sl of this.slashes) {
      const a = Math.max(0, sl.life / sl.maxLife);
      drawKDotSlashTrail(ctx, sl.x1, sl.y1, sl.x2, sl.y2, {
        col: sl.col || '#fde047',
        a,
        pierce: !!sl.pierce,
        width: sl.pierce ? 6.5 : 8.0,
      });
    }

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
      ctx.drawImage(img, col * m.w, row * m.h, m.w, m.h, -Math.round(m.px * v.scale), -Math.round(m.py * v.scale), Math.round(m.w * v.scale), Math.round(m.h * v.scale));
      ctx.restore();
    }

    // v9.16.0 High-Contrast Directional Impact Spark Needles (White Core + Neon Rim!)
    ctx.save();
    ctx.lineCap = 'round';
    for (const sp of this.sparks) {
      const spd = Math.max(1, Math.hypot(sp.vx, sp.vy));
      const nx = sp.vx / spd, ny = sp.vy / spd;
      const slen = (sp.len || 7) * Math.min(1.2, sp.life / (sp.maxLife || 0.35) + 0.35);
      const x1 = sp.x, y1 = sp.y;
      const x2 = sp.x - nx * slen, y2 = sp.y - ny * slen;
      ctx.strokeStyle = sp.col;
      ctx.lineWidth = 3.0;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = '#fffaf0';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - nx * slen * 0.65, y1 - ny * slen * 0.65); ctx.stroke();
    }
    ctx.restore();

    // High-Contrast Fan-Spread Damage Numbers with Pop-In Crit Scale!
    ctx.textAlign = 'center';
    for (const fl of this.floats) {
      const u = Math.max(0, fl.life / fl.maxLife);
      const age = 1 - u;
      const popScale = fl.isCrit
        ? (age < 0.14 ? (1.34 - (age / 0.14) * 0.34) : 1.0)
        : (age < 0.10 ? (1.14 - (age / 0.10) * 0.14) : 1.0);
      ctx.save();
      ctx.translate(Math.round(fl.x), Math.round(fl.y));
      if (popScale !== 1.0) ctx.scale(popScale, popScale);
      ctx.globalAlpha = Math.min(1, u * 2.4);
      ctx.font = `900 ${fl.sz}px -apple-system, sans-serif`;
      ctx.strokeStyle = '#07050f';
      ctx.lineWidth = fl.isCrit ? 4.0 : 3.2;
      ctx.lineJoin = 'round';
      ctx.strokeText(fl.txt, 0, 0);
      ctx.fillStyle = fl.col;
      ctx.fillText(fl.txt, 0, 0);
      ctx.restore();
    }

    // Reset camera transform for crisp pinned Upper-Corner Skill & Extreme Calligraphy Ribbons!
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const leftR = this.ribbons.find(r => r.isMe);
    const rightR = this.ribbons.find(r => !r.isMe);
    const narrowStack = !!(leftR && rightR && W < 360);
    for (const rb of this.ribbons) {
      const a = Math.min(1, (rb.life / rb.maxLife) * 2.8);
      const slide = (1 - Math.min(1, (rb.maxLife - rb.life) * 9.5)) * 10;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `900 ${rb.isExtreme ? 11 : 10.5}px -apple-system, sans-serif`;
      const maxTw = narrowStack ? W * 0.62 : W * 0.46;
      let label = rb.title;
      while (label.length > 8 && ctx.measureText(label).width + 18 > maxTw) {
        label = label.slice(0, -2) + '…';
      }
      const tw = Math.min(maxTw, ctx.measureText(label).width + 18);
      const rx = rb.isMe ? Math.max(3, 7 - slide) : Math.min(W - tw - 3, W - tw - 7 + slide);
      const ry = (!rb.isMe && narrowStack) ? 32 : 7;
      ctx.fillStyle = rb.isExtreme ? 'rgba(24,14,42,0.94)' : 'rgba(11,9,24,0.88)';
      ctx.strokeStyle = rb.col;
      ctx.lineWidth = rb.isExtreme ? 2.0 : 1.4;
      ctx.beginPath(); ctx.roundRect(rx, ry, tw, 21, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = rb.col;
      ctx.fillRect(rb.isMe ? (rx + 2) : (rx + tw - 5), ry + 3, 3, 15);
      ctx.textAlign = rb.isMe ? 'left' : 'right';
      ctx.fillStyle = rb.isExtreme ? '#fef08a' : '#fffaf0';
      ctx.fillText(label, rb.isMe ? (rx + 9) : (rx + tw - 9), ry + 14.5);
      ctx.restore();
    }
  }
}
