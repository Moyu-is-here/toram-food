/**
 * 托蘭料理地址 回報收件匣：收件口（貼到收件匣表格的「擴充功能 → Apps Script」）
 *
 * 只接受帶正確密碼（SECRET）的請求，由 Cloudflare Worker 呼叫；玩家不會直接連到這裡。
 * 設定密碼：Apps Script 左側「專案設定 → 指令碼屬性」新增  SECRET = 一長串隨機文字（跟 Worker 的 APPS_SCRIPT_SECRET 一樣）
 * 部署：右上「部署 → 新增部署作業 → 網頁應用程式」，執行身分「我」，存取權「所有人」，複製網址給 Worker 的 APPS_SCRIPT_URL
 */
const SHEET_NAME = '回報';
const COLS = ['編號', '時間', '來源', '回報類型', '類別', '地址', '等級', '備註', '回報者', '回報次數', '狀態'];

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return out({ ok: false, error: 'bad json' });
  }
  const secret = PropertiesService.getScriptProperties().getProperty('SECRET');
  if (!secret || body.secret !== secret) return out({ ok: false, error: 'forbidden' });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = SpreadsheetApp.getActive().getSheetByName(SHEET_NAME);
    const last = sh.getLastRow();
    const addr = String(body.addr);

    // 同一類型＋類別＋地址還在「待處理」→ 不新增列，回報次數 +1
    if (last >= 2) {
      const start = Math.max(2, last - 299);
      const rows = sh.getRange(start, 1, last - start + 1, COLS.length).getValues();
      for (let i = rows.length - 1; i >= 0; i--) {
        const r = rows[i];
        if (r[3] === body.type && r[4] === body.category && String(r[5]) === addr && r[10] === '待處理') {
          const rowNo = start + i;
          sh.getRange(rowNo, 10).setValue((Number(r[9]) || 1) + 1);
          if (body.note) {
            const note = r[7] ? r[7] + '\n' + body.note : body.note;
            sh.getRange(rowNo, 8).setValue(String(note).slice(0, 1000));
          }
          return out({ ok: true, id: r[0], merged: true });
        }
      }
    }

    const now = new Date();
    const day = Utilities.formatDate(now, 'Asia/Taipei', 'yyyyMMdd');
    let n = 1;
    if (last >= 2) {
      const ids = sh.getRange(2, 1, last - 1, 1).getValues().map((x) => String(x[0]));
      n = ids.filter((id) => id.indexOf('R' + day + '-') === 0).length + 1;
    }
    const id = 'R' + day + '-' + ('00' + n).slice(-3);
    sh.appendRow([
      id,
      Utilities.formatDate(now, 'Asia/Taipei', 'yyyy/MM/dd HH:mm'),
      body.source || '網站',
      body.type,
      body.category,
      "'" + addr,                     // 以文字儲存，避免被當成數字
      body.lv === '' || body.lv == null ? '' : Number(body.lv),
      String(body.note || '').slice(0, 200),
      String(body.reporter || '匿名').slice(0, 32),
      1,
      '待處理',
    ]);
    return out({ ok: true, id: id, merged: false });
  } finally {
    lock.releaseLock();
  }
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
