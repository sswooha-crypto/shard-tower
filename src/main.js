/**
 * main.js — 《모루의 탑 : 달빛 대장간》 v3.4 Orchestrator (Pure-Trait Armors · 6 Functional Armor Enchants · Compact Lobby)
 * - Unified Single Avatar ("가상의 나"): Weapon + Weapon-Locked Offhand + Pure-Trait 3-Armor + Shared Armor Enchant + 3-Line Tactics
 * - ZERO Artificial Armor Rock-Paper-Scissors! Pure Albion-style Armor Traits + 6 Unlockable Enchants (1-time Gold Unlock -> Free Swap)
 * - Dedicated High-Readability Avatar Setup Sheet (#modalAvatarSetup) accessible from Sticky Lobby, Duel Result, and Auto-Hunt!
 */

import {
  WEAPON_CLASSES, WEAPON_ORDER, ARMORS, ARMOR_ENCHANTS, ARCHETYPE_META, HUNT_BUFFS, DUEL_RIVALS,
  RULE1_CONDS, RULE1_ACTS, RULE2_CONDS, RULE3_MOVES, TACTIC_PRESETS, AVATAR_THEMES, MAX_V1_FLOOR, MAX_TOWER_DOM_FLOOR,
  MAX_ASCENSION_TIER, getTowerRealm, getNextAscensionReqFloor, getGrandGovernorBonus,
  ZONE_THRONE_FLOORS, MARTIAL_SCHOOLS, ASCENSION_MINDS, ASCENSION_MIND_ORDER,
  WEAPON_MARTIAL_TREES, WEAPON_EXTREMES, MAX_WEAPON_MASTERY_LV, EXTREME_UNLOCK_MASTERY_LV, EXTREME_UNLOCK_FLOOR, EXTREME_SWITCH_GOLD, HIDDEN_CLASS_PREVIEWS,
  calcMasteryXpNeeded, calcMasteryUpgradeCost, calcMasteryBonus, isExtremeUnlocked,
  MAX_RAW_BONUS, RAW_STAT_PCT_PER, RAW_CRIT_PCT_PER, ELIXIR_SHOP_GOLD,
  CHARM_SHARDS_PER_CHARM, DAILY_RANKER_REWARD_CAP, DAILY_DUNGEON_KEY_CAP, DAILY_DUNGEON_FREE_PER_ID, MAX_DISPATCH_SLOTS,
  getRawPrestigeBadge, DUNGEON_ORDER, DUNGEON_DEFS, buildDungeonBossRival,
  DISPATCH_ORDER, DISPATCH_TIERS, calcDispatchGreatChance, calcDispatchReward,
  CATCHUP_MAX_FLOOR, CATCHUP_BONUS_PCT, getCatchupBonus,
  DAILY_QUESTS, DAILY_ALL_CLEAR_REWARD, ACHIEVEMENTS,
  IAP_LIVE_ENABLED, REWARDED_AD_DAILY_CAP, REWARDED_AD_REWARD, REWARDED_AD_FULL_BONUS, FAIR_SUPPORT_PACK, OPEN_BETA_FREE_AD,
  TICKET_SHARDS_PER_TICKET, VOUCHER_IAP_TIERS, CLIMB_PASS_MILESTONES,
  PATRON_TIERS, getPatronBonus, getBlackMarketPerk,
  BETA_TICKET_STARTER_GRANT, BETA_TICKET_PACKS,
  HAMMER_TIERS, ANVIL_TIERS, getHammerTier, getAnvilTier,
  PIONEER_REWARD, PIONEER_RANK_REWARDS, PIONEER_HALL_OF_FAME, LIVE_HALL_OF_FAME_FALLBACK, getPioneerRewardMeta,
  DAILY_RANK_REWARD_TIERS, getDailyRankReward, RANKER_SPARRING_NPCS, pickRankerMatchups,
  LAUNCH_PATCH_NOTES, MAJOR_UPDATE_ALERT, buildTransparentRateTable,
  DUEL_WEAPONS_V5, DUEL_V5_CONST, DUEL_ARMORS_V5, TALISMANS, BASIC_TOME_ORDER, TALISMAN_ORDER, ALL_MARTIAL_ORDER, TALISMAN_CAT_META, BOARD_PRESETS,
  getDefaultBoardForWeapon, normalizeBoard, calcDuelFighterStats, analyzeBoardSynergies, evaluateTimelineMatchup, getRivalCounterHint,
  getUnlockedMartialSlots, getNextBossTomeMilestone, getBossTomesAtFloor, getRivalRecommendedTomes,
  optimizeBoardOrder, calcThroneHoldBonus, calcZoneThroneIncome, calcAscensionBonus,
  getWeaponTierIndex, getWeaponTierVisual, getWeaponDisplayName,
  getUnlockedRawSlots, getNextRawSlotMilestone,
  getValidEnchant, calcLoadoutStats, getMoveRelation, getRulesSummary,
  normalizeRules, calcAccruedPassive, calcPassiveRates, generateTowerInvader, resolveAsyncDefenseCheck,
  calcEnhanceCost, calcElixirCost, calcEnhanceOdds, calcSacrificeBonus, calcSacrificeInheritance,
  calcEstimatedAuctionValue, calcWeaponSellGold, calcLiveWeaponRankScore,
  getForgeChronicle, fmtNum, TAX_THRONE_CONFIG, getDefaultHuntFloor, getThroneUnlockStatus,
  calcFloorClearGold, calcBgClimbCheck, getHuntRecommendedLv,
} from './balance.js?v=9200';
import {
  loadState, saveState, clearLocalSave, getAvatarLoadout, getEquippedWeapon, getForgeWeapon,
  getActiveArmor, getActiveEnchant, isEnchantUnlocked, setAvatarEnchant, unlockAvatarEnchant,
  getActiveBoard, isTalismanUnlocked, unlockTalisman, setAvatarBoard, swapBoardSlots, equipTalismanInSlot,
  getWeaponMastery, grantWeaponMasteryXp, upgradeWeaponMastery, setWeaponExtreme, swapWeaponSkillSlots, setWeaponSkillOrder,
  setOccupiedThrone, setAscensionMind, performSoftAscension,
  syncBossUnlockedTomes, getActiveOffhand, equipWeapon, setAvatarArmor, setAvatarOffhand,
  setAvatarRules, isWeaponEquipped, getLiveBestWeapon, makeWeapon,
  getHeroKeyForWeapon, getAvatarThemeColor,
  ensureDailyReset, getDungeonFreeLeft, consumeDungeonEntry, craftCharmFromShards, isWeaponDispatched, startWeaponDispatch, claimWeaponDispatch,
  incrementDailyQuest, claimDailyQuest, claimDailyAllClear,
  getAchievementProgress, claimAchievement, countClaimableQuestsAndAch,
  claimRewardedAdSupply, purchaseFairSupportPack, craftTicketFromShards, redeemTicketPack,
  applyVerifiedIapPurchase, syncIapSummaryFromServer,
  claimClimbPassMilestone, countClaimableClimbPass, getBlackMarketView, buyBlackMarketItem, refreshBlackMarket,
  upgradeForgeTool, canUpgradeAnyForgeTool,
  claimPioneerReward, claimAccountLinkReward, claimDailyRankReward, applyCouponReward, exportSaveCode, decodeSaveCode, applyRestoredState,
} from './state.js?v=9200';
import { loadAllAssets, getChapterBgKey, sfx, bgm, isPreviewAudioGuarded, setForcePreviewAudio } from './assets.js?v=9200';
import { ForgeController } from './forge.js?v=9200';
import { DuelController } from './duel.js?v=9200';
import { TowerController } from './tower.js?v=9200';
import { recordEvent, getFunnelSummary } from './telemetry.js?v=930';
import {
  getMpStatus, initMultiplayer, setMultiplayerMode, refreshLiveWorld,
  getLiveTowerRivals, getLiveRankingsCache, getTaxVaultSummary, claimTaxThroneVault,
  recordHuntTaxTribute, syncAvatarSnapshot, reportTowerVictory, reportRevengeResolved,
  fetchCloudBackup, redeemCouponCode, clearAuthSessionForFreshStart, deleteMyAccountOnServer,
  verifyIapReceiptOnServer, fetchMyIapSummary,
  getAuthAccountInfo, linkGuestWithEmail, loginWithEmail, sendPasswordResetEmail,
  updateAccountPassword, consumeRecoveryHashFromUrl,
} from './multiplayer.js?v=9200';

// v9.19.0: Custom HD Joseon Moonlight Crest & Shard Icons (replaces sports-medal emoji)
const CREST_IC = '<img class="ic-crest" src="./art/sprites/crest_moonlight.png?v=9200" alt="달빛 증표" />';
const SHARD_IC = '<img class="ic-crest" src="./art/sprites/crest_shard.png?v=9200" alt="증표 조각" />';
const CREST_SM = '<img class="ic-crest sm" src="./art/sprites/crest_moonlight.png?v=9200" alt="달빛 증표" />';
const SHARD_SM = '<img class="ic-crest sm" src="./art/sprites/crest_shard.png?v=9200" alt="증표 조각" />';

const S = loadState();
ensureDailyReset(S);
let activeView = 'forge';
let activeTowerSubtab = 'climb'; // 'climb' | 'dungeon' | 'dispatch'
const selectedDungeonStage = { scrolls: 1, charm: 1, gold: 1 };
let dispatchPickWeaponId = null;
let dispatchPickTierId = 'short';
let lastDuelReturnTarget = 'duel'; // 'duel' | 'dungeon' | 'rank'
let questsModalTab = 'daily'; // 'daily' | 'ach'
let ratesModalTab = 'enhance'; // 'enhance' | 'salvage' | 'dispatch'
let adPreviewRunning = false;
let rankFilter = 'all';
let activeTowerView = (S.activeTower === 2 && (S.ascensionTier || 0) >= 1) ? 2 : 1;
let selectedTowerFloor = S.occupiedZoneFloor
  ? Math.min(100, (S.occupiedTower === activeTowerView ? S.occupiedZoneFloor : 10))
  : 10;
let floorMapPage = selectedTowerFloor > 50 ? 1 : 0;
let activeScoutRival = null;
let selectedBuffId = null;
let pausedTowerForSetup = false;

function _getHeldMinutes(now = Date.now()) {
  if (!S.occupiedZoneFloor || !S.occupiedSinceAt) return 0;
  return Math.max(0, (now - S.occupiedSinceAt) / 60000);
}

function _prestigeBadgeHtml(pureStars = 0) {
  const b = getRawPrestigeBadge(pureStars);
  if (!b) return '';
  return ` <span class="prestige-badge ${b.tier}">${b.label}</span>`;
}

function _fmtCountdown(ms) {
  const sec = Math.max(0, Math.ceil(Number(ms || 0) / 1000));
  if (sec <= 0) return '완료!';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}시간 ${String(m).padStart(2, '0')}분`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
let selectedBoardSlot = 0;
let setupModalTab = 'board';
let tomeFilterCat = 'all';
let pickedTomeId = null;
let pickedSlotMode = false;
let lastDragEndAt = 0;
let activeDragCleanup = null;

const $ = (id) => document.getElementById(id);

let toastT = null;
function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('show'), 2400);
}

// =========================================================================
// 6-BOARD LIVE WEAPON RANKING & THRONE MAINTENANCE BONUS
// =========================================================================
function buildRankBoard(filterCls = 'all') {
  const rows = [];
  const seenKeys = new Set();
  for (const r of getLiveRankingsCache()) {
    if (r.isMe) continue;
    if (filterCls !== 'all' && r.cls !== filterCls) continue;
    const key = r.user_id ? `u:${r.user_id}` : `${r.nick}:${r.cls}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    const pMeta = getPioneerRewardMeta(r.pioneer_tier);
    const pioneer = pMeta ? pMeta.badge : '';
    rows.push({
      me: false, isLiveUser: true, ownerKey: key,
      nick: `🌐${pioneer} ${r.nick}`,
      title: `🌐 실서버 랭커 (${r.dominated_floor || 0}F)`,
      rival: {
        id: `live_rank_${r.weapon_id}`,
        floor: Math.max(1, r.dominated_floor || 1),
        nick: r.nick,
        weapon: { cls: r.cls, lv: r.lv, pureStars: r.pureStars },
        armor: r.armor, enchant: r.enchant, offhand: r.offhand, rules: r.rules,
        bountyGold: Math.max(220, Math.round(calcEstimatedAuctionValue(r.lv, r.pureStars) * 0.25)),
        bountyStones: Math.max(2, Math.floor(r.lv / 2)),
      },
      cls: r.cls, lv: r.lv, pureStars: r.pureStars,
      armor: r.armor, enchant: r.enchant, offhand: r.offhand,
      score: Number(r.rank_score || calcLiveWeaponRankScore({ lv: r.lv, pureStars: r.pureStars })),
    });
  }
  for (const r of RANKER_SPARRING_NPCS) {
    if (filterCls !== 'all' && r.weapon.cls !== filterCls) continue;
    rows.push({
      me: false, isLiveUser: false, isSparringNpc: true, nick: r.nick, title: r.title, rival: r,
      cls: r.weapon.cls, lv: r.weapon.lv, pureStars: r.weapon.pureStars || 0,
      armor: r.armor, enchant: r.enchant || 'aegis', offhand: r.offhand,
      score: calcLiveWeaponRankScore(r.weapon),
    });
  }
  const myBest = getLiveBestWeapon(S, filterCls === 'all' ? null : filterCls);
  if (myBest) {
    const myArm = getActiveArmor(S, myBest.cls);
    const myEnc = getActiveEnchant(S);
    const myOh = getActiveOffhand(S, myBest.cls);
    const pMetaMe = getPioneerRewardMeta(S.pioneerTier);
    const pioneer = pMetaMe ? pMetaMe.badge : '';
    rows.push({
      me: true, nick: `${pioneer}${S.avatarName || '달빛 검객'} (내 아바타)`, title: myBest.makerMark || '달빛 대장장이', rival: null,
      cls: myBest.cls, lv: myBest.lv, pureStars: myBest.pureStars || 0,
      armor: myArm.id, enchant: myEnc.id, offhand: myOh.id,
      score: calcLiveWeaponRankScore(myBest) + 1,
    });
  }
  rows.sort((a, b) => b.score - a.score);
  return rows;
}

function getMyRank(filterCls = 'all') {
  const rows = buildRankBoard(filterCls);
  const idx = rows.findIndex(r => r.me);
  return idx >= 0 ? (idx + 1) : rows.length + 1;
}

function getMyBestBoardRank() {
  let best = getMyRank('all');
  const seen = new Set(S.weapons.map(w => w.cls));
  for (const cls of seen) {
    const r = getMyRank(cls);
    if (r < best) best = r;
  }
  return best;
}

// =========================================================================
// REAL-TIME ONLINE AUTO-DEPOSIT + OFFLINE/TAX BANK CLAIM SEPARATION
// =========================================================================
let _lastPassiveSaveAt = Date.now();

function settleOfflinePassiveOnReturn(now = Date.now()) {
  const lastMs = Number(S.lastIncomeClaimAt || now);
  const elapsedSec = Math.max(0, (now - lastMs) / 1000);
  if (elapsedSec < 60) return false;
  const bestR = getMyBestBoardRank();
  const acc = calcAccruedPassive(S, now, bestR);
  if (acc.gold > 0 || acc.stones > 0 || acc.charmShards > 0 || acc.scrolls > 0) {
    S.offlineBankGold = (S.offlineBankGold || 0) + acc.gold;
    S.offlineBankStones = (S.offlineBankStones || 0) + acc.stones;
    S.offlineBankShards = (S.offlineBankShards || 0) + (acc.charmShards || 0);
    S.offlineBankScrolls = (S.offlineBankScrolls || 0) + (acc.scrolls || 0);
    S.offlineBankMins = Math.min(240, +((S.offlineBankMins || 0) + acc.mins).toFixed(1));
  }
  S.lastIncomeClaimAt = now;
  saveState(S);
  return acc.gold > 0 || acc.stones > 0 || acc.charmShards > 0 || acc.scrolls > 0;
}

function tickOnlineAutoIncome(now = Date.now()) {
  const lastMs = Number(S.lastIncomeClaimAt || now);
  const elapsedSec = Math.max(0, (now - lastMs) / 1000);
  if (elapsedSec >= 60) {
    settleOfflinePassiveOnReturn(now);
    return;
  }
  if (elapsedSec <= 0.05) return;
  const rates = calcPassiveRates(
    S.occupiedZoneFloor || S.dominatedFloor || 0,
    S.bestFloor || 0,
    getMyBestBoardRank(),
    S.defenseStreak || 0,
    false,
    S.occupiedTower || 1,
    _getHeldMinutes(now),
  );
  const inActiveHunt = (activeView === 'tower' && tower.active);
  const liveGoldPerMin = inActiveHunt
    ? Math.round(rates.towerGoldPerMin * rates.throneMult)
    : rates.totalGoldPerMin;
  const liveStonesPerMin = inActiveHunt
    ? +(rates.towerStonesPerMin * rates.throneMult).toFixed(2)
    : rates.totalStonesPerMin;

  S.lastIncomeClaimAt = now;
  if (liveGoldPerMin <= 0 && liveStonesPerMin <= 0 && (rates.shardsPerHour || 0) <= 0) return;

  const elapsedMin = elapsedSec / 60;
  const elapsedHr = elapsedSec / 3600;
  S.passiveGoldCarry = (S.passiveGoldCarry || 0) + liveGoldPerMin * elapsedMin;
  S.passiveStoneCarry = (S.passiveStoneCarry || 0) + liveStonesPerMin * elapsedMin;
  S.passiveShardCarry = (S.passiveShardCarry || 0) + (rates.shardsPerHour || 0) * elapsedHr;
  S.passiveScrollCarry = (S.passiveScrollCarry || 0) + (rates.scrollsPerHour || 0) * elapsedHr;
  const addG = Math.floor(S.passiveGoldCarry);
  const addS = Math.floor(S.passiveStoneCarry);
  const addSh = Math.floor(S.passiveShardCarry);
  const addSc = Math.floor(S.passiveScrollCarry);
  S.passiveGoldCarry -= addG;
  S.passiveStoneCarry -= addS;
  S.passiveShardCarry -= addSh;
  S.passiveScrollCarry -= addSc;

  if (addG > 0 || addS > 0 || addSh > 0 || addSc > 0) {
    S.gold += addG;
    S.stones += addS;
    if (addSh > 0) S.charmShards = (S.charmShards || 0) + addSh;
    if (addSc > 0) S.scrolls = (S.scrolls || 0) + addSc;
    if ($('hudGold')) $('hudGold').textContent = fmtNum(S.gold);
    if ($('hudStones')) $('hudStones').textContent = fmtNum(S.stones);
    if (addSh > 0 || addSc > 0) {
      showToast(`👑 대관리자 자동 징수!${addSh > 0 ? ` 🧿조각+${addSh}` : ''}${addSc > 0 ? ` · 📜수련서+${addSc}` : ''}`);
    }
    if (now - _lastPassiveSaveAt >= 5000) {
      saveState(S);
      _lastPassiveSaveAt = now;
    }
  }
}

async function claimPassiveIncome() {
  const now = Date.now();
  settleOfflinePassiveOnReturn(now);
  const offG = Math.floor(S.offlineBankGold || 0);
  const offS = Math.floor(S.offlineBankStones || 0);
  const offSh = Math.floor(S.offlineBankShards || 0);
  const offSc = Math.floor(S.offlineBankScrolls || 0);
  const tax = getTaxVaultSummary(S, now);
  const hasTax = tax.holdsAny && tax.totalGold > 0;
  if (offG <= 0 && offS <= 0 && offSh <= 0 && offSc <= 0 && !hasTax) {
    showToast('🟢 온라인 자동 수급 중입니다! (오프라인 복귀·왕좌 세금이 쌓이면 여기서 수령)');
    return;
  }
  S.gold += offG;
  S.stones += offS;
  S.charmShards = (S.charmShards || 0) + offSh;
  S.scrolls = (S.scrolls || 0) + offSc;
  S.offlineBankGold = 0;
  S.offlineBankStones = 0;
  S.offlineBankShards = 0;
  S.offlineBankScrolls = 0;
  S.offlineBankMins = 0;
  let taxClaimed = 0;
  if (hasTax) {
    const tr = await claimTaxThroneVault(S, now);
    if (tr.ok) taxClaimed = tr.gold;
  }
  saveState(S);
  sfx.play('clear', 0.65, 1.08, 60);
  const totalG = offG + taxClaimed;
  const titlePrefix = offG > 0 ? '🎁 오프라인·세금 수령!' : '💰 왕좌 세금 수령!';
  showToast(`${titlePrefix} 🪙+${fmtNum(totalG)}G${(offG > 0 && taxClaimed > 0) ? ` (💰세금 +${fmtNum(taxClaimed)}G)` : ''}${offS > 0 ? ` · 🪨+${offS}` : ''}${offSh > 0 ? ` · 🧿조각+${offSh}` : ''}${offSc > 0 ? ` · 📜+${offSc}` : ''}`);
  refreshAllUI();
}

function _getBgClimbStatus() {
  if (!S.pickedStarter || (S.bestFloor || 0) < 1 || S.cfg.autoClimb === false || (S.bestFloor || 0) >= MAX_V1_FLOOR) {
    return { active: false, walled: false, nextFloor: Math.min(MAX_V1_FLOOR, (S.bestFloor || 0) + 1), remSec: 0, recLv: 0 };
  }
  const nextFloor = Math.min(MAX_V1_FLOOR, (S.bestFloor || 0) + 1);
  const av = getAvatarLoadout(S);
  const lo = calcLoadoutStats(av.weapon, av.armor.id, av.offhand.id, 0, av.rules, av.enchant.id);
  const wm = getWeaponMastery(S, av.weapon?.cls || 'hwando');
  const chk = calcBgClimbCheck(lo, nextFloor, wm.lv, S.ascensionTier || 0, S.cfg?.turbo || 1);
  if (S.autoClimbWallFloor === nextFloor || !chk.ok) {
    return { active: false, walled: true, nextFloor, remSec: 0, recLv: chk.recLv, chk };
  }
  const remSec = Math.max(1, Math.ceil(chk.secPerFloor - (S.bgClimbCarrySec || 0)));
  return { active: true, walled: false, nextFloor, remSec, recLv: chk.recLv, chk };
}

function tickBackgroundAutoClimb(now = Date.now()) {
  const prevMs = Number(S.lastBgClimbAt || now);
  S.lastBgClimbAt = now;
  const inLiveClimb = (activeView === 'tower' && activeTowerSubtab === 'climb' && tower.active);
  // v9.6.1: Never background-climb before the player has entered Auto-Hunt & cleared 1F once (fixes fresh start jumping straight to Lv.6!)
  if (inLiveClimb || !S.pickedStarter || (S.bestFloor || 0) < 1 || S.cfg.autoClimb === false || (S.bestFloor || 0) >= MAX_V1_FLOOR) {
    return false;
  }
  const dtSec = Math.max(0, Math.min(600, (now - prevMs) / 1000));
  if (dtSec < 0.2) return false;

  let nextFloor = Math.min(MAX_V1_FLOOR, (S.bestFloor || 0) + 1);
  if (S.autoClimbWallFloor === nextFloor) return false;

  const av = getAvatarLoadout(S);
  const eqCls = av.weapon?.cls || 'hwando';
  const lo = calcLoadoutStats(av.weapon, av.armor.id, av.offhand.id, 0, av.rules, av.enchant.id);
  let wm = getWeaponMastery(S, eqCls);
  let chk = calcBgClimbCheck(lo, nextFloor, wm.lv, S.ascensionTier || 0, S.cfg?.turbo || 1);
  if (!chk.ok) {
    S.autoClimbWallFloor = nextFloor;
    S.bgClimbCarrySec = 0;
    saveState(S);
    showToast(`🧱 자동 등반 ${nextFloor}F 벽 도달 (권장 +${chk.recLv}강) · ${S.bestFloor || 1}F 안전 자동 수급 유지!`);
    return false;
  }

  S.bgClimbCarrySec = (S.bgClimbCarrySec || 0) + dtSec;
  let climbed = 0;
  let totalG = 0;
  let totalS = 0;
  let totalSc = 0;
  let gotElixir = 0;
  let lastFl = S.bestFloor || 0;
  let unlockedThroneFl = 0;

  while (climbed < 15 && (S.bestFloor || 0) < MAX_V1_FLOOR) {
    nextFloor = Math.min(MAX_V1_FLOOR, (S.bestFloor || 0) + 1);
    wm = getWeaponMastery(S, eqCls);
    chk = calcBgClimbCheck(lo, nextFloor, wm.lv, S.ascensionTier || 0, S.cfg?.turbo || 1);
    if (!chk.ok) {
      S.autoClimbWallFloor = nextFloor;
      S.bgClimbCarrySec = 0;
      break;
    }
    if (S.bgClimbCarrySec < chk.secPerFloor) break;
    S.bgClimbCarrySec -= chk.secPerFloor;

    const prevBest = Number(S.bestFloor || 0);
    const isBoss = (nextFloor % 5 === 0);
    const catchup = getCatchupBonus(prevBest);
    const clearGold = Math.round(calcFloorClearGold(nextFloor, 0, 0) * 1.50 * catchup.goldMult);
    const addStones = isBoss ? 3 : 1;
    const addScrolls = isBoss ? 2 : 1;
    const addElixir = (nextFloor === 10 && prevBest < 10) ? 1 : 0;

    S.bestFloor = nextFloor;
    S.selectedFloor = nextFloor;
    S.huntFloorManual = false;
    S.autoClimbWallFloor = 0;
    if (nextFloor >= MAX_V1_FLOOR) S.tower1Cleared100 = true;
    if (S.onboard && !S.onboard.hunted) S.onboard.hunted = true;
    S.gold += clearGold;
    S.stones += addStones;
    S.scrolls = (S.scrolls || 0) + addScrolls;
    if (addElixir) S.elixirs += addElixir;
    grantWeaponMasteryXp(S, eqCls, Math.round((isBoss ? 45 : 22) * catchup.xpMult));

    climbed++;
    totalG += clearGold;
    totalS += addStones;
    totalSc += addScrolls;
    gotElixir += addElixir;
    lastFl = nextFloor;
    if (nextFloor >= 20 && nextFloor % 10 === 0) unlockedThroneFl = nextFloor;
  }

  if (climbed > 0) {
    saveState(S);
    syncAvatarSnapshot(S, getEquippedWeapon(S));
    if ($('hudGold')) $('hudGold').textContent = fmtNum(S.gold);
    if ($('hudStones')) $('hudStones').textContent = fmtNum(S.stones);
    const throneTag = unlockedThroneFl ? ` · 👑 ${unlockedThroneFl}F 왕좌 해금!` : '';
    const elxTag = gotElixir ? ' · 🧿입문 호신부+1!' : '';
    const wallTag = S.autoClimbWallFloor ? ` (🧱 ${S.autoClimbWallFloor}F 벽)` : '';
    showToast(climbed === 1
      ? `🗼 자동 등반 ${lastFl}F 돌파! 🪙+${fmtNum(totalG)}G · 📜+${totalSc}${elxTag}${throneTag}${wallTag}`
      : `🗼 백그라운드 자동 등반 ${climbed}층 돌파 → ${lastFl}F! 🪙+${fmtNum(totalG)}G · 📜+${totalSc}${throneTag}${wallTag}`);
    if (activeView === 'duel' && $('duelLobby')?.style.display !== 'none') renderDuelLobby();
    updateIncomeWidgets();
    return true;
  }
  return false;
}

function updateIncomeWidgets() {
  const bestR = getMyBestBoardRank();
  const now = Date.now();
  const rates = calcPassiveRates(
    S.occupiedZoneFloor || S.dominatedFloor || 0,
    S.bestFloor || 0,
    bestR,
    S.defenseStreak || 0,
    false,
    S.occupiedTower || 1,
    _getHeldMinutes(now),
  );
  const offG = Math.floor(S.offlineBankGold || 0);
  const offS = Math.floor(S.offlineBankStones || 0);
  const claimableGold = offG;
  const claimableStones = offS;
  const hasClaimable = (claimableGold > 0 || claimableStones > 0);
  const hasRate = rates.totalGoldPerMin > 0;
  const bg = _getBgClimbStatus();

  const fPill = $('forgeIncomePill');
  const fBtn = $('btnClaimForge');
  if (fPill) {
    if (hasClaimable) {
      fPill.style.display = 'flex';
      $('forgeIncomeTxt').textContent = `🎁 오프라인 수령 🪙+${fmtNum(claimableGold)}G${claimableStones > 0 ? ` 🪨+${fmtNum(claimableStones)}` : ''} · 🟢+${fmtNum(rates.totalGoldPerMin)}G/분`;
      if (fBtn) { fBtn.style.display = 'inline-block'; fBtn.disabled = false; }
    } else if (bg.active) {
      fPill.style.display = 'flex';
      $('forgeIncomeTxt').textContent = `🗼 자동등반 ${S.bestFloor || 0}→${bg.nextFloor}F (${bg.remSec}s)${hasRate ? ` · +${fmtNum(rates.totalGoldPerMin)}G/분` : ''}`;
      if (fBtn) fBtn.style.display = 'none';
    } else if (bg.walled && hasRate) {
      fPill.style.display = 'flex';
      $('forgeIncomeTxt').textContent = `🧱 ${bg.nextFloor}F 벽(권장+${bg.recLv}) · 사냥 ${S.bestFloor || 0}F (+${fmtNum(rates.totalGoldPerMin)}G/분)`;
      if (fBtn) fBtn.style.display = 'none';
    } else if (hasRate) {
      fPill.style.display = 'flex';
      const occTxt = S.occupiedZoneFloor
        ? `${S.occupiedTower === 2 ? '2탑 ' : ''}${S.occupiedZoneFloor}F 왕좌`
        : '무소유';
      $('forgeIncomeTxt').textContent = `🟢 자동수급 · ${occTxt} · 사냥 ${S.bestFloor || 0}F (+${fmtNum(rates.totalGoldPerMin)}G/분)`;
      if (fBtn) fBtn.style.display = 'none';
    } else {
      fPill.style.display = 'none';
    }
  }

  const dTxt = $('duelIncomeTxt');
  const dBtn = $('btnClaimDuel');
  if (dTxt && dBtn) {
    if (hasClaimable) {
      dTxt.textContent = `🪙 +${fmtNum(claimableGold)}${claimableStones > 0 ? ` · 🪨+${claimableStones}` : ''}`;
      dBtn.style.display = 'inline-block';
      dBtn.disabled = false;
    } else if (hasRate) {
      dTxt.textContent = `🟢 ${fmtNum(rates.totalGoldPerMin)}G/분 자동`;
      dBtn.style.display = 'none';
    } else {
      dTxt.textContent = '10F 점령 시 자동수급';
      dBtn.style.display = 'none';
    }
  }
}

// =========================================================================
// CONTROLLERS (FORGE, 100% AUTO AVATAR 1:1 DUEL, 100% AUTO-HUNT TOWER)
// =========================================================================
const forge = new ForgeController($('forgeCanvas'), () => S, (out) => {
  if (out && out.kind !== 'anim_done') {
    incrementDailyQuest(S, 'dq_enhance', 1);
    if (S.onboard && !S.onboard.enhanced && (S.maxEnhanceEver || 0) >= 1) S.onboard.enhanced = true;
    if (out.kind === 'success' || out.kind === 'great' || out.kind === 'pure') {
      S.autoClimbWallFloor = 0; // Weapon upgraded -> resume background auto-climb!
    }
    recordEvent('enhance', { kind: out.kind, oldLv: out.oldLv });
    saveState(S);
    syncAvatarSnapshot(S, getEquippedWeapon(S));
  }
  refreshAllUI();
});

function syncLiveBoardEl(el, ft) {
  if (!el || !ft || !Array.isArray(ft.slots)) return;
  if (ft.slots.length === 0) {
    if (el.dataset.sig !== 'empty') {
      el.dataset.sig = 'empty';
      el.innerHTML = `<div class="duel-empty-board">${ft.weaponInfo?.icon || '⚔️'} 순수 무기 + 기본 3초식 준비</div>`;
    }
    return;
  }
  const sig = ft.slots.map(s => `${s.id}:${s.idx}`).join('|');
  if (el.dataset.sig !== sig || el.children.length !== ft.slots.length) {
    el.dataset.sig = sig;
    el.innerHTML = ft.slots.map(s => {
      const startAt = (DUEL_V5_CONST.slotStartTimes[s.idx] ?? 1.0).toFixed(1);
      return `
        <div class="b-card">
          <div class="b-cd-fill"></div>
          <span class="b-idx">${s.idx + 1}번·${startAt}s</span>
          <span class="b-badge"></span>
          <div class="b-ic">${s.icon}</div>
          <div class="b-name">${s.label}</div>
          <div class="b-cd-txt">${s.baseCd.toFixed(1)}s</div>
        </div>
      `;
    }).join('');
  }
  const cards = el.children;
  for (let i = 0; i < ft.slots.length; i++) {
    const s = ft.slots[i];
    const c = cards[i];
    if (!c) continue;
    const pct = Math.max(0, Math.min(100, (s.prog / Math.max(0.1, s.baseCd)) * 100));
    const fill = c.firstElementChild;
    const badge = c.children[2];
    const cdTxt = c.children[5];
    if (fill) fill.style.height = `${pct.toFixed(0)}%`;
    c.classList.toggle('frozen', s.freezeT > 0);
    c.classList.toggle('firing', s.flashT > 0.14);
    if (badge) {
      badge.textContent = s.freezeT > 0 ? '❄️' : (s.flashT > 0.14 ? '⚡' : '');
    }
    if (cdTxt) {
      const rem = Math.max(0, s.baseCd - s.prog);
      cdTxt.textContent = s.freezeT > 0 ? `❄️${s.freezeT.toFixed(1)}` : `${rem.toFixed(1)}s`;
    }
  }
}

function renderStatusPillsHtml(ft) {
  const arr = [];
  if (ft.weaponInfo) {
    const remW = Math.max(0, ft.weaponInfo.cd - ft.weaponInfo.prog);
    arr.push(`<span class="dsp wp">${ft.weaponInfo.icon}${remW.toFixed(1)}s</span>`);
  }
  if (ft.atkBuff) arr.push('<span class="dsp" style="color:#5eead4;border-color:#2dd4bf;">🍃질풍↑</span>');
  if (ft.defBuff) arr.push('<span class="dsp def">🛡️방어↑</span>');
  if (ft.evaBuff) arr.push('<span class="dsp eva">💨회피↑</span>');
  if (ft.shred) arr.push('<span class="dsp shred">💔파갑</span>');
  if (ft.shield > 0) arr.push(`<span class="dsp sh">🛡️${fmtNum(ft.shield)}</span>`);
  if (ft.burn > 0) arr.push(`<span class="dsp br">🔥${ft.burn}</span>`);
  if (ft.poison > 0) arr.push(`<span class="dsp po">🩸${ft.poison}</span>`);
  if (ft.thorns) arr.push(`<span class="dsp th">🌵가시</span>`);
  return arr.join('');
}

function _render8StatGridHtml(st, statMult = 1) {
  const atk = Math.round((st.atk || 0) * statMult);
  const hp = Math.round((st.maxHp || 0) * statMult);
  const critPct = Math.round((st.crit || 0) * 100);
  const comboPct = Math.round((st.combo || 0) * 100);
  const penPct = Math.round((st.pen || 0) * 100);
  const defVal = Math.round(st.defense || 0);
  const drPct = Math.round(st.defDrPct || 0);
  const dodgePct = Math.round((st.dodge || 0) * 100);
  const counterPct = Math.round((st.counter || 0) * 100);
  return `
    <div class="stat-8grid">
      <div class="s8-cell" title="기본 공격력 (마스터리 반영)"><span class="s8-k">⚔️공격</span><span class="s8-v">${fmtNum(atk)}</span></div>
      <div class="s8-cell" title="최대 체력 (마스터리 반영)"><span class="s8-k">❤️체력</span><span class="s8-v">${fmtNum(hp)}</span></div>
      <div class="s8-cell off" title="치명타 확률 (×1.65배 · 상한 60%)"><span class="s8-k">💥치명</span><span class="s8-v">${critPct}%</span></div>
      <div class="s8-cell off" title="평타 추가 연격 확률 (상한 45%)"><span class="s8-k">⚡연격</span><span class="s8-v">${comboPct}%</span></div>
      <div class="s8-cell off" title="상대 방어 무시 + 회피 반감 (상한 60%)"><span class="s8-k">🎯관통</span><span class="s8-v">${penPct}%</span></div>
      <div class="s8-cell def" title="방어 수치 (피해 경감 = 방어/(방어+100))"><span class="s8-k">🛡️방어</span><span class="s8-v">${defVal}(${drPct}%)</span></div>
      <div class="s8-cell def" title="물리 회피 확률 (상한 30% · 필중/도술 관통)"><span class="s8-k">💨회피</span><span class="s8-v">${dodgePct}%</span></div>
      <div class="s8-cell def" title="피격·회피 시 즉시 반격 (상한 45% · 1.15s 쿨)"><span class="s8-k">🔄반격</span><span class="s8-v">${counterPct}%</span></div>
    </div>
  `;
}

const duel = new DuelController($('duelCanvas'), () => S, {
  onHud: (h) => {
    if (!h) return;
    $('dMeName').textContent = `${h.me.nick} (+${h.me.weapon.lv})`;
    $('dFoeName').textContent = `${h.foe.nick} (+${h.foe.weapon.lv})`;
    const meCls = WEAPON_CLASSES[h.me.weapon?.cls] ? h.me.weapon.cls : 'hwando';
    const foeCls = WEAPON_CLASSES[h.foe.weapon?.cls] ? h.foe.weapon.cls : 'hwando';
    const meAva = $('dMeAva');
    if (meAva && meAva.dataset.cls !== meCls) { meAva.dataset.cls = meCls; meAva.src = `./art/portraits/cls_${meCls}.png?v=9160`; }
    const foeAva = $('dFoeAva');
    if (foeAva && foeAva.dataset.cls !== foeCls) { foeAva.dataset.cls = foeCls; foeAva.src = `./art/portraits/cls_${foeCls}.png?v=9160`; }
    $('dMeHp').style.width = `${Math.max(0, Math.min(100, (h.me.hp / Math.max(1, h.me.maxHp)) * 100))}%`;
    $('dMeHpTxt').textContent = `${Math.ceil(h.me.hp)}/${h.me.maxHp}`;
    $('dFoeHp').style.width = `${Math.max(0, Math.min(100, (h.foe.hp / Math.max(1, h.foe.maxHp)) * 100))}%`;
    $('dFoeHpTxt').textContent = `${Math.ceil(h.foe.hp)}/${h.foe.maxHp}`;
    $('dMeStatus').innerHTML = renderStatusPillsHtml(h.me);
    $('dFoeStatus').innerHTML = renderStatusPillsHtml(h.foe);
    syncLiveBoardEl($('dFoeBoard'), h.foe);
    syncLiveBoardEl($('dMeBoard'), h.me);

    const tm = $('dTimer');
    tm.textContent = h.suddenDeath ? `🌑 월식 ${h.elapsed.toFixed(1)}s` : `⏱ ${h.elapsed.toFixed(1)}s`;
    tm.classList.toggle('blood', h.suddenDeath);
    $('dLiveNote').textContent = h.liveNote || '🤖 무기 평타 · 3초식 타임라인 교전 중…';
    $('btnDuelSpeed').textContent = `⏩ 배속 ×${S.cfg.turbo || 1}`;
  },
  onFinish: (res) => {
    ensureDailyReset(S);
    const r = res.rival;
    const prevWins = S.beatenRivals[r.id] || 0;
    const prevDom = S.dominatedFloor || 0;
    let gainGold = 0, gainStones = 0;
    let gainScrolls = 0, gainShards = 0, gainCharm = 0;
    let newDomUnlock = false;
    let xpGain = res.won ? 35 : 15;
    let rankerDailyGranted = false;

    const eqW = getEquippedWeapon(S);
    const eqCls = eqW?.cls || 'hwando';

    if (r.isDungeon) {
      // 🏯 1인 비급 던전 보스 토벌전 (왕좌 변동 없음 · 패배 시 열쇠 미차감!)
      const rew = r.reward || { gold: r.bountyGold || 500, stones: r.bountyStones || 2, scrolls: 1, charmShards: 0, masteryXp: 40 };
      if (res.won) {
        S.duelWins = (S.duelWins || 0) + 1;
        consumeDungeonEntry(S, r.dungeonId);
        if (!S.dungeonBestStage) S.dungeonBestStage = { scrolls: 0, charm: 0, gold: 0 };
        if (r.stage > (S.dungeonBestStage[r.dungeonId] || 0)) {
          S.dungeonBestStage[r.dungeonId] = r.stage;
        }
        gainGold = rew.gold || 0;
        gainStones = rew.stones || 0;
        gainScrolls = rew.scrolls || 0;
        gainShards = rew.charmShards || 0;
        xpGain = rew.masteryXp || 45;
        S.gold += gainGold;
        S.stones += gainStones;
        S.scrolls = (S.scrolls || 0) + gainScrolls;
        S.charmShards = (S.charmShards || 0) + gainShards;
        incrementDailyQuest(S, 'dq_dungeon', 1);
        showToast(`🏯 ${r.dungeonName} ${r.stage}단 토벌 완료! (소탕 해금!)`);
      } else {
        S.duelLosses = (S.duelLosses || 0) + 1;
        xpGain = 15;
        gainGold = Math.max(40, Math.round((rew.gold || 200) * 0.12));
        S.gold += gainGold;
      }
    } else if (r.isRankerMatch) {
      // 🏆 1:1 랭커전 (왕좌 변동 없음 · 일일 10회 🧿호신부 조각 +1 · 📜수련서 +1! 10회 이후에도 무제한 도전 & 골드/XP 획득)
      if (res.won) {
        S.duelWins = (S.duelWins || 0) + 1;
        S.duelStreak = (S.duelStreak || 0) + 1;
        gainGold = Math.max(180, Math.round((r.bountyGold || 400) * 0.35));
        gainStones = Math.max(1, Math.round((r.bountyStones || 2) * 0.5));
        if ((S.dailyRankerWins || 0) < DAILY_RANKER_REWARD_CAP) {
          S.dailyRankerWins = (S.dailyRankerWins || 0) + 1;
          gainShards = 1;
          gainScrolls = 1;
          rankerDailyGranted = true;
          showToast(`🏆 1:1 랭커전 승리 (${S.dailyRankerWins}/${DAILY_RANKER_REWARD_CAP})! 🧿호신부 조각 +1 · 📜수련서 +1!`);
        } else {
          xpGain = 20;
          showToast(`🏆 1:1 랭커전 승리! (오늘 일일 보상 ${DAILY_RANKER_REWARD_CAP}/${DAILY_RANKER_REWARD_CAP} 완료 · 골드·수련 XP 획득)`);
        }
        S.gold += gainGold;
        S.stones += gainStones;
        S.scrolls = (S.scrolls || 0) + gainScrolls;
        S.charmShards = (S.charmShards || 0) + gainShards;
        incrementDailyQuest(S, 'dq_ranker', 1);
      } else {
        S.duelLosses = (S.duelLosses || 0) + 1;
        S.duelStreak = 0;
        gainGold = Math.max(45, Math.round((r.bountyGold || 300) * 0.12));
        gainStones = 1;
        S.gold += gainGold;
        S.stones += gainStones;
      }
    } else if (res.won) {
      // 👑 1:1 구역 왕좌 점령전
      S.duelWins = (S.duelWins || 0) + 1;
      S.duelStreak = (S.duelStreak || 0) + 1;
      S.beatenRivals[r.id] = prevWins + 1;
      const rTower = r.tower || 1;
      const rZoneFl = r.floor || 10;
      const moveRes = setOccupiedThrone(S, rTower, rZoneFl, Date.now());
      if (prevDom === 0 && (S.bestFloor || 0) === 0) S.lastIncomeClaimAt = Date.now();
      activeTowerView = rTower;
      selectedTowerFloor = Math.min(100, rZoneFl === 100 ? 100 : rZoneFl + 10);
      floorMapPage = selectedTowerFloor > 50 ? 1 : 0;
      newDomUnlock = moveRes.moved || (rZoneFl > prevDom);
      const zoneRange = r.zoneRange || `${Math.max(1, rZoneFl - 9)}~${rZoneFl}F`;
      const prevTxt = moveRes.prevFloor ? ` (기존 ${moveRes.prevTower === 2 ? '2탑 ' : ''}${moveRes.prevFloor}F 자동 반납)` : '';
      showToast(`👑 ${rTower === 2 ? '2탑 ' : ''}${rZoneFl}F (${zoneRange}) 단독 점령!${prevTxt}`);
      if (rTower === 1 && rZoneFl === 100) {
        setTimeout(() => showToast('🌌 1차 탑 100F 정복! [2차 탑 승천]이 열렸습니다!'), 450);
      }
      const firstMult = prevWins === 0 ? 1.0 : 0.45;
      gainGold = Math.round(r.bountyGold * firstMult);
      gainStones = Math.max(1, Math.round(r.bountyStones * firstMult));
      gainScrolls = 1;
      if (prevWins === 0 && r.weapon.lv >= 10) {
        gainCharm = 1;
        S.elixirs = (S.elixirs || 0) + 1;
      }
      S.gold += gainGold;
      S.stones += gainStones;
      S.scrolls = (S.scrolls || 0) + gainScrolls;
    } else {
      S.duelLosses = (S.duelLosses || 0) + 1;
      S.duelStreak = 0;
      gainGold = Math.max(45, Math.round(r.bountyGold * 0.14));
      gainStones = 1;
      S.gold += gainGold;
      S.stones += gainStones;
    }
    const xpWithCatchup = Math.round(xpGain * getCatchupBonus(S.bestFloor || 0).xpMult);
    const mRes = grantWeaponMasteryXp(S, eqCls, xpWithCatchup);
    if (mRes.leveledUp) {
      setTimeout(() => showToast(`⚔️ [${WEAPON_CLASSES[eqCls]?.label}] 마스터리 Lv.${mRes.newLv} 달성!!`), 600);
    }
    if (S.onboard && !S.onboard.dueled) S.onboard.dueled = true;
    saveState(S);
    if (res.won && !r.isDungeon && !r.isRankerMatch && !String(r.id || '').startsWith('live_rank_')) {
      reportTowerVictory(S, r.serverSlot || r.floor, Number(res.elapsed || 2.0), eqW, { dmg: res.totalDmg || 0 });
    }
    syncAvatarSnapshot(S, eqW);
    recordEvent('duel_finish', { rival: r.id, tower: r.tower || 1, floor: r.floor, won: res.won, mode: r.isDungeon ? 'dungeon' : (r.isRankerMatch ? 'ranker' : 'throne') });

    const zoneTag = r.isDungeon
      ? `${r.dungeonIcon} ${r.dungeonName} ${r.stage}단`
      : (r.isRankerMatch ? `🏆 랭커` : `${(r.tower || 1) === 2 ? '2탑 ' : ''}${r.floor}F`);
    $('duelResTitle').textContent = res.won
      ? (r.isDungeon
        ? `🏯 ${r.dungeonName} ${r.stage}단 토벌 성공!!`
        : (r.isRankerMatch
          ? `🏆 1:1 랭커전 ${r.nick} 격파!!`
          : (newDomUnlock ? `👑 ${zoneTag} 구역 왕좌 단독 점령!!` : `🏆 ${zoneTag} ${r.nick} 격파 성공!!`)))
      : `💥 ${zoneTag} ${r.nick}에게 아쉽게 패배…`;
    $('duelResSub').innerHTML = res.won
      ? (r.isDungeon
        ? `교전 ${res.elapsed}초 · 잔여 체력 ${res.remainHpPct}% · <b>⚡ ${r.stage}단 즉시 소탕 해금!</b> · 숙련 +${xpGain}XP`
        : (r.isRankerMatch
          ? `교전 ${res.elapsed}초 · 일일 랭커전 보상 <b>${S.dailyRankerWins}/${DAILY_RANKER_REWARD_CAP}회</b>${rankerDailyGranted ? ' (🧿조각+1 · 📜+1 지급!)' : ''} · 숙련 +${xpGain}XP`
          : `${newDomUnlock ? `🔥 <b>${zoneTag} (${r.zoneRange || zoneTag}) 단독 점령!</b> 1인 1왕좌 수금 개시! ` : ''}교전 ${res.elapsed}초 · 잔여 체력 ${res.remainHpPct}% · 📜수련서 +${gainScrolls} · 숙련 +${xpGain}XP`))
      : `${r.isDungeon ? '🔑 <b>열쇠는 차감되지 않았습니다!</b> ' : ''}상대 잔여 체력 <b>${res.foeHpPct}%</b> · 숙련 +${xpGain}XP 획득! 무공 순서·극의 분기를 조정해 재도전하세요.`;

    const slotRowsHtml = (res.myBoardStats || []).map(s => {
      const detailParts = [`${s.fires}회`];
      if (s.dmg > 0) detailParts.push(`⚔️${fmtNum(s.dmg)}`);
      if (s.shield > 0) detailParts.push(`🛡️${fmtNum(s.shield)}`);
      if (s.heal > 0) detailParts.push(`💚${fmtNum(s.heal)}`);
      if (s.dot > 0) detailParts.push(`🔥${s.dot}`);
      if (s.controlSec > 0) detailParts.push(`❄️${s.controlSec}s`);
      return `
        <div class="contrib-row">
          <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${s.icon} ${s.label}</span>
          <div class="contrib-track"><div class="contrib-fill" style="width:${s.barPct}%;background:${s.col};"></div></div>
          <span style="font-size:10px;color:#cbd5e1;white-space:nowrap;">${detailParts.slice(0, 2).join(' ')} (${s.sharePct}%)</span>
        </div>
      `;
    }).join('');

    const rewParts = [];
    if (gainGold > 0) rewParts.push(`🪙 +${fmtNum(gainGold)}G`);
    if (gainStones > 0) rewParts.push(`🪨 +${gainStones}`);
    if (gainScrolls > 0) rewParts.push(`📜 +${gainScrolls}`);
    if (gainShards > 0) rewParts.push(`🧿 조각 +${gainShards}`);
    if (gainCharm > 0) rewParts.push(`🧿 희귀 호신부 +${gainCharm}!`);
    const rewTitle = r.isDungeon
      ? (res.won ? '🏯 비급 던전 토벌 보상' : '🛡️ 던전 수련 보상 (열쇠 보존)')
      : (r.isRankerMatch ? (res.won ? '🏆 1:1 랭커전 보상' : '🛡️ 랭커전 수련 보상') : (res.won ? '🎁 점령·수련 보상' : '🛡️ 격투 수련 보상'));

    $('btnDuelToLobby').textContent = r.isDungeon ? '🏯 던전 복귀' : (r.isRankerMatch ? '🏆 랭킹 복귀' : '🗼 탑 복귀');

    const mc = res.meCombat || {};
    const combatBarHtml = `
      <div class="combat-stat-bar">
        <span style="color:#67e8f9;">💨회피 ${mc.dodges || 0}회</span>
        <span style="color:#fbbf24;">🔄반격 ${mc.counters || 0}회</span>
        <span style="color:#fef08a;">⚡연격 ${mc.combos || 0}회</span>
        <span style="color:#93c5fd;">🛡️방어경감 ${fmtNum(mc.mitigated || 0)}</span>
      </div>
    `;

    $('duelResBody').innerHTML = `
      <div class="sec-card gold" style="text-align:center;">
        <div style="font-size:13.5px;font-weight:900;color:var(--gold-lt);">
          ${rewTitle}: ${rewParts.join(' · ')}
        </div>
      </div>
      <div class="sec-card">
        <div style="font-size:12.5px;font-weight:900;color:#5eead4;margin-bottom:6px;">
          📊 무기 · 3초식 기여도 리포트 <span style="font-size:10.5px;color:#cbd5e1;font-weight:700;">(딜 ${fmtNum(res.totalDmg)} · 방패 ${fmtNum(res.totalShield)} · 힐 ${fmtNum(res.totalHeal)})</span>
        </div>
        ${combatBarHtml}
        <div style="display:flex;flex-direction:column;gap:5px;">${slotRowsHtml}</div>
        <div style="margin-top:7px;padding:7px 8px;border-radius:7px;background:rgba(10,8,20,0.78);font-size:11px;color:#fef3c7;line-height:1.45;">
          💡 ${res.insight}
        </div>
      </div>
    `;
    $('modalDuelResult').classList.add('open');
    refreshAllUI();
  },
});

const _tHudPrev = {};
const setTextIf = (id, key, val) => {
  if (_tHudPrev[key] === val) return;
  _tHudPrev[key] = val;
  const el = $(id);
  if (el) el.textContent = val;
};
const setStyleIf = (id, prop, key, val) => {
  if (_tHudPrev[key] === val) return;
  _tHudPrev[key] = val;
  const el = $(id);
  if (el) el.style[prop] = val;
};

const tower = new TowerController($('towerCanvas'), () => S, {
  onHud: (h) => {
    const av = getAvatarLoadout(S);
    const isBoss = (h.floor % 5 === 0);
    const realm = getTowerRealm(h.floor);
    const realmTag = h.floor > 100 ? ` ${realm.icon}${realm.name}` : '';
    setTextIf('tFloor', 'floor', h.isBreakthrough
      ? (isBoss ? `🔥 ${h.floor}F 👑 보스 돌파전` : `🔥 ${h.floor}F${realmTag} 돌파전`)
      : (isBoss ? `♻️ ${h.floor}F 보스 연속` : `♻️ ${h.floor}F${realmTag} 연속`));
    setTextIf('tStreak', 'streak', h.isBreakthrough
      ? `첫 돌파 +50% · 적 ${h.left}`
      : `연속 #${h.farmCycles + 1} · 적 ${h.left}`);
    const hpPct = `${Math.round(Math.max(0, Math.min(100, (h.hp / Math.max(1, h.maxHp)) * 1000)) / 10)}%`;
    setStyleIf('tHpBar', 'width', 'hpW', hpPct);
    setTextIf('tHpTxt', 'hpTxt', `❤️ ${Math.ceil(h.hp)} / ${h.maxHp} · 💥필살기 ${h.ult}%`);
    setTextIf('tVault', 'vault', `${fmtNum(h.vaultGold)}G`);
    setTextIf('btnHuntSpeed', 'spd', `⏩ ×${S.cfg.turbo || 1}`);
    const autoOn = (S.cfg.autoClimb !== false);
    setTextIf('btnHuntAutoClimb', 'autoTxt', autoOn ? '🔁 자동등반' : '✋ 수동');
    const autoBtn = $('btnHuntAutoClimb');
    if (autoBtn) autoBtn.classList.toggle('auto-on', autoOn);
    const eqCls = av.weapon?.cls || 'hwando';
    const tAva = $('tHeroAva');
    if (tAva && tAva.dataset.cls !== eqCls) {
      tAva.dataset.cls = eqCls;
      tAva.src = `./art/portraits/cls_${WEAPON_CLASSES[eqCls] ? eqCls : 'hwando'}.png?v=9161`;
    }
    const wm = getWeaponMastery(S, eqCls);
    const wMeta = WEAPON_CLASSES[eqCls] || WEAPON_CLASSES.hwando;
    const wLabel = wMeta?.label || '쾌검';
    const wLv = Number(av.weapon?.lv || 0);
    setTextIf('btnHuntEditTactic', 'tag', `📜 무공 Lv.${wm.lv}`);
    const showPush = (!h.isBreakthrough && h.nextBreakFloor <= MAX_V1_FLOOR && h.nextBreakFloor > h.floor);
    setStyleIf('btnHuntPushTop', 'display', 'pushD', showPush ? 'inline-block' : 'none');
    if (showPush) setTextIf('btnHuntPushTop', 'pushTxt', `🔥 ${h.nextBreakFloor}F 돌파전`);
    if (h.bossHp > 0) {
      setStyleIf('tBossWrap', 'display', 'bossD', 'block');
      const bPct = `${Math.round(Math.max(0, Math.min(100, (h.bossHp / Math.max(1, h.bossMaxHp)) * 1000)) / 10)}%`;
      setStyleIf('tBossBar', 'width', 'bossW', bPct);
      setTextIf('tBossTxt', 'bossTxt', `👑 ${h.floor}F 보스 · ${fmtNum(h.bossHp)} / ${fmtNum(h.bossMaxHp)}`);
    } else {
      setStyleIf('tBossWrap', 'display', 'bossD', 'none');
    }
    const synKey = h.synergies && h.synergies.length > 0 ? h.synergies.map(s => s.id).join(',') : '';
    if (_tHudPrev.synKey !== synKey) {
      _tHudPrev.synKey = synKey;
      const synRow = $('tSynRow');
      if (synKey) {
        synRow.style.display = 'flex';
        synRow.innerHTML = h.synergies.map(s => `<span class="syn-pill">${s.icon} ${s.name}</span>`).join('');
      } else {
        synRow.style.display = 'none';
      }
    }
    // v9.4.5: Always separate Equipped Weapon (+N강) from Martial Mastery (무공 Lv.N) so players never confuse them!
    if (!synKey) {
      setStyleIf('tEquipPill', 'display', 'eqPillD', 'inline-block');
      setTextIf('tEquipPill', 'eqPillTxt', `${wMeta?.icon || '⚔️'} +${wLv} ${wLabel}`);
    } else {
      setStyleIf('tEquipPill', 'display', 'eqPillD', 'none');
    }
    if (!synKey && !showPush) {
      const extUnlocked = isExtremeUnlocked(wm.lv, S.bestFloor || 0);
      const cu = getCatchupBonus(S.bestFloor || 0);
      setStyleIf('tNextTomePill', 'display', 'ntD', 'inline-block');
      setTextIf('tNextTomePill', 'ntTxt', extUnlocked
        ? `📜 무공 Lv.${wm.lv}${wm.extremeId ? ` · ${WEAPON_EXTREMES[wm.extremeId]?.icon}${WEAPON_EXTREMES[wm.extremeId]?.short}` : ' · 극의 가능!'}${cu.active ? ` · 🌱+${cu.pct}%` : ''}`
        : `${cu.active ? `🌱+${cu.pct}% · ` : ''}🔥 Lv.5/40F 극의`);
    } else {
      setStyleIf('tNextTomePill', 'display', 'ntD', 'none');
    }
  },
  onFarmWave: (info) => {
    S.gold += info.clearGold;
    S.stones += info.addStones;
    if (info.addElixir) S.elixirs += info.addElixir;
    if (S.onboard && !S.onboard.hunted) S.onboard.hunted = true;
    const eqCls = getEquippedWeapon(S)?.cls || 'hwando';
    const cuXp = Math.round(12 * getCatchupBonus(S.bestFloor || 0).xpMult);
    grantWeaponMasteryXp(S, eqCls, cuXp);
    saveState(S);
    $('hudGold').textContent = fmtNum(S.gold);
    $('hudStones').textContent = fmtNum(S.stones);
  },
  onFloorClear: (info) => {
    if (info.floor === 1 && (S.dominatedFloor || 0) === 0 && (S.bestFloor || 0) <= 1) {
      S.lastIncomeClaimAt = Date.now();
      S.lastBgClimbAt = Date.now();
      S.bgClimbCarrySec = 0;
    }
    if (S.onboard && !S.onboard.hunted) S.onboard.hunted = true;
    if (info.floor >= 100) S.tower1Cleared100 = true;
    S.autoClimbWallFloor = 0;
    const eqCls = getEquippedWeapon(S)?.cls || 'hwando';
    const scrollGain = info.isBoss ? 2 : 1;
    S.scrolls = (S.scrolls || 0) + scrollGain;
    const baseClearXp = info.isBoss ? 45 : 22;
    const mRes = grantWeaponMasteryXp(S, eqCls, Math.round(baseClearXp * getCatchupBonus(S.bestFloor || 0).xpMult));

    if (info.autoContinue) {
      // 🔁 Seamless hands-free breakthrough: deposit directly & keep climbing with ZERO modal pause!
      S.gold += info.clearGold;
      S.stones += info.addStones;
      if (info.addElixir) S.elixirs += info.addElixir;
      saveState(S);
      syncAvatarSnapshot(S, getEquippedWeapon(S));
      $('hudGold').textContent = fmtNum(S.gold);
      $('hudStones').textContent = fmtNum(S.stones);
      if (info.floor >= 20 && info.floor % 10 === 0) {
        showToast(`👑 사냥 ${info.floor}F 돌파!! 1:1 탑 점령 ${info.floor}F 왕좌 도전 해금!`);
      } else if (mRes.leveledUp) {
        showToast(`⚔️ [${WEAPON_CLASSES[eqCls]?.label}] 마스터리 Lv.${mRes.newLv} 달성!!`);
      }
      return;
    }

    saveState(S);
    selectedBuffId = null;
    $('clearTitle').textContent = info.isBoss ? `👑 ${info.floor}F 보스 돌파 성공!` : `🔥 ${info.floor}F 돌파 성공!`;
    const dropBox = $('clearTomeDrop');
    if (dropBox) {
      const wLabel = WEAPON_CLASSES[eqCls]?.label || '쾌검';
      dropBox.innerHTML = `<div class="tome-drop-banner"><b style="color:var(--gold-lt);">📜 [${wLabel}] 수련서 +${scrollGain} · 마스터리 +${mRes.xpGain}XP${mRes.leveledUp ? ` (🎉 Lv.${mRes.newLv} 달성!)` : ''}</b></div>`;
      if (mRes.leveledUp) sfx.play('clear', 0.80, 1.1, 60);
    }
    $('clearSub').innerHTML = `첫 돌파(+50%) <b>+${fmtNum(info.clearGold)}G · 🪨+${info.addStones}${info.addElixir ? ' · 🧿입문 호신부 +1!' : ''}</b><br/>누적 전리품 <b>🪙 ${fmtNum(info.vaultGold)}G</b> · 사냥 수급 단가 영구 상승!`;
    const picks = [...HUNT_BUFFS].sort(() => Math.random() - 0.5).slice(0, 3);
    const box = $('clearBuffs');
    box.innerHTML = '';
    picks.forEach((b, i) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.innerHTML = `<span style="font-size:24px;">${b.icon}</span><div><b>${b.name}</b><div style="font-size:11.5px;color:#e2dce8;">${b.desc}</div></div>`;
      btn.onclick = () => {
        selectedBuffId = b.id;
        [...box.children].forEach(c => c.style.borderColor = '');
        btn.style.borderColor = '#fbbf24';
      };
      if (i === 0) { selectedBuffId = b.id; btn.style.borderColor = '#fbbf24'; }
      box.appendChild(btn);
    });
    $('modalClear').classList.add('open');
    refreshAllUI();
  },
  onDefeat: (info) => {
    S.gold += info.rescuedGold;
    S.stones += info.vaultStones;
    S.elixirs += info.vaultElixirs;
    const safeFloor = getDefaultHuntFloor(S.bestFloor);
    S.selectedFloor = safeFloor;
    S.huntFloorManual = false;
    if (S.cfg.autoClimb !== false && info.floor > (S.bestFloor || 0)) {
      S.autoClimbWallFloor = info.floor;
      saveState(S);
      const recLv = Math.ceil(getHuntRecommendedLv(info.floor));
      showToast(`🧱 ${info.floor}F 돌파 실패 (권장 +${recLv}강) → ${safeFloor}F 안전 자동 파밍 전환! (+${fmtNum(info.rescuedGold)}G)`);
      if (activeView === 'tower' && activeTowerSubtab === 'climb') {
        tower.startExpedition(safeFloor);
      }
      refreshAllUI();
      return;
    }
    saveState(S);
    showToast(`💔 ${info.floor}F 철수! 전리품 🪙+${fmtNum(info.rescuedGold)}G 회수 → 무기 +1강 도전!`);
    switchView('forge');
  },
});

// =========================================================================
// VIEW ROUTER
// =========================================================================
function _stopTowerIfRunning() {
  if (!tower.active) return;
  const loot = tower.cashoutAndStop();
  if (loot.gold > 0 || loot.stones > 0 || loot.elixirs > 0) {
    S.gold += loot.gold; S.stones += loot.stones; S.elixirs += loot.elixirs;
    saveState(S);
    showToast(`🔥 탑 등반 익절 귀환! 🪙+${fmtNum(loot.gold)}G · 🪨+${loot.stones}`);
  }
}

function switchTowerSubtab(tab = 'climb') {
  if (activeTowerSubtab === 'climb' && tab !== 'climb') _stopTowerIfRunning();
  activeTowerSubtab = tab;
  $('subTabClimb')?.classList.toggle('on', tab === 'climb');
  $('subTabDungeon')?.classList.toggle('on', tab === 'dungeon');
  $('subTabDispatch')?.classList.toggle('on', tab === 'dispatch');
  if ($('towerStageWrap')) $('towerStageWrap').style.display = tab === 'climb' ? 'flex' : 'none';
  if ($('towerDungeonPanel')) $('towerDungeonPanel').style.display = tab === 'dungeon' ? 'flex' : 'none';
  if ($('towerDispatchPanel')) $('towerDispatchPanel').style.display = tab === 'dispatch' ? 'flex' : 'none';

  if (tab === 'climb') {
    const nextBreak = Math.min(MAX_V1_FLOOR, (S.bestFloor || 0) + 1);
    const shouldPushBreak = (S.cfg.autoClimb !== false) && !S.huntFloorManual
      && (S.bestFloor || 0) < MAX_V1_FLOOR && S.autoClimbWallFloor !== nextBreak;
    if (shouldPushBreak) {
      S.selectedFloor = nextBreak;
    } else if (!S.huntFloorManual || (S.selectedFloor || 1) > Math.max(1, S.bestFloor || 0)) {
      S.selectedFloor = getDefaultHuntFloor(S.bestFloor);
    }
    S.lastBgClimbAt = Date.now();
    tower.resize();
    tower.startExpedition(S.selectedFloor || 1);
  } else if (tab === 'dungeon') {
    renderDungeonPanel();
  } else if (tab === 'dispatch') {
    renderDispatchPanel();
  }
}

function switchView(v) {
  if (activeView === 'tower' && v !== 'tower') {
    _stopTowerIfRunning();
  }
  if (activeView === 'duel' && v !== 'duel') {
    duel.stop();
    $('duelArena').style.display = 'none';
    $('duelLobby').style.display = 'flex';
  }
  activeView = v;
  ['Forge', 'Duel', 'Tower', 'Bag'].forEach(n => {
    const low = n.toLowerCase();
    $('view' + n).classList.toggle('active', low === v);
  });
  document.querySelectorAll('.nav-btn').forEach(b => {
    b.classList.remove('active-forge', 'active-duel', 'active-tower', 'active-sub');
    if (b.dataset.view === v) {
      b.classList.add(v === 'forge' ? 'active-forge' : (v === 'duel' ? 'active-duel' : (v === 'tower' ? 'active-tower' : 'active-sub')));
    }
  });
  if (v === 'forge') { forge.resize(); bgm.setMood('forge'); }
  else if (v === 'duel') {
    bgm.setMood('forge');
    renderDuelLobby();
    refreshLiveWorld(S).then(() => {
      if (activeView === 'duel' && $('duelLobby').style.display !== 'none') renderDuelLobby();
    });
  }
  else if (v === 'tower') {
    bgm.setMood(activeTowerSubtab === 'climb' ? 'battle' : 'forge');
    switchTowerSubtab(activeTowerSubtab || 'climb');
  }
  else if (v === 'bag') { bgm.setMood('forge'); renderBag(); }
  refreshAllUI();
}

function launchDuelAgainst(rival) {
  const lock = getThroneUnlockStatus(rival, S);
  if (!lock.unlocked) {
    sfx.play('fail', 0.48, 0.90, 50);
    showToast(`🔒 ${lock.reason}`);
    if (lock.lockType === 'throne' && lock.reqPrevFloor > 0) {
      if (lock.reqPrevTower) activeTowerView = lock.reqPrevTower;
      selectedTowerFloor = lock.reqPrevFloor;
      floorMapPage = selectedTowerFloor > 50 ? 1 : 0;
      if (activeView === 'duel') renderDuelLobby();
    } else if (lock.reqHuntFloor > 0) {
      activeTowerSubtab = 'climb';
      switchView('tower');
    }
    return false;
  }
  if (activeView !== 'duel') switchView('duel');
  $('modalRank').classList.remove('open');
  $('modalDuelResult').classList.remove('open');
  $('modalScoutRival')?.classList.remove('open');
  $('duelLobby').style.display = 'none';
  $('duelArena').style.display = 'flex';
  bgm.setMood('battle');
  duel.startDuel(rival);
  duel.resize();
  requestAnimationFrame(() => duel.resize());
  return true;
}

// =========================================================================
// UI RENDERERS
// =========================================================================
function refreshAllUI() {
  const fw = getForgeWeapon(S);
  const eqW = getEquippedWeapon(S);

  $('hudGold').textContent = fmtNum(S.gold);
  $('hudStones').textContent = fmtNum(S.stones);

  if (fw) {
    const fMeta = WEAPON_CLASSES[fw.cls] || WEAPON_CLASSES.hwando;
    const arm = getActiveArmor(S, fw.cls);
    const enc = getActiveEnchant(S);
    const oh = getActiveOffhand(S, fw.cls);
    const lo = calcLoadoutStats(fw, arm.id, oh.id, 0, S.rules, enc.id);
    const spareTag = (fw.id === eqW?.id) ? '' : ' [여분]';

    $('wTitle').innerHTML = `${getWeaponDisplayName(fw)}${_prestigeBadgeHtml(fw.pureStars)}${spareTag}`;
    const fAva = $('fHeroAva');
    if (fAva) {
      const fCls = WEAPON_CLASSES[fw.cls] ? fw.cls : 'hwando';
      if (fAva.dataset.cls !== fCls) { fAva.dataset.cls = fCls; fAva.src = `./art/portraits/cls_${fCls}.png?v=9161`; }
      if (!fAva.dataset.bound) {
        fAva.dataset.bound = '1';
        fAva.onclick = () => openAvatarSetupModal('profile');
      }
    }
    const unlockedSlots = getUnlockedRawSlots(fw.lv);
    const nextM = getNextRawSlotMilestone(fw.lv);
    const rawCnt = Math.min(unlockedSlots, fw.pureStars || 0);
    if (unlockedSlots > 0) {
      $('wPure').style.display = 'inline-block';
      $('wPure').textContent = `🔥깡강 ${rawCnt}/${unlockedSlots} (+${rawCnt * RAW_STAT_PCT_PER}%)`;
    } else {
      $('wPure').style.display = 'none';
    }
    $('wCrack').style.display = fw.cracked ? 'inline-block' : 'none';
    $('wSub').textContent = `⚔️ 공 ${fmtNum(lo.atk)} · ❤️ ${fmtNum(lo.maxHp)}`;
    const fwM = getWeaponMastery(S, fw.cls);
    const fwExt = fwM.extremeId ? WEAPON_EXTREMES[fwM.extremeId] : null;
    if ($('btnForgeGearSetup')) {
      $('btnForgeGearSetup').textContent = `📜 무공 Lv.${fwM.lv}${fwExt ? `·${fwExt.short}` : ''} ⚙️`;
    }
    $('wAtkLine').textContent = `⚡ 전투력 ${fmtNum(lo.cp)}`;

    const overallR = getMyRank('all');
    const clsR = getMyRank(fw.cls);
    $('btnLiveRankChip').textContent = `🏆 전체 #${overallR} · ${fMeta.label} #${clsR}`;
    $('forgeChronicle').textContent = forge.lastNarrative || (fw.cracked
      ? '⚠️ [금감 경고] 1회 파괴 유예 사용됨! 다음 성공 시 균열 봉합 · 파괴 시 소멸!'
      : getForgeChronicle(fw, S.shatterCount || 0));

    const snap = forge.hammer.active ? forge.strikeSnapshot : null;
    const hLv = S.hammerLv || 1;
    const aLv = S.anvilLv || 1;
    const elixirNeed = snap ? snap.elixirNeed : calcElixirCost(fw.lv, aLv);
    const elixirShortage = !snap && forge.useElixir && fw.lv >= 10 && S.elixirs < elixirNeed;
    const usingElixir = snap ? snap.usingElixir : (forge.useElixir && fw.lv >= 10 && S.elixirs >= elixirNeed);
    const isDivine = snap ? snap.isDivine : ((fw.divineLeft || 0) > 0);
    const sac = snap ? snap.sac : ((S.sacrificeBuff && S.sacrificeBuff.left > 0) ? S.sacrificeBuff : null);
    const odds = snap ? snap.odds : calcEnhanceOdds({
      lv: fw.lv, pity: S.pity, ember: S.ember, heat: S.forgeHeat || 0,
      useElixir: usingElixir, divineActive: isDivine, sacrifice: sac,
      hammerLv: hLv, anvilLv: aLv,
    });
    const baseCost = calcEnhanceCost(fw.lv, aLv);
    const pDisc = getPatronBonus(S.patronSpentKrw || 0).forgeGoldDisc || 0;
    const cost = pDisc > 0 ? { ...baseCost, gold: Math.max(10, Math.round(baseCost.gold * (1 - pDisc))) } : baseCost;
    const ftBtn = $('btnForgeTools');
    if (ftBtn) {
      const canUp = canUpgradeAnyForgeTool(S);
      ftBtn.textContent = canUp ? `⚒️ 모루·망치 UP!` : `⚒️ 공방 ${aLv}/${hLv}`;
      ftBtn.style.borderColor = canUp ? '#fbbf24' : '';
      ftBtn.style.color = canUp ? '#fef08a' : '';
    }
    const missingStones = Math.max(0, cost.stones - S.stones);
    const totalGold = cost.gold + missingStones * 24;

    const sacEl = $('sacBanner');
    if (elixirShortage) {
      sacEl.style.display = 'block';
      sacEl.className = 'sac-pill mode-raw';
      sacEl.textContent = `🔒 호신부 부족 (${S.elixirs}/${elixirNeed}장) · 🧿OFF 후 깡강화 가능`;
    } else if (odds.mode === 'elixir') {
      sacEl.style.display = 'block';
      sacEl.className = 'sac-pill mode-elixir';
      sacEl.textContent = `🧿 호신부 보호 (×${elixirNeed}) · 파괴 0% · ${odds.safeLine ? '안전선 하락 없음' : '실패 시 -1강 (안전선 +10/+15/+20/+30/+40)'}`;
    } else if (odds.mode === 'sacrifice') {
      sacEl.style.display = 'block';
      sacEl.className = 'sac-pill';
      const scaleTag = (odds.sacScale && odds.sacScale < 1) ? ` · 고강보정 ${Math.round(odds.sacScale * 100)}%` : '';
      sacEl.textContent = `🔥 [${sac.label}] 제물 돌파 (${sac.left}타 남음${scaleTag}) · +2강·각인 제외`;
    } else if (odds.mode === 'raw') {
      sacEl.style.display = 'block';
      sacEl.className = 'sac-pill mode-raw';
      if (rawCnt >= MAX_RAW_BONUS) {
        sacEl.textContent = `⚡ 신작 깡강화 · 🌟+2강 가능 · 영구각인 MAX(6/6) · 실패 시 금감/파괴`;
      } else if (rawCnt >= unlockedSlots && nextM) {
        sacEl.textContent = `✅ 구간 각인 ${rawCnt}/${unlockedSlots} 완료 · 🧿호신부 안전 등반 또는 🌟+2강 도전 (+${nextM.nextLv}강 해금)`;
      } else {
        sacEl.textContent = `🔥 깡강화 (${rawCnt}/${unlockedSlots}) · 🌟+2강 & 영구 +${RAW_STAT_PCT_PER}% 각인 · 실패 시 금감/파괴`;
      }
    } else {
      sacEl.style.display = 'none';
    }

    // v9.13.2 Intuitive parentheses bonus breakdown: e.g. ✨성공 62%(+22%) / ⚠️금감 18%(-20%)!
    const refNoSac = sac
      ? calcEnhanceOdds({
        lv: fw.lv, pity: S.pity, ember: S.ember, heat: S.forgeHeat || 0,
        useElixir: usingElixir, divineActive: isDivine, sacrifice: null,
        hammerLv: hLv, anvilLv: aLv,
      })
      : calcEnhanceOdds({
        lv: fw.lv, pity: 0, ember: 0, heat: 0,
        useElixir: false, divineActive: false, sacrifice: null,
        hammerLv: 1, anvilLv: 1,
      });
    const fmtDelta = (v) => {
      const r = Math.round(v * 10) / 10;
      return Number.isInteger(r) ? `${r}` : r.toFixed(1);
    };
    const succDiff = +(odds.success - refNoSac.success).toFixed(1);
    const totalDiff = +(odds.totalSuccess - refNoSac.totalSuccess).toFixed(1);
    const showSuccDelta = odds.mode === 'sacrifice' ? totalDiff : (isDivine || S.ember > 0 || hLv > 1 || odds.heatBon > 0 ? totalDiff : 0);
    const destCut = +(refNoSac.destroy - odds.destroy).toFixed(1);

    $('oddGreat').textContent = `🌟+2강 ${odds.great}%`;
    $('oddSucc').innerHTML = showSuccDelta > 0.05
      ? `✨성공 ${odds.success}%<span class="odd-delta">(+${fmtDelta(showSuccDelta)}%)</span>`
      : `✨성공 ${odds.success}%`;
    $('oddHold').textContent = `🛡️유지 ${odds.fail}%`;
    const destEl = $('oddDest');
    if (odds.mode === 'elixir') {
      destEl.style.color = odds.safeLine ? '#5eead4' : '#fdba74';
      destEl.textContent = odds.safeLine ? '🛡️안전선 0%' : `📉하락(-1) ${odds.drop}%`;
    } else {
      destEl.style.color = '#fb7185';
      const baseDestLbl = fw.cracked ? `💥파괴 ${odds.destroy}%` : (odds.isDanger ? `⚠️금감 ${odds.destroy}%` : `💥파괴 0%`);
      destEl.innerHTML = (odds.isDanger && destCut > 0.05)
        ? `${baseDestLbl}<span class="odd-delta cut">(-${fmtDelta(destCut)}%)</span>`
        : baseDestLbl;
    }

    const fwDivG = fw.divineGauge || 0;
    const fwDivL = fw.divineLeft || 0;
    const divPct = isDivine ? 100 : Math.min(100, (fwDivG / 10) * 100);
    $('divFill').style.width = `${divPct}%`;
    $('divTxt').textContent = isDivine
      ? `⚡ 신들림 활성! (남은 ${fwDivL}타)`
      : `⚡ 신들림 ${fwDivG}/10${odds.heatBon > 0 ? ` · 🔥+${odds.heatBon}%` : ''}`;

    const gf = $('gaugeFill');
    if (odds.isDanger) {
      gf.className = 'bar-fill ember';
      gf.style.width = `${Math.min(100, (S.ember / 20) * 100)}%`;
      $('gaugeTxt').textContent = odds.mode === 'elixir'
        ? `👻 원혼 +${S.ember}% (깡강·제물 전용)`
        : `👻 원혼 +${S.ember}%`;
    } else {
      gf.className = 'bar-fill pity';
      gf.style.width = `${Math.min(100, S.pity)}%`;
      $('gaugeTxt').textContent = `🛡️ 기운 ${S.pity}%`;
    }

    const eb = $('btnElixir');
    if (fw.lv >= 10) {
      eb.style.display = 'inline-block';
      eb.classList.toggle('on', forge.useElixir);
      eb.classList.toggle('shortage', elixirShortage);
      eb.classList.toggle('empty', !forge.useElixir && S.elixirs < elixirNeed);
      eb.textContent = elixirShortage
        ? `🔒호신부 ${S.elixirs}/${elixirNeed}`
        : (forge.useElixir ? `🧿ON ×${elixirNeed} (${S.elixirs})` : `🧿OFF ×${elixirNeed} (${S.elixirs})`);
    } else {
      eb.style.display = 'none';
    }

    const btn = $('btnEnhance');
    btn.classList.toggle('divine', isDivine);
    btn.classList.toggle('elixir-mode', !isDivine && odds.mode === 'elixir' && !elixirShortage);
    btn.classList.toggle('danger', !isDivine && odds.mode === 'raw' && !elixirShortage);
    btn.disabled = forge.hammer.active || (!elixirShortage && S.gold < totalGold);
    $('enhLabel').textContent = elixirShortage
      ? '🔒 호신부 부족 (보호 잠금)'
      : (odds.mode === 'elixir'
        ? `🧿 +${fw.lv + 1} 호신부 보호`
        : (odds.mode === 'sacrifice'
          ? `🔥 +${fw.lv + 1} 제물 돌파`
          : (odds.mode === 'raw'
            ? (isDivine ? `⚡ +${fw.lv + 1}~${fw.lv + 2} 깡강 신들림` : `🔥 +${fw.lv + 1}~${fw.lv + 2} 깡강화`)
            : (isDivine ? `⚡ +${fw.lv + 1}~${fw.lv + 2} 신들림` : `🔨 +${fw.lv + 1} 강화`))));
    $('enhCost').textContent = missingStones > 0
      ? `${fmtNum(totalGold)}G (석 자동보충)`
      : `${fmtNum(cost.gold)}G · 🪨${cost.stones}`;
  }

  $('togSfx').textContent = S.cfg.sfxOn ? 'ON' : 'OFF';
  if ($('togBgm')) $('togBgm').textContent = S.cfg.bgmOn !== false ? 'ON' : 'OFF';
  $('togShake').textContent = S.cfg.shake ? 'ON' : 'OFF (0px)';
  $('togTurbo').textContent = `×${S.cfg.turbo || 1}`;
  if ($('togAutoClimb')) $('togAutoClimb').textContent = S.cfg.autoClimb !== false ? 'ON' : 'OFF';
  if ($('btnHuntAutoClimb')) {
    const autoOn = S.cfg.autoClimb !== false;
    $('btnHuntAutoClimb').textContent = autoOn ? '🔁 자동등반' : '✋ 수동';
    $('btnHuntAutoClimb').classList.toggle('auto-on', autoOn);
  }
  if ($('togMpMode')) {
    const mp = getMpStatus();
    $('togMpMode').textContent = mp.mode === 'online' ? (mp.connected ? '☁️ ON' : '🔄 대기') : '📡 OFF';
  }
  if ($('inpAvatarName')) $('inpAvatarName').value = S.avatarName || '달빛 검객';

  if (activeView === 'duel' && $('duelLobby').style.display !== 'none') renderDuelLobby();
  if (activeView === 'tower' && activeTowerSubtab === 'dungeon') renderDungeonPanel();
  if (activeView === 'tower' && activeTowerSubtab === 'dispatch') renderDispatchPanel();
  if (activeView === 'bag') renderBag();
  if ($('modalAvatarSetup')?.classList.contains('open')) renderAvatarSetupModal();
  if ($('modalScoutRival')?.classList.contains('open') && activeScoutRival) renderScoutModal();
  if ($('modalQuests')?.classList.contains('open')) renderQuestsModal();
  const qBadge = $('questBadge');
  if (qBadge) {
    const claimable = countClaimableQuestsAndAch(S);
    qBadge.style.display = claimable > 0 ? 'inline-flex' : 'none';
    qBadge.textContent = String(claimable);
  }
  const rBadge = $('rankBadge');
  if (rBadge) {
    const rankReady = !S.dailyRankClaimed;
    const rankerLeft = Math.max(0, DAILY_RANKER_REWARD_CAP - Number(S.dailyRankerWins || 0));
    rBadge.style.display = (rankReady || rankerLeft > 0) ? 'inline-flex' : 'none';
    rBadge.textContent = rankReady ? '🎁' : String(rankerLeft);
  }
  const pBadge = $('pioneerBadge');
  if (pBadge) {
    const mpP = getMpStatus().pioneerTier;
    const effP = getPioneerRewardMeta(S.pioneerTier) ? S.pioneerTier : mpP;
    const hasUnclaimedPioneer = !!getPioneerRewardMeta(effP) && !S.pioneerClaimed;
    const latestPatchVer = LAUNCH_PATCH_NOTES[0]?.ver || '';
    const hasUnreadPatch = !!latestPatchVer && S.lastSeenPatchVer !== latestPatchVer;
    pBadge.style.display = (hasUnclaimedPioneer || hasUnreadPatch) ? 'inline-flex' : 'none';
    pBadge.textContent = hasUnclaimedPioneer ? '🎁' : 'N';
  }
  const nBtn = $('btnOpenNotice');
  if (nBtn) {
    const latestPatchVer = LAUNCH_PATCH_NOTES[0]?.ver || '';
    const hasUnreadPatch = !!latestPatchVer && S.lastSeenPatchVer !== latestPatchVer;
    nBtn.textContent = hasUnreadPatch ? `📢 공지 · NEW (${latestPatchVer})` : '📢 공지 · 개척자 보상';
  }
  renderOnboardStrip();
  updateIncomeWidgets();
}

let onboardPreviewMode = false;
function renderOnboardStrip() {
  const strip = $('onboardStrip');
  if (!strip) return;
  const ob = S.onboard || { enhanced: true, hunted: true, dueled: true, claimed: true };
  if ((S.maxEnhanceEver || 0) >= 1) ob.enhanced = true;
  if ((S.bestFloor || 0) >= 1) ob.hunted = true;
  if (((S.duelWins || 0) + (S.duelLosses || 0)) >= 1) ob.dueled = true;
  if (ob.claimed && !onboardPreviewMode) {
    strip.style.display = 'none';
    return;
  }
  strip.style.display = 'flex';
  const txt = $('onboardTxt');
  const btn = $('btnOnboardGo');
  if (onboardPreviewMode && ob.claimed) {
    txt.textContent = '🧭 [미리보기] ①+1강 → ②1F사냥 → ③10F탑 (+500G·🪨5)';
    btn.textContent = '닫기';
    btn.onclick = () => { onboardPreviewMode = false; renderOnboardStrip(); forge.resize(); };
    return;
  }
  if (!ob.enhanced) {
    txt.textContent = '🧭 [1/3] 대장간에서 첫 무기 +1강 두드리기! (+500G · 🪨5 진행 중)';
    btn.textContent = '🔥 강화';
    btn.onclick = () => switchView('forge');
  } else if (!ob.hunted) {
    txt.textContent = '🧭 [2/3] 오토 사냥 1F 첫 돌파하기! (+500G · 🪨5 진행 중)';
    btn.textContent = '🗼 사냥';
    btn.onclick = () => switchView('tower');
  } else if (!ob.dueled) {
    if ((S.bestFloor || 0) >= 10) {
      txt.textContent = '🧭 [3/3] 1:1 탑 점령 10F 수문장 도전하기! (+500G · 🪨5 직전!)';
      btn.textContent = '⚔️ 도전';
      btn.onclick = () => switchView('duel');
    } else {
      txt.textContent = '🧭 [3/3] 🏆 랭커전 1회 대련 (또는 사냥 10F 돌파 후 탑 도전!)';
      btn.textContent = '🏆 대련';
      btn.onclick = () => { renderRankModal(); $('modalRank')?.classList.add('open'); };
    }
  } else {
    txt.textContent = '🎁 초보 대장장이 3단계 완주! 축하 보상 🪙 +500G · 🪨 +5';
    btn.textContent = '수령!';
    btn.onclick = () => {
      ob.claimed = true;
      onboardPreviewMode = false;
      S.gold += 500;
      S.stones += 5;
      saveState(S);
      sfx.play('jackpot', 0.72, 1.06, 60);
      showToast('🎁 30초 온보딩 완료 보상 🪙+500G · 🪨+5 수령!');
      refreshAllUI();
      forge.resize();
    };
  }
}

// =========================================================================
// DEDICATED POLISHED AVATAR SETUP SHEET (#modalAvatarSetup)
// =========================================================================
function _getCurrentTargetRival() {
  const ordered = getLiveTowerRivals(S.occupiedTower || 1, S.occupiedZoneFloor || 0)
    .filter(r => (r.tower || 1) === activeTowerView)
    .sort((a, b) => a.floor - b.floor);
  return ordered.find(r => r.floor === selectedTowerFloor)
    || ordered[0]
    || DUEL_RIVALS[0];
}

function _renderVisualChainRowHtml(boardArr, weaponCls, _tIdx, _maxUnlockedSlots, selectedIdx = -1, interactive = false, syn = null, uiState = null) {
  const sData = syn || analyzeBoardSynergies(boardArr, weaponCls);
  const parts = [];
  const pickTome = interactive && uiState?.pickedTomeId;
  const pickSlot = interactive && !pickTome && uiState?.pickedSlotMode;
  const startTimes = DUEL_V5_CONST.slotStartTimes || [1.0, 2.5, 4.0];
  const slotNames = DUEL_V5_CONST.slotLabels || ['1번 선공', '2번 주력', '3번 결전'];

  for (let idx = 0; idx < 3; idx++) {
    if (idx > 0) {
      const conn = (idx - 1 < sData.connectors.length && idx < boardArr.length)
        ? sData.connectors[idx - 1]
        : { active: false, icon: '→', label: '순차 발동', col: '#64748b' };
      const rawIc = String(conn.icon || '→');
      const m = rawIc.match(/^(.*?)(×[\d.]+)(→?)$/);
      const connHtml = m
        ? `<span>${m[1] || '⚡'}${m[3] || '→'}</span><span style="font-size:7.5px;">${m[2]}</span>`
        : rawIc;
      parts.push(`<div class="bb-conn${conn.active ? ' on' : ''}" style="color:${conn.col};" title="${conn.label}">${connHtml}</div>`);
    }
    if (idx < boardArr.length) {
      const id = boardArr[idx];
      const meta = TALISMANS[id];
      const isSel = interactive && idx === selectedIdx;
      const isPickedSlot = pickSlot && idx === selectedIdx;
      const isDropReady = !!pickTome || (pickSlot && idx !== selectedIdx);
      const dropPill = pickTome
        ? '<span class="bb-drop-pill">⬇️ 넣기</span>'
        : (isPickedSlot
          ? '<span class="bb-drop-pill" style="background:#854d0e;border-color:#fde047;color:#fef08a;">✋ 선택됨</span>'
          : (isDropReady ? '<span class="bb-drop-pill">⇄ 바꿈</span>' : ''));
      const warnTxt = sData.slotWarnings?.[idx] || '';
      const slotCls = `bb-slot${isSel && !isPickedSlot ? ' selected' : ''}${isPickedSlot ? ' picked' : ''}${isDropReady ? ' drop-ready' : ''}`;
      parts.push(`
        <${interactive ? 'button' : 'div'} class="${slotCls}"${interactive ? ` data-bslot="${idx}"` : ' style="cursor:default;"'}>
          ${dropPill}
          <span class="bb-num">${slotNames[idx] || `${idx + 1}번`}</span>
          ${warnTxt ? `<span class="bb-warn-tag">${warnTxt}</span>` : ''}
          <span style="font-size:21px;line-height:1.1;margin-top:6px;pointer-events:none;">${meta.icon}</span>
          <span style="font-size:11px;font-weight:900;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;pointer-events:none;">${meta.short || meta.label}</span>
          <span class="bb-cd" style="pointer-events:none;">${(startTimes[idx] ?? 1.0).toFixed(1)}s 발동</span>
          <span class="bb-role" style="pointer-events:none;">${meta.shortDesc}</span>
        </${interactive ? 'button' : 'div'}>
      `);
    } else if (interactive) {
      const lockFl = idx === 0 ? 5 : (idx === 1 ? 10 : 15);
      parts.push(`
        <div class="bb-slot locked" title="오토 사냥 ${lockFl}F 보스 격파 시 해금">
          <span class="bb-num">${slotNames[idx] || `${idx + 1}번`}</span>
          <span style="font-size:16px;">🔒</span>
          <span style="font-size:9.5px;font-weight:900;color:#fde68a;">${lockFl}F 보스</span>
        </div>
      `);
    }
  }
  return `<div class="bb-chain-row">${parts.join('')}</div>`;
}

function _spawnDragGhost(iconHtml, label, x, y) {
  const ghost = document.createElement('div');
  ghost.className = 'drag-ghost';
  ghost.innerHTML = `${iconHtml}<span style="font-size:10px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;">${label}</span>`;
  ghost.style.left = `${x}px`;
  ghost.style.top = `${y}px`;
  document.body.appendChild(ghost);
  return ghost;
}

function _bindBoardDragHandlers(body, board) {
  if (activeDragCleanup) {
    activeDragCleanup();
    activeDragCleanup = null;
  }
  let dragState = null;

  const clearHover = () => {
    body.querySelectorAll('.bb-slot.drop-hover').forEach(el => el.classList.remove('drop-hover'));
  };

  const cleanup = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onCancel);
    clearHover();
    if (dragState?.ghost) dragState.ghost.remove();
    dragState = null;
  };

  const getDropSlotAt = (x, y) => {
    const hit = document.elementFromPoint(x, y);
    const slotEl = hit?.closest ? hit.closest('[data-bslot]') : null;
    if (!slotEl || !body.contains(slotEl)) return null;
    const toIdx = Number(slotEl.dataset.bslot);
    return Number.isFinite(toIdx) ? { el: slotEl, idx: toIdx } : null;
  };

  const onMove = (ev) => {
    if (!dragState || ev.pointerId !== dragState.pointerId) return;
    const dist = Math.hypot(ev.clientX - dragState.startX, ev.clientY - dragState.startY);
    if (!dragState.active) {
      if (dist < 8) return;
      dragState.active = true;
      dragState.ghost = _spawnDragGhost(dragState.iconHtml, dragState.label, ev.clientX, ev.clientY);
    }
    if (dragState.ghost) {
      dragState.ghost.style.left = `${ev.clientX}px`;
      dragState.ghost.style.top = `${ev.clientY}px`;
    }
    clearHover();
    const target = getDropSlotAt(ev.clientX, ev.clientY);
    if (!target) return;
    if (dragState.kind === 'slot' && target.idx !== dragState.fromIdx) {
      target.el.classList.add('drop-hover');
    } else if (dragState.kind === 'tome') {
      target.el.classList.add('drop-hover');
    }
  };

  const onUp = (ev) => {
    if (!dragState || ev.pointerId !== dragState.pointerId) return;
    const st = dragState;
    const wasActive = st.active;
    const target = wasActive ? getDropSlotAt(ev.clientX, ev.clientY) : null;
    cleanup();
    if (!wasActive) return;

    lastDragEndAt = performance.now();
    if (!target) return;

    if (st.kind === 'slot' && target.idx !== st.fromIdx) {
      swapBoardSlots(S, st.fromIdx, target.idx);
      selectedBoardSlot = target.idx;
      pickedSlotMode = false;
      pickedTomeId = null;
      saveState(S);
      sfx.play('ui', 0.52, 1.08, 40);
      showToast(`⇄ ${st.fromIdx + 1}번 ↔ ${target.idx + 1}번 초식 교환!`);
      syncAvatarSnapshot(S, getEquippedWeapon(S));
      refreshAllUI();
    } else if (st.kind === 'tome') {
      const eq = equipTalismanInSlot(S, target.idx, st.tomeId);
      if (eq.ok) {
        const t = TALISMANS[st.tomeId];
        selectedBoardSlot = typeof eq.slotIdx === 'number' ? eq.slotIdx : target.idx;
        pickedTomeId = null;
        pickedSlotMode = false;
        saveState(S);
        sfx.play('ui', 0.52, 1.08, 40);
        showToast(`${t.icon} [${t.label}] ${selectedBoardSlot + 1}번 초식 장착!`);
        syncAvatarSnapshot(S, getEquippedWeapon(S));
        refreshAllUI();
      }
    }
  };

  const onCancel = (ev) => {
    if (!dragState || ev.pointerId !== dragState.pointerId) return;
    if (dragState.active) lastDragEndAt = performance.now();
    cleanup();
  };

  if (board.length >= 2) {
    body.querySelectorAll('[data-bslot]').forEach(slotEl => {
      slotEl.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        const fromIdx = Number(slotEl.dataset.bslot);
        const tok = board[fromIdx];
        const meta = TALISMANS[tok];
        if (!meta) return;
        cleanup();
        dragState = {
          kind: 'slot', fromIdx, pointerId: e.pointerId,
          startX: e.clientX, startY: e.clientY, active: false, ghost: null,
          iconHtml: `<span style="font-size:20px;line-height:1.1;">${meta.icon}</span>`,
          label: meta.short || meta.label,
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onCancel);
      });
    });
  }

  if (board.length >= 1) {
    body.querySelectorAll('[data-talisman]').forEach(cardEl => {
      cardEl.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        const tomeId = cardEl.dataset.talisman;
        if (!tomeId || !isTalismanUnlocked(S, tomeId)) return;
        const t = TALISMANS[tomeId];
        cleanup();
        dragState = {
          kind: 'tome', tomeId, pointerId: e.pointerId,
          startX: e.clientX, startY: e.clientY, active: false, ghost: null,
          iconHtml: `<span style="font-size:20px;line-height:1.1;">${t.icon}</span>`,
          label: t.short || t.label,
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onCancel);
      });
    });
  }

  activeDragCleanup = cleanup;
}

function openAvatarSetup(tabOverride = null) {
  if (tabOverride === 'board' || tabOverride === 'profile') setupModalTab = tabOverride;
  pickedTomeId = null;
  pickedSlotMode = false;
  if (activeDragCleanup) { activeDragCleanup(); activeDragCleanup = null; }
  if (activeView === 'tower' && tower.active && !tower.paused) {
    tower.paused = true;
    pausedTowerForSetup = true;
  }
  renderAvatarSetupModal();
  $('modalAvatarSetup').classList.add('open');
  const body = $('avatarSetupBody');
  if (body) body.scrollTop = 0;
}

function closeAvatarSetup() {
  const m = $('modalAvatarSetup');
  pickedTomeId = null;
  pickedSlotMode = false;
  if (activeDragCleanup) { activeDragCleanup(); activeDragCleanup = null; }
  if (!m || !m.classList.contains('open')) return;
  m.classList.remove('open');
  if (pausedTowerForSetup) {
    tower.paused = false;
    pausedTowerForSetup = false;
  }
  refreshAllUI();
}

function renderAvatarSetupModal() {
  if (activeDragCleanup) { activeDragCleanup(); activeDragCleanup = null; }
  const body = $('avatarSetupBody');
  if (!body) return;
  const prevScroll = body.scrollTop;

  const av = getAvatarLoadout(S);
  const w = av.weapon;
  const cls = w?.cls || 'hwando';
  const wClass = WEAPON_CLASSES[cls] || WEAPON_CLASSES.hwando;
  const wV5 = DUEL_WEAPONS_V5[cls] || DUEL_WEAPONS_V5.hwando;
  const mastery = getWeaponMastery(S, cls);
  const duelStats = calcDuelFighterStats(w, 'none', mastery.extremeId, mastery.lv);
  const mBon = calcMasteryBonus(mastery.lv);
  const xpNeed = calcMasteryXpNeeded(mastery.lv);
  const upCost = calcMasteryUpgradeCost(mastery.lv);
  const board = mastery.order;
  const maxSlots = 3;
  if (selectedBoardSlot < 0 || selectedBoardSlot >= board.length) selectedBoardSlot = 0;
  pickedTomeId = null;
  if (board.length <= 1) pickedSlotMode = false;

  const syn = analyzeBoardSynergies(board, cls);
  const overallR = getMyRank('all');
  const avName = S.avatarName || '달빛 검객';
  const auraCol = getAvatarThemeColor(S);
  const heroKey = getHeroKeyForWeapon(w, av.offhand.id);
  const tIdx = getWeaponTierIndex(w?.lv || 0);

  const targetRival = _getCurrentTargetRival();
  const rCls = WEAPON_CLASSES[targetRival.weapon.cls] ? targetRival.weapon.cls : 'hwando';
  const rW5 = DUEL_WEAPONS_V5[rCls] || DUEL_WEAPONS_V5.hwando;
  const rBoard = Array.isArray(targetRival.rules?.board)
    ? targetRival.rules.board.filter(x => x !== 'weapon' && TALISMANS[x])
    : [];
  const rCounterHint = getRivalCounterHint(rBoard, rCls);

  if ($('tabSetupBoard')) $('tabSetupBoard').classList.toggle('on', setupModalTab === 'board');
  if ($('tabSetupProfile')) $('tabSetupProfile').classList.toggle('on', setupModalTab === 'profile');
  if ($('btnSetupQuickChallenge')) {
    const tLock = getThroneUnlockStatus(targetRival, S);
    $('btnSetupQuickChallenge').textContent = tLock.unlocked
      ? `⚔️ ${targetRival.floor}F 바로 도전!`
      : `🔒 사냥 ${tLock.reqHuntFloor || targetRival.floor}F 돌파 필요`;
  }

  if (setupModalTab === 'board') {
    const selToken = board[selectedBoardSlot] || null;
    const selMeta = selToken ? TALISMANS[selToken] : null;
    const chainHtml = _renderVisualChainRowHtml(board, cls, tIdx, maxSlots, selectedBoardSlot, true, syn, { pickedTomeId: null, pickedSlotMode });
    const startTimes = DUEL_V5_CONST.slotStartTimes || [1.0, 2.5, 4.0];
    const slotNames = DUEL_V5_CONST.slotLabels || ['1번 선공', '2번 주력', '3번 결전'];
    const matchups = evaluateTimelineMatchup(board, rBoard);

    const h2hRivalCards = [0, 1, 2].map(idx => {
      const tok = rBoard[idx];
      if (!tok || !TALISMANS[tok]) {
        return `<div class="h2h-rival-card empty"><span style="font-size:9px;font-weight:900;">${slotNames[idx]}</span><span>⚔️ 평타만</span></div>`;
      }
      const rt = TALISMANS[tok];
      return `
        <div class="h2h-rival-card" title="${rt.plainDesc}">
          <span style="font-size:8.5px;color:#fda4af;font-weight:900;">${slotNames[idx]} · ${startTimes[idx].toFixed(1)}s</span>
          <span style="font-size:15px;line-height:1.1;">${rt.icon} <b>${rt.short}</b></span>
          <span style="font-size:8.5px;color:#fecdd3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;">${rt.shortDesc}</span>
        </div>
      `;
    }).join('');

    const h2hVsPills = matchups.map(m => `<div class="h2h-vs-pill ${m.state}" title="${m.reason || ''}">${m.badge}</div>`).join('');

    const xpPct = mastery.lv >= MAX_WEAPON_MASTERY_LV ? 100 : Math.min(100, Math.round((mastery.xp / Math.max(1, xpNeed)) * 100));
    const canPayUp = mastery.lv < MAX_WEAPON_MASTERY_LV && (S.scrolls || 0) >= upCost.scrolls && (S.gold || 0) >= upCost.gold;
    const activeExt = mastery.extremeId && WEAPON_EXTREMES[mastery.extremeId] ? WEAPON_EXTREMES[mastery.extremeId] : null;
    const extUnlocked = isExtremeUnlocked(mastery.lv, S.bestFloor || 0);
    const tree = WEAPON_MARTIAL_TREES[cls] || WEAPON_MARTIAL_TREES.hwando;

    const extCardsHtml = (tree.extremes || []).map(eid => {
      const ex = WEAPON_EXTREMES[eid];
      const isOn = mastery.extremeId === eid;
      const clsCard = `extreme-card${isOn ? ' on' : (!extUnlocked ? ' locked' : '')}`;
      const costHint = isOn
        ? '✅ 현재 장착 중'
        : (!extUnlocked
          ? `🔒 Lv.${EXTREME_UNLOCK_MASTERY_LV} 또는 ${EXTREME_UNLOCK_FLOOR}F`
          : (mastery.extremeId ? `🔄 ${fmtNum(EXTREME_SWITCH_GOLD)}G 전환` : '✨ 무료 해금 선택'));
      return `
        <button class="${clsCard}" data-extreme="${eid}">
          <div style="display:flex;align-items:center;justify-content:space-between;width:100%;gap:4px;">
            <b style="font-size:12px;color:${ex.col};">${ex.icon} ${ex.label}</b>
            <span style="font-size:9px;font-weight:900;color:#cbd5e1;">${ex.roleTag}</span>
          </div>
          <span style="font-size:10px;color:#fef08a;font-weight:800;">🎯 ${ex.counterTag}</span>
          <span style="font-size:9.5px;color:#cbd5e1;line-height:1.35;">${ex.desc}</span>
          <span style="font-size:9.5px;font-weight:900;color:${isOn ? '#4ade80' : '#5eead4'};margin-top:2px;">${costHint}</span>
        </button>
      `;
    }).join('');

    const detailBarHtml = `
      <div class="bb-detail-bar"${pickedSlotMode ? ' style="border-color:#fde047;"' : ''}>
        <button class="bb-nudge" id="btnSlotLeft" ${selectedBoardSlot <= 0 ? 'disabled' : ''} aria-label="왼쪽 이동">◀</button>
        <div style="flex:1;min-width:0;font-size:10.5px;line-height:1.3;">
          <b style="color:${pickedSlotMode ? '#fde047' : (selMeta?.col || '#5eead4')};">${pickedSlotMode ? `⇄ ${slotNames[selectedBoardSlot]} ${selMeta?.icon} ${selMeta?.label} 선택됨` : `${slotNames[selectedBoardSlot]} · ${selMeta?.icon} ${selMeta?.label}`}</b>
          <div style="color:#e2dce8;">${pickedSlotMode ? '맞바꿀 다른 초식 칸을 누르거나 끌어 놓으세요!' : (selMeta?.plainDesc || '')}</div>
          ${!pickedSlotMode ? '<div style="font-size:9.5px;color:#5eead4;margin-top:2px;">💡 내 무기 고유 3초식을 끌어다 순서를 바꿔 상성 카운터를 맞추세요!</div>' : ''}
        </div>
        <button class="bb-nudge" id="btnSlotRight" ${selectedBoardSlot >= board.length - 1 ? 'disabled' : ''} aria-label="오른쪽 이동">▶</button>
      </div>
    `;

    const ascTier = S.ascensionTier || 0;
    const ascBon = calcAscensionBonus(ascTier);
    const activeMind = S.ascensionMind || 'mind_sword';
    const mindSectionHtml = ascTier >= 1
      ? `
        <div class="mind-section">
          <div class="setup-sec-hd">
            <span style="color:#e9d5ff;">🔮 4번째 칸 · 승천 심법 (${ascTier}차 승천 · +${ascBon.pct}% 공·체)</span>
            <span class="setup-sec-badge">영구 적용</span>
          </div>
          <div class="mind-grid">
            ${ASCENSION_MIND_ORDER.map(mid => {
              const m = ASCENSION_MINDS[mid];
              return `
                <button class="mind-card${activeMind === mid ? ' on' : ''}" data-mind="${mid}">
                  <b style="font-size:11px;color:${m.col};">${m.icon} ${m.label}</b>
                  <span style="font-size:9.5px;color:#cbd5e1;line-height:1.3;">${m.desc}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `
      : `
        <div class="mind-section" style="opacity:0.86;">
          <div class="setup-sec-hd">
            <span style="color:#d8b4fe;">🔮 4번째 칸 · 승천 심법 (2차 탑 해금)</span>
            <span class="setup-sec-badge">🔒 1탑 100F</span>
          </div>
          <div style="font-size:10px;color:#cbd5e1;line-height:1.35;">1차 탑 100F 정복 후 [2차 탑 승천] 시 공·체 +15% & 검심/철심/질풍/흡혼 4종 심법이 열립니다.</div>
        </div>
      `;

    const totalAtkDisplay = Math.round(duelStats.atk * mBon.statMult);
    const totalHpDisplay = Math.round(duelStats.maxHp * mBon.statMult);

    body.innerHTML = `
      <!-- 1. EQUIPPED WEAPON + INDIVIDUAL MASTERY BAR -->
      <div class="weapon-hero-strip">
        <img src="./art/portraits/cls_${cls}.png?v=9160" alt="${wV5.label}" />
        <div style="flex:1;min-width:0;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:5px;">
            <b style="font-size:12px;color:#fef08a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${wV5.icon} ${getWeaponDisplayName(w)}</b>
            <span style="font-size:10px;color:#cbd5e1;font-weight:900;white-space:nowrap;">⚔️${fmtNum(totalAtkDisplay)} · ❤️${fmtNum(totalHpDisplay)}</span>
          </div>
          <div style="font-size:10px;color:#e2dce8;margin-top:2px;">${wClass.label} Lv.${mastery.lv}${activeExt ? ` · ${activeExt.icon}${activeExt.label}` : ''} · ${wV5.boardShort}</div>
        </div>
        <button class="mini-btn" id="btnSwitchWeaponTab" style="font-size:10px;padding:5px 8px;">5무기</button>
      </div>
      ${_render8StatGridHtml(duelStats, mBon.statMult)}

      <div class="mastery-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
          <b style="font-size:11.5px;color:#fef08a;">📘 [${wClass.label}] 개별 마스터리 Lv.${mastery.lv}/${MAX_WEAPON_MASTERY_LV}</b>
          <span style="font-size:10px;color:#5eead4;font-weight:900;">공·체 +${mBon.statPct}% · 초식 +${mBon.skillPct}%</span>
        </div>
        <div class="mastery-xp-bar">
          <div class="mastery-xp-fill" style="width:${xpPct}%;"></div>
          <div class="mastery-xp-txt">${mastery.lv >= MAX_WEAPON_MASTERY_LV ? 'MAX (최고 경지)' : `수련 XP ${mastery.xp} / ${xpNeed}`}</div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
          <span style="font-size:10.5px;color:#fde68a;font-weight:800;">📜 보유 수련서: <b>${S.scrolls || 0}권</b> (사냥·결투 획득)</span>
          <button class="mini-btn" id="btnUpgradeMastery" ${mastery.lv >= MAX_WEAPON_MASTERY_LV ? 'disabled' : ''} style="padding:4px 9px;font-size:10.5px;${canPayUp ? 'background:linear-gradient(180deg,#15803d,#166534);border-color:#4ade80;color:#ffffff;' : ''}">
            ${mastery.lv >= MAX_WEAPON_MASTERY_LV ? 'MAX' : `⬆️ 수련 (📜${upCost.scrolls} · 🪙${fmtNum(upCost.gold)})`}
          </button>
        </div>
      </div>

      <!-- 2. HEAD-TO-HEAD 3-SLOT TIMELINE (WEAPON SKILLS ORDER) -->
      <div class="setup-sec" style="border-color:rgba(45,212,191,0.55);padding:9px 10px;gap:6px;">
        <div class="setup-sec-hd">
          <span style="color:#fda4af;">👹 상대: ${targetRival.floor}F ${targetRival.nick} (${rW5.icon}${rW5.label}+${targetRival.weapon.lv} Lv.${targetRival.masteryLv || 1})</span>
          <span class="setup-sec-badge">${targetRival.extremeId && WEAPON_EXTREMES[targetRival.extremeId] ? `${WEAPON_EXTREMES[targetRival.extremeId].icon}${WEAPON_EXTREMES[targetRival.extremeId].short}` : '입문'}</span>
        </div>
        <div class="h2h-rival-row">${h2hRivalCards}</div>
        <div style="font-size:10px;color:#ccfbf1;font-weight:800;text-align:center;">${rCounterHint}</div>
        <div class="h2h-vs-row">${h2hVsPills}</div>
        <div class="setup-sec-hd" style="margin-top:1px;">
          <span>🧩 [${wClass.label}] 기본 3초식 순서</span>
          <button class="btn-auto-opt" id="btnAutoOptBoard">✨ 상대 맞춤 정렬</button>
        </div>
        ${chainHtml}
        ${detailBarHtml}
      </div>

      <!-- 3. EXTREME BRANCH CHOICE (2 PATHS PER WEAPON!) -->
      <div class="setup-sec" style="border-color:rgba(251,191,36,0.55);padding:9px 10px;gap:7px;">
        <div class="setup-sec-hd">
          <span>🔥 [${wClass.label}] 극의 분기 (2갈래 상성)</span>
          <span class="setup-sec-badge">${extUnlocked ? (activeExt ? `선택: ${activeExt.short}` : '✨ 선택 가능!') : `🔒 Lv.${EXTREME_UNLOCK_MASTERY_LV} / ${EXTREME_UNLOCK_FLOOR}F`}</span>
        </div>
        <div class="extreme-grid">${extCardsHtml}</div>
      </div>

      ${mindSectionHtml}
    `;

    if ($('btnSwitchWeaponTab')) {
      $('btnSwitchWeaponTab').onclick = () => {
        setupModalTab = 'profile';
        pickedSlotMode = false;
        sfx.play('ui', 0.42, 1.04, 35);
        renderAvatarSetupModal();
      };
    }

    if ($('btnUpgradeMastery')) {
      $('btnUpgradeMastery').onclick = () => {
        sfx.unlock();
        const res = upgradeWeaponMastery(S, cls);
        if (!res.ok) {
          sfx.play('fail', 0.45, 0.92, 50);
          showToast(res.reason === 'no_scrolls'
            ? `📜 수련서 ${res.need.scrolls}권 필요! (사냥 보스·탑 결투에서 획득)`
            : (res.reason === 'no_gold' ? `🪙 ${fmtNum(res.need.gold)}G가 부족합니다!` : '이미 최고 경지입니다!'));
          return;
        }
        saveState(S);
        sfx.play('jackpot', 0.72, 1.1, 60);
        showToast(`📘 [${wClass.label}] 마스터리 Lv.${res.newLv} 수련 성공!!`);
        syncAvatarSnapshot(S, getEquippedWeapon(S));
        refreshAllUI();
      };
    }

    body.querySelectorAll('[data-extreme]').forEach(btn => {
      btn.onclick = () => {
        sfx.unlock();
        const eid = btn.dataset.extreme;
        const r = setWeaponExtreme(S, cls, eid);
        if (!r.ok) {
          sfx.play('fail', 0.45, 0.92, 50);
          showToast(r.reason === 'locked'
            ? `🔒 [${wClass.label}] 마스터리 Lv.${EXTREME_UNLOCK_MASTERY_LV} 또는 사냥 ${EXTREME_UNLOCK_FLOOR}F 달성 시 해금!`
            : `🪙 극의 전환에는 ${fmtNum(EXTREME_SWITCH_GOLD)}G가 필요합니다!`);
          return;
        }
        saveState(S);
        sfx.play(r.already ? 'ui' : 'clear', 0.70, 1.08, 60);
        showToast(r.already
          ? `${r.extreme.icon} [${r.extreme.label}] 이미 장착 중입니다.`
          : `${r.extreme.icon} [${r.extreme.label}] 극의 각성! (${r.extreme.counterTag})`);
        syncAvatarSnapshot(S, getEquippedWeapon(S));
        refreshAllUI();
      };
    });

    if ($('btnAutoOptBoard')) {
      $('btnAutoOptBoard').onclick = () => {
        sfx.unlock();
        const opt = optimizeBoardOrder(board, cls, rBoard);
        const same = opt.length === board.length && opt.every((x, i) => x === board[i]);
        pickedSlotMode = false;
        if (same) {
          sfx.play('ui', 0.48, 1.06, 40);
          showToast('✨ 이미 상대 맞춤 최적 순서입니다!');
          renderAvatarSetupModal();
          return;
        }
        setWeaponSkillOrder(S, cls, opt);
        selectedBoardSlot = 0;
        saveState(S);
        sfx.play('jackpot', 0.55, 1.12, 50);
        showToast('✨ 상대 초식에 맞춰 자동 정렬 완료!');
        syncAvatarSnapshot(S, getEquippedWeapon(S));
        refreshAllUI();
      };
    }

    body.querySelectorAll('[data-bslot]').forEach(btn => {
      btn.onclick = () => {
        if (performance.now() - lastDragEndAt < 180) return;
        sfx.unlock();
        const idx = Number(btn.dataset.bslot);
        if (pickedSlotMode) {
          if (idx === selectedBoardSlot) {
            pickedSlotMode = false;
            sfx.play('ui', 0.40, 0.96, 35);
            renderAvatarSetupModal();
            return;
          }
          swapBoardSlots(S, selectedBoardSlot, idx);
          selectedBoardSlot = idx;
          pickedSlotMode = false;
          saveState(S);
          sfx.play('ui', 0.52, 1.08, 40);
          showToast(`⇄ ${idx + 1}번 초식과 자리 교환!`);
          syncAvatarSnapshot(S, getEquippedWeapon(S));
          refreshAllUI();
          return;
        }
        selectedBoardSlot = idx;
        pickedSlotMode = board.length >= 2;
        sfx.play('ui', 0.42, 1.04, 35);
        renderAvatarSetupModal();
      };
    });

    if ($('btnSlotLeft')) {
      $('btnSlotLeft').onclick = () => {
        if (selectedBoardSlot <= 0) return;
        swapBoardSlots(S, selectedBoardSlot, selectedBoardSlot - 1);
        selectedBoardSlot -= 1;
        pickedSlotMode = false;
        saveState(S); sfx.play('ui', 0.48, 1.08, 40);
        syncAvatarSnapshot(S, getEquippedWeapon(S));
        refreshAllUI();
      };
    }
    if ($('btnSlotRight')) {
      $('btnSlotRight').onclick = () => {
        if (selectedBoardSlot >= board.length - 1) return;
        swapBoardSlots(S, selectedBoardSlot, selectedBoardSlot + 1);
        selectedBoardSlot += 1;
        pickedSlotMode = false;
        saveState(S); sfx.play('ui', 0.48, 1.08, 40);
        syncAvatarSnapshot(S, getEquippedWeapon(S));
        refreshAllUI();
      };
    }

    body.querySelectorAll('[data-mind]').forEach(btn => {
      btn.onclick = () => {
        const mid = btn.dataset.mind;
        const r = setAscensionMind(S, mid);
        if (r.ok) {
          saveState(S); sfx.play('ui', 0.50, 1.1, 40);
          const m = ASCENSION_MINDS[mid];
          showToast(`${m.icon} [${m.label}] 승천 심법 장착!`);
          renderAvatarSetupModal();
        }
      };
    });

    _bindBoardDragHandlers(body, board);
    body.scrollTop = prevScroll;
    return;
  }

  // TAB 2: EQUIPPED WEAPON · AURA THEME · 5 JOSEON WEAPON MASTERIES + HIDDEN PREVIEWS
  const weaponOptsHtml = S.weapons
    .map(item => `<option value="${item.id}"${item.id === w?.id ? ' selected' : ''}>${WEAPON_CLASSES[item.cls].icon} ${getWeaponDisplayName(item)}${item.pureStars ? ` 🔥깡강+${item.pureStars}` : ''}</option>`)
    .join('');

  const masteryListHtml = WEAPON_ORDER.map(cid => {
    const cm = WEAPON_CLASSES[cid];
    const wm = getWeaponMastery(S, cid);
    const wEx = wm.extremeId && WEAPON_EXTREMES[wm.extremeId] ? WEAPON_EXTREMES[wm.extremeId] : null;
    const ownedBest = getLiveBestWeapon(S, cid);
    const isEq = cls === cid;
    return `
      <div class="mastery-row${isEq ? ' active' : ''}">
        <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
          <img class="cls-thumb" src="./art/portraits/cls_${cid}.png?v=9160" alt="${cm.label}" />
          <div style="min-width:0;flex:1;">
            <div style="font-size:12px;font-weight:900;color:#fff;">${cm.icon} ${cm.label} <span style="color:#fde047;">Lv.${wm.lv}</span> ${wEx ? `<span style="font-size:10px;color:${wEx.col};">${wEx.icon}${wEx.short}</span>` : ''}</div>
            <div style="font-size:10px;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${ownedBest ? `보유 최고 ${getWeaponDisplayName(ownedBest)}` : '미보유 (무기함·상점 제작)'}</div>
          </div>
        </div>
        ${isEq ? `<span class="setup-sec-badge">장착중</span>` : (ownedBest ? `<button class="mini-btn" data-equip-cls="${ownedBest.id}" style="padding:4px 8px;font-size:10.5px;">장착</button>` : `<span style="font-size:10px;color:#64748b;">미보유</span>`)}
      </div>
    `;
  }).join('');

  const hiddenHtml = HIDDEN_CLASS_PREVIEWS.map(hc => {
    const mA = getWeaponMastery(S, hc.reqA).lv;
    const mB = getWeaponMastery(S, hc.reqB).lv;
    const nA = WEAPON_CLASSES[hc.reqA]?.label;
    const nB = WEAPON_CLASSES[hc.reqB]?.label;
    return `
      <div class="hidden-class-row">
        <div>
          <b style="color:#e9d5ff;">${hc.icon} ${hc.label}</b>
          <div style="font-size:9.5px;color:#94a3b8;">${nA} Lv.${mA}/${hc.lvA} · ${nB} Lv.${mB}/${hc.lvB}</div>
        </div>
        <span style="font-size:9.5px;color:#c084fc;font-weight:900;">🔒 v1.1 업데이트 예정</span>
      </div>
    `;
  }).join('');

  body.innerHTML = `
    <div class="hero-showcase">
      <div class="hero-portrait" style="border-color:${auraCol};box-shadow:0 0 14px ${auraCol}55;">
        <img class="hero-img" src="./art/portraits/cls_${cls}.png?v=9160" alt="${avName}" />
        <img class="weap-mini" src="./art/sprites/${w.cls}_t${tIdx}.png?v=900" alt="${wV5.label}" />
      </div>
      <div style="flex:1;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
          <b style="font-size:14.5px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${avName}</b>
          <div class="theme-dots" id="setupThemeDots"></div>
        </div>
        <div style="font-size:11px;color:#5eead4;font-weight:900;margin-top:2px;">
          🏆 전체 #${overallR}위 · ${S.duelWins || 0}승 ${S.duelLosses || 0}패
        </div>
        <div class="stat-chips">
          <span class="stat-chip">⚔️ ${fmtNum(Math.round(duelStats.atk * mBon.statMult))}</span>
          <span class="stat-chip">❤️ ${fmtNum(Math.round(duelStats.maxHp * mBon.statMult))}</span>
          <span class="stat-chip cp">📜 수련서 ${S.scrolls || 0}권</span>
        </div>
      </div>
    </div>

    <div class="setup-sec">
      <div class="setup-sec-hd">
        <span>📊 내 결투 8대 핵심 스탯</span>
        <span class="setup-sec-badge">공3 · 방3 대칭</span>
      </div>
      ${_render8StatGridHtml(duelStats, mBon.statMult)}
    </div>

    <div class="setup-sec">
      <div class="setup-sec-hd">
        <span>🗡️ 장착 주무기 선택</span>
        <span class="setup-sec-badge">${wClass.label} Lv.${mastery.lv}</span>
      </div>
      <select class="tactic-sel" id="selAvatarWeapon" style="font-size:12.5px;padding:7px 9px;">${weaponOptsHtml}</select>
    </div>

    <div class="setup-sec">
      <div class="setup-sec-hd">
        <span>📘 정통 조선 5대 무기 개별 마스터리</span>
        <span class="setup-sec-badge">로드나인식</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:5px;">${masteryListHtml}</div>
    </div>

    <div class="setup-sec" style="border-color:rgba(192,132,252,0.45);">
      <div class="setup-sec-hd">
        <span style="color:#e9d5ff;">🌟 미래 히든 직업 조합 복선</span>
        <span class="setup-sec-badge">숙련도 목표</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:5px;">${hiddenHtml}</div>
    </div>
  `;

  const td = $('setupThemeDots');
  for (const th of AVATAR_THEMES) {
    const dot = document.createElement('button');
    dot.className = `theme-dot${S.avatarTheme === th.id ? ' on' : ''}`;
    dot.style.background = th.col;
    dot.title = `${th.icon} ${th.label}`;
    dot.onclick = () => {
      S.avatarTheme = th.id; saveState(S); sfx.play('ui', 0.45, 1.05, 40);
      showToast(`${th.icon} 아바타 오라 색상: ${th.label}!`);
      refreshAllUI();
    };
    td.appendChild(dot);
  }

  $('selAvatarWeapon').onchange = (e) => {
    equipWeapon(S, e.target.value);
    saveState(S); sfx.play('ui', 0.48, 1.04, 40);
    syncAvatarSnapshot(S, getEquippedWeapon(S));
    refreshAllUI();
  };

  body.querySelectorAll('[data-equip-cls]').forEach(btn => {
    btn.onclick = () => {
      equipWeapon(S, btn.dataset.equipCls);
      saveState(S); sfx.play('ui', 0.48, 1.06, 40);
      syncAvatarSnapshot(S, getEquippedWeapon(S));
      refreshAllUI();
    };
  });

  body.scrollTop = prevScroll;
}

// =========================================================================
// ON-DEMAND RIVAL SCOUT MODAL (#modalScoutRival)
// =========================================================================
function openScoutModal(rival) {
  if (!rival) return;
  activeScoutRival = rival;
  renderScoutModal();
  $('modalScoutRival').classList.add('open');
  const b = $('scoutModalBody');
  if (b) b.scrollTop = 0;
}

function closeScoutModal() {
  $('modalScoutRival')?.classList.remove('open');
}

function renderScoutModal() {
  const r = activeScoutRival;
  const body = $('scoutModalBody');
  if (!r || !body) return;

  const rCls = WEAPON_CLASSES[r.weapon.cls] ? r.weapon.cls : 'hwando';
  const rW5 = DUEL_WEAPONS_V5[rCls] || DUEL_WEAPONS_V5.hwando;
  const rDuel = calcDuelFighterStats(r.weapon, 'none', r.extremeId, r.masteryLv || 1);
  const rMBon = calcMasteryBonus(r.masteryLv || 1);
  const rExt = r.extremeId && WEAPON_EXTREMES[r.extremeId] ? WEAPON_EXTREMES[r.extremeId] : null;
  const rBoard = Array.isArray(r.rules?.board) ? r.rules.board.filter(x => x !== 'weapon' && TALISMANS[x]) : [];
  const rSyn = analyzeBoardSynergies(rBoard, rCls);
  const counterHint = getRivalCounterHint(rBoard, rCls);
  const rHeroKey = getHeroKeyForWeapon(r.weapon, r.offhand);
  const rTIdx = getWeaponTierIndex(r.weapon.lv);
  const isOwned = (S.occupiedZoneFloor > 0)
    ? ((S.occupiedTower || 1) === (r.tower || 1) && S.occupiedZoneFloor === r.floor)
    : !!r.isMe;
  const wonCnt = S.beatenRivals[r.id] || 0;
  const goldOut = wonCnt ? Math.round(r.bountyGold * 0.45) : r.bountyGold;
  const towerTag = (r.tower || 1) === 2 ? '2탑 ' : '';

  const rLock = getThroneUnlockStatus(r, S);
  $('scoutModalTitle').textContent = `🔎 ${towerTag}${r.floor}F (${r.zoneRange || `${r.floor}F`}) ${r.nick} 정찰`;
  $('btnScoutChallenge').textContent = !rLock.unlocked
    ? `🔒 ${rLock.shortLabel || `사냥 ${rLock.reqHuntFloor || r.floor}F 돌파 필요`}`
    : (isOwned ? `🛡️ ${towerTag}${r.floor}F 방어 연습` : `⚔️ ${towerTag}${r.floor}F 구역 왕좌 도전!`);

  const rivalChainHtml = _renderVisualChainRowHtml(rBoard, rCls, rTIdx, 3, -1, false, rSyn);

  body.innerHTML = `
    <div class="hero-showcase" style="border-color:rgba(251,113,133,0.55);">
      <div class="hero-portrait" style="border-color:#fb7185;box-shadow:0 0 12px rgba(251,113,133,0.4);">
        <img class="hero-img" src="./art/portraits/cls_${rCls}.png?v=9160" alt="${r.nick}" style="transform:scaleX(-1);" />
        <img class="weap-mini" src="./art/sprites/${rCls}_t${rTIdx}.png?v=900" alt="${rW5.label}" style="border-color:#fb7185;" />
      </div>
      <div style="flex:1;min-width:0;">
        <div style="font-size:14px;font-weight:900;color:#fff;">${r.nick} <span style="font-size:11px;color:#fde68a;">${rW5.icon}${rW5.label}+${r.weapon.lv}${r.weapon.pureStars ? ` 🔥+${r.weapon.pureStars}` : ''}</span></div>
        <div style="font-size:11px;color:#fda4af;font-weight:800;margin-top:2px;">Lv.${r.masteryLv || 1}${rExt ? ` · ${rExt.icon}${rExt.label}` : ''} · 🪙${fmtNum(goldOut)}G</div>
        <div class="stat-chips">
          <span class="stat-chip">⏱ 평타 ${rW5.cd.toFixed(1)}s</span>
          <span class="stat-chip cp">⚡ 전투력 ${fmtNum(rDuel.cp)}</span>
        </div>
      </div>
    </div>

    ${_render8StatGridHtml(rDuel, rMBon.statMult)}

    ${rExt ? `<div class="scout-line" style="border-color:${rExt.col};color:#fef08a;">${rExt.icon} <b>상대 극의: [${rExt.label}]</b> — ${rExt.desc}</div>` : ''}

    <div class="setup-sec">
      <div class="setup-sec-hd"><span>🧩 상대 ${rW5.label} 3초식</span><span class="setup-sec-badge">100% 공개 정찰</span></div>
      ${rivalChainHtml}
    </div>

    <div class="setup-sec" style="border-color:rgba(45,212,191,0.6);">
      <div class="setup-sec-hd"><span>🎯 AI 카운터 공략 힌트</span><span class="setup-sec-badge">두뇌 역전</span></div>
      <div class="scout-line" style="border-color:#2dd4bf;color:#ccfbf1;font-weight:900;">${counterHint}</div>
      <div class="scout-line"><b style="color:var(--gold-lt);">${rW5.icon} ${rW5.label}</b> — ${rW5.boardDesc}</div>
    </div>
  `;
}

// =========================================================================
// VISUAL 1-SCREEN TOWER LOBBY (TOP BAR + MOONLIGHT VS STAGE + 5x2 FLOOR MAP!)
// =========================================================================
function renderDuelLobby() {
  const av = getAvatarLoadout(S);
  const w = av.weapon;
  const cls = w?.cls || 'hwando';
  const wm = getWeaponMastery(S, cls);
  const myExt = wm.extremeId && WEAPON_EXTREMES[wm.extremeId] ? WEAPON_EXTREMES[wm.extremeId] : null;
  const lo = calcLoadoutStats(w, av.armor.id, av.offhand.id, 0, av.rules, av.enchant.id);
  const avName = S.avatarName || '달빛 검객';
  const myHeroKey = getHeroKeyForWeapon(w, av.offhand.id);
  const myTIdx = getWeaponTierIndex(w?.lv || 0);
  const box = $('duelLobby');

  const ordered = getLiveTowerRivals(S.occupiedTower || 1, S.occupiedZoneFloor || 0)
    .filter(r => (r.tower || 1) === activeTowerView)
    .sort((a, b) => a.floor - b.floor);

  if (!ordered.some(r => r.floor === selectedTowerFloor)) {
    const myOccInView = (S.occupiedTower || 1) === activeTowerView ? (S.occupiedZoneFloor || 0) : 0;
    selectedTowerFloor = myOccInView || 10;
    floorMapPage = selectedTowerFloor > 50 ? 1 : 0;
  }
  const rival = ordered.find(r => r.floor === selectedTowerFloor) || ordered[0];
  if (floorMapPage !== 0 && floorMapPage !== 1) floorMapPage = rival.floor > 50 ? 1 : 0;
  const rCls = WEAPON_CLASSES[rival.weapon.cls] ? rival.weapon.cls : 'hwando';
  const rW5 = DUEL_WEAPONS_V5[rCls] || DUEL_WEAPONS_V5.hwando;
  const rExt = rival.extremeId && WEAPON_EXTREMES[rival.extremeId] ? WEAPON_EXTREMES[rival.extremeId] : null;
  const rHeroKey = getHeroKeyForWeapon(rival.weapon, rival.offhand);
  const rTIdx = getWeaponTierIndex(rival.weapon.lv);
  const myBoard = wm.order;
  const rBoard = Array.isArray(rival.rules?.board) ? rival.rules.board.filter(x => x !== 'weapon' && TALISMANS[x]) : [];
  const miniStrip = (bArr, clsId) => {
    const wMeta = DUEL_WEAPONS_V5[clsId] || DUEL_WEAPONS_V5.hwando;
    if (!bArr.length) return `<div class="mini-board-strip"><span class="mbs-chip w" title="${wMeta.boardDesc}">${wMeta.icon}</span></div>`;
    return `<div class="mini-board-strip">${bArr.map((tok, i) => `<span class="mbs-chip" title="${i + 1}번 ${TALISMANS[tok].label}">${TALISMANS[tok].icon}</span>`).join('')}</div>`;
  };

  const isMyThrone = (r) => (S.occupiedZoneFloor > 0)
    ? ((S.occupiedTower || 1) === (r.tower || 1) && S.occupiedZoneFloor === r.floor)
    : !!r.isMe;
  const occFl = S.occupiedZoneFloor || 0;
  const occTower = S.occupiedTower || 1;
  const holdBon = calcThroneHoldBonus(_getHeldMinutes());
  const nextTargetFl = occFl > 0 && occTower === activeTowerView ? Math.min(100, occFl + 10) : 10;
  const isOwned = isMyThrone(rival);
  const isSpecial = !!rival.isSpecialRuler;
  const wonCnt = S.beatenRivals[rival.id] || 0;
  const rewardGold = wonCnt ? Math.round(rival.bountyGold * 0.45) : rival.bountyGold;
  const ascTier = S.ascensionTier || 0;
  const nextAscReq = getNextAscensionReqFloor(ascTier);
  const canAscendNow = nextAscReq > 0 && ((S.bestFloor || 0) >= nextAscReq || (ascTier === 0 && !!S.tower1Cleared100));
  const occGrand = getGrandGovernorBonus(occTower, occFl);

  const crownText = occFl > 0
    ? (occGrand.isGrand
      ? `${occGrand.label}${holdBon.incomeBonusPct > 0 ? ` (+${holdBon.incomeBonusPct}%)` : ''}`
      : `👑 ${occFl}F${holdBon.incomeBonusPct > 0 ? ` (+${holdBon.incomeBonusPct}%)` : ''}`)
    : '👑 무소유 (1인 1왕좌)';

  const ascendBannerHtml = canAscendNow
    ? `<div class="ascend-banner" id="btnOpenAscendBanner"><span style="font-size:11px;font-weight:900;color:#fef08a;">🌌 ${nextAscReq}F 권역 정복! 지금 [${ascTier + 1}차 권역 각성 (+15%)] 가능!</span><span class="setup-sec-badge">각성하기 →</span></div>`
    : (ascTier >= 1
      ? `<div class="ascend-banner" id="btnOpenAscendBanner" style="border-color:rgba(192,132,252,0.75);"><span style="font-size:10.5px;font-weight:900;color:#e9d5ff;">🌌 ${ascTier}차 권역 각성 (공·체 +${ascTier * 15}%${nextAscReq ? ` · 다음 ${nextAscReq}F` : ' · MAX'})</span><span class="setup-sec-badge">전당</span></div>`
      : '');

  const pageRivals = ordered.slice(floorMapPage * 5, floorMapPage * 5 + 5);
  const rivalLock = getThroneUnlockStatus(rival, S);
  const rivalDispLabel = rival.displayTag || `${rival.floor}F`;
  const floorTilesHtml = pageRivals.map(r => {
    const tOwned = isMyThrone(r);
    const tLock = getThroneUnlockStatus(r, S);
    const tNext = !tOwned && tLock.unlocked && r.floor === nextTargetFl;
    const tSpec = !!r.isSpecialRuler || !!r.isGrandGovernor;
    const tSel = r.floor === rival.floor;
    const dispTag = r.displayTag || `${r.floor}F`;
    const clsTile = `floor-tile${tOwned ? ' owned' : (tNext ? ' next' : '')}${tSpec ? ' special' : ''}${!tLock.unlocked ? ' locked' : ''}${tSel ? ' selected' : ''}`;
    const flBadge = !tLock.unlocked ? `🔒${dispTag}` : (tOwned ? `👑${dispTag}` : (r.isLiveUser ? `🌐${dispTag}` : (r.isGrandGovernor ? `👑${dispTag.replace('👑', '')}` : (tSpec ? `🏯${dispTag}` : dispTag))));
    const tIdx = getWeaponTierIndex(r.weapon.lv);
    return `
      <button class="${clsTile}" data-floor="${r.floor}" title="${!tLock.unlocked ? tLock.reason : `${dispTag} (${r.zoneRange}) ${r.nick} +${r.weapon.lv}`}">
        <span class="ft-fl">${flBadge}</span>
        <span class="ft-nick">${r.nick}</span>
        <span class="ft-weap-row">
          <img class="ft-img" src="./art/sprites/${r.weapon.cls}_t${tIdx}.png?v=900" alt="${dispTag}" />
          <span class="ft-lv">+${r.weapon.lv}</span>
        </span>
      </button>
    `;
  }).join('');

  const _buildVsRigHtml = (heroKey, wCls, wLv, altName, weapLabel) => {
    const tVis = getWeaponTierVisual(wLv || 0);
    const tIdx = tVis.idx;
    const glow = tIdx >= 2 ? tVis.col : 'rgba(254,240,138,0.38)';
    const poseMap = {
      bow:    { src: './art/entities/hero_ranger_atk0.png?v=9140', cls: 'bow-pose' },
      sword:  { src: './art/entities/hero_sword_idle.png?v=9140',  cls: 'sword-pose' },
      hwando: { src: './art/entities/hero_hwando_idle.png?v=9140', cls: 'full-pose' },
      dagger: { src: './art/entities/hero_spear_idle.png?v=9140',  cls: 'full-pose' },
      staff:  { src: './art/entities/hero_staff_idle.png?v=9140',  cls: 'full-pose' },
    };
    const poseInfo = poseMap[wCls];
    if (poseInfo) {
      return `
        <div class="vs-rig">
          <div class="vs-rig-inner">
            <img class="vs-hero ${poseInfo.cls}" src="${poseInfo.src}" alt="${altName}" style="filter:drop-shadow(0 4px 6px rgba(0,0,0,0.84)) drop-shadow(0 0 ${tIdx >= 2 ? 7 : 3}px ${glow});" />
          </div>
        </div>
      `;
    }
    const handShift = heroKey === 'hero_base' ? 'margin-left:-5px;' : (heroKey === 'hero_star_emperor' ? 'margin-bottom:4px;' : '');
    return `
      <div class="vs-rig">
        <div class="vs-rig-inner">
          <img class="vs-hero full-pose" src="./art/portraits/cls_${WEAPON_CLASSES[wCls] ? wCls : 'hwando'}.png?v=9161" alt="${altName}" style="border-radius:12px;" />
        </div>
      </div>
    `;
  };

  box.innerHTML = `
    <!-- 1. SLIM TOP BAR (SINGLE-THRONE DOMINION INCOME + WEAPON MASTERY) -->
    <div class="tower-top-bar">
      <div class="ttb-income">
        <span class="ttb-crown">${crownText}</span>
        <span class="ttb-val" id="duelIncomeTxt">🪙 +0</span>
        <button class="mini-btn" id="btnClaimDuel" style="padding:4px 7px;font-size:10.5px;">수령</button>
      </div>
      <div class="ttb-actions">
        <span style="font-size:10px;font-weight:900;color:#5eead4;padding:4px 6px;border-radius:7px;background:rgba(15,23,42,0.75);border:1px solid rgba(94,234,212,0.38);white-space:nowrap;">🗼사냥 ${S.bestFloor || 0}F</span>
        <button class="btn-setup-sm" id="btnOpenAvatarSetup">📜 무공 Lv.${wm.lv}</button>
      </div>
    </div>
    ${ascendBannerHtml}

    <!-- 2. CENTER MOONLIGHT HANOK VS CONFRONTATION STAGE -->
    <div class="vs-stage vs-bg-${getChapterBgKey(rival.floor || 10, true, activeTowerView)}${isSpecial ? ' special-stage' : ''}${activeTowerView === 2 ? ' constellation-stage' : ''}">
      <div class="vs-top-row">
        <span class="vs-floor-pill${isOwned ? ' owned' : (isSpecial ? ' special' : '')}">
          ${isOwned ? `👑 ${rivalDispLabel} 내 단독 왕좌` : (rival.isLiveUser ? `🌐 ${rivalDispLabel} 유저 왕좌` : `${rival.isGrandGovernor ? '👑' : '🏯'} ${rivalDispLabel} (${rival.zoneRange})`)} · ${rival.nick}
        </span>
        <span class="vs-reward-pill">🪙${fmtNum(rewardGold)} · 🪨${rival.bountyStones} · 📜1</span>
      </div>
      ${rival.isGrandGovernor
        ? `<div class="tax-throne-banner" style="border-color:rgba(250,204,21,0.78);color:#fef08a;">👑 <b>대관리자 특전</b>: +${fmtNum(rival.zoneGoldPerMin)}G/분 · <b>🧿조각 +${rival.grandShardsPerHour}/h · 📜수련서 +${rival.grandScrollsPerHour}/h</b></div>`
        : (rival.zoneGoldPerMin ? `<div class="tax-throne-banner">🏯 ${rival.zoneRange} 관할 수금 <b>+${fmtNum(rival.zoneGoldPerMin)}G/분</b> (1인 1왕좌 · 상위 점령 시 하위 자동 반납)</div>` : '')}

      <div class="vs-duelists">
        <div class="vs-fighter me" id="btnHeroStageSetup" style="cursor:pointer;">
          <div class="vs-avatar-wrap">
            <div class="vs-pedestal"></div>
            ${_buildVsRigHtml(myHeroKey, w.cls, w.lv, avName, lo.wMeta.label)}
          </div>
          <div class="vs-name">${avName}</div>
          <div class="vs-tags">${WEAPON_CLASSES[w.cls].icon}+${w.lv}${_prestigeBadgeHtml(w.pureStars)} · Lv.${wm.lv}${myExt ? ` · ${myExt.icon}${myExt.short}` : ''}</div>
          ${miniStrip(myBoard, w.cls)}
        </div>

        <div class="vs-mid">
          <div class="vs-emblem">VS</div>
          <span class="rel-tag even" style="font-size:9px;white-space:nowrap;">${rExt ? `${rExt.icon}${rExt.short}` : `${rW5.label} Lv.${rival.masteryLv || 1}`}</span>
        </div>

        <div class="vs-fighter foe" id="btnRivalStageScout" style="cursor:pointer;">
          <div class="vs-avatar-wrap">
            <div class="vs-pedestal"></div>
            ${_buildVsRigHtml(rHeroKey, rCls, rival.weapon.lv, rival.nick, rW5.label)}
          </div>
          <div class="vs-name">${rival.nick}</div>
          <div class="vs-tags">${rW5.icon}+${rival.weapon.lv}${_prestigeBadgeHtml(rival.weapon.pureStars)} · Lv.${rival.masteryLv || 1}</div>
          ${miniStrip(rBoard, rCls)}
        </div>
      </div>

      <div class="vs-cta-row">
        <button class="btn-scout" id="btnScoutRival">🔎 정찰</button>
        <button class="btn-ranker-cta" id="btnDuelOpenRanker">🏆 랭커전 ${Number(S.dailyRankerWins || 0)}/${DAILY_RANKER_REWARD_CAP}</button>
        <button class="btn-challenge${!rivalLock.unlocked ? ' locked' : (isOwned ? ' owned' : '')}" id="btnChallengeFloor">
          ${!rivalLock.unlocked ? `🔒 ${rivalLock.shortLabel || `사냥 ${rivalLock.reqHuntFloor || rival.floor}F 필요`}` : (isOwned ? `🛡️ ${rivalDispLabel} 방어` : `⚔️ ${rivalDispLabel} 도전!`)}
        </button>
      </div>
    </div>

    <!-- 3. BOTTOM 1-ROW 5-FLOOR RULER-ID CAROUSEL (좌우 넘김 · 점령자 아이디 중심!) -->
    <div class="floor-map-panel">
      <div class="floor-map-hdr">
        <div class="fm-tower-pills">
          <button class="fm-pill${activeTowerView === 1 ? ' on' : ''}" id="btnTower1">🏯 10~100F</button>
          <button class="fm-pill${activeTowerView === 2 ? ' on' : ''}" id="btnTower2">👑 대관리자</button>
        </div>
        <div class="fm-page-pills">
          <button class="fm-pill page${floorMapPage === 0 ? ' on' : ''}" id="btnFloorPage0">${activeTowerView === 2 ? '◀ 200~600F' : '◀ 10~50F'}</button>
          <button class="fm-pill page${floorMapPage === 1 ? ' on' : ''}" id="btnFloorPage1">${activeTowerView === 2 ? '700~옥좌 ▶' : '60~100F ▶'}</button>
        </div>
      </div>
      <div class="floor-grid" id="duelFloorGrid">${floorTilesHtml}</div>
    </div>
  `;

  const triggerSetup = () => { sfx.unlock(); sfx.play('ui', 0.48, 1.06, 40); openAvatarSetup('board'); };
  $('btnOpenAvatarSetup').onclick = triggerSetup;
  $('btnHeroStageSetup').onclick = triggerSetup;
  $('btnClaimDuel').onclick = () => claimPassiveIncome();
  if ($('btnOpenAscendBanner')) $('btnOpenAscendBanner').onclick = () => { sfx.unlock(); openAscensionModal(); };

  const triggerScout = () => { sfx.unlock(); sfx.play('ui', 0.45, 1.05, 40); openScoutModal(rival); };
  $('btnScoutRival').onclick = triggerScout;
  $('btnRivalStageScout').onclick = triggerScout;
  $('btnDuelOpenRanker')?.addEventListener('click', () => { sfx.unlock(); sfx.play('ui', 0.48, 1.08, 40); openRankModal('all'); });
  $('btnChallengeFloor').onclick = () => { lastDuelReturnTarget = 'duel'; sfx.unlock(); launchDuelAgainst(rival); };

  $('btnTower1').onclick = () => {
    activeTowerView = 1;
    selectedTowerFloor = (S.occupiedTower === 1 && S.occupiedZoneFloor) ? S.occupiedZoneFloor : 10;
    floorMapPage = selectedTowerFloor > 50 ? 1 : 0;
    sfx.play('ui', 0.45, 1.0, 40);
    renderDuelLobby();
  };
  $('btnTower2').onclick = () => {
    sfx.unlock();
    activeTowerView = 2;
    selectedTowerFloor = (S.occupiedTower === 2 && S.occupiedZoneFloor) ? S.occupiedZoneFloor : 10;
    floorMapPage = selectedTowerFloor > 50 ? 1 : 0;
    sfx.play('ui', 0.45, 1.08, 40);
    renderDuelLobby();
  };

  $('btnFloorPage0').onclick = () => {
    if (floorMapPage === 0) return;
    floorMapPage = 0;
    sfx.play('ui', 0.42, 1.02, 35);
    renderDuelLobby();
  };
  $('btnFloorPage1').onclick = () => {
    if (floorMapPage === 1) return;
    floorMapPage = 1;
    sfx.play('ui', 0.42, 1.08, 35);
    renderDuelLobby();
  };

  const fgEl = $('duelFloorGrid');
  if (fgEl) {
    let swipeStartX = null;
    fgEl.addEventListener('pointerdown', (e) => { swipeStartX = e.clientX; });
    fgEl.addEventListener('pointerup', (e) => {
      if (swipeStartX === null) return;
      const dx = e.clientX - swipeStartX;
      swipeStartX = null;
      if (dx <= -36 && floorMapPage === 0) {
        floorMapPage = 1; sfx.play('ui', 0.42, 1.08, 35); renderDuelLobby();
      } else if (dx >= 36 && floorMapPage === 1) {
        floorMapPage = 0; sfx.play('ui', 0.42, 1.02, 35); renderDuelLobby();
      }
    });
  }

  box.querySelectorAll('[data-floor]').forEach(btn => {
    btn.onclick = () => {
      const fl = Number(btn.dataset.floor);
      if (fl === selectedTowerFloor) return;
      selectedTowerFloor = fl;
      sfx.play('ui', 0.42, 1.05, 35);
      renderDuelLobby();
    };
  });

  updateIncomeWidgets();
}

function renderAscensionModal() {
  const body = $('ascendBody');
  const btnGo = $('btnConfirmAscension');
  if (!body || !btnGo) return;
  const ascTier = Math.max(0, Math.min(MAX_ASCENSION_TIER, S.ascensionTier || 0));
  const reqFloor = getNextAscensionReqFloor(ascTier);
  const canAscend = reqFloor > 0 && ((S.bestFloor || 0) >= reqFloor || (ascTier === 0 && !!S.tower1Cleared100));
  const hof = S.hallOfFame || [];
  const nextTier = ascTier + 1;

  body.innerHTML = `
    <div class="setup-sec" style="border-color:rgba(251,113,133,0.55);">
      <div class="setup-sec-hd"><span style="color:#fda4af;">🏛️ 100층 권역 각성 규칙 (1권역 1회 · 최대 10차)</span><span class="setup-sec-badge">공정 상한</span></div>
      <div style="font-size:11px;color:#fecdd3;line-height:1.45;">
        • 사냥 탑 <b>100F · 200F · 300F … 1,000F</b> 권역을 돌파할 때마다 각성 1회(최대 10차)가 해금됩니다.<br/>
        • 현재 사냥 최고층: <b style="color:#fde047;">${S.bestFloor || 0}F</b>${reqFloor ? ` · 다음 각성 조건: <b style="color:#5eead4;">${reqFloor}F 돌파</b>` : ' · <b>10차 최종 각성 달성!</b>'}
      </div>
    </div>
    <div class="setup-sec" style="border-color:rgba(45,212,191,0.55);">
      <div class="setup-sec-hd"><span style="color:#5eead4;">🎒 100% 보존 + 🌌 각성 보너스 (${Math.min(MAX_ASCENSION_TIER, nextTier)}차)</span><span class="setup-sec-badge">소프트 승천</span></div>
      <div style="font-size:11px;color:#e2e8f0;line-height:1.5;">
        ✅ <b>100% 유지</b>: 무기(+강·깡강)·무기별 마스터리·골드·강화석·🧿호신부 전부 유지!<br/>
        🔥 <b>영구 스탯</b>: 전 캐릭터 공격력·체력 <b style="color:#fde047;">+${Math.min(MAX_ASCENSION_TIER, nextTier) * 15}%</b> (100층 권역마다 +15%, 최대 +150%)<br/>
        🔮 <b>승천 심법 4종</b>: 검심·철심·질풍·흡혼 상시 발동<br/>
        👑 <b>100층대 대관리자 왕좌</b>: <b>100F~1,000F 대관리자</b> 점령 시 시간당 <b>🧿호신부 조각 +1~6개 · 📜수련서 +2~8권</b> 자동 징수!
      </div>
    </div>
    <div class="setup-sec">
      <div class="setup-sec-hd"><span>🏆 명예의 전당 각인 기록 (${hof.length}회)</span><span class="setup-sec-badge">${ascTier}/${MAX_ASCENSION_TIER}차</span></div>
      ${hof.length === 0
        ? `<div style="font-size:10.5px;color:#94a3b8;">아직 각인된 각성 기록이 없습니다. 100F 정복 후 첫 전설을 새겨보세요!</div>`
        : hof.slice(0, 5).map(e => `<div class="hof-row"><span>🌌 ${e.tier}차 각성 · ${e.nick}</span><span style="color:#fde047;">${e.weaponName || e.weapon || ''}</span></div>`).join('')}
    </div>
  `;

  btnGo.disabled = !canAscend;
  btnGo.textContent = reqFloor === 0
    ? '✨ 10차 최종 각성 완료!'
    : (canAscend ? `🌌 ${nextTier}차 권역 각성하기! (+15%)` : `🔒 사냥 ${reqFloor}F 돌파 시 개방`);
}

function openAscensionModal() {
  renderAscensionModal();
  $('modalAscension')?.classList.add('open');
}

function renderDungeonPanel() {
  const box = $('towerDungeonPanel');
  if (!box) return;
  ensureDailyReset(S);
  const eqW = getEquippedWeapon(S);
  const eqCls = eqW?.cls || 'hwando';
  const keys = Number(S.dungeonKeys || 0);
  const shards = Number(S.charmShards || 0);
  const canCraft = shards >= CHARM_SHARDS_PER_CHARM;

  const cardsHtml = DUNGEON_ORDER.map(dId => {
    const def = DUNGEON_DEFS[dId];
    const best = Math.max(0, Number(S.dungeonBestStage?.[dId] || 0));
    const maxSel = Math.min(10, best + 1);
    selectedDungeonStage[dId] = Math.max(1, Math.min(maxSel, Number(selectedDungeonStage[dId] || maxSel)));
    const st = selectedDungeonStage[dId];
    const boss = buildDungeonBossRival(dId, st);
    const rew = boss.reward;
    const freeLeft = getDungeonFreeLeft(S, dId);
    const canEnter = freeLeft >= 1 || keys >= 1;
    const canSweep = st <= best && canEnter;
    const costLabel = freeLeft >= 1 ? `무료 ${freeLeft}/${DAILY_DUNGEON_FREE_PER_ID}` : `🔑1`;
    const rewLine = [
      rew.scrolls > 0 ? `📜수련서+${rew.scrolls}` : '',
      rew.charmShards > 0 ? `🧿조각+${rew.charmShards}` : '',
      `🪙${fmtNum(rew.gold)}G`,
      `🪨+${rew.stones}`,
      `⚔️+${rew.masteryXp}XP`,
    ].filter(Boolean).join(' · ');

    return `
      <div class="dungeon-card accent-${dId}">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
          <div style="min-width:0;">
            <div style="font-size:13px;font-weight:900;color:${def.col};">${def.icon} ${def.name}</div>
            <div style="font-size:10.5px;color:#cbd5e1;">${def.subtitle}</div>
          </div>
          <div style="display:flex;align-items:center;gap:4px;flex-shrink:0;">
            <span class="setup-sec-badge" style="${freeLeft > 0 ? 'border-color:rgba(94,234,212,0.55);color:#5eead4;' : 'color:#94a3b8;'}">무료 ${freeLeft}/${DAILY_DUNGEON_FREE_PER_ID}</span>
            <span class="setup-sec-badge">최고 ${best}/10단</span>
          </div>
        </div>
        <div class="stage-picker-row">
          <div style="display:flex;align-items:center;gap:6px;">
            <button class="chip-btn" data-dprev="${dId}" style="padding:2px 7px;font-size:11px;" ${st <= 1 ? 'disabled' : ''}>◀</button>
            <span style="font-size:12px;font-weight:900;color:#fff;">${st}단 · ${boss.nick.split(' (')[0]} (+${boss.weapon.lv})</span>
            <button class="chip-btn" data-dnext="${dId}" style="padding:2px 7px;font-size:11px;" ${st >= maxSel ? 'disabled' : ''}>▶</button>
          </div>
          <span style="font-size:10px;color:#fde68a;font-weight:900;">${st <= best ? '✅ 소탕 가능' : '🔥 첫 돌파'}</span>
        </div>
        <div style="font-size:10.5px;color:#fef3c7;line-height:1.35;">🎁 ${rewLine}</div>
        <div style="display:flex;gap:6px;">
          <button class="mini-btn" data-dchallenge="${dId}" style="flex:1.25;padding:7px 8px;font-size:11.5px;" ${!canEnter ? 'disabled' : ''}>⚔️ ${st}단 토벌 (${costLabel})</button>
          <button class="mini-btn teal" data-dsweep="${dId}" style="flex:0.85;padding:7px 8px;font-size:11.5px;" ${!canSweep ? 'disabled' : ''}>⚡ 즉시 소탕</button>
        </div>
      </div>
    `;
  }).join('');

  box.innerHTML = `
    <div class="sec-card gold">
      <div class="sec-title">
        <span>🏯 비급 던전 · 던전별 매일 무료 ${DAILY_DUNGEON_FREE_PER_ID}회!</span>
        <span class="setup-sec-badge">🔑 만능 열쇠 ${keys}</span>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11px;color:#e2dce8;">
        <span>🧿 호신부 <b>${S.elixirs || 0}장</b> (조각 ${shards}/${CHARM_SHARDS_PER_CHARM}) · 📜 수련서 <b>${S.scrolls || 0}</b></span>
        <button class="mini-btn teal" id="btnDungeonCraftCharm" style="padding:4px 8px;font-size:10.5px;" ${canCraft ? '' : 'disabled'}>🧿 합성</button>
      </div>
      <div style="font-size:10px;color:#94a3b8;margin-top:4px;">각 던전 무료 ${DAILY_DUNGEON_FREE_PER_ID}회 우선 차감 → 소진 시 🔑만능 열쇠 사용 · 패배 시 미차감 · 클리어 단계 <b>⚡즉시 소탕</b>!</div>
    </div>
    ${cardsHtml}
  `;

  $('btnDungeonCraftCharm')?.addEventListener('click', () => {
    const res = craftCharmFromShards(S);
    if (!res.ok) { showToast(`🧿 호신부 조각 ${CHARM_SHARDS_PER_CHARM}개가 필요합니다! (현재 ${res.have}개)`); return; }
    saveState(S); sfx.play('ok', 0.68, 1.08, 40);
    showToast(`🧿 호신부 1장 합성 완료! (보유 ${res.elixirs}장)`);
    refreshAllUI();
  });

  box.querySelectorAll('[data-dprev]').forEach(btn => {
    btn.onclick = () => {
      const id = btn.dataset.dprev;
      selectedDungeonStage[id] = Math.max(1, (selectedDungeonStage[id] || 1) - 1);
      renderDungeonPanel();
    };
  });
  box.querySelectorAll('[data-dnext]').forEach(btn => {
    btn.onclick = () => {
      const id = btn.dataset.dnext;
      const best = Number(S.dungeonBestStage?.[id] || 0);
      selectedDungeonStage[id] = Math.min(10, best + 1, (selectedDungeonStage[id] || 1) + 1);
      renderDungeonPanel();
    };
  });
  box.querySelectorAll('[data-dchallenge]').forEach(btn => {
    btn.onclick = () => {
      ensureDailyReset(S);
      const id = btn.dataset.dchallenge;
      if (getDungeonFreeLeft(S, id) < 1 && (S.dungeonKeys || 0) < 1) {
        showToast('🔑 이 던전의 무료 횟수와 만능 열쇠를 모두 사용했습니다! (자정 충전 · 4시간 원정 대성공 획득)');
        return;
      }
      const st = selectedDungeonStage[id] || 1;
      const rival = buildDungeonBossRival(id, st);
      lastDuelReturnTarget = 'dungeon';
      sfx.unlock(); sfx.play('ui', 0.52, 1.06, 40);
      launchDuelAgainst(rival);
    };
  });
  box.querySelectorAll('[data-dsweep]').forEach(btn => {
    btn.onclick = () => {
      ensureDailyReset(S);
      const id = btn.dataset.dsweep;
      const st = selectedDungeonStage[id] || 1;
      const best = Number(S.dungeonBestStage?.[id] || 0);
      if (st > best) { showToast('⚠️ 먼저 해당 단계를 1회 토벌해야 소탕할 수 있습니다!'); return; }
      const entry = consumeDungeonEntry(S, id);
      if (!entry.ok) { showToast('🔑 무료 횟수와 만능 열쇠가 모두 부족합니다!'); return; }
      const boss = buildDungeonBossRival(id, st);
      const rew = boss.reward;
      S.gold += rew.gold;
      S.stones += rew.stones;
      S.scrolls = (S.scrolls || 0) + (rew.scrolls || 0);
      S.charmShards = (S.charmShards || 0) + (rew.charmShards || 0);
      const mRes = grantWeaponMasteryXp(S, eqCls, Math.round((rew.masteryXp || 30) * getCatchupBonus(S.bestFloor || 0).xpMult));
      incrementDailyQuest(S, 'dq_dungeon', 1);
      saveState(S);
      sfx.play('clear', 0.65, 1.06, 50);
      const parts = [
        rew.scrolls ? `📜+${rew.scrolls}` : '',
        rew.charmShards ? `🧿조각+${rew.charmShards}` : '',
        `🪙+${fmtNum(rew.gold)}G`,
        `🪨+${rew.stones}`,
        `⚔️+${rew.masteryXp}XP`,
      ].filter(Boolean).join(' · ');
      showToast(`⚡ ${boss.dungeonName} ${st}단 즉시 소탕! ${parts}${mRes.leveledUp ? ` · 🎉Lv.${mRes.newLv}!` : ''}`);
      refreshAllUI();
    };
  });
}

function renderDispatchPanel() {
  const box = $('towerDispatchPanel');
  if (!box) return;
  const now = Date.now();
  const activeList = Array.isArray(S.dispatches) ? S.dispatches : [];
  const spareWeapons = (S.weapons || []).filter(w => !isWeaponEquipped(S, w.id) && !isWeaponDispatched(S, w.id));
  if (!spareWeapons.some(w => w.id === dispatchPickWeaponId)) {
    dispatchPickWeaponId = spareWeapons[0]?.id || null;
  }

  const activeCardsHtml = activeList.length === 0
    ? `<div style="font-size:11.5px;color:#94a3b8;text-align:center;padding:8px 4px;">현재 탐험 중인 여분 무기가 없습니다. 아래에서 여분 무기를 파견해 다른 계열 마스터리 XP를 미리 쌓아보세요!</div>`
    : activeList.map(d => {
      const tier = DISPATCH_TIERS[d.tierId] || DISPATCH_TIERS.short;
      const w = S.weapons.find(x => x.id === d.weaponId) || { cls: d.weaponCls, lv: d.weaponLv, pureStars: 0 };
      const m = WEAPON_CLASSES[w.cls] || WEAPON_CLASSES.hwando;
      const remainMs = Math.max(0, d.endsAt - now);
      const ready = remainMs <= 0;
      const greatPct = calcDispatchGreatChance(d.tierId, w.lv);
      return `
        <div class="dispatch-card${ready ? ' ready' : ''}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:7px;">
            <div style="display:flex;align-items:center;gap:7px;min-width:0;">
              <img src="./art/sprites/${w.cls}_t${getWeaponTierIndex(w.lv)}.png?v=900" style="width:34px;height:34px;image-rendering:pixelated;flex-shrink:0;" />
              <div style="min-width:0;">
                <div style="font-size:12px;font-weight:900;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                  ${getWeaponDisplayName(w)}${_prestigeBadgeHtml(w.pureStars)}
                </div>
                <div style="font-size:10.5px;color:#cbd5e1;">
                  ${tier.icon} ${tier.label} · ${m.icon}${m.label} 마스터리 수련 · 대성공 ${greatPct}%
                </div>
              </div>
            </div>
            ${ready
              ? `<button class="mini-btn" data-dclaim="${d.id}" style="padding:6px 10px;border-color:#4ade80;background:linear-gradient(180deg,#15803d,#166534);color:#fff;">🎁 귀환 수령</button>`
              : `<span class="setup-sec-badge" data-dtimer="${d.id}" style="font-size:11px;color:#5eead4;">⏱ ${_fmtCountdown(remainMs)}</span>`}
          </div>
        </div>
      `;
    }).join('');

  let composerHtml = '';
  if (activeList.length < MAX_DISPATCH_SLOTS) {
    if (spareWeapons.length === 0) {
      composerHtml = `
        <div class="sec-card">
          <div class="sec-title"><span>🧭 무기 원정 보내기</span><span class="setup-sec-badge">파괴 0% · 가방 무기 활용</span></div>
          <div style="font-size:11px;color:#cbd5e1;line-height:1.45;margin-bottom:7px;">
            지금 장착하지 않은 <b>가방 속 여분 무기</b>가 없습니다! <b>무기함·상점</b>에서 60G짜리 무기를 만들어 두면, 본무기는 사냥·강화에 쓰면서 여분 무기를 원정 보내 <b>파괴 0%로 🧿호신부 조각·📜수련서·무공 XP</b>를 자동으로 벌어옵니다.
          </div>
          <button class="mini-btn" id="btnDispatchGoBag" style="width:100%;padding:8px;">🏪 무기함에서 원정용 무기 만들기 →</button>
        </div>
      `;
    } else {
      // v9.8.1: Sort highest enhancement first & deduplicate identical (cls, lv) spares so 50+ bag weapons stay super clean!
      const sortedSpares = [...spareWeapons].sort((a, b) => (b.lv || 0) - (a.lv || 0) || (b.pureStars || 0) - (a.pureStars || 0));
      const grouped = [];
      const seenKey = new Map();
      for (const w of sortedSpares) {
        const key = `${w.cls}_${w.lv || 0}`;
        if (!seenKey.has(key)) {
          const entry = { rep: w, count: 1, ids: [w.id] };
          seenKey.set(key, entry);
          grouped.push(entry);
        } else {
          const entry = seenKey.get(key);
          entry.count += 1;
          entry.ids.push(w.id);
        }
      }
      const pickedW = sortedSpares.find(w => w.id === dispatchPickWeaponId) || grouped[0].rep;
      dispatchPickWeaponId = pickedW.id;
      const pickedM = WEAPON_CLASSES[pickedW.cls] || WEAPON_CLASSES.hwando;
      const greatPct = calcDispatchGreatChance(dispatchPickTierId, pickedW.lv);
      const previewRew = calcDispatchReward(dispatchPickTierId, pickedW.lv, false);
      const weaponOptsHtml = grouped.slice(0, 12).map(g => {
        const w = g.rep;
        const wm = WEAPON_CLASSES[w.cls] || WEAPON_CLASSES.hwando;
        const on = g.ids.includes(pickedW.id);
        const cntTag = g.count > 1 ? ` ×${g.count}` : '';
        return `<button class="chip-btn${on ? ' on' : ''}" data-dpickw="${w.id}" style="padding:5px 8px;font-size:10.5px;">${wm.icon}+${w.lv} ${wm.label}${cntTag}</button>`;
      }).join('');
      const hiddenTypes = Math.max(0, grouped.length - 12);
      const tierBtnsHtml = DISPATCH_ORDER.map(tid => {
        const t = DISPATCH_TIERS[tid];
        const on = tid === dispatchPickTierId;
        const gPct = calcDispatchGreatChance(tid, pickedW.lv);
        return `
          <button class="disp-tier-btn${on ? ' on' : ''}" data-dpickt="${tid}">
            <div>${t.icon} ${t.label}</div>
            <div style="font-size:9.5px;opacity:0.9;">대성공 ${gPct}%</div>
          </button>
        `;
      }).join('');

      composerHtml = `
        <div class="sec-card">
          <div class="sec-title"><span>🧭 무기 원정 보내기</span><span class="setup-sec-badge">고강 우선 · 파괴 0%</span></div>
          <div style="font-size:10.5px;color:#cbd5e1;margin-bottom:5px;">1) 안 끼는 가방 무기 선택 <span style="color:#fde047;">(강화 높을수록 대성공 +2%p/강 · 동일 무기 자동 묶음)</span>:</div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px;max-height:92px;overflow-y:auto;">${weaponOptsHtml}${hiddenTypes > 0 ? `<span style="font-size:10px;color:#94a3b8;align-self:center;">외 저강 ${hiddenTypes}종</span>` : ''}</div>
          <div style="font-size:10.5px;color:#cbd5e1;margin-bottom:5px;">2) 원정 기간 선택:</div>
          <div class="disp-tier-grid" style="margin-bottom:8px;">${tierBtnsHtml}</div>
          <div style="font-size:10.5px;color:#fef3c7;background:rgba(10,8,20,0.68);border-radius:7px;padding:6px 8px;margin-bottom:8px;line-height:1.4;">
            🎁 기본 예상 (${pickedM.icon}${pickedM.label} +${pickedW.lv}): <b>${pickedM.label} 숙련 +${previewRew.masteryXp}XP</b> · 📜+${previewRew.scrolls}${previewRew.charmShards > 0 ? ` · 🧿조각+${previewRew.charmShards}` : ''} · 🪙${fmtNum(previewRew.gold)}G<br/>
            <span style="color:#5eead4;">✨ 대성공(${greatPct}%) 시 보상 ×1.6배 + 보너스 조각${dispatchPickTierId === 'long' ? ' + 🔑열쇠+1!' : '!'}</span>
          </div>
          <button class="btn-enh" id="btnStartDispatch" style="width:100%;padding:9px;font-size:12.5px;">🧭 ${pickedM.icon}+${pickedW.lv} ${pickedM.label} 원정 출발! (파괴 0%)</button>
        </div>
      `;
    }
  }

  box.innerHTML = `
    <div class="sec-card gold">
      <div class="sec-title">
        <span>🧭 무기 영혼 원정 (부업 파밍)</span>
        <span class="setup-sec-badge">슬롯 ${activeList.length} / ${MAX_DISPATCH_SLOTS}</span>
      </div>
      <div style="font-size:10.5px;color:#e2dce8;line-height:1.38;">
        장착하지 않은 <b>가방 속 남는 무기</b>를 원정 보내면 <b>파괴 0%</b>로 돌아오며, 해당 무기 숙련도 XP · 🧿호신부 조각 · 📜수련서를 벌어옵니다! (강화 높을수록 대성공↑)
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:6px;">${activeCardsHtml}</div>
    ${composerHtml}
  `;

  $('btnDispatchGoBag')?.addEventListener('click', () => { sfx.play('ui', 0.45, 1.0, 40); switchView('bag'); });
  box.querySelectorAll('[data-dpickw]').forEach(btn => {
    btn.onclick = () => { dispatchPickWeaponId = btn.dataset.dpickw; renderDispatchPanel(); };
  });
  box.querySelectorAll('[data-dpickt]').forEach(btn => {
    btn.onclick = () => { dispatchPickTierId = btn.dataset.dpickt; renderDispatchPanel(); };
  });
  $('btnStartDispatch')?.addEventListener('click', () => {
    const res = startWeaponDispatch(S, dispatchPickWeaponId, dispatchPickTierId, Date.now());
    if (!res.ok) { showToast('⚠️ 파견 시작에 실패했습니다! (슬롯 또는 장착 상태 확인)'); return; }
    incrementDailyQuest(S, 'dq_dispatch', 1);
    saveState(S); sfx.play('ok', 0.65, 1.05, 40);
    const tier = DISPATCH_TIERS[dispatchPickTierId];
    showToast(`🧭 여분 무기 ${tier.label} 파견 출발! (파괴 0%)`);
    refreshAllUI();
  });
  box.querySelectorAll('[data-dclaim]').forEach(btn => {
    btn.onclick = () => {
      const res = claimWeaponDispatch(S, btn.dataset.dclaim, Date.now());
      if (!res.ok) { showToast('⏱ 아직 탐험이 진행 중입니다!'); return; }
      saveState(S);
      sfx.play(res.reward.isGreat ? 'jackpot' : 'clear', 0.72, 1.04, 40);
      const m = WEAPON_CLASSES[res.cls] || WEAPON_CLASSES.hwando;
      const rw = res.reward;
      const parts = [
        `${m.label} +${rw.masteryXp}XP`,
        `📜+${rw.scrolls}`,
        rw.charmShards > 0 ? `🧿조각+${rw.charmShards}` : '',
        rw.dungeonKeys > 0 ? `🔑열쇠+${rw.dungeonKeys}` : '',
        `🪙+${fmtNum(rw.gold)}G`,
      ].filter(Boolean).join(' · ');
      showToast(`${rw.isGreat ? '🌟 탐험 대성공!!' : '🎁 탐험 귀환!'} ${parts}${res.masteryRes?.leveledUp ? ` · 🎉Lv.${res.masteryRes.newLv}!` : ''}`);
      refreshAllUI();
    };
  });
}

function _fmtRewardInline(rew) {
  if (!rew) return '';
  const parts = [];
  if (rew.tickets) parts.push(`✦증표+${rew.tickets}`);
  if (rew.ticketShards) parts.push(`◈증표조각+${rew.ticketShards}`);
  if (rew.charmShards) parts.push(`🧿조각+${rew.charmShards}`);
  if (rew.elixirs) parts.push(`🧿호신부+${rew.elixirs}`);
  if (rew.scrolls) parts.push(`📜+${rew.scrolls}`);
  if (rew.dungeonKeys) parts.push(`🔑열쇠+${rew.dungeonKeys}`);
  if (rew.stones) parts.push(`🪨+${rew.stones}`);
  if (rew.gold) parts.push(`🪙+${fmtNum(rew.gold)}G`);
  return parts.join(' · ');
}

function _fmtRewardHtml(rew) {
  if (!rew) return '';
  const parts = [];
  if (rew.tickets) parts.push(`${CREST_SM}증표+${rew.tickets}`);
  if (rew.ticketShards) parts.push(`${SHARD_SM}증표조각+${rew.ticketShards}`);
  if (rew.charmShards) parts.push(`🧿조각+${rew.charmShards}`);
  if (rew.elixirs) parts.push(`🧿호신부+${rew.elixirs}`);
  if (rew.scrolls) parts.push(`📜+${rew.scrolls}`);
  if (rew.dungeonKeys) parts.push(`🔑열쇠+${rew.dungeonKeys}`);
  if (rew.stones) parts.push(`🪨+${rew.stones}`);
  if (rew.gold) parts.push(`🪙+${fmtNum(rew.gold)}G`);
  return parts.join(' · ');
}

async function triggerRewardedSupply() {
  ensureDailyReset(S);
  const used = Number(S.dailyAdClaims || 0);
  if (used >= REWARDED_AD_DAILY_CAP) {
    showToast(`✅ 오늘 무료 보급(${REWARDED_AD_DAILY_CAP}/${REWARDED_AD_DAILY_CAP})을 모두 수령했습니다! 내일 자정 충전!`);
    return;
  }
  const finishClaim = () => {
    const res = claimRewardedAdSupply(S);
    if (!res.ok) return;
    saveState(S);
    if (res.fullBonus && res.bonusReward) {
      sfx.play('jackpot', 0.80, 1.05, 40);
      showToast(`🎉 무료 보급 ${res.used}/${res.cap} 완주 보너스! ${_fmtRewardInline(res.reward)} + 추가 ${_fmtRewardInline(res.bonusReward)}`);
    } else {
      sfx.play('clear', 0.72, 1.08, 40);
      showToast(`${res.instant ? '✨ 광고 없이 즉시 수령!' : '📺 무료 보급 수령!'} ${_fmtRewardInline(res.reward)} (${res.used}/${res.cap})`);
    }
    refreshAllUI();
  };
  if (S.adFree) {
    finishClaim();
    return;
  }
  if (adPreviewRunning) return;

  // v9.19.0: Native Android/iOS routes to real AdMob Rewarded Video via window.AnvilNativeBridge
  const bridge = window.AnvilNativeBridge;
  if (bridge?.isNative?.()) {
    adPreviewRunning = true;
    try {
      const adRes = await bridge.showRewardedAd('daily_supply');
      if (adRes?.ok && adRes.rewarded) {
        finishClaim();
      } else if (adRes?.reason === 'AD_DISMISSED' || adRes?.reason === 'AD_NO_REWARD') {
        showToast('📺 광고를 끝까지 시청해야 무료 보급을 받을 수 있습니다.');
      } else {
        showToast('⚠️ 현재 광고를 불러올 수 없습니다. 잠시 후 다시 시도해 주세요.');
      }
    } finally {
      adPreviewRunning = false;
    }
    return;
  }

  adPreviewRunning = true;
  const modal = $('modalAdPreview');
  const bar = $('adPreviewBar');
  const txt = $('adPreviewTxt');
  if (!modal) { adPreviewRunning = false; finishClaim(); return; }
  modal.classList.add('open');
  const totalMs = 1500;
  const start = performance.now();
  const tick = (now) => {
    const el = now - start;
    const pct = Math.min(100, (el / totalMs) * 100);
    if (bar) bar.style.width = `${pct.toFixed(0)}%`;
    if (txt) txt.textContent = el < totalMs ? `시청 중… ${Math.max(0.1, (totalMs - el) / 1000).toFixed(1)}초` : '✅ 시청 완료!';
    if (el < totalMs) {
      requestAnimationFrame(tick);
    } else {
      modal.classList.remove('open');
      adPreviewRunning = false;
      finishClaim();
    }
  };
  requestAnimationFrame(tick);
}

let _iapBusy = false;
async function handleIapTierPurchase(tierId) {
  if (_iapBusy) return;
  const tier = VOUCHER_IAP_TIERS.find(x => x.id === tierId);
  if (!tier) return;
  const bridge = window.AnvilNativeBridge;
  if (!bridge?.isNative?.()) {
    showToast(`💳 [${tier.name} · ${tier.priceLabel}] 원스토어 안드로이드 앱에서 결제 가능! 웹에서는 랭킹·암시장 조각 합성 이용!`);
    return;
  }
  _iapBusy = true;
  showToast(`💳 [${tier.name}] 결제 창을 여는 중…`);
  try {
    const payRes = await bridge.purchaseProduct(tier.id);
    if (!payRes?.ok) {
      if (payRes?.reason === 'USER_CANCELLED') {
        showToast('결제가 취소되었습니다.');
      } else {
        sfx.play('fail', 0.48, 0.9, 40);
        showToast(`⚠️ 결제를 완료하지 못했습니다 (${payRes?.reason || 'STORE_ERROR'}).`);
      }
      return;
    }
    showToast('☁️ 서울 서버에서 결제 영수증을 확인하는 중…');
    const srv = await verifyIapReceiptOnServer({
      store: payRes.store || bridge.getStore?.() || 'onestore',
      productId: tier.id,
      sku: payRes.sku || tier.sku,
      orderId: payRes.orderId,
      purchaseToken: payRes.purchaseToken,
    });
    if (!srv?.ok) {
      if (srv?.duplicate) {
        try { await bridge.consumePurchase?.(payRes.purchaseToken, tier.id); } catch { /* ignore */ }
        try { await payRes.acknowledge?.(); } catch { /* ignore */ }
        showToast('ℹ️ 이미 지급이 완료된 결제 영수증입니다.');
      } else {
        sfx.play('fail', 0.5, 0.88, 40);
        showToast(`⚠️ 영수증 확인 실패 (${srv?.reason || 'network'}). 앱 재실행 후 자동 복구되며 문의는 kane001@gmail.com`);
      }
      return;
    }
    try { await bridge.consumePurchase?.(payRes.purchaseToken, tier.id); } catch { /* ignore */ }
    try { await payRes.acknowledge?.(); } catch { /* ignore */ }
    const applied = applyVerifiedIapPurchase(S, tier.id, srv);
    if (applied.ok) {
      saveState(S);
      sfx.play('jackpot', 0.85, 1.04, 40);
      const bonusTxt = applied.bonusTickets > 0 ? ` (첫구매 보너스 +${applied.bonusTickets}개 포함!)` : '';
      showToast(`✦ [${tier.name}] 충전 완료! 달빛 증표 +${applied.totalTickets}개${bonusTxt}`);
      syncAvatarSnapshot(S, getEquippedWeapon(S), true);
      refreshAllUI();
    }
  } finally {
    _iapBusy = false;
  }
}

function openQuestsModal(tab = null) {
  if (tab === 'daily' || tab === 'ach') questsModalTab = tab;
  ensureDailyReset(S);
  renderQuestsModal();
  $('modalQuests')?.classList.add('open');
}

function renderQuestsModal() {
  const body = $('questsBody');
  if (!body) return;
  ensureDailyReset(S);
  $('tabQuestsDaily')?.classList.toggle('on', questsModalTab === 'daily');
  $('tabQuestsAch')?.classList.toggle('on', questsModalTab === 'ach');

  if (questsModalTab === 'daily') {
    const cu = getCatchupBonus(S.bestFloor || 0);
    const doneCnt = DAILY_QUESTS.filter(q => Number(S.dailyQuestProg?.[q.id] || 0) >= q.target).length;
    const allReady = doneCnt >= DAILY_QUESTS.length && !S.dailyAllClearClaimed;
    const rowsHtml = DAILY_QUESTS.map(q => {
      const cur = Math.min(q.target, Number(S.dailyQuestProg?.[q.id] || 0));
      const done = cur >= q.target;
      const claimed = !!S.dailyQuestClaimed?.[q.id];
      return `
        <div class="quest-row${claimed ? ' claimed' : (done ? ' done' : '')}">
          <div style="min-width:0;flex:1;">
            <div style="font-size:12px;font-weight:900;color:#fff;">${q.icon} ${q.label} <span style="color:${done ? '#4ade80' : '#fde68a'};">(${cur}/${q.target})</span></div>
            <div style="font-size:10.5px;color:#cbd5e1;margin-top:2px;">🎁 ${_fmtRewardHtml(q.reward)}</div>
          </div>
          ${claimed
            ? `<span style="font-size:10.5px;color:#94a3b8;font-weight:900;">✅ 완료</span>`
            : `<button class="mini-btn${done ? '' : ' teal'}" data-qclaim="${q.id}" style="padding:5px 9px;font-size:11px;${done ? 'border-color:#4ade80;background:linear-gradient(180deg,#15803d,#166534);color:#fff;' : ''}" ${done ? '' : 'disabled'}>${done ? '🎁 수령' : '진행중'}</button>`}
        </div>
      `;
    }).join('');

    body.innerHTML = `
      ${cu.active ? `<div style="display:flex;justify-content:center;"><span class="catchup-pill">🌱 원서버 신입 대장장이 가속 ON · 40F까지 사냥 골드·마스터리 XP +${cu.pct}%!</span></div>` : ''}
      <div class="sec-card gold">
        <div class="sec-title">
          <span>🎁 일일 임무 올클리어 상자</span>
          <span class="setup-sec-badge">${doneCnt} / ${DAILY_QUESTS.length}</span>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:7px;">
          <div style="font-size:11px;color:#fef3c7;">${_fmtRewardHtml(DAILY_ALL_CLEAR_REWARD)}</div>
          ${S.dailyAllClearClaimed
            ? `<span style="font-size:11px;color:#94a3b8;font-weight:900;">✅ 수령 완료</span>`
            : `<button class="mini-btn" id="btnClaimDailyAll" style="padding:6px 10px;${allReady ? 'border-color:#4ade80;background:linear-gradient(180deg,#15803d,#166534);color:#fff;' : ''}" ${allReady ? '' : 'disabled'}>${allReady ? '🎁 올클리어 수령!' : `${doneCnt}/${DAILY_QUESTS.length}`}</button>`}
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;">${rowsHtml}</div>
    `;

    body.querySelectorAll('[data-qclaim]').forEach(btn => {
      btn.onclick = () => {
        const res = claimDailyQuest(S, btn.dataset.qclaim);
        if (!res.ok) return;
        saveState(S); sfx.play('ok', 0.68, 1.06, 40);
        showToast(`🎁 일일 임무 보상 수령! ${_fmtRewardInline(res.reward)}`);
        refreshAllUI();
      };
    });
    $('btnClaimDailyAll')?.addEventListener('click', () => {
      const res = claimDailyAllClear(S);
      if (!res.ok) return;
      saveState(S); sfx.play('jackpot', 0.78, 1.04, 40);
      showToast(`🌟 일일 올클리어 보상!! ${_fmtRewardInline(res.reward)}`);
      refreshAllUI();
    });
    return;
  }

  // TAB 2: GROWTH ACHIEVEMENTS (8 ONE-TIME MILESTONES)
  const achRowsHtml = ACHIEVEMENTS.map(a => {
    const cur = Math.min(a.target, getAchievementProgress(S, a));
    const done = cur >= a.target;
    const claimed = !!S.claimedAchievements?.[a.id];
    return `
      <div class="quest-row${claimed ? ' claimed' : (done ? ' done' : '')}">
        <div style="min-width:0;flex:1;">
          <div style="font-size:12px;font-weight:900;color:#fff;">${a.icon} ${a.label} <span style="color:${done ? '#4ade80' : '#fde68a'};">(${cur}/${a.target})</span></div>
          <div style="font-size:10px;color:#94a3b8;">${a.desc}</div>
          <div style="font-size:10.5px;color:#fef3c7;margin-top:2px;">🎁 ${_fmtRewardHtml(a.reward)}</div>
        </div>
        ${claimed
          ? `<span style="font-size:10.5px;color:#94a3b8;font-weight:900;">✅ 달성</span>`
          : `<button class="mini-btn${done ? '' : ' teal'}" data-aclaim="${a.id}" style="padding:5px 9px;font-size:11px;${done ? 'border-color:#4ade80;background:linear-gradient(180deg,#15803d,#166534);color:#fff;' : ''}" ${done ? '' : 'disabled'}>${done ? '🎁 수령' : '미달성'}</button>`}
      </div>
    `;
  }).join('');

  body.innerHTML = `<div style="display:flex;flex-direction:column;gap:6px;">${achRowsHtml}</div>`;
  body.querySelectorAll('[data-aclaim]').forEach(btn => {
    btn.onclick = () => {
      const res = claimAchievement(S, btn.dataset.aclaim);
      if (!res.ok) return;
      saveState(S); sfx.play('jackpot', 0.72, 1.05, 40);
      showToast(`🏅 업적 [${res.ach.label}] 달성 보상! ${_fmtRewardInline(res.reward)}`);
      refreshAllUI();
    };
  });
}

function renderBag() {
  ensureDailyReset(S);
  const eqW = getEquippedWeapon(S);
  const fw = getForgeWeapon(S);
  const shards = Number(S.charmShards || 0);
  const tShards = Number(S.ticketShards || 0);
  const canCraftTicket = tShards >= TICKET_SHARDS_PER_TICKET;
  const adLeft = Math.max(0, REWARDED_AD_DAILY_CAP - Number(S.dailyAdClaims || 0));
  const bm = getBlackMarketView(S);
  const bmH = Math.floor(bm.remMs / 3600000);
  const bmM = Math.floor((bm.remMs % 3600000) / 60000);
  const bmRefreshLeft = Math.max(0, bm.maxRefresh - bm.refreshCount);
  const patron = getPatronBonus(S.patronSpentKrw || 0);
  const passReadyCnt = countClaimableClimbPass(S);
  const box = $('bagBody');
  box.innerHTML = `
    <div class="sec-card" id="blackMarketCard" style="border-color:rgba(167,139,250,0.62);background:linear-gradient(135deg,rgba(76,29,149,0.28),rgba(16,13,30,0.96));">
      <div class="sec-title">
        <span>🏮 달빛 암시장 (6시간 골드 시세)</span>
        <span class="setup-sec-badge" style="color:#c4b5fd;border-color:#a78bfa;">⏱ ${bmH}시간 ${bmM}분</span>
      </div>
      <div style="font-size:10px;color:#e9d5ff;line-height:1.35;margin-bottom:7px;">
        사냥·왕좌 골드로 <b>6시간마다 -10%~-40% 할인 시세</b> 쇼핑! <b>${SHARD_SM}증표 조각</b>을 골드로 모아 <b>✨광고 제거·🏯등반 패스</b>까지 해금하세요!
      </div>
      <div style="display:flex;flex-direction:column;gap:5px;" id="bmItemList">
        ${bm.items.map(it => {
          const sold = !!bm.bought[`${bm.refreshIdx}_${it.slot}`];
          const canAfford = !sold && (S.gold || 0) >= it.goldCost;
          const discBadge = it.isRare
            ? `<span style="font-size:9.5px;padding:1px 5px;border-radius:5px;background:rgba(168,85,247,0.35);color:#f5d0fe;border:1px solid #c084fc;font-weight:900;">희귀 -${it.discountPct}%</span>`
            : `<span style="font-size:9.5px;padding:1px 5px;border-radius:5px;background:rgba(249,115,22,0.28);color:#fed7aa;border:1px solid #fb923c;font-weight:900;">-${it.discountPct}% 특가</span>`;
          const itemIconHtml = it.isCrestShard ? SHARD_IC : it.icon;
          return `
            <div class="quest-row" style="padding:6px 8px;${sold ? 'opacity:0.52;' : ''}${it.isRare && !sold ? 'border-color:rgba(192,132,252,0.6);' : ''}">
              <div style="min-width:0;flex:1;">
                <div style="font-size:11.5px;font-weight:900;color:#fff;display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                  <span>${itemIconHtml} ${it.name}</span>${discBadge}
                </div>
                <div style="font-size:9.8px;color:#cbd5e1;margin-top:2px;">${it.desc}</div>
              </div>
              <button class="mini-btn${canAfford ? '' : ' teal'}" data-bm-buy="${it.slot}" style="padding:6px 9px;font-size:10.5px;flex-shrink:0;${canAfford ? 'border-color:#c084fc;background:linear-gradient(180deg,#6d28d9,#4c1d95);color:#fff;' : ''}" ${canAfford ? '' : 'disabled'}>
                ${sold ? '✅ 매진' : `🪙 ${fmtNum(it.goldCost)}`}
              </button>
            </div>
          `;
        }).join('')}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:6px;">
        <span style="font-size:9.8px;color:#cbd5e1;">현재 최고층(${S.bestFloor || 1}F) 기준 시세 자동 조정</span>
        <button class="mini-btn" id="btnBmRefresh" style="padding:5px 9px;font-size:10.5px;" ${bmRefreshLeft <= 0 || (S.gold || 0) < bm.effectiveRefreshCost ? 'disabled' : ''}>
          🔄 시세 갱신 (${bm.effectiveRefreshCost === 0 ? '무료' : `🪙${fmtNum(bm.effectiveRefreshCost)}`} · ${bmRefreshLeft}/${bm.maxRefresh})
        </button>
      </div>
    </div>

    <div class="sec-card" id="ticketShopCard" style="border-color:rgba(251,191,36,0.58);background:linear-gradient(135deg,rgba(120,53,15,0.28),rgba(16,13,30,0.96));">
      <div class="sec-title">
        <span>${CREST_IC} 달빛 증표 교환소 (확정 100%)</span>
        <span class="setup-sec-badge" style="color:#fde68a;border-color:#fbbf24;">${CREST_SM} ${S.tickets || 0}개 · ${SHARD_SM} ${tShards}/${TICKET_SHARDS_PER_TICKET}</span>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:7px;padding:6px 8px;border-radius:8px;background:rgba(15,10,28,0.62);border:1px solid rgba(251,191,36,0.3);">
        <span style="font-size:10px;color:#fef3c7;line-height:1.35;">
          🏆 매일 랭킹 보상 + 🏮 암시장 골드로 <b>${SHARD_SM}증표 조각 10개 → ${CREST_SM}1개</b> 합성! 광고 보며 버티다 <b>✨광고 제거(4개)</b>도 무료 해금!
        </span>
        <button class="mini-btn${canCraftTicket ? '' : ' teal'}" id="btnCraftTicket" style="padding:6px 9px;font-size:10.5px;flex-shrink:0;${canCraftTicket ? 'border-color:#fde047;background:linear-gradient(180deg,#ca8a04,#854d0e);color:#fff;' : ''}" ${canCraftTicket ? '' : 'disabled'}>
          ${SHARD_SM}합성 (${tShards}/${TICKET_SHARDS_PER_TICKET})
        </button>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;" id="ticketPackList">
        ${BETA_TICKET_PACKS.map(pk => {
          const isOwned = (pk.grantsAdFree && !!S.adFreeOwned) || (pk.grantsClimbPass && !!S.climbPassOwned) || (pk.oneTime && (S.purchasedPacks || []).includes(pk.id));
          const canBuy = !isOwned && (S.tickets || 0) >= pk.costTickets;
          const hlStyle = (pk.grantsAdFree || pk.grantsClimbPass) && !isOwned ? 'border-color:rgba(250,204,21,0.55);' : '';
          return `
            <div class="quest-row" style="padding:7px 9px;${hlStyle}">
              <div style="min-width:0;flex:1;">
                <div style="font-size:11.5px;font-weight:900;color:#fef3c7;">${pk.icon} ${pk.name} <span style="font-size:10px;color:#5eead4;font-weight:800;">(${_fmtRewardHtml(pk.reward)})</span></div>
                <div style="font-size:10px;color:#cbd5e1;margin-top:2px;">${pk.desc}</div>
              </div>
              <button class="mini-btn${canBuy ? '' : ' teal'}" data-ticket-pack="${pk.id}" style="padding:6px 10px;font-size:11px;flex-shrink:0;${canBuy ? 'border-color:#fbbf24;background:linear-gradient(180deg,#b45309,#78350f);color:#fff;' : ''}" ${canBuy ? '' : 'disabled'}>
                ${isOwned ? '✅ 보유 중' : `${CREST_SM} ${pk.costTickets}개`}
              </button>
            </div>
          `;
        }).join('')}
      </div>
      ${S.climbPassOwned ? `
        <div style="margin-top:8px;padding:7px 8px;border-radius:9px;background:rgba(13,148,136,0.18);border:1px solid rgba(94,234,212,0.55);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
            <span style="font-size:11px;font-weight:900;color:#5eead4;">🏯 등반 성장 패스 보상 (현재 ${S.bestFloor || 0}F)</span>
            <span class="setup-sec-badge">${passReadyCnt > 0 ? `🎁 ${passReadyCnt}건 수령 가능!` : '영구 활성'}</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:4px;" id="climbPassList">
            ${CLIMB_PASS_MILESTONES.map(m => {
              const claimed = !!S.climbPassClaimed?.[m.floor];
              const reached = (S.bestFloor || 0) >= m.floor;
              return `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:4px 6px;border-radius:6px;background:rgba(15,10,28,0.65);font-size:10px;">
                  <span style="color:${reached ? '#fef3c7' : '#94a3b8'};min-width:0;flex:1;"><b>${m.floor}F</b> · ${_fmtRewardHtml(m.reward)}</span>
                  ${claimed
                    ? '<span style="color:#4ade80;font-weight:900;flex-shrink:0;">✅ 수령됨</span>'
                    : `<button class="mini-btn${reached ? '' : ' teal'}" data-cpass-claim="${m.floor}" style="padding:3px 8px;font-size:10px;flex-shrink:0;${reached ? 'border-color:#4ade80;background:linear-gradient(180deg,#15803d,#166534);color:#fff;' : ''}" ${reached ? '' : 'disabled'}>${reached ? '🎁 수령' : '🔒'}</button>`}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}
      <div style="display:flex;gap:6px;margin-top:7px;">
        <button class="mini-btn teal" id="btnRewardedSupply" style="flex:1;padding:7px 8px;font-size:11px;" ${adLeft <= 0 ? 'disabled' : ''}>
          ${S.adFree ? `✨ 즉시 무료 보급 (${adLeft}/${REWARDED_AD_DAILY_CAP})` : `📺 광고 보고 보급 (${adLeft}/${REWARDED_AD_DAILY_CAP})`}
        </button>
        <button class="mini-btn" id="btnGoRankForTickets" style="flex:1;padding:7px 8px;font-size:11px;">
          🏆 오늘 순위 조각 받기
        </button>
      </div>
      <div style="font-size:9.8px;color:#99f6e4;margin-top:5px;text-align:center;line-height:1.35;">
        🎁 일일 무료 보급 <b>${REWARDED_AD_DAILY_CAP}/${REWARDED_AD_DAILY_CAP} 완주 시</b> ${SHARD_SM}<b>증표 조각 +${REWARDED_AD_FULL_BONUS.ticketShards} · 📜수련서 +${REWARDED_AD_FULL_BONUS.scrolls}</b> 추가 보너스!
      </div>
      <div style="margin-top:8px;padding-top:7px;border-top:1px dashed rgba(251,191,36,0.32);">
        ${!getAuthAccountInfo().isLinked ? `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;margin-bottom:7px;border-radius:8px;background:rgba(15,42,48,0.62);border:1px solid rgba(45,212,191,0.52);">
            <span style="font-size:10px;color:#ccfbf1;line-height:1.35;">⚠️ <b>게스트 계정</b> · ${IAP_LIVE_ENABLED ? '결제·' : ''}기기 변경·재설치 전 <b>이메일 연동</b> 권장! ${!S.accountLinkedRewardClaimed ? '(보상 🧿3·📜2)' : ''}</span>
            <button class="mini-btn teal" id="btnShopLinkAccount" style="padding:4px 8px;font-size:10px;flex-shrink:0;">🔐 연동</button>
          </div>
        ` : ''}
        ${IAP_LIVE_ENABLED ? `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
          <span style="font-size:10.5px;font-weight:900;color:#fde68a;">💳 원스토어 달빛 증표 충전 (${window.AnvilNativeBridge?.isNative?.() ? '즉시 지급' : '앱 결제 지원'} · 가챠 0%)</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;" id="iapLadderGrid">
          ${VOUCHER_IAP_TIERS.map(t => {
            const firstDone = !!S.iapFirstBought?.[t.id];
            const tierBadge = (t.id === 'iap_v1' && firstDone) ? '재충전' : t.badge;
            return `
            <button class="mini-btn" data-iap-tier="${t.id}" style="display:flex;flex-direction:column;align-items:flex-start;gap:1px;padding:6px 8px;text-align:left;background:rgba(15,10,28,0.75);border-color:rgba(251,191,36,0.38);">
              <div style="display:flex;justify-content:space-between;align-items:center;width:100%;">
                <b style="font-size:11px;color:#fef3c7;">${CREST_SM} ${t.tickets}개</b>
                <span style="font-size:9px;color:#5eead4;font-weight:900;">${tierBadge}</span>
              </div>
              <span style="font-size:10.5px;font-weight:900;color:#fde047;">${t.priceLabel}</span>
              <span style="font-size:9px;color:#cbd5e1;line-height:1.25;">${t.desc}</span>
            </button>
          `;
          }).join('')}
        </div>
        <div style="margin-top:7px;padding:6px 8px;border-radius:8px;background:rgba(15,10,28,0.72);border:1px solid rgba(250,204,21,0.35);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span style="font-size:10.5px;font-weight:900;color:#fde047;">👑 후원 장인 마일리지 (결제 누적 영구 보장 · PvP 스탯 0%)</span>
            <span style="font-size:9.5px;color:#5eead4;font-weight:900;">${patron.badge ? `${patron.badge} ${patron.title}` : '0단'}</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:2.5px;font-size:9.5px;color:#e2dce8;line-height:1.35;">
            ${PATRON_TIERS.map(pt => {
              const unlocked = patron.tier >= pt.tier;
              return `<div style="display:flex;justify-content:space-between;gap:6px;color:${unlocked ? '#4ade80' : '#cbd5e1'};"><span>${unlocked ? '✅' : pt.badge} <b>${pt.reqKrw.toLocaleString()}원</b> · ${pt.desc}</span></div>`;
            }).join('')}
          </div>
        </div>
        ` : `
        <div style="padding:7px 9px;border-radius:8px;background:rgba(15,10,28,0.72);border:1px solid rgba(94,234,212,0.38);font-size:10px;color:#e2dce8;line-height:1.45;">
          ✨ <b style="color:#fde68a;">100% 무료 공정 출시 시즌 (가챠 0% · 강제 광고 0개)</b><br/>
          모든 ${CREST_SM}<b>달빛 증표</b>는 🏆매일 랭킹 보상 · 🏮6시간 암시장 · 📺일일 무료 보급 완주 보너스로 누구나 무료 획득해 <b>광고 제거권·등반 패스</b>까지 해금할 수 있습니다!
        </div>
        `}
      </div>
    </div>

    <div class="sec-card gold">
      <div class="sec-title"><span>🏪 무기 제작 · 호신부 합성</span><span class="setup-sec-badge">+0 무기 60G</span></div>
      <div class="shop-5grid" id="shop5Grid"></div>
      <div style="display:flex;gap:6px;margin-top:8px;">
        <button class="mini-btn" id="buyStone5" style="flex:0.9;">🪨 강화석 ×5 (110G)</button>
        <button class="mini-btn teal" id="btnCraftCharm" style="flex:1.15;">🧿 호신부 합성 (${shards}/${CHARM_SHARDS_PER_CHARM} · 보유 ${S.elixirs || 0})</button>
      </div>
      <div style="font-size:10px;color:#cbd5e1;margin-top:5px;line-height:1.35;">
        🧿 <b>호신부는 일반 상점 미판매(희소 아이템)</b> — 🏮암시장 · 🏆랭커전 · 🏯호신부 비경 · 🧭탐험 · 💥파괴 유품으로 획득!
      </div>
    </div>
    <div class="sec-card">
      <div class="sec-title"><span>🎒 보유 무기 (${S.weapons.length})</span><span class="setup-sec-badge">장착 무기 = 1:1·사냥 공용</span></div>
      <div style="font-size:10.5px;color:#fde68a;background:rgba(124,45,18,0.28);border:1px solid rgba(251,146,60,0.4);border-radius:7px;padding:5px 8px;margin-bottom:7px;line-height:1.35;">🔥 <b>깡강 명품/신작(+10:2칸 · +15:4칸 · +20:6칸)</b>: 깡강 1~3성=<b>🔥명품</b> · 4~6성=<b>⚡신작</b>! 여분 깡강은 <b>[🔥제물]</b>로 영구 계승, 여분 무기는 <b>🧭탐험</b> 파견 가능!</div>
      <div id="bagList" style="display:flex;flex-direction:column;gap:6px;"></div>
    </div>
  `;

  $('bmItemList')?.querySelectorAll('[data-bm-buy]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.unlock();
      const res = buyBlackMarketItem(S, Number(btn.dataset.bmBuy));
      if (!res.ok) {
        sfx.play('fail', 0.45, 0.9, 50);
        showToast(res.reason === 'no_gold' ? `🪙 골드가 부족합니다! (필요 ${fmtNum(res.need)}G)` : '이미 품절된 시세 상품입니다!');
        return;
      }
      saveState(S);
      sfx.play('jackpot', 0.72, 1.08, 45);
      showToast(`🏮 암시장 구매 완료! [${res.item.name}] 획득!`);
      refreshAllUI();
    });
  });
  $('btnBmRefresh')?.addEventListener('click', () => {
    sfx.unlock();
    const res = refreshBlackMarket(S);
    if (!res.ok) {
      sfx.play('fail', 0.45, 0.9, 50);
      showToast(res.reason === 'max_refresh' ? '이번 6시간 주기의 시세 갱신을 모두 사용했습니다!' : `🪙 시세 갱신 골드 부족 (${fmtNum(res.need)}G 필요)`);
      return;
    }
    saveState(S);
    sfx.play('ui', 0.52, 1.12, 40);
    showToast(`🔄 달빛 암시장 시세 새로고침 완료! (-${fmtNum(res.cost)}G)`);
    refreshAllUI();
  });
  $('btnCraftTicket')?.addEventListener('click', () => {
    sfx.unlock();
    const res = craftTicketFromShards(S);
    if (!res.ok) {
      sfx.play('fail', 0.45, 0.9, 50);
      showToast(`◈ 증표 조각 ${res.need}개 필요! (보유 ${res.have}개 · 🏆매일 랭킹·🏮암시장 획득)`);
      return;
    }
    saveState(S);
    sfx.play('jackpot', 0.76, 1.08, 45);
    showToast(`✦ 달빛 증표 1개 합성 완료! (보유 ✦${res.tickets}개 · 잔여 조각 ${res.ticketShards})`);
    refreshAllUI();
  });
  $('climbPassList')?.querySelectorAll('[data-cpass-claim]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.unlock();
      const res = claimClimbPassMilestone(S, Number(btn.dataset.cpassClaim));
      if (!res.ok) return;
      saveState(S);
      sfx.play('jackpot', 0.76, 1.06, 45);
      showToast(`🏯 등반 패스 ${res.milestone.floor}F 보상 수령! ${_fmtRewardInline(res.reward)}`);
      refreshAllUI();
    });
  });
  $('btnShopLinkAccount')?.addEventListener('click', () => {
    sfx.unlock(); sfx.play('ui', 0.45, 1.06, 40);
    openAccountModal('link');
  });
  $('iapLadderGrid')?.querySelectorAll('[data-iap-tier]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.unlock();
      sfx.play('ui', 0.46, 1.05, 40);
      handleIapTierPurchase(btn.dataset.iapTier);
    });
  });

  const sGrid = $('shop5Grid');
  for (const cls of WEAPON_ORDER) {
    const m = WEAPON_CLASSES[cls];
    const btn = document.createElement('button');
    btn.className = 'shop-wbtn';
    btn.innerHTML = `<img src="./art/portraits/cls_${cls}.png?v=9161" alt="${m.label}" /><span>${m.icon}${m.label}</span><span style="font-size:9.5px;color:#94a3b8;">${m.gripLabel}</span><span style="font-size:10px;color:#fde68a;">60G</span>`;
    btn.onclick = () => {
      if (S.gold < 60) { showToast('🪙 60G 필요! 왕좌 수급이나 사냥·모험에서 벌어오세요.'); return; }
      S.gold -= 60;
      const nw = makeWeapon(cls, 0, 0);
      S.weapons.push(nw);
      saveState(S);
      sfx.play('ui', 0.5, 1.0, 40);
      showToast(`✨ +0 ${m.label}(${m.gripLabel}) 제작 완료!`);
      refreshAllUI();
    };
    sGrid.appendChild(btn);
  }

  $('buyStone5').onclick = () => {
    if (S.gold < 110) { showToast('🪙 110G가 필요합니다!'); return; }
    S.gold -= 110; S.stones += 5; saveState(S);
    sfx.play('ui', 0.5, 1.0, 40); showToast('🪨 강화석 +5 구매!'); refreshAllUI();
  };
  $('btnCraftCharm').onclick = () => {
    const res = craftCharmFromShards(S);
    if (!res.ok) {
      sfx.play('fail', 0.45, 0.9, 50);
      showToast(`🧿 호신부 조각 ${CHARM_SHARDS_PER_CHARM}개 필요! (보유 ${res.have}개 · 🏆랭커전·🏯비급던전·🧭탐험 획득)`);
      return;
    }
    saveState(S);
    sfx.play('ok', 0.72, 1.08, 40);
    showToast(`🧿 호신부 1장 합성 완료! (보유 ${res.elixirs}장 · 잔여 조각 ${res.charmShards})`);
    refreshAllUI();
  };
  $('btnRewardedSupply')?.addEventListener('click', () => {
    sfx.unlock();
    triggerRewardedSupply();
  });
  $('btnGoRankForTickets')?.addEventListener('click', () => {
    sfx.unlock();
    sfx.play('ui', 0.46, 1.05, 40);
    renderRankModal();
    $('modalRank')?.classList.add('open');
  });
  $('ticketPackList')?.querySelectorAll('[data-ticket-pack]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.unlock();
      const res = redeemTicketPack(S, btn.dataset.ticketPack);
      if (!res.ok) {
        sfx.play('fail', 0.45, 0.9, 50);
        showToast(`✦ 달빛 증표가 부족합니다! (필요 ${res.need}개 · 보유 ${res.have}개 · 🏆랭킹·🏮암시장 조각 합성!)`);
        return;
      }
      saveState(S);
      sfx.play('jackpot', 0.76, 1.05, 50);
      showToast(`${res.pack.icon} [${res.pack.name}] 교환 완료! ${_fmtRewardInline(res.reward)} (남은 ✦${res.ticketsLeft}개)`);
      refreshAllUI();
    });
  });

  const list = $('bagList');
  const sorted = [...S.weapons].sort((a, b) => calcLiveWeaponRankScore(b) - calcLiveWeaponRankScore(a));
  for (const w of sorted) {
    const isEq = isWeaponEquipped(S, w.id);
    const isAnvil = (w.id === fw?.id);
    const isDisp = isWeaponDispatched(S, w.id);
    const m = WEAPON_CLASSES[w.cls] || WEAPON_CLASSES.hwando;
    const sellG = calcWeaponSellGold(w.lv, w.pureStars);

    const tags = [];
    if (isEq) tags.push('⚔️ 아바타 장착 중');
    if (isDisp) tags.push('🧭 탐험 파견 중');
    if (isAnvil && !isEq && !isDisp) tags.push('🔨 모루 작업 중');

    const canSac = !isEq && !isDisp && (w.lv || 0) >= 3;
    const inheritTarget = (fw && fw.id !== w.id) ? fw : eqW;
    const inh = canSac ? calcSacrificeInheritance(w, inheritTarget) : { gain: 0, reason: null };
    let sacPrevSucc = 0, sacPrevDest = 0, sacPrevHits = 0;
    if (canSac && inheritTarget) {
      const simSac = calcSacrificeBonus(w);
      if (simSac) {
        sacPrevHits = simSac.left;
        const baseO = calcEnhanceOdds({ lv: inheritTarget.lv, pity: S.pity, ember: S.ember, heat: S.forgeHeat || 0, useElixir: false, divineActive: (inheritTarget.divineLeft || 0) > 0, sacrifice: null, hammerLv: S.hammerLv || 1, anvilLv: S.anvilLv || 1 });
        const withO = calcEnhanceOdds({ lv: inheritTarget.lv, pity: S.pity, ember: S.ember, heat: S.forgeHeat || 0, useElixir: false, divineActive: (inheritTarget.divineLeft || 0) > 0, sacrifice: simSac, hammerLv: S.hammerLv || 1, anvilLv: S.anvilLv || 1 });
        sacPrevSucc = Math.max(0, Math.round((withO.totalSuccess - baseO.totalSuccess) * 10) / 10);
        sacPrevDest = Math.max(0, Math.round((baseO.destroy - withO.destroy) * 10) / 10);
      }
    }
    const sacBtnStyle = inh.gain > 0
      ? 'padding:5px 7px;font-size:10.5px;border-color:#fde047;background:linear-gradient(180deg,#b45309,#7c2d12);color:#fef9c3;'
      : 'padding:5px 7px;font-size:10.5px;border-color:#fb923c;background:linear-gradient(180deg,#9a3412,#431407);';
    const sacBtnLabel = inh.gain > 0
      ? `🔥계승+${inh.gain}`
      : (sacPrevSucc > 0 ? `🔥제물(+${sacPrevSucc}%)` : '🔥제물');
    const sacOddsNote = (canSac && sacPrevHits > 0)
      ? `<div style="font-size:10px;color:#fdba74;font-weight:800;">🔥 제물(${sacPrevHits}타): 성공 <b style="color:#fde047;">(+${sacPrevSucc}%)</b>${sacPrevDest > 0 ? ` · 파괴 <b style="color:#5eead4;">(-${sacPrevDest}%)</b>` : ''}</div>`
      : '';
    const inhNote = inh.gain > 0
      ? `<div style="font-size:10px;color:#fde047;font-weight:800;">✨ ${getWeaponDisplayName(inheritTarget)}에 🔥깡강 +${inh.gain} 계승!</div>${sacOddsNote}`
      : ((w.pureStars || 0) > 0 && canSac && inh.reason
        ? `${sacOddsNote}<div style="font-size:10px;color:#fdba74;font-weight:800;">⚠️ ${inh.reason}</div>`
        : sacOddsNote);

    const bmPerk = getBlackMarketPerk(w.bmPerk);
    const bmPerkBadge = bmPerk
      ? ` <span style="font-size:9.5px;padding:1px 5px;border-radius:5px;background:rgba(124,58,237,0.35);border:1px solid #a78bfa;color:#e9d5ff;font-weight:900;" title="${bmPerk.desc}">🏮${bmPerk.icon}${bmPerk.short}</span>`
      : '';
    const row = document.createElement('div');
    row.className = `item-row${isEq ? ' eq-main' : ''}`;
    row.innerHTML = `
      <div style="display:flex;align-items:center;gap:7px;min-width:0;">
        <img src="./art/sprites/${w.cls}_t${getWeaponTierIndex(w.lv)}.png?v=900" style="width:36px;height:36px;image-rendering:pixelated;flex-shrink:0;" />
        <div style="min-width:0;">
          <div style="font-size:12.5px;font-weight:900;color:#fff;">
            ${getWeaponDisplayName(w)}${_prestigeBadgeHtml(w.pureStars)}${w.pureStars ? ` <span style="color:#fde047;font-size:10.5px;">+${w.pureStars}</span>` : ''}${w.cracked ? ' ⚠️' : ''}${bmPerkBadge}
          </div>
          <div style="font-size:10.5px;color:#cbd5e1;">
            ${tags.length ? tags.join(' · ') : `${m.icon} ${m.label}(${m.gripLabel})`}
          </div>
          ${inhNote}
        </div>
      </div>
      <div style="display:flex;gap:4px;flex-shrink:0;">
        ${isDisp
          ? `<button class="mini-btn teal" data-act="goDispatch" style="padding:5px 8px;font-size:10.5px;">🧭 탐험 중</button>`
          : `
            ${!isEq ? `<button class="mini-btn" data-act="equip" style="padding:5px 8px;font-size:11px;">장착</button>` : ''}
            ${!isEq ? `<button class="mini-btn teal" data-act="forge" style="padding:5px 7px;font-size:10.5px;" title="모루에 올리기">모루</button>` : `<button class="mini-btn teal" data-act="forge" style="padding:5px 9px;font-size:11px;">🔥 강화</button>`}
            ${canSac ? `<button class="mini-btn" data-act="sacrifice" style="${sacBtnStyle}" title="용광로 제물 (${inh.gain > 0 ? '🔥깡강 각인 계승 + ' : ''}벽 돌파)">${sacBtnLabel}</button>` : ''}
            ${!isEq ? `<button class="mini-btn rose" data-act="sell" style="padding:5px 6px;font-size:10px;">판매 ${fmtNum(sellG)}G</button>` : ''}
          `}
      </div>
    `;
    row.querySelector('[data-act="goDispatch"]')?.addEventListener('click', () => {
      activeTowerSubtab = 'dispatch';
      switchView('tower');
    });
    row.querySelector('[data-act="equip"]')?.addEventListener('click', () => {
      equipWeapon(S, w.id);
      S.autoClimbWallFloor = 0; // Equipped weapon changed -> re-check auto-climb wall!
      saveState(S); sfx.play('ui', 0.5, 1.04, 40);
      showToast(`⚔️ 내 아바타 무기 장착 → ${getWeaponDisplayName(w)}!`);
      syncAvatarSnapshot(S, getEquippedWeapon(S));
      refreshAllUI();
    });
    row.querySelector('[data-act="forge"]')?.addEventListener('click', () => {
      S.forgeTargetId = w.id; saveState(S); switchView('forge');
    });
    row.querySelector('[data-act="sacrifice"]')?.addEventListener('click', () => {
      const sac = calcSacrificeBonus(w);
      if (!sac) return;
      const curTarget = (fw && fw.id !== w.id) ? fw : eqW;
      const curInh = calcSacrificeInheritance(w, curTarget);
      const idx = S.weapons.findIndex(x => x.id === w.id);
      if (idx >= 0) {
        if (curInh.gain > 0 && curTarget) {
          curTarget.pureStars = curInh.nextPure;
          S.forgeTargetId = curTarget.id;
        }
        S.weapons.splice(idx, 1);
        S.sacrificeBuff = sac;
        if (S.forgeTargetId === w.id) S.forgeTargetId = eqW?.id;
        saveState(S);
        switchView('forge');
        forge.triggerSacrificeFx(sac, curInh, curTarget);
        if (curInh.gain > 0 && curTarget) {
          showToast(`🔥 각인 계승!! ${getWeaponDisplayName(curTarget)} 깡강 +${curInh.prevPure}→+${curInh.nextPure} + 제물 ${sac.left}타 벽 돌파!`);
        } else {
          showToast(`🔥 [${sac.label}] ${sac.left}타 봉헌! 성공(+${sac.succBon}%) · 파괴 대폭 감소`);
        }
        refreshAllUI();
      }
    });
    row.querySelector('[data-act="sell"]')?.addEventListener('click', () => {
      const idx = S.weapons.findIndex(x => x.id === w.id);
      if (idx >= 0) {
        S.weapons.splice(idx, 1); S.gold += sellG; saveState(S);
        sfx.play('ui', 0.5, 1.0, 40); showToast(`🪙 판매 +${fmtNum(sellG)}G!`); refreshAllUI();
      }
    });
    list.appendChild(row);
  }
}

function openRankModal(filter = 'all') {
  rankFilter = filter;
  renderRankModal();
  $('modalRank').classList.add('open');
  refreshLiveWorld(S).then(() => {
    if ($('modalRank').classList.contains('open')) renderRankModal();
  });
}

function renderRankModal() {
  ensureDailyReset(S);
  const myOverallRank = getMyRank('all');
  const myRankTier = getDailyRankReward(myOverallRank);
  const rankClaimed = !!S.dailyRankClaimed;
  const dailyEl = $('rankDailyBanner');
  if (dailyEl) {
    const rw = Number(S.dailyRankerWins || 0);
    dailyEl.innerHTML = `
      <div class="rank-daily-banner" style="margin-bottom:6px;border-color:rgba(251,191,36,0.65);background:linear-gradient(90deg,rgba(120,53,15,0.42),rgba(24,20,44,0.92));">
        <span style="min-width:0;flex:1;">
          <b>${myRankTier.icon} 오늘의 랭킹 보상 (현재 #${myOverallRank}위 · ${myRankTier.label})</b><br/>
          <span style="font-size:10px;color:#fef3c7;">${_fmtRewardHtml(myRankTier.reward)}</span>
        </span>
        ${rankClaimed
          ? `<span class="setup-sec-badge" style="color:#4ade80;border-color:#4ade80;">✅ 수령됨</span>`
          : `<button class="mini-btn" id="btnClaimDailyRank" style="padding:5px 9px;font-size:11px;border-color:#4ade80;background:linear-gradient(180deg,#15803d,#166534);color:#fff;flex-shrink:0;">🎁 수령</button>`}
      </div>
      <div style="font-size:9.5px;color:#cbd5e1;margin-bottom:6px;line-height:1.35;text-align:center;">
        👑1위(${SHARD_SM}4·🧿4·📜4) · 🥈2~10위(${SHARD_SM}3·🧿2~3) · ⚔️11위~참여 전원(${SHARD_SM}2 · 10조각=${CREST_SM}1개!)
      </div>
      <div class="rank-daily-banner">
        <span>🏆 일일 1:1 랭커전 승리 보상 <b>(${rw}/${DAILY_RANKER_REWARD_CAP})</b><br/><span style="font-size:10px;color:#e9d5ff;">아래 랭커 <b>[⚔️ 도전]</b> 승리 시 <b>🧿조각+1 · 📜수련서+1</b> (도전 무제한)</span></span>
        <span class="setup-sec-badge">🧿 ${S.charmShards || 0}/${CHARM_SHARDS_PER_CHARM}</span>
      </div>
    `;
    $('btnClaimDailyRank')?.addEventListener('click', () => {
      sfx.unlock();
      const res = claimDailyRankReward(S, myOverallRank);
      if (!res.ok) { showToast('✅ 오늘 랭킹 보상을 이미 수령했습니다! 내일 자정 초기화!'); return; }
      saveState(S);
      sfx.play('jackpot', 0.72, 1.06, 50);
      showToast(`${res.tier.icon} #${res.rank}위 일일 랭킹 보상 수령! ${_fmtRewardInline(res.reward)}`);
      renderRankModal();
      refreshAllUI();
    });
  }
  const tabs = [
    { id: 'all', label: '👑 전체' },
    ...WEAPON_ORDER.map(k => ({ id: k, label: `${WEAPON_CLASSES[k].icon} ${WEAPON_CLASSES[k].label}` })),
  ];
  const tb = $('rankTabs');
  tb.innerHTML = '';
  for (const t of tabs) {
    const b = document.createElement('button');
    b.className = `chip-btn${rankFilter === t.id ? ' on' : ''}`;
    b.textContent = t.label;
    b.onclick = () => { rankFilter = t.id; renderRankModal(); };
    tb.appendChild(b);
  }

  const rows = buildRankBoard(rankFilter);
  const myEqLv = getEquippedWeapon(S)?.lv || 0;
  const matchups = pickRankerMatchups(rows, myEqLv);
  const topRows = rows.slice(0, 25);
  const myIdx = rows.findIndex(r => r.me);
  if (myIdx >= 25) topRows.push({ ...rows[myIdx], actualRank: myIdx + 1 });
  const list = $('rankList');
  list.innerHTML = '';

  const makeRowEl = (r, badgeHtml, subExtra = '') => {
    const m = WEAPON_CLASSES[r.cls] || WEAPON_CLASSES.hwando;
    const tIdx = getWeaponTierIndex(r.lv);
    const estVal = fmtNum(calcEstimatedAuctionValue(r.lv, r.pureStars));
    const row = document.createElement('div');
    row.className = `rank-row${r.me ? ' me' : ''}`;
    row.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
        <div class="rank-ava-wrap">
          <img class="r-cls" src="./art/portraits/cls_${WEAPON_CLASSES[r.cls] ? r.cls : 'hwando'}.png?v=9161" alt="${m.label}" />
          <img class="r-wp" src="./art/sprites/${r.cls}_t${tIdx}.png?v=900" alt="" />
        </div>
        <div style="min-width:0;flex:1;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:5px;">
            <span style="font-size:12px;font-weight:900;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
              ${badgeHtml} ${r.nick}
            </span>
            <span style="font-size:10px;font-weight:900;color:#fde68a;white-space:nowrap;flex-shrink:0;">🪙 ${estVal}G</span>
          </div>
          <div style="font-size:10.5px;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;">
            +${r.lv}${_prestigeBadgeHtml(r.pureStars)}${r.pureStars ? ` 🔥+${r.pureStars}` : ''} ${m.icon} ${m.label}${subExtra}
          </div>
        </div>
      </div>
      ${r.rival ? `<button class="mini-btn" style="padding:5px 9px;flex-shrink:0;">⚔️ 도전</button>` : `<span style="color:#fde047;font-size:11px;font-weight:900;flex-shrink:0;">내 순위</span>`}
    `;
    if (r.rival) {
      row.querySelector('button').onclick = () => {
        lastDuelReturnTarget = 'rank';
        launchDuelAgainst({ ...r.rival, isRankerMatch: true });
      };
    }
    return row;
  };

  if (matchups.length > 0) {
    const mHdr = document.createElement('div');
    mHdr.style.cssText = 'font-size:11px;font-weight:900;color:#5eead4;margin:2px 2px 3px;display:flex;justify-content:space-between;align-items:center;';
    mHdr.innerHTML = `<span>🎯 내 실력(+${myEqLv}강) 맞춤 추천 상대</span><span style="font-size:9.5px;color:#cbd5e1;">승리 시 🧿조각+1 · 📜+1</span>`;
    list.appendChild(mHdr);
    for (const mr of matchups) {
      const tagBadge = `<span style="color:${mr.matchCol};font-size:10.5px;">[${mr.matchTag}]</span>`;
      const rowEl = makeRowEl(mr, tagBadge, mr.isSparringNpc ? ' · 수련 NPC' : ' · 실서버');
      rowEl.style.borderColor = `${mr.matchCol}66`;
      list.appendChild(rowEl);
    }
  }

  const allHdr = document.createElement('div');
  allHdr.style.cssText = 'font-size:11px;font-weight:900;color:#fde68a;margin:7px 2px 3px;display:flex;justify-content:space-between;align-items:center;';
  allHdr.innerHTML = `<span>🏆 전체 랭킹 · 수련 무사 (${rows.length}명)</span><span style="font-size:9.5px;color:#cbd5e1;">🌐 실서버 · 🥊/🤖 수련 NPC</span>`;
  list.appendChild(allHdr);

  topRows.forEach((r, i) => {
    const rankNum = r.actualRank || (i + 1);
    const rBadge = `<span style="color:${rankNum === 1 ? '#fde047' : '#e2e8f0'};">${rankNum === 1 ? '👑' : `#${rankNum}`}</span>`;
    list.appendChild(makeRowEl(r, rBadge, r.isSparringNpc ? ' · NPC' : ''));
  });
  const sc = $('rankScrollBody');
  if (sc) sc.scrollTop = 0;
}

// =========================================================================
// EVENT BINDINGS
// =========================================================================
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.onclick = () => { sfx.unlock(); sfx.play('ui', 0.45, 1.0, 40); switchView(btn.dataset.view); };
});

$('btnForgeGearSetup').onclick = () => {
  sfx.unlock();
  sfx.play('ui', 0.48, 1.06, 40);
  openAvatarSetup('board');
};

$('btnClaimForge').onclick = () => { sfx.unlock(); claimPassiveIncome(); };
$('btnElixir').onclick = () => {
  const fw = getForgeWeapon(S);
  const need = calcElixirCost(fw?.lv || 0, S.anvilLv || 1);
  if (!forge.useElixir && S.elixirs < need) {
    sfx.play('fail', 0.45, 0.9, 50);
    showToast(`🧿 호신부 ${need}장 필요! (보유 ${S.elixirs}장 · 조각 ${S.charmShards || 0}/${CHARM_SHARDS_PER_CHARM} · 🏆랭커전·🏯비급던전·🧭탐험 획득)`);
    return;
  }
  forge.useElixir = !forge.useElixir;
  saveState(S);
  sfx.play('ui', 0.48, forge.useElixir ? 1.08 : 0.96, 40);
  const hasSac = !!(S.sacrificeBuff && S.sacrificeBuff.left > 0);
  showToast(forge.useElixir
    ? `🧿 호신부 보호 ON! (💥파괴 0% · 실패 시 📉-1강 · +10/+15/+20/+30/+40 안전선 · +2강/명품❌)`
    : (hasSac
      ? `🔥 [${S.sacrificeBuff.label}] 제물 벽 돌파 활성! (✨성공↑·💥파괴↓)`
      : `🔥 깡강화 복귀! (🌟+2강 한방 점프 + [🔥명품/⚡신작] 영구 +${RAW_STAT_PCT_PER}%)`));
  refreshAllUI();
};
$('btnEnhance').onclick = () => {
  sfx.unlock();
  const r = forge.triggerEnhance();
  if (!r.ok && r.reason === 'no_elixir') {
    sfx.play('fail', 0.5, 0.88, 50);
    showToast(`🔒 호신부 보호 잠금! 호신부 ${r.need}장 필요 (보유 ${r.have}장) — 조각 합성 또는 🧿OFF 후 깡강화!`);
  } else if (!r.ok && r.reason === 'no_gold') {
    showToast(`🪙 ${fmtNum(r.need)}G 필요! 왕좌 수급이나 사냥·모험에서 벌어오세요.`);
  }
  refreshAllUI();
};
$('btnQuickDuel').onclick = () => { sfx.unlock(); switchView('duel'); };
$('btnLiveRankChip').onclick = () => openRankModal('all');
$('btnRank').onclick = () => openRankModal('all');
$('btnQuests')?.addEventListener('click', () => { sfx.unlock(); sfx.play('ui', 0.45, 1.04, 40); openQuestsModal('daily'); });
$('btnCloseQuests')?.addEventListener('click', () => $('modalQuests')?.classList.remove('open'));
$('btnCloseQuestsX')?.addEventListener('click', () => $('modalQuests')?.classList.remove('open'));
$('modalQuests')?.addEventListener('click', (e) => { if (e.target === $('modalQuests')) $('modalQuests').classList.remove('open'); });
$('tabQuestsDaily')?.addEventListener('click', () => { questsModalTab = 'daily'; renderQuestsModal(); });
$('tabQuestsAch')?.addEventListener('click', () => { questsModalTab = 'ach'; renderQuestsModal(); });
$('btnCloseRank').onclick = () => $('modalRank').classList.remove('open');
$('btnCloseRankX').onclick = () => $('modalRank').classList.remove('open');
$('modalRank').onclick = (e) => { if (e.target === $('modalRank')) $('modalRank').classList.remove('open'); };

$('btnCloseAscensionX').onclick = () => $('modalAscension').classList.remove('open');
$('btnCloseAscensionCancel').onclick = () => $('modalAscension').classList.remove('open');
$('modalAscension').onclick = (e) => { if (e.target === $('modalAscension')) $('modalAscension').classList.remove('open'); };
$('btnConfirmAscension').onclick = () => {
  const res = performSoftAscension(S, Date.now());
  if (!res.ok) {
    sfx.play('fail', 0.45, 0.9, 50);
    showToast(res.reason === 'max_ascension'
      ? '✨ 이미 10차 최종 권역 각성에 도달했습니다!'
      : `🔒 먼저 사냥 ${res.reqFloor || 100}F 돌파가 필요합니다!`);
    return;
  }
  activeTowerView = 2;
  selectedTowerFloor = 10;
  saveState(S);
  syncAvatarSnapshot(S, getEquippedWeapon(S), true);
  sfx.play('clear', 0.85, 1.12, 80);
  $('modalAscension').classList.remove('open');
  showToast(`🌌 ${res.tier}차 권역 각성 완료!! 공·체 +${res.tier * 15}% · 👑 대관리자 왕좌 도전 가능!`);
  refreshAllUI();
};

$('btnDuelSpeed').onclick = () => {
  S.cfg.turbo = (S.cfg.turbo || 1) >= 2 ? 1 : 2;
  sfx.setConfig(S.cfg); saveState(S);
  $('btnDuelSpeed').textContent = `⏩ 관전 배속 ×${S.cfg.turbo}`;
};
function _returnFromDuel() {
  bgm.setMood('forge');
  $('modalDuelResult').classList.remove('open');
  $('duelArena').style.display = 'none';
  $('duelLobby').style.display = 'flex';
  if (lastDuelReturnTarget === 'dungeon') {
    lastDuelReturnTarget = 'duel';
    activeTowerSubtab = 'dungeon';
    switchView('tower');
    return;
  }
  if (lastDuelReturnTarget === 'rank') {
    lastDuelReturnTarget = 'duel';
    renderDuelLobby();
    openRankModal(rankFilter);
    return;
  }
  renderDuelLobby();
}

$('btnDuelQuit').onclick = () => {
  duel.stop();
  _returnFromDuel();
};
$('btnDuelToForge').onclick = () => { lastDuelReturnTarget = 'duel'; $('modalDuelResult').classList.remove('open'); switchView('forge'); };
$('btnDuelToSetup').onclick = () => {
  sfx.unlock(); sfx.play('ui', 0.48, 1.06, 40);
  $('modalDuelResult').classList.remove('open');
  $('duelArena').style.display = 'none';
  $('duelLobby').style.display = 'flex';
  renderDuelLobby();
  openAvatarSetup('board');
};
$('btnDuelToLobby').onclick = () => _returnFromDuel();

$('subTabClimb')?.addEventListener('click', () => { sfx.unlock(); sfx.play('ui', 0.45, 1.02, 40); bgm.setMood('battle'); switchTowerSubtab('climb'); });
$('subTabDungeon')?.addEventListener('click', () => { sfx.unlock(); sfx.play('ui', 0.45, 1.05, 40); bgm.setMood('forge'); switchTowerSubtab('dungeon'); });
$('subTabDispatch')?.addEventListener('click', () => { sfx.unlock(); sfx.play('ui', 0.45, 1.05, 40); bgm.setMood('forge'); switchTowerSubtab('dispatch'); });

$('btnCloseAvatarSetupX').onclick = () => { sfx.play('ui', 0.44, 0.96, 40); closeAvatarSetup(); };
$('btnCloseAvatarSetupDone').onclick = () => { sfx.play('ui', 0.50, 1.08, 40); closeAvatarSetup(); };
$('btnSetupQuickChallenge').onclick = () => {
  sfx.unlock();
  const rival = _getCurrentTargetRival();
  closeAvatarSetup();
  if (rival) launchDuelAgainst(rival);
};
$('tabSetupBoard').onclick = () => {
  if (setupModalTab === 'board') return;
  setupModalTab = 'board';
  pickedTomeId = null;
  pickedSlotMode = false;
  if (activeDragCleanup) { activeDragCleanup(); activeDragCleanup = null; }
  sfx.play('ui', 0.42, 1.06, 35);
  renderAvatarSetupModal();
};
$('tabSetupProfile').onclick = () => {
  if (setupModalTab === 'profile') return;
  setupModalTab = 'profile';
  pickedTomeId = null;
  pickedSlotMode = false;
  if (activeDragCleanup) { activeDragCleanup(); activeDragCleanup = null; }
  sfx.play('ui', 0.42, 1.06, 35);
  renderAvatarSetupModal();
};
$('modalAvatarSetup').onclick = (e) => { if (e.target === $('modalAvatarSetup')) closeAvatarSetup(); };

$('btnCloseScoutX').onclick = () => { sfx.play('ui', 0.44, 0.96, 40); closeScoutModal(); };
$('modalScoutRival').onclick = (e) => { if (e.target === $('modalScoutRival')) closeScoutModal(); };
$('btnScoutToSetup').onclick = () => { sfx.play('ui', 0.48, 1.05, 40); closeScoutModal(); openAvatarSetup('board'); };
$('btnScoutChallenge').onclick = () => { if (activeScoutRival) { closeScoutModal(); launchDuelAgainst(activeScoutRival); } };

window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if ($('modalAvatarSetup')?.classList.contains('open')) closeAvatarSetup();
  else if ($('modalScoutRival')?.classList.contains('open')) closeScoutModal();
  else if ($('modalAscension')?.classList.contains('open')) $('modalAscension').classList.remove('open');
  else if ($('modalQuests')?.classList.contains('open')) $('modalQuests').classList.remove('open');
  else if ($('modalRates')?.classList.contains('open')) $('modalRates').classList.remove('open');
  else if ($('modalNotice')?.classList.contains('open')) $('modalNotice').classList.remove('open');
  else if ($('modalRank')?.classList.contains('open')) $('modalRank').classList.remove('open');
  else if ($('modalSettings')?.classList.contains('open')) $('modalSettings').classList.remove('open');
});

$('btnFlPrev').onclick = () => {
  S.selectedFloor = Math.max(1, (S.selectedFloor || 1) - 1);
  S.huntFloorManual = (S.selectedFloor !== getDefaultHuntFloor(S.bestFloor));
  saveState(S); tower.startExpedition(S.selectedFloor);
};
$('btnFlNext').onclick = () => {
  const maxFl = Math.min(MAX_V1_FLOOR, Math.max(1, (S.bestFloor || 0) + 1));
  S.selectedFloor = Math.min(maxFl, (S.selectedFloor || 1) + 1);
  S.huntFloorManual = (S.selectedFloor <= (S.bestFloor || 0) && S.selectedFloor !== getDefaultHuntFloor(S.bestFloor));
  saveState(S); tower.startExpedition(S.selectedFloor);
};
$('btnHuntPushTop').onclick = () => {
  const nextFl = Math.min(MAX_V1_FLOOR, (S.bestFloor || 0) + 1);
  S.selectedFloor = nextFl;
  S.huntFloorManual = false;
  S.autoClimbWallFloor = 0;
  saveState(S);
  sfx.play('ui', 0.52, 1.12, 40);
  tower.startExpedition(nextFl);
};
$('btnHuntAutoClimb')?.addEventListener('click', () => {
  S.cfg.autoClimb = (S.cfg.autoClimb === false);
  if (S.cfg.autoClimb) {
    S.autoClimbWallFloor = 0;
    S.huntFloorManual = false;
    S.lastBgClimbAt = Date.now();
  }
  saveState(S);
  sfx.play('ui', 0.48, S.cfg.autoClimb ? 1.12 : 0.92, 40);
  showToast(S.cfg.autoClimb
    ? '🔁 자동 등반 ON! 안 보고 있어도 자동으로 층을 돌파합니다 (벽 도달 시 안전 파밍)'
    : '✋ 수동 모드! 5층 보스 버프를 직접 고르고 다음 층을 선택합니다.');
  if (S.cfg.autoClimb && activeView === 'tower' && activeTowerSubtab === 'climb' && !tower.isBreakthrough && (S.bestFloor || 0) < MAX_V1_FLOOR) {
    const nextFl = Math.min(MAX_V1_FLOOR, (S.bestFloor || 0) + 1);
    S.selectedFloor = nextFl;
    tower.startExpedition(nextFl);
  }
  refreshAllUI();
});
$('btnHuntEditTactic').onclick = () => { sfx.unlock(); sfx.play('ui', 0.48, 1.06, 40); openAvatarSetup('board'); };
$('tEquipPill')?.addEventListener('click', () => { sfx.unlock(); sfx.play('ui', 0.48, 1.06, 40); openAvatarSetup('gear'); });
$('btnHuntSpeed').onclick = () => {
  S.cfg.turbo = (S.cfg.turbo || 1) >= 2 ? 1 : 2;
  sfx.setConfig(S.cfg); saveState(S);
  $('btnHuntSpeed').textContent = `⏩ ×${S.cfg.turbo}`;
};
$('btnRetreat').onclick = () => switchView('forge');
$('btnClearCashout').onclick = () => { $('modalClear').classList.remove('open'); switchView('forge'); };
$('btnClearPush').onclick = () => {
  if (selectedBuffId) tower.applyHuntBuff(selectedBuffId);
  $('modalClear').classList.remove('open');
  tower.continueNextFloor();
};

document.querySelectorAll('#modalStarter [data-start]').forEach(btn => {
  btn.onclick = () => {
    sfx.unlock();
    const cls = btn.dataset.start;
    const wm = WEAPON_CLASSES[cls];
    const mw = makeWeapon(cls, 0, 0);
    const defPreset = (cls === 'bow' || cls === 'staff') ? TACTIC_PRESETS[1].rules : TACTIC_PRESETS[0].rules;
    S.weapons = [mw];
    S.equippedId = mw.id;
    S.forgeTargetId = mw.id;
    S.armor = wm.defaultArmor || 'heavy';
    S.enchant = 'gale';
    S.unlockedEnchants = ['gale'];
    S.offhandByCls = { hwando: 'shield', dagger: 'dual' };
    S.unlockedTalismans = [];
    const tree = WEAPON_MARTIAL_TREES[cls] || WEAPON_MARTIAL_TREES.hwando;
    S.rules = { ...defPreset, board: [...tree.basics] };
    S.weaponMasteries = S.weaponMasteries || {};
    S.weaponMasteries[cls] = { lv: 1, xp: 0, order: [...tree.basics], extremeId: null };
    S.pickedStarter = true;
    S.lastBgClimbAt = Date.now();
    S.bgClimbCarrySec = 0;
    S.lastIncomeClaimAt = Date.now();
    saveState(S);
    $('modalStarter').classList.remove('open');
    showToast(`🔥 ${wm.label} 선택 완료! (기본 3초식 장착 · Lv.5/40F 극의 분기 목표!)`);
    refreshAllUI();
    if (!S.seenQuickGuide) openQuickGuide(true);
  };
});

function openQuickGuide(isFirstBoot = false) {
  const btn = $('btnCloseQuickGuide');
  if (btn) btn.textContent = isFirstBoot ? '🔥 +1강 두드리러 가기!' : '✅ 확인 · 게임으로 돌아가기';
  $('modalQuickGuide')?.classList.add('open');
}
function closeQuickGuide() {
  $('modalQuickGuide')?.classList.remove('open');
  if (!S.seenQuickGuide) {
    S.seenQuickGuide = true;
    saveState(S);
  }
}
$('btnCloseQuickGuide')?.addEventListener('click', () => {
  sfx.unlock();
  sfx.play('ui', 0.48, 1.08, 40);
  closeQuickGuide();
});
$('modalQuickGuide')?.addEventListener('click', (e) => {
  if (e.target === $('modalQuickGuide')) closeQuickGuide();
});

function renderForgeToolsModal() {
  const body = $('forgeToolsBody');
  if (!body) return;
  const bestFl = Math.max(0, Number(S.bestFloor || 0));
  const renderCard = (kind, icon, label, tiers, curLv) => {
    const cur = tiers[curLv - 1];
    const nxt = curLv < tiers.length ? tiers[curLv] : null;
    const floorOk = nxt ? bestFl >= nxt.reqFloor : false;
    const resOk = nxt ? ((S.gold || 0) >= nxt.gold && (S.stones || 0) >= nxt.stones) : false;
    const canUp = !!(nxt && floorOk && resOk);
    const stepBadges = tiers.map(t => {
      const owned = t.lv <= curLv;
      const locked = bestFl < t.reqFloor;
      return `<span style="font-size:9.5px;padding:2px 5px;border-radius:5px;border:1px solid ${owned ? '#fbbf24' : (locked ? 'rgba(148,163,184,0.28)' : 'rgba(94,234,212,0.5)')};background:${owned ? 'rgba(180,83,9,0.42)' : 'rgba(15,12,28,0.85)'};color:${owned ? '#fef08a' : (locked ? '#64748b' : '#5eead4')};font-weight:800;">Lv.${t.lv} ${t.reqFloor ? `${t.reqFloor}F` : '기본'}</span>`;
    }).join('');
    return `
      <div class="sec-card ${kind === 'hammer' ? 'gold' : ''}" style="border-color:${kind === 'anvil' ? 'rgba(94,234,212,0.55)' : ''};">
        <div class="sec-title">
          <span>${icon} ${label} · <b>Lv.${cur.lv} ${cur.name}</b></span>
          <span class="setup-sec-badge">${curLv}/${tiers.length}</span>
        </div>
        <div style="font-size:11px;color:#fef3c7;margin-bottom:5px;">현재 효과: <b>${cur.desc}</b></div>
        <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:7px;">${stepBadges}</div>
        ${nxt ? `
          <div style="background:rgba(10,8,20,0.82);border:1px solid rgba(148,132,184,0.28);border-radius:8px;padding:7px 9px;">
            <div style="font-size:11px;font-weight:900;color:#5eead4;">다음 단계: Lv.${nxt.lv} ${nxt.name} (${nxt.reqFloor}F 돌파 해금)</div>
            <div style="font-size:10.5px;color:#e2e8f0;margin:2px 0 6px;">✨ ${nxt.desc}</div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
              <span style="font-size:10.5px;color:${floorOk ? '#fde68a' : '#fda4af'};font-weight:800;">
                ${floorOk ? `비용: 🪙 ${fmtNum(nxt.gold)}G · 🪨 ${nxt.stones}` : `🔒 사냥 ${nxt.reqFloor}F 돌파 필요 (현재 ${bestFl}F)`}
              </span>
              <button class="mini-btn${canUp ? '' : ' teal'}" data-up-tool="${kind}" style="padding:6px 11px;font-size:11px;${canUp ? 'border-color:#fbbf24;background:linear-gradient(180deg,#b45309,#78350f);color:#fff;' : ''}" ${canUp ? '' : 'disabled'}>
                ${canUp ? '⬆️ 승급하기' : (floorOk ? '재화 부족' : '잠김')}
              </button>
            </div>
          </div>
        ` : `<div style="font-size:11px;color:#4ade80;font-weight:900;text-align:center;padding:4px 0;">👑 최고 단계 천명 경지 달성!</div>`}
      </div>
    `;
  };
  body.innerHTML = `
    <div style="font-size:11px;color:#cbd5e1;line-height:1.45;padding:2px 2px 4px;">
      사냥 탑을 빠르게 돌파할수록 상위 <b>🔨망치(성공·대성공·+20↑ 상한)</b>와 <b>⚒️모루(파괴 억제·비용 절감·호신부 절약)</b>가 열립니다! <span style="color:#5eead4;">(확률 공개표 실시간 반영)</span>
    </div>
    ${renderCard('hammer', '🔨', '망치', HAMMER_TIERS, S.hammerLv || 1)}
    ${renderCard('anvil', '⚒️', '모루', ANVIL_TIERS, S.anvilLv || 1)}
  `;
  body.querySelectorAll('[data-up-tool]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.unlock();
      const res = upgradeForgeTool(S, btn.dataset.upTool);
      if (!res.ok) {
        sfx.play('fail', 0.45, 0.9, 50);
        showToast(res.reason === 'floor_locked'
          ? `🔒 사냥 ${res.reqFloor}F 돌파 후 승급할 수 있습니다!`
          : '⚠️ 골드 또는 강화석이 부족합니다!');
        return;
      }
      saveState(S);
      sfx.play('jackpot', 0.80, 1.06, 50);
      showToast(`⚒️ [${res.tier.name}] Lv.${res.newLv} 승급 완료!! (${res.tier.desc})`);
      renderForgeToolsModal();
      refreshAllUI();
    });
  });
}

$('btnForgeTools')?.addEventListener('click', () => {
  sfx.unlock();
  sfx.play('ui', 0.46, 1.06, 40);
  renderForgeToolsModal();
  $('modalForgeTools')?.classList.add('open');
});
$('btnCloseForgeTools')?.addEventListener('click', () => $('modalForgeTools')?.classList.remove('open'));
$('btnCloseForgeToolsX')?.addEventListener('click', () => $('modalForgeTools')?.classList.remove('open'));
$('modalForgeTools')?.addEventListener('click', (e) => {
  if (e.target === $('modalForgeTools')) $('modalForgeTools').classList.remove('open');
});

function openRatesModal(tab = 'enhance') {
  ratesModalTab = tab;
  renderRatesModal();
  $('modalRates')?.classList.add('open');
}

function renderRatesModal() {
  const body = $('ratesBody');
  if (!body) return;
  $('tabRatesEnhance')?.classList.toggle('on', ratesModalTab === 'enhance');
  $('tabRatesSalvage')?.classList.toggle('on', ratesModalTab === 'salvage');
  $('tabRatesDispatch')?.classList.toggle('on', ratesModalTab === 'dispatch');
  const tbl = buildTransparentRateTable({ hammerLv: S.hammerLv || 1, anvilLv: S.anvilLv || 1 });

  if (ratesModalTab === 'enhance') {
    const rowsHtml = tbl.enhanceRows.map(r => {
      const cls = r.safeLine && r.isDanger ? 'safe-line' : (r.isDanger ? 'danger-row' : '');
      const charmCol = r.isDanger
        ? `${r.charmTotal}% / ${r.charmDrop === 0 ? '안전0%' : `-${r.charmDrop}%`} (×${r.charmCost})`
        : '안전구간';
      return `
        <tr class="${cls}">
          <td>+${r.lv}→+${r.nextLv}${r.safeLine && r.isDanger ? '🛡️' : ''}</td>
          <td style="color:#4ade80;">${r.rawTotal}%</td>
          <td style="color:#f0abfc;">${r.rawGreat}%</td>
          <td style="color:#fb7185;">${r.rawDestroy}%</td>
          <td style="color:#5eead4;">${charmCol}</td>
        </tr>
      `;
    }).join('');
    body.innerHTML = `
      <div class="sec-card" style="font-size:10.5px;color:#e2dce8;line-height:1.4;">
        ✅ <b>실시간 공식 100% 직결 공개표</b> (${tbl.version})<br/>
        · <b>+0~+9</b>: 파괴 0% · 실패 시 천장 기운 +35% (100% 도달 시 확정 성공)<br/>
        · <b>+10↑ 🔥깡강화</b>: 하락 0% · 🌟+2강 & 영구 [🔥명품/⚡신작] · 첫 파괴는 <b>⚠️금감</b> 1회 유예 (강화 성공 시 봉합 · 👻원혼·⚡무기별 신들림 적용)<br/>
        · <b>+10↑ 🧿호신부</b>: 💥파괴 0% · 성공 +3%p · <b>실패의 30~32%가 📉-1강</b> (신들림 경감 · <b>+10/+15/+20/+30/+40 안전선 0%</b> · 원혼 미적용 · 명품/금감 유지 · +2강/명품❌)
      </div>
      <div style="overflow-x:auto;border:1px solid var(--border-dim);border-radius:8px;background:#110e22;">
        <table class="rate-table">
          <thead>
            <tr><th>단계</th><th>깡 성공</th><th>🌟+2강</th><th>금감/파괴</th><th>🧿호신부(성공/하락)</th></tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
    return;
  }

  if (ratesModalTab === 'salvage') {
    const salHtml = tbl.salvageRows.map(s => `
      <div class="quest-row">
        <div style="min-width:0;flex:1;">
          <div style="font-size:12px;font-weight:900;color:#fff;">${s.icon} ${s.name}</div>
          <div style="font-size:10.5px;color:#cbd5e1;">${s.desc}</div>
        </div>
        <span class="setup-sec-badge" style="font-size:11.5px;color:#fde047;">${s.pct}%</span>
      </div>
    `).join('');
    const sacHtml = tbl.sacrificeRows.map(s => `
      <div class="quest-row">
        <div style="min-width:0;flex:1;">
          <div style="font-size:12px;font-weight:900;color:#fed7aa;">🔥 ${s.lvRange} · ${s.label} (${s.left}타)${s.sacLv >= 20 ? ' · 🛡️최상위 억제' : (s.sacLv >= 15 ? ' · 🛡️상위 억제' : '')}</div>
          <div style="font-size:10.5px;color:#cbd5e1;">성공 +${s.succBon}%p · 파괴 -${s.destroyCut}%p · +11↑/13↑ 깡강 각인 영구 계승${s.sacLv >= 20 ? ' · 고강 파괴하한 -4%p 우대' : (s.sacLv >= 15 ? ' · 고강 파괴하한 -2%p 우대' : '')}</div>
        </div>
      </div>
    `).join('');
    body.innerHTML = `
      <div class="sec-card gold">
        <div class="sec-title"><span>💥 파괴 시 잿더미 유품 회수 확률 (합계 100%)</span></div>
        <div style="display:flex;flex-direction:column;gap:5px;">${salHtml}</div>
      </div>
      <div class="sec-card">
        <div class="sec-title"><span>🔥 여분 무기 제물 촉매 (5단계 · 하락 0%)</span></div>
        <div style="font-size:10px;color:#cbd5e1;margin-bottom:6px;line-height:1.35;">⚖️ <b>+0~+19강</b>은 100% 풀효율 · <b>+20강↑</b>은 제물이 대상보다 15강↓이면 65%, 25강↓이면 35% 감쇠!</div>
        <div style="display:flex;flex-direction:column;gap:5px;">${sacHtml}</div>
      </div>
    `;
    return;
  }

  const dispHtml = tbl.dispatchRows.map(d => `
    <div class="quest-row">
      <div style="min-width:0;flex:1;">
        <div style="font-size:12px;font-weight:900;color:#fff;">${d.icon} ${d.label} (파괴 0%)</div>
        <div style="font-size:10.5px;color:#cbd5e1;">${d.desc}</div>
        <div style="font-size:10.5px;color:#5eead4;margin-top:2px;">+0강: <b>${d.baseGreatPct}%</b> · +10강: <b>${d.atLv10Pct}%</b> · +20강: <b>${d.atLv20Pct}%</b> (상한 ${d.capPct}%)</div>
      </div>
    </div>
  `).join('');
  body.innerHTML = `
    <div class="sec-card gold">
      <div class="sec-title"><span>🧭 여분 무기 영혼 탐험 대성공 공식</span></div>
      <div style="font-size:10.5px;color:#fef3c7;margin-bottom:6px;">기본 대성공 + <b>(파견 무기 강화도 × 2%p)</b> · 최대 <b>65%</b> · 대성공 시 보상 ×1.6배 + 보너스 조각(4시간은 🔑열쇠+1!)</div>
      <div style="display:flex;flex-direction:column;gap:5px;">${dispHtml}</div>
    </div>
  `;
}

function openUpdateAlertModal() {
  const u = MAJOR_UPDATE_ALERT;
  if (!u || !$('modalUpdateAlert')) return;
  if ($('updAlertBadge')) $('updAlertBadge').textContent = u.badge;
  if ($('updAlertVer')) $('updAlertVer').textContent = u.ver;
  if ($('updAlertTitle')) $('updAlertTitle').textContent = u.title;
  if ($('updAlertSub')) $('updAlertSub').textContent = u.subtitle;
  const list = $('updAlertList');
  if (list) {
    list.innerHTML = u.highlights.map((h, idx) => `
      <div class="qguide-card c${(idx % 3) + 1}" style="padding:7px 9px;gap:8px;">
        <div class="qguide-ico" style="width:30px;height:30px;font-size:16px;">${h.ico}</div>
        <div style="min-width:0;">
          <div class="qguide-title" style="font-size:12px;">${h.title}</div>
          <div class="qguide-desc" style="font-size:10.5px;">${h.desc}</div>
        </div>
      </div>
    `).join('');
  }
  $('modalUpdateAlert').classList.add('open');
}

function closeUpdateAlertModal() {
  $('modalUpdateAlert')?.classList.remove('open');
  if (MAJOR_UPDATE_ALERT?.ver && S.lastSeenNoticeVer !== MAJOR_UPDATE_ALERT.ver) {
    S.lastSeenNoticeVer = MAJOR_UPDATE_ALERT.ver;
    saveState(S);
  }
}

$('btnCloseUpdateAlert')?.addEventListener('click', () => {
  sfx.unlock();
  sfx.play('ui', 0.48, 1.08, 40);
  closeUpdateAlertModal();
});
$('btnUpdAlertFullNotes')?.addEventListener('click', () => {
  sfx.unlock();
  sfx.play('ui', 0.45, 1.04, 40);
  closeUpdateAlertModal();
  openNoticeModal();
});
$('modalUpdateAlert')?.addEventListener('click', (e) => {
  if (e.target === $('modalUpdateAlert')) closeUpdateAlertModal();
});

function openNoticeModal() {
  renderNoticeModal();
  const latestPatchVer = LAUNCH_PATCH_NOTES[0]?.ver || '';
  let changed = false;
  if (MAJOR_UPDATE_ALERT?.ver && S.lastSeenNoticeVer !== MAJOR_UPDATE_ALERT.ver) {
    S.lastSeenNoticeVer = MAJOR_UPDATE_ALERT.ver;
    changed = true;
  }
  if (latestPatchVer && S.lastSeenPatchVer !== latestPatchVer) {
    S.lastSeenPatchVer = latestPatchVer;
    changed = true;
  }
  if (changed) { saveState(S); refreshAllUI(); }
  $('modalNotice')?.classList.add('open');
}

function renderNoticeModal() {
  const body = $('noticeBody');
  if (!body) return;
  const mp = getMpStatus();
  const resolvedTier = getPioneerRewardMeta(S.pioneerTier)
    ? S.pioneerTier
    : (getPioneerRewardMeta(mp.pioneerTier) ? mp.pioneerTier : 'none');
  if (resolvedTier !== 'none' && S.pioneerTier !== resolvedTier) S.pioneerTier = resolvedTier;
  const pMeta = getPioneerRewardMeta(resolvedTier);
  const isPioneer = !!pMeta;
  const claimed = !!S.pioneerClaimed;

  // v9.14.2 Live Current Season TOP 5 Hall of Fame (pulls real Seoul DB rankings, falls back cleanly when offline!)
  const liveRaw = getLiveRankingsCache();
  const liveDedup = [];
  const seenNoticeOwners = new Set();
  const seenNoticeNicks = new Set();
  for (const r of liveRaw) {
    const cleanNick = String(r.nick || '달빛 검객').trim();
    const ownerKey = r.user_id ? `u:${r.user_id}` : `n:${cleanNick}`;
    if (seenNoticeOwners.has(ownerKey) || seenNoticeNicks.has(cleanNick)) continue;
    seenNoticeOwners.add(ownerKey);
    seenNoticeNicks.add(cleanNick);
    liveDedup.push({
      nick: cleanNick,
      cls: WEAPON_CLASSES[r.cls] ? r.cls : 'hwando',
      lv: Number(r.lv || 0),
      pureStars: Number(r.pureStars || 0),
      score: Number(r.rank_score || calcLiveWeaponRankScore({ lv: r.lv, pureStars: r.pureStars })),
      isMe: !!r.isMe,
    });
  }
  const myBestW = [...(S.weapons || [])].sort((a, b) => calcLiveWeaponRankScore(b) - calcLiveWeaponRankScore(a))[0];
  if (myBestW && !liveDedup.some(x => x.isMe)) {
    liveDedup.push({
      nick: S.avatarName || '달빛 검객',
      cls: myBestW.cls,
      lv: myBestW.lv || 0,
      pureStars: myBestW.pureStars || 0,
      score: calcLiveWeaponRankScore(myBestW),
      isMe: true,
    });
  }
  liveDedup.sort((a, b) => b.score - a.score || b.lv - a.lv);
  const usingLiveServer = liveRaw.length > 0;
  const top5 = (usingLiveServer ? liveDedup.slice(0, 5) : LIVE_HALL_OF_FAME_FALLBACK).map((row, idx) => {
    const rank = idx + 1;
    const badge = rank === 1 ? '👑' : (rank === 2 ? '🥈' : (rank === 3 ? '🥉' : '🏅'));
    const wMeta = WEAPON_CLASSES[row.cls] || WEAPON_CLASSES.hwando;
    const pureTag = row.pureStars ? ` 🔥${row.pureStars}` : '';
    const floorTag = row.bestFloor ? ` · ${row.bestFloor}F` : '';
    const meTag = row.isMe ? ' <span style="color:#5eead4;">(나)</span>' : '';
    return `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:11px;color:#fef3c7;padding:4px 0;border-bottom:1px solid rgba(251,191,36,0.14);"><span style="display:inline-flex;align-items:center;gap:5px;min-width:0;"><img src="./art/portraits/cls_${WEAPON_CLASSES[row.cls] ? row.cls : 'hwando'}.png?v=9161" alt="${wMeta.label}" style="width:22px;height:22px;border-radius:6px;object-fit:cover;border:1px solid rgba(251,191,36,0.5);flex-shrink:0;" /><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${badge} <b>#${rank} ${row.nick}</b>${meTag}</span></span><span style="color:#5eead4;font-weight:800;white-space:nowrap;flex-shrink:0;">${wMeta.icon}+${row.lv}강${pureTag}${floorTag}</span></div>`;
  }).join('');

  const liveRankHofCard = `
    <div class="sec-card gold">
      <div class="sec-title">
        <span>🏆 현재 시즌 실시간 명예의 전당 (TOP 5)</span>
        <span class="setup-sec-badge">${usingLiveServer ? '🌐 실시간' : '📊 최신 기록'}</span>
      </div>
      <div style="margin-bottom:7px;">${top5}</div>
      <div style="padding:6px 8px;border-radius:8px;background:rgba(15,10,28,0.65);border:1px solid rgba(251,191,36,0.32);font-size:10.5px;color:#fef3c7;line-height:1.5;margin-bottom:6px;">
        <div style="font-weight:900;color:#fde047;margin-bottom:2px;">🎁 매일 강화 순위 보상 (자정 초기화 · 격차 ≤2배 · ${SHARD_SM}10조각 = ${CREST_SM}달빛 증표 1개!)</div>
        · 👑 <b>1위</b>: ${SHARD_SM}4조각 · 🧿조각4 · 📜4 · 🪨30 · 8천G<br/>
        · 🥈 <b>2~10위</b>: ${SHARD_SM}3조각 · 🧿조각2~3 · 📜2~3 · 🪨15~22 · 3~5천G<br/>
        · ⚔️ <b>11위~참여 전원</b>: ${SHARD_SM}2조각 + 수련서·강화석·골드 전원 지급!<br/>
        <div style="font-weight:900;color:#5eead4;margin-top:5px;margin-bottom:2px;">🏅 오픈 베타 시즌 최종 랭킹 보상 (정식 출시 전환 시 지급!)</div>
        · 👑 <b>TOP 3</b>: 영구 👑칭호 + 🧿호신부5 · 📜12 · 🪨80 · 1.5만G<br/>
        · 🏅 <b>TOP 10</b>: 영구 🏅칭호 + 🧿호신부3 · 📜8 · 🪨50 · 1만G<br/>
        · 🎖️ <b>참여 전원</b>: 영구 🎖️칭호 + 🧿호신부2 · 📜5 · 🪨30 · 5천G
      </div>
      <button class="btn-enh" id="btnNoticeOpenRank" style="width:100%;padding:8px;font-size:11.5px;">🏆 실시간 랭킹 확인 & 오늘 순위 보상 받기 →</button>
    </div>
  `;

  const hofRows = PIONEER_HALL_OF_FAME.map(h => {
    const m = getPioneerRewardMeta(h.tier);
    return `<div style="display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;padding:1px 0;"><span>${m?.badge || '🏅'} #${h.rank} ${h.nick}</span><span>${h.record}</span></div>`;
  }).join('');

  const pioneerClaimCard = isPioneer
    ? `
      <div class="sec-card" style="border-color:rgba(251,191,36,0.55);">
        <div class="sec-title">
          <span>${pMeta.title} (베타 1기 감사 선물)</span>
          <span class="setup-sec-badge">${claimed ? '✅ 수령 완료' : '🎁 수령 가능!'}</span>
        </div>
        <div style="font-size:10.5px;color:#fef3c7;line-height:1.45;margin-bottom:6px;">${pMeta.desc}</div>
        ${!claimed
          ? `<button class="btn-enh" id="btnClaimPioneer" style="width:100%;padding:8px;font-size:12px;">🎁 ${pMeta.title} 보상 수령하기!</button>`
          : `<div style="font-size:10.5px;color:#4ade80;">✅ ${pMeta.title} 영구 칭호와 감사 선물이 지급되었습니다!</div>`}
      </div>
    `
    : '';

  const legacyHofCard = `
    <div class="sec-card" style="opacity:0.86;">
      <div class="sec-title"><span>🏛️ 지난 베타 1기 (v7.7) 명예의 전당 기록</span><span class="setup-sec-badge">아카이브</span></div>
      ${hofRows}
    </div>
  `;

  const charterCard = `
    <div class="sec-card">
      <div class="sec-title"><span>⚖️ 《모루의 탑》 4대 공정 운영 원칙</span></div>
      <div style="font-size:11px;color:#e2dce8;line-height:1.5;">
        1. <b>확률 100% 투명 공개</b>: 모든 강화·유품·탐험 확률은 실제 코드와 1:1 동일합니다.<br/>
        2. <b>강제 광고 0개 · 달빛 증표 교환소</b>: 매일 강화 순위·암시장에서 증표 조각을 모아 광고 제거권·등반 패스까지 해금 가능.<br/>
        3. <b>단일 서버(원서버) + 신입 가속</b>: 40F까지 🌱신입 가속(+50% 골드·숙련 XP) & 1인 1왕좌 공정 경쟁.<br/>
        4. <b>클라우드 백업 & 세이브 코드</b>: 언제든 데이터를 안전하게 백업·복구할 수 있습니다.
      </div>
    </div>
  `;

  const notesHtml = LAUNCH_PATCH_NOTES.map(n => `
    <div class="quest-row">
      <div style="min-width:0;">
        <div style="font-size:11.5px;font-weight:900;color:#5eead4;">[${n.ver}] ${n.title}</div>
        <div style="font-size:10.5px;color:#cbd5e1;margin-top:2px;">${n.desc}</div>
      </div>
    </div>
  `).join('');

  const latestCard = `
    <div class="sec-card" style="border-color:rgba(94,234,212,0.58);background:linear-gradient(135deg,rgba(13,148,136,0.22),rgba(16,13,30,0.95));">
      <div class="sec-title"><span>${MAJOR_UPDATE_ALERT.badge} · ${MAJOR_UPDATE_ALERT.ver}</span><span class="setup-sec-badge">NEW</span></div>
      <div style="font-size:12px;font-weight:900;color:#fef3c7;margin-bottom:5px;">${MAJOR_UPDATE_ALERT.title}</div>
      <div style="display:flex;flex-direction:column;gap:4px;font-size:10.5px;color:#e2e8f0;line-height:1.45;">
        ${MAJOR_UPDATE_ALERT.highlights.map(h => `<div>${h.ico} <b>${h.title}</b> — ${h.desc}</div>`).join('')}
      </div>
    </div>
  `;

  body.innerHTML = `${liveRankHofCard}${pioneerClaimCard}${latestCard}${charterCard}<div class="sec-card"><div class="sec-title"><span>📜 전체 업데이트 내역</span></div><div style="display:flex;flex-direction:column;gap:5px;">${notesHtml}</div></div>${legacyHofCard}`;

  $('btnNoticeOpenRank')?.addEventListener('click', () => {
    sfx.unlock();
    sfx.play('ui', 0.48, 1.06, 40);
    $('modalNotice')?.classList.remove('open');
    openRankModal('all');
  });

  $('btnClaimPioneer')?.addEventListener('click', () => {
    const res = claimPioneerReward(S);
    if (!res.ok) return;
    saveState(S); sfx.play('jackpot', 0.80, 1.05, 40);
    showToast(`🏅 개척자 1기 감사 선물 수령 완료! ${_fmtRewardInline(res.reward)}`);
    renderNoticeModal();
    refreshAllUI();
  });
}

function renderSettingsAccountCard() {
  const card = $('settingsAccountCard');
  if (!card) return;
  const acc = getAuthAccountInfo();
  if (acc.isLinked) {
    card.style.borderColor = 'rgba(74,222,128,0.58)';
    card.innerHTML = `
      <div class="sec-title">
        <span style="color:#86efac;">✅ 정식 이메일 계정 연동됨</span>
        <span class="setup-sec-badge" style="color:#4ade80;border-color:#4ade80;">영구 보호</span>
      </div>
      <div style="font-size:11.5px;color:#f0fdf4;font-weight:800;margin-bottom:7px;word-break:break-all;">📧 ${acc.email}</div>
      <div style="display:flex;gap:6px;">
        <button class="mini-btn teal" id="btnAccChangePw" style="flex:1;padding:6px;font-size:11px;">🔑 비밀번호 변경</button>
        <button class="mini-btn" id="btnAccSwitchLogin" style="flex:1;padding:6px;font-size:11px;">🔄 다른 계정 로그인</button>
      </div>
    `;
    $('btnAccChangePw')?.addEventListener('click', () => { sfx.play('ui', 0.45, 1.04, 40); openAccountModal('changepw'); });
    $('btnAccSwitchLogin')?.addEventListener('click', () => { sfx.play('ui', 0.45, 1.04, 40); openAccountModal('login'); });
  } else {
    card.style.borderColor = 'rgba(45,212,191,0.58)';
    const rewTag = !S.accountLinkedRewardClaimed ? ' · 🎁 최초 연동 보상 🧿조각3 + 📜수련서2!' : '';
    card.innerHTML = `
      <div class="sec-title">
        <span style="color:#5eead4;">👤 게스트 계정 (미연동)</span>
        <span class="setup-sec-badge" style="color:#fde68a;border-color:rgba(251,191,36,0.55);">연동 권장</span>
      </div>
      <div style="font-size:10.5px;color:#ccfbf1;line-height:1.4;margin-bottom:7px;">
        폰 변경·앱 삭제에도 무기·랭킹·결제 기록이 사라지지 않게 표준 이메일을 연동하세요${rewTag}
      </div>
      <div style="display:flex;gap:6px;">
        <button class="btn-enh" id="btnAccOpenLink" style="flex:1.15;padding:7px 8px;font-size:11.5px;">🔐 이메일 연동</button>
        <button class="mini-btn teal" id="btnAccOpenLogin" style="flex:0.95;padding:7px 8px;font-size:11px;">🔑 기존 계정 로그인</button>
      </div>
    `;
    $('btnAccOpenLink')?.addEventListener('click', () => { sfx.play('ui', 0.45, 1.06, 40); openAccountModal('link'); });
    $('btnAccOpenLogin')?.addEventListener('click', () => { sfx.play('ui', 0.45, 1.04, 40); openAccountModal('login'); });
  }
}

let _accMode = 'link'; // 'link' | 'login' | 'changepw' | 'recovery'
let _accBusy = false;

function renderAccountModal() {
  const titleEl = $('accModalTitle');
  const tabsEl = $('accModeTabs');
  const guideEl = $('accGuideBox');
  const emailRow = $('accEmailRow');
  const pwRow = $('accPwRow');
  const pw2Row = $('accPw2Row');
  const lblPw = $('lblAccPw');
  const btnSub = $('btnAccSubmit');
  const btnReset = $('btnAccResetMail');
  const msgEl = $('accMsg');
  if (msgEl) { msgEl.textContent = ''; msgEl.style.color = '#cbd5e1'; }

  const isPwOnly = (_accMode === 'changepw' || _accMode === 'recovery');
  if (tabsEl) tabsEl.style.display = isPwOnly ? 'none' : 'grid';
  $('tabAccLink')?.classList.toggle('on', _accMode === 'link');
  $('tabAccLogin')?.classList.toggle('on', _accMode === 'login');
  if (emailRow) emailRow.style.display = isPwOnly ? 'none' : 'flex';
  if (pwRow) pwRow.style.display = 'flex';
  if (pw2Row) pw2Row.style.display = (_accMode === 'login') ? 'none' : 'flex';
  if (btnReset) btnReset.style.display = (_accMode === 'login') ? 'block' : 'none';

  if (_accMode === 'link') {
    if (titleEl) titleEl.textContent = '🔐 이메일 계정 연동 (게스트 승격)';
    if (lblPw) lblPw.textContent = '비밀번호 설정 (6자 이상)';
    if (btnSub) btnSub.textContent = '🔐 현재 게스트 계정 연동하기';
    if (guideEl) {
      guideEl.innerHTML = `현재 플레이 중인 <b>무기·층수·랭킹·왕좌·결제 기록을 100% 그대로 유지</b>한 채 이메일 계정으로 영구 보호합니다.${!S.accountLinkedRewardClaimed ? '<br/><b style="color:#fde047;">🎁 최초 연동 완료 시 🧿호신부 조각 +3 · 📜수련서 +2 즉시 지급!</b>' : ''}`;
    }
  } else if (_accMode === 'login') {
    if (titleEl) titleEl.textContent = '🔑 기존 이메일 계정 로그인';
    if (lblPw) lblPw.textContent = '비밀번호';
    if (btnSub) btnSub.textContent = '🔑 로그인 & 서버 데이터 불러오기';
    if (guideEl) {
      guideEl.innerHTML = '이전에 이메일을 연동해 둔 계정으로 로그인하면 <b>서울 서버 클라우드 저장 데이터</b>를 자동으로 복원합니다.';
    }
  } else {
    if (titleEl) titleEl.textContent = _accMode === 'recovery' ? '🔐 새 비밀번호 설정 (메일 복구)' : '🔑 비밀번호 변경';
    if (lblPw) lblPw.textContent = '새 비밀번호 (6자 이상)';
    if (btnSub) btnSub.textContent = '✅ 새 비밀번호 저장';
    if (guideEl) {
      guideEl.innerHTML = '사용하실 <b>새 비밀번호(6자 이상)</b>를 입력해 주세요.';
    }
  }
}

function openAccountModal(mode = 'link') {
  const acc = getAuthAccountInfo();
  _accMode = (mode === 'link' && acc.isLinked) ? 'login' : mode;
  if ($('inpAccPw')) $('inpAccPw').value = '';
  if ($('inpAccPw2')) $('inpAccPw2').value = '';
  if (acc.email && $('inpAccEmail') && !($('inpAccEmail').value || '').trim()) {
    $('inpAccEmail').value = acc.email;
  }
  renderAccountModal();
  $('modalAccount')?.classList.add('open');
}

async function handleAccountSubmit() {
  if (_accBusy) return;
  const email = ($('inpAccEmail')?.value || '').trim();
  const pw = $('inpAccPw')?.value || '';
  const pw2 = $('inpAccPw2')?.value || '';
  const msgEl = $('accMsg');
  const btn = $('btnAccSubmit');
  const setErr = (t) => {
    sfx.play('fail', 0.46, 0.88, 40);
    if (msgEl) { msgEl.style.color = '#fda4af'; msgEl.textContent = `⚠️ ${t}`; }
  };

  if (_accMode !== 'login' && pw !== pw2) {
    setErr('비밀번호와 비밀번호 확인이 일치하지 않습니다.');
    return;
  }
  _accBusy = true;
  if (btn) { btn.disabled = true; btn.textContent = '처리 중…'; }
  if (msgEl) { msgEl.style.color = '#94a3b8'; msgEl.textContent = '☁️ 서울 인증 서버와 통신 중…'; }

  try {
    if (_accMode === 'link') {
      const res = await linkGuestWithEmail(email, pw);
      if (!res.ok) { setErr(res.message); return; }
      const rew = claimAccountLinkReward(S);
      saveState(S);
      await syncAvatarSnapshot(S, getEquippedWeapon(S), true);
      sfx.play('jackpot', 0.78, 1.04, 40);
      showToast(rew.ok
        ? `🔐 [${res.email}] 연동 완료! 🎁 🧿조각+3 · 📜수련서+2 지급!`
        : `🔐 [${res.email}] 이메일 계정 연동 & 서버 백업 완료!`);
      $('modalAccount')?.classList.remove('open');
      renderSettingsTelemetry();
      refreshAllUI();
    } else if (_accMode === 'login') {
      const res = await loginWithEmail(email, pw);
      if (!res.ok) { setErr(res.message); return; }
      if (msgEl) { msgEl.style.color = '#5eead4'; msgEl.textContent = '☁️ 로그인 성공! 클라우드 데이터를 불러오는 중…'; }
      const cloudRes = await fetchCloudBackup();
      if (cloudRes.ok && cloudRes.backup) {
        const applied = applyRestoredState(S, cloudRes.backup);
        if (cloudRes.pioneerTier && cloudRes.pioneerTier !== 'none') S.pioneerTier = cloudRes.pioneerTier;
        saveState(S);
        await refreshLiveWorld(S);
        sfx.play('clear', 0.78, 1.06, 40);
        showToast(`✅ [${res.email}] 로그인 & 복원 완료! (무기 ${applied.weaponCount}자루 · ${S.avatarName})`);
      } else {
        await syncAvatarSnapshot(S, getEquippedWeapon(S), true);
        await refreshLiveWorld(S);
        sfx.play('clear', 0.72, 1.04, 40);
        showToast(`✅ [${res.email}] 로그인 완료! 현재 데이터를 서버에 동기화했습니다.`);
      }
      $('modalStarter')?.classList.remove('open');
      $('modalAccount')?.classList.remove('open');
      $('modalSettings')?.classList.remove('open');
      renderSettingsTelemetry();
      refreshAllUI();
    } else {
      const res = await updateAccountPassword(pw);
      if (!res.ok) { setErr(res.message); return; }
      sfx.play('clear', 0.72, 1.06, 40);
      showToast('✅ 새 비밀번호가 안전하게 저장되었습니다!');
      $('modalAccount')?.classList.remove('open');
      renderSettingsTelemetry();
    }
  } finally {
    _accBusy = false;
    if (btn) {
      btn.disabled = false;
      btn.textContent = _accMode === 'link'
        ? '🔐 현재 게스트 계정 연동하기'
        : (_accMode === 'login' ? '🔑 로그인 & 서버 데이터 불러오기' : '✅ 새 비밀번호 저장');
    }
  }
}

$('btnStarterLogin')?.addEventListener('click', () => { sfx.unlock(); sfx.play('ui', 0.45, 1.05, 40); openAccountModal('login'); });
$('tabAccLink')?.addEventListener('click', () => { _accMode = 'link'; renderAccountModal(); });
$('tabAccLogin')?.addEventListener('click', () => { _accMode = 'login'; renderAccountModal(); });
$('btnCloseAccount')?.addEventListener('click', () => $('modalAccount')?.classList.remove('open'));
$('btnCloseAccountX')?.addEventListener('click', () => $('modalAccount')?.classList.remove('open'));
$('modalAccount')?.addEventListener('click', (e) => { if (e.target === $('modalAccount')) $('modalAccount').classList.remove('open'); });
$('btnAccSubmit')?.addEventListener('click', handleAccountSubmit);
$('inpAccPw')?.addEventListener('keydown', (e) => { if (e.key === 'Enter' && _accMode === 'login') handleAccountSubmit(); });
$('inpAccPw2')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleAccountSubmit(); });
$('btnAccResetMail')?.addEventListener('click', async () => {
  if (_accBusy) return;
  const email = ($('inpAccEmail')?.value || '').trim();
  const msgEl = $('accMsg');
  const btn = $('btnAccResetMail');
  _accBusy = true;
  if (btn) btn.disabled = true;
  try {
    const res = await sendPasswordResetEmail(email);
    if (!res.ok) {
      sfx.play('fail', 0.45, 0.88, 40);
      if (msgEl) { msgEl.style.color = '#fda4af'; msgEl.textContent = `⚠️ ${res.message}`; }
      return;
    }
    sfx.play('ui', 0.55, 1.12, 40);
    if (msgEl) { msgEl.style.color = '#5eead4'; msgEl.textContent = `📧 [${res.email}]로 비밀번호 재설정 메일을 발송했습니다! 메일함(또는 스팸함)의 링크를 눌러 주세요.`; }
    showToast(`📧 ${res.email}로 재설정 메일 발송 완료!`);
  } finally {
    _accBusy = false;
    if (btn) btn.disabled = false;
  }
});

function renderSettingsTelemetry() {
  renderSettingsAccountCard();
  const sum = getFunnelSummary();
  const mp = getMpStatus();
  const pMeta = getPioneerRewardMeta(S.pioneerTier) || getPioneerRewardMeta(mp.pioneerTier);
  const pioneerTag = pMeta ? ` · ${pMeta.title}` : '';
  const accTag = mp.isLinked ? `✅ ${mp.email}` : '👤 게스트(미연동)';
  $('inpAvatarName').value = S.avatarName || '달빛 검객';
  const storeCh = window.AnvilNativeBridge?.getStore?.() || 'web';
  const chLabel = storeCh === 'onestore' ? '원스토어 앱' : (storeCh === 'googleplay' ? '구글플레이 앱' : (storeCh === 'ios' ? 'iOS 앱' : '웹 PWA'));
  $('telemetryBox').innerHTML = `
    <b>📊 v1.0 (v9.20.1) 모루의 탑 : 달빛 깡강화 · ${chLabel}</b><br/>
    계정 상태: <b style="color:${mp.isLinked ? '#4ade80' : '#fde68a'};">${accTag}</b><br/>
    서버 상태: <b style="color:#5eead4;">${mp.modeLabel}</b><br/>
    접속 ID: <b>${mp.shortId}</b>${pioneerTag} · 실서버 점령 <b>${mp.liveRulersCount}/20F</b> · 랭커 <b>${mp.liveRanksCount}명</b><br/>
    왕좌: <b>${S.occupiedZoneFloor ? `${S.occupiedTower === 2 ? '2탑 ' : ''}${S.occupiedZoneFloor}F` : '무소유'} · 승천 ${S.ascensionTier || 0}회</b> · 탑 등반: <b>${S.bestFloor || 0}/${MAX_V1_FLOOR}F</b><br/>
    1:1 결투: <b>${S.duelWins || 0}승 ${S.duelLosses || 0}패</b> · 🧿호신부 <b>${S.elixirs || 0}</b> · 📜수련서 <b>${S.scrolls || 0}</b><br/>
    최고 강화: <b>+${S.maxEnhanceEver || 0}강</b> · 광고상태: <b>${OPEN_BETA_FREE_AD ? '🎁 오픈 테스트 전원 무료' : (S.adFree ? '✨ 영구 삭제됨' : '선택형 1종')}</b> · 기록 ${sum.events ?? 0}건${isPreviewAudioGuarded() ? '<br/><span style="color:#fde68a;">🔇 IDE 내장 프리뷰 안전 무음 모드</span> <button class="mini-btn" id="btnForcePreviewAudio" style="padding:2px 8px;margin-left:4px;font-size:10.5px;">🔊 이 탭에서 소리 켜기</button>' : ''}
  `;
  $('btnForcePreviewAudio')?.addEventListener('click', () => {
    setForcePreviewAudio(true);
    sfx.unlock();
    sfx.play('ui', 0.55, 1.0, 20);
    bgm.kick();
    showToast('🔊 이 탭 사운드 해제 완료! (칼소리·BGM 즉시 재생)', 'good');
    renderSettingsTelemetry();
  });
}

$('forgeOddsRow')?.addEventListener('click', () => { sfx.unlock(); sfx.play('ui', 0.44, 1.04, 40); openRatesModal('enhance'); });
$('btnOpenRates')?.addEventListener('click', () => { sfx.play('ui', 0.44, 1.04, 40); $('modalSettings').classList.remove('open'); openRatesModal('enhance'); });
$('btnNoticeOpenRates')?.addEventListener('click', () => { sfx.play('ui', 0.44, 1.04, 40); $('modalNotice').classList.remove('open'); openRatesModal('enhance'); });
$('btnCloseRates')?.addEventListener('click', () => $('modalRates')?.classList.remove('open'));
$('btnCloseRatesX')?.addEventListener('click', () => $('modalRates')?.classList.remove('open'));
$('modalRates')?.addEventListener('click', (e) => { if (e.target === $('modalRates')) $('modalRates').classList.remove('open'); });
$('tabRatesEnhance')?.addEventListener('click', () => { ratesModalTab = 'enhance'; renderRatesModal(); });
$('tabRatesSalvage')?.addEventListener('click', () => { ratesModalTab = 'salvage'; renderRatesModal(); });
$('tabRatesDispatch')?.addEventListener('click', () => { ratesModalTab = 'dispatch'; renderRatesModal(); });

$('btnOpenNotice')?.addEventListener('click', () => { sfx.play('ui', 0.44, 1.04, 40); $('modalSettings').classList.remove('open'); openNoticeModal(); });
$('btnCloseNotice')?.addEventListener('click', () => $('modalNotice')?.classList.remove('open'));
$('btnCloseNoticeX')?.addEventListener('click', () => $('modalNotice')?.classList.remove('open'));
$('modalNotice')?.addEventListener('click', (e) => { if (e.target === $('modalNotice')) $('modalNotice').classList.remove('open'); });

let _couponBusy = false;
async function handleRedeemCoupon() {
  if (_couponBusy) return;
  const inp = $('inpCouponCode');
  const msgEl = $('couponResultMsg');
  const btn = $('btnRedeemCoupon');
  const raw = (inp?.value || '').trim().toUpperCase();
  if (raw.length < 3) {
    sfx.play('fail', 0.45, 0.9, 40);
    if (msgEl) { msgEl.style.color = '#fda4af'; msgEl.textContent = '⚠️ 쿠폰 코드를 3자 이상 입력해 주세요.'; }
    return;
  }
  if (Array.isArray(S.claimedCoupons) && S.claimedCoupons.includes(raw)) {
    sfx.play('fail', 0.45, 0.9, 40);
    if (msgEl) { msgEl.style.color = '#fdba74'; msgEl.textContent = `ℹ️ 이미 수령한 쿠폰입니다 (${raw}).`; }
    showToast('ℹ️ 이미 수령한 쿠폰입니다!');
    return;
  }
  _couponBusy = true;
  if (btn) { btn.disabled = true; btn.textContent = '확인 중…'; }
  if (msgEl) { msgEl.style.color = '#94a3b8'; msgEl.textContent = '☁️ 서울 서버에서 쿠폰을 확인하는 중…'; }
  try {
    const res = await redeemCouponCode(raw);
    if (!res || !res.ok) {
      const reasonMap = {
        offline: '🌐 온라인 서버 연결을 ON으로 켜야 쿠폰을 수령할 수 있습니다.',
        not_authenticated: '🌐 서버 세션 연결 중입니다. 잠시 후 다시 눌러주세요.',
        invalid_code: '⚠️ 쿠폰 코드 형식이 올바르지 않습니다.',
        not_found: '❌ 존재하지 않는 쿠폰 코드입니다. 오타를 확인해 주세요.',
        inactive: '⛔ 현재 비활성화된 쿠폰입니다.',
        expired: '⏰ 사용 기간이 만료된 쿠폰입니다.',
        sold_out: '😢 선착순 수량이 모두 소진된 쿠폰입니다.',
        already_claimed: 'ℹ️ 이미 이 계정으로 수령한 쿠폰입니다!',
      };
      const txt = reasonMap[res?.reason] || `⚠️ 쿠폰 확인 실패 (${res?.reason || '네트워크 오류'})`;
      sfx.play('fail', 0.48, 0.88, 40);
      if (msgEl) { msgEl.style.color = '#fda4af'; msgEl.textContent = txt; }
      showToast(txt);
      return;
    }
    const applied = applyCouponReward(S, res.code || raw, res.title, res.reward);
    if (!applied.ok) {
      if (msgEl) { msgEl.style.color = '#fdba74'; msgEl.textContent = 'ℹ️ 이미 수령한 쿠폰입니다.'; }
      return;
    }
    saveState(S);
    const rew = res.reward || {};
    const parts = [];
    if (rew.gold) parts.push(`🪙+${fmtNum(rew.gold)}G`);
    if (rew.stones) parts.push(`🪨+${rew.stones}`);
    if (rew.elixirs) parts.push(`🧿+${rew.elixirs}장`);
    if (rew.tickets) parts.push(`✦증표+${rew.tickets}개`);
    if (rew.scrolls) parts.push(`📜+${rew.scrolls}권`);
    if (rew.charmShards) parts.push(`💠+${rew.charmShards}`);
    if (rew.dungeonKeys) parts.push(`🗝️+${rew.dungeonKeys}`);
    const summary = parts.join(' · ') || '보상 지급 완료!';
    if (inp) inp.value = '';
    if (msgEl) { msgEl.style.color = '#5eead4'; msgEl.textContent = `✅ [${res.title || raw}] 수령 완료! (${summary})`; }
    sfx.play('jackpot', 0.80, 1.02, 40);
    showToast(`🎁 [${res.title || raw}] ${summary}`);
    syncAvatarSnapshot(S, getEquippedWeapon(S), true);
    renderSettingsTelemetry();
    refreshAllUI();
  } finally {
    _couponBusy = false;
    if (btn) { btn.disabled = false; btn.textContent = '🎁 받기'; }
  }
}
$('btnRedeemCoupon')?.addEventListener('click', handleRedeemCoupon);
$('inpCouponCode')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleRedeemCoupon(); });

$('btnExportSaveCode')?.addEventListener('click', async () => {
  const code = exportSaveCode(S);
  const inp = $('inpSaveCode');
  if (inp) { inp.value = code; inp.select(); }
  try { await navigator.clipboard?.writeText(code); } catch { /* clipboard optional */ }
  sfx.play('ui', 0.48, 1.08, 40);
  showToast('📋 세이브 코드(MF83:) 생성 & 복사 완료! 안전한 곳에 보관하세요.');
});

$('btnImportSaveCode')?.addEventListener('click', () => {
  const raw = $('inpSaveCode')?.value || '';
  const dec = decodeSaveCode(raw);
  if (!dec.ok) {
    sfx.play('fail', 0.48, 0.88, 40);
    showToast(`⚠️ 잘못된 세이브 코드입니다! (${dec.reason === 'checksum_mismatch' ? '체크섬 불일치' : 'MF83: 형식 확인'})`);
    return;
  }
  const applied = applyRestoredState(S, dec.payload);
  if (!applied.ok) { showToast('⚠️ 세이브 복원에 실패했습니다.'); return; }
  sfx.play('clear', 0.72, 1.06, 40);
  showToast(`📥 세이브 코드 복원 완료! (무기 ${applied.weaponCount}자루 · ${S.avatarName})`);
  renderSettingsTelemetry();
  refreshAllUI();
});

$('btnRestoreCloud')?.addEventListener('click', async () => {
  sfx.unlock();
  const res = await fetchCloudBackup();
  if (!res.ok) {
    sfx.play('fail', 0.48, 0.9, 40);
    showToast(`⚠️ 클라우드 백업을 찾지 못했습니다 (${res.reason === 'no_backup' ? '먼저 ☁️ 백업을 실행해 주세요' : res.reason})`);
    return;
  }
  const applied = applyRestoredState(S, res.backup);
  if (res.pioneerTier && res.pioneerTier !== 'none') S.pioneerTier = res.pioneerTier;
  saveState(S);
  sfx.play('clear', 0.72, 1.06, 40);
  showToast(`☁️ 클라우드 복구 완료! (무기 ${applied.weaponCount}자루 · ${S.avatarName})`);
  renderSettingsTelemetry();
  refreshAllUI();
});

$('btnSettings').onclick = () => {
  renderSettingsTelemetry();
  $('modalSettings').classList.add('open');
};
$('btnPreviewOnboard').onclick = () => {
  sfx.unlock();
  sfx.play('ui', 0.45, 1.05, 40);
  $('modalSettings').classList.remove('open');
  openQuickGuide(false);
};
$('btnSaveAvatarName').onclick = () => {
  const v = ($('inpAvatarName').value || '').trim().slice(0, 12);
  if (!v) return;
  S.avatarName = v; saveState(S); sfx.play('ui', 0.45, 1.05, 40);
  syncAvatarSnapshot(S, getEquippedWeapon(S), true);
  showToast(`👤 아바타 이름 변경: ${v}!`);
  refreshAllUI();
};
let _skipSaveOnUnload = false;
try {
  if (location.search && /[?&](fresh|deleted)=/.test(location.search)) {
    history.replaceState(null, '', location.pathname);
  }
} catch { /* ignore */ }
$('btnHardResetNew')?.addEventListener('click', () => {
  sfx.unlock();
  sfx.play('ui', 0.45, 0.92, 40);
  $('modalFreshStart')?.classList.add('open');
});
$('btnCancelFreshStart')?.addEventListener('click', () => {
  $('modalFreshStart')?.classList.remove('open');
});
$('modalFreshStart')?.addEventListener('click', (e) => {
  if (e.target === $('modalFreshStart')) $('modalFreshStart').classList.remove('open');
});
$('btnConfirmFreshStart')?.addEventListener('click', () => {
  const btn = $('btnConfirmFreshStart');
  if (btn) { btn.disabled = true; btn.textContent = '초기화 중…'; }
  _skipSaveOnUnload = true;
  clearAuthSessionForFreshStart();
  clearLocalSave();
  const baseUrl = `${location.origin}${location.pathname}`;
  location.replace(`${baseUrl}?fresh=${Date.now()}`);
});

// v9.18.0: In-Game Server Account Deletion (ONE Store & Korean PIPA Compliance)
let _deleteAccBusy = false;
function openDeleteAccountModal() {
  const modal = $('modalDeleteAccount');
  const inp = $('inpDeleteConfirm');
  const btn = $('btnConfirmDeleteAccount');
  const msg = $('deleteAccMsg');
  if (inp) inp.value = '';
  if (btn) { btn.disabled = true; btn.textContent = '🗑️ 영구 탈퇴 실행'; }
  if (msg) { msg.style.color = '#fda4af'; msg.textContent = ''; }
  modal?.classList.add('open');
  setTimeout(() => inp?.focus(), 60);
}
$('btnOpenDeleteAccount')?.addEventListener('click', () => {
  sfx.unlock();
  sfx.play('ui', 0.45, 0.88, 40);
  openDeleteAccountModal();
});
$('inpDeleteConfirm')?.addEventListener('input', (e) => {
  const btn = $('btnConfirmDeleteAccount');
  if (btn) btn.disabled = ((e.target.value || '').trim() !== '탈퇴') || _deleteAccBusy;
});
$('btnCancelDeleteAccount')?.addEventListener('click', () => {
  if (_deleteAccBusy) return;
  $('modalDeleteAccount')?.classList.remove('open');
});
$('modalDeleteAccount')?.addEventListener('click', (e) => {
  if (_deleteAccBusy) return;
  if (e.target === $('modalDeleteAccount')) $('modalDeleteAccount').classList.remove('open');
});
$('btnConfirmDeleteAccount')?.addEventListener('click', async () => {
  if (_deleteAccBusy) return;
  const inp = $('inpDeleteConfirm');
  const btn = $('btnConfirmDeleteAccount');
  const msg = $('deleteAccMsg');
  if ((inp?.value || '').trim() !== '탈퇴') {
    if (msg) { msg.style.color = '#fda4af'; msg.textContent = '⚠️ 확인 문구 "탈퇴"를 정확히 입력해 주세요.'; }
    return;
  }
  _deleteAccBusy = true;
  if (btn) { btn.disabled = true; btn.textContent = '서버 데이터 삭제 중…'; }
  if (msg) { msg.style.color = '#fde68a'; msg.textContent = '☁️ 서울 서버 계정·랭킹·왕좌 기록을 영구 파기하는 중…'; }
  try {
    const res = await deleteMyAccountOnServer();
    if (!res?.ok) {
      if (msg) { msg.style.color = '#fda4af'; msg.textContent = `❌ 서버 탈퇴 처리 실패 (${res?.reason || '네트워크 오류'}). 잠시 후 다시 시도하거나 kane001@gmail.com 으로 문의해 주세요.`; }
      _deleteAccBusy = false;
      if (btn) { btn.disabled = false; btn.textContent = '🗑️ 영구 탈퇴 실행'; }
      return;
    }
    _skipSaveOnUnload = true;
    clearAuthSessionForFreshStart();
    clearLocalSave();
    const baseUrl = `${location.origin}${location.pathname}`;
    location.replace(`${baseUrl}?deleted=${Date.now()}`);
  } catch (err) {
    if (msg) { msg.style.color = '#fda4af'; msg.textContent = `❌ 탈퇴 중 오류가 발생했습니다: ${err?.message || '알 수 없는 오류'}`; }
    _deleteAccBusy = false;
    if (btn) { btn.disabled = false; btn.textContent = '🗑️ 영구 탈퇴 실행'; }
  }
});

// v9.18.0: Android Hardware Back Button Guard (Capacitor App Plugin)
let _lastBackPressAt = 0;
try {
  const capApp = window.Capacitor?.Plugins?.App;
  if (capApp?.addListener) {
    capApp.addListener('backButton', () => {
      const openOverlays = Array.from(document.querySelectorAll('.overlay.open'));
      if (openOverlays.length > 0) {
        openOverlays.sort((a, b) => (parseInt(getComputedStyle(b).zIndex, 10) || 0) - (parseInt(getComputedStyle(a).zIndex, 10) || 0));
        const top = openOverlays[0];
        if (top.id === 'modalStarter' && !S.pickedStarter) return;
        if (top.id === 'modalAdPreview' && adPreviewRunning) return;
        top.classList.remove('open');
        return;
      }
      if (activeView !== 'forge') {
        switchView('forge');
        return;
      }
      const now = Date.now();
      if (now - _lastBackPressAt < 2000) {
        saveState(S);
        capApp.exitApp?.();
      } else {
        _lastBackPressAt = now;
        showToast('뒤로가기를 한 번 더 누르면 게임을 종료합니다.');
      }
    });
  }
} catch { /* non-Capacitor browser */ }
$('btnCloseSettings').onclick = () => $('modalSettings').classList.remove('open');
$('togSfx').onclick = () => { S.cfg.sfxOn = !S.cfg.sfxOn; sfx.setConfig(S.cfg); saveState(S); refreshAllUI(); };
$('togBgm')?.addEventListener('click', () => { sfx.unlock(); S.cfg.bgmOn = S.cfg.bgmOn === false; bgm.setEnabled(S.cfg.bgmOn); saveState(S); refreshAllUI(); });
$('togShake').onclick = () => { S.cfg.shake = !S.cfg.shake; saveState(S); refreshAllUI(); };
$('togTurbo').onclick = () => { S.cfg.turbo = (S.cfg.turbo || 1) >= 2 ? 1 : 2; sfx.setConfig(S.cfg); saveState(S); refreshAllUI(); };
$('togAutoClimb')?.addEventListener('click', () => {
  S.cfg.autoClimb = (S.cfg.autoClimb === false);
  if (S.cfg.autoClimb) { S.autoClimbWallFloor = 0; S.lastBgClimbAt = Date.now(); }
  saveState(S);
  showToast(S.cfg.autoClimb ? '🔁 사냥 자동 등반 ON (다른 탭 작업 중에도 자동 돌파!)' : '✋ 사냥 자동 등반 OFF (수동 모드)');
  refreshAllUI();
});
$('togMpMode').onclick = async () => {
  const cur = getMpStatus().mode;
  const next = cur === 'online' ? 'offline' : 'online';
  await setMultiplayerMode(next, S, getEquippedWeapon(S), () => {
    refreshAllUI();
    if ($('modalSettings').classList.contains('open')) renderSettingsTelemetry();
  });
  showToast(next === 'online' ? '☁️ 서울 게임 서버 실시간 연결 ON!' : '📡 오프라인 연습 모드 전환!');
  renderSettingsTelemetry();
  refreshAllUI();
};
$('btnSyncNow').onclick = async () => {
  sfx.unlock();
  if (getMpStatus().mode !== 'online') {
    await setMultiplayerMode('online', S, getEquippedWeapon(S), () => refreshAllUI());
  } else {
    await syncAvatarSnapshot(S, getEquippedWeapon(S), true);
    await refreshLiveWorld(S);
  }
  renderSettingsTelemetry();
  refreshAllUI();
  showToast(getMpStatus().connected ? '☁️ 서울 서버 동기화 완료!' : '⚠️ 오프라인 상태 — 로컬 저장 유지');
};

let lastTs = 0;
function loop(ts) {
  const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
  lastTs = ts;
  try {
    if (activeView === 'forge') forge.update(dt, ts);
    else if (activeView === 'duel' && duel.active) duel.update(dt, ts);
    else if (activeView === 'tower') tower.update(dt, ts);
  } catch (err) {
    console.error('[loop]', err);
  }
  requestAnimationFrame(loop);
}

window.addEventListener('resize', () => { forge.resize(); duel.resize(); tower.resize(); });
document.addEventListener('visibilitychange', () => {
  if (_skipSaveOnUnload) return;
  if (!document.hidden) {
    const passiveChanged = settleOfflinePassiveOnReturn();
    const climbChanged = tickBackgroundAutoClimb(Date.now());
    if (passiveChanged || climbChanged) refreshAllUI();
  } else {
    saveState(S);
  }
});
window.addEventListener('pagehide', () => { if (!_skipSaveOnUnload) saveState(S); });
setInterval(() => {
  tickOnlineAutoIncome();
  tickBackgroundAutoClimb();
  if (activeView === 'tower' && activeTowerSubtab === 'dispatch') {
    const now = Date.now();
    let needsFullRender = false;
    for (const d of (S.dispatches || [])) {
      const el = document.querySelector(`[data-dtimer="${d.id}"]`);
      const rem = Math.max(0, d.endsAt - now);
      if (rem <= 0 && el) needsFullRender = true;
      else if (el) el.textContent = `⏱ ${_fmtCountdown(rem)}`;
    }
    if (needsFullRender) renderDispatchPanel();
  }
  if (activeView === 'tower' && tower.active) return;
  if (activeView === 'duel' && duel.active) return;
  updateIncomeWidgets();
}, 1000);

(async () => {
  sfx.setConfig(S.cfg);
  bgm.setEnabled(S.cfg.bgmOn !== false);
  await loadAllAssets();
  forge.resize();
  settleOfflinePassiveOnReturn();
  refreshAllUI();
  const recoveryInfo = consumeRecoveryHashFromUrl();
  if (recoveryInfo?.isRecovery) {
    openAccountModal('recovery');
  } else if (!S.pickedStarter) {
    $('modalStarter').classList.add('open');
  } else if (MAJOR_UPDATE_ALERT?.ver && S.lastSeenNoticeVer !== MAJOR_UPDATE_ALERT.ver) {
    // v9.4.7: Auto-show Major Update Alert ONCE for existing/returning players (never spams brand-new players!)
    openUpdateAlertModal();
  }
  let pioneerNotified = false;
  let iapSyncedOnce = false;
  initMultiplayer(S, getEquippedWeapon(S), () => {
    refreshAllUI();
    if ($('modalSettings')?.classList.contains('open')) renderSettingsTelemetry();
    if ($('modalRank')?.classList.contains('open')) renderRankModal();
    if (activeView === 'duel' && $('duelLobby').style.display !== 'none') renderDuelLobby();
    if (!iapSyncedOnce && getMpStatus().connected) {
      iapSyncedOnce = true;
      fetchMyIapSummary().then(sum => {
        if (sum?.ok && syncIapSummaryFromServer(S, sum)) {
          saveState(S);
          refreshAllUI();
        }
      }).catch(() => {});
    }
    const pMeta = getPioneerRewardMeta(S.pioneerTier) || getPioneerRewardMeta(getMpStatus().pioneerTier);
    if (pMeta && !S.pioneerClaimed && !pioneerNotified) {
      pioneerNotified = true;
      showToast(`🎁 ${pMeta.title} 보상 도착! 우측 상단 ⚙️ → 공지에서 바로 수령하세요!`);
    }
  });
  requestAnimationFrame(loop);
})();
