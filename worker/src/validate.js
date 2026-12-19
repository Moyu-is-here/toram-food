// 回報規則（網站前端、Worker、DC 機器人都應該用同一套）
export const TYPES = ["新增地址", "地址失效", "等級變動"];
const URL_LIKE = /(https?:|www\.|\.(com|net|org|io|cc|tw|cn|jp|gg|me|xyz)\b|discord\.gg)/i;

export function validateReport(b, food) {
  const err = (e) => ({ ok: false, error: e });
  const type = String(b.type || "");
  const catName = String(b.category || "");
  const addr = String(b.addr || "").trim();
  const note = String(b.note || "").trim();
  const reporter = String(b.reporter || "").trim();
  if (!TYPES.includes(type)) return err("回報類型不正確");
  const cat = (food.categories || []).find((c) => c.zh === catName);
  if (!cat) return err("類別不正確");
  if (!/^\d{7,9}$/.test(addr)) return err("地址要是 7～9 位數字");
  if (note.length > 200) return err("備註最多 200 字");
  if (URL_LIKE.test(note) || URL_LIKE.test(reporter)) return err("備註和回報者不能包含網址");
  if (reporter.length > 32) return err("回報者名稱最多 32 字");
  const existing = cat.addresses.find((a) => a.addr === addr);
  let lv = "";
  if (type === "新增地址") {
    if (existing) return err("這個地址已經在表上了");
    lv = Number(b.lv);
    const allowed = cat.element ? [8, 9, 10] : [10];
    if (!allowed.includes(lv)) return err(cat.element ? "對屬增傷只收 8～10 級" : "這個類別只收 10 級");
  } else if (type === "地址失效") {
    if (!existing) return err("這個地址不在表上");
    if (!note) return err("請在備註寫失效原因");
  } else if (type === "等級變動") {
    if (!cat.element) return err("等級變動只限對屬增傷");
    if (!existing) return err("這個地址不在表上");
    lv = Number(b.lv);
    if (!(lv > existing.lv && lv <= 10)) return err(`新等級要比目前的 Lv${existing.lv} 高，最高 10`);
  }
  return { ok: true, report: { type, category: cat.zh, addr, lv, note, reporter: reporter || "匿名" } };
}
