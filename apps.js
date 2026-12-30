// 所有上架的 App。新上架的加在最上面就好，網頁會自己依日期分月、算數量。
// kind：play 動手玩、cards 牌桌、life 生活、tool 工具
window.APPS = [
  {
    // flagship：主力作品，在最上面有自己的一整段；小 App 那段的數字和漂浮 icon 不算它
    id: 6846691842, icon: 'extro', date: '2026-12-16', kind: 'tool', color: '#b4473e', flagship: true,
    name: 'Extro', sub: 'AI 幫你打電話',
    desc: '不想打的電話交給伊多：訂位、掛號、問營業時間，打一句話交代，你按核准才撥出，講完把結果和逐字稿交回來。',
  },
  {
    id: 6825134914, icon: 'ginkgo', date: '2026-12-29', kind: 'life', color: '#ff5a1f',
    name: '禁果', sub: '短劇鎖',
    desc: '再看一集，就是下一個小時。鎖住短劇 App 和網站，想看先深呼吸冷靜一下，看完這集就自動鎖回。每撐過一天，禁果園就多結一顆銀杏果。',
  },
  {
    id: 6852588648, icon: 'cardthrowing', date: '2026-12-27', kind: 'play', color: '#8a1220',
    name: '飛牌', sub: '手勢射牌',
    desc: '對著前鏡頭，像捏著撲克牌一樣握好，往外一甩，牌就飛出去。射氣球、切黃瓜、削熄燭火，100 關魔術秀加 60 秒的夜市連發。',
  },
  {
    id: 6826573662, icon: 'storewalking', date: '2026-10-28', kind: 'play', color: '#2f7d5b',
    name: '超商護照', sub: '368 鄉鎮集章',
    desc: '走到 7-ELEVEN、全家、萊爾富、OK 門口 30 公尺內，蓋一個章，把 368 個鄉鎮一個一個點亮。騎車經過不算。',
  },
  {
    id: 6826314837, icon: 'makehandten', date: '2026-10-27', kind: 'play', color: '#b3261e',
    name: '合十', sub: '何時來拜一下',
    desc: '雙手夾著手機往下一拜，木魚「叩」一聲、功德 +1。可以上香、擲筊，也能請自己的神明，拜老闆、拜貓都行。',
  },
  {
    id: 6826207341, icon: 'airpong', date: '2026-10-27', kind: 'play', color: '#f07a1a',
    name: 'AirPong 隔空乒乓', sub: '手機就是球拍',
    desc: '兩支手機面對面，揮拍「啪」、落桌「扣」，聲音在兩支手機之間一來一往。不用網路，沒對手也能跟電腦打。',
  },
  {
    id: 6761702381, icon: 'starpoints', date: '2026-04-07', kind: 'life', color: '#f2b705',
    name: '小星星集點簿', sub: '兒童獎勵集點',
    desc: '孩子做家事集點，換爸媽訂的獎勵：看一集卡通、吃一球冰淇淋。有密碼鎖，小朋友沒辦法自己偷加點。',
  },
  {
    id: 6761720212, icon: 'sweetscore', date: '2026-04-06', kind: 'life', color: '#e8457a',
    name: '甜蜜記分', sub: '情侶互評積分',
    desc: '煮飯加分、已讀不回扣分，集滿點數換一整天約會。愛情溫度計告訴你們現在是冷戰中還是熱戀爆表。',
  },
  {
    id: 6760900452, icon: 'paperpigeon', date: '2026-03-24', kind: 'tool', color: '#2563eb',
    name: '紙鴿', sub: '藍牙離線通訊',
    desc: '藍牙直連，沒有網路也能聊天、接力傳紙條、向附近所有人廣播、發 SOS。沒有伺服器，就沒有東西可以被關掉。',
  },
  {
    id: 6760937253, icon: 'tempo', date: '2026-03-21', kind: 'play', color: '#10b981',
    name: '節奏挑戰', sub: '記憶 × 節奏感',
    desc: '跟著節拍記住方塊亮起的順序。Stroop 模式會用藍色寫「紅」，看你的腦袋轉不轉得過來。',
  },
  {
    id: 6760216483, icon: 'bepolitecamera', date: '2026-03-10', kind: 'tool', color: '#7c3aed',
    name: '禮貌相機', sub: '我就問，你禮貌嗎？',
    desc: '鏡頭裡有人比中指，馬上自動打上馬賽克。合照、直播都乾乾淨淨。',
  },
  {
    id: 6760171154, icon: 'areyouawake', date: '2026-03-06', kind: 'life', color: '#0891b2',
    name: '醒了嗎', sub: '一鍵記錄睡眠',
    desc: '睡著按一下，醒了再按一下。順便幫你算算，這輩子已經睡掉多少時間。',
  },
  {
    id: 6760035787, icon: 'tiercraft', date: '2026-03-04', kind: 'tool', color: '#f59e0b',
    name: 'TierCraft', sub: '圖片排行榜製作',
    desc: '拍照或從相簿拖進 S／A／B／C／D。任何你有意見的事，都值得一張 Tier List。',
  },
  {
    id: 6759760712, icon: 'dragondoor', date: '2026-02-26', kind: 'cards', color: '#dc2626',
    name: '射龍門', sub: '春節經典牌局',
    desc: '把過年的牌桌搬進手機：翻門牌、開球，過門還是撞柱一翻就知道。一到九副牌，長按還能瞇牌。',
  },
  {
    id: 6759491386, icon: 'kaeps', date: '2026-02-22', kind: 'play', color: '#db2777',
    name: 'KAEPS・說反了', sub: '反向發音練習',
    desc: '錄一段話，立刻倒著播。挑戰把「蘋果」倒著唸，聽起來簡單，做起來超難。',
  },
  {
    id: 6759326952, icon: 'tenhalf', date: '2026-02-18', kind: 'cards', color: '#1e40af',
    name: '十點半算牌器', sub: '補牌還是停？',
    desc: '即時統計出過的牌，算出這張補下去會不會爆。過年牌桌上的軍師。',
  },
  {
    id: 6759181415, icon: 'dragondoorcalc', date: '2026-02-17', kind: 'cards', color: '#92400e',
    name: '射龍門算牌器', sub: '第一款上架的 App',
    desc: '選好兩張門柱，立刻算出過門、撞柱的機率，越玩越準。一切從這款開始。',
  },
];
