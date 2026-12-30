"""從教育部《臺灣台語常用詞辭典》官方資料檔產生題庫

用法：
  1. 到 https://sutian.moe.edu.tw/zh-hant/siongkuantsuguan/ 下載「辭典文字資料」kautian.ods
  2. python scripts/build_bank.py <kautian.ods 的路徑>

原則（比照 115 年全國語文競賽實施要點的臺灣台語字音字形命題原則）：
  - 漢字、臺羅、釋義一律照辭典原文，不改寫；一律標本調
  - 避開方音差：辭典列出第二優勢音、又唸作、俗唸作，或同一個字在別的詞有腔口差的音節，都不拿來考
  - 選項裡不放可能也算對的答案：系統性的腔口對應音、辭典列為「異用字」的字都不當干擾選項
資料檔不收進版控；產出的檔案在 src/data/ 底下
"""
from __future__ import annotations

import collections
import json
import random
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "src" / "data"

# ───────────────────────── 讀官方資料檔 ─────────────────────────
NS_T = "{urn:oasis:names:tc:opendocument:xmlns:table:1.0}"
NS_X = "{urn:oasis:names:tc:opendocument:xmlns:text:1.0}"
NS_O = "{urn:oasis:names:tc:opendocument:xmlns:office:1.0}"


def cell_text(cell: ET.Element) -> str:
    parts = ["".join(p.itertext()) for p in cell.findall(NS_X + "p")]
    text = "\n".join(parts) or cell.get(NS_O + "value") or ""
    return text[:-2] if text.endswith(".0") else text


def read_ods(path: Path) -> dict[str, list[list[str]]]:
    root = ET.fromstring(zipfile.ZipFile(path).read("content.xml"))
    sheets: dict[str, list[list[str]]] = {}
    for table in root.iter(NS_T + "table"):
        rows = []
        for tr in table.iter(NS_T + "table-row"):
            row: list[str] = []
            for c in tr:
                if c.tag not in (NS_T + "table-cell", NS_T + "covered-table-cell"):
                    continue
                n = int(c.get(NS_T + "number-columns-repeated", "1"))
                v = cell_text(c)
                if n > 50 and not v:
                    break
                row += [v] * n
            if any(row):
                rows.append(row)
        sheets[table.get(NS_T + "name", "")] = rows
    return sheets


# ───────────────────────── 臺羅拼音 ─────────────────────────
TONE_MARK = {2: "\u0301", 3: "\u0300", 5: "\u0302", 7: "\u0304", 8: "\u030d", 6: "\u030c", 9: "\u030b"}
MARK_TONE = {v: k for k, v in TONE_MARK.items()}
TONE_NAME = {1: "陰平", 2: "陰上", 3: "陰去", 4: "陰入", 5: "陽平", 7: "陽去", 8: "陽入"}
INITIALS = ["tsh", "ts", "ph", "th", "kh", "ng", "p", "b", "m", "t", "n", "l", "k", "g", "h", "s", "j"]


def nfc(s: str) -> str:
    return unicodedata.normalize("NFC", s).strip()


def parse_syl(s: str) -> tuple[str, int] | None:
    base, tone = "", None
    for ch in unicodedata.normalize("NFD", s.lower()):
        if ch in MARK_TONE:
            tone = MARK_TONE[ch]
        elif "a" <= ch <= "z":
            base += ch
        else:
            return None
    if not base:
        return None
    if tone is None:
        tone = 4 if base[-1] in "ptkh" else 1
    return base, tone


def split_initial(base: str) -> tuple[str, str]:
    if base in ("m", "ng", "mh", "ngh"):  # 鼻音自成音節
        return "", base
    for ini in INITIALS:
        if base.startswith(ini) and len(base) > len(ini):
            return ini, base[len(ini):]
    return "", base


def put_tone(base: str, tone: int) -> str:
    """依《臺灣台語羅馬字拼音方案》的位置規則標上調號"""
    if tone in (1, 4):
        return base
    ini, rime = split_initial(base)
    if "a" in rime:
        i = rime.index("a")
    elif "oo" in rime:
        i = rime.index("oo")
    elif "e" in rime:
        i = rime.index("e")
    elif "o" in rime:
        i = rime.index("o")
    elif "iu" in rime:
        i = rime.index("u")
    elif "ui" in rime:
        i = rime.index("i")
    else:
        m = re.search(r"[iu]", rime) or re.search(r"m|n", rime)
        i = m.start()  # type: ignore[union-attr]
    return nfc(ini + rime[: i + 1] + TONE_MARK[tone] + rime[i + 1:])


# 系統性的腔口對應：這些音在別的地方也可能算對，不能拿來當錯的選項
ACCENT_PAIRS = [
    ("ueh", "eh"), ("ue", "e"), ("ere", "e"), ("ere", "ue"), ("ir", "i"), ("ir", "u"), ("u", "i"),
    ("un", "in"), ("irn", "in"), ("ing", "an"), ("ing", "in"), ("ing", "uinn"), ("ainn", "ing"), ("enn", "inn"), ("iunn", "ionn"),
    ("uinn", "ng"), ("uan", "uinn"), ("uainn", "uann"), ("uinn", "uainn"), ("iong", "iang"), ("iok", "iak"), ("iong", "ing"), ("iok", "ik"),
    ("or", "o"), ("er", "e"), ("er", "ue"), ("eh", "erh"), ("oo", "o"), ("ik", "iak"), ("ing", "iang"), ("iann", "ng"),
    ("ui", "ue"), ("uih", "ueh"), ("uih", "eh"), ("ai", "ainn"), ("ioh", "ooh"), ("au", "o"), ("e", "ai"), ("ang", "ong"),
]


def accent_variants(base: str) -> set[str]:
    ini, rime = split_initial(base)
    inis = {ini}
    if ini in ("j", "l", "g"):
        inis |= {"j", "l", "g"}
    rimes = {rime}
    for a, b in ACCENT_PAIRS:
        if rime == a:
            rimes.add(b)
        if rime == b:
            rimes.add(a)
    return {i + r for i in inis for r in rimes}


# ───────────────────────── 用字範圍 ─────────────────────────
# 台語常用、但一般字型不一定有的字；網站用 LXGW WenKai TC 網頁字型補上，其他擴充區的字不出題
RARE_OK = set("𨑨𪜶𠢕𤆬𥍉𠕇䆀")


def plain_han(ch: str) -> bool:
    return "\u4e00" <= ch <= "\u9fff" or ch in RARE_OK


# 台語特色字：台語常用、寫法和華語習慣差很多，最容易寫錯
TAIGI_SPECIAL = set(
    "佇毋囡啉跤喙媠睏囝佮欲予共攏閣遮遐啥揣徛覕粿鼎箸厝翁某濟糜曝擲擗掠拍摸捋敨挽掣焦澹烏芳臭鹹歹寒凊拄踅蹛逐逝軀閬陷頷鬥鬱攑敲晏暗暝昏晡工"
    "仔伊咱阮恁啉食行走徙趖趁趕搬揹捾捒捽搝搵撏攬斟斡旋枵飼飽餾餡鵝鴨鼻頭額骿懸低闊狹幼粗緊慢誠真足上較猶捌曾敢甘嘛嘿呵咾喝喘嗽嗾嗌噗囥圇垃圾塗坎埕埔墘寮尾屜"
    "巷庄廟彎彼怹怐恬悾愛慒憢懊戇扞扭抐抾拎拑拭挃挩捀捏掃掖掰掛揀揜揤揬摃摒摔撇撨擋擦攏斬斷昨是晟曉柑栽椅椪楗檨欶歁歕殕毒汫汰沃沐泏泔洗洘浡液淋渧湆滇滒滾漚潘澍濕瀉炁炕烌烘烰煏熁熥燃牢狗瓷甌甕"
    "疕疶痀痟瘼癢皺盤盹眠睨睭瞌矮砛硞硩碗祀秤稅窒竅笑筅箍篾籠粕粞糋糊紩絚綴緪縛罔羞翕耍聽肉肨腫膏膨臊舀芎芫芹苳茄茈荏莧菜萎葩蒜蓋薟薰藥蜊蜘蝒蝨蟧蠓衫袂裂補襪訕詼諍譀讀豆賰贏趒跋跍跔跙踏踮蹔蹽躡躼迌逼遛遮邊醃釘鈕銃銅鋏鋪鍥鏨鑢鑽閂間關陣隻雙雺電霆青鞋韌頂順頷顧飄飲餅駛驚骨鬍魠鮎鯪鳥麵鼓齒"
)

# 華語寫法的干擾字（學生最常順手寫成華語字）；辭典列為異用字的會自動排除
MANDARIN_TRAP = {
    "佇": "在", "囡": "孩", "睏": "睡", "揣": "找", "攏": "都", "伊": "他", "啥": "什", "濟": "多", "緊": "快", "徛": "站",
    "覕": "躲", "鼎": "鍋", "箸": "筷", "冊": "書", "翁": "夫", "某": "妻", "歹": "壞", "曝": "曬", "焦": "乾", "懸": "高",
    "燒": "熱", "芳": "香", "枵": "餓", "糜": "粥", "講": "說", "看": "見", "囝": "兒", "厝": "家", "鬥": "幫", "拍": "打",
    "晏": "晚", "暗": "晚", "暝": "夜", "啉": "喝", "走": "跑", "行": "走", "誠": "很", "細": "小", "圓": "元", "喝": "喊",
    "惜": "疼", "疼": "痛", "驚": "怕", "拄": "遇", "掠": "抓", "搝": "拉", "擲": "丟", "塗": "土", "雺": "霧", "寒": "冷",
    "衫": "衣", "褲": "裙", "頷": "脖", "跋": "跌", "捾": "提", "目": "眼", "面": "臉", "轉": "回", "較": "更", "閣": "再",
    "猶": "還", "袂": "不", "捌": "懂", "逐": "每", "彼": "那", "遐": "那", "遮": "這", "予": "讓", "佮": "和", "共": "跟",
}

# 不拿來當干擾選項的字
BAD_CHOICE = set("屎尿屁死棺墓喪妓姦奸淫毒屍尻膣羼賤娼婊屄")

# 不適合放給學生練習的詞
BLOCK = re.compile(
    r"性交|性行為|性慾|性器|妓|嫖|姦|淫|賭|毒|屍|棺|墓|喪|殺|刣|罵|粗俗|粗話|髒話|不雅|低俗|糞|屎|尿|屁|尻|乳|胸部|生殖|月經|懷孕|流產|墮胎|妾|姘|外遇|偷情|"
    r"菸|鴉片|檳榔|監獄|坐牢|殘廢|瘸|啞巴|瞎|聾|白痴|智障|瘋|傻|笨|醜|譏|嘲|蔑|詈|鄙|貶|輕視|不敬|咒|酒|死|鬼|暴斃|上吊|自殺|癌|梅毒|痔|膿|貞|處女|寡|續弦|"
    r"抽煙|吸煙|香煙|肥胖|癩痢|高利貸|風流|輕佻|離婚|嘔紅|吐血|魚肉百姓|下賤|乞丐|搶劫|番仔|日治|日本|支那|政黨|選舉|共產|槍|流氓|黑道|竊|強盜|勒索|源自日語|音譯|舊時指|鴇|娼|裸|勾引|調戲|洩|獸|𡳞|屄|膣|羼|閹|亡|葬|祭拜|冥|靈魂|附身|乩|符咒|色情|好色|浪蕩"
)

# 人工挑選、適合課堂的俗諺（辭典詞目編號）
PROVERBS_E = """26853 26864 26865 26872 26877 26885 26888 26891 26923 26934 26957 27018 27019 27020 27021 27023 27032 27047 27067
27073 27076 27086 27121 27144 27161 27169 27174 27186 27203 27204 27210 27212 27049 27081 27234 26874 27151 28976 27008 27232""".split()
PROVERBS_J = """26852 26857 26858 26859 26863 26867 26871 26889 26938 26940 26946 26980 26986 27002 27009 27063 27066 27075 27090 27133
27136 27139 27142 27145 27152 27158 27160 27180 27181 27196 27207 27224 27235 29061 29065 29736 29747 29751 29754 26862 26907 27009 26962
27114 27122 27131 27153 27185 27188 27199 27214 29023 29028 29733 29740 29746 29749 29757 29759""".split()

SEED = 20261230
PER_TYPE = 200  # 每組字音、字形各出幾題


def main(ods: Path) -> None:
    rng = random.Random(SEED)
    sheets = read_ods(ods)

    entries = []  # 詞目
    for r in sheets["詞目"][1:]:
        r = (r + [""] * 6)[:6]
        entries.append(dict(id=r[0], kind=r[1], han_raw=r[2], rom_raw=r[3], cats=r[4], audio=bool(r[5])))
    defs: dict[str, str] = {}
    for r in sheets["義項"][1:]:
        defs.setdefault(r[0], r[3] if len(r) > 3 else "")

    clean_han = lambda s: re.sub(r"【.*?】", "", s).strip()
    PUNCT = "，。、；：！？「」…"

    def syllables(rom: str) -> list[str] | None:
        rom = nfc(re.sub(r"【.*?】", "", rom)).lower()
        if "--" in rom:
            return None
        out = [x for x in re.split(r"[\s\-,.;:!?　]+", rom) if x]
        return out if out and all(parse_syl(x) for x in out) else None

    def align(han: str, rom: str) -> list[tuple[int, str, str]] | None:
        """漢字和音節一對一對齊：[(漢字位置, 漢字, 音節)]"""
        syl = syllables(rom)
        pos = [(i, c) for i, c in enumerate(han) if c not in PUNCT]
        if syl is None or len(syl) != len(pos):
            return None
        return [(i, c, s) for (i, c), s in zip(pos, syl)]

    # 1. 調號位置規則要能重現辭典裡每一個音節
    seen_syl: set[str] = set()
    bases: collections.Counter[str] = collections.Counter()
    for e in entries:
        if e["kind"] not in ("主詞目", "臺華共同詞"):
            continue
        for alt in e["rom_raw"].split("/"):
            for s in syllables(alt) or []:
                seen_syl.add(s)
                bases[parse_syl(s)[0]] += 1  # type: ignore[index]
    bad = sorted(s for s in seen_syl if put_tone(*parse_syl(s)) != s)  # type: ignore[misc]
    print(f"辭典音節 {len(seen_syl)} 種，調號位置和規則不同：{bad}")

    # 2. 收集每個字的讀音，以及哪些讀音有腔口差或又音
    readings: dict[str, collections.Counter[str]] = collections.defaultdict(collections.Counter)
    label: dict[tuple[str, str], str] = {}
    varies: dict[tuple[str, str], set[str]] = collections.defaultdict(set)
    extra: dict[str, list[str]] = collections.defaultdict(list)
    for name in ("又唸作", "俗唸作"):
        for r in sheets[name][1:]:
            if len(r) > 2:
                extra[r[0]] += r[2].split("/")
    han_roms: dict[str, set[str]] = collections.defaultdict(set)
    examples: dict[tuple[str, str], list[tuple[str, str]]] = collections.defaultdict(list)

    for e in entries:
        han = clean_han(e["han_raw"])
        if e["kind"] in ("主詞目", "臺華共同詞", "單字不成詞者"):
            tag = re.search(r"【(文|白)】", e["rom_raw"] + e["han_raw"])
            alts = [a for a in (align(han, x) for x in e["rom_raw"].split("/")) if a]
            more = [a for a in (align(han, x) for x in extra[e["id"]]) if a]
            if not alts:
                continue
            for _, c, s in alts[0]:
                readings[c][s] += 1
            if len(han) == 1 and tag:
                label[(han, alts[0][0][2])] = "文讀音" if tag.group(1) == "文" else "白話音"
            for k in range(len(alts[0])):
                group = {a[k][2] for a in alts + more}
                if len(group) > 1:
                    for s in group:
                        varies[(alts[0][k][1], s)] |= group - {s}
        if e["kind"] in ("主詞目", "臺華共同詞"):
            han_roms[han].add(nfc(re.sub(r"【.*?】", "", e["rom_raw"])).lower())
    for r in sheets["語音差異"][1:]:
        group = set()
        for x in r[2:]:
            for y in re.split(r"[,/、]", x):
                p = parse_syl(nfc(y).lower()) if y.strip() else None
                if p:
                    group.add(put_tone(*p) if p[1] not in (6, 9) else nfc(y).lower())
        for s in group:
            others = {o for o in group - {s} if parse_syl(o) and o.replace("or", "o") != s.replace("or", "o")}
            if others:
                varies[(r[1], s)] |= others
    for r in sheets["名"][1:]:
        if len(r) > 3 and r[3] in ("文", "白"):
            pass  # 「名」表收的是人名用音，文白標記和一般詞彙不完全相同，不採用

    variant_chars: dict[str, set[str]] = collections.defaultdict(set)
    for r in sheets["異用字"][1:]:
        a, b = clean_han(r[1]), clean_han(r[2]) if len(r) > 2 else ""
        if len(a) == len(b):
            for x, y in zip(a, b):
                if x != y:
                    variant_chars[x].add(y)
                    variant_chars[y].add(x)

    # 3. 例句出現次數當作常用程度
    corpus = "\n".join(r[3] for r in sheets["例句"][1:] if len(r) > 3)
    char_freq = collections.Counter(corpus)
    headwords = {clean_han(e["han_raw"]) for e in entries}

    words = []
    for e in entries:
        if e["kind"] != "主詞目" or not e["audio"] or "/" in e["rom_raw"]:
            continue
        han = clean_han(e["han_raw"])
        if not (2 <= len(han) <= 4) or not all(plain_han(c) for c in han):
            continue
        if len(han_roms[han]) > 1:
            continue
        al = align(han, e["rom_raw"])
        d = defs.get(e["id"], "").strip()
        if not al or not (3 <= len(d) <= 42) or "\n" in d or re.search(r"[ぁ-んァ-ヶ]|[^\u0000-\uffff]", d):
            continue
        if BLOCK.search(han + d):
            continue
        freq = corpus.count(han)
        words.append(dict(id=e["id"], han=han, rom=nfc(e["rom_raw"]), al=al, d=d, freq=freq, alts=[a for a in (align(han, x) for x in extra[e["id"]]) if a], pv=False))
    by_id = {e["id"]: e for e in entries}
    proverbs = {}
    for pid in dict.fromkeys(PROVERBS_E + PROVERBS_J):
        e = by_id[pid]
        han = clean_han(e["han_raw"]).rstrip("。")
        rom = nfc(e["rom_raw"])
        al = align(han, rom)
        if not al or not e["audio"] or not all(plain_han(c) or c in PUNCT for c in han):
            print("俗諺略過", pid, han, rom)
            continue
        proverbs[pid] = dict(id=pid, han=han, rom=rom, al=al, d=defs[pid], freq=0, alts=[], pv=True)
    print(f"可用詞 {len(words)} 個、俗諺 {len(proverbs)} 句")

    word_examples = sorted(words, key=lambda w: -w["freq"])
    for w in word_examples:
        for _, c, s in w["al"]:
            examples[(c, s)].append((w["han"], w["rom"]))

    def stable(w, k) -> bool:
        """這個音節沒有腔口差、又音，可以考"""
        _, c, s = w["al"][k]
        if varies.get((c, s)) or parse_syl(s)[1] in (6, 9):  # type: ignore[index]
            return False
        if split_initial(parse_syl(s)[0])[0] == "j":  # type: ignore[index]
            return False
        return all(a[k][2] == s for a in w["alts"])

    def tone_desc(s: str) -> str:
        t = parse_syl(s)[1]  # type: ignore[index]
        return f"第 {t} 調"

    # ───────────── 字音題 ─────────────
    ASP = {"p": ["ph", "b"], "ph": ["p", "b"], "b": ["p", "m"], "m": ["b"], "t": ["th", "l"], "th": ["t"], "k": ["kh", "g"], "kh": ["k"],
           "g": ["k", "ng"], "ng": ["g"], "ts": ["tsh", "s"], "tsh": ["ts", "s"], "s": ["ts", "tsh"], "h": ["kh"], "l": ["n", "t"], "n": ["l"]}
    SANDHI = {1: 7, 2: 1, 3: 2, 5: 7, 7: 3}

    def options(w, k) -> dict[str, list[str]]:
        _, c, s = w["al"][k]
        base, tone = parse_syl(s)  # type: ignore[misc]
        ini, rime = split_initial(base)
        same = accent_variants(base)

        def ok(b: str) -> bool:
            return b != base and b not in same and bases[b] >= 2

        out: dict[str, list[str]] = {}
        others = [r for r, n in readings[c].most_common() if r != s and parse_syl(r)[0] not in same - {base}]  # type: ignore[index]
        others = [r for r in others if split_initial(parse_syl(r)[0])[0] != "j" and parse_syl(r)[1] not in (6, 9)]  # type: ignore[index]
        out["文白"] = [r for r in others if any(x[0] != w["han"] for x in examples[(c, r)]) and not varies.get((c, r))]
        if tone in (4, 8):
            stem = rime[:-1]
            swaps = [ini + stem + x for x in "ptkh" if x != rime[-1]]
            swaps = [b for b in swaps if ok(b)]
            rng.shuffle(swaps)
            flip = 12 - tone
            out["入聲"] = [put_tone(b, tone) for b in swaps] + [put_tone(b, flip) for b in swaps]
            out["聲調"] = [put_tone(base, flip)]
        else:
            rest = [t for t in (1, 2, 3, 5, 7) if t not in (tone, SANDHI[tone])]
            rng.shuffle(rest)
            out["入聲"] = []
            out["聲調"] = [put_tone(base, t) for t in [SANDHI[tone]] + rest]
        cand = [x + rime for x in ASP.get(ini, [])]
        if rime.endswith("nn"):
            cand.append(ini + rime[:-2])
        elif rime in ("a", "e", "i", "ia", "ua", "ai", "iu"):
            cand.append(ini + rime + "nn")
        elif rime.endswith("ng") and rime != "ng":
            cand.append(ini + rime[:-1])
        elif rime.endswith("n"):
            cand.append(base + "g")
        cand = [b for b in cand if ok(b)]
        rng.shuffle(cand)
        out["聲母"] = [put_tone(b, tone) for b in cand]
        return out

    def reading_note(c: str, s: str, han: str) -> str:
        for r, _ in readings[c].most_common():
            if r == s or varies.get((c, r)):
                continue
            ex = [x for x in examples[(c, r)] if x[0] != han]
            if ex:
                lab = label.get((c, r))
                return f"「{c}」在「{ex[0][0]}」（{ex[0][1]}）讀「{r}」{f'，是{lab}' if lab else ''}"
        return ""

    CAT_NAME = {"文白": "文白異讀辨讀", "入聲": "入聲韻尾辨析", "聲調": "本調調號辨析", "聲母": "聲母鼻音辨析"}

    def make_sound(w, k, theme) -> dict | None:
        i, c, s = w["al"][k]
        if s in re.split(r"[^a-z\u00c0-\u024f\u0300-\u036f]+", nfc(w["d"]).lower()):
            return None  # 釋義裡就寫出唸法，等於先看到答案
        opt = options(w, k)
        if theme == "文白":
            order = opt["文白"][:2] + opt["聲調"][:2] + opt["聲母"] + opt["入聲"]
            if not opt["文白"]:
                return None
        elif theme == "入聲":
            if len(opt["入聲"]) < 2:
                return None
            order = opt["入聲"][:1] + opt["聲調"] + opt["入聲"][1:] + opt["聲母"]
        elif theme == "聲調":
            if parse_syl(s)[1] in (4, 8):  # type: ignore[index]
                return None
            order = opt["聲調"]
        else:
            if len(opt["聲母"]) < 2:
                return None
            order = opt["聲母"][:2] + opt["聲調"][:1] + opt["聲母"][2:]
        picks: list[str] = []
        for x in order:
            if x != s and x not in picks:
                picks.append(x)
        if len(picks) < 3:
            return None
        choices = [s] + picks[:3]
        rng.shuffle(choices)
        base, tone = parse_syl(s)  # type: ignore[misc]
        lab = label.get((c, s))
        head = f"「{w['han']}」的本調標音是「{w['rom']}」，「{c}」在這裡讀「{s}」（{'・'.join(x for x in (lab, tone_desc(s)) if x)}）"
        note = reading_note(c, s, w["han"]) if theme == "文白" else ""
        if not note and tone in (4, 8):
            note = f"韻尾是 -{base[-1]}，" + ("第 8 調要標「 ̍ 」這一直" if tone == 8 else "第 4 調不標調號")
        if not note and theme == "聲調":
            note = "第 1 調不標調號" if tone == 1 else "考卷一律標本調，不寫講話時變調後的調號"
        if not note and theme == "聲母":
            ini, rime = split_initial(base)
            if ini in ("ph", "th", "kh", "tsh"):
                note = f"聲母是送氣的 {ini}，後面的 h 不能漏"
            elif ini in ("p", "t", "k", "ts"):
                note = f"聲母是不送氣的 {ini}，不要多寫 h"
            elif rime.endswith("nn"):
                note = "後面的 -nn 代表鼻化韻，不能漏"
            else:
                note = f"聲母是 {ini or '零聲母'}，韻母是 {rime}"
        return dict(type="sound", category="俗諺文化詞彙" if w["pv"] else CAT_NAME[theme], phrase=w["han"], targetChar=c, targetIndex=i, answer=s, choices=choices,
                    definition=w["d"], explanation=f"{head}；{note}" if note else head, entry=w, reading=s)

    # ───────────── 字形題 ─────────────
    by_base: dict[str, collections.Counter[tuple[str, str]]] = collections.defaultdict(collections.Counter)
    for c, rs in readings.items():
        if plain_han(c):
            for r, n in rs.items():
                p = parse_syl(r)
                if p:
                    by_base[p[0]][(c, r)] += n

    def make_shape(w, k, special: bool) -> dict | None:
        i, c, s = w["al"][k]
        if w["han"].count(c) != 1 or (not w["pv"] and c in w["d"]):
            return None
        if w["pv"] and c in w["d"]:
            return None
        base, tone = parse_syl(s)  # type: ignore[misc]
        banned = variant_chars[c] | {c}

        def usable(x: str) -> bool:
            if x in banned or x in BAD_CHOICE or x in w["han"] or char_freq[x] < 3 or len(x) != 1:
                return False
            return w["han"][:i] + x + w["han"][i + 1:] not in headwords

        same_tone, other_tone = [], []
        for (x, r), n in by_base[base].most_common():
            if usable(x):
                (same_tone if r == s else other_tone).append((x, r))
        dist: list[tuple[str, str]] = []
        trap = MANDARIN_TRAP.get(c)
        if trap and usable(trap):
            dist.append((trap, readings[trap].most_common(1)[0][0] if readings[trap] else ""))
        for x, r in same_tone[:6] + other_tone[:6]:
            if all(x != y for y, _ in dist):
                dist.append((x, r))
        if len(dist) < 3:
            return None
        dist = dist[:3]
        choices = [c] + [x for x, _ in dist]
        rng.shuffle(choices)
        phrase = w["han"][:i] + "（　）" + w["han"][i + 1:]
        note = ""
        listed = sorted(v for v in variant_chars[c] if "\u4e00" <= v <= "\u9fff" and any(
            clean_han(r[1]) == c and len(r) > 2 and clean_han(r[2]) == v for r in sheets["異用字"][1:]))
        if listed:
            note = f"；辭典把「{'、'.join(listed[:3])}」列為異用字，本站以辭典的主用字「{c}」為正解"
        tip = "容易混淆：" + "、".join(f"「{x}」讀 {r}" if r else f"「{x}」是華語寫法" for x, r in dist)
        cat = "俗諺文化詞彙" if w["pv"] else ("台語特色用字" if special else "生活台語正字")
        return dict(type="shape", category=cat, phrase=phrase, targetChar=s, answer=c, choices=choices, definition=w["d"],
                    explanation=f"「{w['han']}」的本調標音是「{w['rom']}」，讀「{s}」的空格寫成「{c}」{note}", strokeTip=tip, entry=w, reading=s)

    # ───────────── 分組挑題 ─────────────
    def level_of(w) -> str | None:
        rare = min(char_freq[c] for c in w["han"])
        if w["freq"] >= 3 and len(w["han"]) <= 3 and rare >= 12:
            return "elementary"
        if (w["freq"] >= 1 and rare >= 4) or (len(w["han"]) == 4 and rare >= 4):
            return "junior"
        return None

    pools = {"elementary": [], "junior": []}
    for w in words:
        lv = level_of(w)
        if lv:
            pools[lv].append(w)
    pools["junior"] += [w for w in pools["elementary"] if w["freq"] <= 5]
    pools["elementary"] = [w for w in pools["elementary"] if w["freq"] > 3 or len(w["han"]) == 2]
    print({k: len(v) for k, v in pools.items()})

    sound_quota = {"文白": 50, "入聲": 46, "聲調": 42, "聲母": 42, "俗諺": 20}
    shape_quota = {"elementary": {"台語特色": 90, "生活": 90, "俗諺": 20}, "junior": {"台語特色": 80, "生活": 85, "俗諺": 35}}
    questions: list[dict] = []
    used_words: set[str] = set()

    for level in ("elementary", "junior"):
        pvs = [proverbs[p] for p in dict.fromkeys(PROVERBS_E if level == "elementary" else PROVERBS_J) if p in proverbs]
        rng.shuffle(pvs)
        pool = [w for w in pools[level]]
        rng.shuffle(pool)
        pool.sort(key=lambda w: -min(w["freq"], 12 if level == "elementary" else 3))
        used_target: collections.Counter[str] = collections.Counter()
        picked: list[dict] = []

        def take(q, limit) -> bool:
            key = q["type"] + (q["targetChar"] if q["type"] == "sound" else q["answer"])
            if used_target[key] >= limit or q["entry"]["id"] in used_words:
                return False
            used_target[key] += 1
            used_words.add(q["entry"]["id"])
            q["level"] = level
            q["difficulty"] = (1 if q["entry"]["freq"] >= 6 else 2) if level == "elementary" else (3 if q["category"] in ("文白異讀辨讀", "俗諺文化詞彙") or q["entry"]["freq"] <= 1 else 2)
            picked.append(q)
            return True

        def fill(n, maker, source, limit=1):
            got = 0
            for lim in range(1, limit + 1):
                for w in source:
                    if got >= n:
                        return got
                    if w["id"] in used_words:
                        continue
                    ks = [k for k in range(len(w["al"])) if stable(w, k)]
                    rng.shuffle(ks)
                    for k in ks:
                        q = maker(w, k)
                        if q and take(q, lim):
                            got += 1
                            break
            return got

        half = len(pvs) * sound_quota["俗諺"] // (sound_quota["俗諺"] + shape_quota[level]["俗諺"])
        got = {}
        themes = ["文白", "入聲", "聲母", "聲調"]
        got["諺音"] = fill(sound_quota["俗諺"], lambda w, k: next((q for t in themes if (q := make_sound(w, k, t))), None), pvs[:half], 2)
        for t in ("文白", "入聲", "聲母", "聲調"):
            got[t] = fill(sound_quota[t], lambda w, k, t=t: make_sound(w, k, t), pool, 2)
        lack = PER_TYPE - sum(got.values())
        if lack > 0:
            got["補"] = fill(lack, lambda w, k: next((q for t in ("聲母", "聲調", "入聲") if (q := make_sound(w, k, t))), None), pool, 3)
        got2 = {}
        got2["諺形"] = fill(shape_quota[level]["俗諺"], lambda w, k: make_shape(w, k, False), pvs[half:], 2)
        got2["特色"] = fill(shape_quota[level]["台語特色"], lambda w, k: make_shape(w, k, True) if w["al"][k][1] in TAIGI_SPECIAL else None, pool, 2)
        got2["生活"] = fill(PER_TYPE - sum(got2.values()), lambda w, k: make_shape(w, k, False) if w["al"][k][1] not in TAIGI_SPECIAL else None, pool, 2)
        lack = PER_TYPE - sum(got2.values())
        if lack > 0:
            got2["補"] = fill(lack, lambda w, k: make_shape(w, k, w["al"][k][1] in TAIGI_SPECIAL), pool, 3)
        print(level, got, got2)
        questions += picked

    # ───────────── 雙胞胎 ─────────────
    TWIN = 20
    twin_reading, twin_shape = [], []
    for level in ("elementary", "junior"):
        cand = []
        min_f = 4 if level == "elementary" else 1
        by_char: dict[str, dict[str, list]] = collections.defaultdict(lambda: collections.defaultdict(list))
        homo: dict[str, dict[str, list]] = collections.defaultdict(lambda: collections.defaultdict(list))
        for w in words:
            if w["freq"] < min_f or (level == "junior" and w["freq"] > 8):
                continue
            for k in range(len(w["al"])):
                if stable(w, k):
                    _, c, s = w["al"][k]
                    by_char[c][s].append((w, k))
                    if w["han"].count(c) == 1 and c not in w["d"]:
                        homo[s][c].append((w, k))
        done = {p["char"] for p in twin_reading}
        for c, rs in by_char.items():
            if c in done or len(rs) < 2:
                continue
            rr = sorted(rs, key=lambda r: -max(x[0]["freq"] for x in rs[r]))[:2]
            a, b = rr
            if parse_syl(a)[0] != parse_syl(b)[0] and parse_syl(b)[0] in accent_variants(parse_syl(a)[0]):  # type: ignore[index]
                continue
            wa = max((x for x in rs[a] if not re.search(r"[a-z]", x[0]["d"])), key=lambda x: x[0]["freq"], default=None)
            wb = wa and max((x for x in rs[b] if x[0]["id"] != wa[0]["id"] and not re.search(r"[a-z]", x[0]["d"])), key=lambda x: x[0]["freq"], default=None)
            if not wa or not wb:
                continue
            ex = [x for x in options(*wa)["聲調"] + options(*wb)["聲調"] + options(*wa)["聲母"] if x not in (a, b)]
            ex = list(dict.fromkeys(ex))
            if len(ex) < 2:
                continue
            cand.append((min(wa[0]["freq"], wb[0]["freq"]), c, a, b, wa, wb, ex[:2]))
        cand.sort(key=lambda x: (-x[0], x[1]))
        for n, (_, c, a, b, wa, wb, ex) in enumerate(cand[:TWIN]):
            la, lb = label.get((c, a)), label.get((c, b))
            tip = f"「{c}」在「{wa[0]['han']}」讀 {a}{f'（{la}）' if la else ''}，在「{wb[0]['han']}」讀 {b}{f'（{lb}）' if lb else ''}"
            choices = [a, b] + ex
            rng.shuffle(choices)
            side = lambda x, r: dict(phrase=x[0]["han"], targetIndex=x[0]["al"][x[1]][0], answer=r, meaning=x[0]["d"], entry=x[0])
            twin_reading.append(dict(id=f"TTR{len(twin_reading) + 1:02d}", level=level, char=c, a=side(wa, a), b=side(wb, b), choices=choices, memoryTip=tip))
        print(level, "讀音雙胞胎候選", len(cand))

        cand2 = []
        used_c = {x for p in twin_shape for x in p["pairLabel"].split(" ／ ")}
        for s, cs in homo.items():
            opts = sorted(((c, max(ws, key=lambda x: x[0]["freq"])) for c, ws in cs.items()), key=lambda x: -x[1][0]["freq"])
            for ai in range(len(opts)):
                for bi in range(ai + 1, len(opts)):
                    (ca, wa), (cb, wb) = opts[ai], opts[bi]
                    if cb in variant_chars[ca] or wa[0]["id"] == wb[0]["id"] or ca in wb[0]["han"] or cb in wa[0]["han"]:
                        continue
                    ha, hb = wa[0]["han"], wb[0]["han"]
                    if ha.replace(ca, cb) in headwords or hb.replace(cb, ca) in headwords:
                        continue
                    score = min(wa[0]["freq"], wb[0]["freq"]) + 6 * ((ca in TAIGI_SPECIAL) + (cb in TAIGI_SPECIAL))
                    cand2.append((score, s, ca, cb, wa, wb))
        cand2.sort(key=lambda x: (-x[0], x[1], x[2], x[3]))
        n = 0
        used_s: set[str] = set()
        for _, s, ca, cb, wa, wb in cand2:
            if n >= TWIN:
                break
            if s in used_s or ca in used_c or cb in used_c:
                continue
            base = parse_syl(s)[0]  # type: ignore[index]
            ex = []
            for (x, r), _n in by_base[base].most_common():
                if x in (ca, cb) or x in ex or x in BAD_CHOICE or char_freq[x] < 3 or x in variant_chars[ca] | variant_chars[cb]:
                    continue
                if wa[0]["han"].replace(ca, x) in headwords or wb[0]["han"].replace(cb, x) in headwords:
                    continue
                ex.append(x)
            if len(ex) < 2:
                continue
            used_s.add(s)
            used_c |= {ca, cb}
            n += 1
            blank = lambda x, c: dict(phrase=x[0]["han"].replace(c, "（　）"), tailo=s, answer=c, meaning=x[0]["d"], word=x[0]["han"], entry=x[0])
            choices = [ca, cb] + ex[:2]
            rng.shuffle(choices)
            twin_shape.append(dict(id=f"TSH{len(twin_shape) + 1:02d}", level=level, pairLabel=f"{ca} ／ {cb}", a=blank(wa, ca), b=blank(wb, cb), choices=choices,
                                   memoryTip=f"同樣讀 {s}，「{wa[0]['han']}」寫「{ca}」，「{wb[0]['han']}」寫「{cb}」"))
        print(level, "同音雙胞胎", n, "候選", len(cand2))

    # ───────────── 寫檔 ─────────────
    evidence: dict[str, list[str]] = {}
    counters: collections.Counter[str] = collections.Counter()
    out: dict[str, list[dict]] = {"elementary": [], "junior": []}
    for q in questions:
        w = q.pop("entry")
        q.pop("reading")
        prefix = ("TE" if q["level"] == "elementary" else "TJ") + ("S" if q["type"] == "sound" else "F")
        counters[prefix] += 1
        qid = f"{prefix}{counters[prefix]:03d}"
        row = dict(id=qid, type=q["type"], level=q["level"], category=q["category"], difficulty=q["difficulty"], phrase=q["phrase"], targetChar=q["targetChar"])
        if q["type"] == "sound":
            row["targetIndex"] = q["targetIndex"]
        row |= dict(answer=q["answer"], choices=q["choices"], definition=q["definition"], explanation=q["explanation"])
        if q.get("strokeTip"):
            row["strokeTip"] = q["strokeTip"]
        row |= dict(entryId=w["id"], word=w["han"], wordTailo=w["rom"], source="教育部《臺灣台語常用詞辭典》")
        out[q["level"]].append(row)
        evidence[qid] = [w["id"], by_id[w["id"]]["han_raw"], nfc(by_id[w["id"]]["rom_raw"])]
    for p in twin_reading + twin_shape:
        for side in "ab":
            w = p[side].pop("entry")
            p[side] |= dict(wordTailo=w["rom"], entryId=w["id"])
            evidence[p["id"] + side] = [w["id"], by_id[w["id"]]["han_raw"], nfc(by_id[w["id"]]["rom_raw"])]

    def dump(rows: list[dict]) -> str:
        return "[\n" + "".join("  " + json.dumps(r, ensure_ascii=False) + ",\n" for r in rows) + "]"

    note = "// 由 scripts/build_bank.py 從教育部辭典資料檔產生，請不要手動修改；要換題目請改腳本再重新產生\n"
    write = lambda name, text: (DATA / name).write_text(note + text, encoding="utf-8", newline="\n")
    for level, var in (("elementary", "ELEMENTARY_QUESTIONS"), ("junior", "JUNIOR_QUESTIONS")):
        write(f"{level}Questions.ts", f"import type {{ Question }} from '../types';\n\nexport const {var}: Question[] = {dump(out[level])};\n")
    write("readingTwinPairs.ts", "import type { ReadingTwinPair } from '../types';\n\n/** 同一個字在不同詞裡讀音不同 */\nexport const READING_TWIN_PAIRS: ReadingTwinPair[] = " + dump(twin_reading) + ";\n")
    write("shapeTwinPairs.ts", "import type { ShapeTwinPair } from '../types';\n\n/** 讀音相同、用字不同 */\nexport const SHAPE_TWIN_PAIRS: ShapeTwinPair[] = " + dump(twin_shape) + ";\n")
    ev = "".join(f"  {k}: {json.dumps(v, ensure_ascii=False)},\n" for k, v in evidence.items())
    write("moeEvidence.ts", "/** 每一題在教育部《臺灣台語常用詞辭典》的原始資料：[詞目編號, 漢字原文, 羅馬字原文]，moeAlignment.test.ts 會拿來逐題核對 */\nexport const MOE_EVIDENCE: Record<string, [entryId: string, han: string, tailo: string]> = {\n" + ev + "};\n")
    print("完成", {k: len(v) for k, v in out.items()}, "雙胞胎", len(twin_reading), len(twin_shape), "依據", len(evidence))


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    main(Path(sys.argv[1]))
