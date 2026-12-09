/**
 * state.js — Clean Single-Avatar State & Local Persistence for 《모루의 탑》 v3.4
 * - Unified Single Avatar ("가상의 나"): Weapon + Weapon-Locked Offhand + Pure-Trait 3-Armor + Shared Armor Enchant + 3-Line Tactics
 * - 6 Functional Unlockable Armor Enchants (1-time Gold Unlock -> Free Swap, shared across Heavy/Light/Robe!)
 * - Seamless zero-loss migration from v3.3 and earlier saves.
 */

import {
  WEAPON_CLASSES, WEAPON_ORDER, WEAPON_MARTIAL_TREES, WEAPON_EXTREMES, MAX_WEAPON_MASTERY_LV, EXTREME_SWITCH_GOLD,
  AVATAR_THEMES, TACTIC_PRESETS, DUEL_RIVALS, MAX_V1_FLOOR, MAX_TOWER_DOM_FLOOR, MAX_ASCENSION_TIER, MAX_RAW_BONUS, ARMOR_ENCHANTS,
  TALISMANS, BASIC_TOME_ORDER, ASCENSION_MINDS, FREE_STARTER_TALISMANS, normalizeBoard, getDefaultBoardForWeapon,
  normalizeBoardForWeapon, calcMasteryXpNeeded, calcMasteryUpgradeCost, isExtremeUnlocked, getNextAscensionReqFloor,
  getUnlockedMartialSlots, getBossUnlockedTomes, getWeaponDisplayName,
  getValidArmor, getValidEnchant, getValidOffhand, getUnlockedRawSlots, getDefaultHuntFloor,
  migrateLegacyStanceToArmorOffhand, normalizeRules,
  CHARM_SHARDS_PER_CHARM, DAILY_DUNGEON_KEY_CAP, DAILY_DUNGEON_FREE_PER_ID, MAX_DISPATCH_SLOTS,
  DISPATCH_TIERS, calcDispatchGreatChance, calcDispatchReward,
  DAILY_QUESTS, DAILY_ALL_CLEAR_REWARD, ACHIEVEMENTS,
  REWARDED_AD_DAILY_CAP, REWARDED_AD_REWARD, REWARDED_AD_FULL_BONUS, FAIR_SUPPORT_PACK, OPEN_BETA_FREE_AD,
  TICKET_SHARDS_PER_TICKET, BLACK_MARKET_MAX_REFRESH, CLIMB_PASS_MILESTONES,
  getBlackMarketCycleInfo, buildBlackMarketStock, getBlackMarketPerk, getPatronBonus,
  BETA_TICKET_STARTER_GRANT, BETA_TICKET_PACKS, HAMMER_TIERS, ANVIL_TIERS,
  PIONEER_REWARD, getPioneerRewardMeta, getDailyRankReward, MAJOR_UPDATE_ALERT,
} from './balance.js?v=9200';

const SAVE_KEY = 'moonlight_forge_s1_openbeta_save';

let _nextWeaponSeq = 1;
export function makeWeapon(cls = 'hwando', lv = 0, pureStars = 0, makerMark = null, tier = 0, bmPerk = null) {
  const safeCls = WEAPON_CLASSES[cls] ? cls : (cls === 'shield' ? 'hwando' : 'sword');
  return {
    id: `w_${Date.now().toString(36)}_${_nextWeaponSeq++}`,
    cls: safeCls,
    tier: Math.max(0, Math.min(4, Number(tier || 0))),
    lv,
    pureStars,
    makerMark,
    bmPerk: getBlackMarketPerk(bmPerk) ? bmPerk : null,
    cracked: false,
    locked: false,
    divineGauge: 0,
    divineLeft: 0,
  };
}

function _makeDefaultWeaponMasteries() {
  const out = {};
  for (const cls of WEAPON_ORDER) {
    const tree = WEAPON_MARTIAL_TREES[cls] || WEAPON_MARTIAL_TREES.hwando;
    out[cls] = { lv: 1, xp: 0, order: [...tree.basics], extremeId: null };
  }
  return out;
}

export function createInitialState(starterCls = 'hwando') {
  const safeCls = WEAPON_CLASSES[starterCls] ? starterCls : 'hwando';
  const wMeta = WEAPON_CLASSES[safeCls];
  const mainW = makeWeapon(safeCls, 0, 0);
  const defPreset = (safeCls === 'bow' || safeCls === 'staff')
    ? TACTIC_PRESETS[1].rules
    : TACTIC_PRESETS[0].rules;
  return {
    version: 8,
    createdAt: Date.now(),
    pickedStarter: false,
    seenQuickGuide: false,
    avatarName: '달빛 검객',
    avatarTheme: 'teal',
    gold: 240,
    stones: 12,
    elixirs: 1,
    charmShards: 0,
    tickets: BETA_TICKET_STARTER_GRANT,
    ticketShards: 0,
    patronSpentKrw: 0,
    iapFirstBought: {},
    climbPassOwned: false,
    climbPassClaimed: {},
    blackMarket: { cycleKey: '', refreshCount: 0, bought: {} },
    scrolls: 2,
    dungeonKeys: DAILY_DUNGEON_KEY_CAP,
    dungeonDailyFree: { scrolls: DAILY_DUNGEON_FREE_PER_ID, charm: DAILY_DUNGEON_FREE_PER_ID, gold: DAILY_DUNGEON_FREE_PER_ID },
    dailyResetDay: getLocalDayKey(),
    dailyRankerWins: 0,
    dailyRankClaimed: false,
    dungeonBestStage: { scrolls: 0, charm: 0, gold: 0 },
    dispatches: [],
    dailyQuestProg: { dq_enhance: 0, dq_ranker: 0, dq_dungeon: 0, dq_dispatch: 0 },
    dailyQuestClaimed: {},
    dailyAllClearClaimed: false,
    claimedAchievements: {},
    dailyAdClaims: 0,
    adFreeOwned: false,
    adFree: !!OPEN_BETA_FREE_AD,
    purchasedPacks: [],
    pioneerTier: 'none',
    pioneerClaimed: false,
    accountLinkedRewardClaimed: false,
    claimedCoupons: [],
    lastSeenNoticeVer: MAJOR_UPDATE_ALERT.ver,
    weapons: [mainW],
    equippedId: mainW.id,
    forgeTargetId: mainW.id,
    weaponMasteries: _makeDefaultWeaponMasteries(),
    // 🎯 Auto-Hunt Compatibility Defaults
    armor: wMeta.defaultArmor || 'heavy',
    enchant: 'gale',
    unlockedEnchants: ['gale'],
    unlockedTalismans: [],
    offhandByCls: { hwando: 'shield', dagger: 'dual' },
    rules: { ...defPreset, board: [...(WEAPON_MARTIAL_TREES[safeCls]?.basics || BASIC_TOME_ORDER)] },
    maxEnhanceEver: 0,
    shatterCount: 0,
    pity: 0,
    ember: 0,
    hammerLv: 1,
    anvilLv: 1,
    forgeHeat: 0,
    divineGauge: 0,
    divineLeft: 0,
    sacrificeBuff: null,
    useElixir: false,
    dominatedFloor: 0,
    activeTower: 1,
    occupiedTower: 1,
    occupiedZoneFloor: 0,
    occupiedSinceAt: 0,
    ascensionTier: 0,
    tower1Cleared100: false,
    ascensionMind: 'mind_sword',
    hallOfFame: [],
    bestFloor: 0,
    selectedFloor: 1,
    huntFloorManual: false,
    autoClimbWallFloor: 0,
    bgClimbCarrySec: 0,
    lastBgClimbAt: Date.now(),
    passiveGoldCarry: 0,
    passiveStoneCarry: 0,
    passiveShardCarry: 0,
    passiveScrollCarry: 0,
    offlineBankGold: 0,
    offlineBankStones: 0,
    offlineBankShards: 0,
    offlineBankScrolls: 0,
    offlineBankMins: 0,
    lastIncomeClaimAt: Date.now(),
    // 👑 10F/20F Special Ruler Tax Throne & 30s New-User Onboarding (v4.0)
    lastTaxClaimAt: Date.now(),
    pendingTaxGold: 0,
    pendingTaxHunters: 0,
    totalTaxCollected: 0,
    onboard: { enhanced: false, hunted: false, dueled: false, claimed: false },
    // 🚨 Async Tower Defense & Revenge Meta (Phase 4 Supabase-ready!)
    defenseWins: 0,
    defenseStreak: 0,
    defenseLogs: [],
    revengeQueue: [],
    lastRaidCheckAt: Date.now(),
    duelWins: 0,
    duelLosses: 0,
    duelStreak: 0,
    beatenRivals: {},
    cfg: { sfxOn: true, bgmOn: true, sfxVol: 70, shake: true, turbo: 1, autoClimb: true },
  };
}

function normalizeState(parsed) {
  const base = createInitialState('hwando');
  const prevVersion = Number(parsed?.version || 0);
  const merged = Object.assign(base, parsed, {
    version: 8,
    cfg: Object.assign({ sfxOn: true, bgmOn: true, sfxVol: 70, shake: true, turbo: 1, autoClimb: true }, parsed.cfg || {}),
    beatenRivals: Object.assign({}, parsed.beatenRivals || {}),
    offhandByCls: Object.assign({ hwando: 'shield', dagger: 'dual' }, parsed.offhandByCls || {}),
  });

  if (!merged.avatarName || typeof merged.avatarName !== 'string') merged.avatarName = '달빛 검객';
  merged.avatarName = merged.avatarName.trim().slice(0, 12) || '달빛 검객';
  if (!AVATAR_THEMES.some(t => t.id === merged.avatarTheme)) merged.avatarTheme = 'teal';
  if (!merged.lastIncomeClaimAt || isNaN(merged.lastIncomeClaimAt)) merged.lastIncomeClaimAt = Date.now();
  if (!merged.lastTaxClaimAt || isNaN(merged.lastTaxClaimAt)) merged.lastTaxClaimAt = merged.lastIncomeClaimAt;
  if (!merged.lastRaidCheckAt || isNaN(merged.lastRaidCheckAt)) merged.lastRaidCheckAt = Date.now();
  merged.huntFloorManual = !!merged.huntFloorManual;
  merged.autoClimbWallFloor = Math.max(0, Math.min(MAX_V1_FLOOR, Number(merged.autoClimbWallFloor || 0)));
  merged.bgClimbCarrySec = Number.isFinite(Number(merged.bgClimbCarrySec)) ? Math.max(0, Number(merged.bgClimbCarrySec)) : 0;
  merged.lastBgClimbAt = Number.isFinite(Number(merged.lastBgClimbAt)) && merged.lastBgClimbAt > 0 ? Number(merged.lastBgClimbAt) : Date.now();
  merged.useElixir = !!merged.useElixir;
  merged.passiveGoldCarry = Number.isFinite(Number(merged.passiveGoldCarry)) ? Math.max(0, Number(merged.passiveGoldCarry)) : 0;
  merged.passiveStoneCarry = Number.isFinite(Number(merged.passiveStoneCarry)) ? Math.max(0, Number(merged.passiveStoneCarry)) : 0;
  merged.passiveShardCarry = Number.isFinite(Number(merged.passiveShardCarry)) ? Math.max(0, Number(merged.passiveShardCarry)) : 0;
  merged.passiveScrollCarry = Number.isFinite(Number(merged.passiveScrollCarry)) ? Math.max(0, Number(merged.passiveScrollCarry)) : 0;
  merged.offlineBankGold = Number.isFinite(Number(merged.offlineBankGold)) ? Math.max(0, Number(merged.offlineBankGold)) : 0;
  merged.offlineBankStones = Number.isFinite(Number(merged.offlineBankStones)) ? Math.max(0, Number(merged.offlineBankStones)) : 0;
  merged.offlineBankShards = Number.isFinite(Number(merged.offlineBankShards)) ? Math.max(0, Number(merged.offlineBankShards)) : 0;
  merged.offlineBankScrolls = Number.isFinite(Number(merged.offlineBankScrolls)) ? Math.max(0, Number(merged.offlineBankScrolls)) : 0;
  merged.offlineBankMins = Number.isFinite(Number(merged.offlineBankMins)) ? Math.max(0, Number(merged.offlineBankMins)) : 0;
  // v9.4.0: Seal & self-heal any legacy infinite-ascension corrupted save (e.g. 302 -> 1 per 100F realm!)
  const maxAllowedAsc = Math.min(
    MAX_ASCENSION_TIER,
    Math.max(0, Math.floor(Math.max(Number(merged.bestFloor || 0), merged.tower1Cleared100 ? 100 : 0) / 100)),
  );
  merged.ascensionTier = Math.max(0, Math.min(maxAllowedAsc, Math.floor(Number(merged.ascensionTier || 0))));
  if (!merged.huntFloorManual || !merged.selectedFloor || merged.selectedFloor > Math.max(1, merged.bestFloor || 0)) {
    merged.selectedFloor = getDefaultHuntFloor(merged.bestFloor);
  }
  const isVeteran = (merged.maxEnhanceEver || 0) >= 1 && (merged.bestFloor || 0) >= 1 && ((merged.duelWins || 0) + (merged.duelLosses || 0)) >= 1;
  merged.onboard = Object.assign(
    { enhanced: isVeteran, hunted: isVeteran, dueled: isVeteran, claimed: isVeteran },
    parsed.onboard || {},
  );

  let migratedShield = false;
  if (Array.isArray(merged.weapons)) {
    merged.weapons = merged.weapons.map(w => {
      if (!w) return makeWeapon('hwando', 0, 0);
      const lv = Math.max(0, Number(w.lv || 0));
      const clampedPure = Math.max(0, Math.min(getUnlockedRawSlots(lv), Number(w.pureStars || 0)));
      const dg = Math.max(0, Math.min(9, Number(w.divineGauge || 0)));
      const dl = Math.max(0, Math.min(2, Number(w.divineLeft || 0)));
      const baseW = { ...w, pureStars: clampedPure, divineGauge: dg, divineLeft: dl };
      if (w.cls === 'shield') { migratedShield = true; return { ...baseW, cls: 'hwando' }; }
      if (!WEAPON_CLASSES[w.cls]) return { ...baseW, cls: 'sword' };
      return baseW;
    });
  } else {
    merged.weapons = [];
  }

  if (merged.weapons.length === 0) {
    const m = makeWeapon('hwando', 0, 0);
    merged.weapons = [m];
    merged.equippedId = m.id;
    merged.forgeTargetId = m.id;
  }

  // Seamless migration from v3.1 (v6 `decks.duel`) or earlier `stance` saves!
  const legacyDuelDeck = parsed.decks?.duel;
  if (legacyDuelDeck && merged.weapons.some(w => w.id === legacyDuelDeck.weaponId)) {
    merged.equippedId = legacyDuelDeck.weaponId;
  }
  if (!merged.weapons.some(w => w.id === merged.equippedId)) merged.equippedId = merged.weapons[0].id;
  if (!merged.forgeTargetId || !merged.weapons.some(w => w.id === merged.forgeTargetId)) {
    merged.forgeTargetId = merged.equippedId;
  }
  // v9.7.1: Seamless 1-time migration of legacy account-wide divineGauge/divineLeft onto active forge weapon!
  if ((merged.divineGauge > 0 || merged.divineLeft > 0) && !merged.weapons.some(w => (w.divineGauge || 0) > 0 || (w.divineLeft || 0) > 0)) {
    const fwMig = merged.weapons.find(w => w.id === merged.forgeTargetId) || merged.weapons[0];
    if (fwMig) {
      fwMig.divineGauge = Math.max(0, Math.min(9, Number(merged.divineGauge || 0)));
      fwMig.divineLeft = Math.max(0, Math.min(2, Number(merged.divineLeft || 0)));
    }
    merged.divineGauge = 0;
    merged.divineLeft = 0;
  }

  const eqW = merged.weapons.find(w => w.id === merged.equippedId) || merged.weapons[0];
  if (!parsed.armor) {
    const legacySt = migratedShield ? 'shield' : (legacyDuelDeck?.stance || parsed.stance);
    const mig = migrateLegacyStanceToArmorOffhand(eqW.cls, legacySt);
    merged.armor = mig.armor;
    if (eqW.cls === 'hwando' || eqW.cls === 'dagger') merged.offhandByCls[eqW.cls] = mig.offhand;
  }
  merged.armor = getValidArmor(merged.armor, eqW.cls).id;
  if (!Array.isArray(merged.unlockedEnchants)) merged.unlockedEnchants = ['gale'];
  const validUnlocks = new Set(['gale']);
  for (const id of merged.unlockedEnchants) {
    if (ARMOR_ENCHANTS[id]) validUnlocks.add(id);
  }
  merged.unlockedEnchants = [...validUnlocks];
  merged.enchant = validUnlocks.has(merged.enchant) ? merged.enchant : 'gale';
  merged.unlockedTalismans = prevVersion < 8
    ? getBossUnlockedTomes(merged.bestFloor || 0)
    : [...new Set([
        ...(Array.isArray(merged.unlockedTalismans) ? merged.unlockedTalismans.filter(id => !!TALISMANS[id]) : []),
        ...getBossUnlockedTomes(merged.bestFloor || 0),
      ])];
  merged.offhandByCls.hwando = getValidOffhand('hwando', merged.offhandByCls.hwando).id;
  merged.offhandByCls.dagger = getValidOffhand('dagger', merged.offhandByCls.dagger).id;
  const normR = normalizeRules(legacyDuelDeck?.rules || merged.rules);
  const maxSlots = getUnlockedMartialSlots(merged.bestFloor || 0);
  normR.board = normalizeBoard(normR.board, new Set(merged.unlockedTalismans), maxSlots);
  merged.rules = normR;

  let inferredDom = Number(merged.dominatedFloor || 0);
  for (const r of DUEL_RIVALS) {
    if ((merged.beatenRivals[r.id] || 0) > 0 && r.tower === 1 && r.floor > inferredDom) inferredDom = r.floor;
  }
  merged.dominatedFloor = Math.max(0, Math.min(MAX_TOWER_DOM_FLOOR, inferredDom));
  merged.ascensionTier = Math.max(0, Number(merged.ascensionTier || 0));
  merged.activeTower = (merged.ascensionTier >= 1 && Number(merged.activeTower || 1) === 2) ? 2 : 1;
  merged.occupiedTower = Number(merged.occupiedTower || 1) >= 2 && merged.ascensionTier >= 1 ? 2 : 1;
  if (!merged.occupiedZoneFloor && merged.dominatedFloor > 0) {
    merged.occupiedZoneFloor = Math.min(100, Math.max(10, Math.floor(merged.dominatedFloor / 10) * 10 || 10));
    merged.occupiedSinceAt = merged.occupiedSinceAt || merged.lastIncomeClaimAt || Date.now();
  }
  merged.occupiedZoneFloor = Math.max(0, Math.min(MAX_TOWER_DOM_FLOOR, Number(merged.occupiedZoneFloor || 0)));
  merged.occupiedSinceAt = Number(merged.occupiedSinceAt || 0);
  merged.tower1Cleared100 = !!(merged.tower1Cleared100 || merged.ascensionTier > 0 || (merged.beatenRivals?.t1_100 || 0) > 0);
  merged.ascensionMind = ASCENSION_MINDS[merged.ascensionMind] ? merged.ascensionMind : 'mind_sword';
  if (!Array.isArray(merged.hallOfFame)) merged.hallOfFame = [];

  // v8.0 Weapon Individual Masteries + Scrolls + Clean Legacy Revenge Queue
  merged.scrolls = Math.max(0, Number(parsed?.scrolls ?? 2));
  merged.charmShards = Math.max(0, Number(parsed?.charmShards ?? 0));
  merged.tickets = Math.max(0, Math.floor(Number(parsed?.tickets ?? BETA_TICKET_STARTER_GRANT)));
  merged.ticketShards = Math.max(0, Math.floor(Number(parsed?.ticketShards ?? 0)));
  merged.patronSpentKrw = Math.max(0, Math.floor(Number(parsed?.patronSpentKrw ?? 0)));
  merged.iapFirstBought = (parsed?.iapFirstBought && typeof parsed.iapFirstBought === 'object') ? { ...parsed.iapFirstBought } : {};
  merged.climbPassOwned = !!parsed?.climbPassOwned;
  merged.climbPassClaimed = (parsed?.climbPassClaimed && typeof parsed.climbPassClaimed === 'object') ? { ...parsed.climbPassClaimed } : {};
  const rawBm = (parsed?.blackMarket && typeof parsed.blackMarket === 'object') ? parsed.blackMarket : {};
  const maxBmRef = BLACK_MARKET_MAX_REFRESH + (getPatronBonus(merged.patronSpentKrw).freeBmRefresh || 0);
  merged.blackMarket = {
    cycleKey: typeof rawBm.cycleKey === 'string' ? rawBm.cycleKey : '',
    refreshCount: Math.max(0, Math.min(maxBmRef, Math.floor(Number(rawBm.refreshCount || 0)))),
    bought: (rawBm.bought && typeof rawBm.bought === 'object') ? { ...rawBm.bought } : {},
  };
  merged.hammerLv = Math.max(1, Math.min(HAMMER_TIERS.length, Math.floor(Number(parsed?.hammerLv || 1))));
  merged.anvilLv = Math.max(1, Math.min(ANVIL_TIERS.length, Math.floor(Number(parsed?.anvilLv || 1))));
  merged.dungeonKeys = Math.max(0, Number(parsed?.dungeonKeys ?? DAILY_DUNGEON_KEY_CAP));
  const rawFree = parsed?.dungeonDailyFree;
  merged.dungeonDailyFree = {
    scrolls: Math.max(0, Math.min(DAILY_DUNGEON_FREE_PER_ID, Number(rawFree?.scrolls ?? DAILY_DUNGEON_FREE_PER_ID))),
    charm: Math.max(0, Math.min(DAILY_DUNGEON_FREE_PER_ID, Number(rawFree?.charm ?? DAILY_DUNGEON_FREE_PER_ID))),
    gold: Math.max(0, Math.min(DAILY_DUNGEON_FREE_PER_ID, Number(rawFree?.gold ?? DAILY_DUNGEON_FREE_PER_ID))),
  };
  merged.dailyResetDay = typeof parsed?.dailyResetDay === 'string' ? parsed.dailyResetDay : '';
  merged.dailyRankerWins = Math.max(0, Number(parsed?.dailyRankerWins ?? 0));
  merged.dailyRankClaimed = !!parsed?.dailyRankClaimed;
  const rawDbs = (parsed?.dungeonBestStage && typeof parsed.dungeonBestStage === 'object') ? parsed.dungeonBestStage : {};
  merged.dungeonBestStage = {
    scrolls: Math.max(0, Math.min(10, Number(rawDbs.scrolls || 0))),
    charm: Math.max(0, Math.min(10, Number(rawDbs.charm || 0))),
    gold: Math.max(0, Math.min(10, Number(rawDbs.gold || 0))),
  };
  const validWIds = new Set(merged.weapons.map(w => w.id));
  merged.dispatches = Array.isArray(parsed?.dispatches)
    ? parsed.dispatches.filter(d => d && d.id && validWIds.has(d.weaponId) && d.weaponId !== merged.equippedId && DISPATCH_TIERS[d.tierId]).slice(0, MAX_DISPATCH_SLOTS)
    : [];
  const rawDqp = (parsed?.dailyQuestProg && typeof parsed.dailyQuestProg === 'object') ? parsed.dailyQuestProg : {};
  merged.dailyQuestProg = {
    dq_enhance: Math.max(0, Number(rawDqp.dq_enhance || 0)),
    dq_ranker: Math.max(0, Number(rawDqp.dq_ranker || 0)),
    dq_dungeon: Math.max(0, Number(rawDqp.dq_dungeon || 0)),
    dq_dispatch: Math.max(0, Number(rawDqp.dq_dispatch || 0)),
  };
  merged.dailyQuestClaimed = (parsed?.dailyQuestClaimed && typeof parsed.dailyQuestClaimed === 'object') ? { ...parsed.dailyQuestClaimed } : {};
  merged.dailyAllClearClaimed = !!parsed?.dailyAllClearClaimed;
  merged.claimedAchievements = (parsed?.claimedAchievements && typeof parsed.claimedAchievements === 'object') ? { ...parsed.claimedAchievements } : {};
  merged.dailyAdClaims = Math.max(0, Number(parsed?.dailyAdClaims || 0));
  merged.purchasedPacks = Array.isArray(parsed?.purchasedPacks) ? [...new Set(parsed.purchasedPacks)] : [];
  merged.adFreeOwned = !!(parsed?.adFreeOwned || merged.purchasedPacks.includes('ticket_adfree_4') || merged.purchasedPacks.includes(FAIR_SUPPORT_PACK.id));
  merged.adFree = !!OPEN_BETA_FREE_AD || merged.adFreeOwned;
  if (merged.purchasedPacks.includes('ticket_climb_pass_7')) merged.climbPassOwned = true;
  merged.pioneerTier = typeof parsed?.pioneerTier === 'string' ? parsed.pioneerTier : 'none';
  merged.pioneerClaimed = !!parsed?.pioneerClaimed;
  merged.accountLinkedRewardClaimed = !!parsed?.accountLinkedRewardClaimed;
  merged.claimedCoupons = Array.isArray(parsed?.claimedCoupons)
    ? [...new Set(parsed.claimedCoupons.map(c => String(c || '').trim().toUpperCase()).filter(Boolean))].slice(-30)
    : [];
  merged.lastSeenNoticeVer = typeof parsed?.lastSeenNoticeVer === 'string' ? parsed.lastSeenNoticeVer : '';
  merged.seenQuickGuide = parsed?.seenQuickGuide === true || (parsed?.seenQuickGuide === undefined && !!merged.pickedStarter);
  ensureDailyReset(merged);
  const rawM = (parsed?.weaponMasteries && typeof parsed.weaponMasteries === 'object') ? parsed.weaponMasteries : {};
  const nextM = {};
  for (const cls of WEAPON_ORDER) {
    const tree = WEAPON_MARTIAL_TREES[cls] || WEAPON_MARTIAL_TREES.hwando;
    const prev = rawM[cls] || {};
    const lv = Math.max(1, Math.min(MAX_WEAPON_MASTERY_LV, Number(prev.lv || 1)));
    const xp = Math.max(0, Number(prev.xp || 0));
    const order = normalizeBoardForWeapon(prev.order, cls);
    const ext = prev.extremeId && WEAPON_EXTREMES[prev.extremeId]?.weaponCls === cls ? prev.extremeId : null;
    nextM[cls] = { lv, xp, order, extremeId: ext };
  }
  merged.weaponMasteries = nextM;

  if (!Array.isArray(merged.defenseLogs)) merged.defenseLogs = [];
  merged.defenseLogs = merged.defenseLogs.slice(0, 10);
  // v8.0 Legacy Cleanup: clear old tower raid/revenge alerts permanently
  merged.revengeQueue = [];

  merged.defenseWins = Math.max(0, Number(merged.defenseWins || 0));
  merged.defenseStreak = Math.max(0, Number(merged.defenseStreak || 0));

  // Remove deprecated fields cleanly
  delete merged.decks;
  delete merged.editingDeck;
  delete merged.stance;
  delete merged.stanceByCls;
  delete merged.subId;
  return merged;
}

export function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.weapons) && parsed.weapons.length > 0) {
        return normalizeState(parsed);
      }
    }
    return createInitialState('hwando');
  } catch {
    return createInitialState('hwando');
  }
}

let _saveLocked = false;

export function saveState(state) {
  if (_saveLocked) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch { /* ignore quota */ }
}

export function clearLocalSave() {
  _saveLocked = true;
  try {
    localStorage.removeItem(SAVE_KEY);
    const killKeys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.startsWith('moonlight_forge_') || k.startsWith('shard_tower_'))) killKeys.push(k);
    }
    for (const k of killKeys) localStorage.removeItem(k);
  } catch { /* ignore */ }
  try {
    sessionStorage.clear();
  } catch { /* ignore */ }
}

// =========================================================================
// UNIFIED SINGLE-AVATAR HELPERS (1:1 Tower · Auto-Hunt · Async Defense!)
// =========================================================================
export function getEquippedWeapon(state) {
  let w = state.weapons?.find(x => x.id === state.equippedId);
  if (!w && state.weapons?.length) {
    w = state.weapons[0];
    state.equippedId = w.id;
  }
  return w || null;
}

export function getForgeWeapon(state) {
  return state.weapons?.find(w => w.id === state.forgeTargetId) || getEquippedWeapon(state);
}

export function getActiveArmor(state, clsFallback = null) {
  const eq = getEquippedWeapon(state);
  return getValidArmor(state.armor, clsFallback || eq?.cls || 'hwando');
}

export function getActiveEnchant(state) {
  const unlocked = Array.isArray(state.unlockedEnchants) ? state.unlockedEnchants : ['gale'];
  const id = unlocked.includes(state.enchant) ? state.enchant : 'gale';
  return getValidEnchant(id);
}

export function isEnchantUnlocked(state, enchantId) {
  const enc = getValidEnchant(enchantId);
  if ((enc.unlockGold || 0) <= 0) return true;
  return Array.isArray(state.unlockedEnchants) && state.unlockedEnchants.includes(enc.id);
}

export function setAvatarEnchant(state, enchantId) {
  const enc = getValidEnchant(enchantId);
  if (!isEnchantUnlocked(state, enc.id)) return null;
  state.enchant = enc.id;
  return enc;
}

export function unlockAvatarEnchant(state, enchantId) {
  const enc = getValidEnchant(enchantId);
  if (isEnchantUnlocked(state, enc.id)) {
    state.enchant = enc.id;
    return { ok: true, already: true, enchant: enc };
  }
  const cost = enc.unlockGold || 0;
  if ((state.gold || 0) < cost) return { ok: false, reason: 'no_gold', need: cost, enchant: enc };
  state.gold -= cost;
  if (!Array.isArray(state.unlockedEnchants)) state.unlockedEnchants = ['gale'];
  if (!state.unlockedEnchants.includes(enc.id)) state.unlockedEnchants.push(enc.id);
  state.enchant = enc.id;
  return { ok: true, already: false, spent: cost, enchant: enc };
}

export function getActiveOffhand(state, cls = null) {
  const targetCls = cls || getEquippedWeapon(state)?.cls || 'hwando';
  const saved = state.offhandByCls?.[targetCls];
  return getValidOffhand(targetCls, saved);
}

export function syncBossUnlockedTomes(state) {
  const bf = Math.max(0, Number(state?.bestFloor || 0));
  const prevUnlocked = new Set(Array.isArray(state?.unlockedTalismans) ? state.unlockedTalismans : []);
  const prevBoardLen = Array.isArray(state?.rules?.board) ? state.rules.board.length : 1;
  const targetTomes = getBossUnlockedTomes(bf);
  const newlyUnlocked = targetTomes.filter(id => !prevUnlocked.has(id));
  const merged = new Set([...prevUnlocked].filter(id => !!TALISMANS[id]));
  for (const id of targetTomes) merged.add(id);
  state.unlockedTalismans = TALISMANS ? targetTomes.length ? [...merged] : [] : [];
  const cap = getUnlockedMartialSlots(bf);
  if (!state.rules) state.rules = normalizeRules();
  state.rules.board = normalizeBoard(state.rules.board, merged, cap);
  return { newlyUnlocked, newSlotCount: cap, slotExpanded: cap > prevBoardLen };
}

export function getWeaponMastery(state, cls = null) {
  const c = WEAPON_CLASSES[cls] ? cls : (getEquippedWeapon(state)?.cls || 'hwando');
  if (!state.weaponMasteries || typeof state.weaponMasteries !== 'object') {
    state.weaponMasteries = _makeDefaultWeaponMasteries();
  }
  const tree = WEAPON_MARTIAL_TREES[c] || WEAPON_MARTIAL_TREES.hwando;
  if (!state.weaponMasteries[c]) {
    state.weaponMasteries[c] = { lv: 1, xp: 0, order: [...tree.basics], extremeId: null };
  }
  const m = state.weaponMasteries[c];
  m.lv = Math.max(1, Math.min(MAX_WEAPON_MASTERY_LV, Number(m.lv || 1)));
  m.xp = Math.max(0, Number(m.xp || 0));
  m.order = normalizeBoardForWeapon(m.order, c);
  if (m.extremeId && WEAPON_EXTREMES[m.extremeId]?.weaponCls !== c) m.extremeId = null;
  return m;
}

export function grantWeaponMasteryXp(state, cls = null, xpGain = 0) {
  const c = WEAPON_CLASSES[cls] ? cls : (getEquippedWeapon(state)?.cls || 'hwando');
  const m = getWeaponMastery(state, c);
  const add = Math.max(0, Math.round(Number(xpGain || 0)));
  if (add <= 0 || m.lv >= MAX_WEAPON_MASTERY_LV) return { leveledUp: false, newLv: m.lv, xpGain: 0 };
  m.xp += add;
  let leveledUp = false;
  while (m.lv < MAX_WEAPON_MASTERY_LV) {
    const need = calcMasteryXpNeeded(m.lv);
    if (m.xp < need) break;
    m.xp -= need;
    m.lv += 1;
    leveledUp = true;
  }
  if (m.lv >= MAX_WEAPON_MASTERY_LV) m.xp = 0;
  return { leveledUp, newLv: m.lv, xpGain: add, cls: c };
}

export function upgradeWeaponMastery(state, cls = null) {
  const c = WEAPON_CLASSES[cls] ? cls : (getEquippedWeapon(state)?.cls || 'hwando');
  const m = getWeaponMastery(state, c);
  if (m.lv >= MAX_WEAPON_MASTERY_LV) return { ok: false, reason: 'max_level', newLv: m.lv };
  const cost = calcMasteryUpgradeCost(m.lv);
  if ((state.scrolls || 0) < cost.scrolls) return { ok: false, reason: 'no_scrolls', need: cost };
  if ((state.gold || 0) < cost.gold) return { ok: false, reason: 'no_gold', need: cost };
  state.scrolls -= cost.scrolls;
  state.gold -= cost.gold;
  m.lv += 1;
  m.xp = 0;
  return { ok: true, newLv: m.lv, spent: cost, cls: c };
}

export function setWeaponExtreme(state, cls = null, extremeId = null) {
  const c = WEAPON_CLASSES[cls] ? cls : (getEquippedWeapon(state)?.cls || 'hwando');
  const m = getWeaponMastery(state, c);
  const ext = WEAPON_EXTREMES[extremeId];
  if (!ext || ext.weaponCls !== c) return { ok: false, reason: 'invalid_extreme' };
  if (!isExtremeUnlocked(m.lv, state?.bestFloor || 0)) return { ok: false, reason: 'locked' };
  if (m.extremeId === ext.id) return { ok: true, already: true, cost: 0, extreme: ext };
  const cost = m.extremeId ? EXTREME_SWITCH_GOLD : 0;
  if (cost > 0 && (state.gold || 0) < cost) return { ok: false, reason: 'no_gold', need: cost };
  if (cost > 0) state.gold -= cost;
  m.extremeId = ext.id;
  return { ok: true, already: false, cost, extreme: ext };
}

export function setWeaponSkillOrder(state, cls = null, newOrder = []) {
  const c = WEAPON_CLASSES[cls] ? cls : (getEquippedWeapon(state)?.cls || 'hwando');
  const m = getWeaponMastery(state, c);
  m.order = normalizeBoardForWeapon(newOrder, c);
  if (!state.rules) state.rules = normalizeRules();
  if ((getEquippedWeapon(state)?.cls || 'hwando') === c) {
    state.rules.board = [...m.order];
  }
  return m.order;
}

export function swapWeaponSkillSlots(state, cls = null, idxA = 0, idxB = 1) {
  const c = WEAPON_CLASSES[cls] ? cls : (getEquippedWeapon(state)?.cls || 'hwando');
  const m = getWeaponMastery(state, c);
  const b = [...m.order];
  if (idxA < 0 || idxA >= b.length || idxB < 0 || idxB >= b.length || idxA === idxB) return b;
  const tmp = b[idxA];
  b[idxA] = b[idxB];
  b[idxB] = tmp;
  return setWeaponSkillOrder(state, c, b);
}

export function getActiveBoard(state) {
  const c = getEquippedWeapon(state)?.cls || 'hwando';
  const order = getWeaponMastery(state, c).order;
  if (!state.rules) state.rules = normalizeRules();
  state.rules.board = [...order];
  return order;
}

export function isTalismanUnlocked(state, id) {
  const t = TALISMANS[id];
  if (!t) return false;
  if (BASIC_TOME_ORDER.includes(id) || t.isBasic) return true;
  if ((state?.bestFloor || 0) >= (t.bossFloor || 999)) return true;
  return Array.isArray(state?.unlockedTalismans) && state.unlockedTalismans.includes(t.id);
}

export function setOccupiedThrone(state, tower = 1, zoneFloor = 10, nowMs = Date.now()) {
  const tw = Number(tower || 1) >= 2 ? 2 : 1;
  const fl = Math.max(10, Math.min(MAX_TOWER_DOM_FLOOR, Math.ceil(Number(zoneFloor || 10) / 10) * 10));
  const changed = state.occupiedTower !== tw || state.occupiedZoneFloor !== fl;
  state.occupiedTower = tw;
  state.occupiedZoneFloor = fl;
  state.occupiedSinceAt = changed ? nowMs : (state.occupiedSinceAt || nowMs);
  if (tw === 1 && fl > (state.dominatedFloor || 0)) state.dominatedFloor = fl;
  if (tw === 1 && fl >= 100) state.tower1Cleared100 = true;
  return { tower: tw, zoneFloor: fl, changed };
}

export function setAscensionMind(state, mindId) {
  const m = ASCENSION_MINDS[mindId] || ASCENSION_MINDS.mind_sword;
  state.ascensionMind = m.id;
  return m;
}

export function performSoftAscension(state, nowMs = Date.now()) {
  const curTier = Math.max(0, Math.floor(Number(state.ascensionTier || 0)));
  if (curTier >= MAX_ASCENSION_TIER) {
    return { ok: false, reason: 'max_ascension', reqFloor: 0 };
  }
  const reqFloor = getNextAscensionReqFloor(curTier);
  const canAscend = (Number(state.bestFloor || 0) >= reqFloor)
    || (curTier === 0 && !!(state.tower1Cleared100 || (state.occupiedTower === 1 && state.occupiedZoneFloor >= 100)));
  if (!canAscend) return { ok: false, reason: 'not_cleared_req', reqFloor };
  const w = getEquippedWeapon(state);
  const nextTier = curTier + 1;
  if (!Array.isArray(state.hallOfFame)) state.hallOfFame = [];
  state.hallOfFame.unshift({
    tier: nextTier,
    nick: state.avatarName || '달빛 검객',
    weaponName: w ? getWeaponDisplayName(w) : '환도',
    weaponCls: w?.cls || 'hwando',
    weaponLv: w?.lv || 0,
    board: [...getActiveBoard(state)],
    at: nowMs,
  });
  state.hallOfFame = state.hallOfFame.slice(0, 12);
  // Unlock next 100F Realm Ascension (+15% ATK/HP per 100F realm, max 10 tiers!)
  state.ascensionTier = nextTier;
  state.activeTower = 2;
  state.autoClimbWallFloor = 0;
  if (curTier === 0) {
    state.occupiedTower = 2;
    state.occupiedZoneFloor = 0;
    state.occupiedSinceAt = 0;
  }
  return { ok: true, tier: nextTier, bonusPct: nextTier * 15, nextReqFloor: getNextAscensionReqFloor(nextTier) };
}

export function unlockTalisman(state, id) {
  const t = TALISMANS[id];
  if (!t) return { ok: false, reason: 'invalid' };
  if (isTalismanUnlocked(state, t.id)) return { ok: true, already: true, talisman: t };
  return { ok: false, reason: 'boss_locked', bossFloor: t.bossFloor || 5, talisman: t };
}

export function setAvatarBoard(state, board) {
  const c = getEquippedWeapon(state)?.cls || 'hwando';
  return setWeaponSkillOrder(state, c, board);
}

export function swapBoardSlots(state, idxA, idxB) {
  const c = getEquippedWeapon(state)?.cls || 'hwando';
  return swapWeaponSkillSlots(state, c, idxA, idxB);
}

export function equipTalismanInSlot(state, slotIdx, talismanId) {
  if (!TALISMANS[talismanId] || !isTalismanUnlocked(state, talismanId)) return { ok: false, reason: 'locked' };
  const b = [...getActiveBoard(state)];
  if (b.length === 0) return { ok: false, reason: 'no_slots' };
  const targetIdx = Math.max(0, Math.min(b.length - 1, Number(slotIdx || 0)));
  const existingIdx = b.indexOf(talismanId);
  if (existingIdx >= 0) {
    if (existingIdx === targetIdx) return { ok: true, swapped: false, board: b, slotIdx: targetIdx };
    const prev = b[targetIdx];
    b[targetIdx] = talismanId;
    b[existingIdx] = prev;
    return { ok: true, swapped: true, board: setAvatarBoard(state, b), slotIdx: targetIdx };
  }
  b[targetIdx] = talismanId;
  return { ok: true, swapped: false, board: setAvatarBoard(state, b), slotIdx: targetIdx };
}

export function getAvatarLoadout(state) {
  const weapon = getEquippedWeapon(state);
  const cls = weapon?.cls || 'hwando';
  const armor = getActiveArmor(state, cls);
  const enchant = getActiveEnchant(state);
  const offhand = getActiveOffhand(state, cls);
  const mastery = getWeaponMastery(state, cls);
  const rules = normalizeRules(state.rules);
  rules.board = [...mastery.order];
  state.armor = armor.id;
  state.enchant = enchant.id;
  state.rules = rules;
  return { weapon, armor, enchant, offhand, mastery, rules, board: rules.board };
}

export function equipWeapon(state, weaponId) {
  if (isWeaponDispatched(state, weaponId)) return null;
  const w = state.weapons?.find(x => x.id === weaponId);
  if (!w) return null;
  state.equippedId = w.id;
  state.forgeTargetId = w.id;
  return getAvatarLoadout(state);
}

export function setAvatarArmor(state, armorId) {
  const arm = getValidArmor(armorId);
  state.armor = arm.id;
  return arm;
}

export function setAvatarOffhand(state, offhandId, clsOverride = null) {
  const cls = clsOverride || getForgeWeapon(state)?.cls || getEquippedWeapon(state)?.cls || 'hwando';
  const valid = getValidOffhand(cls, offhandId);
  if (!state.offhandByCls) state.offhandByCls = { hwando: 'shield', dagger: 'dual' };
  if (cls === 'hwando' || cls === 'dagger') state.offhandByCls[cls] = valid.id;
  return valid;
}

export function setAvatarRules(state, newRules) {
  state.rules = normalizeRules(newRules);
  return state.rules;
}

export function isWeaponEquipped(state, weaponId) {
  return state.equippedId === weaponId;
}

export function getAvatarThemeColor(state) {
  const found = AVATAR_THEMES.find(t => t.id === state?.avatarTheme);
  return found ? found.col : '#2dd4bf';
}

export function getLiveBestWeapon(state, filterCls = null) {
  if (!state.weapons || state.weapons.length === 0) return null;
  const pool = filterCls ? state.weapons.filter(w => w.cls === filterCls) : state.weapons;
  if (!pool.length) return null;
  return [...pool].sort((a, b) => ((b.lv || 0) - (a.lv || 0)) || ((b.pureStars || 0) - (a.pureStars || 0)))[0];
}

export function getHeroKeyForWeapon(w, offhandId = null) {
  const cls = w?.cls || 'hwando';
  const lv = w?.lv || 0;
  if (cls === 'bow')    return 'hero_ranger';
  if (cls === 'dagger') return 'hero_sniper';
  if (cls === 'staff')  return lv >= 10 ? 'hero_star_emperor' : 'hero_sorcerer';
  if (cls === 'hwando') return offhandId === 'shield' ? 'hero_paladin' : (lv >= 10 ? 'hero_blade_dancer' : 'hero_base');
  return lv >= 10 ? 'hero_blade_dancer' : 'hero_berserker';
}

export function getActiveHeroKey(state) {
  const lo = getAvatarLoadout(state);
  return getHeroKeyForWeapon(lo.weapon, lo.offhand.id);
}

// =========================================================================
// v8.1 DAILY RESET · CHARM SYNTHESIS · SPARE WEAPON SOUL DISPATCH
// =========================================================================
export function getLocalDayKey(now = Date.now()) {
  const d = new Date(now);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function ensureDailyReset(state, now = Date.now()) {
  if (!state) return false;
  const today = getLocalDayKey(now);
  if (state.dailyResetDay === today) return false;
  state.dailyResetDay = today;
  state.dailyRankerWins = 0;
  state.dailyRankClaimed = false;
  state.dungeonKeys = Math.max(Number(state.dungeonKeys || 0), DAILY_DUNGEON_KEY_CAP);
  state.dungeonDailyFree = { scrolls: DAILY_DUNGEON_FREE_PER_ID, charm: DAILY_DUNGEON_FREE_PER_ID, gold: DAILY_DUNGEON_FREE_PER_ID };
  state.dailyQuestProg = { dq_enhance: 0, dq_ranker: 0, dq_dungeon: 0, dq_dispatch: 0 };
  state.dailyQuestClaimed = {};
  state.dailyAllClearClaimed = false;
  state.dailyAdClaims = 0;
  return true;
}

export function getDungeonFreeLeft(state, dungeonId) {
  const id = (dungeonId === 'charm' || dungeonId === 'gold') ? dungeonId : 'scrolls';
  if (!state) return 0;
  if (!state.dungeonDailyFree || typeof state.dungeonDailyFree !== 'object') {
    state.dungeonDailyFree = { scrolls: DAILY_DUNGEON_FREE_PER_ID, charm: DAILY_DUNGEON_FREE_PER_ID, gold: DAILY_DUNGEON_FREE_PER_ID };
  }
  return Math.max(0, Number(state.dungeonDailyFree[id] ?? 0));
}

export function consumeDungeonEntry(state, dungeonId) {
  const id = (dungeonId === 'charm' || dungeonId === 'gold') ? dungeonId : 'scrolls';
  const free = getDungeonFreeLeft(state, id);
  if (free >= 1) {
    state.dungeonDailyFree[id] = free - 1;
    return { ok: true, usedFree: true, freeLeft: state.dungeonDailyFree[id], keysLeft: Number(state.dungeonKeys || 0) };
  }
  const keys = Math.max(0, Number(state?.dungeonKeys || 0));
  if (keys >= 1) {
    state.dungeonKeys = keys - 1;
    return { ok: true, usedFree: false, freeLeft: 0, keysLeft: state.dungeonKeys };
  }
  return { ok: false, usedFree: false, freeLeft: 0, keysLeft: 0 };
}

export function craftCharmFromShards(state) {
  const have = Math.max(0, Number(state?.charmShards || 0));
  if (have < CHARM_SHARDS_PER_CHARM) {
    return { ok: false, reason: 'no_shards', need: CHARM_SHARDS_PER_CHARM, have };
  }
  state.charmShards = have - CHARM_SHARDS_PER_CHARM;
  state.elixirs = (state.elixirs || 0) + 1;
  return { ok: true, elixirs: state.elixirs, charmShards: state.charmShards };
}

export function isWeaponDispatched(state, weaponId) {
  return Array.isArray(state?.dispatches) && state.dispatches.some(d => d.weaponId === weaponId);
}

export function startWeaponDispatch(state, weaponId, tierId = 'short', now = Date.now()) {
  const tier = DISPATCH_TIERS[tierId];
  if (!tier) return { ok: false, reason: 'invalid_tier' };
  if (!Array.isArray(state.dispatches)) state.dispatches = [];
  if (state.dispatches.length >= MAX_DISPATCH_SLOTS) return { ok: false, reason: 'slots_full' };
  if (state.equippedId === weaponId) return { ok: false, reason: 'equipped' };
  if (isWeaponDispatched(state, weaponId)) return { ok: false, reason: 'already_dispatched' };
  const w = state.weapons?.find(x => x.id === weaponId);
  if (!w) return { ok: false, reason: 'no_weapon' };
  const entry = {
    id: `disp_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    weaponId: w.id,
    weaponCls: w.cls,
    weaponLv: w.lv || 0,
    tierId: tier.id,
    startedAt: now,
    endsAt: now + tier.durSec * 1000,
  };
  state.dispatches.push(entry);
  if (state.forgeTargetId === w.id) state.forgeTargetId = state.equippedId;
  return { ok: true, dispatch: entry };
}

export function claimWeaponDispatch(state, dispatchId, now = Date.now()) {
  if (!Array.isArray(state.dispatches)) return { ok: false, reason: 'not_found' };
  const idx = state.dispatches.findIndex(d => d.id === dispatchId);
  if (idx < 0) return { ok: false, reason: 'not_found' };
  const d = state.dispatches[idx];
  if (now < d.endsAt) return { ok: false, reason: 'in_progress', remainMs: d.endsAt - now };
  state.dispatches.splice(idx, 1);
  const w = state.weapons?.find(x => x.id === d.weaponId);
  const cls = w?.cls || d.weaponCls || 'hwando';
  const lv = w ? (w.lv || 0) : (d.weaponLv || 0);
  const greatPct = calcDispatchGreatChance(d.tierId, lv);
  const isGreat = (Math.random() * 100) < greatPct;
  const reward = calcDispatchReward(d.tierId, lv, isGreat);
  state.gold = (state.gold || 0) + reward.gold;
  state.stones = (state.stones || 0) + reward.stones;
  state.scrolls = (state.scrolls || 0) + reward.scrolls;
  state.charmShards = (state.charmShards || 0) + reward.charmShards;
  if (reward.dungeonKeys > 0) state.dungeonKeys = (state.dungeonKeys || 0) + reward.dungeonKeys;
  const mRes = grantWeaponMasteryXp(state, cls, reward.masteryXp);
  return { ok: true, dispatch: d, cls, lv, reward, masteryRes: mRes };
}

// =========================================================================
// v8.2 DAILY QUESTS · ACHIEVEMENTS · FAIR REWARDED SUPPLY & 1,100 KRW AD-FREE
// =========================================================================
function _applyRewardBundle(state, rew) {
  if (!rew) return;
  if (rew.gold) state.gold = (state.gold || 0) + rew.gold;
  if (rew.stones) state.stones = (state.stones || 0) + rew.stones;
  if (rew.scrolls) state.scrolls = (state.scrolls || 0) + rew.scrolls;
  if (rew.charmShards) state.charmShards = (state.charmShards || 0) + rew.charmShards;
  if (rew.elixirs) state.elixirs = (state.elixirs || 0) + rew.elixirs;
  if (rew.dungeonKeys) state.dungeonKeys = (state.dungeonKeys || 0) + rew.dungeonKeys;
  if (rew.tickets) state.tickets = (state.tickets || 0) + rew.tickets;
  if (rew.ticketShards) state.ticketShards = (state.ticketShards || 0) + rew.ticketShards;
}

export function incrementDailyQuest(state, questId, delta = 1, now = Date.now()) {
  ensureDailyReset(state, now);
  if (!state.dailyQuestProg || typeof state.dailyQuestProg !== 'object') {
    state.dailyQuestProg = { dq_enhance: 0, dq_ranker: 0, dq_dungeon: 0, dq_dispatch: 0 };
  }
  state.dailyQuestProg[questId] = Math.max(0, Number(state.dailyQuestProg[questId] || 0) + Math.max(1, Number(delta || 1)));
  return state.dailyQuestProg[questId];
}

export function claimDailyQuest(state, questId, now = Date.now()) {
  ensureDailyReset(state, now);
  const q = DAILY_QUESTS.find(x => x.id === questId);
  if (!q) return { ok: false, reason: 'invalid' };
  if (!state.dailyQuestClaimed) state.dailyQuestClaimed = {};
  if (state.dailyQuestClaimed[q.id]) return { ok: false, reason: 'already_claimed' };
  const prog = Number(state.dailyQuestProg?.[q.id] || 0);
  if (prog < q.target) return { ok: false, reason: 'incomplete', prog, target: q.target };
  state.dailyQuestClaimed[q.id] = true;
  _applyRewardBundle(state, q.reward);
  return { ok: true, quest: q, reward: q.reward };
}

export function claimDailyAllClear(state, now = Date.now()) {
  ensureDailyReset(state, now);
  if (state.dailyAllClearClaimed) return { ok: false, reason: 'already_claimed' };
  const doneCount = DAILY_QUESTS.filter(q => Number(state.dailyQuestProg?.[q.id] || 0) >= q.target).length;
  if (doneCount < DAILY_QUESTS.length) return { ok: false, reason: 'incomplete', doneCount, total: DAILY_QUESTS.length };
  state.dailyAllClearClaimed = true;
  _applyRewardBundle(state, DAILY_ALL_CLEAR_REWARD);
  return { ok: true, reward: DAILY_ALL_CLEAR_REWARD };
}

export function getAchievementProgress(state, ach) {
  if (!state || !ach) return 0;
  if (ach.metric === 'maxEnhanceEver') {
    const maxW = (state.weapons || []).reduce((mx, w) => Math.max(mx, Number(w.lv || 0)), 0);
    return Math.max(Number(state.maxEnhanceEver || 0), maxW);
  }
  if (ach.metric === 'maxPureStars') {
    return (state.weapons || []).reduce((mx, w) => Math.max(mx, Number(w.pureStars || 0)), 0);
  }
  if (ach.metric === 'bestFloor') {
    return Math.max(0, Number(state.bestFloor || 0));
  }
  if (ach.metric === 'extremeCount') {
    const wm = state.weaponMasteries || {};
    return Object.values(wm).filter(m => !!(m && m.extremeId)).length;
  }
  return 0;
}

export function claimAchievement(state, achId) {
  const ach = ACHIEVEMENTS.find(x => x.id === achId);
  if (!ach) return { ok: false, reason: 'invalid' };
  if (!state.claimedAchievements) state.claimedAchievements = {};
  if (state.claimedAchievements[ach.id]) return { ok: false, reason: 'already_claimed' };
  const prog = getAchievementProgress(state, ach);
  if (prog < ach.target) return { ok: false, reason: 'incomplete', prog, target: ach.target };
  state.claimedAchievements[ach.id] = true;
  _applyRewardBundle(state, ach.reward);
  return { ok: true, ach, reward: ach.reward };
}

export function countClaimableQuestsAndAch(state, now = Date.now()) {
  ensureDailyReset(state, now);
  let count = 0;
  let dailyDone = 0;
  for (const q of DAILY_QUESTS) {
    const ok = Number(state.dailyQuestProg?.[q.id] || 0) >= q.target;
    if (ok) dailyDone += 1;
    if (ok && !state.dailyQuestClaimed?.[q.id]) count += 1;
  }
  if (dailyDone >= DAILY_QUESTS.length && !state.dailyAllClearClaimed) count += 1;
  for (const a of ACHIEVEMENTS) {
    if (!state.claimedAchievements?.[a.id] && getAchievementProgress(state, a) >= a.target) count += 1;
  }
  return count;
}

export function claimRewardedAdSupply(state, now = Date.now()) {
  ensureDailyReset(state, now);
  const used = Number(state.dailyAdClaims || 0);
  if (used >= REWARDED_AD_DAILY_CAP) return { ok: false, reason: 'cap_reached', used, cap: REWARDED_AD_DAILY_CAP };
  state.dailyAdClaims = used + 1;
  _applyRewardBundle(state, REWARDED_AD_REWARD);
  const fullBonus = (state.dailyAdClaims === REWARDED_AD_DAILY_CAP);
  if (fullBonus && REWARDED_AD_FULL_BONUS) {
    _applyRewardBundle(state, REWARDED_AD_FULL_BONUS);
  }
  return {
    ok: true,
    used: state.dailyAdClaims,
    cap: REWARDED_AD_DAILY_CAP,
    instant: !!state.adFree,
    reward: REWARDED_AD_REWARD,
    fullBonus,
    bonusReward: fullBonus ? REWARDED_AD_FULL_BONUS : null,
  };
}

export function upgradeForgeTool(state, kind) {
  const tiers = kind === 'hammer' ? HAMMER_TIERS : (kind === 'anvil' ? ANVIL_TIERS : null);
  if (!tiers || !state) return { ok: false, reason: 'invalid' };
  const key = kind === 'hammer' ? 'hammerLv' : 'anvilLv';
  const curLv = Math.max(1, Math.min(tiers.length, Math.floor(Number(state[key] || 1))));
  if (curLv >= tiers.length) return { ok: false, reason: 'max_level', curLv };
  const next = tiers[curLv]; // 0-indexed so tiers[curLv] is lv = curLv + 1
  const bestFl = Math.max(0, Number(state.bestFloor || 0));
  if (bestFl < next.reqFloor) return { ok: false, reason: 'floor_locked', reqFloor: next.reqFloor, bestFloor: bestFl, tier: next };
  if ((state.gold || 0) < next.gold) return { ok: false, reason: 'no_gold', needGold: next.gold, tier: next };
  if ((state.stones || 0) < next.stones) return { ok: false, reason: 'no_stones', needStones: next.stones, tier: next };
  state.gold -= next.gold;
  state.stones -= next.stones;
  state[key] = next.lv;
  return { ok: true, kind, prevLv: curLv, newLv: next.lv, tier: next };
}

export function canUpgradeAnyForgeTool(state) {
  if (!state) return false;
  const bestFl = Math.max(0, Number(state.bestFloor || 0));
  const check = (tiers, cur) => {
    if (cur >= tiers.length) return false;
    const nxt = tiers[cur];
    return bestFl >= nxt.reqFloor && (state.gold || 0) >= nxt.gold && (state.stones || 0) >= nxt.stones;
  };
  return check(HAMMER_TIERS, Math.max(1, Number(state.hammerLv || 1)))
    || check(ANVIL_TIERS, Math.max(1, Number(state.anvilLv || 1)));
}

export function craftTicketFromShards(state) {
  const have = Math.max(0, Math.floor(Number(state?.ticketShards || 0)));
  if (have < TICKET_SHARDS_PER_TICKET) {
    return { ok: false, reason: 'not_enough_shards', have, need: TICKET_SHARDS_PER_TICKET };
  }
  state.ticketShards = have - TICKET_SHARDS_PER_TICKET;
  state.tickets = Math.max(0, Math.floor(Number(state.tickets || 0))) + 1;
  return { ok: true, tickets: state.tickets, ticketShards: state.ticketShards };
}

export function redeemTicketPack(state, packId) {
  const pack = BETA_TICKET_PACKS.find(p => p.id === packId);
  if (!pack) return { ok: false, reason: 'invalid' };
  if (!Array.isArray(state.purchasedPacks)) state.purchasedPacks = [];
  if (pack.oneTime) {
    if (pack.grantsAdFree && state.adFreeOwned) return { ok: false, reason: 'already_owned', pack };
    if (pack.grantsClimbPass && state.climbPassOwned) return { ok: false, reason: 'already_owned', pack };
    if (state.purchasedPacks.includes(pack.id)) return { ok: false, reason: 'already_owned', pack };
  }
  const have = Math.max(0, Math.floor(Number(state.tickets || 0)));
  if (have < pack.costTickets) return { ok: false, reason: 'no_tickets', need: pack.costTickets, have };
  state.tickets = have - pack.costTickets;
  if (pack.oneTime && !state.purchasedPacks.includes(pack.id)) state.purchasedPacks.push(pack.id);
  if (pack.grantsAdFree) {
    state.adFreeOwned = true;
    state.adFree = true;
  }
  if (pack.grantsClimbPass) {
    state.climbPassOwned = true;
  }
  _applyRewardBundle(state, pack.reward);
  return { ok: true, pack, reward: pack.reward, ticketsLeft: state.tickets };
}

export function applyVerifiedIapPurchase(state, tierId, serverRes) {
  if (!state || !serverRes?.ok) return { ok: false, reason: 'invalid_receipt' };
  const totalTickets = Math.max(0, Math.floor(Number(serverRes.total_tickets || 0)));
  const bonusTickets = Math.max(0, Math.floor(Number(serverRes.bonus_tickets || 0)));
  const priceKrw = Math.max(0, Math.floor(Number(serverRes.price_krw || 0)));
  const totalPatronKrw = Math.max(0, Math.floor(Number(serverRes.total_patron_krw || 0)));
  if (totalTickets <= 0) return { ok: false, reason: 'zero_tickets' };
  state.tickets = Math.max(0, Math.floor(Number(state.tickets || 0))) + totalTickets;
  state.patronSpentKrw = Math.max(Number(state.patronSpentKrw || 0) + priceKrw, totalPatronKrw);
  if (!state.iapFirstBought || typeof state.iapFirstBought !== 'object') state.iapFirstBought = {};
  const prodKey = serverRes.product_id || tierId;
  if (prodKey) state.iapFirstBought[prodKey] = true;
  return {
    ok: true,
    totalTickets,
    bonusTickets,
    isFirstPurchase: !!serverRes.is_first_purchase,
    ticketsNow: state.tickets,
    patronSpentKrw: state.patronSpentKrw,
  };
}

export function syncIapSummaryFromServer(state, summary) {
  if (!state || !summary?.ok) return false;
  let changed = false;
  const srvPatron = Math.max(0, Math.floor(Number(summary.total_patron_krw || 0)));
  if (srvPatron > Number(state.patronSpentKrw || 0)) {
    state.patronSpentKrw = srvPatron;
    changed = true;
  }
  if (Array.isArray(summary.bought_products) && summary.bought_products.length > 0) {
    if (!state.iapFirstBought || typeof state.iapFirstBought !== 'object') state.iapFirstBought = {};
    for (const pid of summary.bought_products) {
      if (pid && !state.iapFirstBought[pid]) {
        state.iapFirstBought[pid] = true;
        changed = true;
      }
    }
  }
  return changed;
}

export function claimClimbPassMilestone(state, floor) {
  if (!state || !state.climbPassOwned) return { ok: false, reason: 'not_owned' };
  const fl = Number(floor || 0);
  const m = CLIMB_PASS_MILESTONES.find(x => x.floor === fl);
  if (!m) return { ok: false, reason: 'invalid' };
  if (Number(state.bestFloor || 0) < m.floor) return { ok: false, reason: 'floor_locked', reqFloor: m.floor };
  if (!state.climbPassClaimed || typeof state.climbPassClaimed !== 'object') state.climbPassClaimed = {};
  if (state.climbPassClaimed[m.floor]) return { ok: false, reason: 'already_claimed' };
  state.climbPassClaimed[m.floor] = true;
  _applyRewardBundle(state, m.reward);
  return { ok: true, milestone: m, reward: m.reward };
}

export function countClaimableClimbPass(state) {
  if (!state || !state.climbPassOwned) return 0;
  const bf = Number(state.bestFloor || 0);
  return CLIMB_PASS_MILESTONES.filter(m => bf >= m.floor && !state.climbPassClaimed?.[m.floor]).length;
}

export function getBlackMarketView(state, now = Date.now()) {
  const cyc = getBlackMarketCycleInfo(now);
  const patron = getPatronBonus(state?.patronSpentKrw || 0);
  if (!state.blackMarket || typeof state.blackMarket !== 'object') {
    state.blackMarket = { cycleKey: cyc.cycleKey, refreshCount: 0, bought: {} };
  }
  if (state.blackMarket.cycleKey !== cyc.cycleKey) {
    state.blackMarket.cycleKey = cyc.cycleKey;
    state.blackMarket.refreshCount = 0;
    state.blackMarket.bought = {};
  }
  const stock = buildBlackMarketStock(state.bestFloor || 1, cyc.cycleKey, state.blackMarket.refreshCount || 0, patron.bmDiscPct || 0);
  const freeLeft = Math.max(0, (patron.freeBmRefresh || 0) - (state.blackMarket.refreshCount || 0));
  return {
    ...stock,
    remMs: cyc.remMs,
    refreshCount: state.blackMarket.refreshCount || 0,
    maxRefresh: BLACK_MARKET_MAX_REFRESH + (patron.freeBmRefresh || 0),
    effectiveRefreshCost: freeLeft > 0 ? 0 : stock.refreshGoldCost,
    bought: state.blackMarket.bought || {},
  };
}

export function buyBlackMarketItem(state, slotIdx, now = Date.now()) {
  const view = getBlackMarketView(state, now);
  const item = view.items.find(x => x.slot === Number(slotIdx));
  if (!item) return { ok: false, reason: 'invalid' };
  const buyKey = `${view.refreshIdx}_${item.slot}`;
  if (view.bought[buyKey]) return { ok: false, reason: 'sold_out', item };
  if ((state.gold || 0) < item.goldCost) return { ok: false, reason: 'no_gold', need: item.goldCost, have: state.gold || 0 };
  state.gold -= item.goldCost;
  state.blackMarket.bought[buyKey] = true;
  let craftedWeapon = null;
  if (item.kind === 'weapon') {
    craftedWeapon = makeWeapon(item.weaponCls, item.weaponLv, item.weaponPureStars || 0, null, 0, item.bmPerkId || null);
    if (!Array.isArray(state.weapons)) state.weapons = [];
    state.weapons.push(craftedWeapon);
  } else if (item.reward) {
    _applyRewardBundle(state, item.reward);
  }
  return { ok: true, item, craftedWeapon, reward: item.reward || null };
}

export function refreshBlackMarket(state, now = Date.now()) {
  const view = getBlackMarketView(state, now);
  if (view.refreshCount >= view.maxRefresh) {
    return { ok: false, reason: 'max_refresh', maxRefresh: view.maxRefresh };
  }
  const cost = view.effectiveRefreshCost;
  if ((state.gold || 0) < cost) {
    return { ok: false, reason: 'no_gold', need: cost, have: state.gold || 0 };
  }
  state.gold -= cost;
  state.blackMarket.refreshCount = view.refreshCount + 1;
  return { ok: true, refreshCount: state.blackMarket.refreshCount, cost };
}

export function purchaseFairSupportPack(state) {
  if (!Array.isArray(state.purchasedPacks)) state.purchasedPacks = [];
  if (state.purchasedPacks.includes(FAIR_SUPPORT_PACK.id)) {
    state.adFree = true;
    return { ok: false, reason: 'already_owned', adFree: true };
  }
  state.purchasedPacks.push(FAIR_SUPPORT_PACK.id);
  state.adFree = true;
  _applyRewardBundle(state, FAIR_SUPPORT_PACK.reward);
  return { ok: true, adFree: true, pack: FAIR_SUPPORT_PACK, reward: FAIR_SUPPORT_PACK.reward };
}

// =========================================================================
// v9.3 🏅 PIONEER RANK REWARD · 🏆 DAILY RANK REWARD · ☁️ CLOUD BACKUP · 📋 MF83 SAVE CODE
// =========================================================================
export function claimPioneerReward(state) {
  if (!state) return { ok: false, reason: 'invalid' };
  const meta = getPioneerRewardMeta(state.pioneerTier);
  if (!meta) return { ok: false, reason: 'not_pioneer' };
  if (state.pioneerClaimed) return { ok: false, reason: 'already_claimed' };
  state.pioneerClaimed = true;
  _applyRewardBundle(state, meta.reward);
  return { ok: true, tier: meta.tier, title: meta.title, reward: meta.reward };
}

export function claimDailyRankReward(state, rank = 99, now = Date.now()) {
  if (!state) return { ok: false, reason: 'invalid' };
  ensureDailyReset(state, now);
  if (state.dailyRankClaimed) return { ok: false, reason: 'already_claimed' };
  const tier = getDailyRankReward(rank);
  state.dailyRankClaimed = true;
  _applyRewardBundle(state, tier.reward);
  return { ok: true, rank, tier, reward: tier.reward };
}

export function applyCouponReward(state, code, title, reward) {
  if (!state || !code || !reward || typeof reward !== 'object') return { ok: false, reason: 'invalid' };
  const normCode = String(code).trim().toUpperCase();
  if (!Array.isArray(state.claimedCoupons)) state.claimedCoupons = [];
  if (state.claimedCoupons.includes(normCode)) return { ok: false, reason: 'already_claimed' };
  state.claimedCoupons.push(normCode);
  _applyRewardBundle(state, reward);
  return { ok: true, code: normCode, title: title || '🎁 쿠폰 보상', reward };
}

function _fnv1aHex(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function _toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function _fromBase64Url(b64u) {
  const pad = b64u.length % 4 === 0 ? '' : '='.repeat(4 - (b64u.length % 4));
  const b64 = b64u.replace(/-/g, '+').replace(/_/g, '/') + pad;
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function claimAccountLinkReward(state) {
  if (!state || state.accountLinkedRewardClaimed) return { ok: false, reason: 'already_claimed' };
  state.accountLinkedRewardClaimed = true;
  state.charmShards = (state.charmShards || 0) + 3;
  state.scrolls = (state.scrolls || 0) + 2;
  return { ok: true, charmShards: 3, scrolls: 2 };
}

export function buildCompactBackupPayload(state) {
  if (!state) return null;
  return {
    v: 83,
    savedAt: Date.now(),
    pickedStarter: !!state.pickedStarter,
    avatarName: state.avatarName || '달빛 검객',
    avatarTheme: state.avatarTheme || 'teal',
    gold: Math.max(0, Math.round(Number(state.gold || 0))),
    stones: Math.max(0, Math.round(Number(state.stones || 0))),
    elixirs: Math.max(0, Math.round(Number(state.elixirs || 0))),
    charmShards: Math.max(0, Math.round(Number(state.charmShards || 0))),
    tickets: Math.max(0, Math.floor(Number(state.tickets || 0))),
    ticketShards: Math.max(0, Math.floor(Number(state.ticketShards || 0))),
    patronSpentKrw: Math.max(0, Math.floor(Number(state.patronSpentKrw || 0))),
    iapFirstBought: (state.iapFirstBought && typeof state.iapFirstBought === 'object') ? { ...state.iapFirstBought } : {},
    climbPassOwned: !!state.climbPassOwned,
    climbPassClaimed: state.climbPassClaimed || {},
    adFreeOwned: !!state.adFreeOwned,
    scrolls: Math.max(0, Math.round(Number(state.scrolls || 0))),
    dungeonKeys: Math.max(0, Math.round(Number(state.dungeonKeys || 0))),
    dailyResetDay: state.dailyResetDay || '',
    dailyRankerWins: Math.max(0, Number(state.dailyRankerWins || 0)),
    dailyAdClaims: Math.max(0, Number(state.dailyAdClaims || 0)),
    adFree: !!state.adFree,
    purchasedPacks: Array.isArray(state.purchasedPacks) ? [...state.purchasedPacks] : [],
    pioneerTier: state.pioneerTier || 'none',
    pioneerClaimed: !!state.pioneerClaimed,
    accountLinkedRewardClaimed: !!state.accountLinkedRewardClaimed,
    claimedCoupons: Array.isArray(state.claimedCoupons) ? [...state.claimedCoupons].slice(-30) : [],
    weapons: Array.isArray(state.weapons) ? state.weapons.slice(0, 40).map(w => ({
      id: w.id, cls: w.cls, lv: w.lv, pureStars: w.pureStars || 0, bmPerk: w.bmPerk || null, cracked: !!w.cracked,
      divineGauge: Math.max(0, Number(w.divineGauge || 0)), divineLeft: Math.max(0, Number(w.divineLeft || 0)),
    })) : [],
    equippedId: state.equippedId,
    forgeTargetId: state.forgeTargetId,
    weaponMasteries: state.weaponMasteries || {},
    bestFloor: Math.max(0, Number(state.bestFloor || 0)),
    dominatedFloor: Math.max(0, Number(state.dominatedFloor || 0)),
    activeTower: Number(state.activeTower || 1),
    occupiedTower: Number(state.occupiedTower || 1),
    occupiedZoneFloor: Math.max(0, Number(state.occupiedZoneFloor || 0)),
    occupiedSinceAt: Number(state.occupiedSinceAt || 0),
    ascensionTier: Math.max(0, Number(state.ascensionTier || 0)),
    tower1Cleared100: !!state.tower1Cleared100,
    ascensionMind: state.ascensionMind || 'mind_sword',
    maxEnhanceEver: Math.max(0, Number(state.maxEnhanceEver || 0)),
    shatterCount: Math.max(0, Number(state.shatterCount || 0)),
    pity: Number(state.pity || 0),
    ember: Number(state.ember || 0),
    hammerLv: Math.max(1, Number(state.hammerLv || 1)),
    anvilLv: Math.max(1, Number(state.anvilLv || 1)),
    dungeonBestStage: state.dungeonBestStage || { scrolls: 0, charm: 0, gold: 0 },
    dispatches: Array.isArray(state.dispatches) ? state.dispatches.slice(0, MAX_DISPATCH_SLOTS) : [],
    dailyQuestProg: state.dailyQuestProg || {},
    dailyQuestClaimed: state.dailyQuestClaimed || {},
    dailyAllClearClaimed: !!state.dailyAllClearClaimed,
    claimedAchievements: state.claimedAchievements || {},
    duelWins: Number(state.duelWins || 0),
    duelLosses: Number(state.duelLosses || 0),
    beatenRivals: state.beatenRivals || {},
    onboard: state.onboard || { enhanced: true, hunted: true, dueled: true, claimed: true },
  };
}

export function exportSaveCode(state) {
  const payload = buildCompactBackupPayload(state);
  const json = JSON.stringify(payload);
  const b64u = _toBase64Url(json);
  const sum = _fnv1aHex(b64u);
  return `MF83:${sum}:${b64u}`;
}

export function decodeSaveCode(codeStr) {
  try {
    const clean = String(codeStr || '').trim().replace(/\s+/g, '');
    const parts = clean.split(':');
    if (parts.length !== 3 || parts[0] !== 'MF83') return { ok: false, reason: 'invalid_format' };
    const [, sum, b64u] = parts;
    if (_fnv1aHex(b64u) !== sum.toLowerCase()) return { ok: false, reason: 'checksum_mismatch' };
    const json = _fromBase64Url(b64u);
    const parsed = JSON.parse(json);
    if (!parsed || !Array.isArray(parsed.weapons) || parsed.weapons.length === 0) {
      return { ok: false, reason: 'invalid_payload' };
    }
    return { ok: true, payload: parsed };
  } catch {
    return { ok: false, reason: 'parse_error' };
  }
}

export function applyRestoredState(targetState, rawBackup) {
  if (!targetState || !rawBackup || !Array.isArray(rawBackup.weapons) || rawBackup.weapons.length === 0) {
    return { ok: false, reason: 'invalid_backup' };
  }
  const normalized = normalizeState({ ...rawBackup, version: 8 });
  for (const k of Object.keys(targetState)) delete targetState[k];
  Object.assign(targetState, normalized);
  saveState(targetState);
  return { ok: true, savedAt: Number(rawBackup.savedAt || Date.now()), weaponCount: targetState.weapons.length };
}
