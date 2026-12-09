/**
 * forge.js — Moonlight Hanok 2.5D K-Dot Forge Canvas & Pure Enhancement Engine
 * Bespoke Hanok workshop interior, 4-pose Blacksmith Hammer Hero, crisp anvil recoil,
 * pixelfx impact bursts, anvil-to-weapon light pillar, molten spark fountain, and ZERO motion sickness!
 */

import {
  WEAPON_CLASSES, MAX_RAW_BONUS, RAW_STAT_PCT_PER, RAW_CRIT_PCT_PER,
  getWeaponTierIndex, getWeaponTierVisual, getWeaponDisplayName, getUnlockedRawSlots,
  calcEnhanceCost, calcElixirCost, calcEnhanceOdds, resolveEnhanceOutcomeKind,
  calcShatterEmberGain, calcDivineGain, rollShatterSalvage, fmtNum,
  getHammerTier, getAnvilTier, getBlackMarketPerk, getPatronBonus,
} from './balance.js?v=9200';
import { getForgeWeapon, getActiveHeroKey, makeWeapon, isWeaponEquipped } from './state.js?v=9200';
import { ART, VFX_META, getEntityFrame, getWhiteFlash, drawCover, drawKDotWardShield, sfx } from './assets.js?v=9200';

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
    this.strikeSnapshot = null;
    this.lastNarrative = null;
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
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = Math.round(r.width);
    this.h = Math.round(r.height);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
  }

  _layoutMetrics() {
    const W = this.w, H = this.h;
    const S = this.getState();
    const hasIncome = ((S?.dominatedFloor || 0) > 0 || (S?.bestFloor || 0) > 0);
    const cx = W / 2;
    const anvilBottom = hasIncome ? (H - 54) : (H - 18);
    const anvSz = Math.round(Math.min(hasIncome ? 152 : 168, Math.max(118, H * (hasIncome ? 0.29 : 0.32))));
    const anvilTop = anvilBottom - Math.round(anvSz * 0.84);
    const strikeX = Math.round(cx - 12);
    const strikeY = Math.round(anvilBottom - Math.round(anvSz * 0.39));
    const wCy = Math.round(Math.max(166, anvilTop - Math.round(anvSz * 0.46)));
    return { W, H, cx, anvilBottom, anvSz, anvilTop, strikeX, strikeY, wCy };
  }

  _spawnVfx(key, x, y, scale = 1.0) {
    if (!VFX_META[key] || !ART.vfx[key]) return;
    this.vfxList.push({ key, x, y, scale, t: 0 });
  }

  triggerSacrificeFx(sac, inherit = null, targetW = null) {
    const { cx, strikeX, strikeY, wCy } = this._layoutMetrics();
    const didInherit = !!(inherit && inherit.gain > 0);
    this.flash = didInherit ? 1.0 : 0.85;
    this.flashCol = didInherit ? '#fde047' : '#fb923c';
    this.shake = didInherit ? 3.5 : 2.8;
    this.pillar = { col: didInherit ? '#fde047' : '#fb923c', core: '#ffffff', w: didInherit ? 68 : 56, life: 1.05, decay: 1.9 };
    this.rings.push({ x: strikeX, y: strikeY, r: 12, maxR: didInherit ? 156 : 135, col: didInherit ? '#fde047' : '#fb923c', lw: 4, life: 1.0 });
    this._spawnVfx('flame_pillar', cx, strikeY + 14, 1.25);
    if (didInherit) this._spawnVfx('holy_pillar', cx, strikeY + 10, 1.08);
    this._spawnVfx('sunburst', cx, wCy, didInherit ? 1.32 : 1.15);
    this._spawnMoltenFountain(strikeX, strikeY, cx, wCy, didInherit ? 56 : 42, didInherit ? '#fde047' : '#fb923c');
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

  triggerEnhance() {
    if (this.hammer.active) return { ok: false, reason: 'busy' };
    const S = this.getState();
    const w = getForgeWeapon(S);
    if (!w) return { ok: false, reason: 'no_weapon' };
    const baseCost = calcEnhanceCost(w.lv, S.anvilLv || 1);
    const pDisc = getPatronBonus(S.patronSpentKrw || 0).forgeGoldDisc || 0;
    const cost = pDisc > 0 ? { ...baseCost, gold: Math.max(10, Math.round(baseCost.gold * (1 - pDisc))) } : baseCost;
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

    const totalDur = (odds.isDanger || divineActive) ? 1.00 : 0.74;
    const hitFrac = (odds.isDanger || divineActive) ? 0.56 : 0.50;
    this.strikeSnapshot = {
      lv: w.lv,
      usingElixir,
      elixirNeed,
      isDivine: divineActive,
      sac: sac ? { ...sac } : null,
      odds: { ...odds },
    };
    this.hammer = {
      active: true, t: 0, dur: totalDur, hitFrac, hitDone: false,
      outcome: {
        kind, oldLv: w.lv, cls: w.cls, wId: w.id,
        usedElixir: usingElixir, elixirSpent: usingElixir ? elixirNeed : 0,
        usedSacrifice: odds.sacActive, wasDivine: divineActive,
        grantsPure: odds.grantsPure, mode: odds.mode,
      },
    };
    this.lastNarrative = divineActive
      ? '⚡ 달빛 신들림 발동!! 망치 끝에서 초월적인 빛이 폭발한다…!'
      : (usingElixir
        ? `🧿 호신부 ×${elixirNeed} 결계 전개! 파괴 0% 방어 (실패 시 유지 또는 -1강 하락)…`
        : (odds.sacActive
          ? '🔥 제물 촉매 점화!! 성공률 대폭↑ · 파괴 대폭↓ 벽 돌파 일격!'
          : (w.cracked
            ? '⚠️ 금이 간 무기에 깡강화 혼을 싣는다… 성공 시 봉합 / 파괴 시 잿더미 유품 회수!'
            : (odds.isDanger ? '🔥 맨손 깡강화! 💥파괴 각오로 🌟+2강 한방 점프 + 영구 각인 도전…!' : '🔨 달빛 아래 열기를 모아 무기를 담금질하는 중…'))));
    sfx.play('strike', 0.44, divineActive ? 1.06 : 0.80, 60);
    return { ok: true, kind };
  }

  _finalizeOutcome(out) {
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
    this.anvilFlash = 1.0;
    this.hitstop = (out.kind === 'great' || out.kind === 'pure' || out.kind === 'downgrade' || out.kind === 'shatter' || out.kind === 'crack') ? 0.072 : 0.044;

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
      S.pity = 0;
      S.forgeHeat = Math.min(3, (S.forgeHeat || 0) + 1);
      if (out.oldLv >= 10 && !out.usedElixir) S.ember = 0;
      if (w.lv >= 10 && !w.makerMark) {
        w.makerMark = S.shatterCount > 0
          ? `${S.shatterCount}번의 파괴를 딛고 벼린 달빛 명기`
          : '무패 직작으로 탄생한 천명 명기';
      }

      const isMilestone = (isGreat || isRawBonus || w.lv === 3 || w.lv === 6 || w.lv === 10);
      this.weaponScale = isGreat ? 1.54 : (isMilestone ? 1.44 : 1.32);
      this.flash = isGreat ? 1.0 : (isRawBonus ? 0.96 : 0.86);
      this.flashCol = isGreat ? '#e879f9' : (isRawBonus ? '#fb923c' : '#fde047');
      this.shake = isGreat ? 4.2 : (isRawBonus ? 3.8 : 2.6);

      this.pillar = {
        col: isGreat ? '#e879f9' : (isRawBonus ? '#fb923c' : '#fde047'),
        core: '#fffbeb',
        w: isGreat ? 82 : (isRawBonus ? 68 : 50),
        life: 1.0,
        decay: isGreat ? 1.60 : (isRawBonus ? 1.85 : 2.25),
      };
      this.rings.push({ x: strikeX, y: strikeY, r: 10, maxR: isGreat ? 150 : 115, col: '#fffbeb', lw: 4.5, life: 1.0 });
      this.rings.push({ x: cx, y: wCy, r: 18, maxR: isGreat ? 190 : (isRawBonus ? 168 : 138), col: this.flashCol, lw: 4.8, life: 1.0 });

      this._spawnVfx(isMilestone ? 'crit_hit' : 'hit_spark', strikeX, strikeY, isGreat ? 1.30 : 1.14);
      this._spawnVfx('sunburst', cx, wCy, isGreat ? 1.85 : (isRawBonus ? 1.65 : 1.35));
      this._spawnVfx('parry', cx, wCy, isGreat ? 1.38 : 1.08);
      if (isGreat || isRawBonus || isMilestone) {
        this._spawnVfx('flame_pillar', cx, strikeY + 18, isGreat ? 1.50 : 1.20);
      }
      if (isGreat) {
        this._spawnVfx('star_fall', cx, wCy + 24, 1.05);
      }
      this._spawnMoltenFountain(strikeX, strikeY, cx, wCy, isGreat ? 68 : (isRawBonus ? 52 : 36), this.flashCol);

      const healTxt = wasCracked ? ' · 🩹 금감 봉합!' : '';
      const unlockTxt = slotsUnlockedNow > 0 ? ` · 🔓 🔥깡강 ${slotsUnlockedNow}칸 해금!` : '';
      const divTxt = divineJustIgnited ? ' · ⚡ 신들림 2타 발동!!' : (S.forgeHeat >= 2 ? ` · 🔥화로 +${S.forgeHeat * 2}%p` : '');
      const rc = Math.min(newSlots, w.pureStars || 0);
      if (isGreat) {
        this.stamp = {
          title: `🌟 깡강 +2강 한방 점프!! (+${w.lv} ${clsLabel})`,
          sub: `${isRawBonus ? (rawIncreased ? `🔥 깡강 +${rc}/${newSlots} (영구 공·체 +${rc * RAW_STAT_PCT_PER}% · 치명 +${(rc * RAW_CRIT_PCT_PER).toFixed(1)}%)` : `구간 각인 ${rc}/${newSlots} 완료 (🌟+2강 점프!)`) : '초월 담금질 대박!'}${unlockTxt}${healTxt}${divTxt}`,
          col: '#fef08a', bg: 'rgba(107,33,168,0.96)', life: 3.1, maxLife: 3.1,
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
              : (w.lv === 10 ? '🏅 +10강 돌파! 🔥깡강 2칸 해금 + 3갈래 선택!' : `공격력·체력·무기 등수 즉시 상승!${unlockTxt}`))) + divTxt,
          col: '#4ade80', bg: 'rgba(14,42,30,0.94)', life: 2.4, maxLife: 2.4,
        };
        sfx.play('ok', 0.80, isMilestone ? 1.08 : 1.0, 40);
      }
      this.lastNarrative = divineJustIgnited ? '⚡ [달빛 신들림 발동!] 다음 2타 대성공(+2강) 확률 급증 · 파괴 위험 반감!' : null;
    } else if (out.kind === 'fail') {
      if (out.oldLv < 10) S.pity = Math.min(100, (S.pity || 0) + 35);
      S.forgeHeat = 0;
      this.weaponScale = 0.86;
      this.flash = 0.55;
      this.flashCol = '#7dd3fc';
      this.shake = 1.8;
      this.pillar = { col: '#38bdf8', core: '#e0f2fe', w: 32, life: 0.78, decay: 2.8 };
      this.rings.push({ x: strikeX, y: strikeY, r: 10, maxR: 88, col: '#7dd3fc', lw: 3, life: 0.9 });
      this._spawnVfx('hit_spark', strikeX, strikeY, 0.92);
      this._spawnVfx('parry', cx, wCy, 1.05);
      this._spawnMoltenFountain(strikeX, strikeY, cx, wCy, 20, '#7dd3fc');
      const divTxt = divineJustIgnited ? ' · ⚡ 신들림 발동!!' : '';
      this.stamp = {
        title: out.usedElixir ? `🧿 호신부 보호 발동! (+${w.lv} 무사 유지)` : `🛡️ +${w.lv} ${clsLabel} 유지 (무사 생존!)`,
        sub: out.usedElixir
          ? `파괴 0% 완벽 방어! (호신부 ×${out.elixirSpent} 소모)${divTxt}`
          : (out.oldLv < 10 ? `천장 기운 +35% (${S.pity}% / 100%)${divTxt}` : `⚡ 신들림/제물 방어로 파괴를 비껴갔다!${divTxt}`),
        col: '#7dd3fc', bg: 'rgba(15,28,48,0.94)', life: 2.4, maxLife: 2.4,
      };
      this.lastNarrative = divineJustIgnited
        ? '⚡ [달빛 신들림 발동!] 다음 2타 대성공(+2강) 찬스! 지금이 승부처다!'
        : (out.usedElixir ? '🧿 호신부 결계가 무기를 완벽히 지켜냈다!' : `🛡️ 쇳물이 잠시 식었지만 무기는 무사하다.`);
      sfx.play('fail', 0.65, 1.0, 50);
    } else if (out.kind === 'downgrade') {
      // 🧪 Elixir saved weapon from destruction, but level dropped -1 (never below +10/+15/+20/+30/+40 safe lines!)
      const floorLine = out.oldLv >= 40 ? 40 : (out.oldLv >= 30 ? 30 : (out.oldLv >= 20 ? 20 : (out.oldLv >= 15 ? 15 : 10)));
      w.lv = Math.max(floorLine, w.lv - 1);
      S.forgeHeat = 0;
      this.weaponScale = 0.80;
      this.flash = 0.72;
      this.flashCol = '#fb923c';
      this.shake = 2.8;
      this.pillar = { col: '#fb923c', core: '#ffedd5', w: 38, life: 0.85, decay: 2.5 };
      this.rings.push({ x: strikeX, y: strikeY, r: 10, maxR: 102, col: '#fb923c', lw: 3.5, life: 0.92 });
      this._spawnVfx('hit_spark', strikeX, strikeY, 1.02);
      this._spawnMoltenFountain(strikeX, strikeY, cx, wCy, 28, '#fb923c');
      const divTxt = divineJustIgnited ? ' · ⚡ 신들림 발동!' : '';
      this.stamp = {
        title: `📉 +${out.oldLv} → +${w.lv} 하락! (💥파괴 방어!)`,
        sub: `🧿 호신부 ×${out.elixirSpent}이 파괴를 막고 1단계만 내려갔습니다!${divTxt}`,
        col: '#fdba74', bg: 'rgba(92,32,12,0.95)', life: 2.6, maxLife: 2.6,
      };
      this.lastNarrative = `📉 아쉽다! 호신부가 파괴는 막았지만 +${w.lv}강으로 한 단계 내려갔다… 다시 올리자!`;
      sfx.play('fail', 0.72, 0.84, 50);
    } else if (out.kind === 'crack') {
      // ⚠️ FORGETAX 1-TIME DESTROY GRACE: Survives as CRACKED!
      w.cracked = true;
      S.forgeHeat = 0;
      this.weaponScale = 0.84;
      this.flash = 0.88;
      this.flashCol = '#f97316';
      this.shake = 3.4;
      this.pillar = { col: '#ea580c', core: '#ffedd5', w: 48, life: 0.92, decay: 2.1 };
      this.rings.push({ x: strikeX, y: strikeY, r: 12, maxR: 125, col: '#fb923c', lw: 4, life: 1.0 });
      this.rings.push({ x: cx, y: wCy, r: 14, maxR: 145, col: '#ef4444', lw: 4, life: 1.0 });
      this._spawnVfx('parry', cx, wCy, 1.32);
      this._spawnVfx('hit_spark', strikeX, strikeY, 1.20);
      this._spawnMoltenFountain(strikeX, strikeY, cx, wCy, 38, '#fb923c');
      this.stamp = {
        title: `⚠️ [금감!] +${w.lv} ${clsLabel} 첫 파괴 생존!!`,
        sub: `금이 갔지만 살아남았다! 성공 시 봉합 · 다음 파괴 시 소멸!`,
        col: '#fdba74', bg: 'rgba(124,45,18,0.96)', life: 3.4, maxLife: 3.4,
      };
      this.lastNarrative = `⚠️ 무기에 붉은 금이 쩍 갔다! 여기서 멈춰 랭킹을 지킬까, 신들림으로 봉합할까?!`;
      sfx.play('crack', 0.88, 1.0, 40);
    } else if (out.kind === 'shatter') {
      const bmPerk = getBlackMarketPerk(w?.bmPerk);
      const gain = +(calcShatterEmberGain(out.oldLv) * (bmPerk?.emberMult || 1.0)).toFixed(1);
      S.ember = +(Math.min(20, (S.ember || 0) + gain)).toFixed(1);
      S.forgeHeat = 0;
      S.shatterCount = (S.shatterCount || 0) + 1;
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

      this.weaponScale = salvage.kind === 'phoenix' ? 1.08 : 0.80;
      this.flash = 0.95;
      this.flashCol = salvage.kind === 'phoenix' ? '#fb923c' : (salvage.kind === 'elixir' ? '#2dd4bf' : '#fb7185');
      this.shake = salvage.kind === 'phoenix' ? 3.4 : 4.0;
      this.pillar = salvage.kind === 'phoenix'
        ? { col: '#fb923c', core: '#fef08a', w: 66, life: 1.05, decay: 1.8 }
        : { col: '#f43f5e', core: '#ffe4e6', w: 62, life: 1.0, decay: 1.9 };
      this.rings.push({ x: strikeX, y: strikeY, r: 12, maxR: 135, col: this.flashCol, lw: 4.5, life: 1.0 });
      this.rings.push({ x: cx, y: wCy, r: 16, maxR: 165, col: this.flashCol, lw: 4.5, life: 1.0 });
      if (salvage.kind === 'phoenix') {
        this._spawnVfx('flame_pillar', cx, strikeY + 14, 1.35);
        this._spawnVfx('sunburst', cx, wCy, 1.35);
        this._spawnMoltenFountain(strikeX, strikeY, cx, wCy, 52, '#fb923c');
        this.stamp = {
          title: `🔥 불사조 잔재!! +${salvage.phoenixLv} ${clsLabel} 부활!!`,
          sub: `+${out.oldLv} 파괴 잿더미에서 기적 회수! 👻원혼 +${gain}% (누적 +${S.ember}%)`,
          col: '#fef08a', bg: 'rgba(124,45,18,0.96)', life: 3.8, maxLife: 3.8,
        };
        this.lastNarrative = `🔥 기적이다! +${out.oldLv}강 파괴 잿더미에서 불길이 살아 +${salvage.phoenixLv}강으로 부활했다! (원혼 +${S.ember}%)`;
        sfx.play('pure', 0.84, 0.94, 40);
      } else if (salvage.kind === 'elixir') {
        this._spawnVfx('small_explosion', cx, wCy, 1.35);
        this._spawnVfx('sunburst', cx, wCy, 1.10);
        this._spawnMoltenFountain(strikeX, strikeY, cx, wCy, 44, '#2dd4bf');
        this.stamp = {
          title: `💥 +${out.oldLv} 파괴 → 🧿 호신부 +${salvage.elixirCount} 회수!`,
          sub: `파괴 결정 응축! 👻원혼 +${gain}% (누적 +${S.ember}%) · 새 +0 지급`,
          col: '#99f6e4', bg: 'rgba(15,48,48,0.96)', life: 3.6, maxLife: 3.6,
        };
        this.lastNarrative = `🧿 깨진 무기의 정수가 호신부 ×${salvage.elixirCount}로 응축되었다! (원혼 +${S.ember}%)`;
        sfx.play('ok', 0.78, 0.92, 40);
      } else {
        this._spawnVfx('small_explosion', cx, wCy, 1.50);
        this._spawnVfx('crit_hit', strikeX, strikeY, 1.25);
        this._spawnMoltenFountain(strikeX, strikeY, cx, wCy, 48, '#fb7185');
        this.stamp = {
          title: `💥 +${out.oldLv} 파괴 → 🪙+${fmtNum(salvage.scrapGold)}G · 🪨+${salvage.scrapStones} 회수!`,
          sub: `👻 원혼 +${gain}% (누적 +${S.ember}%) · 고철 재도전 자금 확보!`,
          col: '#fda4af', bg: 'rgba(69,10,20,0.96)', life: 3.6, maxLife: 3.6,
        };
        this.lastNarrative = `💥 무기는 깨졌지만 고철 +${fmtNum(salvage.scrapGold)}G · 강화석 +${salvage.scrapStones}를 건졌다! (원혼 +${S.ember}%)`;
        sfx.play('shatter', 0.82, 1.0, 50);
      }
    }
    this.onAfterEnhance(out);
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
        col: i % 3 === 0 ? '#ffffff' : (i % 3 === 1 ? '#fef08a' : col),
        life: 0.45 + Math.random() * 0.42,
        maxLife: 0.87,
      });
    }
  }

  update(dt, ts) {
    const S = this.getState();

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
        this.hammer.active = false;
        this.strikeSnapshot = null;
        this.onAfterEnhance({ kind: 'anim_done' });
      }
    }

    this.weaponScale += (1 - this.weaponScale) * Math.min(1, dt * 11);
    this.anvilSquash = Math.max(0, this.anvilSquash - dt * 6.5);
    this.anvilFlash = Math.max(0, this.anvilFlash - dt * 5.2);
    this.flash = Math.max(0, this.flash - dt * 4.0);
    if (S.cfg?.shake === false) this.shake = 0;
    else this.shake = this.shake > 0.1 ? this.shake * Math.pow(0.015, dt) : 0;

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
      if (!m || v.t * m.fps >= m.count) this.vfxList.splice(i, 1);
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
    const { W, H, cx, anvilBottom, anvSz, anvilTop, strikeX, strikeY, wCy } = this._layoutMetrics();
    const sx = this.shake > 0.15 ? (Math.random() - 0.5) * this.shake * 2.1 : 0;
    const sy = this.shake > 0.15 ? (Math.random() - 0.5) * this.shake * 1.6 : 0;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, sx * this.dpr, sy * this.dpr);

    // 1. Bespoke Moonlight Hanok Blacksmith Forge Interior + Gentle Framing Vignette
    ctx.imageSmoothingEnabled = true;
    const bgImg = ART.forgeBg || ART.bg;
    let bgRect = null;
    if (bgImg) bgRect = drawCover(ctx, bgImg, W, H, ART.forgeBg ? 0.25 : 0.5);
    else { ctx.fillStyle = '#181a2c'; ctx.fillRect(0, 0, W, H); }
    const vig = ctx.createLinearGradient(0, 0, 0, H);
    vig.addColorStop(0, 'rgba(10,12,26,0.40)');
    vig.addColorStop(0.22, 'rgba(14,16,30,0.03)');
    vig.addColorStop(0.80, 'rgba(12,10,22,0.08)');
    vig.addColorStop(1, 'rgba(10,10,20,0.48)');
    ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);

    // 1B. Living Workshop Atmosphere (Left Hearth Firelight + Window Moonlight + Rising Embers)
    const isWindup = this.hammer.active && !this.hammer.hitDone;
    const windProg = isWindup ? Math.min(1, this.hammer.t / (this.hammer.dur * (this.hammer.hitFrac || 0.50))) : 0;
    if (ART.forgeBg && bgRect) {
      const pulse = 0.5 + 0.5 * Math.sin(ts * 0.0055);
      const fireX = bgRect.dx + bgRect.dw * 0.19;
      const fireY = bgRect.dy + bgRect.dh * 0.49;
      const moonX = bgRect.dx + bgRect.dw * 0.50;
      const moonY = bgRect.dy + bgRect.dh * 0.27;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const fRad = 80 + pulse * 16 + (isWindup ? windProg * 36 : 0) + this.flash * 48;
      const fg = ctx.createRadialGradient(fireX, fireY, 4, fireX, fireY, fRad);
      fg.addColorStop(0, `rgba(254,215,102,${(0.32 + pulse * 0.12 + (isWindup ? 0.18 : 0) + this.flash * 0.22).toFixed(3)})`);
      fg.addColorStop(0.45, `rgba(249,115,22,${(0.16 + pulse * 0.06).toFixed(3)})`);
      fg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(fireX, fireY, fRad, 0, Math.PI * 2); ctx.fill();

      const mg = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY + 54, 150);
      mg.addColorStop(0, 'rgba(186,230,253,0.16)');
      mg.addColorStop(0.55, 'rgba(147,197,253,0.06)');
      mg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.arc(moonX, moonY + 26, 150, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Gentle rising hearth embers
      for (let i = 0; i < 7; i++) {
        const phase = ((ts * 0.00038 * (0.75 + (i % 3) * 0.22) + i * 0.17) % 1);
        const ex = fireX - 10 + ((i * 19) % 28) + Math.sin(ts * 0.003 + i * 2.1) * 10;
        const ey = fireY - phase * 92;
        const alpha = Math.sin(phase * Math.PI) * 0.85;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#fb923c';
        ctx.fillRect(Math.round(ex), Math.round(ey), 2.5, 2.5);
        ctx.restore();
      }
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

    // 3. Blazing Anvil -> Weapon Rune Forge Light Pillar (Explodes Upward on Impact!)
    if (this.pillar) {
      const pl = this.pillar;
      const a = Math.max(0, Math.min(1, pl.life));
      const pw = pl.w * (0.55 + a * 0.65);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const pg = ctx.createLinearGradient(cx, strikeY + 12, cx, Math.max(24, wCy - 125));
      pg.addColorStop(0, pl.core);
      pg.addColorStop(0.35, pl.col);
      pg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = a * 0.78;
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(cx - pw * 0.55, strikeY + 10);
      ctx.lineTo(cx + pw * 0.55, strikeY + 10);
      ctx.lineTo(cx + pw * 0.92, Math.max(20, wCy - 125));
      ctx.lineTo(cx - pw * 0.92, Math.max(20, wCy - 125));
      ctx.closePath();
      ctx.fill();
      // White-hot inner core beam
      ctx.globalAlpha = a * 0.9;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(cx - pw * 0.16), Math.max(40, wCy - 95), Math.round(pw * 0.32), Math.max(40, strikeY - (wCy - 95)));
      ctx.restore();
    }

    // 3B. Wind-Up Converging Molten Energy Motes (Pulling Heat Into the Anvil!)
    if (isWindup) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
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
    ringGrad.addColorStop(0, this.anvilFlash > 0.1 ? 'rgba(254,240,138,0.65)' : (isWindup ? 'rgba(251,191,36,0.42)' : at.auraRgba));
    ringGrad.addColorStop(0.65, at.lv >= 4 ? 'rgba(56,189,248,0.16)' : 'rgba(56,189,248,0.08)');
    ringGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ringGrad;
    ctx.beginPath(); ctx.ellipse(cx, anvilBottom - 8, anvSz * (0.98 + (at.lv - 1) * 0.06), anvSz * 0.26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = this.anvilFlash > 0.1 ? 'rgba(255,251,235,0.85)' : (isWindup ? 'rgba(254,240,138,0.62)' : (at.lv >= 2 ? at.col : 'rgba(201,146,69,0.28)'));
    ctx.globalAlpha = this.anvilFlash > 0.1 || isWindup ? 1 : (at.lv >= 2 ? 0.58 : 1);
    ctx.lineWidth = this.anvilFlash > 0.1 ? 2.6 : (at.lv >= 3 ? 2.1 : 1.6);
    ctx.beginPath(); ctx.ellipse(cx, anvilBottom - 8, anvSz * 0.72, anvSz * 0.16, 0, 0, Math.PI * 2); ctx.stroke();
    if (at.lv >= 3) {
      ctx.globalAlpha = 0.28 + 0.16 * Math.sin(ts * 0.005);
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(cx, anvilBottom - 8, anvSz * 0.88, anvSz * 0.21, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = 'rgba(0,0,0,0.50)';
    ctx.beginPath(); ctx.ellipse(cx, anvilBottom - 2, Math.round(anvSz * 0.46), Math.round(anvSz * 0.09), 0, 0, Math.PI * 2); ctx.fill();
    if (ART.anvil) {
      const sq = this.anvilSquash;
      const scX = 1 + sq * 0.13;
      const scY = 1 - sq * 0.13;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(Math.round(cx), Math.round(anvilBottom));
      ctx.scale(scX, scY);
      ctx.drawImage(ART.anvil, Math.round(-anvSz / 2), Math.round(anvilTop - anvilBottom), anvSz, anvSz);
      if (this.anvilFlash > 0.05) {
        const wf = getWhiteFlash(ART.anvil);
        if (wf) {
          ctx.globalAlpha = this.anvilFlash * 0.72;
          ctx.drawImage(wf, Math.round(-anvSz / 2), Math.round(anvilTop - anvilBottom), anvSz, anvSz);
        }
      }
      ctx.restore();
    }

    // 5. Dedicated 4-Pose Moonlight Blacksmith Hero (Hammer Head Lands Squarely on Top-Center Anvil Face!)
    const w = getForgeWeapon(S);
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
    const forgeSpr = ART.forgePoses?.[forgePoseKey] || ART.forgePoses?.idle0 || getEntityFrame(getActiveHeroKey(S), 0);
    const sideDist = Math.min(76, Math.round(W * 0.195));
    if (forgeSpr) {
      const heroSz = Math.round(Math.min(130, Math.max(110, anvSz * 0.86)));
      const footOffset = Math.round(heroSz * (116 / 256));
      const hx = Math.round(cx - sideDist + lungeX);
      const hFootY = anvilBottom - 22;
      ctx.fillStyle = 'rgba(4,6,16,0.52)';
      ctx.beginPath(); ctx.ellipse(hx, hFootY - 2, 28, 7.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.imageSmoothingEnabled = false;
      if (forgePoseKey === 'windup' || forgePoseKey === 'slam') {
        ctx.shadowColor = forgePoseKey === 'slam' ? '#fde047' : '#fb923c';
        ctx.shadowBlur = forgePoseKey === 'slam' ? 14 : 8;
      }
      ctx.drawImage(forgeSpr, Math.round(hx - footOffset), Math.round(hFootY - heroSz + breath), heroSz, heroSz);
      ctx.restore();
    }

    // 6. Floating Crisp HD-2D Pixel Weapon (+ Enhancement Visual Aura + Divine Fever Halo + Cracked Fracture!)
    if (w) {
      const tIdx = getWeaponTierIndex(w.lv);
      const tVis = getWeaponTierVisual(w.lv);
      const wSpr = ART.weapons[w.cls]?.[tIdx];
      const isDivine = (w.divineLeft || 0) > 0;
      const isSac = !!(S.sacrificeBuff && S.sacrificeBuff.left > 0);
      const dipY = isWindup ? (10 * windProg) : 0;
      const jitterX = isWindup ? (Math.random() - 0.5) * (3 + windProg * 5) : (w.cracked && Math.random() < 0.08 ? (Math.random() - 0.5) * 2 : 0);
      const bob = (isWindup ? 0 : Math.sin(ts * 0.0032) * 4.5) + dipY;
      const wSz = Math.round(Math.min(188, Math.max(146, H * 0.37)) * this.weaponScale);
      const auraBoost = tIdx >= 4 ? 0.16 : (tIdx >= 3 ? 0.12 : (tIdx >= 2 ? 0.08 : (tIdx >= 1 ? 0.04 : 0)));
      const wgRad = wSz * (0.60 + auraBoost + this.flash * 0.35 + (isDivine ? 0.14 : 0));
      const wg = ctx.createRadialGradient(cx, wCy + bob, 8, cx, wCy + bob, wgRad);
      const baseAura = tVis.aura || 'rgba(251,191,36,0.16)';
      wg.addColorStop(0, this.flash > 0.1 ? 'rgba(255,251,235,0.72)' : (isDivine ? 'rgba(232,121,249,0.52)' : (isSac ? 'rgba(251,146,60,0.44)' : (isWindup ? 'rgba(254,240,138,0.44)' : baseAura))));
      wg.addColorStop(0.55, this.flash > 0.1 ? `${this.flashCol}66` : (isDivine ? 'rgba(250,204,21,0.22)' : (tIdx >= 2 ? `${tVis.col}28` : 'rgba(251,191,36,0.06)')));
      wg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(cx, wCy + bob, wgRad, 0, Math.PI * 2); ctx.fill();
      // Enhancement Visual Stage Orbiting Gleam Motes (+6↑ Gold / +10↑ Moonlight / +14↑ Celestial!) — crisp 4-pt star sparkles
      if (tIdx >= 2 && !isWindup) {
        const moteN = tIdx >= 4 ? 6 : (tIdx >= 3 ? 4 : 3);
        const rx = wSz * 0.36;
        const ry = wSz * 0.16;
        for (let i = 0; i < moteN; i++) {
          const ang = ts * 0.0022 + (i * Math.PI * 2) / moteN;
          const mx = cx + Math.cos(ang) * rx;
          const my = wCy + bob + Math.sin(ang) * ry - 4;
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
        ctx.globalAlpha = 1;
      }
      // Rotating Celestial Joseon Ward Halo when 신들림 is active!
      if (isDivine) {
        drawKDotWardShield(ctx, cx, wCy + bob, wSz * 0.45, ts, { col: '#f0abfc', fillRgba: 'rgba(240,171,252,0.12)' });
      }
      ctx.restore();
      if (wSpr) {
        ctx.save(); ctx.imageSmoothingEnabled = false;
        ctx.translate(Math.round(cx + jitterX), Math.round(wCy + bob));
        if (w.pureStars > 0 || tIdx >= 1 || isWindup || isDivine || w.cracked || this.flash > 0.1) {
          ctx.shadowColor = this.flash > 0.1 ? this.flashCol : (w.cracked ? '#ef4444' : (isDivine ? '#e879f9' : (w.pureStars > 0 ? '#ef4444' : tVis.col)));
          ctx.shadowBlur = this.flash > 0.1 ? 22 : (isDivine || w.cracked ? 18 : (isWindup ? 16 : (6 + tIdx * 3)));
        }
        ctx.drawImage(wSpr, Math.round(-wSz / 2), Math.round(-wSz / 2), wSz, wSz);
        if (this.flash > 0.08) {
          const wf = getWhiteFlash(wSpr);
          if (wf) {
            ctx.globalAlpha = Math.min(0.88, this.flash * 0.85);
            ctx.drawImage(wf, Math.round(-wSz / 2), Math.round(-wSz / 2), wSz, wSz);
          }
        }
        // ⚠️ Glowing Jagged Molten Fracture Cracks when weapon is CRACKED (1-time destroy grace!)
        if (w.cracked) {
          const pulse = 0.7 + 0.3 * Math.sin(ts * 0.012);
          ctx.globalAlpha = pulse;
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.strokeStyle = '#180408'; ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(-16, -24); ctx.lineTo(-4, -8); ctx.lineTo(-10, 4); ctx.lineTo(14, 22);
          ctx.moveTo(-4, -8); ctx.lineTo(15, -14);
          ctx.stroke();
          ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 2.6;
          ctx.stroke();
          ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.2;
          ctx.stroke();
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
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = rg.col;
      ctx.lineWidth = Math.max(1.2, (rg.lw || 3.5) * rg.life);
      ctx.globalAlpha = Math.max(0, rg.life * 0.9);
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
      // White-hot molten tip
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(p.x - 1), Math.round(p.y - 1), 2.2, 2.2);
    }
    ctx.restore();

    // 9. Warm Workshop Radial Illumination Pulse on Impact (Huge Weight, ZERO Motion Sickness!)
    if (this.flash > 0.04) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const rf = ctx.createRadialGradient(cx, strikeY - 24, 14, cx, strikeY - 24, W * 0.85);
      rf.addColorStop(0, `${this.flashCol}${Math.round(this.flash * 115).toString(16).padStart(2, '0')}`);
      rf.addColorStop(0.5, `${this.flashCol}${Math.round(this.flash * 42).toString(16).padStart(2, '0')}`);
      rf.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rf;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // 10. Auto-Fitted Result Stamp (Cleanly Above Weapon Tip — ZERO Overlap!)
    if (this.stamp) {
      const st = this.stamp;
      const stY = Math.max(134, Math.min(wCy - 86, 152));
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
      ctx.font = '800 12.5px -apple-system, sans-serif'; ctx.fillStyle = '#fffaf0';
      ctx.fillText(st.sub, 0, 16, bw - 20);
      ctx.restore();
    }
  }
}
