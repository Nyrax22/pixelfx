// The game's language. Korean for a player whose browser asks for Korean first, English for everyone else; Settings
// can switch it (kept in rs-opt as lang), and the page then reloads so every table is built again in the new one.
const saved = () => {
  try {
    const o = JSON.parse(localStorage.getItem("rs-opt"));
    return o && (o.lang === "ko" || o.lang === "en") ? o.lang : "";
  } catch {
    return "";
  }
};
const asked = () => {
  try {
    return (navigator.languages && navigator.languages[0]) || navigator.language || "";
  } catch {
    return "";
  }
};
export const LANG = saved() || (/^ko\b/i.test(asked()) ? "ko" : "en");
export const EN = LANG === "en";
/** The Korean or the English, whichever the player reads. */
export const tr = (ko, en) => (EN ? en : ko);

// The page's own words (index.template.html), keyed by the Korean text of each text node.
// A node that mixes words and tags is keyed piece by piece; a piece keeps its own leading space.
const PAGE_EN = {
  "1층": "Floor 1",
  "일시정지": "Paused",
  "덱": "Deck",
  "지금!": "NOW!",
  "연격": "Chain",
  "피버": "Fever",
  "기세": "Momentum",
  "피해 +0%": "DMG +0%",
  "전투 평가": "Battle grade",
  "+0 코인": "+0 coins",
  "필살기": "Ult",
  "교체": "Swap",
  "회피": "Dodge",
  "버림": "Discard",
  "콤보 목록": "Combos",
  "콤보": "Combo",
  "폐허의 탑": "Ruinspire",
  "카드 한 장, 기술 하나. 끝없는 탑을 올라가라.": "One card, one move. Climb the endless tower.",
  "탑에 오르기": "Climb the Tower",
  "무한의 탑": "Endless Tower",
  "끝없는 도전": "No end in sight",
  "일일 도전": "Daily Challenge",
  "영혼 2배": "2× souls",
  "영혼 강화": "Upgrades",
  "도전과제": "Achievements",
  "도감": "Codex",
  "돌아가기": "Back",
  "상점": "Shop",
  "내 기록": "Records",
  "배우기": "Tutorial",
  "화면 위 표시판이 「공격!」이면 카드를 눌러 공격하세요.": "When the sign says ATTACK!, tap a card to attack.",
  "1층, 어디로 갈까?": "Floor 1: which way?",
  "승리!": "Victory!",
  "덱에 넣을 카드를 한 장 고르세요.": "Pick a card to add to your deck.",
  "건너뛰기": "Skip",
  "모닥불": "Campfire",
  "쉬기": "Rest",
  "카드 강화": "Upgrade a card",
  "쓰러졌다": "You fell",
  "기록 보기": "Records",
  "부활하기": "Revive",
  "한 판에 한 번": "Once per run",
  "처음부터": "New run",
  "탑 정복!": "Tower conquered!",
  "탑은 끝나지 않았어요. 계속 오르면 무한의 탑 랭킹에 기록돼요.": "The tower goes on. Keep climbing to set an Endless Tower record.",
  "계속 오르기 ▲": "Keep climbing ▲",
  "처음부터 다시": "New run",
  "떠돌이 상인": "Wandering Merchant",
  "가진 골드": "Gold",
  "떠나기": "Leave",
  "유물": "Relic",
  "카드 고르기": "Choose a card",
  "취소": "Cancel",
  "강화 0 / 13": "Upgrades 0 / 13",
  "쓰러져도 영혼은 남아요. 강화는 다음 판부터 계속 적용돼요.": "You keep your souls when you fall. Upgrades last for every run after.",
  "가진 영혼": "Souls",
  "모두 강화까지": "To max all",
  "닫기": "Close",
  "보상": "Rewards",
  "오늘의 보상": "Today's Rewards",
  "출석 보상": "Daily Login",
  "오늘의 미션": "Daily Missions",
  "매일 새 미션 3개": "3 new missions every day",
  "영웅 선택": "Choose a hero",
  "보통": "Normal",
  "출발": "Go!",
  "뒤로": "Back",
  "오늘의 도전": "Today's Challenge",
  "오늘은 모두가 같은 영웅, 같은 규칙으로 올라요.": "Today everyone climbs with the same hero and the same rules.",
  "도전하기": "Take it on",
  "달성하면 영혼과 코인을 받고, 새 영웅·카드·유물이 열려요.": "Each one pays souls and coins, and some unlock heroes, cards and relics.",
  "받은 코인": "Earned",
  "남은 보상": "Still to earn",
  "코인": "coins",
  "무기": "Weapons",
  "검기": "Trails",
  "의상": "Outfits",
  "코인은 전투 평가와 도전과제로 모아요. 스킨은 모습만 바꿔요. 진짜 무기는 실력!": "Earn coins from battle grades and achievements. Skins change only your look: your real weapon is skill!",
  "첫 방문 선물!": "Welcome gift!",
  "+100 코인": "+100 coins",
  "발견한 콤보": "Found",
  "연격이 끊기기 전에 이 순서로 카드를 내면 콤보가 터져요. 완성되는 카드에는": "Play cards in one of these orders before your chain breaks to set off a combo. The card that completes one shows",
  "콤보!": "Combo!",
  "표시가 떠요.": "on it.",
  "무한의 탑 최고 기록": "Endless Tower best",
  "레벨 업!": "Level up!",
  "스킬을 하나 고르세요. 같은 스킬은 3단계까지 강해져요.": "Pick a skill. Each skill grows up to 3 levels.",
  "화면 위 표시판을 보세요": "Watch the sign at the top",
  "전투 요령": "Battle tips",
  "적 행동 순서": "Enemy turn order",
  "위쪽 막대에서 적 얼굴이 왼쪽 빨간 칸에 닿으면 공격이 와요.": "When an enemy's face on the top bar reaches the red box on the left, its attack is coming.",
  "박치기": "Headbutt",
  "막기·회피": "Block·Dodge",
  "기술 이름표": "Move tags",
  "는 방어로 막을 수 있고,": " can be blocked;",
  "회피만!": "Dodge only!",
  "은 꼭 피해야 해요.": " must be dodged.",
  "저스트 회피": "Just Dodge",
  "「지금!」에 회피하면 피해 0! 다음 카드가 반격(1.5배)이 돼요.": "Dodge on NOW! to take no damage. Your next card becomes a counter (×1.5).",
  "패링": "Parry",
  "「지금!」에 방어 카드를 쓰면 튕겨내고 반격!": "Play a guard card on NOW! to parry the blow and counter!",
  "빈틈!": "Opening!",
  "빈틈 · 그로기": "Opening · Stagger",
  "혼란!": "Dazed!",
  "연타 금지!": "No mashing!",
  "카드를 연타하면 혼란에 빠져요. 잠깐 카드를 못 쓰고 더 아프게 맞아요.": "Mash the cards and you get dazed: no cards for a moment, and hits hurt more.",
  "공격 직후의 적은 더 아프게 맞아요. 쉬지 않고 때리면": "An enemy that just attacked takes extra damage. Keep hitting it for a",
  "그로기": "Stagger",
  "잘 싸우면 차요. 가득 차면 잠깐 에너지 3배, 피해 1.5배!": "Fills as you fight well. When full: 3× energy and 1.5× damage for a few seconds!",
  "포기하기": "Give up",
  "설정": "Settings",
  "계속하기": "Resume",
  "모두 켜기": "All on",
  "처음이라면 추천": "Best for new players",
  "고수 모드": "Pro mode",
  "표시판·신호·원·도움말 끄기": "No signs, cues, rings or tips",
  "건너뛰기 ▸▸": "Skip ▸▸",
  "내 덱": "My deck",
};

// what a button or a pile is called for a screen reader or a hover (aria-label, title)
const ATTR_EN = {
  "속도": "Speed",
  "일시정지": "Pause",
  "덱": "Deck",
  "전투 화면": "Battle",
  "에너지": "Energy",
  "필살기": "Ultimate",
  "뽑을 카드": "Draw pile",
  "교체": "Swap",
  "버린 카드": "Discard pile",
  "콤보 목록": "Combo list",
  "승천 낮추기": "Lower ascension",
  "승천 높이기": "Raise ascension",
  "이전 요령": "Previous tip",
  "다음 요령": "Next tip",
  "소리": "Sound",
  "설정": "Settings",
  "앱 설치": "Install app",
};

/** Put the page's own words into the player's language, then show the page (hidden meanwhile when not Korean). */
export function localizePage(root = document.body) {
  try {
    document.documentElement.lang = LANG;
    if (!EN) return;
    document.title = "Ruinspire";
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const s = n.nodeValue, k = s.trim();
      if (k && PAGE_EN[k] !== undefined) n.nodeValue = s.replace(k, () => PAGE_EN[k]);
    }
    for (const a of ["aria-label", "title"]) {
      for (const el of root.querySelectorAll(`[${a}]`)) {
        const v = ATTR_EN[el.getAttribute(a)];
        if (v !== undefined) el.setAttribute(a, v);
      }
    }
  } finally {
    document.documentElement.classList.remove("i18n");
  }
}
