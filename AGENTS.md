# AGENTS.md — 所有 agent 的入口規則

本 repo 是 GitHub Pages 純 HTML 網站，由 Muse、AGY（Antigravity）、Claude（Claude Code）
三個 agent 共同維護，規則完全相同。

## 動手前必讀

做任何頁面新增、修改、刪除、選單調整之前，先完整讀
`skills/pure-html-site/SKILL.md`，並照其中的 CRUD 流程與驗證清單執行。

## 不可違反的六條

1. 純 HTML + CSS + 原生 JavaScript；不用框架、不用建置工具、不用 Jekyll，
   除非使用者明確要求改變架構。
2. 選單只有一支 `partials/menu.html`；任何頁面都不准複製選單內容，
   頁面只放 `<div data-include="menu"></div>` 載入點。
3. 站內連結在選單中用 `data-path="pages/xxx.html"`（不加開頭斜線、不寫死 github.io 網址）；
   外連預設新分頁 `target="_blank" rel="noopener noreferrer"`，名稱尾端加 `↗`。
4. 多 agent 共用 repo：動手前先 pull 最新版，不覆蓋別人剛改的內容，不 force push；
   刪檔前先跟使用者確認。
5. 每次 CRUD 後照技能的驗證清單檢查（http 預覽、選單載入、連結、手機寬度），
   回報改了哪些檔案與驗證結果，不要只說「完成了」。
6. 登入/存資料功能（報名、訂單等）用 iframe 嵌入外部系統（GAS 等），
   分區塊嵌入與整頁嵌入兩種；GAS 端需 ALLOWALL、iframe 內外連用
   target="_top"、不加 sandbox。細節見技能「嵌入外部系統」章節。
