---
name: pure-html-site
description: 維護 GitHub Pages 純 HTML 網站：共用選單只放在 partials/menu.html，站內頁與外連混放，由 Muse、AGY、Claude 等 agent 做頁面 CRUD 時使用。
---

# 純 HTML 網站維護技能（GitHub Pages）

適用對象：Muse、AGY（Antigravity）、Claude（Claude Code），以及任何接手本 repo 的 agent。
三個 agent 規則完全相同，不因工具不同而改變做法。

## 核心原則（不可違反）

1. **純 HTML**：只用 HTML + CSS + 原生 JavaScript。不引入框架（React/Vue 等）、
   不用建置工具（npm build、Webpack 等）、不用 Jekyll 等靜態產生器，
   除非使用者明確要求改變架構。理由：AI 產純 HTML 最快，任何 agent 都能直接改。
2. **檔案放 GitHub，GitHub Pages 發布**。本站是靜態殼，沒有後端、沒有資料庫；
   需要登入/存資料的功能（報名、訂單等）不在本站實作，改用 iframe 嵌入既有系統
   （GAS、PHP 平台）或外連。iframe 嵌入規範見下方「嵌入外部系統」。
3. **選單只有一支**：`partials/menu.html`。任何頁面都不准複製選單內容進去，
   頁面只放載入點，由 `assets/js/include.js` 載入。改選單 = 只改這一支，全站同步。
4. **選單可混放三種連結**：站內頁、外連（新分頁）、外連（同分頁，少用），寫法見下方。
5. **動手前先拉最新版**：多個 agent 共用同一 repo，CRUD 前先 pull / 讀最新檔案，
   不用記憶中的舊內容覆蓋別人剛改的東西。不 force push。

## 目錄結構（固定，不要自創）

```text
index.html                  首頁
pages/                      站內子頁（可再分子資料夾，如 pages/course/）
partials/
  menu.html                 共用選單（唯一維護點）
  footer.html               共用頁尾（唯一維護點）
assets/
  css/site.css              全站樣式（含選單、頁尾）
  js/include.js             載入 menu/footer、修正路徑、標示目前頁
  images/                   圖片（依頁面分子資料夾）
_template.html              新增頁面的範本
AGENTS.md                   所有 agent 的入口規則
skills/pure-html-site/SKILL.md   本技能
```

## 選單 menu.html 寫法（三種連結）

```html
<nav class="site-nav" aria-label="主選單">
  <!-- 1. 站內頁面：用 data-path，路徑從網站根目錄算起，不加開頭斜線 -->
  <a data-path="index.html">首頁</a>
  <a data-path="pages/ai-video.html">AI 影片輕鬆玩</a>

  <!-- 2. 外連，新分頁（預設的外連方式）：加 ↗ 讓使用者知道會離開本站 -->
  <a href="https://example.com/signup" target="_blank" rel="noopener noreferrer">課程報名 ↗</a>

  <!-- 3. 外連，同分頁（只有使用者明確要求時才用） -->
  <a href="https://example.com/">外部網站</a>
</nav>
```

規則：

- 站內連結**只能**用 `data-path`，不要寫 `href="/pages/..."`（GitHub Pages 網址含 repo 名稱，
  開頭斜線會連錯），也不要寫死完整的 `https://使用者.github.io/repo/...` 網址。
  `include.js` 會依目前頁面位置自動算出正確路徑，並把目前頁的選單項加上 `active` class。
- 外連預設新分頁 + `rel="noopener noreferrer"` + 名稱尾端 `↗`。
- 外部網址必須是使用者提供的或查證過的，不准自己猜網址、不准放假連結/placeholder。
- 外連之後改成站內頁時：只改 menu.html 那一行（外連改 data-path），其他頁面不動。

### 兩層選單（下拉子選單）

選單最多兩層，第一層建議不超過 6–7 項；三層以上不要做
（手機難點、學員易迷路），頁面多時用兩層選單＋分類頁卡片。
分組寫法（子選單內一樣混放站內頁與外連）：

```html
<div class="nav-group">
  <button class="nav-group-toggle" type="button" aria-expanded="false">課程 ▾</button>
  <div class="nav-submenu">
    <a data-path="pages/ai-video.html">AI 影片輕鬆玩</a>
    <a data-path="pages/workshop-register-full.html">研習報名</a>
    <a href="https://example.com/" target="_blank" rel="noopener noreferrer">外部資源 ↗</a>
  </div>
</div>
```

電腦版 hover/點擊展開，手機版在漢堡選單內點按手風琴展開；
目前頁在子選單時父層按鈕自動標示 active（site.css + include.js 已支援，
不要自己再寫一套）。

## 每支頁面的固定骨架

新增頁面一律從 `_template.html` 複製，骨架如下（子資料夾頁面路徑加 `../`）：

```html
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>頁面標題｜網站名稱</title>
  <meta name="description" content="一句話說明這一頁">
  <link rel="stylesheet" href="../assets/css/site.css">
</head>
<body>
  <div data-include="menu"></div>

  <main class="page-xxx">
    <!-- 頁面內容 -->
  </main>

  <div data-include="footer"></div>
  <script src="../assets/js/include.js"></script>
</body>
</html>
```

頁面內容規則（AI 產頁面時最容易出錯的地方）：

- AI 產的頁面專屬 CSS 必須限定在該頁的 class 底下（如 `.page-xxx h2 { ... }`），
  不准用裸的 `body`、`nav`、`a`、`*` 選擇器去改全站樣式，避免弄壞共用選單。
- 字體大、清楚，手機好讀；學員多是零基礎與長輩，內文至少 18px。
- 圖片壓成輕量 JPEG（寬約 640px、單張小於 100 KB 為原則），放 `assets/images/`。
- YouTube 影片（含 Shorts）一律官方 iframe 嵌入
  `https://www.youtube.com/embed/影片ID?rel=0`，禁止把影片轉 Base64 塞進 `<video>`、
  禁止下載影片檔嵌進頁面。iframe 必加
  `referrerpolicy="strict-origin-when-cross-origin"`、
  `allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"`、
  `allowfullscreen`、`loading="lazy"`；直式 Shorts 用 9:16 容器、橫式用 16:9 容器，
  iframe 寬高 100%、border 0；下方保留「在 YouTube 開啟 ↗」外部連結。
  本地/Muse 預覽播不了（錯誤 153）是正常的，部署到 GitHub Pages 後可播，不要因此改做法。

## 嵌入外部系統（iframe 嵌 GAS 等）

- 靜態頁面可用 iframe 嵌 GAS Web App（報名、訂單），訪客看起來是同一個網站，
  資料仍存在 GAS 那邊。GAS 端 doGet 必須加
  `setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)` 才嵌得進來。
- iframe 內的外連用 `target="_top"` 跳出整個頁面；社群 App 內建瀏覽器
  （FB/LINE）常擋 `_blank` 彈窗，`_top` 較可靠。這是自架頁面勝過
  Google Sites 嵌入沙箱的地方（Sites 嵌入內容的外連常被擋）。
  本站 iframe 不要加 sandbox 屬性，否則又把外連擋回去。
- 免登入的公開表單最適合 iframe；需要 Google/LINE 登入的流程，
  登入按鈕用 `target="_top"` 跳出去登入，避免 iframe 內被第三方 cookie 擋。
- iframe 高度固定（依表單長度調整）或由 GAS 用 postMessage 回報高度；
  下方保留「無法顯示？點此開啟」備援連結（target="_top"）。
- ALLOWALL 代表任何網站都能嵌：公開表單可以，管理頁面不要放行。
- 兩種嵌法：(1) 區塊嵌入：頁面有標題說明，iframe 固定高度放中間，
  下方接頁尾；(2) 整頁嵌入（比照 Google Sites 整頁嵌入）：選單以下
  全部給 iframe（body flex column + height:100dvh，main flex:1），
  不放標題與頁尾，表單在 iframe 內捲動。系統型頁面（報名、訂單、
  打卡）適合整頁嵌入；需要先說明再填的表單適合區塊嵌入。

## include.js 的職責（不要隨意改行為）

1. 依自己的 script 路徑推算網站根目錄（相容 GitHub Pages 的 repo 名稱前綴與子資料夾頁面）。
2. fetch `partials/menu.html`、`partials/footer.html` 塞進 `[data-include]` 載入點。
3. 把選單中所有 `data-path` 轉成正確的相對連結；目前頁對應的選單項加 `active`。
4. 手機版選單開合（漢堡按鈕）。
5. 載入失敗時顯示簡單提示與回首頁連結，不要讓頁面看起來壞掉。

注意：fetch 載入在本機雙擊開啟 HTML（file://）時會被瀏覽器擋下，選單出不來是正常現象。
預覽要用本機小伺服器（VS Code Live Server、`python -m http.server`）或直接看 GitHub Pages 網址。
不要為了 file:// 能開就把選單複製回每一頁。

## CRUD 標準流程

### 新增頁面（Create）
1. 先 pull 最新版，確認 menu.html 現況與是否已有同名頁面。
2. 複製 `_template.html` 到正確位置；檔名用英文小寫加連字號（如 `pages/ai-video.html`），
   不用中文檔名、不用空格。
3. 填內容，遵守上方頁面規則。
4. 在 `partials/menu.html` 適當位置加一行（站內用 data-path）。
5. 驗證（見下）後回報。

### 查詢（Read）
- 找頁面先看 menu.html（全站地圖）與 `pages/` 目錄，不要憑記憶猜檔名。

### 修改頁面（Update）
- 只改該頁內容；改選單名稱/順序/連結只改 menu.html；改全站顏色字體只改 site.css。
- 不要順手重寫沒被要求改的頁面。

### 刪除頁面（Delete）
1. 刪除前先跟使用者確認（刪檔不可逆）。
2. 刪 HTML 檔 + 從 menu.html 移除該行 + 全 repo 搜尋是否還有其他頁面連到它，一併處理。
3. 該頁專屬圖片一併評估是否刪除。

### 改檔名/搬位置
- 改名後同步更新 menu.html 與所有連到它的站內連結（搜尋舊檔名確認零殘留）。

## 驗證清單（每次 CRUD 後必做）

- [ ] 用 http 方式預覽（本機伺服器或 GitHub Pages），不是 file://
- [ ] 首頁與至少一支子資料夾頁面，選單都有載入、目前頁有 active 標示
- [ ] 新增/修改的站內連結點得通；外連是新分頁且網址正確
- [ ] 手機寬度下選單可開合、文字不溢出
- [ ] 沒有把選單內容複製進任何頁面；沒有開頭斜線的站內連結；沒有假連結

## Git 與回報

- 一個任務一個 commit，訊息寫清楚做了什麼（如 `新增 AI 影片課程頁並加入選單`）。
- 推送方式（直接推 main 或開 PR）依使用者當次指示；沒指示就先回報改了什麼再問。
- 回報格式：改了哪些檔案、選單有無變動、預覽網址或路徑、驗證結果。
  不要只說「完成了」。

## 自訂網域（申請與設定）

- 網域在註冊商購買（一年一租、注意續約價、開自動續約與兩步驟驗證）；
  沒買網域用 github.io 網址即可，功能不受影響。
- 子網域（推薦）：DNS 加 CNAME，名稱=子網域名，值=「帳號.github.io」。
- 根網域：DNS 加四筆 A 紀錄 185.199.108.153／185.199.109.153／
  185.199.110.153／185.199.111.153，再加 www 的 CNAME 指向帳號.github.io。
- 順序：先在 repo Settings → Pages → Custom domain 填網域 Save
  （GitHub 自動產生 repo 根目錄 CNAME 檔，不要手刪），再改 DNS；
  等 DNS 檢查通過（傳播最長 24 小時）與憑證發下後勾 Enforce HTTPS。
- 不要動既有 MX 等紀錄、不要用 *.萬用字元紀錄。
- 卡關判讀：憑證錯誤=綁定未完成；轉到帳號既有個人站底下 404=
  本 repo 尚未宣告自己的 Custom domain。

## 複製到新專案／打包成 zip（比照辦理）

這套骨架可整包複製給其他專案：開新 repo（Public）→ 解壓範本包 → 改專案專屬檔 →
推上 GitHub → Settings → Pages 啟用（main / root）→ 綁自訂網域（若有）→ 驗證選單與外連。

打包時依「適合打包性」分三類處理，不可整包原樣複製：

### 1. 直接打包（通用，不用改）
- `AGENTS.md`、`CLAUDE.md`、`GEMINI.md`、`skills/pure-html-site/SKILL.md`（agent 規則）
- `assets/js/include.js`、`assets/css/site.css`（機制與基本樣式，顏色可再調）
- `_template.html`、`.nojekyll`（空檔，確保純 HTML 直接發布）

### 2. 打包但必須改成範例值（專案專屬）
- `CNAME`：**最容易出錯**。它綁的是原專案網域，原樣複製會讓新站搶舊站網域。
  範本包只放 `CNAME.example`；新專案有自訂網域才改名為 `CNAME` 並填自己的網域，
  用 github.io 預設網址就不要有 CNAME 檔。
- `partials/menu.html`、`partials/footer.html`：網站名稱、選單項目、LINE/外連、頁腳品牌，
  範本中一律用「你的網站名稱」「@your-line-id」等範例值。
- `index.html`、`pages/*.html`：標題、內文、圖片、電話、地址、帳號等內容全部範例化。
- `README.md`：改成新專案名稱與網址。

### 3. 不可打包
- `.git/`、同步紀錄（`*.muse-github-snapshot-sync.json`）、暫存檔、編輯器設定
- 密碼、API 金鑰、學員個資、未公開資料（repo 是 Public，放了等於公開）
- 原專案專屬圖片與大檔案（新專案自己放 `assets/images/`）

打包完成後檢查：全包搜尋原專案的網域、LINE ID、品牌名、電話，確認零殘留；
解壓到新資料夾用 http 預覽，選單、子頁、active 標示都正常，才算範本可用。
