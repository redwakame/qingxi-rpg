"""Build the initial roster from the design tables."""
import csv
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
DESIGN = HERE.parents[2] / 'design'


def rows(table):
    with (DESIGN / (table + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        yield from list(csv.reader(f))[1:]


# Each group gives a map suffix and the keywords for its starting positions.
RULES = {
    '01': '03灶間 02客棧 05鐵 04埠|碼頭|河岸 m茶攤 01長街|橋頭|柳岸',
    '02': '04水潭 01林口',
    '03': '04喜堂 03紙庫 01驛 a轎行|繡棚 02花樹|村口',
    '04': '02船|引港|碼頭 c堤 b貨架|街口 a市',
    '05': '03渡口 01灶|食攤 b避雨 a田埂|村井|學堂|縫補',
    '06': '02診 03藥廊 01藥田|晾架 b房門 a攤|谷口',
    '07': '04寨門|關口 02銀|茶棚 01溪橋 a染坊|院門 03鼓',
    '08': '04牢房|獄署 03輜重 06關樓 b各家|醫棚 c軍灶 a馬棚|驛站 02關街|關下',
    '09': '02學堂 03果 01攤位|燈市',
    '10': '01外道 02爐 05兵器|木架',
    '11': '06棚 03橋頭 01水市|岸梯',
    '12': '12巷 02燈|看臺 13灶 07渠 10牆 11觀星 04御座|堂側|候傳 09分水 01工棚 05側廊 b橋頭 a攤|市|坊門',
    '13': '02櫃 a驛 03岸|柳',
    '14': '08船匠 03船棚 01分水 04背風 05戲棚 06粥',
}

regions = {}
scenes = {}
for code, area, *_ in rows('Maps'):
    regions[area] = code[:2]
    scenes[code] = code
for group in json.loads((HERE.parent / 'outdoor.json').read_text()):
    for code in group:
        if code[3].isalpha():
            scenes[code[:4]] = code[:4]


def location(area, home):
    region = regions[area]
    if area == '青溪鎮' and home == '水潭':
        return '02-04'
    for rule in RULES[region].split():
        size = 2 if rule[0].isdigit() else 1
        if any(key in home for key in rule[size:].split('|')):
            return scenes[region + '-' + rule[:size]]
    raise ValueError((area, home))


residents = {}
for idx, row in enumerate(rows('NPC')):
    uid, area, name, *_, mode, home, to, when = row
    residents.setdefault(location(area, home), []).append(
        dict(id=uid, name=name, home=home, mode=mode, to=to, when=when, idx=idx)
    )

people = [person for group in residents.values() for person in group]
assert len(people) == len({p['id'] for p in people}) == 480
assert sorted(p['idx'] for p in people) == list(range(480))
data = json.dumps(residents, ensure_ascii=False, sort_keys=True, separators=(',', ':'))
(HERE / 'people.js').write_text('const Residents=' + data + ';\n', encoding='utf-8')
print(len(people), 'residents in', len(residents), 'scenes')
