/**
 * balance.js — 《모루의 탑 : 달빛 대장간》 v3.4 SINGLE SOURCE OF TRUTH
 *
 * Certified by 2,800+ Match Monte-Carlo Simulator (scratch/sim_v34_armor_enchant.mjs):
 * - ZERO Artificial Armor Rock-Paper-Scissors! Pure Albion-style Structural Traits:
 *   · 🦺 중갑 (47.3%): High HP/DR + CC Resistance (-25%) + Regen (slow moveSpd 88%)
 *   · 💨 경갑 (52.7%): High MoveSpd (122%) + Attack Speed + Rule ① Cooldown (-18%) + Stamina
 *   · ✨ 도포 (50.0%): High ATK + Armor Pen (+22%) + Ult Charge (+19%) + Late Surge
 * - 6 Functional Unlockable Armor Enchants (Shared 1 Slot · 46.7% ~ 52.3% Parity · Zero Grind!):
 *   🍃 질풍(무료) · 🛡️ 철갑 · ❄️ 빙결 · 🔥 가시 · 🩸 흡혈 · ⚡ 신벌
 * - All 5 Weapons within 45.3% ~ 56.8% parity across +0, +6, +12, +18 (Golden 9.2s ~ 10.5s TTK)!
 */

export const BALANCE_VERSION = 'v9.15.0-moonlight-voucher-blackmarket';
export const OPEN_BETA_FREE_AD = false;
export const TICKET_SHARDS_PER_TICKET = 10;
export const BLACK_MARKET_PERIOD_MS = 6 * 3600 * 1000;
export const BLACK_MARKET_MAX_REFRESH = 2;
export const MAX_V1_FLOOR = 1000;
export const MAX_TOWER_DOM_FLOOR = 100;
export const MAX_ASCENSION_TIER = 10;
export const ZONE_THRONE_FLOORS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

export const TOWER_REALMS = [
  { idx: 1,  minF: 1,   maxF: 100,  icon: '🏯', name: '달빛 초입', col: '#5eead4' },
  { idx: 2,  minF: 101, maxF: 200,  icon: '🔥', name: '홍염 성곽', col: '#fb923c' },
  { idx: 3,  minF: 201, maxF: 300,  icon: '🐉', name: '청룡 심연', col: '#38bdf8' },
  { idx: 4,  minF: 301, maxF: 400,  icon: '⚡', name: '천뢰 회랑', col: '#fde047' },
  { idx: 5,  minF: 401, maxF: 500,  icon: '❄️', name: '백설 설산', col: '#93c5fd' },
  { idx: 6,  minF: 501, maxF: 600,  icon: '🩸', name: '혈월 누각', col: '#fb7185' },
  { idx: 7,  minF: 601, maxF: 700,  icon: '🌙', name: '태극 성전', col: '#c084fc' },
  { idx: 8,  minF: 701, maxF: 800,  icon: '🌌', name: '성좌 회랑', col: '#a78bfa' },
  { idx: 9,  minF: 801, maxF: 900,  icon: '👑', name: '제천 궁궐', col: '#fbbf24' },
  { idx: 10, minF: 901, maxF: 1000, icon: '✨', name: '천명 옥좌', col: '#fef08a' },
];

export function getTowerRealm(floor = 1) {
  const f = Math.max(1, Math.min(MAX_V1_FLOOR, Number(floor || 1)));
  const idx = Math.min(TOWER_REALMS.length - 1, Math.floor((f - 1) / 100));
  return TOWER_REALMS[idx] || TOWER_REALMS[0];
}

export function getNextAscensionReqFloor(ascensionTier = 0) {
  const tier = Math.max(0, Math.min(MAX_ASCENSION_TIER, Number(ascensionTier || 0)));
  if (tier >= MAX_ASCENSION_TIER) return 0;
  return (tier + 1) * 100;
}
export const MAX_RAW_BONUS = 6;
export const RAW_STAT_PCT_PER = 3;
export const RAW_CRIT_PCT_PER = 1.0;
export const ELIXIR_SHOP_GOLD = 3500;
export const CHARM_SHARDS_PER_CHARM = 5;
export const DAILY_RANKER_REWARD_CAP = 10;
export const DAILY_DUNGEON_KEY_CAP = 3;
export const DAILY_DUNGEON_FREE_PER_ID = 2;
export const MAX_DISPATCH_SLOTS = 3;
export const SHATTER_SALVAGE_RATES = { phoenixPct: 18, elixirPct: 27, scrapPct: 55 };

/**
 * v8.1 🔥 깡강화(Raw Tap) Prestige Badge:
 * - pureStars 1..3 -> 🔥명품
 * - pureStars 4..6 -> ⚡신작
 */
export function getRawPrestigeBadge(pureStars = 0) {
  const ps = Math.max(0, Math.min(MAX_RAW_BONUS, Number(pureStars || 0)));
  if (ps >= 4) {
    return { tier: 'masterwork', label: '⚡신작', short: '신작', icon: '⚡', col: '#fef08a', bg: 'rgba(124,45,18,0.92)', border: '#facc15', stars: ps };
  }
  if (ps >= 1) {
    return { tier: 'fine', label: '🔥명품', short: '명품', icon: '🔥', col: '#fdba74', bg: 'rgba(124,45,18,0.78)', border: '#fb923c', stars: ps };
  }
  return null;
}

// =========================================================================
// v8.1 🏯 SECRET BOSS DUNGEONS (1인 단독 토벌전 1~10단 · duel.js 1:1 엔진 공용!)
// =========================================================================
export const DUNGEON_ORDER = ['scrolls', 'charm', 'gold'];

export const DUNGEON_DEFS = {
  scrolls: {
    id: 'scrolls',
    icon: '📜',
    name: '수련의 전당',
    subtitle: '무공 수련서 & 개별 마스터리 XP 특화',
    col: '#5eead4',
    bossNick: '수련 검성',
    bossCls: 'hwando',
    bossArmor: 'light',
    bossOffhand: 'shield',
    bossBoard: ['sw_yeon', 'sw_baldo', 'sw_heul'],
    bossExtreme: 'ext_sw_moon',
    rewardHint: '📜 수련서 + 마스터리 XP',
  },
  charm: {
    id: 'charm',
    icon: '🧿',
    name: '호신부 비경',
    subtitle: '희소 🧿 호신부 조각 핵심 파밍처',
    col: '#a78bfa',
    bossNick: '청옥 도사',
    bossCls: 'staff',
    bossArmor: 'robe',
    bossOffhand: 'twohand',
    bossBoard: ['st_frost', 'st_ward', 'st_fire'],
    bossExtreme: 'ext_st_freeze',
    rewardHint: '🧿 호신부 조각 + 수련서',
  },
  gold: {
    id: 'gold',
    icon: '🪙',
    name: '황금 도깨비굴',
    subtitle: '대량 강화 골드 & 강화석 수급처',
    col: '#fde047',
    bossNick: '황금 도깨비왕',
    bossCls: 'sword',
    bossArmor: 'heavy',
    bossOffhand: 'twohand',
    bossBoard: ['bl_gihap', 'bl_pagap', 'bl_naeryeo'],
    bossExtreme: 'ext_bl_pacheon',
    rewardHint: '🪙 대량 골드 + 🪨 강화석',
  },
};

export function buildDungeonBossRival(dungeonId = 'scrolls', stage = 1) {
  const def = DUNGEON_DEFS[dungeonId] || DUNGEON_DEFS.scrolls;
  const st = Math.max(1, Math.min(10, Math.round(Number(stage || 1))));
  const lv = Math.min(20, Math.max(1, st * 2 - 1));
  const pureStars = st >= 6 ? Math.min(getUnlockedRawSlots(lv), Math.floor((st - 4) / 2)) : 0;
  const masteryLv = Math.min(20, 1 + st * 2);
  const extremeId = st >= 5 ? def.bossExtreme : null;

  let reward;
  if (def.id === 'scrolls') {
    reward = {
      scrolls: 3 + st,
      charmShards: st >= 5 ? 1 : 0,
      gold: Math.round(1100 * (1.62 ** (st - 1))),
      stones: 4 + st * 2,
      masteryXp: 80 + st * 45,
    };
  } else if (def.id === 'charm') {
    reward = {
      scrolls: 2 + Math.floor(st / 3),
      charmShards: 2 + Math.ceil(st * 0.7),
      gold: Math.round(900 * (1.58 ** (st - 1))),
      stones: 3 + st,
      masteryXp: 50 + st * 24,
    };
  } else {
    reward = {
      scrolls: 2,
      charmShards: st >= 7 ? 1 : 0,
      gold: Math.round(4000 * (1.72 ** (st - 1))),
      stones: 8 + st * 4,
      masteryXp: 45 + st * 20,
    };
  }

  return {
    id: `dungeon_${def.id}_s${st}`,
    isDungeon: true,
    dungeonId: def.id,
    dungeonName: def.name,
    dungeonIcon: def.icon,
    stage: st,
    tower: 1,
    floor: st * 10,
    zoneRange: `${def.name} ${st}단`,
    nick: `${def.bossNick} (${st}단)`,
    title: `${def.icon} ${def.name} ${st}단 수호 보스`,
    weapon: { cls: def.bossCls, lv, pureStars },
    armor: def.bossArmor,
    enchant: 'aegis',
    offhand: def.bossOffhand,
    masteryLv,
    extremeId,
    rules: {
      r1Cond: 'self_hp_low',
      r1Act: 'spirit_heal',
      r2Cond: 'stam_ready',
      r3Move: 'balanced',
      board: [...def.bossBoard],
    },
    bountyGold: reward.gold,
    bountyStones: reward.stones,
    reward,
  };
}

// =========================================================================
// v8.1 🧭 SPARE WEAPON SOUL DISPATCH (여분 무기 탐험 · 개별 마스터리 육성!)
// =========================================================================
export const DISPATCH_ORDER = ['short', 'mid', 'long'];

export const DISPATCH_TIERS = {
  short: {
    id: 'short',
    label: '10분 정찰',
    icon: '⚡',
    durSec: 600,
    baseGreatPct: 15,
    baseMasteryXp: 45,
    baseScrolls: 1,
    baseShards: 0,
    baseGold: 320,
    baseStones: 2,
    greatShardBonus: 1,
    greatKeyChance: 0,
    desc: '빠른 숙련 수련 · 대성공 시 호신부 조각+1',
  },
  mid: {
    id: 'mid',
    label: '1시간 토벌',
    icon: '🧭',
    durSec: 3600,
    baseGreatPct: 20,
    baseMasteryXp: 160,
    baseScrolls: 2,
    baseShards: 1,
    baseGold: 1350,
    baseStones: 5,
    greatShardBonus: 1,
    greatKeyChance: 0.35,
    desc: '숙련 +160XP · 호신부 조각+1 확정',
  },
  long: {
    id: 'long',
    label: '4시간 원정',
    icon: '🌌',
    durSec: 14400,
    baseGreatPct: 25,
    baseMasteryXp: 480,
    baseScrolls: 4,
    baseShards: 2,
    baseGold: 4600,
    baseStones: 12,
    greatShardBonus: 2,
    greatKeyChance: 1.0,
    desc: '대량 숙련 +480XP · 조각+2 · 대성공 시 열쇠+1!',
  },
};

export function calcDispatchGreatChance(tierId = 'short', weaponLv = 0) {
  const t = DISPATCH_TIERS[tierId] || DISPATCH_TIERS.short;
  const lv = Math.max(0, Number(weaponLv || 0));
  return Math.min(65, Math.round(t.baseGreatPct + lv * 2));
}

export function calcDispatchReward(tierId = 'short', weaponLv = 0, isGreat = false) {
  const t = DISPATCH_TIERS[tierId] || DISPATCH_TIERS.short;
  const lv = Math.max(0, Number(weaponLv || 0));
  const lvMult = 1 + lv * 0.14;
  const gMult = isGreat ? 1.6 : 1.0;
  const masteryXp = Math.round(t.baseMasteryXp * (1 + lv * 0.08) * gMult);
  const scrolls = Math.max(1, Math.round(t.baseScrolls * (isGreat ? 1.5 : 1.0)));
  const charmShards = t.baseShards + (isGreat ? t.greatShardBonus : 0);
  const gold = Math.round(t.baseGold * lvMult * gMult);
  const stones = Math.max(1, Math.round(t.baseStones * (1 + lv * 0.06) * gMult));
  const dungeonKeys = (isGreat && t.greatKeyChance >= 1.0) ? 1 : 0;
  return { masteryXp, scrolls, charmShards, gold, stones, dungeonKeys, isGreat: !!isGreat };
}

// =========================================================================
// v8.2 🌱 SINGLE-SERVER CATCH-UP · 📋 DAILY QUESTS · 🏅 ACHIEVEMENTS · 📺 FAIR 1,100 KRW AD-FREE
// =========================================================================
export const CATCHUP_MAX_FLOOR = 40;
export const CATCHUP_BONUS_PCT = 50;

export function getCatchupBonus(bestFloor = 0) {
  const bf = Math.max(0, Number(bestFloor || 0));
  const active = bf < CATCHUP_MAX_FLOOR;
  return {
    active,
    pct: active ? CATCHUP_BONUS_PCT : 0,
    goldMult: active ? (1 + CATCHUP_BONUS_PCT / 100) : 1.0,
    xpMult: active ? (1 + CATCHUP_BONUS_PCT / 100) : 1.0,
    maxFloor: CATCHUP_MAX_FLOOR,
  };
}

export const DAILY_QUESTS = [
  { id: 'dq_enhance',  icon: '🔨', label: '대장간 강화 3회 시도',       target: 3, reward: { gold: 800, stones: 5, scrolls: 0, charmShards: 1 } },
  { id: 'dq_ranker',   icon: '🏆', label: '1:1 랭커전 1회 승리',       target: 1, reward: { gold: 600, stones: 3, scrolls: 1, charmShards: 1 } },
  { id: 'dq_dungeon',  icon: '🏯', label: '비급 던전 1회 완료(토벌/소탕)', target: 1, reward: { gold: 600, stones: 4, scrolls: 1, charmShards: 1 } },
  { id: 'dq_dispatch', icon: '🧭', label: '여분 무기 탐험 1회 파견',    target: 1, reward: { gold: 500, stones: 3, scrolls: 1, charmShards: 0 } },
];

export const DAILY_ALL_CLEAR_REWARD = {
  gold: 1500,
  stones: 8,
  scrolls: 2,
  charmShards: 3,
};

export const ACHIEVEMENTS = [
  { id: 'ach_enh_10',       icon: '🔥', label: '첫 +10강 돌파',          desc: '무기 +10강 이상 달성',             metric: 'maxEnhanceEver', target: 10, reward: { gold: 2500,  stones: 10, scrolls: 1, charmShards: 2 } },
  { id: 'ach_enh_15',       icon: '⚔️', label: '첫 +15강 장인',          desc: '무기 +15강 이상 달성',             metric: 'maxEnhanceEver', target: 15, reward: { gold: 15000, stones: 25, scrolls: 3, charmShards: 4 } },
  { id: 'ach_enh_20',       icon: '👑', label: '전설의 +20강',           desc: '무기 +20강 이상 달성',             metric: 'maxEnhanceEver', target: 20, reward: { gold: 80000, stones: 50, scrolls: 5, charmShards: 5 } },
  { id: 'ach_fine_1',       icon: '🔥', label: '첫 명품 깡강 제작',       desc: '깡강 각인 1성 이상(🔥명품) 보유',  metric: 'maxPureStars',   target: 1,  reward: { gold: 4000,  stones: 12, scrolls: 2, charmShards: 3 } },
  { id: 'ach_masterwork_4', icon: '⚡', label: '첫 신작(4성) 각성',       desc: '깡강 각인 4성 이상(⚡신작) 보유',  metric: 'maxPureStars',   target: 4,  reward: { gold: 30000, stones: 30, scrolls: 4, charmShards: 5 } },
  { id: 'ach_floor_10',     icon: '🗼', label: '10F 첫 돌파',            desc: '탑 등반 10층 이상 클리어',          metric: 'bestFloor',      target: 10, reward: { gold: 1500,  stones: 8,  scrolls: 2, charmShards: 2 } },
  { id: 'ach_floor_40',     icon: '🔥', label: '40F 극의 관문 돌파',      desc: '탑 등반 40층 이상 클리어',          metric: 'bestFloor',      target: 40, reward: { gold: 18000, stones: 20, scrolls: 3, charmShards: 4 } },
  { id: 'ach_extreme_1',    icon: '⚡', label: '첫 극의 개방',           desc: '무기 극의 분기 1종 이상 선택',       metric: 'extremeCount',   target: 1,  reward: { gold: 6000,  stones: 15, scrolls: 2, charmShards: 3 } },
];

// v9.20.0: Master Monetization Mode Switch
//   false = Phase 1 Individual Developer ONE Store Launch (100% Free App + Opt-In AdMob Rewarded Ads · ZERO KRW IAP buttons -> 0% Rejection!)
//   true  = Phase 2 Sole Proprietor Conversion (Activates 4-Tier dalbit_crest_* ONE Store IAP + Patron Mileage + Server Receipt RPC)
export const IAP_LIVE_ENABLED = false;

export const REWARDED_AD_DAILY_CAP = 4;
export const REWARDED_AD_REWARD = { dungeonKeys: 1, stones: 10, scrolls: 1 };
export const REWARDED_AD_FULL_BONUS = { ticketShards: 1, scrolls: 1 };

export const FAIR_SUPPORT_PACK = {
  id: 'support_beta_ticket',
  name: '🌙 달빛 대장장이 보급팩',
  priceKrw: 0,
  priceLabel: '✦ 달빛 증표 1개',
  desc: '달빛 증표 1개로 즉시 교환! 🪨강화석 35개 · 📜수련서 3개 · 🪙6,000G!',
  reward: { stones: 35, scrolls: 3, gold: 6000 },
};

// v9.15.0: 👑 Permanent Non-P2W Spender Mileage Safety Net (0% PvP Stats · Lifetime Comfort & Prestige!)
export const PATRON_TIERS = [
  { tier: 1, reqKrw: 1500,  badge: '🌙', title: '달빛 후원자 I',   freeBmRefresh: 1, forgeGoldDisc: 0,    bmDiscPct: 0,  extraDispatch: 0, offlineHrs: 8,  desc: '영구 [🌙후원자] 배지 · 암시장 무료 갱신 +1회' },
  { tier: 2, reqKrw: 5500,  badge: '✨', title: '달빛 장인 II',    freeBmRefresh: 1, forgeGoldDisc: 0.05, bmDiscPct: 0,  extraDispatch: 0, offlineHrs: 12, desc: '오프라인 수급 12시간 · 강화 골드 영구 -5%' },
  { tier: 3, reqKrw: 15000, badge: '🔥', title: '성좌 후원자 III', freeBmRefresh: 1, forgeGoldDisc: 0.05, bmDiscPct: 0,  extraDispatch: 1, offlineHrs: 12, desc: '무기 탐험 슬롯 +1칸(4칸) · 황금 모루 오라' },
  { tier: 4, reqKrw: 33000, badge: '👑', title: '천명 후원 장인',  freeBmRefresh: 1, forgeGoldDisc: 0.05, bmDiscPct: 10, extraDispatch: 1, offlineHrs: 16, desc: '암시장 전품목 영구 -10% · 오프라인 16시간 · 👑칭호' },
];

export function getPatronBonus(spentKrw = 0) {
  const sp = Math.max(0, Number(spentKrw || 0));
  let cur = { tier: 0, reqKrw: 0, badge: '', title: '일반 대장장이', freeBmRefresh: 0, forgeGoldDisc: 0, bmDiscPct: 0, extraDispatch: 0, offlineHrs: 8, desc: '첫 결제(1,500원)부터 영구 편의·명예 혜택 개방!' };
  let next = PATRON_TIERS[0];
  for (let i = 0; i < PATRON_TIERS.length; i++) {
    if (sp >= PATRON_TIERS[i].reqKrw) {
      cur = PATRON_TIERS[i];
      next = PATRON_TIERS[i + 1] || null;
    }
  }
  return { ...cur, spentKrw: sp, next };
}

// v9.15.0: 🏮 4 Exclusive Black Market Weapon Perks (PvE/Forge Utility ONLY — Zero 1:1 PvP P2W!)
export const BLACK_MARKET_PERK_ORDER = ['greed', 'swift', 'ember', 'leech'];
export const BLACK_MARKET_PERKS = {
  greed: { id: 'greed', icon: '🪙', label: '탐욕 각인', short: '사냥골드+12%', huntGoldMult: 1.12, desc: '장착 시 자동사냥 골드 +12%' },
  swift: { id: 'swift', icon: '⚡', label: '질풍 각인', short: '사냥공속+8%',  huntSpdMult: 1.08,  desc: '장착 시 자동사냥 공속 +8%' },
  ember: { id: 'ember', icon: '🔥', label: '불씨 각인', short: '원혼+20%',     emberMult: 1.20,    desc: '파괴 시 원혼 게이지 충전 +20%' },
  leech: { id: 'leech', icon: '🩸', label: '생기 각인', short: '처치회복5%',   huntKillHealPct: 0.05, desc: '자동사냥 적 처치 시 체력 5% 회복' },
};

export function getBlackMarketPerk(perkId) {
  return perkId && BLACK_MARKET_PERKS[perkId] ? BLACK_MARKET_PERKS[perkId] : null;
}

// v9.19.0: Moonlight Crest (달빛 증표) 4-Tier Price Ladder (ONE Store / Google Play Consumable SKUs · 0% Gacha!)
export const VOUCHER_IAP_TIERS = [
  { id: 'iap_v1',  sku: 'dalbit_crest_1500',  priceKrw: 1500,  priceLabel: '1,500원',  tickets: 1,  firstBonus: 1, badge: '첫구매 1+1', name: '달빛 증표 1개',   desc: '첫 결제 시 +1개 보너스 (총 2개)!' },
  { id: 'iap_v4',  sku: 'dalbit_crest_5500',  priceKrw: 5500,  priceLabel: '5,500원',  tickets: 4,  firstBonus: 1, badge: '+9% · 추천', name: '달빛 증표 4개',   desc: '✨ 광고 영구 제거(4개) 딱 맞춤!' },
  { id: 'iap_v12', sku: 'dalbit_crest_15000', priceKrw: 15000, priceLabel: '15,000원', tickets: 12, firstBonus: 2, badge: '+20% · BEST', name: '달빛 증표 12개', desc: '🏯 등반 패스(7개)+광고제거(4개)+1개!' },
  { id: 'iap_v28', sku: 'dalbit_crest_33000', priceKrw: 33000, priceLabel: '33,000원', tickets: 28, firstBonus: 4, badge: '+27% · 장인', name: '달빛 증표 28개', desc: '열혈 장인용 대용량 보너스!' },
];

// v9.15.0: Moonlight Voucher Exchange Shop (100% deterministic · includes Ad-Free 4t & Climb Pass 7t!)
export const BETA_TICKET_STARTER_GRANT = 3;
export const BETA_TICKET_PACKS = [
  {
    id: 'ticket_supply_1',
    icon: '🌙',
    name: '달빛 보급팩',
    costTickets: 1,
    desc: '강화·수련 즉시 보급!',
    reward: { stones: 50, scrolls: 4, dungeonKeys: 1 },
  },
  {
    id: 'ticket_charm_2',
    icon: '🧿',
    name: '호신부 수호팩',
    costTickets: 2,
    desc: '고강화 파괴 방지 호신부 + 강화석!',
    reward: { elixirs: 2, stones: 40, scrolls: 3 },
  },
  {
    id: 'ticket_master_3',
    icon: '👑',
    name: '장인 특전팩',
    costTickets: 3,
    desc: '상위 랭커 추천! 호신부 3장 + 수련·열쇠 풀세트!',
    reward: { elixirs: 3, scrolls: 8, dungeonKeys: 4 },
  },
  {
    id: 'ticket_adfree_4',
    icon: '✨',
    name: '광고 영구 제거권',
    costTickets: 4,
    oneTime: true,
    grantsAdFree: true,
    desc: '일일 무료 보급을 광고 시청 없이 평생 1탭 즉시 수령! (무과금도 조각 모아 해금 가능!)',
    reward: { elixirs: 1, stones: 30 },
  },
  {
    id: 'ticket_climb_pass_7',
    icon: '🏯',
    name: '등반 성장 패스 (10~1,000F)',
    costTickets: 7,
    oneTime: true,
    grantsClimbPass: true,
    desc: '10F~1,000F 10단계 돌파마다 호신부·수련서·증표 조각 대량 영구 해금!',
    reward: { elixirs: 2, scrolls: 6 },
  },
];

// v9.15.0: 10-Stage Climb Growth Pass Milestones (Unlocked permanently with 🎟️ 7 vouchers)
export const CLIMB_PASS_MILESTONES = [
  { floor: 10,   reward: { elixirs: 1, stones: 25,  scrolls: 3 } },
  { floor: 30,   reward: { elixirs: 1, stones: 40,  scrolls: 4 } },
  { floor: 50,   reward: { elixirs: 2, stones: 60,  scrolls: 5,  ticketShards: 3 } },
  { floor: 100,  reward: { elixirs: 2, stones: 80,  scrolls: 8,  ticketShards: 5 } },
  { floor: 200,  reward: { elixirs: 3, stones: 100, scrolls: 10, ticketShards: 5 } },
  { floor: 300,  reward: { elixirs: 3, stones: 120, scrolls: 12, ticketShards: 7 } },
  { floor: 500,  reward: { elixirs: 4, stones: 160, scrolls: 15, ticketShards: 10 } },
  { floor: 700,  reward: { elixirs: 5, stones: 200, scrolls: 18, ticketShards: 10 } },
  { floor: 900,  reward: { elixirs: 6, stones: 250, scrolls: 22, ticketShards: 10 } },
  { floor: 1000, reward: { elixirs: 8, stones: 350, scrolls: 30, tickets: 2 } },
];

// v9.15.0: 🏮 Moonlight Black Market (6-hour rotating gold sink scaled to player's bestFloor!)
function _bmHash(seed) {
  let h = 2166136261;
  const s = String(seed);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}

export function getBlackMarketCycleInfo(now = Date.now()) {
  const idx = Math.floor(Number(now || Date.now()) / BLACK_MARKET_PERIOD_MS);
  const nextAt = (idx + 1) * BLACK_MARKET_PERIOD_MS;
  return {
    cycleKey: `bm_${idx}`,
    remMs: Math.max(0, nextAt - Number(now || Date.now())),
  };
}

export function buildBlackMarketStock(bestFloor = 1, cycleKey = 'bm_0', refreshIdx = 0, patronDiscPct = 0) {
  const bf = Math.max(1, Math.min(MAX_V1_FLOOR, Number(bestFloor || 1)));
  // Anchored to ~6 clears of player's active hunt bracket so 10F rookies & 1,000F veterans BOTH feel a real gold sink!
  const clearG = calcFloorClearGold(Math.max(5, bf), 0, 0);
  const unitG = Math.max(900, Math.round(clearG * 6));
  const discs = [10, 15, 20, 25, 30, 35, 40];
  const pickDisc = (slot) => discs[Math.floor(_bmHash(`${cycleKey}_${refreshIdx}_d_${slot}`) * discs.length)];
  const pDisc = Math.max(0, Math.min(20, Number(patronDiscPct || 0)));
  const applyDisc = (raw, disc) => Math.max(100, Math.round((raw * (100 - Math.min(55, disc + pDisc)) / 100) / 10) * 10);

  // Slot 0: 🧿 Charm Shards bundle (2..4)
  const d0 = pickDisc(0);
  const csQty = bf >= 80 ? 4 : (bf >= 30 ? 3 : 2);
  const item0 = {
    slot: 0, kind: 'reward', icon: '🧿', name: `호신부 조각 ×${csQty}`,
    desc: '5조각 → 파괴방지 호신부 1장 합성',
    discountPct: d0, goldCost: applyDisc(unitG * 1.15, d0),
    reward: { charmShards: csQty },
  };

  // Slot 1: Scrolls or Stones mega-pack
  const d1 = pickDisc(1);
  const isScroll = _bmHash(`${cycleKey}_${refreshIdx}_k1`) < 0.55;
  const scQty = bf >= 100 ? 7 : (bf >= 40 ? 5 : 3);
  const stQty = bf >= 100 ? 55 : (bf >= 40 ? 40 : 25);
  const item1 = isScroll
    ? {
      slot: 1, kind: 'reward', icon: '📜', name: `무공 수련서 ×${scQty}`,
      desc: '무기 마스터리 돌파 특가 묶음',
      discountPct: d1, goldCost: applyDisc(unitG * 0.9, d1),
      reward: { scrolls: scQty },
    }
    : {
      slot: 1, kind: 'reward', icon: '🪨', name: `강화석 상자 ×${stQty}`,
      desc: '대량 강화용 특가 강화석',
      discountPct: d1, goldCost: applyDisc(unitG * 0.8, d1),
      reward: { stones: stQty },
    };

  // Slot 2: 🏮 Exclusive Black Market Special-Perk Weapon (+6/+8/+11 명품 · PvE/Forge Utility Perk · 0% PvP P2W!)
  const d2 = pickDisc(2);
  const wCls = WEAPON_ORDER[Math.floor(_bmHash(`${cycleKey}_${refreshIdx}_wc`) * WEAPON_ORDER.length)] || 'hwando';
  const bmPerkId = BLACK_MARKET_PERK_ORDER[Math.floor(_bmHash(`${cycleKey}_${refreshIdx}_pk`) * BLACK_MARKET_PERK_ORDER.length)] || 'greed';
  const perk = BLACK_MARKET_PERKS[bmPerkId];
  const wLv = bf >= 90 ? 11 : (bf >= 30 ? 8 : 6);
  const wPure = wLv >= 11 ? 1 : 0;
  const wLabel = WEAPON_CLASSES[wCls]?.label || '쾌검';
  const wIcon = WEAPON_CLASSES[wCls]?.icon || '🗡️';
  const item2 = {
    slot: 2, kind: 'weapon', icon: perk.icon,
    name: `+${wLv} ${wIcon}${wLabel} [${perk.label}]${wPure ? ' 🔥명품' : ''}`,
    desc: `암시장 특제(${perk.desc})${wPure ? ' · 🔥깡강+1 계승/전설제물 가능!' : ' · 실전 사냥 또는 제물 활용!'}`,
    discountPct: d2, goldCost: applyDisc(unitG * 1.9, d2),
    weaponCls: wCls, weaponLv: wLv, weaponPureStars: wPure, bmPerkId,
  };

  // Slot 3: 🧩 Rare Moonlight Voucher Shard ×1 (Gold -> 1,500 KRW Voucher bridge! Capped 1/cycle-refresh!)
  const d3 = Math.min(30, pickDisc(3));
  const item3 = {
    slot: 3, kind: 'reward', icon: '◈', isCrestShard: true, name: '달빛 증표 조각 ×1',
    desc: `10조각 → 달빛 증표 1개! (광고제거·등반패스 해금용)`,
    discountPct: d3, goldCost: applyDisc(unitG * 2.6, d3),
    reward: { ticketShards: 1 },
    isRare: true,
  };

  return {
    cycleKey,
    refreshIdx,
    refreshGoldCost: Math.max(500, Math.round((unitG * 0.75) / 10) * 10),
    items: [item0, item1, item2, item3],
  };
}

// =========================================================================
// v9.3 📊 100% TRANSPARENT LIVE PROBABILITY TABLE · 🏅 PIONEER RANK REWARDS · 🏆 DAILY RANK REWARDS
// =========================================================================
export const PIONEER_RANK_REWARDS = {
  pioneer_top3: {
    tier: 'pioneer_top3',
    badge: '👑',
    title: '👑 전설 개척자 (베타 TOP 3)',
    desc: '초기 베타(v7.7.0) 최상위 1~3위 감사 선물! 영구 👑 칭호 + 🧿 호신부 5장 · 📜 수련서 12개 · 🪨 강화석 80개 · 🪙 15,000G',
    reward: { elixirs: 5, scrolls: 12, stones: 80, gold: 15000 },
  },
  pioneer_top10: {
    tier: 'pioneer_top10',
    badge: '🏅',
    title: '🏅 영웅 개척자 (베타 TOP 10)',
    desc: '초기 베타(v7.7.0) 상위 4~10위 감사 선물! 영구 🏅 칭호 + 🧿 호신부 3장 · 📜 수련서 8개 · 🪨 강화석 50개 · 🪙 10,000G',
    reward: { elixirs: 3, scrolls: 8, stones: 50, gold: 10000 },
  },
  pioneer_s1: {
    tier: 'pioneer_s1',
    badge: '🎖️',
    title: '🎖️ 개척자 1기',
    desc: '초기 베타(v7.7.0)에 참여해 주신 모든 개척자 감사 선물! 영구 🎖️ 칭호 + 🧿 호신부 2장 · 📜 수련서 5개 · 🪨 강화석 30개 · 🪙 5,000G',
    reward: { elixirs: 2, scrolls: 5, stones: 30, gold: 5000 },
  },
};

export const PIONEER_REWARD = PIONEER_RANK_REWARDS.pioneer_s1;

export function getPioneerRewardMeta(tier = 'none') {
  return PIONEER_RANK_REWARDS[tier] || null;
}

export const PIONEER_HALL_OF_FAME = [
  { rank: 1, nick: '서약', record: '+16강 · 281F', tier: 'pioneer_top3' },
  { rank: 2, nick: '이스', record: '+15강 · 1,239F', tier: 'pioneer_top3' },
  { rank: 3, nick: '노네임', record: '+15강 · 522F', tier: 'pioneer_top3' },
  { rank: 4, nick: '꼬미', record: '+11강', tier: 'pioneer_top10' },
  { rank: 5, nick: '대장장이_5e6d', record: '+10강 · 10F', tier: 'pioneer_top10' },
];

// v9.14.2 Current Open-Beta Season Fallback Snapshot (used only when offline; online pulls live Seoul DB rankings!)
export const LIVE_HALL_OF_FAME_FALLBACK = [
  { rank: 1, nick: '활',        cls: 'bow',    lv: 80, pureStars: 6, bestFloor: 1000 },
  { rank: 2, nick: '서약',      cls: 'staff',  lv: 50, pureStars: 6, bestFloor: 1000 },
  { rank: 3, nick: '달빛 검객', cls: 'hwando', lv: 22, pureStars: 6, bestFloor: 26 },
  { rank: 4, nick: 'Lee',       cls: 'bow',    lv: 17, pureStars: 4, bestFloor: 99 },
  { rank: 5, nick: '노네임',    cls: 'hwando', lv: 16, pureStars: 4, bestFloor: 99 },
];

// v9.15.0 Fair Narrow Gap (<= 2x between #1 and unranked participation so everyone has a real shot via enhancing!)
export const DAILY_RANK_REWARD_TIERS = [
  { maxRank: 1,        id: 'rank_1',   icon: '👑', label: '1위 천하제일',  reward: { ticketShards: 4, charmShards: 4, scrolls: 4, stones: 30, gold: 8000 } },
  { maxRank: 3,        id: 'rank_3',   icon: '🥈', label: '2~3위 TOP 3',   reward: { ticketShards: 3, charmShards: 3, scrolls: 3, stones: 22, gold: 5000 } },
  { maxRank: 10,       id: 'rank_10',  icon: '🥉', label: '4~10위 TOP 10', reward: { ticketShards: 3, charmShards: 2, scrolls: 2, stones: 15, gold: 3000 } },
  { maxRank: 30,       id: 'rank_30',  icon: '⚔️', label: '11~30위 상위권', reward: { ticketShards: 2, charmShards: 1, scrolls: 1, stones: 10, gold: 1500 } },
  { maxRank: Infinity, id: 'rank_all', icon: '🌱', label: '참여 보상',      reward: { ticketShards: 2, charmShards: 0, scrolls: 1, stones: 6,  gold: 800 } },
];

export function getDailyRankReward(rank = 99) {
  const rk = Math.max(1, Math.round(Number(rank || 99)));
  return DAILY_RANK_REWARD_TIERS.find(t => rk <= t.maxRank) || DAILY_RANK_REWARD_TIERS[DAILY_RANK_REWARD_TIERS.length - 1];
}

// =========================================================================
// v9.3.5 🥊 RANKER DUEL SPARRING NPCs & SMART MATCHMAKING (+1 ~ +18)
// Ensures every player (+0 rookie to +18 veteran) has winnable opponents
// interspersed alongside live server players so daily 10/10 rewards work!
// =========================================================================
const _SPARRING_SPECS = [
  // 입문 대련 허수아비 (+1 ~ +5)
  { id: 'sp_hwando_1',  nick: '🥊 수련 목인',   cls: 'hwando', lv: 1,  pureStars: 0, masteryLv: 1,  title: '도장 입문 허수아비',   board: ['sw_yeon', 'sw_baldo', 'sw_heul'], extremeId: null },
  { id: 'sp_sword_2',   nick: '🥊 짚단 대도병', cls: 'sword',  lv: 2,  pureStars: 0, masteryLv: 1,  title: '도장 초급 대련병',     board: ['bl_gihap', 'bl_pagap', 'bl_naeryeo'], extremeId: null },
  { id: 'sp_dagger_3',  nick: '🥊 도장 장창병', cls: 'dagger', lv: 3,  pureStars: 0, masteryLv: 2,  title: '도장 수련 장창병',     board: ['sp_doljin', 'sp_yeonhwan', 'sp_hoijeon'], extremeId: null },
  { id: 'sp_bow_4',     nick: '🥊 과녁 각궁수', cls: 'bow',    lv: 4,  pureStars: 0, masteryLv: 2,  title: '활터 수련 각궁수',     board: ['bw_soksa', 'bw_gwan', 'bw_backstep'], extremeId: null },
  { id: 'sp_staff_5',   nick: '🥊 초급 부적사', cls: 'staff',  lv: 5,  pureStars: 0, masteryLv: 3,  title: '서당 수련 도술사',     board: ['st_fire', 'st_frost', 'st_ward'], extremeId: null },
  // 중급 수련 무사 (+7 ~ +11)
  { id: 'sp_hwando_7',  nick: '🤖 청운 쾌검사', cls: 'hwando', lv: 7,  pureStars: 0, masteryLv: 4,  title: '중급 대련 무사',       board: ['sw_yeon', 'sw_baldo', 'sw_heul'], extremeId: null },
  { id: 'sp_sword_8',   nick: '🤖 철갑 대도장', cls: 'sword',  lv: 8,  pureStars: 0, masteryLv: 5,  title: '중급 대련 대도장',     board: ['bl_gihap', 'bl_pagap', 'bl_naeryeo'], extremeId: null },
  { id: 'sp_dagger_9',  nick: '🤖 질풍 장창수', cls: 'dagger', lv: 9,  pureStars: 0, masteryLv: 6,  title: '중급 대련 창술사',     board: ['sp_doljin', 'sp_yeonhwan', 'sp_hoijeon'], extremeId: null },
  { id: 'sp_bow_10',    nick: '🤖 백발 사수',   cls: 'bow',    lv: 10, pureStars: 0, masteryLv: 7,  title: '중급 명사수 사범',     board: ['bw_soksa', 'bw_gwan', 'bw_backstep'], extremeId: null },
  { id: 'sp_staff_11',  nick: '🤖 서리 도술사', cls: 'staff',  lv: 11, pureStars: 0, masteryLv: 8,  title: '중급 도술 사범',       board: ['st_frost', 'st_ward', 'st_fire'], extremeId: null },
  // 상급 대련 사범 (+13 ~ +18)
  { id: 'sp_hwando_13', nick: '🤖 월하 검객',   cls: 'hwando', lv: 13, pureStars: 1, masteryLv: 9,  title: '상급 월광 검술 사범',  board: ['sw_yeon', 'sw_baldo', 'sw_heul'], extremeId: 'ext_sw_moon' },
  { id: 'sp_sword_14',  nick: '🤖 대도 사범', cls: 'sword',  lv: 14, pureStars: 1, masteryLv: 10, title: '상급 대도 파쇄 사범',  board: ['bl_gihap', 'bl_pagap', 'bl_naeryeo'], extremeId: 'ext_bl_pacheon' },
  { id: 'sp_dagger_15', nick: '🤖 선풍 창성',   cls: 'dagger', lv: 15, pureStars: 1, masteryLv: 11, title: '상급 선풍 장창 사범',  board: ['sp_doljin', 'sp_yeonhwan', 'sp_hoijeon'], extremeId: 'ext_sp_wind' },
  { id: 'sp_bow_16',    nick: '🤖 신궁 사범',   cls: 'bow',    lv: 16, pureStars: 2, masteryLv: 12, title: '상급 백발 신궁 사범',  board: ['bw_soksa', 'bw_gwan', 'bw_backstep'], extremeId: 'ext_bw_snipe' },
  { id: 'sp_staff_18',  nick: '🤖 천명 대도사', cls: 'staff',  lv: 18, pureStars: 2, masteryLv: 14, title: '최상급 천벌 도사',     board: ['st_frost', 'st_ward', 'st_fire'], extremeId: 'ext_st_thunder' },
];

export const RANKER_SPARRING_NPCS = _SPARRING_SPECS.map((sp) => ({
  id: sp.id,
  floor: Math.max(1, sp.lv * 4),
  nick: sp.nick,
  title: sp.title,
  isSparringNpc: true,
  isRankerMatch: true,
  weapon: { cls: sp.cls, lv: sp.lv, pureStars: sp.pureStars },
  armor: sp.cls === 'sword' ? 'heavy' : (sp.cls === 'staff' ? 'robe' : 'light'),
  enchant: 'aegis',
  offhand: sp.cls === 'hwando' ? 'shield' : (sp.cls === 'dagger' ? 'dual' : 'twohand'),
  masteryLv: sp.masteryLv,
  extremeId: sp.extremeId,
  rules: { r1Cond: 'foe_heavy', r1Act: 'parry_counter', r2Cond: 'stam_ready', r3Move: 'balanced', board: [...sp.board] },
  bountyGold: Math.max(140, Math.round(110 + sp.lv * 95 + (sp.lv ** 2) * 16)),
  bountyStones: Math.max(1, Math.min(6, Math.floor(1 + sp.lv / 4))),
}));

/**
 * Picks up to 3 tailored Ranker Duel matchups around the player's equipped weapon level:
 *   1) 🟢 수월한 대련 (myLv - 2 ~ myLv - 1, or lowest available) -> reliable daily reward clear!
 *   2) 🟡 동급 맞대결 (closest to myLv, prefers live server users!)
 *   3) 🔥 상위 도전 (myLv + 1 ~ myLv + 3, prefers live server users!)
 */
export function pickRankerMatchups(rows = [], myLv = 0) {
  const lv = Math.max(0, Number(myLv || 0));
  const cands = (Array.isArray(rows) ? rows : []).filter(r => r && !r.me && r.rival);
  if (!cands.length) return [];
  const used = new Set();
  const usedOwners = new Set();
  const pickBest = (list, scoreFn) => {
    const avail = list.filter(r => !used.has(r.rival.id) && (!r.ownerKey || !usedOwners.has(r.ownerKey)));
    if (!avail.length) return null;
    avail.sort((a, b) => scoreFn(a) - scoreFn(b));
    const chosen = avail[0];
    used.add(chosen.rival.id);
    if (chosen.ownerKey) usedOwners.add(chosen.ownerKey);
    return chosen;
  };

  const out = [];
  // 1. Winnable sparring/player slightly below myLv (target = max(1, lv - 2))
  const easyTarget = Math.max(1, lv - 2);
  const easyPool = cands.filter(r => (r.lv || 0) <= Math.max(2, lv));
  const easyPick = pickBest(easyPool.length ? easyPool : cands, (r) => {
    const d = Math.abs((r.lv || 0) - easyTarget);
    return d * 10 + (r.isLiveUser ? 0 : 1);
  });
  if (easyPick) out.push({ ...easyPick, matchTag: '🟢 수월 대련', matchCol: '#4ade80' });

  // 2. Even matchup near myLv (prefer live user within ±1!)
  const evenPick = pickBest(cands, (r) => {
    const d = Math.abs((r.lv || 0) - lv);
    return d * 10 + (r.isLiveUser && d <= 1 ? -4 : 0);
  });
  if (evenPick) out.push({ ...evenPick, matchTag: '🟡 동급 승부', matchCol: '#fde047' });

  // 3. Slightly stronger challenge (target = lv + 2, prefer live user!)
  const hardTarget = lv + 2;
  const hardPool = cands.filter(r => (r.lv || 0) >= lv + 1);
  const hardPick = pickBest(hardPool.length ? hardPool : cands, (r) => {
    const d = Math.abs((r.lv || 0) - hardTarget);
    return d * 10 + (r.isLiveUser ? -3 : 0);
  });
  if (hardPick) out.push({ ...hardPick, matchTag: '🔥 상위 도전', matchCol: '#fb7185' });

  return out;
}

// v9.20.0: Launch Major Update Alert Popup (Auto-shown ONCE on login for returning players whenever `ver` bumps!)
export const MAJOR_UPDATE_ALERT = {
  ver: 'v9.20',
  badge: '🌙 v1.0 원스토어 정식 출시 · v9.20',
  title: '달빛 증표 무료 획득 확장 · 직관 스킬명 · 원스토어 v1.0 완성!',
  subtitle: '조선 5대 무기 강화 × 1:1 탑 점령 × 1,000층 대탑 정식 출시(v1.0) 빌드를 만나보세요!',
  highlights: [
    { ico: '🎁', title: '일일 무료 보급 4회 확대 + 4/4 완주 증표 조각 보너스!', desc: '선택형 무료 보급이 하루 4회로 늘어나고, 4회 모두 완료 시 ◈증표 조각 +1 · 📜수련서 +1 추가 보너스 지급!' },
    { ico: '📜', title: '전 스킬·4대 유파·사냥 필살기 100% 직관 한국어 마감!', desc: '방패 수호 · 방어 관통 · 검기 연타 · 상태 제어 4대 유파와 사냥 필살기·도장까지 한눈에 바로 이해됩니다!' },
    { ico: '🏮', title: '달빛 암시장 & 달빛 증표 교환소 (가챠 0% · 100% 무료 해금!)', desc: '매일 랭킹 보상 + 6시간 골드 암시장 + 일일 보급 완주로 증표 조각 10개 → 달빛 증표 1개! 광고제거(4개)·등반패스(7개) 무료 해금!' },
    { ico: '🔐', title: '표준 이메일 계정 연동 & 클라우드 자동 복원!', desc: '설정 → [🔐 이메일 연동] 시 무기·랭킹·왕좌 100% 영구 보호 + 최초 보상 🧿조각 3 · 📜수련서 2 즉시 지급!' },
  ],
};

export const LAUNCH_PATCH_NOTES = [
  { ver: 'v9.20', title: '🚀 원스토어 v1.0 정식 출시 빌드 — 선택형 무료 보급 일 4회 확대(+완주 증표 조각 보너스) & 100% 무료·공정 운영!', desc: '원스토어 v1.0 정식 심사·출시 마감! ① 선택형 무료 보급을 일 2회 → 일 4회로 확대하고, 4/4 완주 시 ◈증표 조각 +1 · 📜수련서 +1 추가 보너스를 지급합니다! ② 원스토어 1차 무료 출시 기준에 맞춰 유료 결제 노출을 완전히 숨기고, 랭킹·암시장·보급만으로 광고 영구 제거권(4개)·등반 성장 패스(7개)까지 100% 무료 해금할 수 있습니다! ③ 공식 AdMob app-ads.txt 및 안드로이드 서명 v1.0.0(92000) 패키징을 완료했습니다!' },
  { ver: 'v9.19.1', title: '📜 사냥 필살기·4대 유파·비급 명칭 잔여 한자어 100% 직관 한국어 마감!', desc: '전투·사냥·무공 세팅에 남아있던 구 한자어(어영철벽·제독파천·본국검·조선도술·어영 철벽 천벌·청룡 관통 연창·파천 대검 일섬·비기 등)를 이름만 봐도 효과가 바로 떠오르는 직관 한국어(🛡️ 방패 수호 · 💥 방어 관통 · 🌙 검기 연타 · ❄️ 상태 제어 · 🛡️ 방패 충격파 · 🔱 장창 3연 관통 · ⚔️ 대도 폭쇄 강타 · 💥 필살기)로 100% 정리했습니다! (밸런스·수치 변경 0%)' },
  { ver: 'v9.19', title: '💳 원스토어 IAP 4단 SKU·AdMob 보상형 네이티브 브리지 · 서울 DB 영수증 중복방지 RPC & 🎨 조선 공식 스토어 에셋 완성!', desc: '원스토어 정식 출시(v1.0) 스프린트 2 완료! ① native_bridge.js를 달빛 증표 4단 소모성 SKU(dalbit_crest_1500/5500/15000/33000) + AdMob 실제 보상형 유닛 + 소비 완료(consumePurchase) API로 전면 업그레이드! ② 서울 DB 영수증 원장(v4_iap_receipts) 및 중복 방지·첫구매 1+1 자동 판정·후원 마일리지 합산 RPC(v4_verify_iap_receipt / v4_get_my_iap_summary) 배포! ③ 구 서양 3D 아이콘·배너를 조선 무협 《모루의 탑 : 달빛 대장간》 공식 512×512 앱 아이콘·1024×578 배너·안드로이드 런처/스플래시·실플레이 5종 스크린샷으로 전면 교체했습니다!' },
  { ver: 'v9.18', title: '🌙 커스텀 조선 「달빛 증표」 아이콘 · 🗑️ 인게임 회원탈퇴 · 📄 약관/환불 안내 & 모바일 최적화 마감!', desc: '원스토어 정식 출시 전 1~10 전수 점검 마감! ① 스포츠 메달 이모지 대신 전용 제작한 조선 비취·금장 초승달 인장 「달빛 증표」 & 「증표 조각」 커스텀 HD 아이콘 전면 적용! ② [⚙️ 설정]에 서버 데이터 영구 파기 회원탈퇴(v4_delete_my_account) · 최신 개인정보처리방침/이용약관/환불안내(privacy.html) · 고객문의(kane001@gmail.com) 추가! ③ 모바일 백그라운드 전환 시 BGM·오디오 자동 일시정지 + 안드로이드 뒤로가기 모달 닫기 가드 + 미사용 구 음원 16종 제거로 앱 경량화까지 완료했습니다!' },
  { ver: 'v9.17', title: '🔐 표준 이메일 계정 연동 · 다른 기기 로그인 & 비밀번호 재설정 메일 탑재!', desc: '이제 기기를 바꾸거나 앱을 재설치해도 데이터가 절대 사라지지 않습니다! ① 신규 유저는 0초 게스트로 바로 시작하고, 플레이 중 언제든 [⚙️ 설정 → 🔐 이메일 연동]으로 현재 무기·층수·랭킹·왕좌·결제 기록을 100% 무손실 영구 보호! ② 최초 이메일 연동 완료 시 🎁 🧿호신부 조각 +3 · 📜수련서 +2 즉시 지급! ③ 다른 기기에서도 [🔑 기존 계정 로그인] 한 번으로 서울 서버 클라우드 데이터 자동 복원 + 비밀번호 분실 시 표준 재설정 메일 발송까지 완벽 지원합니다.' },
  { ver: 'v9.16', title: '⚔️ 도깨비급 1:1·사냥터 극한 전투 연출 전수 개편 & 🎨 조선 5대 직업 대표 캐릭터 초상화 전역 탑재!', desc: '① 1:1 탑 점령 + 사냥터(탑 등반) 양쪽 모두 발밑 원근 바닥 텔레그래프(관통 돌진 레일·원형 폭발 장판·육각 호신 결계·대지 균열) + 전장 외곽 스포트라이트 비네팅 + 방향성 3중 불꽃 파편 바늘 + 치명·필살기·보스 격파 마이크로 줌을 전면 탑재했습니다! ② 1:1 결투는 2.5D 깊이 레인 분리·넉백 슬라이드·4잔상 발도와 중앙 말풍선 제거(상단 코너 캘리 리본)로 시인성을 극대화했습니다(밸런스 0% 무변경). ③ 쾌검·대도·장창·각궁·도술 5대 직업 대표 캐릭터 HD 초상화를 첫 무기 선택·대장간·사냥터 HUD·무공/마스터리·라이벌 정찰·1:1 결투 HUD·랭킹/랭커전·공지 명예의 전당·상점 5무기 제작까지 전 화면 빠짐없이 적용했습니다!' },
  { ver: 'v9.15', title: '🏮 달빛 암시장(특제 무기 각인 4종·시세) · 🏅 달빛 증표(광고제거 4개/등반패스 7개) & 👑 후원 마일리지!', desc: '① [🏮 달빛 암시장] 오픈! 6시간마다 -10%~-40% 할인 시세로 🧿호신부 조각·📜수련서·🧩증표 조각과 암시장 전용 4대 특수 각인 무기(🪙탐욕 골드+12% · ⚡질풍 공속+8% · 🔥불씨 원혼+20% · 🩸생기 처치회복5%, 90F↑ 🔥깡강+1 명품)가 입고됩니다! ② 랭커/언랭커 격차를 2배 이내(1위 🧩4조각 ~ 참여 전원 🧩2조각)로 좁혀 누구나 보상형 광고를 보며 조각을 모아 ✨광고 영구 제거권(4개)·🏯등반 성장 패스(7개)까지 해금 가능! ③ 결제 유저 허탈함 방지를 위해 원스토어 충전 누적 [👑 후원 장인 마일리지 4단](암시장 무료갱신·강화비-5%·탐험+1칸·오프라인 16h·영구 칭호, 1:1 PvP 스탯 0%) 안전장치를 완비했습니다!' },
  { ver: 'v9.14.2', title: '🔒 1:1 탑 점령 사냥층+직전 왕좌 순차 해금 보강 & 🏆 공지창 실시간 현재 랭커 명예의 전당 오픈!', desc: '① 1:1 탑 점령에서 10F를 격파하지 않고 20F 이상으로 건너뛰던 구멍을 막아, 사냥 해당 층 돌파 + 직전 왕좌(10F→20F→…→100F→대관리자) 순차 격파를 모두 충족해야 다음 왕좌가 열리도록 정밀 보강했습니다(기존 상위 점령 유저는 자동 보호). ② 공지창 상단에 옛 베타 1기 대신 실시간 서울 서버 현재 TOP 5 랭커 명예의 전당과 매일 자정 랭킹 보상 · 오픈 베타 시즌 최종 랭킹 보상 안내를 전면 배치했습니다!' },
  { ver: 'v9.14.1', title: '⚖️ +15~+29강 중반 강화 곡선 대폭 개선 & 📜 전 무공·극의·심법 이름 직관 개편!', desc: '① +19강(5%)이 +20강(6%)보다 낮던 구버전 역전 구간과 +15~+19강 극악 절벽(호신부 요요 지옥)을 매끄러운 단조 곡선(+15:16% → +19:11% → +20:10% → +30:6% → +50:4%)으로 전면 개선했습니다! (+0~+10강 & +30~+50강 종결 희소성과 제물 상한은 그대로 유지!) ② 한자어로 헷갈리던 무공·극의·비급·심법 전수 이름(증폭 발도 · 반사 막기 · 처형 강타 · 광폭 기합 · 출혈 3연창 · 월광 검기연타 · 철벽 방패반격 · 방패 파쇄도 · 흡혈 광폭도 · 뇌전 관통창 · 질풍 고속창 · 처형 저격궁 · 맹독 회피궁 · 빙결 쿨지연 · 방무 천벌낙뢰 등)을 이름만 봐도 효과가 떠오르게 직관화했습니다!' },
  { ver: 'v9.14', title: '✨ 5대 영웅 전원 Nano Banana 3 리터치 화풍 100% 통일 & 장승 AI 4포즈 완성!', desc: '기존 포즈와 정체성은 그대로 유지한 채, 대도·쾌검·장창·각궁·도술 5대 영웅 전원의 색감 채도·금박 자수·달빛 림라이트·2단 눈빛 하이라이트를 한국형 프리미엄 조선 무협 톤으로 100% 통일 마감했습니다! 마지막 주력 요괴였던 장승 수호괴까지 돌모자 들썩 피격 모션이 들어간 AI 4포즈로 업그레이드 완료했습니다!' },
  { ver: 'v9.13.2', title: '🔥 강화 확률 괄호 직관화 (+X% / -Y%) & 🔊 0-클릭 사운드 완성', desc: '활님 피드백 즉시 반영! ① 제물·신들림·원혼·공방 버프 적용 시 대장간 확률 줄에 ✨성공 31%(+14%) · 💥파괴 51%(-32%) 형태로 실제 변동 폭을 괄호로 즉시 표기, ② 무기함에서도 제물 투입 전부터 🔥제물(+22%) 및 성공/파괴 미리보기 지원, ③ 전 32종 효과음 DC-블로커·페이드 0-클릭 교정 + 광역 전투 키별 보이스 상한 & iOS 사운드 해제까지 완료했습니다!' },
  { ver: 'v9.13', title: '🏯 조선 무협 그래픽 완전 마감! 4대 챕터 배경 · 보스/요괴 4포즈 · 고강 수묵 오라!', desc: '1~1,000층 등반이 진짜 달라집니다! ① 4대 조선 무협 챕터 배경(달빛 한옥 → 청옥 대나무 숲 → 붉은 달 도깨비 성 → 설산 천궁) 및 전용 환경 입자(벚꽃·댓잎·불티·눈꽃), ② 도깨비 대왕·청룡 대보스 및 주력 요괴(홍도깨비·구미호·장승) 전원 4포즈(대기/공격예고/강타/피격경직) HD-2D 업그레이드, ③ +10/+20/+35/+50 고강 전용 수묵 먹물 발밑 오라·검기/창풍 색진화·필살기 붉은 낙관(破天/一閃/穿雲/百步/落雷) 캘리 컷인까지 전면 탑재했습니다!' },
  { ver: 'v9.12', title: '🎨 5대 무기 영웅 전원 4포즈 HD-2D 액션 스프라이트 완성!', desc: '쾌검(조선 장수 발도·일섬)·장창(흑립 삿갓 창술가 찌르기·하단 베기)·도술(조선 도사 영창·천뢰 소환)까지 5대 무기 영웅 전원을 전용 4포즈 액션 시트로 전면 업그레이드했습니다! 중심축 고정·균일 스케일(YCbCr 무결점 크로마키)로 흔들림 없이 손에 쥔 무기로 직접 베고 찌르는 진짜 액션 손맛을 자동사냥·1:1 결투·VS 대치 화면 전체에 적용했습니다!' },
  { ver: 'v9.11', title: '🎵 HD-2D 조선풍 스테레오 사운드·BGM 전면 리마스터!', desc: '하데스·스컬·옥토패스·메이플급 3계층(초저음 펀치+중음 바람결+고음 금속 타격) 44.1kHz 스테레오 효과음 31종으로 전면 교체했습니다! 대도·쾌검·장창·각궁·도술 5대 무기 전용 멀티샘플 풀(연속 타격 기계음 제거)과 쇠모루 타격음·성공/대성공 가야금 아르페지오를 탑재했고, BGM도 Karplus-Strong 물리모델링 가야금·거문고 + 숨결 대금 + 2면 장구 + 한옥 목조 홀 컨볼루션 리버브의 64스텝 4마디 완곡으로 업그레이드했습니다!' },
  { ver: 'v9.10', title: '✨ 원스토어 출시 전 5대 무기 전수 그래픽·무공 모션 완성 패치!', desc: '대도·쾌검·장창·각궁·도술 5종 전 직업의 실화면·모션을 전수 점검해 업그레이드했습니다! ① 장창 전용 관통 창풍(drawKDotSpearWave)·청룡 연창 필살기 분리, ② 4포즈 대도/각궁 뒤 잘리던 중복 미니무기 제거→성광 오라 교체, ③ 도사 마법진 기둥 상단 부드러운 페더링·벼락 어두운 띠 제거·지팡이 수정 덮개 제거, ④ 1:1 궁수 속사/관통/뒷걸음 화살 & 발도술 초승달 검기 추가, ⑤ 사냥/1:1 데미지 숫자·닉네임 겹침 완전 정리!' },
  { ver: 'v9.9', title: '✨ HD-2D 검기·참격·낙뢰·결계 이펙트 & 1:1 무공 모션 전면 세련화!', desc: '원반처럼 보이던 검기를 날카로운 초승달 달빛 검기(바람결·빛 파편)로 전면 교체하고, 두꺼운 테두리 참격·V자 번개·네온 원형 결계를 동양화 붓끝 참격·갈라지는 6단 낙뢰·회전 조선 결계진으로 업그레이드했습니다. 1:1 대결의 7대 무공 모션 잔상·타이밍도 더욱 깔끔하고 절도 있게 다듬었습니다.' },
  { ver: 'v9.8.2', title: '🏯 비급 던전 3종 각각 매일 무료 2회 + 보상 2배 대폭 상향!', desc: '이제 호신부 비경 때문에 수련의 전당·황금 도깨비굴을 포기할 필요 없이, 3개 던전마다 매일 무료 2회(총 6회) + 기존 공용 열쇠는 만능 추가 열쇠로 사용 가능! 수련서·마스터리 XP·강화석·골드·호신부 조각 보상도 약 2배 상향했습니다.' },
  { ver: 'v9.8.1', title: '⚖️ +50강 · 1,000F 황금 강화 곡선 완화 & 🧭 무기 원정(파견) 깔끔 개편', desc: '꼼수 차단(무기별 신들림·원혼 깡강전용)은 유지하되, 정직한 유저가 1,000F 기준 +50강까지 쾌적하게 도전하도록 +20~49강 확률 상한·파괴 억제 대폭 완화 + 호신부 안전선(+30/+40) 신설! 무기 탐험도 고강 우선·중복 압축(×N)으로 50자루 이상 보유 시에도 깔끔하게 개편했습니다.' },
  { ver: 'v9.8', title: '🎁 서버 권위 쿠폰 입력 시스템 탑재 (`⚙️ 설정 → 쿠폰 입력`)', desc: '설정 창에 실시간 서울 서버 검증 쿠폰 입력 기능을 추가했습니다! 정식 출시 환영 선물 · 오픈 베타 감사 쿠폰 · 이벤트 쿠폰을 계정당 1회 안전하게 수령할 수 있습니다.' },
  { ver: 'v9.7', title: '⚖️ 정식 출시 마스터 밸런스 완성 & 상위 제물(+15 신화·+20 천명) 신설', desc: '1F~100F & +0~+19강은 100% 동일 유지! ① +15 신화(3타)·+20 천명 제물(4타·최고 파괴 억제) 신설 + 고강 감쇠 ② ⚡신들림 무기별 귀속 & 👻원혼 깡강·제물 전용화로 깡통 치즈 원천 차단 ③ 101F~1,000F 탑·골드·대관리자(+20→+36강) 1:1 황금 정렬 완료!' },
  { ver: 'v9.6', title: '⚒️ 탑 돌파 연동 모루 & 망치 5단계 업그레이드 신설!', desc: '50F · 100F · 300F · 600F를 돌파할수록 상위 🔨망치(성공 +2~9.5%p · +20강↑ 상한 +10%p · +2강 보너스)와 ⚒️모루(파괴 -4~16%p · 강화비 -6~25% · 고강 호신부 -1장 · 모루 오라 진화)를 골드·강화석으로 승급! 확률 100% 공개표에도 실시간 반영됩니다.' },
  { ver: 'v9.5', title: '🎟️ 전 유저 보급 티켓 3장 기본 지급 · 일일 강화 순위별 티켓 보상 & 티켓 교환소 오픈', desc: '오픈 베타 기간 결제창 대신 무료 보급 티켓 3장을 기본 지급하고, 매일 강화 순위(1위 5장 · TOP3 3장 · TOP10 2장 · 참여 1장)에 맞춰 티켓을 드립니다! 상점 [🎟️ 랭킹 티켓 교환소]에서 달빛 보급팩·호신부 수호팩·장인 특전팩을 바로 사용해 보세요.' },
  { ver: 'v9.4', title: '1,000층 대탑 확장 · 100층대 대관리자 고보상(🧿조각·📜수련서) · 무한 승천 버그 원천 봉인', desc: '사냥 탑을 10개 권역(1F~1,000F)으로 확장! 100F·200F…1,000F 대관리자 10석 + 천명 대총독 옥좌는 골드·강화석 대폭 상향 + 시간당 🧿호신부 조각·📜수련서 자동 징수 특전! 승천은 100층 권역 돌파마다 1회(최대 10차)로 엄격 보정했습니다.' },
  { ver: 'v9.3.5', title: '1:1 랭커전 수련 NPC·허수아비 15종 추가 & 내 실력 맞춤 추천 매칭', desc: '실서버 랭커 사이사이 +1~+18강 수련 허수아비·대련 무사 15종을 배치하고, 랭커전 상단에 [🟢 수월 · 🟡 동급 · 🔥 도전] 맞춤 상대 3명을 즉시 노출해 누구나 일일 10회 보상(🧿조각·📜수련서)을 안정적으로 수급할 수 있습니다!' },
  { ver: 'v9.3.4', title: '안 보고 있어도 자동 등반(백그라운드 포함) & 1F~100F 10층 성장 벽 정밀 재설계', desc: '사냥 화면 팝업 없이 무중단 자동 등반 + 대장간·결투 등 다른 탭 작업 중에도 자동 등반(벽 도달 시 직전 안전층 자동 파밍 전환 · 강화 성공 시 즉시 재개)! 임시 버프 5층 보스 한정 최대 6스택 상한 & 고층 1방 즉사 버그 정상화 · 10F(+4)→30F(+9~10)→50F(+12~13)→100F(+19~20) 단계별 성장 벽 완성!' },
  { ver: 'v9.3', title: '오픈 테스트 전섭 초기화 · 전 유저 광고 무료 · 랭킹별 보상 & 1:1 랭커전 직통', desc: '전원 +0강 동시 출발(10F +4 입문 · 20~100F 사냥 돌파 해금 · 서버 1인 1왕좌 강제) · 오픈 테스트 전 유저 광고 영구 무료 · 기존 베타 랭킹별(TOP 3/TOP 10/1기) 차등 보상 & 일일 랭킹 보상 수령 추가!' },
  { ver: 'v9.2', title: '1:1 8대 전투 스탯(방어·관통·회피·연격·반격) & 15무공 7종 전용 안무', desc: 'TFT식 방어(방어/(방어+100)) · 관통(방어관통+회피상쇄) · PRD 회피 백스텝 · 연격/반격 일섬 · 15무공 3-Phase 전용 물리 모션 완성' },
  { ver: 'v9.0', title: 'Phase C 조선 5무기 HD-2D · 10극의 연출 · 국악 BGM', desc: '조선 쾌검·장창 5티어 HD-2D 전면 교체 · VS 무기 직접 파지 · 10대 극의 전용 연출 & 코너 리본 · 가야금/대금/장구 적응형 국악 BGM' },
  { ver: 'v8.6', title: '1:1 전투 템포 2.2배 고속화 & 검극 공방 연출', desc: '평타 공백(2초 멈춤) 완전 제거(0.72~1.15s) · 교차 합 공방 리듬 · 3타 콤보 모션 강화 (14,800판 밸런스 유지)' },
  { ver: 'v8.5', title: 'Phase B 13,000판 전투·경제 정밀 밸런싱', desc: '5무기(47~56%)·10극의(45~53%) 상성 원형 수렴 · 15~100F 보스 HP 정상화 · 사냥/왕좌 콤팩트 경제 정렬' },
  { ver: 'v8.3', title: '출시 시스템 100% 완성', desc: '확률 100% 실시간 공개표 · 클라우드 자동 백업/복구 · 세이브 코드(MF83:) · 개척자 1기 보상' },
  { ver: 'v8.2', title: '일일 숙제 · 업적 · 공정 무료 보급', desc: '일일 숙제 4종 & 성장 업적 8종 · 강제 광고 0개 / 오픈 베타 전 유저 무료 보급 · 40F 미만 신입 가속(+50%)' },
  { ver: 'v8.1', title: '호신부 희소화 · 던전 · 탐험', desc: '🧿 호신부 조각 합성 · 🔥명품/⚡신작 배지 · 🏆 1:1 랭커전 일일 보상 · 🏯 비급 던전 · 🧭 무기 탐험' },
  { ver: 'v8.0', title: '정통 조선 5무기 & 극의 2갈래', desc: '검·도·창·활·도술 15초식 · 무기별 개별 마스터리(Lv.1~30) · 10종 극의 분기 · 100F 1인 1왕좌' },
];

/**
 * Dynamically builds the 100% accurate probability disclosure table directly from live formulas
 * so displayed rates can NEVER drift from actual gameplay math!
 */
export function buildTransparentRateTable({ hammerLv = 1, anvilLv = 1 } = {}) {
  const enhanceRows = [];
  const tableLvs = [];
  for (let lv = 0; lv <= 20; lv++) tableLvs.push(lv);
  tableLvs.push(25, 30, 40, 50);
  for (const lv of tableLvs) {
    const raw = calcEnhanceOdds({ lv, useElixir: false, hammerLv, anvilLv });
    const charm = lv >= 10 ? calcEnhanceOdds({ lv, useElixir: true, hammerLv, anvilLv }) : null;
    enhanceRows.push({
      lv,
      nextLv: lv + 1,
      isDanger: lv >= 10,
      safeLine: isElixirSafeLine(lv),
      charmCost: lv >= 10 ? calcElixirCost(lv, anvilLv) : 0,
      rawGreat: raw.great,
      rawSucc: raw.success,
      rawTotal: raw.totalSuccess,
      rawHold: raw.fail,
      rawDestroy: raw.destroy,
      charmTotal: charm ? charm.totalSuccess : null,
      charmHold: charm ? charm.fail : null,
      charmDrop: charm ? charm.drop : null,
      charmDestroy: charm ? charm.destroy : 0,
    });
  }
  const salvageRows = [
    { icon: '🔥', name: '불사조 잔재 부활', pct: SHATTER_SALVAGE_RATES.phoenixPct, desc: '+10~14 파괴 시 +5강 / +15↑ 파괴 시 +7강 부활' },
    { icon: '🧿', name: '응축 호신부 결정', pct: SHATTER_SALVAGE_RATES.elixirPct, desc: '+12~14 파괴 시 🧿호신부 +1장 / +15↑ +2장 (+10~11은 고철·강화석 회수)' },
    { icon: '🪙', name: '고철 · 강화석 회수', pct: SHATTER_SALVAGE_RATES.scrapPct, desc: '판매가의 22% 골드 + 강화석 3~10개 회수' },
  ];
  const sacMeta = [
    { lv: 3,  lvRange: '+3 ~ +5강' },
    { lv: 6,  lvRange: '+6 ~ +9강' },
    { lv: 10, lvRange: '+10 ~ +14강' },
    { lv: 15, lvRange: '+15 ~ +19강' },
    { lv: 20, lvRange: '+20강 이상' },
  ];
  const sacrificeRows = sacMeta.map(({ lv, lvRange }) => {
    const s = calcSacrificeBonus({ cls: 'hwando', lv });
    return { lvRange, ...s };
  });
  const dispatchRows = DISPATCH_ORDER.map(tid => {
    const t = DISPATCH_TIERS[tid];
    return {
      id: t.id,
      icon: t.icon,
      label: t.label,
      baseGreatPct: t.baseGreatPct,
      atLv10Pct: calcDispatchGreatChance(tid, 10),
      atLv20Pct: calcDispatchGreatChance(tid, 20),
      capPct: 65,
      desc: t.desc,
    };
  });
  return {
    version: BALANCE_VERSION,
    enhanceRows,
    salvageRows,
    sacrificeRows,
    dispatchRows,
  };
}

// =========================================================================
// v7.0 GRAND TOWER × 4-SCHOOL JOSEON MARTIAL ARTS × 2ND TOWER SOFT ASCENSION
// =========================================================================
export const MARTIAL_SCHOOLS = {
  bonguk: {
    id: 'bonguk', label: '검기 연타', fullLabel: '🌙 검기 연타 유파', icon: '🌙', col: '#5eead4',
    bonus2Desc: '2초식 각성: 초식마다 검기 추가타(×0.45)',
    bonus3Desc: '3초식 극의: 검기 추가타(×0.80) + 치명 +12%',
  },
  eoyeong: {
    id: 'eoyeong', label: '방패 수호', fullLabel: '🛡️ 방패 수호 유파', icon: '🛡️', col: '#fde047',
    bonus2Desc: '2초식 각성: 방패 보유 중 받는 피해 -20%',
    bonus3Desc: '3초식 극의: 피해 -28% + 모든 방패 +25%',
  },
  jedok: {
    id: 'jedok', label: '방어 관통', fullLabel: '💥 방어 관통 유파', icon: '💥', col: '#fb923c',
    bonus2Desc: '2초식 각성: 모든 초식 방어·방패 관통 +20%',
    bonus3Desc: '3초식 극의: 관통 +32% + 방패 파괴 시 전 쿨 -0.8s',
  },
  dosul: {
    id: 'dosul', label: '상태 제어', fullLabel: '❄️ 상태 제어 유파', icon: '❄️', col: '#38bdf8',
    bonus2Desc: '2초식 각성: 상태이상 적에게 고정 추딜 +18%',
    bonus3Desc: '3초식 극의: 추딜 +30% + 제어(독·빙결) +30%',
  },
};

export const ASCENSION_MIND_ORDER = ['mind_sword', 'mind_iron', 'mind_wind', 'mind_leech'];
export const ASCENSION_MINDS = {
  mind_sword: { id: 'mind_sword', label: '극딜 검심', icon: '🔥', col: '#fb7185', desc: '공격력 +14% · 치명타 확률 +6% (속공·극딜 특화)' },
  mind_iron:  { id: 'mind_iron',  label: '철벽 심법', icon: '🛡️', col: '#fde047', desc: '최대 체력 +18% · 모든 방패 효율 +18% (생존·반격 특화)' },
  mind_wind:  { id: 'mind_wind',  label: '광속 심법', icon: '⚡', col: '#5eead4', desc: '무기 평타 속도 +18% · 무공 쿨 0.45초 단축 (연타 특화)' },
  mind_leech: { id: 'mind_leech', label: '흡혈 심법', icon: '🩸', col: '#c084fc', desc: '무기·무공 모든 피해의 10% 체력 흡수 (장기전 역전)' },
};
export const DUEL_V5_CONST = {
  dt: 0.05,
  minFireInterval: 0.75,
  suddenDeathTime: 19.0,
  maxSimTime: 45.0,
  slotStartTimes: [1.0, 2.5, 4.0],
  slotCycleCd: 5.0,
  slotLabels: ['1번 선공', '2번 주력', '3번 결전'],
};

export const DUEL_NEUTRAL_ARMOR = {
  id: 'none', label: '무공 집중', icon: '🥋', col: '#5eead4',
  atkMult: 1.0, hpMult: 1.0,
  startShieldPct: 0, shieldGainMult: 1.0, freezeDurMult: 1.0,
  slot0Haste: 0, cdMult: 1.0, dotChargeMult: 1.0,
  boardShort: '무기+3초식 순수 승부',
  boardDesc: '1:1 결투는 갑옷 보정 없이 강화 무기 평타와 보스 파밍 3초식 비급만으로 승부합니다.',
};

export const DUEL_ARMORS_V5 = {
  heavy: {
    id: 'heavy', label: '중갑', icon: '🦺', col: '#fbbf24',
    atkMult: 0.94, hpMult: 1.01,
    startShieldPct: 0.08, shieldGainMult: 1.10, freezeDurMult: 0.75,
    slot0Haste: 0, cdMult: 1.0, dotChargeMult: 1.0,
    boardShort: '개전방패8%·동결-25%',
    boardDesc: '개전 🛡️방패 8% · 모든 방패 획득 +10% · ❄️동결 지속 -25% (방패·반격 엔진 특화)',
  },
  light: {
    id: 'light', label: '경갑', icon: '💨', col: '#5eead4',
    atkMult: 1.02, hpMult: 1.02,
    startShieldPct: 0, shieldGainMult: 1.0, freezeDurMult: 1.0,
    slot0Haste: 4.5, cdMult: 0.90, dotChargeMult: 1.0,
    boardShort: '1번가속·전체쿨-10%',
    boardDesc: '개전 1번 칸 ⚡가속 4.5초 · 전체 보드 쿨타임 -10% (선제 가속·연쇄 엔진 특화)',
  },
  robe: {
    id: 'robe', label: '도포', icon: '✨', col: '#c084fc',
    atkMult: 1.08, hpMult: 1.00,
    startShieldPct: 0, shieldGainMult: 1.0, freezeDurMult: 1.0,
    slot0Haste: 0, cdMult: 1.0, dotChargeMult: 1.24,
    boardShort: '화상·독·충전 +24%',
    boardDesc: '모든 🔥화상 · 🩸혈독 · 🔋충전(Charge) 효율 +24% (도트·충전 연쇄 특화)',
  },
};

export const DUEL_STAT_CAPS = {
  crit: 0.65,
  combo: 0.55,
  pen: 0.65,
  dodge: 0.30,
  counter: 0.45,
};

/**
 * TFT / Brotato Proven Defense Formula:
 *   Effective Defense = Defense * (shredded ? 0.5 : 1) * (1 - pen)
 *   Damage Reduction  = Effective Defense / (Effective Defense + 100)
 * Never hits 100% immortality; scales EHP linearly and pairs 1:1 with 🎯 관통 & 🔨 갑옷 깨기!
 */
export function calcArmorReduction(defense = 0, penPct = 0, shredded = false) {
  const baseDef = Math.max(0, Number(defense || 0));
  const pen = Math.max(0, Math.min(0.85, Number(penPct || 0)));
  const effDef = Math.max(0, baseDef * (shredded ? 0.5 : 1.0) * (1 - pen));
  const dr = effDef / (effDef + 100);
  return { effDef: +effDef.toFixed(1), dr, drPct: Math.round(dr * 100) };
}

export const DUEL_WEAPONS_V5 = {
  sword: {
    id: 'sword', label: '대도', icon: '⚔️', cd: 1.15, col: '#fb923c',
    duelAtkMult: 1.122, duelHpMult: 1.060, critChance: 0.16, critMult: 1.75,
    defense: 18, pen: 0.13, dodge: 0.04, combo: 0.06, counter: 0.08,
    dmgMult: 0.980, shieldShatterPct: 0.30, windupFreezeImmuneSec: 0.35,
    boardShort: '방어 18 · 관통 13% · 방패파쇄',
    boardDesc: '묵직한 방어(18) · 관통(13%) 일격마다 적 방패 30% 파쇄 + 동결 면역!',
  },
  hwando: {
    id: 'hwando', label: '쾌검', icon: '🗡️', cd: 0.88, col: '#fde047',
    duelAtkMult: 1.008, duelHpMult: 1.018, critChance: 0.16, critMult: 1.75,
    defense: 7, pen: 0.10, dodge: 0.13, combo: 0.10, counter: 0.18,
    dmgMult: 0.556, chargeOnShieldGain: 0.40,
    boardShort: '회피 13% · 반격 18% · 발도',
    boardDesc: '날렵한 쾌검(0.88s) · 높은 회피(13%)·반격(18%) + 방패 획득 시 즉시 발도!',
  },
  dagger: {
    id: 'dagger', label: '장창', icon: '🔱', cd: 0.72, col: '#fb7185',
    duelAtkMult: 0.996, duelHpMult: 0.996, critChance: 0.18, critMult: 1.72,
    defense: 9, pen: 0.11, dodge: 0.10, combo: 0.22, counter: 0.08,
    dmgMult: 0.251, poisonAtkMult: 0.0338, hastedMulticast: true,
    boardShort: '연격 22% · 관통 · 출혈',
    boardDesc: '초고속 장창(0.72s) · 높은 연격(22%)으로 추가 찌르기 + 가속 중 확정 2연타!',
  },
  bow: {
    id: 'bow', label: '각궁', icon: '🏹', cd: 0.85, col: '#5eead4',
    duelAtkMult: 1.057, duelHpMult: 1.002, critChance: 0.32, critMult: 1.78,
    defense: 5, pen: 0.15, dodge: 0.14, combo: 0.09, counter: 0.04,
    dmgMult: 0.580, critAdjHaste: 0.20,
    boardShort: '치명 32% · 관통 15% · 회피 14%',
    boardDesc: '연사 각궁(0.85s) · 치명타(32%) 시 다음 초식 가속 + 관통(15%)·회피(14%)!',
  },
  staff: {
    id: 'staff', label: '도술', icon: '🔮', cd: 1.00, col: '#38bdf8',
    duelAtkMult: 0.952, duelHpMult: 0.971, critChance: 0.14, critMult: 1.72,
    defense: 9, pen: 0.20, dodge: 0.06, combo: 0.06, counter: 0.06,
    dmgMult: 0.379, burnAtkMult: 0.0565, freezeSec: 0.35,
    boardShort: '관통 20% · 필중 부적 · 화상',
    boardDesc: '필중 부적(1.0s) · 높은 관통(20%) + 4타마다 적 초식 0.35초 지연!',
  },
};

// =========================================================================
// v8.0 JOSEON 5-WEAPON INDIVIDUAL MASTERY, 15 SKILLS & 10 EXTREMES
// =========================================================================
export const MAX_WEAPON_MASTERY_LV = 30;
export const EXTREME_UNLOCK_MASTERY_LV = 5;
export const EXTREME_UNLOCK_FLOOR = 40;
export const EXTREME_SWITCH_GOLD = 2000;

export const MARTIAL_SKILLS = {
  // ── 1. 🗡️ 검 (hwando · 쾌검) ──
  sw_yeon: {
    id: 'sw_yeon', weaponCls: 'hwando', label: '연속 베기', short: '연속베기', icon: '⚡', cat: 'tempo', school: 'bonguk', col: '#5eead4',
    bossFloor: 0, unlockGold: 0, cd: 5.0, bestSlot: 0, isBasic: true,
    beats: ['st_frost', 'bw_backstep', 'bl_pagap', 'chrono_reverse'],
    shortDesc: '평타 1.45배 + 2연타',
    plainDesc: '[쾌검] 3.5초간 공+22% · 평타 1.45배 가속 + 2연속 베기! (1번 선공 추천)',
    counterTag: '⚡ 선공 공속 가속',
  },
  sw_baldo: {
    id: 'sw_baldo', weaponCls: 'hwando', label: '증폭 발도', short: '증폭발도', icon: '🌙', cat: 'dot', school: 'bonguk', col: '#a7f3d0',
    bossFloor: 0, unlockGold: 0, cd: 5.0, bestSlot: 1, isBasic: true,
    beats: ['bw_soksa', 'bl_gihap', 'st_fire'],
    shortDesc: '쾌속 발도 + 다음 초식 1.55x',
    plainDesc: '[쾌검] 섬광 발도 일격 + 다음 내 초식 위력 1.55배 증폭!',
    counterTag: '🌙 연계 증폭 발도',
  },
  sw_heul: {
    id: 'sw_heul', weaponCls: 'hwando', label: '반사 막기', short: '반사막기', icon: '🛡️', cat: 'defense', school: 'eoyeong', col: '#fde047',
    bossFloor: 0, unlockGold: 0, cd: 5.0, bestSlot: 2, isBasic: true,
    beats: ['bl_naeryeo', 'bw_gwantong', 'sp_yeonhwan'],
    shortDesc: '체력 12% 방패 + 반사',
    plainDesc: '[쾌검] 체력 12% 방패 전개 + 3초간 피격 32% 반사 (쾌검 패시브 발동!)',
    counterTag: '🛡️ 반사 방어·발도 연동',
  },

  // ── 2. ⚔️ 도 (sword · 대도) ──
  bl_naeryeo: {
    id: 'bl_naeryeo', weaponCls: 'sword', label: '처형 강타', short: '처형강타', icon: '💥', cat: 'dot', school: 'jedok', col: '#f97316',
    bossFloor: 0, unlockGold: 0, cd: 5.0, bestSlot: 2, isBasic: true,
    beats: ['st_frost', 'bw_soksa', 'sp_hoijeon'],
    shortDesc: '묵직한 강타 (3번 1.35x)',
    plainDesc: '[대도] 묵직한 대도 일격(×1.45) + 화상! (3번 배치 시 1.35배 처형)',
    counterTag: '💥 3번 결전 일도',
  },
  bl_pagap: {
    id: 'bl_pagap', weaponCls: 'sword', label: '갑옷 깨기', short: '갑옷깨기', icon: '🔨', cat: 'disrupt', school: 'jedok', col: '#fbbf24',
    bossFloor: 0, unlockGold: 0, cd: 5.0, bestSlot: 1, isBasic: true,
    beats: ['sw_heul', 'sp_hoijeon', 'st_ward', 'bw_backstep'],
    shortDesc: '적 방패 전량 파쇄 + 추딜',
    plainDesc: '[대도] 적 방패·가시를 전부 부수고 부순량만큼 고정 추딜!',
    counterTag: '🔨 방어/반격 카운터',
  },
  bl_gihap: {
    id: 'bl_gihap', weaponCls: 'sword', label: '광폭 기합', short: '광폭기합', icon: '🔥', cat: 'tempo', school: 'jedok', col: '#fb7185',
    bossFloor: 0, unlockGold: 0, cd: 5.0, bestSlot: 0, isBasic: true,
    beats: ['st_frost', 'bw_backstep'],
    shortDesc: '공+28% · 체력 10% 방패',
    plainDesc: '[대도] 우렁찬 광폭 기합! 4초간 공격력 +28% · 다음 초식 1.5배 + 10% 방패!',
    counterTag: '🔥 1번 광폭 기세',
  },

  // ── 3. 🔱 창 (dagger · 장창) ──
  sp_yeonhwan: {
    id: 'sp_yeonhwan', weaponCls: 'dagger', label: '출혈 3연창', short: '출혈3연창', icon: '🔱', cat: 'dot', school: 'jedok', col: '#fb7185',
    bossFloor: 0, unlockGold: 0, cd: 5.0, bestSlot: 1, isBasic: true,
    beats: ['bl_gihap', 'st_fire', 'bw_soksa'],
    shortDesc: '빠른 3연속 찌르기+출혈',
    plainDesc: '[장창] 연속 3연타 찌르기 + 방어 무시 출혈 도트 누적!',
    counterTag: '🔱 3연속 출혈 찌르기',
  },
  sp_doljin: {
    id: 'sp_doljin', weaponCls: 'dagger', label: '돌진 뚫기', short: '돌진뚫기', icon: '⚡', cat: 'disrupt', school: 'bonguk', col: '#5eead4',
    bossFloor: 0, unlockGold: 0, cd: 5.0, bestSlot: 0, isBasic: true,
    beats: ['bw_soksa', 'bw_gwantong', 'st_ward', 'sw_heul'],
    shortDesc: '방패 무시 관통 + 1.4s 지연',
    plainDesc: '[장창] 전진 관통 찌르기(방패 무시 65%) + 상대 다음 초식 1.4초 지연!',
    counterTag: '⚡ 원거리·방패 저격 돌진',
  },
  sp_hoijeon: {
    id: 'sp_hoijeon', weaponCls: 'dagger', label: '회전 막기', short: '회전막기', icon: '🛡️', cat: 'defense', school: 'eoyeong', col: '#4ade80',
    bossFloor: 0, unlockGold: 0, cd: 5.0, bestSlot: 2, isBasic: true,
    beats: ['st_fire', 'bw_gwantong', 'sp_yeonhwan'],
    shortDesc: '방패 11% + 체력 9%·정화',
    plainDesc: '[장창] 창대를 돌려 체력 11% 방패 + 9% 회복 + 독/화상 정화!',
    counterTag: '🛡️ 수비·상태이상 정화',
  },

  // ── 4. 🏹 활 (bow · 각궁) ──
  bw_soksa: {
    id: 'bw_soksa', weaponCls: 'bow', label: '속사', short: '속사', icon: '🏹', cat: 'tempo', school: 'bonguk', col: '#5eead4',
    bossFloor: 0, unlockGold: 0, cd: 5.0, bestSlot: 0, isBasic: true,
    beats: ['bl_naeryeo', 'st_frost'],
    shortDesc: '공속 1.45배 + 2발 연사',
    plainDesc: '[각궁] 3.5초간 공속 1.45배 · 치명률 급상승 + 빠른 2연발 사격!',
    counterTag: '🏹 선제 속사 연격',
  },
  bw_gwantong: {
    id: 'bw_gwantong', weaponCls: 'bow', label: '관통 화살', short: '관통화살', icon: '🎯', cat: 'dot', school: 'jedok', col: '#fbbf24',
    bossFloor: 0, unlockGold: 0, cd: 5.0, bestSlot: 2, isBasic: true,
    beats: ['sw_heul', 'bl_pagap', 'sp_hoijeon', 'st_ward'],
    shortDesc: '방패 관통 강시 (3번 1.4x)',
    plainDesc: '[각궁] 묵직한 철촉 관통시(방패 관통 75%)! 3번 배치 시 1.4배 폭딜!',
    counterTag: '🎯 방패 뚫는 결전 저격',
  },
  bw_backstep: {
    id: 'bw_backstep', weaponCls: 'bow', label: '뒷걸음 사격', short: '뒷걸음', icon: '💨', cat: 'defense', school: 'eoyeong', col: '#a7f3d0',
    bossFloor: 0, unlockGold: 0, cd: 5.0, bestSlot: 1, isBasic: true,
    beats: ['sp_doljin', 'bl_naeryeo', 'sw_yeon'],
    shortDesc: '회피 방패 10% + 적 지연 1.2s',
    plainDesc: '[각궁] 뒤로 물러나 견제 사격 + 체력 10% 방패 + 적 초식 1.2초 지연!',
    counterTag: '💨 근접 돌진 카이팅',
  },

  // ── 5. 🔮 도술 (staff · 법장) ──
  st_fire: {
    id: 'st_fire', weaponCls: 'staff', label: '화염 부적', short: '화염부적', icon: '🔥', cat: 'dot', school: 'dosul', col: '#f97316',
    bossFloor: 0, unlockGold: 0, cd: 5.0, bestSlot: 1, isBasic: true,
    beats: ['bl_gihap', 'sw_yeon', 'bw_soksa'],
    shortDesc: '화상 폭발 + 지속 불길',
    plainDesc: '[도술] 주작 화염 부적 폭발 + 적에게 강한 화상(5초) 부여!',
    counterTag: '🔥 지속 화상 폭딜',
  },
  st_frost: {
    id: 'st_frost', weaponCls: 'staff', label: '서리 묶기', short: '서리묶기', icon: '❄️', cat: 'disrupt', school: 'dosul', col: '#38bdf8',
    bossFloor: 0, unlockGold: 0, cd: 5.0, bestSlot: 0, isBasic: true,
    beats: ['sw_yeon', 'sw_baldo', 'bl_naeryeo', 'sp_yeonhwan', 'bw_gwantong'],
    shortDesc: '적 다음 초식 2.0s 동결',
    plainDesc: '[도술] 서리 부적으로 강타 + 상대 다음 무공 초식 2.0초 완전 동결!',
    counterTag: '❄️ 적 주력 초식 2초 정지',
  },
  st_ward: {
    id: 'st_ward', weaponCls: 'staff', label: '호신 부적', short: '호신부적', icon: '🛡️', cat: 'defense', school: 'eoyeong', col: '#818cf8',
    bossFloor: 0, unlockGold: 0, cd: 5.0, bestSlot: 2, isBasic: true,
    beats: ['st_fire', 'sp_yeonhwan', 'bl_naeryeo'],
    shortDesc: '방패 12% + 회복 10%·정화',
    plainDesc: '[도술] 태극 호신 부적! 방패 12% + 체력 10% 회복 + 상태이상 즉시 정화!',
    counterTag: '🛡️ 회복·정화 호신술',
  },
};

export const WEAPON_EXTREME_ORDER = [
  'ext_sw_moon', 'ext_sw_counter',
  'ext_bl_pacheon', 'ext_bl_blood',
  'ext_sp_thunder', 'ext_sp_wind',
  'ext_bw_snipe', 'ext_bw_poison',
  'ext_st_freeze', 'ext_st_thunder',
];

export const WEAPON_EXTREMES = {
  ext_sw_moon:    { id: 'ext_sw_moon',    weaponCls: 'hwando', label: '월광 검기연타', short: '검기연타', icon: '🌙', col: '#5eead4', roleTag: '연격 극대화',  counterTag: '도술·활 저격',     desc: '초식 발동마다 월광 검기 추가타(×0.75) + 치명타 확률 +12%!' },
  ext_sw_counter: { id: 'ext_sw_counter', weaponCls: 'hwando', label: '철벽 방패반격', short: '방패반격', icon: '🛡️', col: '#fde047', roleTag: '방패·반격',   counterTag: '대도·장창 카운터', desc: '방패 보유 중 받는 피해 -24% + 방패 획득량 +30% + 반사 강화!' },
  ext_bl_pacheon: { id: 'ext_bl_pacheon', weaponCls: 'sword',  label: '방패 파쇄도',   short: '방패파쇄', icon: '🔥', col: '#fb923c', roleTag: '방어 분쇄',   counterTag: '방어·반격 카운터', desc: '모든 공격 방패·방어 관통 +28% + 적 방패 파괴 시 전 쿨 -0.8s!' },
  ext_bl_blood:   { id: 'ext_bl_blood',   weaponCls: 'sword',  label: '흡혈 광폭도',   short: '흡혈광폭', icon: '🩸', col: '#f43f5e', roleTag: '흡혈·광폭',   counterTag: '장기전 강자',     desc: '모든 피해의 18% 체력 흡수 + 잃은 체력 비례 피해 최대 +40%!' },
  ext_sp_thunder: { id: 'ext_sp_thunder', weaponCls: 'dagger', label: '뇌전 관통창',   short: '뇌전관통', icon: '⚡', col: '#fbbf24', roleTag: '방어 관통',   counterTag: '중갑·대도 저격',   desc: '공격 방패 관통 +30% + 2번째 초식마다 뇌전 관통 추가타(×0.85)!' },
  ext_sp_wind:    { id: 'ext_sp_wind',    weaponCls: 'dagger', label: '질풍 고속창',   short: '질풍고속', icon: '🌪️', col: '#2dd4bf', roleTag: '고속 제압',   counterTag: '쾌검 연타 봉쇄',  desc: '평타·초식 회전 -15% 가속 + 피격 시 상대 치명타율 15% 둔화!' },
  ext_bw_snipe:   { id: 'ext_bw_snipe',   weaponCls: 'bow',    label: '처형 저격궁',   short: '처형저격', icon: '🎯', col: '#fde047', roleTag: '저격 처형',   counterTag: '느린 적 저격',     desc: '치명 피해 +35% + 적 체력 45% 이하 시 모든 사격 1.35배 처형!' },
  ext_bw_poison:  { id: 'ext_bw_poison',  weaponCls: 'bow',    label: '맹독 회피궁',   short: '맹독회피', icon: '🩸', col: '#4ade80', roleTag: '맹독 카이팅', counterTag: '돌진 근접 카운터', desc: '평타·초식마다 혈독 부여 + 원거리 회피 태세로 받는 피해 -15%!' },
  ext_st_freeze:  { id: 'ext_st_freeze',  weaponCls: 'staff',  label: '빙결 쿨지연',   short: '빙결지연', icon: '❄️', col: '#38bdf8', roleTag: '제어·지연',   counterTag: '콤보형 카운터',   desc: '적 무공 쿨타임 추가 +0.4s 지연 + 동결/화상 적에게 추딜 +22%!' },
  ext_st_thunder: { id: 'ext_st_thunder', weaponCls: 'staff',  label: '방무 천벌낙뢰', short: '천벌낙뢰', icon: '⚡', col: '#c084fc', roleTag: '낙뢰 고정딜', counterTag: '방어·회복 뚫기',   desc: '초식 발동마다 번개 고정딜(방어 무시 +25%) + 화상 위력 +35%!' },
};

export const WEAPON_MARTIAL_TREES = {
  hwando: { weaponCls: 'hwando', label: '검 (쾌검)', basics: ['sw_yeon', 'sw_baldo', 'sw_heul'],       extremes: ['ext_sw_moon', 'ext_sw_counter'] },
  sword:  { weaponCls: 'sword',  label: '도 (대도)', basics: ['bl_naeryeo', 'bl_pagap', 'bl_gihap'], extremes: ['ext_bl_pacheon', 'ext_bl_blood'] },
  dagger: { weaponCls: 'dagger', label: '창 (장창)', basics: ['sp_yeonhwan', 'sp_doljin', 'sp_hoijeon'], extremes: ['ext_sp_thunder', 'ext_sp_wind'] },
  bow:    { weaponCls: 'bow',    label: '활 (각궁)', basics: ['bw_soksa', 'bw_gwantong', 'bw_backstep'], extremes: ['ext_bw_snipe', 'ext_bw_poison'] },
  staff:  { weaponCls: 'staff',  label: '도술 (법장)', basics: ['st_fire', 'st_frost', 'st_ward'],     extremes: ['ext_st_freeze', 'ext_st_thunder'] },
};

export const HIDDEN_CLASS_PREVIEWS = [
  { id: 'hidden_moonsage', label: '월영검선', icon: '🌙', reqA: 'hwando', lvA: 15, reqB: 'staff',  lvB: 10, desc: '쾌검+도술 결합 · 추후 업데이트 히든 직업 해금 예정' },
  { id: 'hidden_skyspear', label: '비룡신장', icon: '⚡', reqA: 'dagger', lvA: 15, reqB: 'bow',    lvB: 10, desc: '장창+각궁 결합 · 추후 업데이트 히든 직업 해금 예정' },
  { id: 'hidden_warlord',  label: '천하대장군', icon: '👹', reqA: 'sword', lvA: 15, reqB: 'dagger', lvB: 10, desc: '대도+장창 결합 · 추후 업데이트 히든 직업 해금 예정' },
];

export function calcMasteryXpNeeded(lv = 1) {
  const l = Math.max(1, Math.min(MAX_WEAPON_MASTERY_LV, Number(lv || 1)));
  return Math.round(60 * (1.28 ** (l - 1)));
}

export function calcMasteryUpgradeCost(lv = 1) {
  const l = Math.max(1, Math.min(MAX_WEAPON_MASTERY_LV, Number(lv || 1)));
  return {
    gold: Math.round(180 * (1.32 ** (l - 1))),
    scrolls: Math.max(1, Math.ceil(l / 4)),
  };
}

export function calcMasteryBonus(lv = 1) {
  const l = Math.max(1, Math.min(MAX_WEAPON_MASTERY_LV, Number(lv || 1)));
  return {
    lv: l,
    statPct: (l - 1) * 2,
    skillPct: Math.round((l - 1) * 4.5),
    statMult: +(1 + (l - 1) * 0.02).toFixed(3),
    skillMult: +(1 + (l - 1) * 0.045).toFixed(3),
  };
}

export function isExtremeUnlocked(masteryLv = 1, bestFloor = 0) {
  return Number(masteryLv || 1) >= EXTREME_UNLOCK_MASTERY_LV || Number(bestFloor || 0) >= EXTREME_UNLOCK_FLOOR;
}

export const TALISMAN_CAT_META = {
  basic:   { id: 'basic',   label: '🔰 기본 3초식', col: '#cbd5e1' },
  tempo:   { id: 'tempo',   label: '⚡ 버프·증폭', col: '#5eead4' },
  defense: { id: 'defense', label: '🛡️ 방어·정화', col: '#fde047' },
  dot:     { id: 'dot',     label: '🔥 공격·폭딜', col: '#fb7185' },
  disrupt: { id: 'disrupt', label: '❄️ 파훼·제어', col: '#38bdf8' },
};

export const BASIC_TOME_ORDER = ['basic_jocheon', 'basic_baeksa', 'basic_yusin'];

export const TALISMAN_ORDER = [
  'gale_charm', 'taegeuk_shield',
  'vermilion_burn', 'dew_cleanse',
  'yinyang_seal', 'venom_needle',
  'armor_shatter', 'xuanwu_freeze',
  'thorns_iron', 'moon_mirror', 'eclipse_leech', 'chrono_reverse',
];

export const ALL_MARTIAL_ORDER = [...BASIC_TOME_ORDER, ...TALISMAN_ORDER];

export const FREE_STARTER_TALISMANS = [];

export const BOSS_TOME_MILESTONES = [
  { floor: 10, bossName: '🔥 화염 도깨비 수장', unlocksSlot: 3, tomes: ['gale_charm', 'taegeuk_shield'] },
  { floor: 20, bossName: '🐉 심연 청룡 수문장', unlocksSlot: 3, tomes: ['vermilion_burn', 'dew_cleanse'] },
  { floor: 30, bossName: '👹 염라 도깨비 장군', unlocksSlot: 3, tomes: ['yinyang_seal', 'venom_needle'] },
  { floor: 40, bossName: '⚔️ 구미호 대장수', unlocksSlot: 3, tomes: ['armor_shatter'] },
  { floor: 50, bossName: '❄️ 현무 설산 대장',   unlocksSlot: 3, tomes: ['xuanwu_freeze'] },
  { floor: 60, bossName: '🛡️ 철벽 귀면 군주',  unlocksSlot: 3, tomes: ['thorns_iron'] },
  { floor: 70, bossName: '🌙 달빛 흑호 대장',   unlocksSlot: 3, tomes: ['moon_mirror'] },
  { floor: 80, bossName: '🦇 혈월 마교 교주',   unlocksSlot: 3, tomes: ['eclipse_leech'] },
  { floor: 90, bossName: '⏳ 성좌 태초 도사',   unlocksSlot: 3, tomes: ['chrono_reverse'] },
  { floor: 100, bossName: '👑 천명 대장군 (제1탑 정상)', unlocksSlot: 3, isAscensionGate: true, tomes: [] },
];

export const TALISMANS = {
  // ── STARTER 3-SLOT BASIC JOSEON FORMS (ALWAYS UNLOCKED FROM 1F!) ──
  basic_jocheon: {
    id: 'basic_jocheon', label: '선공 자세', hanja: '기본 1식', short: '선공자세', icon: '⚡', cat: 'basic', school: 'basic', col: '#cbd5e1',
    bossFloor: 0, unlockGold: 0, cd: 5.0, bestSlot: 0, isBasic: true,
    beats: ['chrono_reverse'],
    shortDesc: '기본 공+15%·타격',
    plainDesc: '[기본 1식] 3초간 공격력 +15% & 평타 1.2배 + 기본 검격!',
    desc: '무예도보통지 기본 1식. 상위 비급을 얻기 전까지 1번 선공으로 활약합니다.',
    counterTag: '기본 1식 · 선공 자세',
  },
  basic_baeksa: {
    id: 'basic_baeksa', label: '급소 찌르기', hanja: '기본 2식', short: '급소찌름', icon: '🗡️', cat: 'basic', school: 'basic', col: '#cbd5e1',
    bossFloor: 0, unlockGold: 0, cd: 5.0, bestSlot: 1, isBasic: true,
    beats: [],
    shortDesc: '기본 급소 일격',
    plainDesc: '[기본 2식] 매서운 직선 찌르기 일격(×1.10)!',
    desc: '무예도보통지 기본 2식. 단단하지만 심화 비급으로 교체하면 훨씬 강해집니다.',
    counterTag: '기본 2식 · 정면 찌르기',
  },
  basic_yusin: {
    id: 'basic_yusin', label: '기본 방패', hanja: '기본 3식', short: '기본방패', icon: '🛡️', cat: 'basic', school: 'basic', col: '#cbd5e1',
    bossFloor: 0, unlockGold: 0, cd: 5.0, bestSlot: 2, isBasic: true,
    beats: ['vermilion_burn'],
    shortDesc: '기본 체력 9% 방어',
    plainDesc: '[기본 3식] 몸을 돌려 최대 체력 9% 기본 방패 전개!',
    desc: '무예도보통지 기본 3식. 태극 방패·치유 정화 파밍 시 업그레이드할 수 있습니다.',
    counterTag: '기본 3식 · 기본 방어',
  },

  // ── 12 FARMABLE JOSEON MARTIAL ARTS (10F ~ 90F · 4 SCHOOLS!) ──
  gale_charm: {
    id: 'gale_charm', label: '질풍 가속', hanja: '검기 연타', short: '질풍가속', icon: '🌙', cat: 'tempo', school: 'bonguk', col: '#5eead4',
    bossFloor: 10, unlockGold: 0, cd: 5.0, bestSlot: 0,
    beats: ['chrono_reverse', 'dew_cleanse', 'basic_yusin'],
    shortDesc: '공+25% · 평타 1.5배',
    plainDesc: '[검기 연타] 3.5초간 공격력 +25% & 무기 평타 속도 1.5배! (1번 선공 추천)',
    desc: '빠른 연타 신법. 1번에 두면 평타와 이어지는 초식이 폭발적으로 빨라집니다.',
    counterTag: '🌙검기 연타 · 1번 선공 평타 가속',
  },
  taegeuk_shield: {
    id: 'taegeuk_shield', label: '태극 방패', hanja: '방패 수호', short: '태극방패', icon: '🛡️', cat: 'defense', school: 'eoyeong', col: '#fde047',
    bossFloor: 10, unlockGold: 0, cd: 5.0, bestSlot: 0,
    beats: ['vermilion_burn', 'gale_charm', 'eclipse_leech', 'moon_mirror', 'basic_baeksa'],
    shortDesc: '체력 14% 태극 방패',
    plainDesc: '[방패 수호] 체력 14% 단단한 방패 전개! 상대 화염·폭딜 정면 방어',
    desc: '산처럼 움직이지 않는 방어 자세. 쾌검 평타와 짝을 이루면 방패마다 즉시 발도합니다.',
    counterTag: '🛡️방패 수호 · 폭딜 방어 & 쾌검 즉시 발도',
  },
  vermilion_burn: {
    id: 'vermilion_burn', label: '화염 강타', hanja: '방어 관통', short: '화염강타', icon: '🔥', cat: 'dot', school: 'jedok', col: '#f97316',
    bossFloor: 20, unlockGold: 0, cd: 5.0, bestSlot: 1,
    beats: ['gale_charm', 'yinyang_seal', 'chrono_reverse', 'venom_needle', 'basic_jocheon'],
    shortDesc: '용화염 강타 + 화상',
    plainDesc: '[방어 관통] 화염 대베기 + 화상 누적! (비방패 상대에 특효)',
    desc: '묵직하게 내리쳐 강한 화상을 남기는 주력 공격 초식입니다.',
    counterTag: '💥방어 관통 · 비방패/버프 적 주력 폭딜',
  },
  dew_cleanse: {
    id: 'dew_cleanse', label: '치유 정화', hanja: '방패 수호', short: '치유정화', icon: '💚', cat: 'defense', school: 'eoyeong', col: '#4ade80',
    bossFloor: 20, unlockGold: 0, cd: 5.0, bestSlot: 1,
    beats: ['vermilion_burn', 'venom_needle', 'xuanwu_freeze'],
    shortDesc: '회복+독·화상·빙결 해제',
    plainDesc: '[방패 수호] 체력 12% 회복 + 화상·혈독·빙결 전부 즉시 정화!',
    desc: '수호 치유술. 상대 화염 강타·관통 독침 직후 칸에 두면 효과를 깔끔히 지웁니다.',
    counterTag: '🛡️방패 수호 · 화상/혈독/빙결 정화',
  },
  yinyang_seal: {
    id: 'yinyang_seal', label: '기세 증폭', hanja: '검기 연타', short: '기세증폭', icon: '🔋', cat: 'tempo', school: 'bonguk', col: '#a7f3d0',
    bossFloor: 30, unlockGold: 0, cd: 5.0, bestSlot: 0,
    beats: ['taegeuk_shield', 'chrono_reverse'],
    shortDesc: '다음 초식 1.65배 증폭',
    plainDesc: '[검기 연타] 신속 타격 + 바로 다음 내 초식 위력 1.65배 증폭!',
    desc: '곧바로 파고들어 기세를 넘기는 연계술. 1·2번에 두면 뒷 초식이 1.65배 폭발합니다.',
    counterTag: '🌙검기 연타 · 다음 초식 1.65배 증폭',
  },
  venom_needle: {
    id: 'venom_needle', label: '관통 독침', hanja: '상태 제어', short: '관통독침', icon: '🩸', cat: 'dot', school: 'dosul', col: '#fb7185',
    bossFloor: 30, unlockGold: 0, cd: 5.0, bestSlot: 1,
    beats: ['taegeuk_shield', 'thorns_iron', 'basic_yusin'],
    shortDesc: '방패 무시 혈독 2배',
    plainDesc: '[상태 제어] 방패를 관통하는 고정 독! 상대 방패 중이면 독 2배!',
    desc: '적 방패를 꿰뚫는 은밀한 독술. 방패 탱커의 천적입니다.',
    counterTag: '❄️상태 제어 · 방패 탱커 하드 카운터',
  },
  armor_shatter: {
    id: 'armor_shatter', label: '방패 분쇄', hanja: '방어 관통', short: '방패분쇄', icon: '💥', cat: 'disrupt', school: 'jedok', col: '#fbbf24',
    bossFloor: 40, unlockGold: 0, cd: 5.0, bestSlot: 1,
    beats: ['taegeuk_shield', 'thorns_iron', 'basic_yusin'],
    shortDesc: '방패·가시 전량 분쇄',
    plainDesc: '[방어 관통] 적 방패·가시를 전부 깨뜨리고 부순만큼 추가 폭딜!',
    desc: '방패와 반사 결계를 단번에 부수는 갑옷 파괴 검기. 상대 방패 칸에 맞추세요!',
    counterTag: '💥방어 관통 · 방패·가시 즉시 분쇄',
  },
  xuanwu_freeze: {
    id: 'xuanwu_freeze', label: '서리 동결', hanja: '상태 제어', short: '서리동결', icon: '❄️', cat: 'disrupt', school: 'dosul', col: '#38bdf8',
    bossFloor: 50, unlockGold: 0, cd: 5.0, bestSlot: 0,
    beats: ['gale_charm', 'yinyang_seal', 'vermilion_burn', 'eclipse_leech', 'moon_mirror'],
    shortDesc: '적 다음 초식 2.0s 정지',
    plainDesc: '[상태 제어] 냉기 강타 + 상대 다음 무공 초식을 2.0초 얼려 정지!',
    desc: '강력한 한기로 상대 핵심 초식의 발동 타이밍을 2초 통째로 끊습니다.',
    counterTag: '❄️상태 제어 · 적 핵심 초식 2초 정지',
  },
  thorns_iron: {
    id: 'thorns_iron', label: '가시 방패 반격', hanja: '방패 수호', short: '가시반격', icon: '🌵', cat: 'defense', school: 'eoyeong', col: '#fb923c',
    bossFloor: 60, unlockGold: 0, cd: 5.0, bestSlot: 1,
    beats: ['gale_charm', 'vermilion_burn', 'eclipse_leech'],
    shortDesc: '방패 + 3.2s 가시 반사',
    plainDesc: '[방패 수호] 방패 획득 + 3.2초간 맞을 때마다 38% 가시 반사!',
    desc: '단단히 버티며 되받아치는 반격 방어술. 질풍 가속·연타 상대를 자멸시킵니다.',
    counterTag: '🛡️방패 수호 · 고속 연타 반사 카운터',
  },
  moon_mirror: {
    id: 'moon_mirror', label: '잔상 복제', hanja: '검기 연타', short: '잔상복제', icon: '🪞', cat: 'tempo', school: 'bonguk', col: '#e879f9',
    bossFloor: 70, unlockGold: 0, cd: 5.0, bestSlot: 2,
    beats: ['armor_shatter', 'xuanwu_freeze'],
    shortDesc: '직전 내 초식 80% 복제',
    plainDesc: '[검기 연타] 방금 쓴 내 초식을 80% 위력으로 1번 더 발동! (2·3번 추천)',
    desc: '직전 초식을 그대로 한 번 더 쓰는 궁극 연계. 주력 공격·방패 뒤에 두면 2연타가 터집니다.',
    counterTag: '🌙검기 연타 · 직전 초식 2연타 복제',
  },
  eclipse_leech: {
    id: 'eclipse_leech', label: '흡혈 일섬', hanja: '방어 관통', short: '흡혈일섬', icon: '🦇', cat: 'dot', school: 'jedok', col: '#c084fc',
    bossFloor: 80, unlockGold: 0, cd: 5.0, bestSlot: 2,
    beats: ['dew_cleanse', 'thorns_iron', 'armor_shatter'],
    shortDesc: '피해 50% 흡혈 (3번 1.5x)',
    plainDesc: '[방어 관통] 일격 + 피해 50% 흡혈! (3번 결전 칸 배치 시 위력 1.5배)',
    desc: '결전의 흡혈 일격. 3번 칸에 두면 승부를 뒤집는 역전기가 됩니다.',
    counterTag: '💥방어 관통 · 3번 결전 역전 피니셔',
  },
  chrono_reverse: {
    id: 'chrono_reverse', label: '쿨타임 역전', hanja: '상태 제어', short: '쿨역전', icon: '⏳', cat: 'disrupt', school: 'dosul', col: '#818cf8',
    bossFloor: 90, unlockGold: 0, cd: 5.0, bestSlot: 1,
    beats: ['gale_charm', 'yinyang_seal', 'moon_mirror', 'eclipse_leech'],
    shortDesc: '적 쿨 +1.2s · 내 쿨 -1.0s',
    plainDesc: '[상태 제어] 상대 초식 1.2초 밀고 + 내 다른 초식 1.0초 즉시 당기기!',
    desc: '시간을 비트는 제어술. 상대 초식은 늦추고 내 결전 초식을 앞당깁니다.',
    counterTag: '❄️상태 제어 · 적 지연 + 내 초식 가속',
  },
  ...MARTIAL_SKILLS,
};

export const BOARD_PRESETS = [
  { id: 'bonguk',  label: '🌙 검기 연타 세트',  board: ['gale_charm', 'yinyang_seal', 'moon_mirror'], desc: '질풍 가속 → 기세 증폭 → 잔상 복제 (3초식 연타)' },
  { id: 'eoyeong', label: '🛡️ 방패 수호 세트', board: ['taegeuk_shield', 'dew_cleanse', 'thorns_iron'], desc: '태극 방패 → 치유 정화 → 가시 방패 반격 (3초식 방어)' },
  { id: 'jedok',   label: '💥 방어 관통 세트',  board: ['vermilion_burn', 'armor_shatter', 'eclipse_leech'], desc: '화염 강타 → 방패 분쇄 → 흡혈 일섬 (3초식 관통)' },
  { id: 'dosul',   label: '❄️ 상태 제어 세트',  board: ['xuanwu_freeze', 'venom_needle', 'chrono_reverse'], desc: '서리 동결 → 관통 독침 → 쿨타임 역전 (3초식 제어)' },
];

export function getUnlockedMartialSlots(_bestFloor = 0) {
  return 3; // v7.0: 기본 3초식(조천세·백사출동·유신세) 1층부터 전원 개방! 보스 파밍으로 업그레이드 교체!
}

export function getNextSlotUnlockFloor(_bestFloor = 0) {
  return null;
}

export function getBossUnlockedTomes(bestFloor = 0) {
  const bf = Math.max(0, Number(bestFloor || 0));
  return TALISMAN_ORDER.filter(id => (TALISMANS[id]?.bossFloor || 999) <= bf);
}

export function getBossTomesAtFloor(floor) {
  const fl = Number(floor || 0);
  return TALISMAN_ORDER.filter(id => TALISMANS[id]?.bossFloor === fl);
}

export function getNextBossTomeMilestone(bestFloor = 0) {
  const bf = Math.max(0, Number(bestFloor || 0));
  return BOSS_TOME_MILESTONES.find(m => m.floor > bf && Array.isArray(m.tomes) && m.tomes.length > 0) || null;
}

export function getDefaultBoardForWeapon(cls = 'hwando', _unlockedSet = null, _maxSlots = 3) {
  const tree = WEAPON_MARTIAL_TREES[cls] || WEAPON_MARTIAL_TREES.hwando;
  return [...tree.basics];
}

export function normalizeBoardForWeapon(rawBoard = null, cls = 'hwando') {
  const tree = WEAPON_MARTIAL_TREES[cls] || WEAPON_MARTIAL_TREES.hwando;
  const allowed = new Set(tree.basics);
  const src = Array.isArray(rawBoard) ? rawBoard : [];
  const out = [];
  const seen = new Set();
  for (const id of src) {
    if (out.length >= 3) break;
    if (allowed.has(id) && !seen.has(id)) {
      out.push(id);
      seen.add(id);
    }
  }
  for (const id of tree.basics) {
    if (out.length >= 3) break;
    if (!seen.has(id)) {
      out.push(id);
      seen.add(id);
    }
  }
  return out;
}

export function normalizeBoard(rawBoard = null, unlockedSet = null, maxSlots = 3) {
  const cap = Math.max(0, Math.min(3, Number(maxSlots ?? 3)));
  if (cap === 0) return [];
  const src = Array.isArray(rawBoard) ? rawBoard : [];
  const out = [];
  const seen = new Set();

  for (const id of src) {
    if (out.length >= cap) break;
    if (id === 'weapon') continue;
    const t = TALISMANS[id];
    const isBasic = BASIC_TOME_ORDER.includes(id);
    if (t && !seen.has(id) && (isBasic || !unlockedSet || unlockedSet.has(id))) {
      out.push(id);
      seen.add(id);
    }
  }

  // Fill remaining unlocked farmable slots only if explicitly unlockedSet provided, else starter basic forms
  if (unlockedSet && unlockedSet.size > 0) {
    for (const id of TALISMAN_ORDER) {
      if (out.length >= cap) break;
      if (unlockedSet.has(id) && !seen.has(id)) {
        out.push(id);
        seen.add(id);
      }
    }
  }
  for (const id of BASIC_TOME_ORDER) {
    if (out.length >= cap) break;
    if (!seen.has(id)) {
      out.push(id);
      seen.add(id);
    }
  }
  return out;
}

export function resolveBoardSlotIds(board, _weaponCls = 'hwando', maxSlots = 3) {
  return normalizeBoard(board, null, maxSlots);
}

export function calcDuelFighterStats(weapon, _armorId = 'none', extremeId = null, masteryLv = 1) {
  const lv = Math.max(0, Number(weapon?.lv || 0));
  const cls = WEAPON_CLASSES[weapon?.cls] ? weapon.cls : 'hwando';
  const wMeta = DUEL_WEAPONS_V5[cls] || DUEL_WEAPONS_V5.hwando;
  const arm = DUEL_NEUTRAL_ARMOR;
  const pureStars = Math.max(0, Math.min(getUnlockedRawSlots(lv), Number(weapon?.pureStars || 0)));
  const pureMult = 1 + pureStars * 0.03;
  const atk = Math.round(54 * (1.048 ** lv) * wMeta.duelAtkMult * pureMult);
  const maxHp = Math.round(850 * (1.048 ** lv) * wMeta.duelHpMult * pureMult);
  const cp = Math.round(atk * 10 + maxHp * 1.15);

  // v9.2 8-Stat Symmetric Architecture (Base 2 + Offense 3 + Defense 3)
  let crit = (wMeta.critChance || 0.15) + pureStars * 0.01;
  let combo = wMeta.combo || 0.06;
  let pen = wMeta.pen || 0.08;
  let defense = (wMeta.defense || 8) + Math.floor(Math.max(0, Number(masteryLv || 1) - 1) / 5);
  let dodge = wMeta.dodge || 0.06;
  let counter = wMeta.counter || 0.06;

  if (extremeId === 'ext_sw_moon') { crit += 0.10; pen += 0.10; combo += 0.07; }
  else if (extremeId === 'ext_sw_counter') { defense += 6; counter += 0.08; }
  else if (extremeId === 'ext_bl_pacheon') { pen += 0.10; }
  else if (extremeId === 'ext_bl_blood') { defense += 2; counter += 0.04; pen += 0.02; }
  else if (extremeId === 'ext_sp_thunder') { pen += 0.22; combo += 0.13; crit += 0.10; }
  else if (extremeId === 'ext_sp_wind') { dodge += 0.09; combo += 0.13; }
  else if (extremeId === 'ext_bw_snipe') { crit += 0.10; pen += 0.12; }
  else if (extremeId === 'ext_bw_poison') { dodge += 0.03; combo += 0.04; }
  else if (extremeId === 'ext_st_freeze') { defense += 3; }
  else if (extremeId === 'ext_st_thunder') { pen += 0.14; crit += 0.08; combo += 0.06; }

  crit = +Math.min(DUEL_STAT_CAPS.crit, crit).toFixed(3);
  combo = +Math.min(DUEL_STAT_CAPS.combo, combo).toFixed(3);
  pen = +Math.min(DUEL_STAT_CAPS.pen, pen).toFixed(3);
  dodge = +Math.min(DUEL_STAT_CAPS.dodge, dodge).toFixed(3);
  counter = +Math.min(DUEL_STAT_CAPS.counter, counter).toFixed(3);
  const defDrPct = calcArmorReduction(defense, 0, false).drPct;

  return {
    atk, maxHp, cp, pureStars, wMeta, arm,
    crit, combo, pen, defense, defDrPct, dodge, counter,
  };
}

/**
 * Direct head-to-head 1v1 / 2v2 / 3v3 timeline matchup evaluator!
 * Compares each player slot against the rival's same-time slot (and previous lingering buff/shield).
 */
export function evaluateTimelineMatchup(myBoard = [], rivalBoard = []) {
  const mb = Array.isArray(myBoard) ? myBoard : [];
  const rb = Array.isArray(rivalBoard) ? rivalBoard : [];
  const out = [];

  for (let idx = 0; idx < 3; idx++) {
    const myId = mb[idx] || null;
    const foeId = rb[idx] || null;
    if (!myId) {
      out.push({ idx, state: 'empty', badge: foeId ? '⚪ 평타 대응' : '🔒 미해금', reason: '' });
      continue;
    }
    const myT = TALISMANS[myId];
    const foeT = foeId ? TALISMANS[foeId] : null;
    const prevFoeId = idx > 0 ? rb[idx - 1] : null;
    const prevFoeT = prevFoeId ? TALISMANS[prevFoeId] : null;

    if (!myT) {
      out.push({ idx, state: 'even', badge: '⚪ 호각', reason: '' });
      continue;
    }

    const beatsSame = !!(foeId && Array.isArray(myT.beats) && myT.beats.includes(foeId));
    const beatsPrev = !!(prevFoeId && Array.isArray(myT.beats) && myT.beats.includes(prevFoeId));
    const beatenBySame = !!(foeT && Array.isArray(foeT.beats) && foeT.beats.includes(myId));

    if (beatsSame) {
      out.push({ idx, state: 'win', badge: '🟢 정면 카운터!', reason: `${myT.short}이 ${foeT.short}을 완벽 제압!` });
    } else if (beatsPrev) {
      out.push({ idx, state: 'win', badge: '🟢 후속 파훼!', reason: `앞선 ${prevFoeT.short} 효과를 받아침!` });
    } else if (beatenBySame) {
      out.push({ idx, state: 'lose', badge: '🔴 상대 카운터', reason: `${foeT.short}에게 불리한 타이밍` });
    } else if (
      (myId === 'moon_mirror' && idx > 0)
      || (myId === 'eclipse_leech' && idx === 2)
      || (myId === 'yinyang_seal' && idx < mb.length - 1)
      || (myId === 'gale_charm' && idx === 0)
      || (typeof myT.bestSlot === 'number' && myT.bestSlot === idx)
    ) {
      out.push({ idx, state: 'combo', badge: '✨ 최적 위치', reason: `${idx + 1}번 타이밍 효율 극대화!` });
    } else {
      out.push({ idx, state: 'even', badge: foeT ? '⚪ 맞대결' : '⚔️ 선제 우위', reason: '' });
    }
  }
  return out;
}

export function analyzeBoardSynergies(board, _weaponCls = 'hwando') {
  const b = Array.isArray(board) ? normalizeBoard(board, null, Math.min(3, board.length)) : [];
  const links = [];
  const warnings = [];
  const tags = [];
  const slotWarnings = {};
  const connectors = [];

  for (let i = 0; i < b.length - 1; i++) {
    const L = b[i];
    const R = b[i + 1];
    let icon = '→';
    let label = '순차 발동';
    let col = '#64748b';
    let active = false;

    if (L === 'yinyang_seal' || L === 'sw_baldo' || L === 'bl_gihap') {
      icon = L === 'yinyang_seal' ? '⚡×1.65→' : '⚡×1.55→';
      label = `${TALISMANS[R].short} ${L === 'yinyang_seal' ? '1.65배' : '1.55배'} 증폭!`;
      col = '#2dd4bf';
      active = true;
    } else if (R === 'moon_mirror') {
      icon = '→🪞2회';
      label = `${TALISMANS[L].short} 80% 복제!`;
      col = '#e879f9';
      active = true;
    } else if (L === 'gale_charm' || L === 'sw_yeon' || L === 'bw_soksa') {
      icon = '🍃⚡→';
      label = '공속 가속 타고 연타!';
      col = '#5eead4';
      active = true;
    } else if (L === 'taegeuk_shield' && R === 'thorns_iron') {
      icon = '🛡️🌵→';
      label = '철벽+가시 중첩!';
      col = '#fde047';
      active = true;
    }
    connectors.push({ active, icon, label, col, dir: active ? 'right' : 'none' });
  }

  for (let i = 0; i < b.length; i++) {
    const id = b[i];
    if (id === 'yinyang_seal') {
      if (i < b.length - 1) {
        links.push(`🔋 음양(${i + 1}번) → ${TALISMANS[b[i + 1]].icon}${TALISMANS[b[i + 1]].label}(${i + 2}번) 위력 1.65배 폭발!`);
      } else if (b.length >= 2) {
        warnings.push('💡 음양연쇄결은 1·2번에 두면 바로 다음 주력 초식을 1.65배 증폭합니다!');
        slotWarnings[i] = '💡 앞칸추천';
      }
    }
    if (id === 'moon_mirror') {
      if (i > 0) {
        links.push(`🪞 월광환영결(${i + 1}번) → 직전 ${TALISMANS[b[i - 1]].icon}${TALISMANS[b[i - 1]].label} 80% 복제!`);
      } else if (b.length >= 2) {
        warnings.push('⚠️ 월광환영결은 2·3번에 둬야 직전 무공 초식을 복제할 수 있습니다!');
        slotWarnings[i] = '⚠️ 뒤칸추천';
      }
    }
    if (id === 'eclipse_leech') {
      if (i === 2) {
        links.push('🦇 월식흡성결 3번 결전 배치 → 위력 1.5배 강화!');
      } else if (b.length === 3) {
        warnings.push('💡 월식흡성결은 3번 결전 칸에 두면 위력이 1.5배로 폭증합니다!');
        slotWarnings[i] = '💡 3번추천';
      }
    }
    if (id === 'gale_charm' && i === 0) {
      links.push('🍃 질풍보법 1번 선공 → 1.0초부터 공격+25% · 평타 1.5배 돌입!');
    }
  }

  const schoolCounts = {};
  for (const id of b) {
    const sc = TALISMANS[id]?.school;
    if (sc && MARTIAL_SCHOOLS[sc]) schoolCounts[sc] = (schoolCounts[sc] || 0) + 1;
  }
  const schoolSynergies = [];
  for (const [sid, cnt] of Object.entries(schoolCounts)) {
    if (cnt >= 2) {
      const m = MARTIAL_SCHOOLS[sid];
      schoolSynergies.push({
        schoolId: sid, count: cnt, tier: cnt >= 3 ? 3 : 2,
        name: `${m.icon} ${m.label} ${cnt >= 3 ? '3초식 극의!' : '2초식 각성'}`,
        icon: m.icon, col: m.col,
        desc: cnt >= 3 ? m.bonus3Desc : m.bonus2Desc,
      });
      links.unshift(`${m.icon} <b>${m.label} ${cnt}/3</b> — ${cnt >= 3 ? m.bonus3Desc : m.bonus2Desc}`);
    }
  }

  const archetypeLabel = schoolSynergies[0]
    ? `${schoolSynergies[0].icon} ${MARTIAL_SCHOOLS[schoolSynergies[0].schoolId].label}`
    : (b.includes('armor_shatter') || b.includes('venom_needle')
      ? '🩸 탱커 분쇄'
      : (b.includes('xuanwu_freeze') || b.includes('chrono_reverse')
        ? '❄️ 타이밍 제압'
        : (b.includes('taegeuk_shield') || b.includes('thorns_iron')
          ? '🛡️ 철벽·반격'
          : (b.includes('vermilion_burn') ? '🔥 화상·폭딜' : '⚔️ 기본 3초식'))));

  return {
    links, warnings, tags, connectors, slotWarnings, schoolCounts, schoolSynergies,
    avgCd: b.length ? 5.0 : 0,
    archetypeLabel,
  };
}

function _boardPermutations(arr) {
  if (arr.length <= 1) return [[...arr]];
  const out = [];
  for (let i = 0; i < arr.length; i++) {
    const rest = arr.slice(0, i).concat(arr.slice(i + 1));
    for (const sub of _boardPermutations(rest)) out.push([arr[i], ...sub]);
  }
  return out;
}

/**
 * Evaluate all permutations of the player's equipped tomes (<= 3! = 6) against
 * BOTH self combo flow and optional rival 3-slot timeline counters!
 */
export function optimizeBoardOrder(board, _weaponCls = 'hwando', rivalBoard = null) {
  const src = Array.isArray(board) ? normalizeBoard(board, null, 3) : [];
  if (src.length <= 1) return src;
  const perms = _boardPermutations(src);
  const rb = Array.isArray(rivalBoard) ? normalizeBoard(rivalBoard, null, 3) : [];
  let best = src;
  let bestScore = -Infinity;

  for (const p of perms) {
    const syn = analyzeBoardSynergies(p);
    let score = syn.connectors.filter(c => c.active).length * 22 - syn.warnings.length * 36;

    // Self timeline role bonuses
    const idxGale = p.indexOf('gale_charm');
    if (idxGale === 0) score += 28;
    else if (idxGale === p.length - 1) score -= 18;

    const idxYin = p.indexOf('yinyang_seal');
    if (idxYin >= 0) {
      if (idxYin < p.length - 1) {
        const nextId = p[idxYin + 1];
        score += 32 + (['vermilion_burn', 'eclipse_leech', 'armor_shatter', 'venom_needle'].includes(nextId) ? 14 : 0);
      } else {
        score -= 35;
      }
    }

    const idxMir = p.indexOf('moon_mirror');
    if (idxMir >= 0) {
      if (idxMir === 0) score -= 42;
      else {
        const prevId = p[idxMir - 1];
        score += 24 + (['vermilion_burn', 'eclipse_leech', 'taegeuk_shield', 'venom_needle', 'armor_shatter'].includes(prevId) ? 18 : 0);
      }
    }

    const idxEc = p.indexOf('eclipse_leech');
    if (idxEc >= 0) {
      if (idxEc === p.length - 1) score += p.length === 3 ? 32 : 16;
      else if (idxEc === 0) score -= 10;
    }

    const idxJc = p.indexOf('basic_jocheon');
    if (idxJc === 0) score += 16;

    // v8.0 Weapon-specific skill slot synergies
    for (const leadId of ['sw_yeon', 'bl_gihap', 'sp_doljin', 'bw_soksa', 'st_frost']) {
      const idx = p.indexOf(leadId);
      if (idx === 0) score += 26;
      else if (idx === p.length - 1) score -= 12;
    }
    for (const ampId of ['sw_baldo', 'bl_gihap']) {
      const idx = p.indexOf(ampId);
      if (idx >= 0 && idx < p.length - 1) score += 24;
      else if (idx === p.length - 1) score -= 24;
    }
    for (const finId of ['bl_naeryeo', 'bw_gwantong']) {
      const idx = p.indexOf(finId);
      if (idx === p.length - 1) score += 24;
      else if (idx === 0) score -= 14;
    }

    // Head-to-head rival slot counter bonus!
    if (rb.length > 0) {
      const matchups = evaluateTimelineMatchup(p, rb);
      for (const m of matchups) {
        if (m.state === 'win') score += 34;
        else if (m.state === 'lose') score -= 24;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  }
  return best;
}

export function getRivalRecommendedTomes(rivalBoard = null, rivalCls = 'hwando') {
  const b = Array.isArray(rivalBoard) ? normalizeBoard(rivalBoard, null, 3) : [];
  const rec = new Set();
  if (b.some(id => ['taegeuk_shield', 'thorns_iron', 'sw_heul', 'sp_hoijeon', 'st_ward', 'bw_backstep'].includes(id))) {
    rec.add('bl_pagap');
    rec.add('sp_doljin');
    rec.add('bw_gwantong');
  }
  if (rivalCls === 'dagger' || rivalCls === 'staff' || b.some(id => ['vermilion_burn', 'venom_needle', 'st_fire', 'sp_yeonhwan'].includes(id))) {
    rec.add('sp_hoijeon');
    rec.add('st_ward');
    rec.add('sw_heul');
  }
  if (b.some(id => ['gale_charm', 'yinyang_seal', 'sw_yeon', 'bw_soksa', 'bl_gihap'].includes(id)) || rivalCls === 'bow' || rivalCls === 'hwando') {
    rec.add('st_frost');
    rec.add('bw_backstep');
  }
  return rec;
}

export function getRivalCounterHint(rivalBoard = null, rivalArmorOrCls = null, rivalClsArg = 'hwando') {
  const rivalCls = (typeof rivalArmorOrCls === 'string' && WEAPON_CLASSES[rivalArmorOrCls])
    ? rivalArmorOrCls
    : rivalClsArg;
  const b = Array.isArray(rivalBoard) ? normalizeBoard(rivalBoard, null, 3) : [];
  const hasShield = b.some(id => ['taegeuk_shield', 'thorns_iron', 'sw_heul', 'sp_hoijeon', 'st_ward', 'bw_backstep'].includes(id));
  const hasDot = rivalCls === 'dagger' || rivalCls === 'staff' || b.some(id => ['vermilion_burn', 'venom_needle', 'st_fire', 'sp_yeonhwan'].includes(id));
  const hasSpeed = b.some(id => ['gale_charm', 'yinyang_seal', 'sw_yeon', 'bw_soksa', 'bl_gihap'].includes(id)) || rivalCls === 'bow';
  const hints = [];
  if (hasShield) hints.push('🛡️ 상대 방어 초식 칸에 [관통·파갑] 초식이나 파갑/독 극의를 정면 배치!');
  else if (hasDot) hints.push('🔥 상대 화상·출혈 뒤에 [막기·호신] 정화 초식 배치로 카운터!');
  else if (hasSpeed) hints.push('⚡ 상대 선공 가속에 [서리·뒷걸음·반사막기]로 템포 끊기!');
  else hints.push('💡 위아래 같은 번호(1→2→3번) 초식 상성이나 극의로 카운터를 노리세요!');
  return hints[0];
}

export function getUnlockedRawSlots(lv = 0) {
  const l = Math.max(0, Number(lv || 0));
  if (l >= 20) return MAX_RAW_BONUS; // 6 slots (+18% ATK/HP, +6% Crit)
  if (l >= 15) return 4;             // 4 slots (+12% ATK/HP, +4% Crit)
  if (l >= 10) return 2;             // 2 slots (+6% ATK/HP, +2% Crit)
  return 0;
}

export function getNextRawSlotMilestone(lv = 0) {
  const l = Math.max(0, Number(lv || 0));
  if (l < 10) return { nextLv: 10, nextSlots: 2 };
  if (l < 15) return { nextLv: 15, nextSlots: 4 };
  if (l < 20) return { nextLv: 20, nextSlots: 6 };
  return null;
}

export const WEAPON_ORDER = ['sword', 'hwando', 'dagger', 'bow', 'staff'];
export const ARMOR_ORDER = ['heavy', 'light', 'robe'];
export const ENCHANT_ORDER = ['gale', 'aegis', 'frostveil', 'thorns', 'leech', 'stormstart'];

export const WEAPON_CLASSES = {
  sword: {
    id: 'sword', label: '대도', grip: '2H', gripLabel: '양손', icon: '⚔️', ranged: false,
    tagline: '3타 슈퍼아머 · 기력 분쇄 · 갑옷 깨기 (정통 도)',
    baseAtkMult: 1.24, baseHpMult: 1.07, baseArmorPen: 0.20,
    baseCd: 0.44, visMinCd: 0.34, range: 96,
    offhands: ['twohand'], defaultOffhand: 'twohand', defaultArmor: 'heavy',
    finisherName: '대도 폭쇄 일격',
    gimmick: {
      icon: '💥', name: '갑옷 깨기 · 슈퍼아머',
      short: '3타 슈아 + 기력-18·방어감소',
      desc: '3타 차징 중 밀치기/속박 면역(슈퍼아머) · 적중 시 상대 기력 -18 분쇄 + 2.5초 방어감소(+15% 피해)!',
    },
    tierNames: ['무쇠 대도', '백강 대도', '청옥 대도', '달빛 용린도', '성좌 대도'],
    col: '#fb923c',
  },
  hwando: {
    id: 'hwando', label: '쾌검', grip: '1H', gripLabel: '한손', icon: '🗡️', ranged: false,
    tagline: '빠른 발도 · 검기 응축 · 반사 막기 (정통 검)',
    baseAtkMult: 1.05, baseHpMult: 1.03, baseArmorPen: 0.10,
    baseCd: 0.38, visMinCd: 0.30, range: 90,
    offhands: ['shield', 'solo'], defaultOffhand: 'shield', defaultArmor: 'heavy',
    finisherName: '쾌검 달빛 발도',
    gimmick: {
      icon: '🌙', name: '검기 응축 (4스택)',
      short: '피격 4스택 → 돌진 발도+회복',
      desc: '피격마다 🌙검기 +1 → 4스택 시 60px 순간 돌진 발도(×1.32 치명) + 최대 HP 4% 즉시 회복!',
    },
    tierNames: ['무쇠 쾌검', '백강 쾌검', '청룡 보검', '달빛 신검', '성좌 쾌검'],
    col: '#fde047',
  },
  dagger: {
    id: 'dagger', label: '장창', grip: '1H', gripLabel: '창술', icon: '🔱', ranged: false,
    tagline: '연속 관통 찌르기 · 돌진 돌파 (정통 창)',
    baseAtkMult: 1.02, baseHpMult: 1.01, baseArmorPen: 0.08,
    baseCd: 0.30, visMinCd: 0.24, range: 78,
    offhands: ['dual', 'solo'], defaultOffhand: 'dual', defaultArmor: 'light',
    finisherName: '장창 3연 관통',
    gimmick: {
      icon: '🔱', name: '5연타 출혈 폭발',
      short: '5타 출혈 폭파 + 돌진 연창',
      desc: '타격마다 🩸관통 표식 누적 → 5스택 시 방어 무시 관통 폭발 + 55px 전진 돌진 + 공속 +20%!',
    },
    tierNames: ['무쇠 장창', '백강 장창', '청룡 장창', '붉은 달 장창', '성좌 장창'],
    col: '#fb7185',
  },
  bow: {
    id: 'bow', label: '각궁', grip: '2H', gripLabel: '양손', icon: '🏹', ranged: true,
    tagline: '원거리 2연발 저격 · 🌪️돌풍 넉백+⛓️속박 (정통 활)',
    baseAtkMult: 1.09, baseHpMult: 0.94, baseArmorPen: 0.14,
    baseCd: 0.36, visMinCd: 0.30, range: 245,
    offhands: ['twohand'], defaultOffhand: 'twohand', defaultArmor: 'light',
    finisherName: '유성 화살비 폭격',
    gimmick: {
      icon: '🎯', name: '정밀 2연발 · 🌪️돌풍 속박',
      short: '120px↑ 2연발 + 밀착 넉백·속박',
      desc: '거리 120px↑ 유지 시 치명 +24%·2연발(×1.24)! 적 밀착(98px↓) 시 🌪️돌풍 화살(64px 넉백 + 0.9s ⛓️속박)!',
    },
    tierNames: ['쇠뿔 각궁', '청옥 각궁', '흑각 신궁', '백호 신궁', '성좌 각궁'],
    col: '#5eead4',
  },
  staff: {
    id: 'staff', label: '도술', grip: '2H', gripLabel: '양손', icon: '🔮', ranged: true,
    tagline: '부적 도술 · 💫낙뢰 기절 · ❄️서리 파동 (도술)',
    baseAtkMult: 1.07, baseHpMult: 0.95, baseArmorPen: 0.22,
    baseCd: 0.44, visMinCd: 0.36, range: 230,
    offhands: ['twohand'], defaultOffhand: 'twohand', defaultArmor: 'robe',
    finisherName: '도술 벼락 폭풍',
    gimmick: {
      icon: '🔮', name: '부적 낙뢰 · ❄️서리 파동',
      short: '3표식 낙뢰·기절 + 밀착 서리둔화',
      desc: '3표식마다 천둥 낙뢰(×1.35) + 0.62s 💫감전 기절 + 필살기 +16%! 밀착 시 ❄️서리 파동(넉백+1.85s 둔화)!',
    },
    tierNames: ['참나무 법장', '청옥 법장', '초승달 법장', '벼락 도술장', '성좌 법장'],
    col: '#38bdf8',
  },
};

export const ARCHETYPE_META = {
  fortress: { id: 'fortress', label: '철벽·CC저항', icon: '🛡️', col: '#fbbf24' },
  agile:    { id: 'agile',    label: '신속·이속↑', icon: '💨', col: '#5eead4' },
  breaker:  { id: 'breaker',  label: '관통·필살↑', icon: '✨', col: '#c084fc' },
};

// =========================================================================
// AXIS 1: UNIVERSAL FREE ARMORS (ZERO Artificial RPS! Pure Albion Traits!)
// =========================================================================
export const ARMORS = {
  heavy: {
    id: 'heavy', label: '중갑', shortDesc: '체력·CC저항', icon: '🦺', col: '#fbbf24', archetype: 'fortress',
    desc: '체력 +23% · 피감 -10% · CC 지속 -25% · 3초 재생 (이속 -12% · 기력소모↑)',
    atkMult: 0.96, spdMult: 0.96, hpMult: 1.23, dmgTakenMult: 0.90,
    critAdd: 0.03, critDmg: 1.80, armorPen: 0.0, execPct: 0, lateMult: 1.0, regenPct: 0.018,
    ultGainMult: 1.00, stamRegenDelta: -1, stamCostDelta: 2,
    moveSpdMult: 0.88, ccResist: 0.25, r1CdMult: 1.00,
  },
  light: {
    id: 'light', label: '경갑', shortDesc: '이속·쿨감↑', icon: '💨', col: '#5eead4', archetype: 'agile',
    desc: '이동속도 +22% · 공속 +14.5% · ①작전 쿨 -18% · 기력 +4/s (카이팅·회전 특화)',
    atkMult: 1.01, spdMult: 1.145, hpMult: 1.075, dmgTakenMult: 1.00,
    critAdd: 0.075, critDmg: 1.86, armorPen: 0.04, execPct: 0.05, lateMult: 1.0, regenPct: 0,
    ultGainMult: 1.05, stamRegenDelta: 4, stamCostDelta: -2,
    moveSpdMult: 1.22, ccResist: 0.00, r1CdMult: 0.82,
  },
  robe: {
    id: 'robe', label: '도포', shortDesc: '관통·필살↑', icon: '✨', col: '#c084fc', archetype: 'breaker',
    desc: '공격 +14% · 방관 +22% · ②필살기 충전 +19% · 6초 천벌 폭주 (유리몸 극딜)',
    atkMult: 1.14, spdMult: 1.035, hpMult: 0.97, dmgTakenMult: 1.01,
    critAdd: 0.095, critDmg: 1.93, armorPen: 0.22, execPct: 0, lateMult: 1.135, regenPct: 0,
    ultGainMult: 1.19, stamRegenDelta: 1, stamCostDelta: 0,
    moveSpdMult: 1.00, ccResist: 0.00, r1CdMult: 1.00,
  },
};

// =========================================================================
// AXIS 1B: 6 FUNCTIONAL UNLOCKABLE ARMOR ENCHANTS (Shared 1 Slot · Free Swap!)
// =========================================================================
export const ARMOR_ENCHANTS = {
  gale: {
    id: 'gale', label: '질풍', icon: '🍃', col: '#5eead4', unlockGold: 0,
    shortDesc: '이속+32%·도약',
    desc: '이동속도 +32% · 카이팅 후퇴↑ · 공속 +9% · 기력 절약 + 벽 몰림 시 도약 반전! (각궁·추격 시너지)',
    moveSpdAdd: 0.32, kiteBackMult: 1.35, atkMult: 1.045, spdMult: 1.09, critAdd: 0.05,
    stamRegenAdd: 4, stamCostAdd: -2, wallVault: true,
  },
  aegis: {
    id: 'aegis', label: '철갑', icon: '🛡️', col: '#fbbf24', unlockGold: 300,
    shortDesc: '위기 보호막',
    desc: '전투당 1회, 체력 48%↓ 도달 시 최대 체력 10% 황금 보호막 즉시 생성! (폭딜·필살기 원샷 방어)',
    shieldTriggerHp: 0.48, shieldPct: 0.10,
  },
  frostveil: {
    id: 'frostveil', label: '빙결', icon: '❄️', col: '#38bdf8', unlockGold: 600,
    shortDesc: '첫CC무시·강인',
    desc: '첫 하드 CC(기절·속박·넉백) 1회 완전 무시 · 강인함 +1초 · CC저항 +15% · 체력 +6.5% (원거리 CC 저격)',
    ccBlockCharges: 1, ccImmuneAdd: 1.0, ccResistAdd: 0.15, hpBon: 1.065,
  },
  thorns: {
    id: 'thorns', label: '가시', icon: '🔥', col: '#fb923c', unlockGold: 900,
    shortDesc: '반사·화상도트',
    desc: '기본 피격 시 11.5% 화염 반사 + 공격자에게 2.2초 화상 도트 부여! (고속 연타·비수 저격)',
    reflectAdd: 0.115, burnPct: 0.06,
  },
  leech: {
    id: 'leech', label: '흡혈', icon: '🩸', col: '#fb7185', unlockGold: 1400,
    shortDesc: '피해 9.2%흡혈',
    desc: '입힌 모든 피해의 9.2% 체력 즉시 흡수! (장기전 · 오토 사냥 무귀환 유지력 최강)',
    lifestealPct: 0.092,
  },
  stormstart: {
    id: 'stormstart', label: '신벌', icon: '⚡', col: '#c084fc', unlockGold: 2000,
    shortDesc: '개전 필살폭주',
    desc: '개전 즉시 필살기 +34% 시작 + 첫 4.5초간 공격 +15.5% · 공속 +8%! (도포·선제 필살 시너지)',
    startUlt: 34, openingSec: 4.5, openingAtkMult: 1.155, openingSpdMult: 1.08,
  },
};

// =========================================================================
// AXIS 2: WEAPON-LOCKED OFFHANDS (Sim-Certified 2H vs 1H Parity!)
// =========================================================================
export const OFFHANDS = {
  twohand: {
    id: 'twohand', label: '양손', shortDesc: '파괴력↑', icon: '👐', col: '#fb923c',
    desc: '양손 무기 전용 · 높은 기본 파괴력과 원거리/슈퍼아머 특화 (방패 ❌)',
    atkMult: 1.00, spdMult: 1.00, hpMult: 1.00, dmgTakenMult: 1.00,
    critAdd: 0.0, critDmgAdd: 0.0, armorPen: 0.0, reflectPct: 0, bleedPct: 0, execPct: 0, parryMult: 1.95,
  },
  shield: {
    id: 'shield', label: '방패', shortDesc: '반사·체력↑', icon: '🛡️', col: '#fde047',
    desc: '한손 환도 전용 · 체력 +15% · 피감 -6% · 13% 반사 · 패링 ×2.25',
    atkMult: 0.92, spdMult: 0.99, hpMult: 1.15, dmgTakenMult: 0.94,
    critAdd: 0.02, critDmgAdd: 0.0, armorPen: 0.0, reflectPct: 0.13, bleedPct: 0, execPct: 0, parryMult: 2.25,
  },
  solo: {
    id: 'solo', label: '일도류', shortDesc: '치명·패링↑', icon: '✋', col: '#fb923c',
    desc: '한손 단독! 공격 +13% · 치명 +11% · 방관 +12% · 패링 ×2.35!',
    atkMult: 1.13, spdMult: 1.05, hpMult: 1.00, dmgTakenMult: 1.00,
    critAdd: 0.11, critDmgAdd: 0.10, armorPen: 0.12, reflectPct: 0, bleedPct: 0.04, execPct: 0.06, parryMult: 2.35,
  },
  dual: {
    id: 'dual', label: '쌍수', shortDesc: '연타·혈독↑', icon: '⚔️', col: '#fb7185',
    desc: '한손 비수 전용 · 공속 +15% · 2타 혈독 2스택 + 출혈 · 빈사 처형 +16%',
    atkMult: 1.00, spdMult: 1.15, hpMult: 0.99, dmgTakenMult: 1.00,
    critAdd: 0.08, critDmgAdd: 0.05, armorPen: 0.06, reflectPct: 0, bleedPct: 0.15, execPct: 0.16, parryMult: 1.95,
  },
};

// =========================================================================
// UNICORN OVERLORD 3-LINE PRIORITY TACTICS (Sim-Certified 45~55% Preset Parity!)
// =========================================================================
export const RULE1_CONDS = {
  foe_heavy:     { id: 'foe_heavy',     label: '상대 강타 시',   short: '강타 시' },
  foe_close:     { id: 'foe_close',     label: '상대 근접 시',   short: '근접 시' },
  self_hp_low:   { id: 'self_hp_low',   label: '내 체력 60%↓',   short: '체력60%↓' },
  self_stam_low: { id: 'self_stam_low', label: '내 기력 60%↓',   short: '기력60%↓' },
};

export const RULE1_ACTS = {
  parry_counter: {
    id: 'parry_counter', label: '🛡️ 패링 반격', short: '패링반격', icon: '🛡️', col: '#fde047',
    stamCost: 22, cd: 3.9,
    desc: '상대 강타 차단 + 반격 일섬 + 0.30초 경직! (기력 -22)',
  },
  backstep: {
    id: 'backstep', label: '🦅 백스텝 회피', short: '백스텝', icon: '🦅', col: '#5eead4',
    stamCost: 15, cd: 2.6,
    desc: '54px 후방 도약 회피 + 필살기 +10 + 다음 타격 치명 확정(+35%)!',
  },
  spirit_heal: {
    id: 'spirit_heal', label: '💚 투혼 회복', short: '투혼회복', icon: '💚', col: '#4ade80',
    stamCost: 18, cd: 3.5,
    desc: '체력 16% 즉시 회복 + 출혈·속박·둔화 정화 + 0.85초 가드!',
  },
  breath: {
    id: 'breath', label: '🧘 호흡 회복', short: '호흡회복', icon: '🧘', col: '#38bdf8',
    stamCost: 0, cd: 2.8,
    desc: '기력 +42 · 필살기 +16 · 체력 2.5% 회복 + 1.5초 공격 +14%!',
  },
};

export const RULE2_CONDS = {
  foe_heavy:     { id: 'foe_heavy',     label: '상대 강타 시 (끊기!)', short: '강타끊기', mult: 1.92, stunSec: 0.60, col: '#fde047', callout: '⚡ 강타 끊기!!' },
  foe_hp_half:   { id: 'foe_hp_half',   label: '상대 체력 50%↓ (처형)', short: '체력50%↓', mult: 2.15, stunSec: 0.35, col: '#fb7185', callout: '💀 일격 필살!!' },
  foe_exhausted: { id: 'foe_exhausted', label: '상대 탈진 시 (응징!)', short: '탈진응징', mult: 2.38, stunSec: 0.55, col: '#e879f9', callout: '💥 탈진 응징!!' },
  stam_ready:    { id: 'stam_ready',    label: '기력 55%↑ 즉시 (선제)', short: '선제즉시', mult: 1.84, stunSec: 0.25, col: '#38bdf8', callout: '🚀 선제 필살!!' },
};

export const RULE3_MOVES = {
  rush: {
    id: 'rush', label: '🔥 전진 압박', short: '전진압박', icon: '🔥', col: '#fb923c',
    desc: '거리 좁혀 고속 난타 (공속 +13% · 공격 +5%, 단 기력 소모↑)',
    preferredDist: 78, spdBon: 1.13, atkBon: 1.05, critBon: 0, stamRegenBon: -2, stamCostDelta: 3, lateBon: 1.0,
    beats: 'kite', weakTo: 'conserve',
  },
  kite: {
    id: 'kite', label: '🦅 거리 유지', short: '거리유지', icon: '🦅', col: '#5eead4',
    desc: '간격 벌려 정밀 견제 (공격 +5% · 치명 +10% · 기력 절약)',
    preferredDist: 172, spdBon: 1.05, atkBon: 1.05, critBon: 0.10, stamRegenBon: 2, stamCostDelta: -1, lateBon: 1.0,
    beats: 'conserve', weakTo: 'rush',
  },
  balanced: {
    id: 'balanced', label: '⚖️ 균형 교전', short: '균형교전', icon: '⚖️', col: '#e2e8f0',
    desc: '안정적인 거리와 기력 회복 (+4/s) — 모든 상대 무난 대응',
    preferredDist: 102, spdBon: 1.02, atkBon: 1.02, critBon: 0.04, stamRegenBon: 4, stamCostDelta: 0, lateBon: 1.0,
    beats: null, weakTo: null,
  },
  conserve: {
    id: 'conserve', label: '🧘 기력 보존', short: '기력보존', icon: '🧘', col: '#fde047',
    desc: '기력 초고속 회복 (+9/s · 소모↓) + 6.5초 후반 +16% 역전!',
    preferredDist: 108, spdBon: 0.98, atkBon: 1.00, critBon: 0.05, stamRegenBon: 9, stamCostDelta: -3, lateBon: 1.16,
    beats: 'rush', weakTo: 'kite',
  },
};

export const TACTIC_PRESETS = [
  { id: 'counter',  label: '🛡️ 철벽 역습', rules: { r1Cond: 'foe_heavy',     r1Act: 'parry_counter', r2Cond: 'foe_heavy',     r3Move: 'balanced' } },
  { id: 'kiter',    label: '🦅 유격 카이팅', rules: { r1Cond: 'foe_close',     r1Act: 'backstep',      r2Cond: 'foe_hp_half',   r3Move: 'kite'     } },
  { id: 'rushdown', label: '🔥 맹공 속전',   rules: { r1Cond: 'self_hp_low',   r1Act: 'spirit_heal',   r2Cond: 'stam_ready',    r3Move: 'rush'     } },
  { id: 'endure',   label: '🧘 호흡 지구전', rules: { r1Cond: 'self_stam_low', r1Act: 'breath',        r2Cond: 'foe_exhausted', r3Move: 'conserve' } },
];

export const AVATAR_THEMES = [
  { id: 'teal',    label: '달빛 청록', icon: '🌙', col: '#2dd4bf' },
  { id: 'crimson', label: '진홍 화염', icon: '🔥', col: '#fb7185' },
  { id: 'gold',    label: '황금 테두리', icon: '👑', col: '#fbbf24' },
  { id: 'violet',  label: '성좌 보라', icon: '🔮', col: '#c084fc' },
];

export function normalizeRules(rules = null) {
  const def = TACTIC_PRESETS[0].rules;
  if (!rules || typeof rules !== 'object') {
    return { ...def, board: [] };
  }
  const pureCnt = Array.isArray(rules.board) ? rules.board.filter(x => x !== 'weapon' && TALISMANS[x]).length : 0;
  const bLen = Math.max(0, Math.min(3, pureCnt));
  return {
    r1Cond: RULE1_CONDS[rules.r1Cond] ? rules.r1Cond : def.r1Cond,
    r1Act:  RULE1_ACTS[rules.r1Act]   ? rules.r1Act  : def.r1Act,
    r2Cond: RULE2_CONDS[rules.r2Cond] ? rules.r2Cond : def.r2Cond,
    r3Move: RULE3_MOVES[rules.r3Move] ? rules.r3Move : def.r3Move,
    board:  normalizeBoard(rules.board, null, bLen),
  };
}

export function getRulesSummary(rules) {
  const r = normalizeRules(rules);
  return `${RULE1_CONDS[r.r1Cond].short}→${RULE1_ACTS[r.r1Act].short} · 필살:${RULE2_CONDS[r.r2Cond].short} · ${RULE3_MOVES[r.r3Move].icon}${RULE3_MOVES[r.r3Move].short}`;
}

export function getValidArmor(armorId = null, clsFallback = 'hwando') {
  if (armorId && ARMORS[armorId]) return ARMORS[armorId];
  const m = WEAPON_CLASSES[clsFallback] || WEAPON_CLASSES.hwando;
  return ARMORS[m.defaultArmor] || ARMORS.heavy;
}

export function getValidEnchant(enchantId = null) {
  if (enchantId && ARMOR_ENCHANTS[enchantId]) return ARMOR_ENCHANTS[enchantId];
  return ARMOR_ENCHANTS.gale;
}

export function getAllowedOffhands(cls = 'hwando') {
  const m = WEAPON_CLASSES[cls] || WEAPON_CLASSES.hwando;
  return m.offhands.map(id => OFFHANDS[id]).filter(Boolean);
}

export function getValidOffhand(cls = 'hwando', offhandId = null) {
  const m = WEAPON_CLASSES[cls] || WEAPON_CLASSES.hwando;
  if (offhandId && m.offhands.includes(offhandId) && OFFHANDS[offhandId]) return OFFHANDS[offhandId];
  return OFFHANDS[m.defaultOffhand] || OFFHANDS.twohand;
}

export function getOffhandLabelForWeapon(cls = 'hwando', offhandId = null) {
  const oh = getValidOffhand(cls, offhandId);
  if (oh.id === 'solo' && cls === 'dagger') return '단독';
  return oh.label;
}

export function migrateLegacyStanceToArmorOffhand(cls = 'hwando', legacyStanceId = null) {
  const m = WEAPON_CLASSES[cls] || WEAPON_CLASSES.hwando;
  if (legacyStanceId && ARMORS[legacyStanceId]) {
    return { armor: legacyStanceId, offhand: m.defaultOffhand };
  }
  if (legacyStanceId === 'shield' && cls === 'hwando') return { armor: 'heavy', offhand: 'shield' };
  if (legacyStanceId === 'dual' && cls === 'dagger') return { armor: 'light', offhand: 'dual' };
  if (legacyStanceId === 'solo' && (cls === 'hwando' || cls === 'dagger')) return { armor: 'light', offhand: 'solo' };
  return { armor: m.defaultArmor, offhand: m.defaultOffhand };
}

export function getShortEquipTag(cls = 'hwando', armorId = null, offhandId = null, enchantId = null) {
  const m = WEAPON_CLASSES[cls] || WEAPON_CLASSES.hwando;
  const arm = getValidArmor(armorId, cls);
  const oh = getValidOffhand(cls, offhandId);
  const enc = enchantId ? getValidEnchant(enchantId) : null;
  const encSuffix = enc ? `·${enc.icon}${enc.label}` : '';
  if (m.grip === '2H') return `${arm.icon}${arm.label}${encSuffix}`;
  return `${oh.icon}${getOffhandLabelForWeapon(cls, oh.id)}·${arm.icon}${arm.label}${encSuffix}`;
}

export function getBuildTitle(cls = 'hwando', armorId = null, offhandId = null, enchantId = null) {
  const m = WEAPON_CLASSES[cls] || WEAPON_CLASSES.hwando;
  const arm = getValidArmor(armorId, cls);
  const oh = getValidOffhand(cls, offhandId);
  const enc = enchantId ? getValidEnchant(enchantId) : null;
  const encSuffix = enc ? ` [${enc.icon}${enc.label}]` : '';
  if (m.grip === '2H') return `${m.label} · ${arm.label}${encSuffix}`;
  return `${m.label}(${getOffhandLabelForWeapon(cls, oh.id)}) · ${arm.label}${encSuffix}`;
}

// v3.4: Artificial Armor Rock-Paper-Scissors REMOVED! Always neutral 1.0!
export function getCounterRelation() {
  return { state: 'even', mult: 1.0, label: '갑옷 상성 없음' };
}

export function getMoveRelation(myMoveId, foeMoveId) {
  const m = RULE3_MOVES[myMoveId];
  if (!m || !foeMoveId || myMoveId === foeMoveId) return { state: 'even', mult: 1.0, label: '움직임 호각' };
  if (m.beats === foeMoveId) return { state: 'win', mult: 1.08, label: '움직임 우위 (+8%)' };
  if (m.weakTo === foeMoveId) return { state: 'lose', mult: 0.93, label: '움직임 열세 (-7%)' };
  return { state: 'even', mult: 1.0, label: '움직임 호각' };
}

// =========================================================================
// REAL-TIME 100F TOWER (10 ZONE THRONES · 1-THRONE CAP) + 2ND TOWER ASCENSION
// =========================================================================
export const T1_ZONE_GOLD_PER_MIN = [
  0,
  180, 420, 850, 1650, 3100,
  5600, 9800, 16500, 26000, 68000, // 100F = 👑 제1대관리자 (대폭 상향!)
];
export const T2_ZONE_GOLD_PER_MIN = [
  0,
  120000, 210000, 360000, 620000, 1050000,
  1800000, 3100000, 5200000, 8800000, 15000000, // 200F~1,000F 대관리자 + 🌌 천명 대총독!
];

/**
 * v9.4.0 👑 100F-Tier Grand Governor (100층대 대관리자) Exclusive Perks:
 * - Tower 1 100F (serverSlot 10): 100F 제1대관리자 -> 🧿 1.0/h · 📜 2.0/h · 구역세금 8%
 * - Tower 2 10..90 (200F..1,000F 대관리자): 🧿 1.5~5.5/h · 📜 2.5~7.0/h · 구역세금 9~11%
 * - Tower 2 100 (🌌 1,000F 천명 대총독): 🧿 6.0/h · 📜 8.0/h · 전 권역 세금 12%
 */
export function getGrandGovernorBonus(tower = 1, zoneFloor = 0) {
  const tw = Number(tower || 1) >= 2 ? 2 : 1;
  const fl = Math.max(0, Math.min(MAX_TOWER_DOM_FLOOR, Number(zoneFloor || 0)));
  if (tw === 1) {
    if (fl >= 100) {
      return {
        isGrand: true, displayFloor: 100, label: '👑 100F 제1대관리자',
        shardsPerHour: 1.0, scrollsPerHour: 2.0, taxRatePct: 8,
      };
    }
    return { isGrand: false, displayFloor: fl, label: '', shardsPerHour: 0, scrollsPerHour: 0, taxRatePct: fl >= 20 ? 7 : (fl >= 10 ? 5 : 0) };
  }
  const idx = Math.max(1, Math.min(10, Math.ceil(fl / 10)));
  if (fl <= 0) return { isGrand: false, displayFloor: 0, label: '', shardsPerHour: 0, scrollsPerHour: 0, taxRatePct: 0 };
  if (idx >= 10) {
    return {
      isGrand: true, displayFloor: 1000, label: '🌌 1000F 천명 대총독',
      shardsPerHour: 6.0, scrollsPerHour: 8.0, taxRatePct: 12,
    };
  }
  const dispFl = (idx + 1) * 100; // 200F .. 1000F
  return {
    isGrand: true,
    displayFloor: dispFl,
    label: `👑 ${dispFl}F 대관리자`,
    shardsPerHour: +(1.0 + idx * 0.5).toFixed(1),
    scrollsPerHour: +(2.0 + idx * 0.55).toFixed(1),
    taxRatePct: idx >= 7 ? 11 : (idx >= 4 ? 10 : 9),
  };
}

export const TOWER_DOM_INCOME_GOLD_MIN = [
  0,
  110, 220, 410, 720, 1250, 2100, 3400, 5400, 8600, 14000,
  19000, 25000, 33500, 44500, 59000, 78000, 102000, 134000, 175000, 230000,
];

export function calcZoneRulerBonus(dominatedFloor = 0) {
  const df = Number(dominatedFloor || 0);
  if (df >= 20) return { pct: 35, label: '👑 성좌 구역 왕좌 (+35% · 심연 세금 7%)' };
  if (df >= 10) return { pct: 20, label: '👑 구역 왕좌 (+20% · 구역 세금 5%)' };
  return { pct: 0, label: '' };
}

export function calcThroneHoldBonus(heldMinutes = 0, defenseStreak = 0) {
  const mins = Math.max(0, Number(heldMinutes || 0));
  const streak = Math.max(0, Number(defenseStreak || 0));
  const incomeBonusPct = Math.min(45, Math.floor(mins / 30) * 5 + streak * 3);
  const bountyMult = +(1 + Math.min(1.0, mins / 360 + streak * 0.08)).toFixed(2);
  const challengerBuffPct = Math.min(28, Math.floor(mins / 60) * 4);
  return {
    incomeBonusPct,
    bountyMult,
    challengerBuffPct,
    heldMinutes: Math.floor(mins),
    label: mins >= 30
      ? `⏳ ${Math.floor(mins)}분 집권 (수금 +${incomeBonusPct}% · 현상금 ×${bountyMult})`
      : '👑 막 점령한 왕좌 (신선 버프)',
  };
}

export function calcZoneThroneIncome(tower = 1, zoneFloor = 0, heldMinutes = 0, defenseStreak = 0) {
  const tw = Number(tower || 1) >= 2 ? 2 : 1;
  const fl = Math.max(0, Math.min(MAX_TOWER_DOM_FLOOR, Number(zoneFloor || 0)));
  if (fl <= 0) return { baseGoldPerMin: 0, baseStonesPerMin: 0, totalGoldPerMin: 0, holdBon: calcThroneHoldBonus(0, 0) };
  let baseG = 0;
  if (tw === 2) {
    const idx = Math.max(1, Math.min(10, Math.ceil(fl / 10)));
    baseG = T2_ZONE_GOLD_PER_MIN[idx];
  } else if (fl % 10 === 0) {
    const idx = Math.max(1, Math.min(10, fl / 10));
    baseG = T1_ZONE_GOLD_PER_MIN[idx];
  } else if (fl < 10) {
    baseG = TOWER_DOM_INCOME_GOLD_MIN[fl] || 0;
  } else {
    const lo = Math.floor(fl / 10);
    const hi = Math.min(10, lo + 1);
    const frac = (fl % 10) / 10;
    baseG = Math.round(T1_ZONE_GOLD_PER_MIN[lo] + (T1_ZONE_GOLD_PER_MIN[hi] - T1_ZONE_GOLD_PER_MIN[lo]) * frac);
  }
  const baseS = +(tw === 2 ? (6.5 + (fl / 10) * 1.4) : (fl >= 100 ? 9.5 : (0.5 + (fl / 10) * 0.65))).toFixed(2);
  const holdBon = calcThroneHoldBonus(heldMinutes, defenseStreak);
  const grandBon = getGrandGovernorBonus(tw, fl);
  const totalG = Math.round(baseG * (1 + holdBon.incomeBonusPct / 100));
  return { baseGoldPerMin: baseG, baseStonesPerMin: baseS, totalGoldPerMin: totalG, holdBon, grandBon };
}

export function calcAscensionBonus(ascensionTier = 0) {
  const tier = Math.max(0, Math.min(MAX_ASCENSION_TIER, Math.floor(Number(ascensionTier || 0))));
  const nextReq = getNextAscensionReqFloor(tier);
  return {
    tier,
    maxTier: MAX_ASCENSION_TIER,
    nextReqFloor: nextReq,
    pct: tier * 15,
    statMult: +(1 + tier * 0.15).toFixed(2),
    mindUnlocked: tier >= 1,
    badge: tier > 0
      ? `🌌 ${tier}차 권역 각성 (공·체 +${tier * 15}%${nextReq ? ` · 다음 ${nextReq}F` : ' · MAX'})`
      : '🏯 100F 정복 시 1차 각성 해금',
  };
}

// 10F / 20F Special Ruler Lower-Zone Tax Throne Config (1:1 Parity with sql/v4_0_clean_core_schema.sql!)
export const TAX_THRONE_CONFIG = {
  10: { floor: 10, zoneLabel: '1~10F 달빛 초입', ratePct: 5, rateBps: 500, simHuntersPerMin: 18, baseTributePerMin: 1650 },
  20: { floor: 20, zoneLabel: '11~20F 성좌 심연', ratePct: 7, rateBps: 700, simHuntersPerMin: 12, baseTributePerMin: 11200 },
};

export function calcHuntTaxContribution(huntFloor = 1, huntGold = 0) {
  const f = Math.max(1, Number(huntFloor || 1));
  const g = Math.max(0, Math.min(5000000, Number(huntGold || 0)));
  const throneFloor = f >= 11 ? 20 : 10;
  const cfg = TAX_THRONE_CONFIG[throneFloor];
  const taxGold = g > 0 ? Math.max(1, Math.floor((g * cfg.rateBps) / 10000)) : 0;
  return { throneFloor, ratePct: cfg.ratePct, rateBps: cfg.rateBps, taxGold };
}

export function calcTaxThroneAccrual(dominatedFloor = 0, elapsedSec = 0) {
  const df = Number(dominatedFloor || 0);
  const mins = Math.max(0, Math.min(480, Number(elapsedSec || 0) / 60));
  const holds10 = df >= 10;
  const holds20 = df >= 20;
  const gold10 = holds10 ? Math.floor(TAX_THRONE_CONFIG[10].baseTributePerMin * mins) : 0;
  const gold20 = holds20 ? Math.floor(TAX_THRONE_CONFIG[20].baseTributePerMin * mins) : 0;
  const huntersCount = Math.floor(
    (holds10 ? TAX_THRONE_CONFIG[10].simHuntersPerMin * mins : 0)
    + (holds20 ? TAX_THRONE_CONFIG[20].simHuntersPerMin * mins : 0)
  );
  const ratePerMin = (holds10 ? TAX_THRONE_CONFIG[10].baseTributePerMin : 0)
    + (holds20 ? TAX_THRONE_CONFIG[20].baseTributePerMin : 0);
  return { gold10, gold20, totalGold: gold10 + gold20, huntersCount, ratePerMin };
}

export function calcRankMaintenanceBonus(bestRank = 99) {
  const r = Number(bestRank || 99);
  if (r <= 1) return { pct: 35, label: '👑 1위 왕좌 (+35%)' };
  if (r <= 3) return { pct: 20, label: '🥈 Top 3 (+20%)' };
  if (r <= 5) return { pct: 10, label: '🥉 Top 5 (+10%)' };
  return { pct: 0, label: '순위 진입 대기 (+0%)' };
}

export function calcDefenseStreakBonus(streak = 0) {
  const s = Math.max(0, Math.min(5, Number(streak || 0)));
  return { pct: s * 8, streak: s, label: s > 0 ? `🛡️ 방어 ${s}연승 (+${s * 8}%)` : '방어 기록 없음' };
}

export function calcPassiveRates(
  dominatedFloor = 0,
  bestHuntFloor = 0,
  bestRank = 99,
  defenseStreak = 0,
  hasRevengeAlert = false,
  occupiedTower = 1,
  heldMinutes = 0,
) {
  const df = Math.max(0, Math.min(MAX_TOWER_DOM_FLOOR, Number(dominatedFloor || 0)));
  const hf = Math.max(0, Math.min(MAX_V1_FLOOR, Number(bestHuntFloor || 0)));
  const zInc = calcZoneThroneIncome(occupiedTower, df, heldMinutes, defenseStreak);
  const towerGoldPerMin = zInc.totalGoldPerMin;
  const towerStonesPerMin = zInc.baseStonesPerMin;

  const huntBaseWaveGold = hf > 0
    ? (55 + Math.min(100, hf) * 26)
      * (1.15 ** Math.min(25, hf - 1))
      * (hf > 25 ? (1.08 ** Math.min(25, hf - 25)) : 1)
      * (hf > 50 ? (1.035 ** Math.min(50, hf - 50)) : 1)
      * (hf > 100 ? (1.0075 ** (hf - 100)) : 1)
    : 0;
  const huntGoldPerMin = hf > 0 ? Math.min(300000000, Math.round(huntBaseWaveGold * 2.35)) : 0;
  const huntStonesPerMin = hf > 0 ? +(0.35 + Math.min(100, hf) * 0.08 + Math.max(0, hf - 100) * 0.02).toFixed(2) : 0;

  const zoneBon = calcZoneRulerBonus(df);
  const rankBon = calcRankMaintenanceBonus(bestRank);
  const defBon = calcDefenseStreakBonus(defenseStreak);
  const alertPenalty = hasRevengeAlert ? 0.85 : 1.0;
  const throneMult = (1 + (zoneBon.pct + rankBon.pct + defBon.pct) / 100) * alertPenalty;
  const baseGoldPerMin = towerGoldPerMin + huntGoldPerMin;
  const baseStonesPerMin = towerStonesPerMin + huntStonesPerMin;
  const grandBon = zInc.grandBon || getGrandGovernorBonus(occupiedTower, df);

  return {
    towerGoldPerMin,
    huntGoldPerMin,
    baseGoldPerMin,
    towerStonesPerMin,
    huntStonesPerMin,
    baseStonesPerMin,
    zoneBon,
    rankBon,
    defBon,
    holdBon: zInc.holdBon,
    grandBon,
    shardsPerHour: grandBon.shardsPerHour || 0,
    scrollsPerHour: grandBon.scrollsPerHour || 0,
    alertPenalty,
    throneMult: +throneMult.toFixed(2),
    totalGoldPerMin: Math.round(baseGoldPerMin * throneMult),
    totalStonesPerMin: +(baseStonesPerMin * throneMult).toFixed(2),
  };
}

export function calcAccruedPassive(state, nowMs = Date.now(), bestRank = 99) {
  const hasRevenge = Array.isArray(state.revengeQueue) && state.revengeQueue.length > 0;
  const occFloor = Number(state.occupiedZoneFloor || state.dominatedFloor || 0);
  const occTower = Number(state.occupiedTower || 1);
  const heldMins = (occFloor > 0 && state.occupiedSinceAt)
    ? Math.max(0, (nowMs - Number(state.occupiedSinceAt)) / 60000)
    : 0;
  const rates = calcPassiveRates(
    occFloor,
    state.bestFloor || 0,
    bestRank,
    state.defenseStreak || 0,
    hasRevenge,
    occTower,
    heldMins,
  );
  if (rates.totalGoldPerMin <= 0) return { gold: 0, stones: 0, charmShards: 0, scrolls: 0, mins: 0, rates };
  const lastMs = Number(state.lastIncomeClaimAt || nowMs);
  const elapsedMin = Math.max(0, Math.min(240, (nowMs - lastMs) / 60000));
  const elapsedHr = elapsedMin / 60;
  return {
    gold: Math.floor(rates.totalGoldPerMin * elapsedMin),
    stones: Math.floor(rates.totalStonesPerMin * elapsedMin),
    charmShards: Math.floor((rates.shardsPerHour || 0) * elapsedHr),
    scrolls: Math.floor((rates.scrollsPerHour || 0) * elapsedHr),
    mins: +elapsedMin.toFixed(1),
    rates,
  };
}

// =========================================================================
// ASYNC TOWER INVADER GENERATOR & FAST DEFENSE RESOLVER (Phase 4 DB-ready!)
// =========================================================================
const INVADER_NICKS = [
  '야밤자객', '백운검호', '적월도사', '풍운궁수', '철혈비수',
  '청송무사', '한옥야차', '달그림자', '비뢰장인', '흑풍협객',
];

export function generateTowerInvader(floor = 10, defenderWeapon = null) {
  const fl = Math.max(10, Math.min(MAX_TOWER_DOM_FLOOR, Math.ceil(Number(floor || 10) / 10) * 10));
  const floorRival = DUEL_RIVALS.find(r => r.tower === 1 && r.floor === fl) || DUEL_RIVALS[DUEL_RIVALS.length - 1];
  const cls = WEAPON_ORDER[Math.floor(Math.random() * WEAPON_ORDER.length)];
  const wMeta = WEAPON_CLASSES[cls];
  const armor = ARMOR_ORDER[Math.floor(Math.random() * ARMOR_ORDER.length)];
  const enchant = ENCHANT_ORDER[Math.floor(Math.random() * ENCHANT_ORDER.length)];
  const offhand = wMeta.offhands[Math.floor(Math.random() * wMeta.offhands.length)];
  const preset = TACTIC_PRESETS[Math.floor(Math.random() * TACTIC_PRESETS.length)];
  const bPre = BOARD_PRESETS[Math.floor(Math.random() * BOARD_PRESETS.length)];
  const invBoard = normalizeBoard(bPre.board, null, 3);
  const baseLv = defenderWeapon
    ? Math.max(1, Math.min(22, (defenderWeapon.lv || 1) + (Math.random() < 0.45 ? 0 : (Math.random() < 0.65 ? -1 : 1))))
    : Math.max(1, floorRival.weapon.lv);
  const pureStars = baseLv >= 11 ? Math.min(getUnlockedRawSlots(baseLv), Math.floor((baseLv - 10) / 2)) : 0;
  const nick = INVADER_NICKS[Math.floor(Math.random() * INVADER_NICKS.length)];

  return {
    id: `inv_${Date.now().toString(36)}_${Math.floor(Math.random() * 999)}`,
    floor: fl,
    nick,
    isRevenge: true,
    weapon: { cls, lv: baseLv, pureStars },
    armor,
    enchant,
    offhand,
    rules: { ...preset.rules, board: invBoard },
    bountyGold: Math.round(floorRival.bountyGold * 1.60),
    bountyStones: Math.max(2, Math.round(floorRival.bountyStones * 1.5)),
    title: `🚨 ${fl}F 침공 도전자 (복수 보상 ×1.6!)`,
    invadedAt: Date.now(),
  };
}

export function resolveAsyncDefenseCheck(defenderW, defenderArmorId, defenderOffhandId, defenderRules, invader, defenderEnchantId = 'gale') {
  const defLo = calcLoadoutStats(defenderW, defenderArmorId, defenderOffhandId, 0, defenderRules, defenderEnchantId);
  const invLo = calcLoadoutStats(invader.weapon, invader.armor, invader.offhand, 0, invader.rules, invader.enchant || 'gale');
  const mvRel = getMoveRelation(defLo.rules.r3Move, invLo.rules.r3Move);
  const defScore = defLo.cp * mvRel.mult * (0.90 + Math.random() * 0.20);
  const invScore = invLo.cp * (0.92 + Math.random() * 0.18);
  const defended = defScore >= invScore;
  return {
    defended,
    defScore: Math.round(defScore),
    invScore: Math.round(invScore),
    mvRel,
  };
}

// =========================================================================
// AUTO-HUNT FIELD BUFFS & AUTO-EVOLVING SYNERGIES
// =========================================================================
export const MAX_HUNT_BUFF_STACKS = 6;

export const HUNT_BUFFS = [
  { id: 'hSpd',  icon: '⚡', name: '광속 연타',   desc: '공격 속도 +22% · 연사 가속',          synWith: 'hArea', synId: 'synMeteor' },
  { id: 'hArea', icon: '📏', name: '거대 범위',   desc: '공격 범위 +25% · 투사체 크기↑',       synWith: 'hSpd',  synId: 'synMeteor' },
  { id: 'hAtk',  icon: '🔥', name: '분노의 칼날', desc: '공격력 +20% · 치명타 확률 +8%',       synWith: 'hUlt',  synId: 'synStorm' },
  { id: 'hUlt',  icon: '💥', name: '천둥 충전',   desc: '필살기 충전 +50% · 치명타 번개 촉발',   synWith: 'hAtk',  synId: 'synStorm' },
  { id: 'hVamp', icon: '❤️', name: '피의 결계',   desc: '적 처치 시 HP +12 회복 · 생존 강화',  synWith: 'hGold', synId: 'synMoonAura' },
  { id: 'hGold', icon: '🪙', name: '황금 욕망',   desc: '전리품 골드 +30% · 자석 범위 2배',    synWith: 'hVamp', synId: 'synMoonAura' },
];

export function countHuntBuffStacks(buffs = {}) {
  let total = 0;
  for (const b of HUNT_BUFFS) total += Math.max(0, Number(buffs?.[b.id] || 0));
  return total;
}

/**
 * Smart auto-buff selector for hands-free auto-climb (capped at MAX_HUNT_BUFF_STACKS = 6).
 * Prioritizes completing 2-piece synergies first, then balanced DPS/survivability.
 */
export function pickSmartAutoHuntBuff(buffs = {}) {
  if (countHuntBuffStacks(buffs) >= MAX_HUNT_BUFF_STACKS) return null;
  const order = ['hAtk', 'hUlt', 'hSpd', 'hArea', 'hVamp', 'hGold'];
  for (const id of order) {
    const meta = HUNT_BUFFS.find(b => b.id === id);
    if (meta && (buffs[id] || 0) === 0 && (buffs[meta.synWith] || 0) > 0) return meta;
  }
  for (const id of order) {
    if ((buffs[id] || 0) === 0) return HUNT_BUFFS.find(b => b.id === id) || HUNT_BUFFS[0];
  }
  return HUNT_BUFFS[0];
}

export const HUNT_SYNERGIES = {
  synMeteor:   { id: 'synMeteor',   icon: '🌠', name: '각성: 유성 난사',      req: ['hSpd', 'hArea'],  desc: '모든 공격 적중 시 2갈래 화염/검기 폭렬 분열!' },
  synStorm:    { id: 'synStorm',    icon: '⛈️', name: '각성: 천둥 폭풍',      req: ['hAtk', 'hUlt'],   desc: '치명타마다 주변 3체 연쇄 낙뢰 자동 강타!' },
  synMoonAura: { id: 'synMoonAura', icon: '🌙', name: '각성: 월광 황금 결계', req: ['hVamp', 'hGold'], desc: '영웅 주변 회전 월광 참격 오라 + 처치 골드 폭발!' },
};

export function getActiveSynergies(buffs = {}) {
  const out = [];
  for (const syn of Object.values(HUNT_SYNERGIES)) {
    if (syn.req.every(k => (buffs[k] || 0) > 0)) out.push(syn);
  }
  return out;
}

export function getWeaponTierIndex(lv) {
  const l = Math.max(0, Number(lv || 0));
  if (l >= 14) return 4;
  if (l >= 10) return 3;
  if (l >= 6)  return 2;
  if (l >= 3)  return 1;
  return 0;
}

export const WEAPON_TIER_VISUALS = [
  { idx: 0, col: '#cbd5e1', core: '#f8fafc', aura: null, label: '무쇠' },
  { idx: 1, col: '#2dd4bf', core: '#ccfbf1', aura: 'rgba(45,212,191,0.34)', label: '백강' },
  { idx: 2, col: '#fbbf24', core: '#fef9c3', aura: 'rgba(251,191,36,0.44)', label: '청옥' },
  { idx: 3, col: '#38bdf8', core: '#fef08a', aura: 'rgba(56,189,248,0.52)', label: '월광' },
  { idx: 4, col: '#e879f9', core: '#fef08a', aura: 'rgba(232,121,249,0.58)', label: '천명' },
];

export function getWeaponTierVisual(lv) {
  return WEAPON_TIER_VISUALS[getWeaponTierIndex(lv)] || WEAPON_TIER_VISUALS[0];
}

export function getWeaponMasteryInfo(lv) {
  const l = Math.max(0, Number(lv || 0));
  if (l >= 15) return { tier: 3, mult: 1.18, badge: '👑 천명 각성 (기믹 +18%)' };
  if (l >= 10) return { tier: 2, mult: 1.12, badge: '✨ 명기 각성 (기믹 +12%)' };
  if (l >= 5)  return { tier: 1, mult: 1.06, badge: '🔥 숙련 각성 (기믹 +6%)' };
  return { tier: 0, mult: 1.00, badge: '기본 기믹 (+5강 시 각성!)' };
}

export function getWeaponDisplayName(w) {
  if (!w) return '빈 슬롯';
  const meta = WEAPON_CLASSES[w.cls] || WEAPON_CLASSES.hwando;
  // v9.2.1: Weapon name stays fixed per unlocked Tier (w.tier); enhancement (+lv) evolves blade shape & aura!
  const tierIdx = Math.max(0, Math.min(meta.tierNames.length - 1, Number(w.tier || 0)));
  const tName = meta.tierNames[tierIdx] || meta.label;
  return `+${w.lv || 0} ${tName}`;
}

// =========================================================================
// SYMMETRIC ATK / HP ENHANCEMENT CURVES (Zero Endgame 1-Shot Collapse!)
// =========================================================================
export function calcWeaponBaseAtk(lv, pureStars = 0) {
  const l = Math.max(0, Number(lv || 0));
  const rawCnt = Math.max(0, Math.min(getUnlockedRawSlots(l), Number(pureStars || 0)));
  let raw;
  if (l <= 20) raw = 26 * (1.19 ** l);
  else if (l <= 35) raw = 26 * (1.19 ** 20) * (1.13 ** (l - 20));
  else raw = 26 * (1.19 ** 20) * (1.13 ** 15) * (1.09 ** Math.min(55, l - 35));
  return raw * (1 + rawCnt * (RAW_STAT_PCT_PER / 100));
}

export function calcWeaponBaseHp(lv, pureStars = 0) {
  const l = Math.max(0, Number(lv || 0));
  const rawCnt = Math.max(0, Math.min(getUnlockedRawSlots(l), Number(pureStars || 0)));
  let raw;
  if (l <= 20) raw = 155 * (1.185 ** l);
  else if (l <= 35) raw = 155 * (1.185 ** 20) * (1.125 ** (l - 20));
  else raw = 155 * (1.185 ** 20) * (1.125 ** 15) * (1.085 ** Math.min(55, l - 35));
  return raw * (1 + rawCnt * (RAW_STAT_PCT_PER / 100));
}

export function calcUltGainPerHit(cls = 'hwando', ultGainMult = 1.0) {
  const wMeta = WEAPON_CLASSES[cls] || WEAPON_CLASSES.hwando;
  return Math.max(6, Math.round(11 * (wMeta.baseCd / 0.38) * (ultGainMult || 1)));
}

export function calcLoadoutStats(mainW, armorId = null, offhandId = null, huntAtkStacks = 0, rulesInput = null, enchantId = 'gale') {
  const mw = mainW || { cls: 'hwando', lv: 0, pureStars: 0 };
  const wMeta = WEAPON_CLASSES[mw.cls] || WEAPON_CLASSES.hwando;
  const armor = getValidArmor(armorId, wMeta.id);
  const offhand = getValidOffhand(wMeta.id, offhandId);
  const enchant = getValidEnchant(enchantId);
  const rules = normalizeRules(rulesInput);
  const move = RULE3_MOVES[rules.r3Move] || RULE3_MOVES.balanced;
  const mastery = getWeaponMasteryInfo(mw.lv || 0);
  const rawCount = Math.max(0, Math.min(getUnlockedRawSlots(mw.lv || 0), Number(mw.pureStars || 0)));

  const baseAtk = calcWeaponBaseAtk(mw.lv || 0, rawCount);
  const baseHp = calcWeaponBaseHp(mw.lv || 0, rawCount);
  const huntMult = 1 + Math.max(0, huntAtkStacks) * 0.20;
  const atk = Math.round(baseAtk * wMeta.baseAtkMult * offhand.atkMult * armor.atkMult * (enchant.atkMult || 1.0) * (move.atkBon || 1) * huntMult);
  const maxHp = Math.round(baseHp * (wMeta.baseHpMult || 1) * armor.hpMult * offhand.hpMult * (enchant.hpBon || 1.0));
  const armorPen = Math.min(0.68, (wMeta.baseArmorPen || 0) + (armor.armorPen || 0) + (offhand.armorPen || 0));

  const moveSpdMult = +((armor.moveSpdMult || 1.0) + (enchant.moveSpdAdd || 0)).toFixed(2);
  const ccResist = +Math.min(0.50, (armor.ccResist || 0) + (enchant.ccResistAdd || 0)).toFixed(2);
  const rawCritAdd = rawCount * (RAW_CRIT_PCT_PER / 100);

  const combat = {
    spdMult: +(armor.spdMult * offhand.spdMult * (enchant.spdMult || 1.0)).toFixed(3),
    dmgTakenMult: +(armor.dmgTakenMult * offhand.dmgTakenMult).toFixed(3),
    critAdd: +((armor.critAdd || 0) + (offhand.critAdd || 0) + (enchant.critAdd || 0) + rawCritAdd).toFixed(3),
    critDmg: +((armor.critDmg || 1.85) + (offhand.critDmgAdd || 0)).toFixed(3),
    reflectPct: +((offhand.reflectPct || 0) + (enchant.reflectAdd || 0)).toFixed(3),
    burnPct: enchant.burnPct || 0,
    lifestealPct: enchant.lifestealPct || 0,
    bleedPct: offhand.bleedPct || 0,
    execPct: (armor.execPct || 0) + (offhand.execPct || 0),
    lateMult: armor.lateMult || 1.0,
    regenPct: armor.regenPct || 0,
    parryMult: offhand.parryMult || 1.95,
    ultGainMult: armor.ultGainMult || 1.0,
    stamRegenDelta: (armor.stamRegenDelta || 0) + (enchant.stamRegenAdd || 0),
    stamCostDelta: (armor.stamCostDelta || 0) + (enchant.stamCostAdd || 0),
    moveSpdMult,
    ccResist,
    r1CdMult: armor.r1CdMult || 1.0,
    masteryMult: mastery.mult,
  };

  const encVal = (enchant.shieldPct ? maxHp * enchant.shieldPct * 0.7 : 0)
    + (enchant.lifestealPct ? maxHp * enchant.lifestealPct * 0.6 : 0)
    + (enchant.startUlt ? atk * 0.55 : 0)
    + (enchant.ccBlockCharges ? maxHp * 0.05 : 0);
  const cp = Math.round(atk * 10 + maxHp * 1.45 + (combat.spdMult - 1) * atk * 4 + (combat.reflectPct * maxHp * 0.7) + encVal);
  const offhandLabel = getOffhandLabelForWeapon(wMeta.id, offhand.id);

  return {
    atk, maxHp, cp, armorPen, rawCount, moveSpdMult, moveSpdPct: Math.round(moveSpdMult * 100),
    wMeta, armor, enchant, offhand, offhandLabel, combat, mastery, rules, move,
    buildName: getBuildTitle(wMeta.id, armor.id, offhand.id, enchant.id),
    shortTag: getShortEquipTag(wMeta.id, armor.id, offhand.id, enchant.id),
  };
}

// =========================================================================
// TRANSPARENT ENHANCEMENT ODDS (100% EQUAL ACROSS ALL 5 WEAPONS!)
// =========================================================================
// v9.14.1 Monotonic Smooth Curve (+0..+10 untouched; +11..+19 cliff & +19<+20 inversion fixed; +30..+50 endgame scarcity preserved!)
const BASE_SUCCESS_TABLE = [
  100, 95,  90,  82,  75,
  68,  60,  52,  45,  38,
  32,  27,  23,  20,  18,
  16,  14.5, 13, 12,  11,
];

export const FORGE_CHRONICLE_BY_LV = [
  '달빛이 스며든 모루 위. 내 아바타의 첫 무기를 벼릴 차례다.',
  '첫 망치질에 푸른 불꽃이 튀었다. 아바타의 기세가 살아난다.',
  '결이 단단해졌다. 모루의 탑 1층 수문장의 방어구와 작전을 정찰해 보자.',
  '✨ [외형 각성] 낡은 껍질을 벗고 진짜 명기의 자태가 드러났다!',
  '화로가 달아오른다. +5강에 도달하면 무기 고유 기믹이 숙련 각성한다!',
  '🔥 [숙련 각성] 무기 고유 기믹 +6% 강화! 10F 구역 지배자를 향해 나아가라!',
  '청옥빛 달빛 기운이 무기 전체를 감싸며 예리하게 빛나기 시작한다.',
  '장인의 숨결이 깃든 명품. 5대 무기 왕좌가 눈앞에 다가온다.',
  '모루의 룬이 공명한다. 단 +1강이 아바타 결투의 판도를 뒤집는다.',
  '마지막 안전 담금질. +10강부터는 [🔥깡강(+2강·명품/신작)] vs [🧿호신부(파괴0%)] vs [🔥제물(벽돌파·각인계승)] 선택!',
  '👑 [명기 각성] 무기 고유 기믹 +12%! 이제 11F~20F 성좌 심연으로 올라설 차례!',
];

export function getForgeChronicle(w, shatterCount = 0) {
  const lv = w?.lv || 0;
  const rawCnt = Math.min(getUnlockedRawSlots(lv), w?.pureStars || 0);
  if (w?.makerMark) return `🏅 [직작 각인] ${w.makerMark}`;
  if (rawCnt >= 3) return `🔥 [깡강 +${rawCnt}] 공·체 +${rawCnt * RAW_STAT_PCT_PER}% · 치명 +${(rawCnt * RAW_CRIT_PCT_PER).toFixed(1)}% 영구 각인 명품! (${shatterCount}회 파괴 극복)`;
  if (lv >= 15) return `👑 [+${lv}강 천명 각성] 무기 기믹 +18%! 20F 정상을 지배할 신기!`;
  if (lv >= FORGE_CHRONICLE_BY_LV.length) return `✨ [+${lv}강 명기] 성좌 심연 11F~20F 지배를 노리는 명품!`;
  return FORGE_CHRONICLE_BY_LV[Math.max(0, lv)] || FORGE_CHRONICLE_BY_LV[0];
}

// =========================================================================
// v9.6.0 ⚒️ ANVIL & 🔨 HAMMER 5-TIER PROGRESSION (Unlocked by Speed-Climbing 50F/100F/300F/600F!)
// =========================================================================
export const HAMMER_TIERS = [
  { lv: 1, name: '무쇠 망치',       reqFloor: 0,   gold: 0,        stones: 0,   succBon: 0,   greatShareBon: 0,    highCapBon: 0,  desc: '기본 대장간 망치' },
  { lv: 2, name: '백련 망치',       reqFloor: 50,  gold: 80000,    stones: 40,  succBon: 2.0, greatShareBon: 0.02, highCapBon: 0,  desc: '성공 +2%p · 깡강 대성공 비중 소폭↑' },
  { lv: 3, name: '용혈 망치',       reqFloor: 100, gold: 600000,   stones: 120, succBon: 4.0, greatShareBon: 0.05, highCapBon: 3,  desc: '성공 +4%p · +2강 보너스 · +20↑ 상한 +3%p' },
  { lv: 4, name: '성좌 망치',       reqFloor: 300, gold: 3500000,  stones: 320, succBon: 6.5, greatShareBon: 0.08, highCapBon: 6,  desc: '성공 +6.5%p · +2강 대폭↑ · +20↑ 상한 +6%p' },
  { lv: 5, name: '천명 신공망치',   reqFloor: 600, gold: 20000000, stones: 750, succBon: 9.5, greatShareBon: 0.12, highCapBon: 10, desc: '성공 +9.5%p · +2강 극대 · +20↑ 상한 +10%p' },
];

export const ANVIL_TIERS = [
  { lv: 1, name: '돌 모루',         reqFloor: 0,   gold: 0,        stones: 0,   destCut: 0,  costDisc: 0,    elixirDiscMinLv: 999, col: '#fbbf24', auraRgba: 'rgba(251,191,36,0.16)', desc: '기본 달빛 모루' },
  { lv: 2, name: '강철 모루',       reqFloor: 50,  gold: 80000,    stones: 40,  destCut: 4,  costDisc: 0.06, elixirDiscMinLv: 999, col: '#e2e8f0', auraRgba: 'rgba(226,232,240,0.28)', desc: '파괴 -4%p · 강화 골드 -6% · 은빛 오라' },
  { lv: 3, name: '현철 모루',       reqFloor: 100, gold: 600000,   stones: 120, destCut: 8,  costDisc: 0.12, elixirDiscMinLv: 999, col: '#fb7185', auraRgba: 'rgba(251,113,133,0.34)', desc: '파괴 -8%p · 강화 골드 -12% · 용광로 오라' },
  { lv: 4, name: '성좌 모루',       reqFloor: 300, gold: 3500000,  stones: 320, destCut: 12, costDisc: 0.18, elixirDiscMinLv: 16,  col: '#38bdf8', auraRgba: 'rgba(56,189,248,0.38)',  desc: '파괴 -12%p · 비용 -18% · +16↑ 호신부 -1장' },
  { lv: 5, name: '천명 옥좌모루',   reqFloor: 600, gold: 20000000, stones: 750, destCut: 16, costDisc: 0.25, elixirDiscMinLv: 13,  col: '#fde047', auraRgba: 'rgba(253,224,71,0.44)',  desc: '파괴 -16%p · 비용 -25% · +13↑ 호신부 -1장' },
];

export function getHammerTier(lv = 1) {
  const idx = Math.max(1, Math.min(HAMMER_TIERS.length, Math.floor(Number(lv || 1)))) - 1;
  return HAMMER_TIERS[idx];
}

export function getAnvilTier(lv = 1) {
  const idx = Math.max(1, Math.min(ANVIL_TIERS.length, Math.floor(Number(lv || 1)))) - 1;
  return ANVIL_TIERS[idx];
}

export function calcEnhanceCost(lv, anvilLv = 1) {
  const l = Math.max(0, Number(lv || 0));
  let gold;
  if (l < 5) gold = Math.round(25 * (1.55 ** l));
  else if (l < 10) gold = Math.round(180 * (1.58 ** (l - 5)));
  else if (l <= 20) gold = Math.round(2200 * (1.45 ** (l - 10)));
  else gold = Math.min(500000000, Math.round(2200 * (1.45 ** 10) * (1.20 ** (l - 20))));
  const at = getAnvilTier(anvilLv);
  if (at.costDisc > 0) gold = Math.max(10, Math.round(gold * (1 - at.costDisc)));
  const stones = l < 5 ? 1 : (l < 10 ? 1 : (l < 15 ? 2 : (l < 25 ? 3 : (l < 40 ? 4 : 5))));
  return { gold, stones };
}

// Tiered Elixir consumption for 100% Destruction Protection at +10 and above! (v9.8.1: smooth +20..+50 scaling)
export function calcElixirCost(lv, anvilLv = 1) {
  const l = Math.max(0, Number(lv || 0));
  if (l < 10) return 0;
  let need = l < 13 ? 1 : (l < 16 ? 2 : (l < 40 ? 3 : (l < 50 ? 4 : 5)));
  const at = getAnvilTier(anvilLv);
  if (l >= (at.elixirDiscMinLv || 999)) need = Math.max(1, need - 1);
  return need;
}

export function calcDivineGain(lv = 0) {
  const l = Math.max(0, Number(lv || 0));
  if (l >= 10) return 3;
  if (l >= 5) return 2;
  return 1;
}

// 🔥 SACRIFICE CATALYST (v9.7.1): 5 Tiers (+3/+6/+10 2-tap / +15 Mythic 3-tap / +20 Celestial 4-tap + Top Destroy Floor!)
export function calcSacrificeBonus(w) {
  const lv = Math.max(0, Number(w?.lv || 0));
  if (lv < 3) return null;
  if (lv >= 20) return { left: 4, succBon: 35, greatBon: 0, destroyCut: 40, label: '천명 제물', sacLv: lv, fromName: getWeaponDisplayName(w) };
  if (lv >= 15) return { left: 3, succBon: 32, greatBon: 0, destroyCut: 38, label: '신화 제물', sacLv: lv, fromName: getWeaponDisplayName(w) };
  if (lv >= 10) return { left: 2, succBon: 30, greatBon: 0, destroyCut: 35, label: '전설 제물', sacLv: lv, fromName: getWeaponDisplayName(w) };
  if (lv >= 6)  return { left: 2, succBon: 22, greatBon: 0, destroyCut: 26, label: '명기 제물', sacLv: lv, fromName: getWeaponDisplayName(w) };
  return { left: 2, succBon: 14, greatBon: 0, destroyCut: 18, label: '강철 제물', sacLv: lv, fromName: getWeaponDisplayName(w) };
}

/**
 * v9.8.1 Anti-Cheap-Sacrifice Scaling for +20↑ weapons (+0~+19 stays 100% untouched!):
 * - Target < +20: 100% full bonus
 * - Target >= +20: gap >= 25 -> 35% efficiency, gap >= 15 -> 65% efficiency, gap < 15 -> 100% full efficiency!
 */
export function calcEffectiveSacrifice(sacrifice, targetLv = 0) {
  if (!sacrifice || !(sacrifice.left > 0)) {
    return { active: false, scale: 0, succBon: 0, destroyCut: 0, sacLv: 0, gap: 0 };
  }
  const tLv = Math.max(0, Number(targetLv || 0));
  const inferredLv = sacrifice.succBon >= 35 ? 20 : (sacrifice.succBon >= 32 ? 15 : (sacrifice.succBon >= 30 ? 10 : (sacrifice.succBon >= 22 ? 6 : 3)));
  const sacLv = Math.max(3, Number(sacrifice.sacLv ?? inferredLv));
  const gap = Math.max(0, tLv - sacLv);
  const scale = tLv < 20 ? 1.0 : (gap >= 25 ? 0.35 : (gap >= 15 ? 0.65 : 1.0));
  return {
    active: true,
    scale,
    succBon: +(Number(sacrifice.succBon || 14) * scale).toFixed(1),
    destroyCut: +(Number(sacrifice.destroyCut || 18) * scale).toFixed(1),
    sacLv,
    gap,
  };
}

/**
 * 🔥 v4.1.0 Raw-Bonus (깡강) Inheritance via Sacrifice:
 * - Elixir-raised main weapons NEVER get bricked!
 * - Sacrifice a spare Raw-forged weapon (pureStars >= 1) to permanently transfer 🔥깡강 stacks onto your main/anvil weapon:
 *   · Filling 🔥1 ~ 🔥3: requires donor +11↑ with pureStars >= 1
 *   · Filling 🔥4 ~ 🔥6: requires donor +13↑ with pureStars >= 1
 */
export function calcSacrificeInheritance(donorW, targetW) {
  if (!donorW || !targetW || donorW.id === targetW.id) {
    return { gain: 0, prevPure: 0, nextPure: 0, reqLv: 11, stageCap: 0, targetSlotCap: 0, reason: null };
  }
  const targetSlotCap = getUnlockedRawSlots(targetW.lv || 0);
  const nextM = getNextRawSlotMilestone(targetW.lv || 0);
  if (targetSlotCap <= 0) {
    return { gain: 0, prevPure: 0, nextPure: 0, reqLv: 11, stageCap: 0, targetSlotCap: 0, reason: '대상 무기 +10강 이상부터 계승 가능' };
  }
  const prevPure = Math.max(0, Math.min(targetSlotCap, Number(targetW.pureStars || 0)));
  const donorPure = Math.max(0, Math.min(MAX_RAW_BONUS, Number(donorW.pureStars || 0)));
  const donorLv = Math.max(0, Number(donorW.lv || 0));
  if (donorPure <= 0) {
    return { gain: 0, prevPure, nextPure: prevPure, reqLv: prevPure < 3 ? 11 : 13, stageCap: targetSlotCap, targetSlotCap, reason: null };
  }
  if (prevPure >= MAX_RAW_BONUS) {
    return { gain: 0, prevPure, nextPure: prevPure, reqLv: 13, stageCap: MAX_RAW_BONUS, targetSlotCap, reason: `대상 무기 🔥각인 MAX(${MAX_RAW_BONUS}/${MAX_RAW_BONUS})` };
  }
  if (prevPure >= targetSlotCap) {
    return {
      gain: 0, prevPure, nextPure: prevPure, reqLv: prevPure < 3 ? 11 : 13, stageCap: targetSlotCap, targetSlotCap,
      reason: nextM ? `+${nextM.nextLv}강 도달 시 🔥${nextM.nextSlots}칸 해금!` : '구간 각인 완료',
    };
  }
  const reqLv = prevPure < 3 ? 11 : 13;
  if (donorLv < reqLv) {
    return {
      gain: 0, prevPure, nextPure: prevPure, reqLv, stageCap: targetSlotCap, targetSlotCap,
      reason: `🔥${prevPure + 1}단계 계승은 +${reqLv}↑ 깡강 제물 필요`,
    };
  }
  const stageCap = Math.min(targetSlotCap, donorLv >= 13 ? MAX_RAW_BONUS : 3);
  const nextPure = Math.min(stageCap, prevPure + donorPure);
  const gain = Math.max(0, nextPure - prevPure);
  return {
    gain, prevPure, nextPure, reqLv, stageCap, targetSlotCap,
    reason: gain > 0 ? null : '🔥4~6단계는 +13↑ 깡강 제물 필요',
  };
}

/**
 * 3-Way Risk-Reward Enhancement Odds (v3.5.1 — Crystal-Clear Headlines):
 * 1) 🔥 Bare-Handed Raw Tap (+10↑, no Elixir, no Sacrifice): ONLY path with BOTH 🌟 +2 Great Jump (35% of succ; 52% Divine!) AND permanent [🔥깡강 +1] (+6% ATK/HP, +1.5% Crit) — full destroy risk (1st crack grace)!
 * 2) 🧪 Elixir Protection (+10↑, useElixir=true): 💥 0% destroy (+6%p succ), fail splits into 🛡️ Hold + 📉 -1 Downgrade (32% of rem; 0% at +10/+15/+20 safe lines; halved in Divine!) -> NO +2 Great, NO Raw Bonus!
 * 3) 🔥 Sacrifice Catalyst (sacrifice active, !useElixir): Wall-Breaker! +14~30%p Success & -18~35%p Destroy (min 6% floor, 0% downgrade) -> NO +2 Great, NO Raw Bonus!
 */
export function isElixirSafeLine(lv) {
  const l = Math.max(0, Number(lv || 0));
  return l <= 10 || l === 15 || l === 20 || l === 30 || l === 40;
}

export function calcEnhanceOdds({
  lv = 0, pity = 0, ember = 0, heat = 0, useElixir = false,
  divineActive = false, sacrifice = null, hammerLv = 1, anvilLv = 1,
}) {
  const l = Math.max(0, Number(lv || 0));
  const isDanger = l >= 10;
  const ht = getHammerTier(hammerLv);
  const at = getAnvilTier(anvilLv);
  const elixirNeed = calcElixirCost(l, anvilLv);
  const elixirOn = isDanger && !!useElixir;
  const sacActive = !elixirOn && !!(sacrifice && sacrifice.left > 0);
  const mode = elixirOn ? 'elixir' : (sacActive ? 'sacrifice' : (isDanger ? 'raw' : 'safe'));

  // v9.14.1 Strictly monotonic base curve: +0..+19 table (100%..11%) -> +20..+29 (10%..6.4%) -> +30..+50 (6%..4%)!
  const base = l < BASE_SUCCESS_TABLE.length
    ? BASE_SUCCESS_TABLE[l]
    : (l < 30 ? +(10 - (l - 20) * 0.4).toFixed(1) : Math.max(4, +(6 - (l - 30) * 0.1).toFixed(1)));
  const heatBon = Math.min(6, Math.max(0, Number(heat || 0)) * 2);
  // v9.7.1: Ember (+20%p) is EXCLUSIVE to risk-taking Raw/Sacrifice taps (blocked on Elixir to prevent safe infinite climb!)
  const emberBon = (isDanger && !elixirOn) ? Math.min(20, Math.max(0, ember)) : 0;
  const elixirSuccBon = elixirOn ? 3 : 0;
  const divineSuccBon = divineActive ? 10 : 0;
  const effSac = sacActive ? calcEffectiveSacrifice(sacrifice, l) : { active: false, scale: 0, succBon: 0, destroyCut: 0, sacLv: 0, gap: 0 };
  const sacSuccBon = effSac.succBon;
  const sacDestCut = effSac.destroyCut;
  const hammerSuccBon = ht.succBon || 0;
  const anvilDestCut = at.destCut || 0;

  if (!isDanger && pity >= 100) {
    const great = sacActive ? 0 : (divineActive ? 30 : 8);
    const success = +(100 - great).toFixed(1);
    return {
      great, success, totalSuccess: 100, fail: 0, drop: 0, destroy: 0,
      isDanger, heatBon, divineActive, grantsPure: false,
      mode, elixirNeed, sacActive, safeLine: true, cappedAt: 100,
      hammerSuccBon, anvilDestCut, sacScale: effSac.scale, effSacSuccBon: sacSuccBon, effSacDestCut: sacDestCut,
    };
  }

  let cap;
  if (!isDanger) {
    cap = 100;
  } else if (l < 15) {
    cap = sacActive ? 85 : 72;
  } else if (l < 20) {
    cap = sacActive ? 68 : 52;
  } else if (l < 30) {
    cap = Math.min(58, (sacActive ? 48 : 36) + (ht.highCapBon || 0));
  } else if (l < 40) {
    cap = Math.min(48, (sacActive ? 40 : 30) + Math.round((ht.highCapBon || 0) * 0.8));
  } else if (l < 50) {
    cap = Math.min(38, (sacActive ? 32 : 24) + Math.round((ht.highCapBon || 0) * 0.6));
  } else {
    cap = Math.min(24, (sacActive ? 19 : 15) + Math.round((ht.highCapBon || 0) * 0.5));
  }
  const totalSuccess = +(Math.min(cap, base + heatBon + emberBon + elixirSuccBon + divineSuccBon + sacSuccBon + hammerSuccBon)).toFixed(1);

  // 🌟 +2 Great Jump: EXCLUSIVE to 🔥 Raw Tap at +10↑ (35% of succ + Hammer bonus; 52%+ in Divine!) + modest early proc in safe zone (<10)!
  let great = 0;
  if (mode === 'raw') {
    const gShare = Math.min(0.64, (divineActive ? 0.52 : 0.35) + (ht.greatShareBon || 0));
    great = +(totalSuccess * gShare).toFixed(1);
  } else if (mode === 'safe') {
    great = +(totalSuccess * (divineActive ? 0.30 : 0.08)).toFixed(1);
  }
  const success = +(Math.max(0, totalSuccess - great)).toFixed(1);

  let destroy = 0;
  let drop = 0;
  let fail = 0;
  const safeLine = isElixirSafeLine(l);
  if (isDanger) {
    const rem = +(Math.max(0, 100 - totalSuccess)).toFixed(1);
    if (elixirOn) {
      // 🧪 Elixir Protection: 0% destruction, 28~30% of failures downgrade -1 (0% at +10/+15/+20/+30/+40 safe lines!)
      destroy = 0;
      const dropRate = l >= 20 ? 0.30 : 0.28;
      const divDropMult = divineActive ? (l >= 40 ? 0.72 : (l >= 20 ? 0.55 : 0.5)) : 1.0;
      drop = safeLine ? 0 : +(rem * dropRate * divDropMult).toFixed(1);
      fail = +(Math.max(0, rem - drop)).toFixed(1);
    } else {
      let rawDest = rem;
      if (divineActive) rawDest *= (l >= 20 ? 0.58 : 0.55);
      const destCutCap = l < 20 ? 99 : (l < 30 ? 44 : (l < 40 ? 40 : (l < 50 ? 36 : 30)));
      const totalDestCut = Math.min(destCutCap, sacDestCut + anvilDestCut);
      rawDest -= totalDestCut;
      // v9.8.1: Higher-tier sacrifices (+15 Mythic -2%p, +20 Celestial -4%p) maintain strictly lower destroy floors across +20..+50+!
      const sacTierFloorCut = sacActive ? (effSac.sacLv >= 20 ? 4 : (effSac.sacLv >= 15 ? 2 : 0)) : 0;
      let floorDest;
      if (l < 20) floorDest = sacActive ? 5 : 8;
      else if (l < 30) floorDest = sacActive ? Math.max(6, 11 - sacTierFloorCut) : 13;
      else if (l < 40) floorDest = sacActive ? Math.max(9, 15 - sacTierFloorCut) : 18;
      else if (l < 50) floorDest = sacActive ? Math.max(13, 20 - sacTierFloorCut) : 25;
      else floorDest = sacActive ? Math.max(22, 29 - sacTierFloorCut) : 35;
      const minDest = Math.min(floorDest, rem);
      destroy = +(Math.min(rem, Math.max(minDest, rawDest))).toFixed(1);
      fail = +(Math.max(0, rem - destroy)).toFixed(1);
    }
  } else {
    fail = +(Math.max(0, 100 - totalSuccess)).toFixed(1);
  }

  return {
    great, success, totalSuccess, fail, drop, destroy, isDanger, heatBon, divineActive,
    grantsPure: (mode === 'raw'),
    mode, elixirNeed, sacActive, safeLine, cappedAt: cap,
    hammerSuccBon, anvilDestCut, sacScale: effSac.scale, effSacSuccBon: sacSuccBon, effSacDestCut: sacDestCut,
  };
}

/**
 * Pure outcome resolver with hard-locked 0% destruction when Elixir protection is active.
 * Guards against IEEE-754 float sum gaps (< 100) falling through to crack/shatter.
 */
export function resolveEnhanceOutcomeKind(odds, roll, { usingElixir = false, cracked = false } = {}) {
  if (roll < (odds.great || 0)) return 'great';
  if (roll < (odds.totalSuccess || 0)) return odds.grantsPure ? 'pure' : 'success';
  if (roll < (odds.totalSuccess || 0) + (odds.fail || 0)) return 'fail';
  if ((odds.drop || 0) > 0 && roll < (odds.totalSuccess || 0) + (odds.fail || 0) + (odds.drop || 0)) {
    return 'downgrade';
  }
  if (!usingElixir && odds.mode !== 'elixir' && (odds.destroy || 0) > 0) {
    return cracked ? 'shatter' : 'crack';
  }
  return 'fail';
}

export function calcShatterEmberGain(destroyedLv) {
  const l = Math.max(10, Number(destroyedLv || 10));
  return +(Math.min(12, 3.5 + (l - 10) * 1.1)).toFixed(1);
}

export function calcShatterSalvageInfo(oldLv = 10) {
  const l = Math.max(10, Number(oldLv || 10));
  const phoenixLv = l >= 15 ? 7 : 5;
  // v9.7 Anti-Exploit: +10~+11 cheap safe-zone weapons cannot farm condensed elixirs! (+12↑ only!)
  const elixirCount = l >= 15 ? 2 : (l >= 12 ? 1 : 0);
  const scrapStones = Math.min(10, 3 + Math.floor((l - 10) / 2));
  const scrapGold = Math.max(450, Math.round(calcWeaponSellGold(l, 0) * 0.22));
  return { phoenixLv, elixirCount, scrapStones, scrapGold, rates: SHATTER_SALVAGE_RATES };
}

export function rollShatterSalvage(oldLv = 10, rollVal = Math.random() * 100) {
  const info = calcShatterSalvageInfo(oldLv);
  const r = Math.max(0, Math.min(99.999, Number(rollVal || 0)));
  if (r < SHATTER_SALVAGE_RATES.phoenixPct) {
    return { kind: 'phoenix', ...info, label: `🔥 불사조 잔재 (+${info.phoenixLv}강 부활!)` };
  }
  if (info.elixirCount > 0 && r < SHATTER_SALVAGE_RATES.phoenixPct + SHATTER_SALVAGE_RATES.elixirPct) {
    return { kind: 'elixir', ...info, label: `🧿 응축 호신부 결정 (호신부 +${info.elixirCount})` };
  }
  return { kind: 'scrap', ...info, label: `🪙 고철·강화석 회수 (+${fmtNum(info.scrapGold)}G · 🪨+${info.scrapStones})` };
}

export function calcEstimatedAuctionValue(lv = 0, pureStars = 0) {
  const l = Math.max(0, Number(lv || 0));
  const ps = Math.max(0, Math.min(20, Number(pureStars || 0)));
  if (l < 5) return Math.round(120 + l * 90);
  const baseVal = l < 10
    ? Math.round(600 * (1.72 ** (l - 5)))
    : Math.round(10500 * (1.88 ** Math.min(18, l - 10)));
  return Math.round(baseVal * (1 + ps * 0.25));
}

export function calcWeaponSellGold(lv = 0, pureStars = 0) {
  const l = Math.max(0, Number(lv || 0));
  if (l === 0) return 30;
  return Math.max(45, Math.round(calcEstimatedAuctionValue(l, pureStars) * 0.50));
}

export function calcLiveWeaponRankScore(w) {
  if (!w) return 0;
  return (w.lv || 0) * 1000 + Math.min(getUnlockedRawSlots(w.lv || 0), w.pureStars || 0) * 150;
}

/**
 * v9.4.0 Recommended Weapon Enhancement Curve across 1F~1,000F (10 Realms × 100F Gear Walls):
 *   1F(+0) · 10F(+4.5) · 30F(+9.5) · 50F(+12.5) · 100F(+19.5) · 200F(+24.5) · 300F(+29.5) · 500F(+39.5) · 1,000F(+64.5)
 */
export function getHuntRecommendedLv(floor) {
  const f = Math.max(1, Math.min(MAX_V1_FLOOR, Number(floor || 1)));
  if (f <= 10) return 0.5 * (f - 1);
  if (f <= 30) return 4.5 + 0.25 * (f - 10);
  if (f <= 50) return 9.5 + 0.15 * (f - 30);
  if (f <= 80) return 12.5 + (3.5 / 30) * (f - 50);
  if (f <= 100) return 16.0 + 0.175 * (f - 80);
  // v9.8.1: Aligned 101F..1,000F curve (accounting for +15%/100F Ascension & Mastery -> BGclear +20 at 100F -> +34 at 600F -> +48~50 at 1,000F!)
  return 19.5 + 0.047 * (f - 100);
}

function _refAtkRatio(lv) {
  return calcWeaponBaseAtk(lv, 0) / 26;
}

export function calcMobScale(floor) {
  const f = Math.max(1, Math.min(MAX_V1_FLOOR, Number(floor || 1)));
  const lv = getHuntRecommendedLv(f);
  const pace = 1.0 + Math.min(1.2, (f - 1) * 0.11) + Math.min(3.7, Math.max(0, f - 12) * 0.042) + Math.max(0, f - 100) * 0.004;
  return _refAtkRatio(lv) * pace;
}

export function calcBossScale(floor) {
  const f = Math.max(1, Math.min(MAX_V1_FLOOR, Number(floor || 1)));
  const lv = getHuntRecommendedLv(f);
  const pace = 1.45 + Math.min(2.2, (f - 1) * 0.21) + Math.min(7.744, Math.max(0, f - 12) * 0.088) + Math.max(0, f - 100) * 0.008;
  return _refAtkRatio(lv) * pace;
}

/**
 * v9.4.0 Normalized Hunt Enemy Damage across 1F~1,000F (ZERO high-floor 1-shot bug!):
 *   Boss hits for ~18~36% of recommended MaxHP (2.9~5.5 hits to KO, dodgeable).
 *   Mob melee hits for ~7.2~12.4% of recommended MaxHP (8.4~14 hits to KO).
 */
export function calcHuntEnemyDmg(floor, isBoss = false) {
  const f = Math.max(1, Math.min(MAX_V1_FLOOR, Number(floor || 1)));
  const lv = getHuntRecommendedLv(f);
  const refHp = calcWeaponBaseHp(lv, 0) * 1.45;
  const pct = isBoss
    ? (0.18 + Math.min(0.18, f * 0.0016))
    : (0.072 + Math.min(0.052, f * 0.00048));
  return Math.max(4, Math.round(refHp * pct));
}

/**
 * v9.4.0 Background Auto-Climb Gear-Wall & Pace Calculator across 1F~1,000F
 */
export function calcBgClimbCheck(loadout, floor, masteryLv = 1, ascensionTier = 0, turbo = 1) {
  const f = Math.max(1, Math.min(MAX_V1_FLOOR, Number(floor || 1)));
  const lv = getHuntRecommendedLv(f);
  const refAtk = calcWeaponBaseAtk(lv, 0);
  const refHp = calcWeaponBaseHp(lv, 0) * 1.45;
  const atk = Math.max(1, Number(loadout?.atk || 1));
  const maxHp = Math.max(1, Number(loadout?.maxHp || 1));
  const mMult = 1 + Math.max(0, Number(masteryLv || 1) - 1) * 0.010;
  const aMult = calcAscensionBonus(ascensionTier).statMult;
  const score = Math.sqrt((atk / refAtk) * (maxHp / refHp)) * mMult * aMult;
  const isBoss = (f % 5 === 0);
  const req = isBoss ? 1.05 : 0.95;
  const spd = Math.max(1, Math.min(2, Number(turbo || 1)));
  const baseSec = isBoss ? 22 : 13;
  const secPerFloor = Math.max(5, Math.min(30, Math.round((baseSec / Math.max(0.65, Math.min(2.1, score))) / spd)));
  return {
    ok: score >= req,
    score: +score.toFixed(2),
    req,
    secPerFloor,
    recLv: Math.ceil(lv),
    isBoss,
  };
}

export function getDefaultHuntFloor(bestFloor = 0) {
  return Math.max(1, Math.min(MAX_V1_FLOOR, Number(bestFloor || 0)));
}

export function calcFloorClearGold(floor, streak = 0, huntGoldStacks = 0) {
  const f = Math.max(1, Math.min(MAX_V1_FLOOR, Number(floor || 1)));
  const isBoss = (f % 10 === 0 || f % 5 === 0);
  // v9.7.1 Compact Economy across 1F~1,000F (1F..100F 100% identical; 101F..1,000F normalized to ~0.4~1.2 runs per enhance!)
  const base = Math.round(
    45
    * (1.13 ** Math.min(19, f - 1))
    * (f > 20 ? (1.07 ** Math.min(30, f - 20)) : 1)
    * (f > 50 ? (1.045 ** Math.min(50, f - 50)) : 1)
    * (f > 100 ? (1.0052 ** (f - 100)) : 1)
  );
  const streakMult = 1 + Math.min(2.0, Math.max(0, streak) * 0.25);
  const buffMult = 1 + Math.max(0, huntGoldStacks) * 0.30;
  return Math.min(500000000, Math.round(base * (isBoss ? 2.4 : 1.0) * streakMult * buffMult));
}

export function fmtNum(n) {
  const v = Math.max(0, Number(n || 0));
  if (v >= 1e8) return `${(v / 1e8).toFixed(1)}억`;
  if (v >= 1e4) return `${(v / 1e4).toFixed(1)}만`;
  return Math.round(v).toLocaleString();
}

// =========================================================================
// v9.4.0 20-SEAT 1:1 TOWER THRONES (10~90F 일반 9석 + 100F~1,000F 대관리자 10석 + 🌌 천명 대총독 1석!)
// Server Slot 1..10 = Tower 1 (10F..90F + 👑100F 제1대관리자)
// Server Slot 11..20 = Tower 2 (👑200F..1,000F 대관리자 9석 + 🌌1,000F 천명 대총독)
// =========================================================================
export const DUEL_RIVALS = [
  // ── 👑 대관리자 권역 (200F~1,000F + 천명 대총독 · 서버 슬롯 11..20 · 시간당 🧿호신부 조각 + 📜수련서 징수!) ──
  { id: 't2_100', tower: 2, floor: 100, displayFloor: 1000, displayTag: '🌌옥좌', reqHuntFloor: 1000, serverSlot: 20, zoneRange: '전 권역 1~1000F', isSpecialRuler: true, isGrandGovernor: true, grandShardsPerHour: 6.0, grandScrollsPerHour: 8.0, nick: '태초천명대총독', weapon: { cls: 'sword',  lv: 52, pureStars: 6 }, armor: 'heavy', enchant: 'frostveil',  offhand: 'twohand', zoneGoldPerMin: 15000000, masteryLv: 30, extremeId: 'ext_bl_pacheon', rules: { r1Cond: 'foe_heavy',     r1Act: 'parry_counter', r2Cond: 'foe_exhausted', r3Move: 'conserve', board: ['bl_gihap', 'bl_pagap', 'bl_naeryeo'] }, bountyGold: 25000000, bountyStones: 80, title: '🌌 1000F 천명 대총독 · 🧿6.0/h · 📜8.0/h' },
  { id: 't2_90',  tower: 2, floor: 90,  displayFloor: 1000, displayTag: '1000F', reqHuntFloor: 1000, serverSlot: 19, zoneRange: '901~1000F 총독', isSpecialRuler: true, isGrandGovernor: true, grandShardsPerHour: 5.5, grandScrollsPerHour: 7.0, nick: '천명시공도사',   weapon: { cls: 'staff',  lv: 49, pureStars: 6 }, armor: 'robe',  enchant: 'stormstart', offhand: 'twohand', zoneGoldPerMin: 8800000,  masteryLv: 28, extremeId: 'ext_st_freeze',   rules: { r1Cond: 'self_stam_low', r1Act: 'breath',        r2Cond: 'foe_exhausted', r3Move: 'kite',     board: ['st_frost', 'st_fire', 'st_ward'] },     bountyGold: 15000000, bountyStones: 68, title: '👑 1000F 대관리자 · 🧿5.5/h · 📜7.0/h' },
  { id: 't2_80',  tower: 2, floor: 80,  displayFloor: 900,  displayTag: '900F',  reqHuntFloor: 900,  serverSlot: 18, zoneRange: '801~900F 총독',  isSpecialRuler: true, isGrandGovernor: true, grandShardsPerHour: 5.0, grandScrollsPerHour: 6.4, nick: '제천혈월대도',   weapon: { cls: 'sword',  lv: 45, pureStars: 6 }, armor: 'heavy', enchant: 'leech',      offhand: 'twohand', zoneGoldPerMin: 5200000,  masteryLv: 26, extremeId: 'ext_bl_blood',    rules: { r1Cond: 'self_hp_low',   r1Act: 'spirit_heal',   r2Cond: 'stam_ready',    r3Move: 'rush',     board: ['bl_gihap', 'bl_naeryeo', 'bl_pagap'] }, bountyGold: 9000000,  bountyStones: 58, title: '👑 900F 대관리자 · 🧿5.0/h · 📜6.4/h' },
  { id: 't2_70',  tower: 2, floor: 70,  displayFloor: 800,  displayTag: '800F',  reqHuntFloor: 800,  serverSlot: 17, zoneRange: '701~800F 총독',  isSpecialRuler: true, isGrandGovernor: true, grandShardsPerHour: 4.5, grandScrollsPerHour: 5.9, nick: '성좌백호천궁',   weapon: { cls: 'bow',    lv: 41, pureStars: 6 }, armor: 'light', enchant: 'gale',       offhand: 'twohand', zoneGoldPerMin: 3100000,  masteryLv: 24, extremeId: 'ext_bw_snipe',    rules: { r1Cond: 'foe_close',     r1Act: 'backstep',      r2Cond: 'foe_hp_half',   r3Move: 'kite',     board: ['bw_soksa', 'bw_backstep', 'bw_gwantong'] }, bountyGold: 5400000, bountyStones: 50, title: '👑 800F 대관리자 · 🧿4.5/h · 📜5.9/h' },
  { id: 't2_60',  tower: 2, floor: 60,  displayFloor: 700,  displayTag: '700F',  reqHuntFloor: 700,  serverSlot: 16, zoneRange: '601~700F 총독',  isSpecialRuler: true, isGrandGovernor: true, grandShardsPerHour: 4.0, grandScrollsPerHour: 5.3, nick: '태극어영검성',   weapon: { cls: 'hwando', lv: 37, pureStars: 6 }, armor: 'heavy', enchant: 'thorns',     offhand: 'shield',  zoneGoldPerMin: 1800000,  masteryLv: 23, extremeId: 'ext_sw_counter',  rules: { r1Cond: 'foe_heavy',     r1Act: 'parry_counter', r2Cond: 'foe_heavy',     r3Move: 'conserve', board: ['sw_heul', 'sw_baldo', 'sw_yeon'] },     bountyGold: 3200000,  bountyStones: 44, title: '👑 700F 대관리자 · 🧿4.0/h · 📜5.3/h' },
  { id: 't2_50',  tower: 2, floor: 50,  displayFloor: 600,  displayTag: '600F',  reqHuntFloor: 600,  serverSlot: 15, zoneRange: '501~600F 총독',  isSpecialRuler: true, isGrandGovernor: true, grandShardsPerHour: 3.5, grandScrollsPerHour: 4.8, nick: '혈월비룡창왕',   weapon: { cls: 'dagger', lv: 34, pureStars: 6 }, armor: 'light', enchant: 'frostveil',  offhand: 'dual',    zoneGoldPerMin: 1050000,  masteryLv: 22, extremeId: 'ext_sp_thunder',  rules: { r1Cond: 'self_hp_low',   r1Act: 'spirit_heal',   r2Cond: 'foe_hp_half',   r3Move: 'rush',     board: ['sp_doljin', 'sp_yeonhwan', 'sp_hoijeon'] }, bountyGold: 1900000, bountyStones: 38, title: '👑 600F 대관리자 · 🧿3.5/h · 📜4.8/h' },
  { id: 't2_40',  tower: 2, floor: 40,  displayFloor: 500,  displayTag: '500F',  reqHuntFloor: 500,  serverSlot: 14, zoneRange: '401~500F 총독',  isSpecialRuler: true, isGrandGovernor: true, grandShardsPerHour: 3.0, grandScrollsPerHour: 4.2, nick: '백설월광검호',   weapon: { cls: 'hwando', lv: 31, pureStars: 6 }, armor: 'robe',  enchant: 'stormstart', offhand: 'shield',  zoneGoldPerMin: 620000,   masteryLv: 21, extremeId: 'ext_sw_moon',     rules: { r1Cond: 'foe_heavy',     r1Act: 'parry_counter', r2Cond: 'stam_ready',    r3Move: 'rush',     board: ['sw_yeon', 'sw_baldo', 'sw_heul'] },     bountyGold: 1150000,  bountyStones: 34, title: '👑 500F 대관리자 · 🧿3.0/h · 📜4.2/h' },
  { id: 't2_30',  tower: 2, floor: 30,  displayFloor: 400,  displayTag: '400F',  reqHuntFloor: 400,  serverSlot: 13, zoneRange: '301~400F 총독',  isSpecialRuler: true, isGrandGovernor: true, grandShardsPerHour: 2.5, grandScrollsPerHour: 3.7, nick: '천뢰적월도사',   weapon: { cls: 'staff',  lv: 28, pureStars: 6 }, armor: 'robe',  enchant: 'aegis',      offhand: 'twohand', zoneGoldPerMin: 360000,   masteryLv: 20, extremeId: 'ext_st_thunder',  rules: { r1Cond: 'self_stam_low', r1Act: 'breath',        r2Cond: 'foe_exhausted', r3Move: 'kite',     board: ['st_fire', 'st_ward', 'st_frost'] },     bountyGold: 680000,   bountyStones: 30, title: '👑 400F 대관리자 · 🧿2.5/h · 📜3.7/h' },
  { id: 't2_20',  tower: 2, floor: 20,  displayFloor: 300,  displayTag: '300F',  reqHuntFloor: 300,  serverSlot: 12, zoneRange: '201~300F 총독',  isSpecialRuler: true, isGrandGovernor: true, grandShardsPerHour: 2.0, grandScrollsPerHour: 3.1, nick: '청룡선풍창성',   weapon: { cls: 'dagger', lv: 25, pureStars: 6 }, armor: 'heavy', enchant: 'leech',      offhand: 'dual',    zoneGoldPerMin: 210000,   masteryLv: 19, extremeId: 'ext_sp_wind',     rules: { r1Cond: 'foe_heavy',     r1Act: 'parry_counter', r2Cond: 'foe_heavy',     r3Move: 'balanced', board: ['sp_yeonhwan', 'sp_hoijeon', 'sp_doljin'] }, bountyGold: 420000, bountyStones: 26, title: '👑 300F 대관리자 · 🧿2.0/h · 📜3.1/h' },
  { id: 't2_10',  tower: 2, floor: 10,  displayFloor: 200,  displayTag: '200F',  reqHuntFloor: 200,  serverSlot: 11, zoneRange: '101~200F 총독',  isSpecialRuler: true, isGrandGovernor: true, grandShardsPerHour: 1.5, grandScrollsPerHour: 2.6, nick: '홍염독궁총독',   weapon: { cls: 'bow',    lv: 23, pureStars: 6 }, armor: 'light', enchant: 'gale',       offhand: 'twohand', zoneGoldPerMin: 120000,   masteryLv: 18, extremeId: 'ext_bw_poison',   rules: { r1Cond: 'foe_close',     r1Act: 'backstep',      r2Cond: 'foe_hp_half',   r3Move: 'kite',     board: ['bw_backstep', 'bw_soksa', 'bw_gwantong'] }, bountyGold: 260000, bountyStones: 24, title: '👑 200F 대관리자 · 🧿1.5/h · 📜2.6/h' },

  // ── 🏯 1권역 모루의 탑 (서버 슬롯 1..10 · 10~90F 일반 9석 + 👑 100F 제1대관리자!) ──
  { id: 't1_100', tower: 1, floor: 100, displayFloor: 100, displayTag: '👑100F', reqHuntFloor: 100, serverSlot: 10, zoneRange: '1~100F 대관리자', isSpecialRuler: true, isGrandGovernor: true, grandShardsPerHour: 1.0, grandScrollsPerHour: 2.0, nick: '천명대장장이', weapon: { cls: 'sword',  lv: 21, pureStars: 6 }, armor: 'heavy', enchant: 'frostveil',  offhand: 'twohand', zoneGoldPerMin: 68000, masteryLv: 18, extremeId: 'ext_bl_pacheon', rules: { r1Cond: 'foe_heavy',     r1Act: 'parry_counter', r2Cond: 'foe_exhausted', r3Move: 'conserve', board: ['bl_gihap', 'bl_pagap', 'bl_naeryeo'] }, bountyGold: 180000, bountyStones: 26, title: '👑 100F 제1대관리자 · 🧿1.0/h · 📜2.0/h' },
  { id: 't1_90',  tower: 1, floor: 90,  serverSlot: 9,  zoneRange: '81~90F',  isSpecialRuler: false, nick: '현무빙결도사', weapon: { cls: 'staff',  lv: 19, pureStars: 4 }, armor: 'robe',  enchant: 'stormstart', offhand: 'twohand', zoneGoldPerMin: 26000, masteryLv: 15, extremeId: 'ext_st_freeze',  rules: { r1Cond: 'self_stam_low', r1Act: 'breath',        r2Cond: 'foe_exhausted', r3Move: 'kite',     board: ['st_frost', 'st_fire', 'st_ward'] },     bountyGold: 75000,  bountyStones: 19, title: '❄️ 90F (81~90F 지배) · 도술 빙결 쿨지연' },
  { id: 't1_80',  tower: 1, floor: 80,  serverSlot: 8,  zoneRange: '71~80F',  isSpecialRuler: false, nick: '뇌전비룡창',   weapon: { cls: 'dagger', lv: 17, pureStars: 4 }, armor: 'light', enchant: 'leech',      offhand: 'dual',    zoneGoldPerMin: 16500, masteryLv: 13, extremeId: 'ext_sp_thunder', rules: { r1Cond: 'self_hp_low',   r1Act: 'spirit_heal',   r2Cond: 'foe_hp_half',   r3Move: 'rush',     board: ['sp_doljin', 'sp_yeonhwan', 'sp_hoijeon'] }, bountyGold: 48000, bountyStones: 16, title: '⚡ 80F (71~80F 지배) · 장창 뇌전 관통창' },
  { id: 't1_70',  tower: 1, floor: 70,  serverSlot: 7,  zoneRange: '61~70F',  isSpecialRuler: false, nick: '월광흑호궁',   weapon: { cls: 'bow',    lv: 16, pureStars: 4 }, armor: 'light', enchant: 'gale',       offhand: 'twohand', zoneGoldPerMin: 9800,  masteryLv: 11, extremeId: 'ext_bw_snipe',   rules: { r1Cond: 'foe_close',     r1Act: 'backstep',      r2Cond: 'foe_hp_half',   r3Move: 'kite',     board: ['bw_soksa', 'bw_backstep', 'bw_gwantong'] }, bountyGold: 29000, bountyStones: 13, title: '🎯 70F (61~70F 지배) · 각궁 처형 저격궁' },
  { id: 't1_60',  tower: 1, floor: 60,  serverSlot: 6,  zoneRange: '51~60F',  isSpecialRuler: false, nick: '철벽 수문장', weapon: { cls: 'hwando', lv: 14, pureStars: 2 }, armor: 'heavy', enchant: 'thorns',     offhand: 'shield',  zoneGoldPerMin: 5600,  masteryLv: 9,  extremeId: 'ext_sw_counter', rules: { r1Cond: 'foe_heavy',     r1Act: 'parry_counter', r2Cond: 'foe_heavy',     r3Move: 'balanced', board: ['sw_heul', 'sw_baldo', 'sw_yeon'] },     bountyGold: 17500,  bountyStones: 11, title: '🛡️ 60F (51~60F 지배) · 쾌검 철벽 방패반격' },
  { id: 't1_50',  tower: 1, floor: 50,  serverSlot: 5,  zoneRange: '41~50F',  isSpecialRuler: false, nick: '천벌설산도사', weapon: { cls: 'staff',  lv: 13, pureStars: 2 }, armor: 'robe',  enchant: 'frostveil',  offhand: 'twohand', zoneGoldPerMin: 3100,  masteryLv: 7,  extremeId: 'ext_st_thunder', rules: { r1Cond: 'self_stam_low', r1Act: 'breath',        r2Cond: 'stam_ready',    r3Move: 'kite',     board: ['st_fire', 'st_frost', 'st_ward'] },     bountyGold: 10000,  bountyStones: 9,  title: '⚡ 50F (41~50F 지배) · 도술 방무 천벌낙뢰' },
  { id: 't1_40',  tower: 1, floor: 40,  serverSlot: 4,  zoneRange: '31~40F',  isSpecialRuler: false, nick: '혈도호랑장수', weapon: { cls: 'sword',  lv: 11, pureStars: 1 }, armor: 'heavy', enchant: 'aegis',      offhand: 'twohand', zoneGoldPerMin: 1650,  masteryLv: 5,  extremeId: 'ext_bl_blood',   rules: { r1Cond: 'foe_heavy',     r1Act: 'parry_counter', r2Cond: 'foe_heavy',     r3Move: 'rush',     board: ['bl_gihap', 'bl_naeryeo', 'bl_pagap'] }, bountyGold: 5400,   bountyStones: 7,  title: '🩸 40F (31~40F 지배) · 대도 극의 관문' },
  { id: 't1_30',  tower: 1, floor: 30,  serverSlot: 3,  zoneRange: '21~30F',  isSpecialRuler: false, nick: '선풍장창객',   weapon: { cls: 'dagger', lv: 9,  pureStars: 0 }, armor: 'light', enchant: 'leech',      offhand: 'dual',    zoneGoldPerMin: 850,   masteryLv: 4,  extremeId: null,             rules: { r1Cond: 'self_hp_low',   r1Act: 'spirit_heal',   r2Cond: 'foe_hp_half',   r3Move: 'rush',     board: ['sp_yeonhwan', 'sp_doljin', 'sp_hoijeon'] }, bountyGold: 2800, bountyStones: 5, title: '🔱 30F (21~30F 지배) · 장창 3초식' },
  { id: 't1_20',  tower: 1, floor: 20,  serverSlot: 2,  zoneRange: '11~20F',  isSpecialRuler: false, nick: '청룡각궁수',   weapon: { cls: 'bow',    lv: 7,  pureStars: 0 }, armor: 'light', enchant: 'gale',       offhand: 'twohand', zoneGoldPerMin: 420,   masteryLv: 3,  extremeId: null,             rules: { r1Cond: 'foe_close',     r1Act: 'backstep',      r2Cond: 'foe_hp_half',   r3Move: 'kite',     board: ['bw_soksa', 'bw_backstep', 'bw_gwantong'] }, bountyGold: 1400, bountyStones: 3, title: '🏹 20F (11~20F 지배) · 각궁 3초식' },
  { id: 't1_10',  tower: 1, floor: 10,  serverSlot: 1,  zoneRange: '1~10F',   isSpecialRuler: true,  nick: '달빛문지기',   weapon: { cls: 'hwando', lv: 4,  pureStars: 0 }, armor: 'heavy', enchant: 'aegis',      offhand: 'shield',  zoneGoldPerMin: 180,   masteryLv: 2,  extremeId: null,             rules: { r1Cond: 'self_hp_low',   r1Act: 'spirit_heal',   r2Cond: 'stam_ready',    r3Move: 'balanced', board: ['sw_yeon', 'sw_baldo', 'sw_heul'] },     bountyGold: 600,    bountyStones: 2,  title: '🏯 10F (1~10F 지배) · 쾌검 입문' },
];

/**
 * v9.14.2 Single-Source-of-Truth Zone Throne & Grand Governor Unlock Gate:
 * - Tower 1 10F: requires clearing Auto-Hunt 10F (`bestFloor >= 10`)!
 * - Tower 1 20F~100F: requires BOTH matching Auto-Hunt floor (`bestFloor >= floor`) AND clearing previous throne (`t1_{floor-10}` or already holding >= prevFloor)!
 * - Tower 2 (👑 200F~1,000F 대관리자 & 🌌 천명 옥좌): requires BOTH matching 100F Realm (`bestFloor >= reqHuntFloor`) AND sequential previous throne clear!
 */
export function getThroneUnlockStatus(rival, state) {
  if (!rival || rival.isDungeon || rival.isRankerMatch || rival.isRevenge) {
    return { unlocked: true, lockType: null, reqHuntFloor: 0, reqPrevFloor: 0, reqPrevTower: 0, shortLabel: '', reason: '' };
  }
  const tower = Number(rival.tower || 1);
  const floor = Number(rival.floor || 10);
  const best = Math.max(0, Number(state?.bestFloor || 0));
  const beaten = state?.beatenRivals || {};
  const occTower = Number(state?.occupiedTower || 1);
  const occFloor = Number(state?.occupiedZoneFloor || 0);
  const domFloor = Number(state?.dominatedFloor || 0);

  const hasClearedThrone = (tw, fl) => {
    if ((beaten[`t${tw}_${fl}`] || 0) > 0) return true;
    if (tw === 1) {
      if (occTower === 2 && occFloor > 0) return true;
      if (occTower === 1 && occFloor >= fl) return true;
      if (domFloor >= fl) return true;
      for (let k = fl; k <= 100; k += 10) {
        if ((beaten[`t1_${k}`] || 0) > 0) return true;
      }
      return false;
    }
    if (occTower === 2 && occFloor >= fl) return true;
    for (let k = fl; k <= 100; k += 10) {
      if ((beaten[`t2_${k}`] || 0) > 0) return true;
    }
    return false;
  };

  if (tower === 1) {
    if (best < floor) {
      return {
        unlocked: false,
        lockType: 'hunt',
        reqHuntFloor: floor,
        reqPrevFloor: 0,
        reqPrevTower: 0,
        shortLabel: `사냥 ${floor}F 필요`,
        reason: `🗼 사냥 ${floor}F 돌파 시 해금 (현재 ${best}F)`,
      };
    }
    if (floor >= 20 && !hasClearedThrone(1, floor - 10)) {
      const prevF = floor - 10;
      return {
        unlocked: false,
        lockType: 'throne',
        reqHuntFloor: 0,
        reqPrevFloor: prevF,
        reqPrevTower: 1,
        shortLabel: `${prevF}F 왕좌 격파 필요`,
        reason: `⚔️ 직전 ${prevF}F 왕좌를 먼저 격파해야 ${floor}F에 도전할 수 있습니다!`,
      };
    }
    return { unlocked: true, lockType: null, reqHuntFloor: floor, reqPrevFloor: 0, reqPrevTower: 0, shortLabel: '', reason: '' };
  }

  const reqF = Number(rival.reqHuntFloor || (Math.min(10, Math.ceil(floor / 10)) + 1) * 100);
  if (best < reqF) {
    return {
      unlocked: false,
      lockType: 'hunt',
      reqHuntFloor: reqF,
      reqPrevFloor: 0,
      reqPrevTower: 0,
      shortLabel: `사냥 ${reqF}F 필요`,
      reason: `👑 사냥 ${reqF}F 돌파 시 대관리자 해금 (현재 ${best}F)`,
    };
  }
  if (floor === 10 && !hasClearedThrone(1, 100)) {
    return {
      unlocked: false,
      lockType: 'throne',
      reqHuntFloor: 0,
      reqPrevFloor: 100,
      reqPrevTower: 1,
      shortLabel: '100F 대관리자 격파 필요',
      reason: '👑 100F 제1대관리자를 먼저 격파해야 200F 대관리자가 해금됩니다!',
    };
  }
  if (floor >= 20 && !hasClearedThrone(2, floor - 10)) {
    const prevF = floor - 10;
    const prevDisp = rival.id === 't2_100' ? '1,000F 대관리자' : `${(prevF / 10 + 1) * 100}F 대관리자`;
    return {
      unlocked: false,
      lockType: 'throne',
      reqHuntFloor: 0,
      reqPrevFloor: prevF,
      reqPrevTower: 2,
      shortLabel: `${prevDisp} 격파 필요`,
      reason: `👑 ${prevDisp}를 먼저 격파해야 해금됩니다!`,
    };
  }
  return { unlocked: true, lockType: null, reqHuntFloor: reqF, reqPrevFloor: 0, reqPrevTower: 0, shortLabel: '', reason: '' };
}
