export interface ExternalResource {
  id: string;
  title: string;
  org: string;
  url: string;
  description: string;
  tags: string[];
  badge: string;
}

export interface DeductionTrap {
  id: string;
  title: string;
  severity: '整題沒分' | '最常扣分' | '細節提醒';
  rule: string;
  exampleBad: string;
  exampleGood: string;
  tip: string;
}

export interface TrainingWeek {
  week: number;
  phase: string;
  goal: string;
  studentTasks: string[];
  teacherFocus: string;
  targetSpeed: string;
}

export const OFFICIAL_RESOURCES: ExternalResource[] = [
  {
    id: 'moe-sutian',
    title: '教育部《臺灣台語常用詞辭典》',
    org: '教育部',
    url: 'https://sutian.moe.edu.tw/zh-hant/',
    description: '比賽的漢字用字就是依這部辭典，每個詞都有臺羅、釋義和真人錄音，不確定的字先查這裡',
    tags: ['比賽用字依據', '真人發音', '臺羅'],
    badge: '第一個查',
  },
  {
    id: 'moe-tailo-pdf',
    title: '《臺灣台語羅馬字拼音方案》（PDF）',
    org: '教育部',
    url: 'https://language.moe.gov.tw/files/people_files/ttglmpiha_1131025.pdf',
    description: '聲母、韻母、聲調怎麼寫的正式規定，調號該標在哪個字母上，也以這份為準',
    tags: ['拼音方案', '調號位置', '官方規定'],
    badge: '標音依據',
  },
  {
    id: 'moe-tailo-manual',
    title: '《臺灣台語羅馬字拼音方案使用手冊》（PDF）',
    org: '教育部',
    url: 'https://language.moe.gov.tw/uploads/files/17579930721182.pdf',
    description: '用例字一步一步說明臺羅怎麼拼、怎麼標調，剛開始學的學生和陪練的大人可以先看這本',
    tags: ['入門', '例字說明', '陪練必看'],
    badge: '新手入門',
  },
  {
    id: 'moe-stroke',
    title: '教育部《國字標準字體筆順學習網》',
    org: '教育部',
    url: 'https://stroke-order.learningweb.moe.edu.tw/',
    description: '看筆順動畫，把字寫端正；部分台語專用字（例如「啉」「徛」）沒有收錄，要改看辭典的字形',
    tags: ['標準字體', '筆順動畫'],
    badge: '練寫字',
  },
  {
    id: 'moe-language',
    title: '教育部語文成果網',
    org: '教育部',
    url: 'https://language.moe.gov.tw/',
    description: '各種本土語文的字典、拼音方案和學習資料都整理在這裡，可以下載來印',
    tags: ['本土語文', '下載專區'],
    badge: '資料總站',
  },
  {
    id: 'taoyuan-lang',
    title: '桃園市語文競賽網站',
    org: '桃園市政府教育局',
    url: 'https://lang.twnpo.com/',
    description: '桃園市分區賽和市賽的簡章、公告與參賽須知；其他縣市請看自己教育局處的公告',
    tags: ['桃園市賽', '簡章公告'],
    badge: '在地資訊',
  },
];

export const PRACTICE_SITES: ExternalResource[] = [
  {
    id: 'moedict',
    title: '萌典',
    org: 'g0v 開源社群',
    url: 'https://www.moedict.tw/%27%E9%A3%9F',
    description: '手機查台語字很快的開源辭典，點開就是台語的查詢畫面，適合隨手查',
    tags: ['快速查字', '開源工具'],
    badge: '隨手查',
  },
  {
    id: 'itaigi',
    title: 'iTaigi 愛台語',
    org: '開源社群',
    url: 'https://itaigi.tw/',
    description: '想知道某個華語詞台語怎麼說，可以到這裡找；內容由網友一起編，比賽用字還是以教育部辭典為準',
    tags: ['華語查台語', '網友共編'],
    badge: '找說法',
  },
  {
    id: 'mandarin-sister',
    title: '姊妹站：國語字音字形訓練平台',
    org: '石門國小 阿凱老師',
    url: 'https://cagoooo.github.io/Phonics/',
    description: '注音和國字的字音字形練習，同樣有錯字本、模擬考和紙本卷',
    tags: ['國語版', '姊妹站'],
    badge: '同系列',
  },
  {
    id: 'hakka-sister',
    title: '姊妹站：臺灣客語字音字形訓練平台',
    org: '石門國小 阿凱老師',
    url: 'https://cagoooo.github.io/HakkaPhonics/',
    description: '四縣、海陸、大埔、饒平、詔安五種腔調都有，準備客語組的同學可以用',
    tags: ['客語版', '姊妹站'],
    badge: '同系列',
  },
];

export const DEDUCTION_TRAPS: DeductionTrap[] = [
  {
    id: 'trap-erase',
    title: '1. 塗改不計分',
    severity: '整題沒分',
    rule: '比賽規定用藍、黑色原子筆或鋼筆作答，塗改就不計分，所以要想好再下筆',
    exampleBad: '先寫了 hòo，再把調號描成 hōo',
    exampleGood: '下筆前先在心裡念一次、確認調號，再一次寫好',
    tip: '印紙本卷練習時就用原子筆寫，把修正帶收起來，手才會習慣',
  },
  {
    id: 'trap-base-tone',
    title: '2. 要標本調，不標變調',
    severity: '最常扣分',
    rule: '台語連著講的時候，前面的字常常會變調，但是考卷一律寫這個字原本的聲調（本調）',
    exampleBad: '「雨傘」照嘴巴講的寫成 hòo-suànn',
    exampleGood: '「雨」的本調是第 7 調，要寫 hōo-suànn',
    tip: '不確定本調時，把這個字放到詞的最後面或單獨念，通常就聽得出來',
  },
  {
    id: 'trap-mark-position',
    title: '3. 調號要標在對的字母上',
    severity: '最常扣分',
    rule: '調號位置有固定規則：有 a 先標 a，沒有 a 再看 oo、e、o；iu 標在 u，ui 標在 i',
    exampleBad: '「老」寫成 laū',
    exampleGood: '「老」寫成 lāu，調號在 a 上面',
    tip: '用本站的「臺羅拼音拼組特訓」，鍵盤會自動把調號放對位置，多看幾次就記住了，再改用打字練自己標',
  },
  {
    id: 'trap-entering',
    title: '4. 入聲尾 -p、-t、-k、-h 不要寫錯',
    severity: '最常扣分',
    rule: '念起來短短、突然停住的是入聲字，韻尾寫錯一個字母，整格就不對；入聲只有第 4 調和第 8 調',
    exampleBad: '「白」寫成 pe̍k、「十」寫成 tsa̍t',
    exampleGood: '「白」是 pe̍h、「十」是 tsa̍p',
    tip: '聽發音時注意嘴巴最後停在哪裡：嘴唇閉起來是 -p，舌尖頂住是 -t，舌根頂住是 -k，喉嚨停住是 -h',
  },
  {
    id: 'trap-similar-spelling',
    title: '5. o 和 oo、ts 和 tsh、有沒有 nn 要分清楚',
    severity: '細節提醒',
    rule: '少一個字母就是另一個音，寫太快最容易漏',
    exampleBad: '「褲」寫成 khò（那是「靠」）',
    exampleGood: '「褲」是 khòo，兩個 o',
    tip: '「ts／tsh」「p／ph」「t／th」「k／kh」差在有沒有送氣，把手放在嘴巴前面，感覺得到風的就要加 h',
  },
  {
    id: 'trap-ortho',
    title: '6. 漢字要照教育部辭典的用字',
    severity: '最常扣分',
    rule: '「臺羅寫漢字」以教育部《臺灣台語常用詞辭典》的用字為準，不能用華語的同音字代替',
    exampleBad: '「kah-ì」寫成「甲意」、「m̄-thang」寫成「不通」',
    exampleGood: '「kah-ì」寫「佮意」、「m̄-thang」寫「毋通」',
    tip: '用「台語漢字・九宮格盲寫」先不看選項自己寫，比用選的更容易發現哪些字其實不會',
  },
];

export const TRAINING_WEEKS: TrainingWeek[] = [
  {
    week: 1,
    phase: '先認識臺羅和聲調',
    goal: '認得聲母、韻母，會念 1 到 8 調（第 6 調和第 2 調相同）',
    studentTasks: ['看首頁的「臺羅聲調速查卡」，每天跟著辭典發音念一次', '做 1 回 20 題短測，記下剛開始的分數'],
    teacherFocus: '先求看得懂、念得出來，不急著要速度，可以搭配拼音方案使用手冊一起看',
    targetSpeed: '準確就好',
  },
  {
    week: 2,
    phase: '調號標對位置',
    goal: '看到韻母就知道調號要標在哪個字母',
    studentTasks: ['每天做「本調調號辨析」20 題', '做 1 回「臺羅拼音拼組特訓」15 題'],
    teacherFocus: '抽問「這個字為什麼標在這裡」，讓學生自己說出規則',
    targetSpeed: '5 題／分',
  },
  {
    week: 3,
    phase: '入聲和送氣音',
    goal: '分得出 -p／-t／-k／-h，也分得出有沒有送氣',
    studentTasks: ['每天做「入聲韻尾辨析」和「聲母鼻音辨析」各 10 題', '答錯的題目一定要點發音再聽一次'],
    teacherFocus: '帶學生放慢念，注意最後嘴巴停在哪裡',
    targetSpeed: '6–7 題／分',
  },
  {
    week: 4,
    phase: '台語漢字先會寫',
    goal: '常見的台語用字不看選項也寫得出來',
    studentTasks: ['每天「九宮格盲寫」20 題', '把寫錯的字印成錯字訂正卷再寫一次'],
    teacherFocus: '注意學生是不是習慣寫成華語同音字，發現了就回辭典查一次',
    targetSpeed: '7–8 題／分',
  },
  {
    week: 5,
    phase: '同字不同音、同音不同字',
    goal: '看詞就知道要讀文音還是白音，也分得清同音字',
    studentTasks: ['每天各做 1 回「同字不同音對決」和「同音不同字對決」', '把錯字本今天到期的題目清掉'],
    teacherFocus: '請學生用同一個字的兩種讀音各造一個詞，會造詞才是真的懂',
    targetSpeed: '9–10 題／分',
  },
  {
    week: 6,
    phase: '開始計時寫紙本',
    goal: '習慣 15 分鐘寫 200 題的節奏',
    studentTasks: ['每週至少 2 次印模擬卷，用原子筆計時寫', '把紙本成績登記回網站，看自己的進步曲線'],
    teacherFocus: '照比賽規則改：塗改不算、調號標錯位置不算，並記下最常錯的類型',
    targetSpeed: '11–12 題／分',
  },
  {
    week: 7,
    phase: '補弱點',
    goal: '把錯字本裡的字連續答對 3 次',
    studentTasks: ['從首頁「各考點掌握度」挑最弱的兩類加強', '每天消滅到期錯字'],
    teacherFocus: '可以用「題庫管理」加進自己學校常錯的詞，讓選手集中練',
    targetSpeed: '13 題／分',
  },
  {
    week: 8,
    phase: '賽前維持手感',
    goal: '維持速度，調整作息和心情',
    studentTasks: ['每天 1 回模擬，再用閃卡看 5 分鐘', '準備 2 支順手、不會斷水的藍筆或黑筆'],
    teacherFocus: '提醒學生卡住超過 4 秒就先跳過，寫完再回頭，賽前不再加新內容',
    targetSpeed: '13.4 題／分以上',
  },
];
