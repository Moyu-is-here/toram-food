# 托蘭料理地址表網站

把「托蘭異世錄 料理地址表Food Buff」（Google 表格）做成網站，可以搜尋、篩選、點地址複製，並讓玩家回報地址。

## 檔案
| 位置 | 用途 |
|---|---|
| `index.html`、`app.js`、`style.css` | 網站本體（純前端，放 GitHub Pages） |
| `config.js` | 回報用的 Worker 網址、Turnstile Site Key（都還沒填＝回報功能測試模式） |
| `data/food.json` | 從表格轉出來的資料，網站和回報檢查都讀它 |
| `scripts/build_food_json.py` | 表格 → food.json 的轉換程式（讀字色：紅＝冰箱常駐、灰底＝不常煮、(lv.9)＝等級） |
| `_workflow/update-data.yml` | GitHub Actions：每小時自動更新 food.json（要放到 `.github/workflows/`，見下方） |
| `worker/` | Cloudflare Worker：接收回報、人機驗證、限制頻率、檢查規則 |
| `apps-script/收件口.gs` | 貼到「回報收件匣」表格的 Apps Script，負責寫入收件匣 |

## 本機預覽
在這個資料夾開終端機：`python -m http.server`，瀏覽器開 http://localhost:8000

## 上線步驟
1. **GitHub**：建立公開 repo `toram-food`，上傳整個資料夾。
2. **自動更新**：在 repo 裡建立 `.github/workflows/update-data.yml`，內容複製 `_workflow/update-data.yml`。
   到 Settings → Actions → General → Workflow permissions 選「Read and write permissions」。
3. **GitHub Pages**：Settings → Pages → Branch 選 `main` / root。網址會是 `https://moyu-is-here.github.io/toram-food/`。
4. **回報功能**（之後再做）：
   - 收件匣表格 → 擴充功能 → Apps Script，貼上 `apps-script/收件口.gs`，在「專案設定 → 指令碼屬性」加 `SECRET`，部署成網頁應用程式（執行身分：我；存取：所有人）。
   - Cloudflare：Turnstile 建一個網站（網域填 `moyu-is-here.github.io`），拿到 Site Key／Secret Key。
   - Cloudflare Worker：上傳 `worker/`，設定加密變數 `TURNSTILE_SECRET`、`APPS_SCRIPT_URL`、`APPS_SCRIPT_SECRET`。
   - `config.js` 填入 Worker 網址和 Turnstile Site Key。

## 回報規則（網站、Worker、DC 機器人共用）
- 回報類型：新增地址／地址失效／等級變動
- 新增地址：表上不能已有；對屬增傷收 Lv8～10，其他只收 Lv10
- 地址失效：表上必須已有；備註必填原因
- 等級變動：只限對屬增傷、表上必須已有、新等級比目前高（最高 10）
- 備註 ≤200 字、不收網址；回報者 ≤32 字，預設匿名
- 地址主人要移除地址：不走回報，直接聯絡維護人員
規則程式在 `worker/src/validate.js`。

## 版權聲明
本站為玩家自製的非官方工具，與 ASOBIMO, Inc. 無關，未經官方授權或背書。《托蘭異世錄 Toram Online》及相關名稱、商標與遊戲內容的權利皆屬於 ASOBIMO, Inc.。
本站不使用任何遊戲圖片或素材；料理地址為玩家公開分享的資訊（感謝 Toram Xensei Discord server、X「トーラム料理番地案内所」、らんなび 料理檢索），僅供參考，不保證正確或持續有效。本站免費、不營利。
若權利人認為內容有任何不妥，請聯絡：Discord moyu_is_here／QQ 1580374723／X @Moyu_Toram，我們會盡快處理。

製作：剎那 SETSUNA
