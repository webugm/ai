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
2. **檔案放 GitHub，GitHub Pages 發布**。沒有後端、沒有資料庫；
   需要登入/存資料的功能（報名、訂單等）一律外連到既有系統（GAS、PHP 平台），不在本站實作。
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
