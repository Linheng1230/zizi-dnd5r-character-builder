# 旅人手帳
子子的獨立繁中 D&D 角色工具。公開工作版目前為單職戰士。程式以新 Git 歷史建立。

## 開發與驗證
Node 22+。執行 npm ci、npm run build、npm test。使用靜態 HTTP 伺服器開啟 site/。瀏覽器驗收使用 node tests/browser-check.mjs <測試站網址>，需本機 Chrome。main 由 GitHub Actions 編譯、測試、部署到獨立 Pages。

## 架構
靜態 TypeScript 與瀏覽器原生表單，免執行期框架依賴。IndexedDB heroes 保存每個角色的輸入與消耗狀態。src/engine.ts 推導角色卡數值；匯出從相同角色物件序列化。JSON 匯入一律配發新識別碼。未提供雲端身分、遠端角色讀取或 GM 功能。

## 功能與來源盤點
舊站 README 列出的雙版本、中文 PDF、舊檔相容、特性解析、魔法物品與生物資料，轉為功能需求。新站現況依序為部分雙版戰士計算、瀏覽器列印、單職戰士部分遷移、尚缺完整特性／物品／生物資料。舊站實際全流程尚待比對。

## 公開資料准入
|來源|用途|可否發佈|
|---|---|---|
|SRD 5.1／5.2.1，Wizards of the Coast|依版本轉成公式與繁中摘要|CC BY 4.0，於 site/sources.html 保留來源、授權及改寫說明|
|新專案自寫程式、樣式|站台|本專案發佈，未另授權第三人使用|
|原站程式、圖片、規則表及不明譯文|僅盤點需求|排除|
|使用者角色 JSON／擴充資料|玩家本機|不加入儲存庫或公開部署|
|TypeScript 與 Playwright|開發與測試|不打包至前端；保留套件授權|

新增公開規則需記錄版本、文件章節、翻譯／改寫、權利及署名；無法確定者留在部署目錄外。戰士現有公式對應兩版 Fighter 的 Hit Points、Second Wind、Action Surge、Proficiency Bonus；防禦對應 Armor／Armor Class。
