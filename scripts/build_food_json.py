# -*- coding: utf-8 -*-
"""
把「托蘭異世錄 料理地址表Food Buff」轉成 data/food.json（網站與回報檢查用）。

讀法（跟產圖程式一致）：
  紅字 = 冰箱常駐、灰底 = 不常煮、文字裡的 (lv.9) = 等級，沒寫 = Lv10
  B 欄類別名稱的字色 = 分組顏色
用法：
  python scripts/build_food_json.py            下載最新表格再轉換
  python scripts/build_food_json.py 檔名.xlsx   用本機檔案轉換
"""
import json
import re
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

import openpyxl

SHEET_ID = "19PP5EDQCUEXAHGPn_VQEm0bJ1xDj_F5_RUQwy0xBd_o"
SHEET_URL = f"https://docs.google.com/spreadsheets/d/{SHEET_ID}/edit"
EXPORT_URL = f"https://docs.google.com/spreadsheets/d/{SHEET_ID}/export?format=xlsx"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "food.json"

# 類別英文全名（表格裡括號是縮寫）
EN_FULL = {
    "暴擊率": "Critical Rate", "攻擊MP回復": "Attack MP Recovery", "MP上限": "Max MP", "武器ATK": "Weapon ATK",
    "減仇": "Aggro -", "增仇": "Aggro +", "HP上限": "Max HP", "物理抗性": "Physical Resistance",
    "魔法抗性": "Magic Resistance", "STR": "STR", "INT": "INT", "VIT": "VIT", "AGI": "AGI", "DEX": "DEX",
    "對光增傷": "Damage to Light", "對暗增傷": "Damage to Dark", "對無增傷": "Damage to Neutral",
    "對火增傷": "Damage to Fire", "對地增傷": "Damage to Earth", "對風增傷": "Damage to Wind",
    "對水增傷": "Damage to Water", "百分比屏障": "Fractional Barrier", "ATK": "ATK", "MATK": "MATK",
    "對暗抗性": "Dark Resistance", "對光抗性": "Light Resistance", "對地抗性": "Earth Resistance",
    "迴避": "Flee", "命中": "Accuracy",
}
ADDR = re.compile(r"^\s*(\d{6,9})(?:\.0)?\s*(?:[（(]\s*[lL][vV]\.?\s*(\d{1,2})\s*[)）])?\s*$")


def rgb(color):
    return str(color.rgb).upper()[-6:] if color is not None and color.type == "rgb" else None


def text(v):
    if v is None:
        return ""
    if isinstance(v, float) and v.is_integer():
        return str(int(v))
    return str(v).strip()


def split_label(label):
    m = re.match(r"^(.+?)\s*[（(](.+)[)）]\s*$", label)
    return (m.group(1).strip(), m.group(2).strip()) if m else (label.strip(), "")


def convert(xlsx):
    ws = openpyxl.load_workbook(xlsx).worksheets[0]
    cats, texts = [], []
    for r in range(1, ws.max_row + 1):
        label_cell = ws.cell(r, 2)
        label = text(label_cell.value)
        if label:
            texts.append(label)
        zh, abbr = split_label(label)
        if zh not in EN_FULL:
            continue
        addrs = []
        for c in range(3, ws.max_column + 1):
            cell = ws.cell(r, c)
            m = ADDR.match(text(cell.value))
            if not m:
                continue
            fill = rgb(cell.fill.fgColor) if cell.fill and cell.fill.fill_type else None
            addrs.append({
                "addr": m.group(1),
                "lv": int(m.group(2) or 10),
                "fridge": rgb(cell.font.color if cell.font else None) == "FF0000",
                "rare": fill == "EFEFEF",
            })
        cats.append({
            "zh": zh, "abbr": abbr or zh, "en": EN_FULL[zh],
            "color": "#" + (rgb(label_cell.font.color if label_cell.font else None) or "666666"),
            "element": zh.startswith("對") and zh.endswith("增傷"),
            "addresses": addrs,
        })
    for row in ws.iter_rows(min_row=1, max_row=min(ws.max_row, 80)):
        for c in row:
            t = text(c.value)
            if t and c.column > 2:
                texts.append(t)
    updated = ""
    for t in texts:
        m = re.search(r"(?:上次更新|Last Update).*?(\d{4})[/\-.](\d{1,2})[/\-.](\d{1,2})", t, re.S)
        if m:
            updated = f"{m.group(1)}-{int(m.group(2)):02d}-{int(m.group(3)):02d}"
    maint = next((re.sub(r"^維護人員\s*[：:]\s*", "", t) for t in texts if t.startswith("維護人員")), "")
    return {
        "updated": updated,
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "sheet_url": SHEET_URL,
        "maintainers": maint,
        "categories": cats,
    }


def main():
    if len(sys.argv) > 1:
        xlsx = Path(sys.argv[1])
    else:
        xlsx = ROOT / "food.xlsx"
        urllib.request.urlretrieve(EXPORT_URL, xlsx)
    data = convert(xlsx)
    if not any(c["addresses"] for c in data["categories"]):
        sys.exit("讀不到任何地址，表格格式可能變了，不覆蓋舊資料。")
    OUT.parent.mkdir(exist_ok=True)
    old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    if {k: v for k, v in old.items() if k != "generated_at"} == {k: v for k, v in data.items() if k != "generated_at"}:
        print("資料沒有變化。")
        return
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    n = sum(len(c["addresses"]) for c in data["categories"])
    print(f"已更新 {OUT.name}：{len(data['categories'])} 類、{n} 個地址（表格更新日 {data['updated']}）")


if __name__ == "__main__":
    main()
