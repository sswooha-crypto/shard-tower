/**
 * i18n.js — Lightweight 4-Language Localization Core (KO / EN / JA / ZH-TW)
 * - 100% lossless for Korean default: caches original Korean TextNodes in a WeakMap
 *   so switching KO -> EN -> JA -> ZH-TW -> KO restores exact Korean strings.
 * - Zero image/event-listener destruction: walks TextNodes only, never touches <img class="rpg-ic">.
 * - Auto-detection order: ?lang= URL param -> localStorage -> navigator.language -> 'ko'.
 */

export const LANG_STORAGE_KEY = 'morutower_lang_v1';
export const LANG_ORDER = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW'];
export const LANG_LABELS = {
  ko: '한국어',
  en: 'English',
  ja: '日本語',
  'zh-CN': '简体中文',
  'zh-TW': '繁體中文',
};

const HTML_LANG_MAP = {
  ko: 'ko',
  en: 'en',
  ja: 'ja',
  'zh-CN': 'zh-Hans',
  'zh-TW': 'zh-Hant',
};

export const STRINGS = {
  ko: {
    app_title: '모루의 탑 : 깡강화',
    hud_quests: '임무',
    hud_rank: '랭커전',
    nav_forge: '대장간',
    nav_duel: '1:1 탑 점령',
    nav_tower: '사냥·모험',
    nav_bag: '무기함·상점',
    forge_newbie_cta: '1F 첫 사냥 →',
    forge_stats: '스탯',
    forge_tools: '공방',
    forge_claim: '수령',
    forge_quick_duel: '1:1 비무',
    forge_charm: '호신부',
    forge_enhance_btn: '강화',
    forge_raw_enh: '깡강화',
    forge_raw_short: '깡강',
    forge_mark: '각인',
    forge_soul: '원혼',
    forge_heat: '가열',
    forge_first_try: '첫 +1강 도전!',
    forge_great: '+2강',
    forge_succ: '성공',
    forge_hold: '유지',
    forge_dest: '파괴',
    forge_crack: '금감',
    forge_safe: '안전선',
    forge_drop: '하락',
    forge_divine: '신들림',
    forge_pity: '기운',
    forge_cp: '전투력',
    forge_atk: '공',
    forge_all: '전체',
    hunt_tab_climb: '탑 등반',
    hunt_tab_dungeon: '시련 던전',
    hunt_tab_dispatch: '무기 파견',
    hunt_zones: '사냥터',
    hunt_r1: '1막 조선 팔도',
    hunt_r2: '2막 동해 열도 100F',
    hunt_auto: '자동',
    hunt_manual: '수동',
    hunt_skill: '스킬',
    hunt_ult: '필살',
    hunt_dodge: '회피/반격',
    hunt_martial: '무공',
    hunt_retreat: '귀환',
    hunt_push: '돌파',
    hunt_reward: '보상',
    hunt_boss_hp: '보스 HP',
    duel_tourney: '주간 동스펙 +15 비무',
    duel_practice: '연습',
    duel_mirror: '심연 환영 비무',
    duel_simbeop: '스킬·변이',
    duel_paldo: '조선 팔도',
    duel_gov: '대관리자',
    duel_scout: '정찰',
    duel_challenge: '도전!',
    duel_owned: '점령중',
    duel_qi: '기력',
    duel_quit: '기권',
    duel_unowned: '무소유 (팔도 1관직)',
    duel_tax_hint: '10F 점령 시 자동수급',
    duel_map_salary: '지도·봉록',
    duel_counter_hit: '카운터 적중!',
    bag_vault: '보유 무기',
    bag_market: '암시장·제작',
    bag_crest: '상평통보',
    starter_title: '영웅 선택',
    starter_sub: '원하는 영웅을 골라 바로 시작하세요!',
    starter_hwando: '쾌검 · 서연',
    starter_hwando_desc: '빠른 발도 · 반격 & 회피',
    starter_sword: '대도 · 태산',
    starter_sword_desc: '강력한 일격 · 방패 파쇄',
    starter_dagger: '장창 · 흑영',
    starter_dagger_desc: '초고속 3연창 · 출혈 딜',
    starter_bow: '각궁 · 하랑',
    starter_bow_desc: '속사 연발 · 치명타 저격',
    starter_staff: '도술 · 청아',
    starter_staff_desc: '부적 폭파 · 자힐 & 적 봉인',
    starter_login: '기존 계정 로그인',
    modal_setup_title: '종합 상태 · 스킬 공명',
    modal_setup_status: '종합 상태',
    modal_setup_board: '스킬 · 공명',
    modal_setup_weap: '5무기',
    modal_close: '닫기',
    modal_go_duel: '바로 도전!',
    modal_rates_title: '확률 100% 투명 공개표',
    modal_rates_enh: '강화(+0~160)',
    modal_rates_salvage: '유품·제물',
    modal_rates_disp: '파견 대성공',
    modal_offline_title: '오프라인 수련 수확',
    modal_offline_sub: '자리 비운 사이 쌓인 수련 보상입니다!',
    modal_offline_2x: '광고 보고 2배 수령!',
    modal_offline_1x: '기본 1배 바로 수령',
    modal_ad_title: '선택형 보상 광고 수령',
    modal_ad_zero_forced: '강제 광고 0개 · 원할 때만 선택 시청! (왕좌 세금은 공정상 1배 고정)',
    modal_notice_title: '공지 · 개척자 보상 · 운영원칙',
    modal_notice_rates: '확률표 보기',
    modal_quests_title: '임무 · 성장 업적',
    modal_quests_daily: '일일 숙제',
    modal_quests_ach: '성장 업적',
    modal_settings_title: '게임 설정 · 백업',
    settings_lang: '언어 / Language',
    settings_nick: '협객 호칭',
    settings_save: '저장',
    settings_sfx: '효과음 (SFX)',
    settings_bgm: '배경음악 (국악 BGM)',
    settings_shake: '화면 흔들림 (OFF = 0px 완전 고정)',
    settings_turbo: '관전 배속',
    settings_autoclimb: '사냥 자동 등반 (다른 탭 포함)',
    settings_server: '실시간 온라인 서버 (서울)',
    settings_rates: '확률 100% 공개표',
    settings_notice: '공지 · 개척자 보상',
    settings_ref: '동지 초청 (친구 초대 보상)',
    settings_coupon: '쿠폰 입력',
    settings_backup: '클라우드 백업 · 세이브 코드',
    acc_linked_title: '정식 이메일 계정 연동됨',
    acc_perm_safe: '영구 보호',
    acc_change_pw: '비밀번호 변경',
    acc_switch_login: '다른 계정 로그인',
    acc_guest_desc: '폰 변경·앱 삭제에도 무기·랭킹·결제 기록이 사라지지 않게 표준 이메일을 연동하세요',
    acc_first_rew: '최초 연동 보상',
    forge_codex: '도감·외형',
    codex_title: '외형 도감 · 파편 전당',
    codex_tab_visual: '외형 도감 · 단조',
    codex_tab_shard: '파편 전당',
    rates_ledger_title: '내 대장간 실측 vs 이론 확률',
    rates_save_png: '성적표 PNG 저장',
    tower_dodge_groggy: '⚡ 반격! 그로기!',
    mut_title: '강화 돌파 스킬 변이',
    boon_title: '보스 돌파 기연!',
    boon_sub: '보상을 하나 골라 다음 층을 더 거세게 뚫으세요!',
  },
  en: {
    app_title: 'Anvil Tower: Raw Forge',
    hud_quests: 'Quest',
    hud_rank: 'Rank',
    nav_forge: 'Forge',
    nav_duel: '1v1 Tower',
    nav_tower: 'Hunt',
    nav_bag: 'Shop',
    forge_newbie_cta: '1F Hunt →',
    forge_stats: 'Stats',
    forge_tools: 'Anvil',
    forge_claim: 'Claim',
    forge_quick_duel: '1v1 Duel',
    forge_charm: 'Charm',
    forge_enhance_btn: 'Forge',
    forge_raw_enh: 'Raw Forge',
    forge_raw_short: 'Raw',
    forge_mark: 'Seal',
    forge_soul: 'Soul',
    forge_heat: 'Heat',
    forge_first_try: 'Try +1 Forge!',
    forge_great: '+2 Jump',
    forge_succ: 'OK',
    forge_hold: 'Hold',
    forge_dest: 'Break',
    forge_crack: 'Crack',
    forge_safe: 'Safe',
    forge_drop: 'Drop',
    forge_divine: 'Fever',
    forge_pity: 'Pity',
    forge_cp: 'CP',
    forge_atk: 'ATK',
    forge_all: 'All',
    hunt_tab_climb: 'Climb',
    hunt_tab_dungeon: 'Dungeons',
    hunt_tab_dispatch: 'Dispatch',
    hunt_zones: 'Zones',
    hunt_r1: 'Act 1 Joseon',
    hunt_r2: 'Act 2 East Sea 100F',
    hunt_auto: 'Auto',
    hunt_manual: 'Manual',
    hunt_skill: 'Skill',
    hunt_ult: 'Ult',
    hunt_dodge: 'Dodge/Parry',
    hunt_martial: 'Arts',
    hunt_retreat: 'Return',
    hunt_push: 'Push',
    hunt_reward: 'Claim',
    hunt_boss_hp: 'Boss HP',
    duel_tourney: 'Weekly Fair +15 Duel',
    duel_practice: 'Practice',
    duel_mirror: 'Mirror Shadow Duel',
    duel_simbeop: 'Arts·Form',
    duel_paldo: 'Joseon Map',
    duel_gov: 'Governors',
    duel_scout: 'Scout',
    duel_challenge: 'Fight!',
    duel_owned: 'Held',
    duel_qi: 'Qi',
    duel_quit: 'Forfeit',
    duel_unowned: 'No Title (Rank 1)',
    duel_tax_hint: 'Hold 10F for auto gold',
    duel_map_salary: 'Map·Pay',
    duel_counter_hit: 'Counter Art Active!',
    bag_vault: 'Weapons',
    bag_market: 'Market',
    bag_crest: 'Coins',
    starter_title: 'Pick Hero',
    starter_sub: 'Choose your hero and jump straight in!',
    starter_hwando: 'Seoyeon · Blade',
    starter_hwando_desc: 'Fast draw · Parry & dodge',
    starter_sword: 'Taesan · Greatsword',
    starter_sword_desc: 'Heavy cleave · Shield break',
    starter_dagger: 'Heukyeong · Spear',
    starter_dagger_desc: '3-hit thrust · Bleed DPS',
    starter_bow: 'Harang · Horn Bow',
    starter_bow_desc: 'Rapid shots · Crit sniper',
    starter_staff: 'Cheonga · Fox Mystic',
    starter_staff_desc: 'Seal blast · Heal & bind',
    starter_login: 'Sign In Existing Account',
    modal_setup_title: 'Status · Skills & Resonance',
    modal_setup_status: 'Status',
    modal_setup_board: 'Skills · Res',
    modal_setup_weap: '5 Weapons',
    modal_close: 'Close',
    modal_go_duel: 'Challenge!',
    modal_rates_title: '100% Open Odds Table',
    modal_rates_enh: 'Forge(+0~160)',
    modal_rates_salvage: 'Salvage',
    modal_rates_disp: 'Dispatch',
    modal_offline_title: 'Offline Harvest',
    modal_offline_sub: 'Rewards gathered while you were away!',
    modal_offline_2x: 'Watch Ad for 2x!',
    modal_offline_1x: 'Claim 1x Now',
    modal_ad_title: 'Optional Reward Ad',
    modal_ad_zero_forced: '0 forced ads · Watch only if you want! (Throne tax stays 1x)',
    modal_notice_title: 'Notices · Rewards · Fair Play',
    modal_notice_rates: 'View Odds',
    modal_quests_title: 'Quests · Achievements',
    modal_quests_daily: 'Daily (4)',
    modal_quests_ach: 'Growth (8)',
    modal_settings_title: 'Settings · Backup',
    settings_lang: 'Language',
    settings_nick: 'Nickname',
    settings_save: 'Save',
    settings_sfx: 'SFX Audio',
    settings_bgm: 'Gugak BGM',
    settings_shake: 'Screen Shake (OFF = Fixed)',
    settings_turbo: 'Watch Speed',
    settings_autoclimb: 'Auto-Climb (All Tabs)',
    settings_server: 'Live Server (Seoul)',
    settings_rates: '100% Open Odds',
    settings_notice: 'Notices · Rewards',
    settings_ref: 'Invite Friends',
    settings_coupon: 'Coupon Code',
    settings_backup: 'Cloud Backup · Save Code',
    acc_linked_title: 'Email Account Linked',
    acc_perm_safe: 'Protected',
    acc_change_pw: 'Change Password',
    acc_switch_login: 'Switch Account',
    acc_guest_desc: 'Link your email to keep weapons, rank, and purchases safe across devices',
    acc_first_rew: 'First-link bonus',
    forge_codex: 'Codex',
    codex_title: 'Weapon Codex · Shard Hall',
    codex_tab_visual: 'Appearances',
    codex_tab_shard: 'Shard Hall',
    rates_ledger_title: 'My Forge Real vs Theory Odds',
    rates_save_png: 'Save PNG Card',
    tower_dodge_groggy: '⚡ Counter! Groggy!',
    mut_title: 'Breakthrough Mutations',
    boon_title: 'Boss Clear Boon!',
    boon_sub: 'Pick 1 blessing to push deeper!',
  },
  ja: {
    app_title: '金床の塔：一発強化',
    hud_quests: '任務',
    hud_rank: '番付戦',
    nav_forge: '鍛冶場',
    nav_duel: '1対1 占領',
    nav_tower: '狩り・冒険',
    nav_bag: '武器・商店',
    forge_newbie_cta: '1F 初狩り →',
    forge_stats: '能力',
    forge_tools: '工房',
    forge_claim: '受取',
    forge_quick_duel: '1対1 決闘',
    forge_charm: '護身符',
    forge_enhance_btn: '強化',
    forge_raw_enh: '一発強化',
    forge_raw_short: '一発',
    forge_mark: '刻印',
    forge_soul: '怨魂',
    forge_heat: '加熱',
    forge_first_try: '初の +1 強化!',
    forge_great: '+2飛躍',
    forge_succ: '成功',
    forge_hold: '維持',
    forge_dest: '破壊',
    forge_crack: 'ヒビ',
    forge_safe: '安全線',
    forge_drop: '下落',
    forge_divine: '神懸り',
    forge_pity: '気運',
    forge_cp: '戦闘力',
    forge_atk: '攻撃',
    forge_all: '全体',
    hunt_tab_climb: '塔登り',
    hunt_tab_dungeon: '秘伝ダンジョン',
    hunt_tab_dispatch: '武器探検',
    hunt_zones: '狩場',
    hunt_r1: '1幕 朝鮮八道',
    hunt_r2: '2幕 東海列島 100F',
    hunt_auto: '自動',
    hunt_manual: '手動',
    hunt_skill: 'スキル',
    hunt_ult: '奥義',
    hunt_dodge: '回避/反撃',
    hunt_martial: '武功',
    hunt_retreat: '帰還',
    hunt_push: '突破',
    hunt_reward: '報酬',
    hunt_boss_hp: 'ボス HP',
    duel_tourney: '週間同条件 +15 決闘',
    duel_practice: '練習',
    duel_mirror: '深淵幻影 決闘',
    duel_simbeop: '心法・型',
    duel_paldo: '朝鮮八道',
    duel_gov: '大管理官',
    duel_scout: '偵察',
    duel_challenge: '挑戦!',
    duel_owned: '占領中',
    duel_qi: '気力',
    duel_quit: '棄権',
    duel_unowned: '無所属 (八道1官)',
    duel_tax_hint: '10F占領で自動収入',
    duel_map_salary: '地図・俸禄',
    duel_counter_hit: '有利心法 発動!',
    bag_vault: '所持武器',
    bag_market: '闇市・製作',
    bag_crest: '常平通宝',
    starter_title: '英雄選択',
    starter_sub: '好きな英雄を選んで今すぐ出発!',
    starter_hwando: '快剣・ソヨン',
    starter_hwando_desc: '高速抜刀・反撃と回避',
    starter_sword: '大刀・テサン',
    starter_sword_desc: '豪快一撃・盾破壊',
    starter_dagger: '長槍・フクヨン',
    starter_dagger_desc: '超高速3連槍・出血',
    starter_bow: '角弓・ハラン',
    starter_bow_desc: '連射速攻・会心狙撃',
    starter_staff: '道術・チョンア',
    starter_staff_desc: '符爆破・自己回復＆封印',
    starter_login: '既存アカウントログイン',
    modal_setup_title: '総合状態・スキル共鳴',
    modal_setup_status: '総合状態',
    modal_setup_board: 'スキル・共鳴',
    modal_setup_weap: '5武器',
    modal_close: '閉じる',
    modal_go_duel: '今すぐ挑戦!',
    modal_rates_title: '確率100% 公開表',
    modal_rates_enh: '強化(+0~160)',
    modal_rates_salvage: '遺品・供物',
    modal_rates_disp: '探検大成功',
    modal_offline_title: 'オフライン修練収益',
    modal_offline_sub: '離席中に貯まった修練報酬です!',
    modal_offline_2x: '広告で2倍受取!',
    modal_offline_1x: '通常1倍を受取',
    modal_ad_title: '任意のリワード広告',
    modal_ad_zero_forced: '強制広告0件・見たい時だけ任意視聴! (王座税は1倍固定)',
    modal_notice_title: '告知・開拓者報酬・規約',
    modal_notice_rates: '確率表を見る',
    modal_quests_title: '任務・成長実績',
    modal_quests_daily: '日課 (4)',
    modal_quests_ach: '実績 (8)',
    modal_settings_title: '設定・バックアップ',
    settings_lang: '言語 / Language',
    settings_nick: '通り名',
    settings_save: '保存',
    settings_sfx: '効果音 (SFX)',
    settings_bgm: '国楽 BGM',
    settings_shake: '画面揺れ (OFF=固定)',
    settings_turbo: '観戦速度',
    settings_autoclimb: '自動登頂 (他タブ含む)',
    settings_server: 'オンラインサーバー (ソウル)',
    settings_rates: '確率100% 公開表',
    settings_notice: '告知・報酬',
    settings_ref: '友達招待報酬',
    settings_coupon: 'クーポン入力',
    settings_backup: 'クラウド保存・コード',
    acc_linked_title: 'メール連携済み',
    acc_perm_safe: '永続保護',
    acc_change_pw: 'パスワード変更',
    acc_switch_login: '別アカウント',
    acc_guest_desc: '機種変更・再インストール時も武器・順位・購入履歴を守るためメール連携を推奨',
    acc_first_rew: '初回連携報酬',
    forge_codex: '図鑑・外見',
    codex_title: '外見図鑑・破片殿堂',
    codex_tab_visual: '外見図鑑・鍛造',
    codex_tab_shard: '破片殿堂',
    rates_ledger_title: '自分の鍛冶 実測 vs 理論確率',
    rates_save_png: '成績表 PNG 保存',
    tower_dodge_groggy: '⚡ 反撃! グロッキー!',
    mut_title: '強化突破スキル変異',
    boon_title: 'ボス突破・奇縁!',
    boon_sub: '1つ選んで次の階へ進もう!',
  },
  'zh-CN': {
    app_title: '铁砧之塔：硬核强化',
    hud_quests: '任务',
    hud_rank: '排行战',
    nav_forge: '铁匠铺',
    nav_duel: '1对1 占领',
    nav_tower: '狩猎·冒险',
    nav_bag: '武器·商店',
    forge_newbie_cta: '1F 首战 →',
    forge_stats: '属性',
    forge_tools: '工坊',
    forge_claim: '领取',
    forge_quick_duel: '1对1 比武',
    forge_charm: '护身符',
    forge_enhance_btn: '强化',
    forge_raw_enh: '硬核强化',
    forge_raw_short: '硬核',
    forge_mark: '刻印',
    forge_soul: '怨魂',
    forge_heat: '加热',
    forge_first_try: '挑战 +1 强化!',
    forge_great: '+2暴冲',
    forge_succ: '成功',
    forge_hold: '维持',
    forge_dest: '碎裂',
    forge_crack: '裂痕',
    forge_safe: '安全线',
    forge_drop: '下降',
    forge_divine: '神助',
    forge_pity: '气运',
    forge_cp: '战力',
    forge_atk: '攻',
    forge_all: '全部',
    hunt_tab_climb: '爬塔',
    hunt_tab_dungeon: '秘籍副本',
    hunt_tab_dispatch: '武器探险',
    hunt_zones: '狩猎场',
    hunt_r1: '第1幕 朝鲜八道',
    hunt_r2: '第2幕 东海列岛 100F',
    hunt_auto: '自动',
    hunt_manual: '手动',
    hunt_skill: '技能',
    hunt_ult: '绝技',
    hunt_dodge: '闪避/反击',
    hunt_martial: '武功',
    hunt_retreat: '返回',
    hunt_push: '突破',
    hunt_reward: '奖励',
    hunt_boss_hp: '首领 HP',
    duel_tourney: '每周同配 +15 比武',
    duel_practice: '练习',
    duel_mirror: '深渊幻影比武',
    duel_simbeop: '心法·型',
    duel_paldo: '朝鲜八道',
    duel_gov: '大管理官',
    duel_scout: '侦察',
    duel_challenge: '挑战!',
    duel_owned: '占领中',
    duel_qi: '气力',
    duel_quit: '弃权',
    duel_unowned: '无头衔 (八道1官)',
    duel_tax_hint: '占领10F自动产出',
    duel_map_salary: '地图·俸禄',
    duel_counter_hit: '克制心法命中!',
    bag_vault: '持有武器',
    bag_market: '黑市·制作',
    bag_crest: '常平通宝',
    starter_title: '选择英雄',
    starter_sub: '挑选喜欢的英雄立即开始!',
    starter_hwando: '快剑·瑞妍',
    starter_hwando_desc: '极速拔刀·反击闪避',
    starter_sword: '大刀·泰山',
    starter_sword_desc: '霸道重击·破盾',
    starter_dagger: '长枪·黑影',
    starter_dagger_desc: '高速3连枪·流血',
    starter_bow: '角弓·河朗',
    starter_bow_desc: '速射连发·暴击狙击',
    starter_staff: '道术·青雅',
    starter_staff_desc: '符咒爆破·自疗封印',
    starter_login: '登录已有账号',
    modal_setup_title: '综合状态·技能共鸣',
    modal_setup_status: '综合状态',
    modal_setup_board: '技能·共鸣',
    modal_setup_weap: '5种武器',
    modal_close: '关闭',
    modal_go_duel: '立即挑战!',
    modal_rates_title: '100% 公开概率表',
    modal_rates_enh: '强化(+0~+30)',
    modal_rates_salvage: '遗物·祭品',
    modal_rates_disp: '探险大成功',
    modal_offline_title: '离线修炼收益',
    modal_offline_sub: '离线期间累积的修炼奖励!',
    modal_offline_2x: '看广告领 2 倍!',
    modal_offline_1x: '直接领 1 倍',
    modal_ad_title: '自愿奖励广告',
    modal_ad_zero_forced: '零强制广告·自由选择观看! (王座税维持1倍)',
    modal_notice_title: '公告·开拓奖励·守则',
    modal_notice_rates: '查看概率表',
    modal_quests_title: '任务·成长成就',
    modal_quests_daily: '每日任务 (4)',
    modal_quests_ach: '成长成就 (8)',
    modal_settings_title: '设定·备份',
    settings_lang: '语言 / Language',
    settings_nick: '侠客称号',
    settings_save: '保存',
    settings_sfx: '音效 (SFX)',
    settings_bgm: '国乐 BGM',
    settings_shake: '画面震动 (OFF=固定)',
    settings_turbo: '观战倍速',
    settings_autoclimb: '自动爬塔 (含他页)',
    settings_server: '实时在线服务器 (首尔)',
    settings_rates: '100% 公开概率表',
    settings_notice: '公告·开拓奖励',
    settings_ref: '邀请好友奖励',
    settings_coupon: '兑换码',
    settings_backup: '云端备份·存档码',
    acc_linked_title: '已绑定正式邮箱',
    acc_perm_safe: '永久保护',
    acc_change_pw: '修改密码',
    acc_switch_login: '切换账号',
    acc_guest_desc: '绑定邮箱后，换机或重装均可保留武器、排名与购买记录',
    acc_first_rew: '首次绑定奖励',
    forge_codex: '图鉴·外观',
    codex_title: '外观图鉴·碎片殿堂',
    codex_tab_visual: '外观图鉴·幻化',
    codex_tab_shard: '碎片殿堂',
    rates_ledger_title: '我的铁匠铺 实测 vs 理论概率',
    rates_save_png: '保存成绩单 PNG',
    tower_dodge_groggy: '⚡ 反击！破防！',
    mut_title: '强化突破技能变异',
    boon_title: '首领突破·奇缘！',
    boon_sub: '选 1 项加成继续冲层！',
  },
  'zh-TW': {
    app_title: '鐵砧之塔：硬派強化',
    hud_quests: '任務',
    hud_rank: '排行戰',
    nav_forge: '鐵匠鋪',
    nav_duel: '1對1 佔領',
    nav_tower: '狩獵・冒險',
    nav_bag: '武器・商店',
    forge_newbie_cta: '1F 初狩 →',
    forge_stats: '屬性',
    forge_tools: '工坊',
    forge_claim: '領取',
    forge_quick_duel: '1對1 比武',
    forge_charm: '護身符',
    forge_enhance_btn: '強化',
    forge_raw_enh: '硬派強化',
    forge_raw_short: '硬派',
    forge_mark: '刻印',
    forge_soul: '怨魂',
    forge_heat: '加熱',
    forge_first_try: '挑戰 +1 強化!',
    forge_great: '+2暴衝',
    forge_succ: '成功',
    forge_hold: '維持',
    forge_dest: '碎裂',
    forge_crack: '裂痕',
    forge_safe: '安全線',
    forge_drop: '下降',
    forge_divine: '神助',
    forge_pity: '氣運',
    forge_cp: '戰力',
    forge_atk: '攻',
    forge_all: '全部',
    hunt_tab_climb: '爬塔',
    hunt_tab_dungeon: '秘笈副本',
    hunt_tab_dispatch: '武器探險',
    hunt_zones: '狩獵場',
    hunt_r1: '第1幕 朝鮮八道',
    hunt_r2: '第2幕 東海列島 100F',
    hunt_auto: '自動',
    hunt_manual: '手動',
    hunt_skill: '技能',
    hunt_ult: '絕技',
    hunt_dodge: '閃避/反擊',
    hunt_martial: '武功',
    hunt_retreat: '返回',
    hunt_push: '突破',
    hunt_reward: '獎勵',
    hunt_boss_hp: '首領 HP',
    duel_tourney: '每週同配 +15 比武',
    duel_practice: '練習',
    duel_mirror: '深淵幻影比武',
    duel_simbeop: '心法・型',
    duel_paldo: '朝鮮八道',
    duel_gov: '大管理官',
    duel_scout: '偵察',
    duel_challenge: '挑戰!',
    duel_owned: '佔領中',
    duel_qi: '氣力',
    duel_quit: '棄權',
    duel_unowned: '無頭銜 (八道1官)',
    duel_tax_hint: '佔領10F自動產出',
    duel_map_salary: '地圖・俸祿',
    duel_counter_hit: '剋制心法命中!',
    bag_vault: '持有武器',
    bag_market: '黑市・製作',
    bag_crest: '常平通寶',
    starter_title: '選擇英雄',
    starter_sub: '挑選喜歡的英雄立即開始!',
    starter_hwando: '快劍・瑞妍',
    starter_hwando_desc: '極速拔刀・反擊閃避',
    starter_sword: '大刀・泰山',
    starter_sword_desc: '霸道重擊・破盾',
    starter_dagger: '長槍・黑影',
    starter_dagger_desc: '高速3連槍・流血',
    starter_bow: '角弓・河朗',
    starter_bow_desc: '速射連發・暴擊狙擊',
    starter_staff: '道術・青雅',
    starter_staff_desc: '符咒爆破・自療封印',
    starter_login: '登入既有帳號',
    modal_setup_title: '綜合狀態・技能共鳴',
    modal_setup_status: '綜合狀態',
    modal_setup_board: '技能・共鳴',
    modal_setup_weap: '5種武器',
    modal_close: '關閉',
    modal_go_duel: '立即挑戰!',
    modal_rates_title: '100% 公開機率表',
    modal_rates_enh: '強化(+0~160)',
    modal_rates_salvage: '遺物・祭品',
    modal_rates_disp: '探險大成功',
    modal_offline_title: '離線修練收益',
    modal_offline_sub: '離線期間累積的修練獎勵!',
    modal_offline_2x: '看廣告領 2 倍!',
    modal_offline_1x: '直接領 1 倍',
    modal_ad_title: '自願獎勵廣告',
    modal_ad_zero_forced: '零強制廣告・自由選擇觀看! (王座稅維持1倍)',
    modal_notice_title: '公告・開拓獎勵・守則',
    modal_notice_rates: '查看機率表',
    modal_quests_title: '任務・成長成就',
    modal_quests_daily: '每日任務 (4)',
    modal_quests_ach: '成長成就 (8)',
    modal_settings_title: '設定・備份',
    settings_lang: '語言 / Language',
    settings_nick: '俠客稱號',
    settings_save: '儲存',
    settings_sfx: '音效 (SFX)',
    settings_bgm: '國樂 BGM',
    settings_shake: '畫面震動 (OFF=固定)',
    settings_turbo: '觀戰倍速',
    settings_autoclimb: '自動爬塔 (含他頁)',
    settings_server: '即時線上伺服器 (首爾)',
    settings_rates: '100% 公開機率表',
    settings_notice: '公告・開拓獎勵',
    settings_ref: '邀請好友獎勵',
    settings_coupon: '兌換序號',
    settings_backup: '雲端備份・存檔碼',
    acc_linked_title: '已綁定正式信箱',
    acc_perm_safe: '永久保護',
    acc_change_pw: '修改密碼',
    acc_switch_login: '切換帳號',
    acc_guest_desc: '綁定信箱後，換機或重裝皆可保留武器、排名與購買紀錄',
    acc_first_rew: '首次綁定獎勵',
    forge_codex: '圖鑑・外觀',
    codex_title: '外觀圖鑑・碎片殿堂',
    codex_tab_visual: '外觀圖鑑・幻化',
    codex_tab_shard: '碎片殿堂',
    rates_ledger_title: '我的鐵匠鋪 實測 vs 理論機率',
    rates_save_png: '儲存成績單 PNG',
    tower_dodge_groggy: '⚡ 反擊！破防！',
    mut_title: '強化突破技能變異',
    boon_title: '首領突破·奇緣！',
    boon_sub: '選 1 項加成繼續衝層！',
  },
};

// Ordered Korean -> Key phrase table (longest first to prevent partial clobbering)
const _PHRASE_KEYS = [
  ['폰 변경·앱 삭제에도 무기·랭킹·결제 기록이 사라지지 않게 표준 이메일을 연동하세요', 'acc_guest_desc'],
  ['강제 광고 0개 · 원할 때만 선택 시청! (왕좌 세금은 공정상 1배 고정)', 'modal_ad_zero_forced'],
  ['원하는 영웅을 골라 바로 시작하세요!', 'starter_sub'],
  ['자리 비운 사이 쌓인 수련 보상입니다!', 'modal_offline_sub'],
  ['공지 · 개척자 보상 · 운영원칙', 'modal_notice_title'],
  ['사냥 자동 등반 (다른 탭 포함)', 'settings_autoclimb'],
  ['화면 흔들림 (OFF = 0px 완전 고정)', 'settings_shake'],
  ['확률 100% 투명 공개표', 'modal_rates_title'],
  ['클라우드 백업 · 세이브 코드', 'settings_backup'],
  ['동지 초청 (친구 초대 보상)', 'settings_ref'],
  ['종합 상태 · 스킬 공명', 'modal_setup_title'],
  ['실시간 온라인 서버 (서울)', 'settings_server'],
  ['오프라인 수련 수확', 'modal_offline_title'],
  ['선택형 보상 광고 수령', 'modal_ad_title'],
  ['광고 보고 2배 수령!', 'modal_offline_2x'],
  ['기본 1배 바로 수령', 'modal_offline_1x'],
  ['무소유 (팔도 1관직)', 'duel_unowned'],
  ['10F 점령 시 자동수급', 'duel_tax_hint'],
  ['주간 동스펙 +15 비무', 'duel_tourney'],
  ['주간 동스펙 +20 비무', 'duel_tourney'],
  ['2막 동해 열도 100F', 'hunt_r2'],
  ['배경음악 (국악 BGM)', 'settings_bgm'],
  ['카운터 적중!', 'duel_counter_hit'],
  ['임무 · 성장 업적', 'modal_quests_title'],
  ['게임 설정 · 백업', 'modal_settings_title'],
  ['확률 100% 공개표', 'settings_rates'],
  ['공지 · 개척자 보상', 'settings_notice'],
  ['정식 이메일 계정 연동됨', 'acc_linked_title'],
  ['다른 계정 로그인', 'acc_switch_login'],
  ['최초 연동 보상', 'acc_first_rew'],
  ['비밀번호 변경', 'acc_change_pw'],
  ['영구 보호', 'acc_perm_safe'],
  ['기존 계정 로그인', 'starter_login'],
  ['초고속 3연창 · 출혈 딜', 'starter_dagger_desc'],
  ['빠른 발도 · 반격 & 회피', 'starter_hwando_desc'],
  ['강력한 일격 · 방패 파쇄', 'starter_sword_desc'],
  ['속사 연발 · 치명타 저격', 'starter_bow_desc'],
  ['부적 폭파 · 자힐 & 적 봉인', 'starter_staff_desc'],
  ['언어 / Language', 'settings_lang'],
  ['언어 / Lang', 'settings_lang'],
  ['1막 조선 팔도', 'hunt_r1'],
  ['1F 첫 사냥 →', 'forge_newbie_cta'],
  ['첫 +1강 도전!', 'forge_first_try'],
  ['심연 환영 비무', 'duel_mirror'],
  ['강화(+0~160)', 'modal_rates_enh'],
  ['효과음 (SFX)', 'settings_sfx'],
  ['확률표 보기', 'modal_notice_rates'],
  ['1:1 탑 점령', 'nav_duel'],
  ['무기함·상점', 'nav_bag'],
  ['사냥·모험', 'nav_tower'],
  ['스킬 · 공명', 'modal_setup_board'],
  ['쾌검 · 서연', 'starter_hwando'],
  ['대도 · 태산', 'starter_sword'],
  ['장창 · 흑영', 'starter_dagger'],
  ['각궁 · 하랑', 'starter_bow'],
  ['도술 · 청아', 'starter_staff'],
  ['암시장·제작', 'bag_market'],
  ['파견 대성공', 'modal_rates_disp'],
  ['바로 도전!', 'modal_go_duel'],
  ['종합 상태', 'modal_setup_status'],
  ['유품·제물', 'modal_rates_salvage'],
  ['일일 숙제', 'modal_quests_daily'],
  ['성장 업적', 'modal_quests_ach'],
  ['시련 던전', 'hunt_tab_dungeon'],
  ['무기 파견', 'hunt_tab_dispatch'],
  ['회피/반격', 'hunt_dodge'],
  ['보유 무기', 'bag_vault'],
  ['상평통보', 'bag_crest'],
  ['지도·봉록', 'duel_map_salary'],
  ['협객 호칭', 'settings_nick'],
  ['관전 배속', 'settings_turbo'],
  ['쿠폰 입력', 'settings_coupon'],
  ['영웅 선택', 'starter_title'],
  ['스킬·변이', 'duel_simbeop'],
  ['조선 팔도', 'duel_paldo'],
  ['대관리자', 'duel_gov'],
  ['1:1 비무', 'forge_quick_duel'],
  ['보스 HP', 'hunt_boss_hp'],
  ['탑 등반', 'hunt_tab_climb'],
  ['대장간', 'nav_forge'],
  ['랭커전', 'hud_rank'],
  ['사냥터', 'hunt_zones'],
  ['호신부', 'forge_charm'],
  ['신들림', 'forge_divine'],
  ['안전선', 'forge_safe'],
  ['전투력', 'forge_cp'],
  ['점령중', 'duel_owned'],
  ['5무기', 'modal_setup_weap'],
  ['도전!', 'duel_challenge'],
  ['임무', 'hud_quests'],
  ['스탯', 'forge_stats'],
  ['공방', 'forge_tools'],
  ['수령', 'forge_claim'],
  ['깡강화', 'forge_raw_enh'],
  ['깡강', 'forge_raw_short'],
  ['각인', 'forge_mark'],
  ['원혼', 'forge_soul'],
  ['가열', 'forge_heat'],
  ['강화', 'forge_enhance_btn'],
  ['+2강', 'forge_great'],
  ['성공', 'forge_succ'],
  ['유지', 'forge_hold'],
  ['파괴', 'forge_dest'],
  ['금감', 'forge_crack'],
  ['하락', 'forge_drop'],
  ['기운', 'forge_pity'],
  ['전체', 'forge_all'],
  ['자동', 'hunt_auto'],
  ['수동', 'hunt_manual'],
  ['스킬', 'hunt_skill'],
  ['필살', 'hunt_ult'],
  ['무공', 'hunt_martial'],
  ['귀환', 'hunt_retreat'],
  ['돌파', 'hunt_push'],
  ['보상', 'hunt_reward'],
  ['연습', 'duel_practice'],
  ['정찰', 'duel_scout'],
  ['기력', 'duel_qi'],
  ['기권', 'duel_quit'],
  ['닫기', 'modal_close'],
  ['저장', 'settings_save'],
];

let _lang = 'ko';
const _origTextMap = new WeakMap();
let _everTranslated = false;

export function normalizeLangCode(raw = '') {
  const s = String(raw || '').trim().toLowerCase();
  if (!s) return null;
  if (s.startsWith('ko')) return 'ko';
  if (s.startsWith('en')) return 'en';
  if (s.startsWith('ja')) return 'ja';
  if (s.includes('tw') || s.includes('hk') || s.includes('mo') || s.includes('hant')) return 'zh-TW';
  if (s.startsWith('zh')) return 'zh-CN';
  return null;
}

export function initI18n() {
  let picked = null;
  try {
    if (typeof location !== 'undefined') {
      const sp = new URLSearchParams(location.search);
      picked = normalizeLangCode(sp.get('lang'));
    }
  } catch { /* ignore */ }
  if (!picked) {
    try {
      if (typeof localStorage !== 'undefined') {
        picked = normalizeLangCode(localStorage.getItem(LANG_STORAGE_KEY));
      }
    } catch { /* ignore */ }
  }
  if (!picked) {
    try {
      if (typeof navigator !== 'undefined' && navigator.language) {
        picked = normalizeLangCode(navigator.language);
      }
    } catch { /* ignore */ }
  }
  _lang = picked || 'ko';
  if (typeof document !== 'undefined') {
    document.documentElement.lang = HTML_LANG_MAP[_lang] || 'ko';
    if (_lang !== 'ko') document.title = t('app_title');
  }
  return _lang;
}

export function getLang() {
  return _lang;
}

export function isKorean() {
  return _lang === 'ko';
}

export function setLang(code) {
  const norm = normalizeLangCode(code) || 'ko';
  _lang = norm;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LANG_STORAGE_KEY, norm);
    }
  } catch { /* ignore */ }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = HTML_LANG_MAP[norm] || 'ko';
    document.title = t('app_title');
  }
  return _lang;
}

export function t(key, vars = {}) {
  const dict = STRINGS[_lang] || STRINGS.ko;
  let out = dict[key] ?? STRINGS.ko[key] ?? key;
  for (const [k, v] of Object.entries(vars || {})) {
    out = out.replaceAll(`{${k}}`, String(v));
  }
  return out;
}

function _translateKoreanText(raw, dict) {
  if (!raw || !/[가-힣]/.test(raw)) return raw;
  const trimmed = raw.trim();
  if (!trimmed) return raw;
  // Fast exact match pass
  for (const [kr, key] of _PHRASE_KEYS) {
    if (trimmed === kr) {
      return raw.replace(kr, dict[key] || kr);
    }
  }
  // Safe targeted dynamic replacements (ordered longest-first)
  let out = raw;
  for (const [kr, key] of _PHRASE_KEYS) {
    if (kr.length < 2) continue;
    if (out.includes(kr)) {
      out = out.split(kr).join(dict[key] || kr);
    }
  }
  // Single-char stat label `공 ` only when used as ATK stat token
  if (/(^|\s)공(\s|\d)/.test(out)) {
    out = out.replace(/(^|\s)공(\s|\d)/g, `$1${dict.forge_atk}$2`);
  }
  // Badge text patterns like "1/24 완료", "3단계 완료", "신화 대장장이" (digit-guarded units!)
  if (_lang === 'en') {
    out = out
      .replace(/신화 대장장이/g, 'Mythic Smith')
      .replace(/백강 명장/g, '100+ Master')
      .replace(/팔도 대원수/g, 'Paldo Marshal')
      .replace(/게스트 계정 \(미연동\)/g, 'Guest (Unlinked)')
      .replace(/이메일 연동/g, 'Link Email')
      .replace(/연동 권장/g, 'Recommended')
      .replace(/(\d+)단계 완료/g, '$1 Done')
      .replace(/(\d+)~(\d+)단계/g, 'Step $1~$2')
      .replace(/완료/g, 'Done')
      .replace(/(\d+)개 수령/g, 'Claim $1')
      .replace(/조각\s*(\d+)/g, 'Shards×$1')
      .replace(/강화석\s*(\d+)/g, 'Stones×$1')
      .replace(/(\d+)개/g, '$1')
      .replace(/승천 가능/g, 'Ascend Ready')
      .replace(/승천 →/g, 'Ascend →')
      .replace(/도전 →/g, 'Fight →')
      .replace(/가능/g, 'Ready')
      .replace(/태초 신기/g, 'Mythic Max')
      .replace(/사냥\s*(\d+F)/g, 'Hunt $1')
      .replace(/(\d+(?:\.\d+)?)만/g, (_, n) => `${Math.round(Number(n) * 10)}K`)
      .replace(/(\d+(?:\.\d+)?)억/g, (_, n) => `${(Number(n) * 0.1).toFixed(1).replace(/\.0$/, '')}B`)
      .replace(/(\d+)승/g, '$1W')
      .replace(/(\d+)패/g, '$1L')
      .replace(/(\d+)위/g, '#$1')
      .replace(/\/분/g, '/m')
      .replace(/(\d+(?:\.\d+)?)분/g, '$1m')
      .replace(/(\d+(?:\.\d+)?)초/g, '$1s')
      .replace(/쇠뿔 각궁/g, 'Horn Bow')
      .replace(/무쇠 쾌검/g, 'Swift Blade')
      .replace(/무쇠 환도/g, 'Swift Blade')
      .replace(/여우나무 부적봉/g, 'Fox Bell Staff')
      .replace(/여우령/g, 'Fox Bell')
      .replace(/청아 도선/g, 'Cheonga')
      .replace(/여우 도술전/g, 'Fox Mystic')
      .replace(/쾌검 연격전/g, 'Blade Rush')
      .replace(/중검 파천전/g, 'Heavy Cleave')
      .replace(/질풍 장창전/g, 'Gale Spear')
      .replace(/각궁 저격전/g, 'Bow Sniper')
      .replace(/신작/g, 'Myth')
      .replace(/각성/g, 'Awaken')
      .replace(/연단/g, 'Temper')
      .replace(/각궁/g, 'Bow')
      .replace(/제주~강원/g, 'Jeju~Gangwon')
      .replace(/황해~한양/g, 'Hwanghae~Seoul')
      .replace(/제주문지기/g, 'Jeju Keeper')
      .replace(/제주/g, 'Jeju')
      .replace(/강원/g, 'Gangwon')
      .replace(/한양/g, 'Hanyang');
  } else if (_lang === 'ja') {
    out = out
      .replace(/신화 대장장이/g, '神話の鍛冶師')
      .replace(/백강 명장/g, '百強名匠')
      .replace(/팔도 대원수/g, '八道大元帥')
      .replace(/게스트 계정 \(미연동\)/g, 'ゲスト (未連携)')
      .replace(/이메일 연동/g, 'メール連携')
      .replace(/연동 권장/g, '連携推奨')
      .replace(/(\d+)단계 완료/g, '$1段階完了')
      .replace(/(\d+)~(\d+)단계/g, '$1~$2段階')
      .replace(/완료/g, '完了')
      .replace(/(\d+)개 수령/g, '$1件受取')
      .replace(/조각\s*(\d+)/g, '欠片×$1')
      .replace(/강화석\s*(\d+)/g, '強化石×$1')
      .replace(/승천 가능/g, '昇天可能')
      .replace(/승천 →/g, '昇天 →')
      .replace(/도전 →/g, '挑戦 →')
      .replace(/가능/g, '可能')
      .replace(/사냥\s*(\d+F)/g, '狩り $1')
      .replace(/(\d+)승/g, '$1勝')
      .replace(/(\d+)패/g, '$1敗')
      .replace(/(\d+)위/g, '$1位')
      .replace(/\/분/g, '/分')
      .replace(/(\d+(?:\.\d+)?)분/g, '$1分')
      .replace(/(\d+(?:\.\d+)?)초/g, '$1秒')
      .replace(/쇠뿔 각궁/g, '角弓')
      .replace(/무쇠 쾌검/g, '快剣')
      .replace(/무쇠 환도/g, '快剣')
      .replace(/여우나무 부적봉/g, '狐鈴杖')
      .replace(/여우령/g, '狐鈴杖')
      .replace(/청아 도선/g, 'チョンア')
      .replace(/여우 도술전/g, '狐道術戦')
      .replace(/쾌검 연격전/g, '快剣連撃戦')
      .replace(/중검 파천전/g, '重剣破天戦')
      .replace(/질풍 장창전/g, '疾風長槍戦')
      .replace(/각궁 저격전/g, '角弓狙撃戦')
      .replace(/신작/g, '神作')
      .replace(/각성/g, '覚醒')
      .replace(/연단/g, '鍛錬')
      .replace(/제주~강원/g, '済州~江原')
      .replace(/황해~한양/g, '黄海~漢陽')
      .replace(/제주문지기/g, '済州の門番')
      .replace(/제주/g, '済州')
      .replace(/강원/g, '江原')
      .replace(/한양/g, '漢陽');
  } else if (_lang === 'zh-CN') {
    out = out
      .replace(/신화 대장장이/g, '神话铁匠')
      .replace(/백강 명장/g, '百强名匠')
      .replace(/팔도 대원수/g, '八道大元帅')
      .replace(/도감·외형/g, '图鉴·外观')
      .replace(/외형 도감 · 파편 전당/g, '外观图鉴·碎片殿堂')
      .replace(/외형 도감 · 단조/g, '外观图鉴·幻化')
      .replace(/파편 전당/g, '碎片殿堂')
      .replace(/내 대장간 실측 vs 이론 확률/g, '我的铁匠铺 实测 vs 理论概率')
      .replace(/성적표 PNG 저장/g, '保存成绩单 PNG')
      .replace(/다음\s*\+(\d+)강\s*\?\?\?/g, '下次 +$1 ???')
      .replace(/외형 최고/g, '外观满级')
      .replace(/착용중/g, '使用中')
      .replace(/외형 착용/g, '幻化')
      .replace(/자동/g, '自动')
      .replace(/도달 시 해금/g, '解锁')
      .replace(/영구 공/g, '永久攻击')
      .replace(/강화\(\+0~\+30\)/g, '强化(+0~+30)')
      .replace(/강화\(\+0~160\)/g, '强化(+0~+30)')
      .replace(/유품·제물/g, '遗物·祭品')
      .replace(/신화 대장장이/g, '神话铁匠')
      .replace(/백강 명장/g, '百强名匠')
      .replace(/팔도 대원수/g, '八道大元帅')
      .replace(/게스트 계정 \(미연동\)/g, '访客账号 (未绑定)')
      .replace(/이메일 연동/g, '绑定邮箱')
      .replace(/연동 권장/g, '建议绑定')
      .replace(/외형 최고/g, '外观满级')
      .replace(/(\d+)단계 완료/g, '完成$1阶')
      .replace(/(\d+)~(\d+)단계/g, '第$1~$2阶')
      .replace(/완료/g, '已完成')
      .replace(/(\d+)개 수령/g, '领取$1项')
      .replace(/조각\s*(\d+)/g, '碎片×$1')
      .replace(/강화석\s*(\d+)/g, '强化石×$1')
      .replace(/도전 가능/g, '可挑战')
      .replace(/승천 가능/g, '可飞升')
      .replace(/승천 →/g, '飞升 →')
      .replace(/도전 →/g, '挑战 →')
      .replace(/가능/g, '可')
      .replace(/사냥\s*(\d+F)/g, '狩猎 $1')
      .replace(/(\d+(?:\.\d+)?)만/g, '$1万')
      .replace(/(\d+(?:\.\d+)?)억/g, '$1亿')
      .replace(/(\d+)승/g, '$1胜')
      .replace(/(\d+)패/g, '$1败')
      .replace(/(\d+)위/g, '第$1名')
      .replace(/\/분/g, '/分')
      .replace(/(\d+(?:\.\d+)?)분/g, '$1分')
      .replace(/(\d+(?:\.\d+)?)초/g, '$1秒')
      .replace(/\+(\d+)강\s*각성/g, '+$1 觉醒')
      .replace(/(\d+)강/g, '$1阶')
      .replace(/공\+/g, '攻+')
      .replace(/체\+/g, '血+')
      .replace(/쇠뿔 각궁/g, '牛角弓')
      .replace(/무쇠 쾌검/g, '快剑')
      .replace(/무쇠 환도/g, '快剑')
      .replace(/여우나무 부적봉/g, '狐铃杖')
      .replace(/여우령/g, '狐铃杖')
      .replace(/쾌검/g, '快剑')
      .replace(/대도/g, '大刀')
      .replace(/장창/g, '长枪')
      .replace(/각궁/g, '角弓')
      .replace(/도술/g, '道术')
      .replace(/명품/g, '精品')
      .replace(/신작/g, '神作')
      .replace(/각성/g, '觉醒')
      .replace(/연단/g, '淬炼')
      .replace(/청아 도선/g, '青雅道仙')
      .replace(/제주~강원/g, '济州~江原')
      .replace(/황해~한양/g, '黄海~汉阳')
      .replace(/제주문지기/g, '济州守门')
      .replace(/제주/g, '济州')
      .replace(/강원/g, '江原')
      .replace(/한양/g, '汉阳');
  } else if (_lang === 'zh-TW') {
    out = out
      .replace(/신화 대장장이/g, '神話鐵匠')
      .replace(/백강 명장/g, '百強名匠')
      .replace(/팔도 대원수/g, '八道大元帥')
      .replace(/게스트 계정 \(미연동\)/g, '訪客帳號 (未綁定)')
      .replace(/이메일 연동/g, '綁定信箱')
      .replace(/연동 권장/g, '建議綁定')
      .replace(/(\d+)단계 완료/g, '完成$1階')
      .replace(/(\d+)~(\d+)단계/g, '第$1~$2階')
      .replace(/완료/g, '已完成')
      .replace(/(\d+)개 수령/g, '領取$1項')
      .replace(/조각\s*(\d+)/g, '碎片×$1')
      .replace(/강화석\s*(\d+)/g, '強化石×$1')
      .replace(/승천 가능/g, '可飛升')
      .replace(/승천 →/g, '飛升 →')
      .replace(/도전 →/g, '挑戰 →')
      .replace(/가능/g, '可')
      .replace(/사냥\s*(\d+F)/g, '狩獵 $1')
      .replace(/(\d+)승/g, '$1勝')
      .replace(/(\d+)패/g, '$1敗')
      .replace(/(\d+)위/g, '第$1名')
      .replace(/\/분/g, '/分')
      .replace(/(\d+(?:\.\d+)?)분/g, '$1分')
      .replace(/(\d+(?:\.\d+)?)초/g, '$1秒')
      .replace(/쇠뿔 각궁/g, '牛角弓')
      .replace(/무쇠 쾌검/g, '快劍')
      .replace(/무쇠 환도/g, '快劍')
      .replace(/여우나무 부적봉/g, '狐鈴杖')
      .replace(/여우령/g, '狐鈴杖')
      .replace(/청아 도선/g, '青雅道仙')
      .replace(/여우 도술전/g, '狐道術戰')
      .replace(/쾌검 연격전/g, '快劍連擊戰')
      .replace(/중검 파천전/g, '重劍破天戰')
      .replace(/질풍 장창전/g, '疾風長槍戰')
      .replace(/각궁 저격전/g, '角弓狙擊戰')
      .replace(/신작/g, '神作')
      .replace(/각성/g, '覺醒')
      .replace(/연단/g, '淬鍊')
      .replace(/제주~강원/g, '濟州~江原')
      .replace(/황해~한양/g, '黃海~漢陽')
      .replace(/제주문지기/g, '濟州守門')
      .replace(/제주/g, '濟州')
      .replace(/강원/g, '江原')
      .replace(/한양/g, '漢陽');
  }
  return out;
}

export function applyI18nToDocument(root = null) {
  if (typeof document === 'undefined') return;
  const target = root || document.body;
  if (!target) return;
  if (_lang === 'ko' && !_everTranslated) return;

  const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
  const dict = STRINGS[_lang] || STRINGS.ko;
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent) continue;
    const tag = parent.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'OPTION') continue;
    if (parent.closest('#langSwitchBtns')) continue;

    if (!_origTextMap.has(node)) {
      if (_lang === 'ko') continue;
      if (!/[가-힣]/.test(node.nodeValue || '')) continue;
      _origTextMap.set(node, node.nodeValue);
    }
    const orig = _origTextMap.get(node);
    if (_lang === 'ko') {
      if (node.nodeValue !== orig) node.nodeValue = orig;
    } else {
      _everTranslated = true;
      const next = _translateKoreanText(orig, dict);
      if (node.nodeValue !== next) node.nodeValue = next;
    }
  }
}
