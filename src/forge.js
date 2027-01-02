/**
 * forge.js — Moonlight Hanok 2.5D K-Dot Forge Canvas & Pure Enhancement Engine
 * Bespoke Hanok workshop interior, 4-pose Blacksmith Hammer Hero, crisp anvil recoil,
 * pixelfx impact bursts, anvil-to-weapon light pillar, molten spark fountain, and ZERO motion sickness!
 */

import {
  WEAPON_CLASSES, MAX_RAW_BONUS, RAW_STAT_PCT_PER, RAW_CRIT_PCT_PER, MAX_COMPACT_ENHANCE_LV, MAX_TRANSCEND_STAR,
  WEAPON_TIER_VISUALS, getWeaponTierIndex, getWeaponTierVisual, getWeaponDisplayName, getUnlockedRawSlots,
  calcEnhanceCost, calcElixirCost, calcEnhanceOdds, resolveEnhanceOutcomeKind, getElixirSafeFloor,
  calcShatterEmberGain, calcDivineGain, rollShatterSalvage, fmtNum,
  getHammerTier, getAnvilTier, getBlackMarketPerk, getPatronBonus, calcTemperBonus,
  getTranscendStepConfig, calcTranscendBonus,
  SHARD_HALL_MILESTONES, calcShardHallBonus, createEmptyForgeLedger, recordForgeLedgerEntry,
} from './balance.js?v=1171';
import { getForgeWeapon, getEquippedWeapon, getActiveHeroKey, makeWeapon, isWeaponEquipped, syncArsenalPeaks } from './state.js?v=1171';
import { ART, VFX_META, getEntityFrame, getWhiteFlash, drawCover, drawKDotWardShield, drawWuxiaInkAura, sfx } from './assets.js?v=1171';

export class ForgeController {
  constructor(canvas, getState, onAfterEnhance) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.getState = getState;
    this.onAfterEnhance = onAfterEnhance;
    this.w = 390; this.h = 460; this.dpr = 1;
    this.hammer = { active: false, t: 0, dur: 0.78, hitFrac: 0.54, hitDone: false, outcome: null };
    this.particles = [];
    this.vfxList = [];
    this.rings = [];
    this.pillar = null;
    this.stamp = null;
    this.weaponScale = 1;
    this.anvilSquash = 0;
    this.anvilFlash = 0;
    this.flash = 0;
    this.flashCol = '#fde047';
    this.hitstop = 0;
    this.shake = 0;
    this.shakePhase = 0;
    this.impactZoom = 1;
    this.successStreak = 0;
    this.streakPops = [];
    this.bufferedTapUntil = 0;
    this.tensionAlpha = 0;
    this.evolutionFlash = 0;
    this.shatterShards = [];
    this.strikeSnapshot = null;
    this.lastNarrative = null;
    this._bgCache = null;
    this._bgCacheKey = '';
    this._bgRect = null;
    this._hearthGlow = null;
    this._ro = null;
    if (typeof ResizeObserver !== 'undefined' && canvas?.parentElement) {
      this._ro = new ResizeObserver(() => this.resize());
      this._ro.observe(canvas.parentElement);
    }
  }

  get useElixir() {
    const S = this.getState?.();
    return !!(S && S.useElixir);
  }

  set useElixir(v) {
    const S = this.getState?.();
    if (S) S.useElixir = !!v;
  }

  resize() {
    const r = this.canvas.parentElement?.getBoundingClientRect();
    if (!r || r.width < 10 || r.height < 10) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(r.width);
    const h = Math.round(r.height);
    const nw = Math.round(w * dpr);
    const nh = Math.round(h * dpr);
    if (this.canvas.width === nw && this.canvas.height === nh) {
      this.dpr = dpr;
      this.w = w;
      this.h = h;
      return;
    }
    this.dpr = dpr;
    this.w = w;
    this.h = h;
    this.canvas.width = nw;
    this.canvas.height = nh;
    this._render(performance.now());
  }

  _layoutMetrics() {
    const W = this.w, H = this.h;
    const S = this.getState();
    // Dynamic Safe-Area Scaling for Short / KakaoTalk In-App / Galaxy Fold Viewports
    const hasIncome = !!(S?.pickedStarter || (S?.dominatedFloor || 0) > 0 || (S?.bestFloor || 0) > 0);
    const isSplitLandscape = (window.innerHeight <= 460 && W >= 320);
    const canvasRect = this.canvas?.getBoundingClientRect?.();
    const topStackEl = document.querySelector('#viewForge .forge-top-stack');
    const safeTop = isSplitLandscape
      ? 10
      : ((canvasRect && topStackEl && topStackEl.getBoundingClientRect().height > 0)
        ? Math.max(50, Math.ceil(topStackEl.getBoundingClientRect().bottom - canvasRect.top) + 6)
        : 74);
    const incEl = document.getElementById('forgeIncomePill');
    const incVisible = incEl && getComputedStyle(incEl).display !== 'none' && incEl.getBoundingClientRect().height > 0;
    const safeBot = (canvasRect && incVisible)
      ? Math.min(H - 8, Math.floor(incEl.getBoundingClientRect().top - canvasRect.top) - 6)
      : (hasIncome ? H - 48 : H - 14);
    const availH = Math.max(92, safeBot - safeTop - 10);

    const cx = W / 2;
    const anvilBottom = isSplitLandscape
      ? Math.min(H - 6, Math.round(safeBot - 2))
      : Math.max(safeTop + 82, Math.min(H - 10, Math.round(safeBot - 4)));
    const anvSz = isSplitLandscape
      ? Math.round(Math.min(92, Math.max(62, H * 0.40)))
      : Math.round(Math.min(hasIncome ? 156 : 168, Math.max(76, Math.min(availH * 0.44, H * (hasIncome ? 0.31 : 0.34)))));
    const anvilTop = anvilBottom - Math.round(anvSz * 0.90);
    const strikeX = Math.round(cx - 12);
    const strikeY = Math.round(anvilBottom - Math.round(anvSz * 0.48));
    const wCy = isSplitLandscape
      ? Math.round(Math.max(safeTop + 34, (safeTop + anvilTop) * 0.50))
      : Math.round(Math.max(safeTop + Math.min(50, availH * 0.28), (safeTop + anvilTop) * 0.50));
    return { W, H, cx, anvilBottom, anvSz, anvilTop, strikeX, strikeY, wCy, safeTop, safeBot, availH, isSplitLandscape };
  }

  _spawnVfx(key, x, y, scale = 1.0, alpha = 0.42) {
    const m = VFX_META[key];
    if (!m || !ART.vfx[key]) return;
    const t0 = m.defaultStart ? (m.defaultStart / m.fps) : 0;
    this.vfxList.push({ key, x, y, scale, alpha, t: t0 });
  }

  triggerSacrificeFx(sac, inherit = null, targetW = null) {
    const { cx, strikeX, strikeY, wCy } = this._layoutMetrics();
    const didInherit = !!(inherit && inherit.gain > 0);
    this.flash = didInherit ? 0.24 : 0.18;
    this.flashCol = didInherit ? '#fde047' : '#fb923c';
    this.shake = didInherit ? 3.0 : 2.4;
    this.pillar = { col: didInherit ? '#fde047' : '#fb923c', core: '#fde68a', w: didInherit ? 56 : 46, life: 0.9, decay: 2.0 };
    this.rings.push({ x: strikeX, y: strikeY, r: 12, maxR: didInherit ? 136 : 118, col: didInherit ? '#fde047' : '#fb923c', lw: 2.4, life: 0.85 });
    this._spawnVfx('flame_pillar', cx, strikeY + 14, 1.08, 0.42);
    if (didInherit) this._spawnVfx('holy_pillar', cx, strikeY + 10, 0.95, 0.42);
    this._spawnMoltenFountain(strikeX, strikeY, cx, wCy, didInherit ? 44 : 32, didInherit ? '#fde047' : '#fb923c');
    if (didInherit) {
      const nPure = inherit.nextPure;
      const tName = targetW ? getWeaponDisplayName(targetW) : '주무기';
      this.stamp = {
        title: `🔥 각인 계승!! 깡강 +${inherit.prevPure} → +${nPure}!`,
        sub: `${tName} 영구 공·체 +${nPure * RAW_STAT_PCT_PER}% · 치명 +${(nPure * RAW_CRIT_PCT_PER).toFixed(1)}% + 제물 ${sac.left}타!`,
        col: '#fef08a', bg: 'rgba(124,45,18,0.96)', life: 3.1, maxLife: 3.1,
      };
      this.lastNarrative = `🔥 ${sac.fromName}의 깡강 화염이 ${tName}에 영구 계승되었다! (+${nPure}/${MAX_RAW_BONUS} 각인 + 벽 돌파 버프!)`;
      sfx.play('jackpot', 0.84, 1.02, 40);
    } else {
      this.stamp = {
        title: `🔥 [${sac.label}] 벽 돌파 촉매 봉헌!!`,
        sub: `다음 ${sac.left}타: ✨성공 +${sac.succBon}%p · 💥파괴 -${sac.destroyCut}%p! (+2강·깡강❌)`,
        col: '#fde047', bg: 'rgba(124,45,18,0.95)', life: 2.6, maxLife: 2.6,
      };
      this.lastNarrative = `🔥 ${sac.fromName}을(를) 용광로에 녹였다! (성공 대폭↑ · 파괴 대폭↓ 벽 돌파 모드!)`;
      sfx.play('pure', 0.78, 0.96, 40);
    }
  }

  _vibrate(pattern) {
    try {
      const S = this.getState?.();
      if (S?.cfg?.shake === false) return;
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch { /* ignore unsupported devices */ }
  }

  triggerEnhance() {
    if (this.hammer.active) {
      // Input buffer during post-impact follow-through so rapid taps never feel dropped!
      if (this.hammer.hitDone) this.bufferedTapUntil = performance.now() + 220;
      return { ok: false, reason: 'busy' };
    }
    const S = this.getState();
    const w = getForgeWeapon(S);
    if (!w) return { ok: false, reason: 'no_weapon' };
    if ((w.lv || 0) >= MAX_COMPACT_ENHANCE_LV) return { ok: false, reason: 'max' };
    const baseCost = calcEnhanceCost(w.lv, S.anvilLv || 1);
    const pDisc = getPatronBonus(S.patronSpentKrw || 0).forgeGoldDisc || 0;
    const tDisc = calcTemperBonus(S.temperLv || 0).goldDiscPct / 100;
    const cost = (pDisc > 0 || tDisc > 0) ? { ...baseCost, gold: Math.max(10, Math.round(baseCost.gold * (1 - pDisc) * (1 - tDisc))) } : baseCost;
    const missingStones = Math.max(0, cost.stones - S.stones);
    const autoStoneGold = missingStones * 24;
    const totalGoldNeed = cost.gold + autoStoneGold;
    if (S.gold < totalGoldNeed) return { ok: false, reason: 'no_gold', need: totalGoldNeed };

    const elixirNeed = calcElixirCost(w.lv, S.anvilLv || 1);
    if (this.useElixir && w.lv >= 10 && S.elixirs < elixirNeed) {
      return { ok: false, reason: 'no_elixir', need: elixirNeed, have: S.elixirs };
    }
    const usingElixir = this.useElixir && w.lv >= 10 && S.elixirs >= elixirNeed;
    const divineActive = (w.divineLeft || 0) > 0;
    const sac = (S.sacrificeBuff && S.sacrificeBuff.left > 0) ? S.sacrificeBuff : null;
    const odds = calcEnhanceOdds({
      lv: w.lv, pity: S.pity, ember: S.ember, heat: S.forgeHeat || 0,
      useElixir: usingElixir, divineActive, sacrifice: sac,
      hammerLv: S.hammerLv || 1, anvilLv: S.anvilLv || 1,
    });

    // Deduct cost upfront
    S.gold -= totalGoldNeed;
    S.stones = Math.max(0, S.stones - cost.stones);
    if (usingElixir) S.elixirs -= elixirNeed;

    // 5-Way Roll via float-safe pure resolver (guaranteed 0% crack/shatter when Elixir is ON!)
    const roll = Math.random() * 100;
    const kind = resolveEnhanceOutcomeKind(odds, roll, { usingElixir, cracked: !!w.cracked });

    // Record exact odds snapshot for Real vs Theoretical Forge Ledger
    if (!S.forgeLedger || typeof S.forgeLedger !== 'object') S.forgeLedger = createEmptyForgeLedger();
    recordForgeLedgerEntry(S.forgeLedger, odds, kind, { usingElixir });

    const isHighRaw = w.lv >= 15 && !usingElixir && !divineActive;
    const totalDur = isHighRaw ? (w.lv >= 25 ? 1.18 : 1.08) : ((odds.isDanger || divineActive) ? 1.00 : 0.74);
    const hitFrac = isHighRaw ? 0.60 : ((odds.isDanger || divineActive) ? 0.56 : 0.50);
    this.strikeSnapshot = {
      lv: w.lv,
      usingElixir,
      elixirNeed,
      isDivine: divineActive,
      isHighRaw,
      sac: sac ? { ...sac } : null,
      odds: { ...odds },
    };
    this.hammer = {
      active: true, t: 0, dur: totalDur, hitFrac, hitDone: false,
      outcome: {
        kind, oldLv: w.lv, cls: w.cls, wId: w.id,
        usedElixir: usingElixir, elixirSpent: usingElixir ? elixirNeed : 0,
        usedSacrifice: odds.sacActive, wasDivine: divineActive, isHighRaw,
        grantsPure: odds.grantsPure, mode: odds.mode,
      },
    };
    this.lastNarrative = divineActive
      ? '⚡ 신들림 발동!'
      : (usingElixir
        ? `🧿 호신부 보호 (×${elixirNeed})`
        : (odds.sacActive
          ? '🔥 제물 돌파!'
          : (w.cracked ? '⚠️ 금감 주의!' : null)));
    sfx.play('strike', 0.44, divineActive ? 1.06 : (isHighRaw ? 0.72 : 0.80), 60);
    if (isHighRaw) sfx.play('heartbeat', 0.58, 1.0, 260);
    return { ok: true, kind };
  }

  triggerTranscend() {
    if (this.hammer.active) {
      if (this.hammer.hitDone) this.bufferedTapUntil = performance.now() + 220;
      return { ok: false, reason: 'busy' };
    }
    const S = this.getState();
    const w = getForgeWeapon(S);
    if (!w) return { ok: false, reason: 'no_weapon' };
    if ((w.lv || 0) < MAX_COMPACT_ENHANCE_LV) return { ok: false, reason: 'need_lv30' };
    const curStar = Math.max(0, Math.min(MAX_TRANSCEND_STAR, Math.floor(Number(w.transcendStar || 0))));
    if (curStar >= MAX_TRANSCEND_STAR) return { ok: false, reason: 'max_star' };
    const curPity = Math.max(0, Math.min(100, Math.floor(Number(w.transcendPity || 0))));
    const tc = getTranscendStepConfig(curStar, curPity);
    if ((S.gold || 0) < tc.gold) return { ok: false, reason: 'no_gold', need: tc.gold };
    if ((S.stones || 0) < tc.stones) return { ok: false, reason: 'no_stones', need: tc.stones, have: S.stones || 0 };
    if ((S.elixirs || 0) < tc.elixirs) return { ok: false, reason: 'no_elixir', need: tc.elixirs, have: S.elixirs || 0 };

    S.gold -= tc.gold;
    S.stones -= tc.stones;
    S.elixirs -= tc.elixirs;
    const roll = Math.random() * 100;
    const ok = tc.guaranteed || (roll < tc.effSuccPct);
    this.strikeSnapshot = {
      lv: w.lv,
      isTranscend: true,
      curStar,
      nextStar: tc.nextStar,
      effSuccPct: tc.effSuccPct,
    };
    this.hammer = {
      active: true, t: 0, dur: 0.92, hitFrac: 0.56, hitDone: false,
      outcome: {
        isTranscend: true,
        kind: ok ? 'transcend_ok' : 'transcend_fail',
        oldStar: curStar,
        newStar: ok ? tc.nextStar : curStar,
        pityGain: tc.pityGain,
        cls: w.cls,
        wId: w.id,
        usedElixir: true,
        elixirSpent: tc.elixirs,
        oldLv: w.lv,
      },
    };
    this.lastNarrative = `🌟 초월 각인 ★${curStar} → ★${tc.nextStar} 도전!`;
    sfx.play('strike', 0.52, 1.04, 55);
    return { ok: true, kind: ok ? 'transcend_ok' : 'transcend_fail' };
  }

  _finalizeOutcome(out) {
    if (out.isTranscend) {
      const S = this.getState();
      const w = S.weapons.find(x => x.id === out.wId) || getForgeWeapon(S);
      if (!w) return;
      const { cx, strikeX, strikeY, wCy } = this._layoutMetrics();
      this.anvilSquash = 1.0;
      this.anvilFlash = 0.16;
      if (out.kind === 'transcend_ok') {
        w.transcendStar = Math.min(MAX_TRANSCEND_STAR, out.newStar);
        w.transcendPity = 0;
        syncArsenalPeaks(S);
        const tb = calcTranscendBonus(w.transcendStar);
        const isClimax = w.transcendStar === 5 || w.transcendStar === 8 || w.transcendStar >= 10;
        const isMax10 = w.transcendStar >= 10;
        this.hitstop = isClimax ? 0.115 : 0.088;
        this.shake = isClimax ? 1.2 : 0.72;
        this.weaponScale = isClimax ? 1.72 : 1.62;
        this.impactZoom = isClimax ? 1.06 : 1.045;
        this.flash = isClimax ? 0.38 : 0.28;
        this.flashCol = isMax10 ? '#fde047' : (tb.col || '#fde047');
        this.evolutionFlash = isClimax ? 1.0 : 0.9;
        this._spawnVfx('holy_pillar', cx, wCy + 4, isClimax ? 1.4 : 1.25, isClimax ? 0.65 : 0.55);
        this._spawnVfx('thunderclap', cx, wCy, isClimax ? 1.32 : 1.15, isClimax ? 0.65 : 0.55);
        if (isClimax) {
          this._spawnVfx('holy_pillar', cx - 18, wCy + 8, 1.05, 0.58);
          this._spawnVfx('thunderclap', cx + 18, wCy - 6, 1.05, 0.58);
        }
        this.rings.push({ x: cx, y: wCy, r: 16, maxR: isClimax ? 168 : 132, col: tb.col, life: isClimax ? 1.05 : 0.9, maxLife: isClimax ? 1.05 : 0.9, lw: isClimax ? 4.2 : 3.6 });
        this.rings.push({ x: cx, y: wCy, r: 8, maxR: isClimax ? 124 : 94, col: '#fef9c3', life: isClimax ? 0.85 : 0.72, maxLife: isClimax ? 0.85 : 0.72, lw: isClimax ? 2.8 : 2.4 });
        if (isClimax) {
          this.rings.push({ x: cx, y: wCy, r: 4, maxR: 88, col: '#fde047', life: 0.68, maxLife: 0.68, lw: 2.2 });
        }
        this._spawnMoltenFountain(strikeX, strikeY, cx, wCy, isClimax ? 64 : 40, tb.col);
        this.stamp = {
          ...(isMax10 ? { seal: '極' } : (isClimax ? { seal: '覺' } : {})),
          title: isMax10 ? '👑 만고 신기 ★10 MAX 각성!!' : `🌟 초월 각인 ★${w.transcendStar} 성공!!`,
          sub: `${tb.tierLabel} · 공/체 +${tb.statPct}% · 극(極) 슬롯 ${tb.apexSlots}칸`,
          col: isMax10 ? '#fde047' : tb.col, bg: isMax10 ? 'rgba(120,24,18,0.96)' : 'rgba(15,23,42,0.95)', life: isClimax ? 4.0 : 3.4, maxLife: isClimax ? 4.0 : 3.4,
        };
        this.lastNarrative = isMax10 ? '👑 만고 신기 ★10 MAX 각성 달성!' : `🌟 초월 각인 ★${w.transcendStar} 달성! (${tb.tierLabel})`;
        this._vibrate(isClimax ? [30, 35, 55, 35, 70] : [25, 30, 50]);
        sfx.play(isClimax ? 'jackpot' : 'clear', isClimax ? 0.92 : 0.85, isMax10 ? 1.08 : 1.18, 40);
      } else {
        w.transcendPity = Math.min(100, Math.floor(Number(w.transcendPity || 0)) + Number(out.pityGain || 10));
        this.hitstop = 0.048;
        this.shake = 0.26;
        this.weaponScale = 1.12;
        this.flash = 0.10;
        this.flashCol = '#fbbf24';
        this._spawnMoltenFountain(strikeX, strikeY, cx, wCy, 18, '#fbbf24');
        this.rings.push({ x: cx, y: wCy, r: 12, maxR: 72, col: '#38bdf8', life: 0.52, maxLife: 0.52, lw: 2.0 });
        this.stamp = {
          title: `✨ 각인 기운 +${out.pityGain}% (${w.transcendPity}%)`,
          sub: w.transcendPity >= 100 ? '다음 각인 100% 확정 성공! (파괴·하락 0%)' : '파괴·하락 0% · 천장 기운 누적!',
          col: w.transcendPity >= 100 ? '#4ade80' : '#bae6fd', bg: 'rgba(15,23,42,0.92)', life: 2.4, maxLife: 2.4,
        };
        this.lastNarrative = `✨ 각인 기운 ${w.transcendPity}%${w.transcendPity >= 100 ? ' (다음 100% 확정!)' : ''}`;
        this._vibrate([16]);
        sfx.play('ok', 0.56, 0.94, 40);
      }
      this.onAfterEnhance(out);
      return;
    }
    if (out.usedElixir && (out.kind === 'crack' || out.kind === 'shatter')) out.kind = 'fail';
    const S = this.getState();
    const w = S.weapons.find(x => x.id === out.wId) || getForgeWeapon(S);
    if (!w) return;
    const clsLabel = WEAPON_CLASSES[w.cls]?.label || '무기';
    const { cx, strikeX, strikeY, wCy } = this._layoutMetrics();

    // Update Per-Weapon Divine Fever (v9.7.1: prevents +0 dummy charging cheese!) & Sacrifice Buff
    let divineJustIgnited = false;
    if (out.wasDivine) {
      w.divineLeft = Math.max(0, (w.divineLeft || 0) - 1);
    } else {
      w.divineGauge = (w.divineGauge || 0) + calcDivineGain(out.oldLv);
      if (w.divineGauge >= 10) {
        w.divineGauge -= 10;
        w.divineLeft = 2;
        divineJustIgnited = true;
      }
    }
    if (out.usedSacrifice && S.sacrificeBuff && S.sacrificeBuff.left > 0) {
      S.sacrificeBuff.left -= 1;
      if (S.sacrificeBuff.left <= 0) S.sacrificeBuff = null;
    }

    this.anvilSquash = 1.0;
    this.anvilFlash = 0.12;
    this.hitstop = (out.kind === 'great' || out.kind === 'pure' || out.kind === 'downgrade' || out.kind === 'shatter' || out.kind === 'crack')
      ? (out.isHighRaw ? 0.095 : 0.072)
      : (out.isHighRaw ? 0.064 : 0.044);

    if (out.kind === 'great' || out.kind === 'success' || out.kind === 'pure') {
      const isGreat = out.kind === 'great';
      const isRawBonus = out.kind === 'pure' || (isGreat && out.grantsPure);
      const wasCracked = !!w.cracked;
      const prevSlots = getUnlockedRawSlots(out.oldLv);
      w.lv += isGreat ? 2 : 1;
      w.cracked = false; // Success heals any crack!
      const newSlots = getUnlockedRawSlots(w.lv);
      const slotsUnlockedNow = (newSlots > prevSlots) ? newSlots : 0;
      let rawIncreased = false;
      if (isRawBonus) {
        const prevPure = w.pureStars || 0;
        w.pureStars = Math.min(newSlots, prevPure + 1);
        rawIncreased = w.pureStars > prevPure;
      }
      S.maxEnhanceEver = Math.max(S.maxEnhanceEver || 0, w.lv);
      syncArsenalPeaks(S);
      // Unlock 8-stage visual evolution codex & detect newly unlocked appearance!
      if (!S.unlockedVisualTiers || typeof S.unlockedVisualTiers !== 'object') {
        S.unlockedVisualTiers = { hwando: 0, sword: 0, dagger: 0, bow: 0, staff: 0 };
      }
      const prevVisIdx = Number(S.unlockedVisualTiers[w.cls] || 0);
      const newVisIdx = getWeaponTierIndex(w.lv);
      let visualUnlockedLabel = '';
      let visualJustEvolved = false;
      if (newVisIdx > prevVisIdx) {
        S.unlockedVisualTiers[w.cls] = newVisIdx;
        visualUnlockedLabel = ` · ✨ 외형 진화 [${WEAPON_TIER_VISUALS[newVisIdx]?.label}]!`;
        visualJustEvolved = true;
      }
      out.newLv = w.lv;
      S.pity = 0;
      S.forgeHeat = Math.min(3, (S.forgeHeat || 0) + 1);
      if (out.oldLv >= 10 && !out.usedElixir) S.ember = 0;
      if (w.lv >= 10 && !w.makerMark) {
        w.makerMark = S.shatterCount > 0
          ? `${S.shatterCount}번의 파괴를 딛고 벼린 명검`
          : '무패 직작으로 벼린 명검';
      }

      const hmTier = getHammerTier(S.hammerLv || 1);
      const hmCol = (hmTier?.lv >= 2 && /^#[0-9a-fA-F]{6}$/.test(hmTier.col || '')) ? hmTier.col : '#fde047';
      const isMilestone = (isGreat || isRawBonus || visualJustEvolved || w.lv === 3 || w.lv === 6 || w.lv === 10);
      const evoVis = WEAPON_TIER_VISUALS[newVisIdx] || WEAPON_TIER_VISUALS[0];
      this.successStreak = (this.successStreak || 0) + 1;
      const stCount = this.successStreak;
      const pitchSteps = [1.0, 1.06, 1.12, 1.19, 1.26, 1.34];
      const streakPitch = pitchSteps[Math.min(pitchSteps.length - 1, stCount - 1)];
      this.weaponScale = visualJustEvolved ? 1.68 : (isGreat ? 1.54 : (stCount >= 7 ? 1.48 : (isMilestone ? 1.44 : 1.32)));
      this.impactZoom = (visualJustEvolved || isGreat) ? 1.046 : (stCount >= 7 ? 1.042 : (stCount >= 5 ? 1.036 : (stCount >= 3 ? 1.030 : 1.018)));
      this.flash = visualJustEvolved ? 0.28 : (isGreat ? 0.20 : (isRawBonus ? 0.18 : (stCount >= 7 ? 0.19 : (stCount >= 5 ? 0.15 : 0.10))));
      this.flashCol = visualJustEvolved ? (evoVis.col || '#fde047') : (isGreat ? '#ffd56b' : (isRawBonus ? '#fb923c' : (stCount >= 7 ? '#fde047' : hmCol)));
      this.shake = visualJustEvolved ? 3.4 : (isGreat ? 3.0 : (isRawBonus ? 2.6 : Math.min(2.9, 1.5 + Math.max(0, stCount - 1) * 0.22)));
      if (visualJustEvolved) {
        this.evolutionFlash = 0.72;
      }
      this._vibrate((visualJustEvolved || isGreat || divineJustIgnited || stCount >= 7) ? [18, 28, 42] : 14);
      const popLabel = visualJustEvolved
        ? `🔥 외형 진화!`
        : (isGreat
          ? `✨ +2강 대성공!!`
          : (stCount >= 7 ? `👑 ${stCount}연속 전설!!` : (stCount >= 5 ? `⚡ ${stCount}연속 불패!!` : (stCount >= 3 ? `🔥 ${stCount}연속 성공!` : (stCount === 2 ? '2연타!' : '+1')))));
      this.streakPops.push({
        txt: popLabel,
        x: cx,
        y: strikeY - 46,
        vy: stCount >= 7 ? -64 : (stCount >= 5 ? -58 : -52),
        life: stCount >= 5 ? 1.15 : 0.95,
        maxLife: stCount >= 5 ? 1.15 : 0.95,
        col: visualJustEvolved ? (evoVis.core || '#fef08a') : ((isGreat || stCount >= 7) ? '#fde047' : (stCount >= 3 ? '#fb923c' : '#86efac')),
        big: visualJustEvolved || isGreat || stCount >= 3,
      });
      if (this.streakPops.length > 4) this.streakPops.shift();

      if (isGreat || isRawBonus || visualJustEvolved) {
        this.pillar = {
          col: visualJustEvolved ? (evoVis.col || '#22d3ee') : (isGreat ? '#ffd56b' : '#fb923c'),
          core: '#fffbeb',
          w: visualJustEvolved ? 64 : (isGreat ? 58 : 46),
          life: visualJustEvolved ? 0.92 : 0.78,
          decay: visualJustEvolved ? 1.55 : (isGreat ? 1.85 : 2.10),
        };
      }
      // Dual concentric shockwave rings for +2 jump / raw / visual evolution!
      this.rings.push({ x: strikeX, y: strikeY, r: 10, maxR: visualJustEvolved ? 156 : (isGreat ? 140 : 96), col: visualJustEvolved ? (evoVis.col || '#22d3ee') : (hmTier?.lv >= 2 ? hmCol : '#fde68a'), lw: (isGreat || visualJustEvolved) ? 3.2 : 2.2, life: visualJustEvolved ? 0.96 : 0.80 });
      if (isGreat || isRawBonus || visualJustEvolved) {
        this.rings.push({ x: strikeX, y: strikeY, r: 4, maxR: visualJustEvolved ? 112 : 98, col: '#fffbeb', lw: 2.0, life: visualJustEvolved ? 0.76 : 0.62 });
      }

      this._spawnVfx('hit_spark', strikeX, strikeY, (isGreat || visualJustEvolved) ? 0.96 : 0.78, (isGreat || visualJustEvolved) ? 0.48 : 0.34);
      if (isGreat || isRawBonus || visualJustEvolved) {
        this._spawnVfx('flame_pillar', cx, strikeY + 18, visualJustEvolved ? 1.24 : (isGreat ? 1.12 : 0.95), 0.44);
      }
      if (isGreat || visualJustEvolved) {
        this._spawnVfx('star_fall', cx, wCy + 24, visualJustEvolved ? 1.08 : 0.95, 0.68);
      }
      const bonusStreakSparks = Math.min(16, Math.max(0, stCount - 1) * 4);
      this._spawnMoltenFountain(strikeX, strikeY, cx, wCy, ((isGreat || visualJustEvolved) ? 56 : (isRawBonus ? 38 : 24)) + bonusStreakSparks, this.flashCol);

      const healTxt = wasCracked ? ' · 🩹 금감 봉합!' : '';
      const unlockTxt = (slotsUnlockedNow > 0 ? ` · 🔓 🔥깡강 ${slotsUnlockedNow}칸 해금!` : '') + visualUnlockedLabel;
      const divTxt = divineJustIgnited ? ' · ⚡ 신들림 2타 발동!!' : (S.forgeHeat >= 2 ? ` · 🔥화로 +${S.forgeHeat * 2}%p` : '');
      const rc = Math.min(newSlots, w.pureStars || 0);
      if (visualJustEvolved && !isGreat && !isRawBonus) {
        this.stamp = {
          seal: '進化',
          title: `✨ 외형 진화! [${evoVis.label}] (+${w.lv} ${clsLabel})`,
          sub: `${evoVis.desc} · 도감·외형 단조 해금 완료!${healTxt}${divTxt}`,
          col: evoVis.core || '#fef08a', bg: 'rgba(15,34,58,0.96)', life: 3.3, maxLife: 3.3,
        };
        sfx.play('jackpot', 0.86, 1.06, 40);
      } else if (isGreat) {
        this.stamp = {
          seal: '大吉',
          title: `🌟 깡강 +2강 한방 점프!! (+${w.lv} ${clsLabel})`,
          sub: `${isRawBonus ? (rawIncreased ? `🔥 깡강 +${rc}/${newSlots} (영구 공·체 +${rc * RAW_STAT_PCT_PER}% · 치명 +${(rc * RAW_CRIT_PCT_PER).toFixed(1)}%)` : `구간 각인 ${rc}/${newSlots} 완료 (🌟+2강 점프!)`) : '초월 담금질 대박!'}${unlockTxt}${healTxt}${divTxt}`,
          col: '#ffd56b', bg: 'rgba(136,28,20,0.96)', life: 3.1, maxLife: 3.1,
        };
        sfx.play('jackpot', 0.88, 1.02, 40);
      } else if (isRawBonus) {
        this.stamp = {
          title: rawIncreased ? `🔥 [깡강 +${rc}/${newSlots}] +${w.lv} ${clsLabel} 성공!!` : `✨ +${w.lv} ${clsLabel} 강화 성공!`,
          sub: `${rawIncreased ? `영구 공·체 +${rc * RAW_STAT_PCT_PER}% · 치명 +${(rc * RAW_CRIT_PCT_PER).toFixed(1)}% 누적!` : `구간 각인 ${rc}/${newSlots} 완료 (레벨 상승!)`}${unlockTxt}${healTxt}${divTxt}`,
          col: '#fde047', bg: 'rgba(124,45,18,0.95)', life: 2.9, maxLife: 2.9,
        };
        sfx.play('pure', 0.84, 1.04, 40);
      } else {
        this.stamp = {
          title: wasCracked ? `🩹 균열 봉합! +${w.lv} ${clsLabel} 성공!` : `✨ +${w.lv} ${clsLabel} 강화 성공!`,
          sub: (out.usedElixir
            ? `🧿 호신부 안전 등반 완료!${unlockTxt || ' (+2강·깡강❌)'}`
            : (out.usedSacrifice
              ? `🔥 제물 벽 돌파 성공!${unlockTxt || ' (+2강·깡강❌)'}`
              : (w.lv === 10 ? '🏅 +10강 돌파! 깡강 2칸 해금!' : `공격력 · 체력 상승!${unlockTxt}`))) + divTxt,
          col: '#4ade80', bg: 'rgba(14,42,30,0.94)', life: 2.4, maxLife: 2.4,
        };
        sfx.play('ok', 0.80, isMilestone ? Math.max(1.08, streakPitch) : streakPitch, 40);
      }
      this.lastNarrative = divineJustIgnited ? '⚡ 신들림 발동! (2타 대성공 UP)' : null;
    } else if (out.kind === 'fail') {
      this.successStreak = 0;
      out.newLv = w.lv;
      if (out.oldLv < 10) S.pity = Math.min(100, (S.pity || 0) + 35);
      S.forgeHeat = 0;
      this.weaponScale = 0.86;
      this.flash = 0.08;
      this.flashCol = '#7dd3fc';
      this.shake = 1.6;
      this.rings.push({ x: strikeX, y: strikeY, r: 10, maxR: 84, col: '#7dd3fc', lw: 2.2, life: 0.78 });
      this._spawnVfx('hit_spark', strikeX, strikeY, 0.78, 0.34);
      this._spawnMoltenFountain(strikeX, strikeY, cx, wCy, 18, '#7dd3fc');
      const divTxt = divineJustIgnited ? ' · ⚡ 신들림 발동!!' : '';
      this.stamp = {
        title: out.usedElixir ? `🧿 호신부 보호 발동! (+${w.lv} 무사 유지)` : `🛡️ +${w.lv} ${clsLabel} 유지 (무사 생존!)`,
        sub: out.usedElixir
          ? `파괴 0% 완벽 방어! (호신부 ×${out.elixirSpent} 소모)${divTxt}`
          : (out.oldLv < 10 ? `천장 기운 +35% (${S.pity}% / 100%)${divTxt}` : `⚡ 신들림/제물 방어로 파괴를 비껴갔다!${divTxt}`),
        col: '#7dd3fc', bg: 'rgba(15,28,48,0.94)', life: 2.4, maxLife: 2.4,
      };
      this.lastNarrative = divineJustIgnited
        ? '⚡ 신들림 발동! (2타 대성공 UP)'
        : (out.usedElixir ? '🧿 호신부 결계가 무기를 완벽히 지켜냈다!' : `🛡️ 쇳물이 잠시 식었지만 무기는 무사하다.`);
      sfx.play('fail', 0.65, 1.0, 50);
    } else if (out.kind === 'downgrade') {
      this.successStreak = 0;
      // 🧪 Elixir saved weapon from destruction, but level dropped -1 (never below +10/+15/+20/+30..+100+ safe lines!)
      const floorLine = getElixirSafeFloor(out.oldLv);
      w.lv = Math.max(floorLine, w.lv - 1);
      out.newLv = w.lv;
      S.forgeHeat = 0;
      this.weaponScale = 0.80;
      this.flash = 0.12;
      this.flashCol = '#fb923c';
      this.shake = 2.4;
      this.rings.push({ x: strikeX, y: strikeY, r: 10, maxR: 96, col: '#fb923c', lw: 2.4, life: 0.80 });
      this._spawnVfx('hit_spark', strikeX, strikeY, 0.86, 0.34);
      this._spawnMoltenFountain(strikeX, strikeY, cx, wCy, 24, '#fb923c');
      const divTxt = divineJustIgnited ? ' · ⚡ 신들림 발동!' : '';
      this.stamp = {
        title: `📉 +${out.oldLv} → +${w.lv} 하락! (💥파괴 방어!)`,
        sub: `🧿 호신부 ×${out.elixirSpent}이 파괴를 막고 1단계만 내려갔습니다!${divTxt}`,
        col: '#fdba74', bg: 'rgba(92,32,12,0.95)', life: 2.6, maxLife: 2.6,
      };
      this.lastNarrative = `📉 아쉽다! 호신부가 파괴는 막았지만 +${w.lv}강으로 한 단계 내려갔다… 다시 올리자!`;
      sfx.play('fail', 0.72, 0.84, 50);
    } else if (out.kind === 'crack') {
      this.successStreak = 0;
      this.impactZoom = 1.038;
      this._vibrate([35, 25, 45]);
      // ⚠️ FORGETAX 1-TIME DESTROY GRACE: Survives as CRACKED!
      w.cracked = true;
      out.newLv = w.lv;
      S.forgeHeat = 0;
      this.weaponScale = 0.84;
      this.flash = 0.16;
      this.flashCol = '#f97316';
      this.shake = 2.8;
      this.pillar = { col: '#ea580c', core: '#fed7aa', w: 38, life: 0.72, decay: 2.4 };
      this.rings.push({ x: strikeX, y: strikeY, r: 12, maxR: 118, col: '#fb923c', lw: 2.6, life: 0.85 });
      this._spawnVfx('hit_spark', strikeX, strikeY, 0.96, 0.34);
      this._spawnMoltenFountain(strikeX, strikeY, cx, wCy, 30, '#fb923c');
      this.stamp = {
        title: `⚠️ [금감!] +${w.lv} ${clsLabel} 첫 파괴 생존!!`,
        sub: `금이 갔지만 살아남았다! 성공 시 봉합 · 다음 파괴 시 소멸!`,
        col: '#fdba74', bg: 'rgba(124,45,18,0.96)', life: 3.4, maxLife: 3.4,
      };
      this.lastNarrative = `⚠️ 무기에 붉은 금이 쩍 갔다! 여기서 멈춰 랭킹을 지킬까, 신들림으로 봉합할까?!`;
      sfx.play('crack', 0.88, 1.0, 40);
    } else if (out.kind === 'shatter') {
      this.successStreak = 0;
      this.impactZoom = 1.042;
      this._vibrate([35, 25, 45]);
      const bmPerk = getBlackMarketPerk(w?.bmPerk);
      const gain = +(calcShatterEmberGain(out.oldLv) * (bmPerk?.emberMult || 1.0)).toFixed(1);
      S.ember = +(Math.min(20, (S.ember || 0) + gain)).toFixed(1);
      S.forgeHeat = 0;
      S.shatterCount = (S.shatterCount || 0) + 1;
      // Record destruction legacy in Shard Hall (파편 전당)!
      if (!S.shardHall || typeof S.shardHall !== 'object') {
        S.shardHall = { totalShatters: 0, maxShatterLv: 0, milestones: {}, recent: [] };
      }
      const prevShBon = calcShardHallBonus(S.shardHall);
      S.shardHall.totalShatters = Number(S.shardHall.totalShatters || 0) + 1;
      S.shardHall.maxShatterLv = Math.max(Number(S.shardHall.maxShatterLv || 0), out.oldLv);
      if (!S.shardHall.milestones || typeof S.shardHall.milestones !== 'object') S.shardHall.milestones = {};
      let newMsHit = null;
      for (const m of SHARD_HALL_MILESTONES) {
        if (out.oldLv >= m.lv && !S.shardHall.milestones[m.id]) {
          S.shardHall.milestones[m.id] = true;
          newMsHit = m;
        }
      }
      S.shardHall.recent = [{ cls: out.cls, lv: out.oldLv, ts: Date.now() }, ...(Array.isArray(S.shardHall.recent) ? S.shardHall.recent : [])].slice(0, 6);
      const nextShBon = calcShardHallBonus(S.shardHall);
      const shMsg = nextShBon.atkPct > prevShBon.atkPct
        ? ` · 💎 파편 전당 각인! 영구 공 +${nextShBon.atkPct}% 유산 획득!`
        : ` · 💎 파편 전당 누적 ${nextShBon.totalShatters}회 (영구 공 +${nextShBon.atkPct}%)`;
      const salvage = rollShatterSalvage(out.oldLv);
      const wasEq = (S.equippedId === w.id);
      const idx = S.weapons.findIndex(x => x.id === w.id);
      if (idx >= 0) S.weapons.splice(idx, 1);

      let replacement = null;
      if (salvage.kind === 'phoenix') {
        replacement = makeWeapon(out.cls, salvage.phoenixLv, 0);
        S.weapons.push(replacement);
      } else {
        replacement = S.weapons.find(x => x.cls === out.cls && x.lv === 0 && !isWeaponEquipped(S, x.id));
        if (!replacement) {
          replacement = makeWeapon(out.cls, 0, 0);
          S.weapons.push(replacement);
        }
        if (salvage.kind === 'elixir') {
          S.elixirs = (S.elixirs || 0) + salvage.elixirCount;
        } else {
          S.gold = (S.gold || 0) + salvage.scrapGold;
          S.stones = (S.stones || 0) + salvage.scrapStones;
        }
      }
      if (wasEq) S.equippedId = replacement.id;
      S.forgeTargetId = replacement.id;
      out.newLv = replacement?.lv || 0;

      this.weaponScale = salvage.kind === 'phoenix' ? 1.08 : 0.80;
      this.flash = 0.22;
      this.flashCol = salvage.kind === 'phoenix' ? '#fb923c' : (salvage.kind === 'elixir' ? '#2dd4bf' : '#fb7185');
      this.shake = salvage.kind === 'phoenix' ? 2.8 : 3.2;
      this.pillar = salvage.kind === 'phoenix'
        ? { col: '#fb923c', core: '#fde68a', w: 46, life: 0.80, decay: 2.1 }
        : { col: '#f43f5e', core: '#fda4af', w: 42, life: 0.78, decay: 2.2 };
      this.rings.push({ x: strikeX, y: strikeY, r: 12, maxR: 126, col: this.flashCol, lw: 2.6, life: 0.88 });
      // Spawn 6 flying weapon shards bursting outward -> curving up into Shard Hall (파편 전당)!
      this._spawnShatterShards(cx, wCy, this.flashCol);
      if (salvage.kind === 'phoenix') {
        this._spawnVfx('flame_pillar', cx, strikeY + 14, 1.15, 0.42);
        this._spawnMoltenFountain(strikeX, strikeY, cx, wCy, 38, '#fb923c');
        this.stamp = {
          title: `🔥 불사조 잔재!! +${salvage.phoenixLv} ${clsLabel} 부활!!`,
          sub: `파괴됐지만 영구 유산이 남았다!${shMsg}`,
          col: '#fef08a', bg: 'rgba(124,45,18,0.96)', life: 3.9, maxLife: 3.9,
        };
        this.lastNarrative = `🔥 기적이다! +${out.oldLv}강 파괴 잿더미에서 +${salvage.phoenixLv}강 부활!${shMsg}`;
        sfx.play('pure', 0.84, 0.94, 40);
      } else if (salvage.kind === 'elixir') {
        this._spawnVfx('small_explosion', cx, wCy, 1.15, 0.45);
        this._spawnMoltenFountain(strikeX, strikeY, cx, wCy, 34, '#2dd4bf');
        this.stamp = {
          title: `💥 +${out.oldLv} 파괴 → 🧿 호신부 +${salvage.elixirCount} 회수!`,
          sub: `파괴됐지만 영구 유산이 남았다!${shMsg}`,
          col: '#99f6e4', bg: 'rgba(15,48,48,0.96)', life: 3.8, maxLife: 3.8,
        };
        this.lastNarrative = `🧿 파괴됐지만 호신부 ×${salvage.elixirCount} 응축!${shMsg}`;
        sfx.play('ok', 0.78, 0.92, 40);
      } else {
        this._spawnVfx('small_explosion', cx, wCy, 1.25, 0.45);
        this._spawnMoltenFountain(strikeX, strikeY, cx, wCy, 36, '#fb7185');
        this.stamp = {
          title: `💥 +${out.oldLv} 파괴 → 🪙+${fmtNum(salvage.scrapGold)}G · 🪨+${salvage.scrapStones}`,
          sub: `파괴됐지만 영구 유산이 남았다!${shMsg}`,
          col: '#fda4af', bg: 'rgba(69,10,20,0.96)', life: 3.8, maxLife: 3.8,
        };
        this.lastNarrative = `💥 +${out.oldLv}강 파괴됐지만 영구 유산이 남았다!${shMsg}`;
        sfx.play('shatter', 0.82, 1.0, 50);
      }
    }
    this.onAfterEnhance(out);
  }

  _spawnShatterShards(cx, wy, col) {
    const tx = this.w - 38;
    const ty = Math.max(54, this.h * 0.24);
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI * 2 * i) / 6 + (Math.random() - 0.5) * 0.4;
      const dist = 54 + Math.random() * 44;
      this.shatterShards.push({
        sx: cx, sy: wy,
        bx: cx + Math.cos(ang) * dist,
        by: wy + Math.sin(ang) * dist - 14,
        tx, ty,
        x: cx, y: wy,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() > 0.5 ? 1 : -1) * (5 + Math.random() * 5),
        t: 0,
        dur: 0.92 + i * 0.06,
        col: i % 2 === 0 ? '#fde047' : col,
        trail: [],
      });
    }
  }

  _spawnMoltenFountain(ax, ay, wx, wy, count, col) {
    const floorY = this.h - 14;
    for (let i = 0; i < count; i++) {
      const fromAnvil = i < count * 0.65;
      const sx = fromAnvil ? ax + (Math.random() - 0.5) * 28 : wx + (Math.random() - 0.5) * 18;
      const sy = fromAnvil ? ay + (Math.random() - 0.5) * 10 : wy + (Math.random() - 0.5) * 26;
      // Anvil sparks spray fiercely upward & outward like real hammered molten iron!
      const ang = fromAnvil
        ? (-Math.PI * 0.10 - Math.random() * Math.PI * 0.80)
        : (Math.random() * Math.PI * 2);
      const sp = fromAnvil ? (150 + Math.random() * 290) : (110 + Math.random() * 220);
      this.particles.push({
        x: sx, y: sy, px: sx, py: sy,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - (fromAnvil ? 85 : 30),
        floorY,
        w: 2.2 + Math.random() * 2.2,
        col: i % 3 === 0 ? '#fde68a' : (i % 3 === 1 ? '#fbbf24' : col),
        life: 0.45 + Math.random() * 0.42,
        maxLife: 0.87,
      });
    }
  }

  update(dt, ts) {
    const S = this.getState();

    // Always decay shake & advance smooth sine trauma phase in real time even during hitstop!
    this.shakePhase = (this.shakePhase || 0) + dt * 32;
    if (S.cfg?.shake === false) {
      this.shake = 0;
      this.impactZoom = 1;
    } else {
      this.shake = this.shake > 0.08 ? this.shake * Math.pow(0.015, dt) : 0;
      this.impactZoom = Math.abs(this.impactZoom - 1) < 0.0005 ? 1 : this.impactZoom + (1 - this.impactZoom) * Math.min(1, dt * 13);
    }

    // Brief 45ms tactile hitstop right at hammer contact for explosive metallic weight!
    if (this.hitstop > 0) {
      this.hitstop = Math.max(0, this.hitstop - dt);
      this._render(ts);
      return;
    }

    // 2-Beat Hammer Wind-Up -> Direct Anvil Slam!
    if (this.hammer.active) {
      this.hammer.t += dt;
      const hitAt = this.hammer.dur * (this.hammer.hitFrac || 0.50);
      if (!this.hammer.hitDone && this.hammer.t >= hitAt) {
        this.hammer.hitDone = true;
        sfx.play('strike', 0.88, 1.12, 20);
        this._finalizeOutcome(this.hammer.outcome);
      }
      if (this.hammer.t >= this.hammer.dur) {
        const fireBuffered = performance.now() <= this.bufferedTapUntil;
        this.bufferedTapUntil = 0;
        this.hammer.active = false;
        this.strikeSnapshot = null;
        this.onAfterEnhance({ kind: 'anim_done', fireBuffered });
      }
    }

    for (let i = this.streakPops.length - 1; i >= 0; i--) {
      const sp = this.streakPops[i];
      sp.y += sp.vy * dt;
      sp.vy *= Math.pow(0.25, dt);
      sp.life -= dt;
      if (sp.life <= 0) this.streakPops.splice(i, 1);
    }

    this.weaponScale += (1 - this.weaponScale) * Math.min(1, dt * 11);
    this.anvilSquash = Math.max(0, this.anvilSquash - dt * 6.5);
    this.anvilFlash = Math.max(0, this.anvilFlash - dt * 5.2);
    this.flash = Math.max(0, this.flash - dt * 4.0);
    this.evolutionFlash = Math.max(0, this.evolutionFlash - dt * 1.45);
    for (let i = this.shatterShards.length - 1; i >= 0; i--) {
      const sh = this.shatterShards[i];
      sh.t += dt;
      sh.rot += sh.vRot * dt;
      const u = Math.min(1, sh.t / sh.dur);
      if (u < 0.38) {
        const e = 1 - Math.pow(1 - u / 0.38, 2);
        sh.x = sh.sx + (sh.bx - sh.sx) * e;
        sh.y = sh.sy + (sh.by - sh.sy) * e;
      } else {
        const e = Math.pow((u - 0.38) / 0.62, 2);
        sh.x = sh.bx + (sh.tx - sh.bx) * e;
        sh.y = sh.by + (sh.ty - sh.by) * e - Math.sin((u - 0.38) / 0.62 * Math.PI) * 28;
      }
      sh.trail.push({ x: sh.x, y: sh.y });
      if (sh.trail.length > 6) sh.trail.shift();
      if (sh.t >= sh.dur) this.shatterShards.splice(i, 1);
    }
    const targetTension = (this.hammer.active && !this.hammer.hitDone && this.strikeSnapshot?.isHighRaw) ? 0.14 : 0;
    this.tensionAlpha += (targetTension - this.tensionAlpha) * Math.min(1, dt * 8);

    if (this.pillar) {
      this.pillar.life -= dt * this.pillar.decay;
      if (this.pillar.life <= 0) this.pillar = null;
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const rg = this.rings[i];
      rg.r += (rg.maxR - rg.r) * Math.min(1, dt * 12);
      rg.life -= dt * 2.6;
      if (rg.life <= 0) this.rings.splice(i, 1);
    }

    for (let i = this.vfxList.length - 1; i >= 0; i--) {
      const v = this.vfxList[i];
      v.t += dt;
      const m = VFX_META[v.key];
      const maxF = m ? (m.defaultEnd || m.count) : 0;
      if (!m || v.t * m.fps >= maxF) this.vfxList.splice(i, 1);
    }

    if (this.stamp) {
      this.stamp.life -= dt;
      if (this.stamp.life <= 0) this.stamp = null;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.px = p.x; p.py = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 520 * dt;
      // Bounce crisp sparks off the workshop stone floor!
      if (p.y > p.floorY && p.vy > 0) {
        p.y = p.floorY;
        p.vy *= -0.42;
        p.vx *= 0.72;
      }
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    this._render(ts);
  }

  _render(ts) {
    const ctx = this.ctx, S = this.getState();
    const { W, H, cx, anvilBottom, anvSz, anvilTop, strikeX, strikeY, wCy, safeTop, safeBot, availH, isSplitLandscape } = this._layoutMetrics();
    const tMag = (S.cfg?.shake !== false && this.shake > 0.08) ? Math.min(6.5, this.shake * 1.15) : 0;
    const sp = this.shakePhase || 0;
    const sx = tMag * (Math.sin(sp * 1.7) * 0.65 + Math.sin(sp * 2.9) * 0.35);
    const sy = tMag * 0.72 * (Math.cos(sp * 2.1) * 0.65 + Math.sin(sp * 3.3) * 0.35);
    const iz = (S.cfg?.shake !== false && this.impactZoom > 1.0005) ? this.impactZoom : 1;
    ctx.setTransform(this.dpr * iz, 0, 0, this.dpr * iz, (sx + W * (1 - iz) * 0.5) * this.dpr, (sy + H * (1 - iz) * 0.5) * this.dpr);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';
    ctx.clearRect(-32, -32, W + 64, H + 64);

    // 1. Cached Static Moonlight Hanok Forge Interior + Framing Vignette + Window Moonlight
    const bgImg = ART.forgeBg || ART.bg;
    const wHeat = getForgeWeapon(S);
    const wHeatLv = wHeat?.lv || 0;
    const isDivine = (wHeat?.divineLeft || 0) > 0;
    const tierHeat = Math.min(1, wHeatLv / 20);
    const cacheKey = `${W}x${H}@${this.dpr}|${bgImg?.src || 'none'}|${ART.forgeBg ? 1 : 0}|${isDivine ? 1 : 0}`;
    if (!this._bgCache || this._bgCacheKey !== cacheKey) {
      if (!this._bgCache) this._bgCache = document.createElement('canvas');
      this._bgCache.width = Math.max(1, Math.round(W * this.dpr));
      this._bgCache.height = Math.max(1, Math.round(H * this.dpr));
      const bctx = this._bgCache.getContext('2d');
      bctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      bctx.imageSmoothingEnabled = true;
      let bgRect = null;
      if (bgImg) bgRect = drawCover(bctx, bgImg, W, H, ART.forgeBg ? 0.25 : 0.5);
      else { bctx.fillStyle = '#181a2c'; bctx.fillRect(0, 0, W, H); }
      const vig = bctx.createLinearGradient(0, 0, 0, H);
      vig.addColorStop(0, 'rgba(10,12,26,0.40)');
      vig.addColorStop(0.22, 'rgba(14,16,30,0.03)');
      vig.addColorStop(0.80, 'rgba(12,10,22,0.08)');
      vig.addColorStop(1, 'rgba(10,10,20,0.48)');
      bctx.fillStyle = vig; bctx.fillRect(0, 0, W, H);
      if (ART.forgeBg && bgRect) {
        const moonX = bgRect.dx + bgRect.dw * 0.50;
        const moonY = bgRect.dy + bgRect.dh * 0.27;
        bctx.save();
        bctx.globalCompositeOperation = 'screen';
        const mg = bctx.createRadialGradient(moonX, moonY, 8, moonX, moonY + 54, 150);
        mg.addColorStop(0, isDivine ? 'rgba(251,191,36,0.26)' : 'rgba(186,230,253,0.16)');
        mg.addColorStop(0.55, 'rgba(230,180,80,0.08)');
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        bctx.fillStyle = mg;
        bctx.beginPath(); bctx.arc(moonX, moonY + 26, 150, 0, Math.PI * 2); bctx.fill();
        bctx.restore();
      }
      this._bgRect = bgRect;
      this._bgCacheKey = cacheKey;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this._bgCache, 0, 0, W, H);
    ctx.imageSmoothingEnabled = true;

    // 1B. Living Workshop Atmosphere (Pre-baked Hearth Firelight Sprite + Rising Embers)
    const bgRect = this._bgRect;
    const isWindup = this.hammer.active && !this.hammer.hitDone;
    const windProg = isWindup ? Math.min(1, this.hammer.t / (this.hammer.dur * (this.hammer.hitFrac || 0.50))) : 0;
    if (ART.forgeBg && bgRect) {
      if (!this._hearthGlow) {
        this._hearthGlow = document.createElement('canvas');
        this._hearthGlow.width = 128;
        this._hearthGlow.height = 128;
        const hctx = this._hearthGlow.getContext('2d');
        const hg = hctx.createRadialGradient(64, 64, 4, 64, 64, 64);
        hg.addColorStop(0, 'rgba(254,215,102,0.42)');
        hg.addColorStop(0.45, 'rgba(249,115,22,0.20)');
        hg.addColorStop(1, 'rgba(0,0,0,0)');
        hctx.fillStyle = hg;
        hctx.fillRect(0, 0, 128, 128);
      }
      const pulse = 0.5 + 0.5 * Math.sin(ts * 0.0055);
      const fireX = bgRect.dx + bgRect.dw * 0.19;
      const fireY = bgRect.dy + bgRect.dh * 0.49;
      const fRad = 82 + pulse * 12 + tierHeat * 28;
      ctx.save();
      ctx.globalAlpha = Math.min(1, 0.72 + pulse * 0.28 + tierHeat * 0.12);
      ctx.drawImage(this._hearthGlow, fireX - fRad, fireY - fRad, fRad * 2, fRad * 2);
      ctx.restore();

      // Gentle rising hearth embers (scales with weapon enhancement heat!)
      const emberN = 7 + Math.round(tierHeat * 5);
      for (let i = 0; i < emberN; i++) {
        const phase = ((ts * 0.00038 * (0.75 + (i % 3) * 0.22) + i * 0.17) % 1);
        const ex = fireX - 10 + ((i * 19) % 28) + Math.sin(ts * 0.003 + i * 2.1) * 10;
        const ey = fireY - phase * (92 + tierHeat * 34);
        const alpha = Math.sin(phase * Math.PI) * 0.85;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#fb923c';
        ctx.fillRect(Math.round(ex), Math.round(ey), 2.5, 2.5);
        ctx.restore();
      }
    }

    // 1C. High-Risk Suspense Windup Tension Vignette (smooth ramp, zero snap-off!)
    if (this.tensionAlpha > 0.005) {
      const vg2 = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.22, W * 0.5, H * 0.5, W * 0.72);
      vg2.addColorStop(0, 'rgba(0,0,0,0)');
      vg2.addColorStop(1, wHeat?.cracked ? `rgba(185,28,28,${this.tensionAlpha.toFixed(3)})` : `rgba(12,6,26,${this.tensionAlpha.toFixed(3)})`);
      ctx.fillStyle = vg2; ctx.fillRect(0, 0, W, H);
    }

    // 2. Drifting Pink Cherry-Blossom Petals
    for (let i = 0; i < 5; i++) {
      const px = ((W - ((ts * 0.018 * (0.7 + (i % 3) * 0.25) + i * 71) % (W + 36))) + W + 36) % (W + 36) - 18;
      const py = ((ts * 0.011 * (0.65 + (i % 2) * 0.35) + i * 87) % (H - 50)) + 24;
      ctx.save(); ctx.translate(px, py); ctx.rotate(ts * 0.002 + i * 1.3);
      ctx.globalAlpha = 0.52; ctx.fillStyle = '#fbcfe8';
      ctx.beginPath(); ctx.ellipse(0, 0, 3.4, 1.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 3. Soft Warm Anvil -> Weapon Forge Light Pillar (Major Events Only, Zero Strobe!)
    if (this.pillar) {
      const pl = this.pillar;
      const a = Math.max(0, Math.min(1, pl.life));
      const pw = pl.w * (0.55 + a * 0.55);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const pg = ctx.createLinearGradient(cx, strikeY + 12, cx, Math.max(24, wCy - 115));
      pg.addColorStop(0, pl.core || '#fde68a');
      pg.addColorStop(0.35, pl.col || '#fde047');
      pg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = a * 0.16;
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(cx - pw * 0.50, strikeY + 10);
      ctx.lineTo(cx + pw * 0.50, strikeY + 10);
      ctx.lineTo(cx + pw * 0.85, Math.max(20, wCy - 115));
      ctx.lineTo(cx - pw * 0.85, Math.max(20, wCy - 115));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 3B. Wind-Up Converging Molten Energy Motes (Pulling Heat Into the Anvil!)
    if (isWindup) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      if (this.strikeSnapshot?.isHighRaw) {
        const ringR = Math.max(8, (1 - windProg) * 52 + 8);
        ctx.strokeStyle = windProg > 0.7 ? '#fde047' : '#fb923c';
        ctx.lineWidth = 2.0 + windProg * 1.4;
        ctx.globalAlpha = Math.min(0.88, 0.28 + windProg * 0.62);
        ctx.beginPath();
        ctx.ellipse(strikeX, strikeY, ringR, Math.round(ringR * 0.62), 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2 + ts * 0.004;
        const dist = (1 - windProg) * 84 + 8;
        const mx = strikeX + Math.cos(ang) * dist;
        const my = strikeY + Math.sin(ang) * dist * 0.62 - windProg * 14;
        ctx.globalAlpha = Math.min(1, windProg * 1.4) * 0.85;
        ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#fb923c';
        ctx.beginPath(); ctx.arc(mx, my, 2.2 + windProg * 2.0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // 4. Upgraded Anvil Moonlight Hearth Ring + HD-2D Pixel Rune Anvil (Evolves visually with Anvil Lv.1~5!)
    const at = getAnvilTier(S.anvilLv || 1);
    ctx.save();
    const ringGrad = ctx.createRadialGradient(cx, anvilBottom - 10, 12, cx, anvilBottom - 10, anvSz * (0.98 + (at.lv - 1) * 0.06));
    ringGrad.addColorStop(0, this.anvilFlash > 0.05 ? 'rgba(251,191,36,0.20)' : (isWindup ? 'rgba(251,191,36,0.18)' : at.auraRgba));
    ringGrad.addColorStop(0.65, at.lv >= 4 ? 'rgba(56,189,248,0.14)' : 'rgba(56,189,248,0.08)');
    ringGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ringGrad;
    ctx.beginPath(); ctx.ellipse(cx, anvilBottom - 8, anvSz * (0.98 + (at.lv - 1) * 0.06), anvSz * 0.26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    const w = getForgeWeapon(S);
    const _realTIdx = w ? getWeaponTierIndex(w.lv) : 0;
    const _tmog = w ? S.transmogTierByCls?.[w.cls] : null;
    const _maxUnl = w ? Math.max(_realTIdx, Number(S.unlockedVisualTiers?.[w.cls] || 0)) : 0;
    const _effTIdx = (typeof _tmog === 'number' && _tmog >= 0 && _tmog <= _maxUnl) ? _tmog : _realTIdx;
    const _auraLv = (WEAPON_TIER_VISUALS[_effTIdx]?.minLv ?? (w?.lv || 0));
    if (w && Math.max(w.lv || 0, _auraLv) >= 6) {
      drawWuxiaInkAura(ctx, cx, anvilBottom - 10, _auraLv, ts);
    }

    ctx.fillStyle = 'rgba(0,0,0,0.50)';
    ctx.beginPath(); ctx.ellipse(cx, anvilBottom - 2, Math.round(anvSz * 0.46), Math.round(anvSz * 0.09), 0, 0, Math.PI * 2); ctx.fill();
    if (ART.anvil) {
      const sq = this.anvilSquash;
      const scX = 1 + sq * 0.13;
      const scY = 1 - sq * 0.13;
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.translate(Math.round(cx), Math.round(anvilBottom));
      ctx.scale(scX, scY);
      ctx.drawImage(ART.anvil, Math.round(-anvSz / 2), Math.round(anvilTop - anvilBottom), anvSz, anvSz);
      ctx.restore();
    }

    // 5. Dedicated 4-Pose Moonlight Blacksmith Hero (Hammer Head Lands Squarely on Top-Center Anvil Face!)
    const wLv = w?.lv || 0;
    let forgePoseKey = wLv >= 10 ? 'idle1' : 'idle0';
    let lungeX = 0;
    let breath = Math.sin(ts * 0.0036) * 1.8;
    if (this.hammer.active) {
      const hf = this.hammer.hitFrac || 0.50;
      const u = this.hammer.t / this.hammer.dur;
      breath = 0;
      if (u < hf * 0.86) {
        forgePoseKey = 'windup';
        const wu = u / (hf * 0.86);
        lungeX = -8 * Math.sin(wu * Math.PI * 0.5);
      } else if (u < hf) {
        forgePoseKey = 'slam';
        const su = (u - hf * 0.86) / (hf * 0.14);
        lungeX = -8 + su * 46;
      } else {
        forgePoseKey = 'slam';
        const ru = (u - hf) / (1 - hf);
        // Hold peak anvil contact squarely over strikeX for first 45% of follow-through, then smoothly recover
        lungeX = ru < 0.45 ? 38 : 38 * (1 - ((ru - 0.45) / 0.55) * 0.82);
      }
    }
    const eqHeroCls = getEquippedWeapon(S)?.cls || w?.cls || 'hwando';
    const heroForgeSet = ART.forgeHeroPoses?.[eqHeroCls] || ART.forgePoses;
    const forgeSpr = heroForgeSet?.[forgePoseKey] || heroForgeSet?.idle0 || ART.forgePoses?.[forgePoseKey] || ART.forgePoses?.idle0 || getEntityFrame(getActiveHeroKey(S), 0);
    const sideDist = Math.min(88, Math.round(W * 0.215));
    if (forgeSpr) {
      const heroSz = Math.round(Math.min(164, Math.max(82, anvSz * 1.08)));
      const footOffset = Math.round(heroSz * (116 / 256));
      const hx = Math.round(cx - sideDist + lungeX);
      const hFootY = anvilBottom - 4;
      const shScale = Math.max(0.55, heroSz / 156);
      ctx.fillStyle = 'rgba(4,6,16,0.52)';
      ctx.beginPath(); ctx.ellipse(hx, hFootY - 2, Math.round(28 * shScale), Math.round(7.5 * shScale), 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(forgeSpr, Math.round(hx - footOffset), Math.round(hFootY - heroSz + breath), heroSz, heroSz);
      ctx.restore();
    }

    // 6. Floating Crisp HD-2D Pixel Weapon (8-Stage Transcendence Visuals + Transmog Support + Divine Halo + Cracked Fracture!)
    if (w) {
      const realTierIdx = getWeaponTierIndex(w.lv);
      const tmog = S.transmogTierByCls?.[w.cls];
      const maxUnlocked = Math.max(realTierIdx, Number(S.unlockedVisualTiers?.[w.cls] || 0));
      const tIdx = (typeof tmog === 'number' && tmog >= 0 && tmog <= maxUnlocked) ? tmog : realTierIdx;
      const tVis = WEAPON_TIER_VISUALS[tIdx] || WEAPON_TIER_VISUALS[0];
      const wSpr = ART.weapons[w.cls]?.[tVis.spriteIdx ?? Math.min(4, tIdx)];
      const isDivine = (w.divineLeft || 0) > 0;
      const isSac = !!(S.sacrificeBuff && S.sacrificeBuff.left > 0);
      const dipY = isWindup ? (10 * windProg) : 0;
      const jitterX = isWindup ? (Math.random() - 0.5) * (3 + windProg * 5) : (w.cracked && Math.random() < 0.08 ? (Math.random() - 0.5) * 2 : 0);
      const bob = (isWindup ? 0 : Math.sin(ts * 0.0032) * 4.5) + dipY;
      const wSzBase = Math.round(Math.min(204, Math.max(isSplitLandscape ? 72 : 92, Math.min(availH * 0.56, H * 0.42))) * this.weaponScale);
      // High-tension windup anticipation zoom (1.0 -> 1.07) when lv >= 10 or 신들림 active!
      const highTension = isWindup && ((w.lv || 0) >= 10 || isDivine);
      const wSz = highTension ? Math.round(wSzBase * (1 + windProg * 0.07)) : wSzBase;
      const auraBoost = tIdx >= 7 ? 0.28 : (tIdx >= 6 ? 0.23 : (tIdx >= 5 ? 0.19 : (tIdx >= 4 ? 0.16 : (tIdx >= 3 ? 0.12 : (tIdx >= 2 ? 0.08 : (tIdx >= 1 ? 0.04 : 0))))));
      const wgRad = wSz * (0.58 + auraBoost + this.flash * 0.06 + (highTension ? windProg * 0.16 : 0) + (isDivine ? 0.08 : 0));
      const wg = ctx.createRadialGradient(cx, wCy + bob, 8, cx, wCy + bob, wgRad);
      const baseAura = tVis.aura || 'rgba(251,191,36,0.16)';
      const fCol = /^#[0-9a-fA-F]{6}$/.test(this.flashCol || '') ? this.flashCol : '#fde047';
      wg.addColorStop(0, highTension ? (isDivine ? 'rgba(254,240,138,0.42)' : 'rgba(251,113,133,0.34)') : (isDivine ? 'rgba(251,191,36,0.26)' : (isSac ? 'rgba(251,146,60,0.24)' : baseAura)));
      wg.addColorStop(0.55, this.flash > 0.06 ? `${fCol}18` : (isDivine ? 'rgba(201,56,43,0.16)' : (tIdx >= 2 ? `${tVis.col}22` : 'rgba(251,191,36,0.06)')));
      wg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(cx, wCy + bob, wgRad, 0, Math.PI * 2); ctx.fill();

      // 2 Converging Energy Anticipation Rings during high-tension hammer windup (0 blur!)
      if (highTension) {
        const ringCol1 = isDivine ? '#fde047' : '#fb7185';
        const ringCol2 = '#fef9c3';
        const r1 = Math.max(14, 118 * (1 - windProg));
        const r2 = Math.max(10, 118 * (1 - Math.max(0, (windProg - 0.22) / 0.78)));
        ctx.save();
        ctx.globalAlpha = 0.22 + windProg * 0.58;
        ctx.strokeStyle = ringCol1;
        ctx.lineWidth = 2.6 + windProg * 1.4;
        ctx.beginPath(); ctx.arc(cx, wCy + bob, r1, 0, Math.PI * 2); ctx.stroke();
        if (windProg > 0.22) {
          ctx.globalAlpha = 0.24 + (windProg - 0.22) * 0.65;
          ctx.strokeStyle = ringCol2;
          ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(cx, wCy + bob, r2, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
      }

      // Stage 5 (+13 금빛) -> Stage 8 (+25 극광): Organic Rising Elemental Light Wisps (zero distracting circles!)
      if (tIdx >= 4 && !isWindup) {
        const wispN = tIdx >= 7 ? 8 : (tIdx >= 6 ? 7 : (tIdx >= 5 ? 6 : 5));
        const spreadX = wSz * (tIdx >= 7 ? 0.28 : (tIdx >= 6 ? 0.25 : 0.21));
        ctx.save();
        ctx.translate(cx, wCy + bob);
        for (let i = 0; i < wispN; i++) {
          const ph = ((ts * (0.00058 + (i % 3) * 0.00014) + i / wispN) % 1);
          const side = (i % 2 === 0 ? -1 : 1);
          const lane = ((i % 4) + 0.5) / 4;
          const wx = side * spreadX * (0.28 + lane * 0.72) + Math.sin(ts * 0.003 + i * 2.1) * 7;
          const wy = wSz * 0.36 - ph * wSz * 0.78;
          const fade = Math.sin(ph * Math.PI);
          const len = (tIdx >= 6 ? 12 : 9) * (0.6 + fade * 0.5);
          ctx.globalAlpha = fade * (tIdx >= 7 ? 0.62 : 0.50);
          ctx.fillStyle = i % 3 === 0 ? (tVis.core || '#fef9c3') : (tVis.col || '#fbbf24');
          ctx.beginPath();
          ctx.moveTo(wx, wy - len);
          ctx.lineTo(wx + 2.2, wy);
          ctx.lineTo(wx, wy + len * 0.55);
          ctx.lineTo(wx - 2.2, wy);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Stage 7 (+20 용금) & Stage 8 (+25 극광): Soft Translucent Feathered Energy Wings & Starlight Rays (zero circles!)
      if (tIdx >= 6 && !isWindup) {
        const wy = wCy + bob - 6;
        const wingSpan = wSz * (tIdx >= 7 ? 0.60 : 0.52);
        const flap = Math.sin(ts * 0.0038) * 5;
        ctx.save();
        ctx.translate(cx, wy);
        // 3 layered translucent swept energy plumes per side (softer so weapon silhouette dominates!)
        const plumeColOuter = tIdx >= 7 ? 'rgba(251,113,133,0.20)' : 'rgba(245,158,11,0.19)';
        const plumeColMid   = tIdx >= 7 ? 'rgba(251,191,36,0.24)'  : 'rgba(251,191,36,0.22)';
        const plumeColCore  = tIdx >= 7 ? 'rgba(254,249,195,0.44)' : 'rgba(254,249,195,0.38)';
        for (const dir of [-1, 1]) {
          // Upper grand sweeping plume
          ctx.fillStyle = plumeColOuter;
          ctx.beginPath();
          ctx.moveTo(dir * 10, 6);
          ctx.quadraticCurveTo(dir * wingSpan * 0.42, -36 - flap, dir * wingSpan, -42 - flap * 1.1);
          ctx.quadraticCurveTo(dir * wingSpan * 0.74, -10 - flap * 0.4, dir * 16, 16);
          ctx.closePath(); ctx.fill();
          // Mid golden plume
          ctx.fillStyle = plumeColMid;
          ctx.beginPath();
          ctx.moveTo(dir * 12, 12);
          ctx.quadraticCurveTo(dir * wingSpan * 0.45, -16 - flap * 0.7, dir * wingSpan * 0.84, -12 - flap * 0.6);
          ctx.quadraticCurveTo(dir * wingSpan * 0.56, 10, dir * 16, 22);
          ctx.closePath(); ctx.fill();
          // Lower tapered feather plume + bright leading ridge
          ctx.fillStyle = plumeColCore;
          ctx.beginPath();
          ctx.moveTo(dir * 10, 2);
          ctx.quadraticCurveTo(dir * wingSpan * 0.36, -24 - flap * 0.9, dir * wingSpan * 0.76, -28 - flap);
          ctx.quadraticCurveTo(dir * wingSpan * 0.42, -12 - flap * 0.4, dir * 14, 8);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = tIdx >= 7 ? 'rgba(254,240,138,0.52)' : 'rgba(254,240,138,0.44)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(dir * 10, 4);
          ctx.quadraticCurveTo(dir * wingSpan * 0.42, -30 - flap, dir * wingSpan * 0.96, -38 - flap * 1.05);
          ctx.stroke();
        }
        // Stage 8 (+25 극광): Slender Diamond Starlight Rays only (NO circular lines or arcs!)
        if (tIdx >= 7) {
          ctx.rotate(-ts * 0.0008);
          const mr = wSz * 0.42;
          for (let k = 0; k < 8; k++) {
            const a = (k * Math.PI) / 4;
            ctx.save();
            ctx.rotate(a);
            ctx.fillStyle = k % 2 === 0 ? 'rgba(254,240,138,0.46)' : 'rgba(251,113,133,0.38)';
            ctx.beginPath();
            ctx.moveTo(0, -mr * 1.04);
            ctx.lineTo(2.6, -mr * 0.64);
            ctx.lineTo(0, -mr * 0.50);
            ctx.lineTo(-2.6, -mr * 0.64);
            ctx.closePath(); ctx.fill();
            ctx.restore();
          }
        }
        ctx.restore();
      }

      // v11.4 +30 Transcendence ★1..★10 Mythic Star Crown (0 blur, 60fps lightweight!)
      const trStar = (w.lv || 0) >= MAX_COMPACT_ENHANCE_LV ? Math.max(0, Math.min(MAX_TRANSCEND_STAR, Math.floor(Number(w.transcendStar || 0)))) : 0;
      if (trStar > 0 && !isWindup) {
        const tb = calcTranscendBonus(trStar);
        ctx.save();
        ctx.translate(cx, wCy + bob - wSz * 0.42);
        const starArc = Math.min(Math.PI * 0.92, trStar * 0.24);
        for (let sIdx = 0; sIdx < trStar; sIdx++) {
          const frac = trStar === 1 ? 0 : (sIdx / (trStar - 1) - 0.5);
          const ang = -Math.PI / 2 + frac * starArc;
          const sx = Math.cos(ang) * (wSz * 0.34);
          const sy = Math.sin(ang) * (wSz * 0.14) + Math.sin(ts * 0.005 + sIdx) * 1.8;
          ctx.fillStyle = sIdx % 2 === 0 ? '#fef9c3' : tb.col;
          ctx.beginPath();
          ctx.moveTo(sx, sy - 4.2); ctx.lineTo(sx + 1.5, sy - 1.5);
          ctx.lineTo(sx + 4.2, sy); ctx.lineTo(sx + 1.5, sy + 1.5);
          ctx.lineTo(sx, sy + 4.2); ctx.lineTo(sx - 1.5, sy + 1.5);
          ctx.lineTo(sx - 4.2, sy); ctx.lineTo(sx - 1.5, sy - 1.5);
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }

      // Orbiting Blades / Talismans / Star Satellites (+6↑ 3 motes .. +25↑ 8 rotating blades!)
      if (tIdx >= 2 && !isWindup) {
        const moteN = tIdx >= 7 ? 8 : (tIdx >= 6 ? 7 : (tIdx >= 5 ? 6 : (tIdx >= 4 ? 5 : (tIdx >= 3 ? 4 : 3))));
        const rx = wSz * (tIdx >= 5 ? 0.44 : 0.36);
        const ry = wSz * (tIdx >= 5 ? 0.22 : 0.16);
        for (let i = 0; i < moteN; i++) {
          const ang = ts * (tIdx >= 5 ? 0.0028 : 0.0022) + (i * Math.PI * 2) / moteN;
          const mx = cx + Math.cos(ang) * rx;
          const my = wCy + bob + Math.sin(ang) * ry - 4;
          if (tIdx >= 5) {
            // Orbiting miniature glowing talisman / spirit blade silhouette
            ctx.save();
            ctx.translate(mx, my);
            ctx.rotate(ang + Math.PI / 2);
            ctx.fillStyle = i % 2 === 0 ? tVis.core : tVis.col;
            ctx.globalAlpha = 0.78;
            ctx.beginPath();
            ctx.moveTo(0, -10); ctx.lineTo(3.5, 0); ctx.lineTo(0, 10); ctx.lineTo(-3.5, 0);
            ctx.closePath(); ctx.fill();
            ctx.restore();
          } else {
            const mr = 3.2 + (tIdx >= 4 ? 1.8 : 0.9) * (0.5 + 0.5 * Math.sin(ang * 2));
            ctx.fillStyle = i % 2 === 0 ? tVis.core : tVis.col;
            ctx.globalAlpha = 0.50 + 0.45 * (0.5 + 0.5 * Math.sin(ang));
            ctx.beginPath();
            ctx.moveTo(mx, my - mr);
            ctx.lineTo(mx + mr * 0.28, my - mr * 0.28);
            ctx.lineTo(mx + mr, my);
            ctx.lineTo(mx + mr * 0.28, my + mr * 0.28);
            ctx.lineTo(mx, my + mr);
            ctx.lineTo(mx - mr * 0.28, my + mr * 0.28);
            ctx.lineTo(mx - mr, my);
            ctx.lineTo(mx - mr * 0.28, my - mr * 0.28);
            ctx.closePath();
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }
      // Rotating Celestial Joseon Ward Halo when 신들림 is active!
      if (isDivine) {
        drawKDotWardShield(ctx, cx, wCy + bob, wSz * 0.45, ts, { col: '#fbbf24', fillRgba: 'rgba(230,180,80,0.14)' });
      }
      ctx.restore();
      if (wSpr) {
        ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
        ctx.translate(Math.round(cx + jitterX), Math.round(wCy + bob));
        ctx.drawImage(wSpr, Math.round(-wSz / 2), Math.round(-wSz / 2), wSz, wSz);
        // Evolution transformation radiant white-gold silhouette bloom (zero shadowBlur!)
        if (this.evolutionFlash > 0.03) {
          const evoSil = getWhiteFlash(wSpr);
          if (evoSil) {
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            ctx.globalAlpha = Math.min(0.85, this.evolutionFlash * 1.15);
            const evR = wSz * (1 + (1 - Math.min(1, this.evolutionFlash)) * 0.14);
            ctx.drawImage(evoSil, Math.round(-evR / 2), Math.round(-evR / 2), Math.round(evR), Math.round(evR));
            ctx.restore();
          }
        }
        // ⚠️ Tight, razor-sharp molten blade fissure cracks when weapon is CRACKED (stays inside blade silhouette!)
        if (w.cracked) {
          const pulse = 0.72 + 0.28 * Math.sin(ts * 0.015);
          // Subtle crimson warning aura right behind the blade center
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const crG = ctx.createRadialGradient(0, -10, 2, 0, -10, wSz * 0.30);
          crG.addColorStop(0, `rgba(251,113,133,${(0.30 * pulse).toFixed(3)})`);
          crG.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = crG; ctx.beginPath(); ctx.arc(0, -10, wSz * 0.30, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          // Rising dark fracture smoke wisps + 2 hot ember sparks from crack
          for (let sm = 0; sm < 3; sm++) {
            const ph = ((ts * 0.00095 + sm * 0.33) % 1);
            const sx = -4 + sm * 4 + Math.sin(ts * 0.005 + sm * 2.1) * 6;
            const sy = -10 - ph * (wSz * 0.36);
            ctx.fillStyle = 'rgba(20,8,14,0.34)';
            ctx.globalAlpha = (1 - ph) * 0.48;
            ctx.beginPath(); ctx.arc(sx, sy, 3 + ph * 6, 0, Math.PI * 2); ctx.fill();
            if (sm < 2) {
              ctx.fillStyle = '#fde047';
              ctx.globalAlpha = (1 - ph) * 0.85;
              ctx.fillRect(Math.round(sx + (sm === 0 ? -5 : 5)), Math.round(sy - 4), 2, 2);
            }
          }
          // Clip crack strokes cleanly to weapon silhouette using source-atop on an inline crack pass via globalAlpha
          const drawCrackPath = () => {
            ctx.beginPath();
            // Primary diagonal blade fissure
            ctx.moveTo(-8, -28); ctx.lineTo(1, -21); ctx.lineTo(-4, -14); ctx.lineTo(6, -6); ctx.lineTo(1, 3);
            // Tiny branching hairline cracks inside blade edge
            ctx.moveTo(-4, -14); ctx.lineTo(-10, -11);
            ctx.moveTo(6, -6); ctx.lineTo(10, -10);
            ctx.moveTo(1, -21); ctx.lineTo(7, -24);
          };
          ctx.globalAlpha = pulse;
          ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
          ctx.strokeStyle = '#1a0408'; ctx.lineWidth = 2.8; drawCrackPath(); ctx.stroke();
          ctx.strokeStyle = '#ff4d6d'; ctx.lineWidth = 1.6; drawCrackPath(); ctx.stroke();
          ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 0.8; drawCrackPath(); ctx.stroke();
        }
        ctx.restore();
      }
    }

    // 7. Hand-Animated `pixelfx` Impact Bursts (Anvil Strike + Weapon Awakening!)
    for (const v of this.vfxList) {
      const m = VFX_META[v.key];
      const img = ART.vfx[v.key];
      if (!m || !img) continue;
      const fr = Math.min(m.count - 1, Math.floor(v.t * m.fps));
      const col = fr % m.cols, row = Math.floor(fr / m.cols);
      const sc = (m.scale || 1) * (v.scale || 1);
      ctx.save();
      ctx.globalAlpha = v.alpha ?? 0.42;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        img, col * m.w, row * m.h, m.w, m.h,
        Math.round(v.x - m.px * sc), Math.round(v.y - m.py * sc),
        Math.round(m.w * sc), Math.round(m.h * sc),
      );
      ctx.restore();
    }

    // 8. Expanding Shockwave Rings & Molten Velocity-Stretched Spark Fountain
    for (const rg of this.rings) {
      ctx.save();
      ctx.strokeStyle = rg.col;
      ctx.lineWidth = Math.max(1.2, (rg.lw || 2.4) * rg.life);
      ctx.globalAlpha = Math.max(0, rg.life * 0.42);
      ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.lineCap = 'round';
    for (const p of this.particles) {
      const a = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.55)));
      ctx.globalAlpha = a;
      ctx.strokeStyle = p.col;
      ctx.lineWidth = p.w;
      ctx.beginPath();
      ctx.moveTo(p.px, p.py);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      // Soft molten tip
      ctx.globalAlpha = a * 0.7;
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(Math.round(p.x - 1), Math.round(p.y - 1), 2.0, 2.0);
    }
    ctx.restore();

    // 8B. Shatter -> Shard Hall Absorption Metallic Shards (6 flying pieces with golden trails!)
    if (this.shatterShards.length > 0) {
      ctx.save();
      for (const sh of this.shatterShards) {
        const a = Math.max(0, 1 - Math.max(0, (sh.t / sh.dur - 0.80) / 0.20));
        if (sh.trail.length >= 2) {
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2.4;
          ctx.lineCap = 'round';
          ctx.globalAlpha = a * 0.55;
          ctx.beginPath();
          ctx.moveTo(sh.trail[0].x, sh.trail[0].y);
          for (let k = 1; k < sh.trail.length; k++) ctx.lineTo(sh.trail[k].x, sh.trail[k].y);
          ctx.stroke();
        }
        ctx.save();
        ctx.translate(sh.x, sh.y);
        ctx.rotate(sh.rot);
        ctx.globalAlpha = a;
        ctx.fillStyle = sh.col;
        ctx.strokeStyle = '#1A1412';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -8); ctx.lineTo(4.5, 2); ctx.lineTo(-1, 7); ctx.lineTo(-4.5, -1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    // 9. Localized Soft Anvil Ember Glow on Impact (WCAG 2.3.1 — ZERO Full-Screen Flash Strobe!)
    if (this.flash > 0.04) {
      const fCol = /^#[0-9a-fA-F]{6}$/.test(this.flashCol || '') ? this.flashCol : '#fbbf24';
      const glowR = Math.min(W * 0.24, 86);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const rf = ctx.createRadialGradient(cx, strikeY - 12, 8, cx, strikeY - 12, glowR);
      rf.addColorStop(0, `${fCol}${Math.min(18, Math.round(this.flash * 72)).toString(16).padStart(2, '0')}`);
      rf.addColorStop(0.55, `${fCol}${Math.min(8, Math.round(this.flash * 32)).toString(16).padStart(2, '0')}`);
      rf.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rf;
      ctx.beginPath();
      ctx.arc(cx, strikeY - 12, glowR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 9B. Foreground 2.5D Workshop Bokeh Embers (PASS 3 subtle depth in front of anvil/weapon)
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 5; i++) {
      const ph = ((ts * 0.00032 * (0.7 + (i % 3) * 0.2) + i * 0.23) % 1);
      const bx = (i < 3 ? W * 0.12 + i * 22 : W * 0.78 + (i - 3) * 28) + Math.sin(ts * 0.002 + i * 1.9) * 10;
      const by = H - 24 - ph * (H * 0.55);
      ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.42;
      ctx.fillStyle = i % 2 === 0 ? '#fbbf24' : '#fb923c';
      ctx.beginPath(); ctx.arc(bx, by, 2.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 9C. Divine Fever Subtle Pulsing Furnace Vignette (0 shadowBlur, WCAG-safe slow pulse!)
    if ((wHeat?.divineLeft || 0) > 0) {
      const fPulse = 0.08 + 0.07 * (0.5 + 0.5 * Math.sin(ts * 0.0042));
      ctx.save();
      const fg = ctx.createRadialGradient(cx, wCy, Math.min(W, H) * 0.28, cx, wCy, Math.max(W, H) * 0.68);
      fg.addColorStop(0, 'rgba(251,191,36,0)');
      fg.addColorStop(1, `rgba(245,158,11,${fPulse.toFixed(3)})`);
      ctx.fillStyle = fg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // 9D. Floating Streak & Impact Pops (Back-Out Spring Pop, 0 shadowBlur!)
    if (this.streakPops.length > 0) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const sp of this.streakPops) {
        const u = Math.max(0, Math.min(1, 1 - sp.life / sp.maxLife));
        const popScale = u < 0.16 ? (0.72 + (u / 0.16) * 0.44) : (u < 0.30 ? (1.16 - ((u - 0.16) / 0.14) * 0.16) : 1.0);
        const alpha = sp.life < 0.28 ? Math.max(0, sp.life / 0.28) : 1;
        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.scale(popScale, popScale);
        ctx.globalAlpha = alpha;
        ctx.font = sp.big ? '900 17px -apple-system, sans-serif' : '900 14px -apple-system, sans-serif';
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#0b1120';
        ctx.strokeText(sp.txt, 0, 0);
        ctx.fillStyle = sp.col;
        ctx.fillText(sp.txt, 0, 0);
        ctx.restore();
      }
      ctx.restore();
    }

    // 10. Auto-Fitted Result Stamp (Cleanly Below Forge Card & Chronicle, Above Weapon — ZERO Overlap!)
    if (this.stamp) {
      const st = this.stamp;
      const stY = availH < 240 ? (safeTop + 26) : Math.max(safeTop + 26, Math.min(wCy - 42, safeTop + 44));
      ctx.save();
      ctx.translate(cx, stY);
      ctx.globalAlpha = Math.min(1, st.life * 2.4);
      ctx.font = '900 16px -apple-system, sans-serif';
      const tw = ctx.measureText(st.title).width;
      ctx.font = '800 12.5px -apple-system, sans-serif';
      const sw = st.sub ? ctx.measureText(st.sub).width : 0;
      const bw = Math.min(W - 18, Math.max(tw, sw, 180) + 32);
      ctx.fillStyle = st.bg;
      ctx.beginPath(); ctx.roundRect(-bw / 2, -27, bw, 54, 11); ctx.fill();
      ctx.strokeStyle = st.col; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.textAlign = 'center';
      ctx.font = '900 16px -apple-system, sans-serif'; ctx.fillStyle = st.col;
      ctx.fillText(st.title, 0, -5, bw - 20);
      if (st.seal) {
        ctx.save();
        ctx.fillStyle = '#c9382b';
        ctx.strokeStyle = '#ffd56b';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.roundRect(-bw / 2 + 8, -21, 28, 18, 4); ctx.fill(); ctx.stroke();
        ctx.font = '900 10px -apple-system, sans-serif'; ctx.fillStyle = '#fffbeb';
        ctx.fillText(st.seal, -bw / 2 + 22, -9);
        ctx.restore();
      }
      ctx.font = '800 12.5px -apple-system, sans-serif'; ctx.fillStyle = '#fffaf0';
      ctx.fillText(st.sub, 0, 16, bw - 20);
      ctx.restore();
    }
  }
}
