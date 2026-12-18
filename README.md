# 郭俊良老師 AI 教室（ai.ugm.com.tw）

GitHub Pages 純 HTML 網站：只用 HTML + CSS + 原生 JavaScript，沒有框架、沒有建置步驟。
頁面由 Muse、AGY（Antigravity）、Claude（Claude Code）三個 agent 共同維護。

## 維護規則（agent 必讀）

1. 先讀 `AGENTS.md`
2. 再讀 `skills/pure-html-site/SKILL.md`，照其中的 CRUD 流程與驗證清單做

## 結構

```text
index.html              首頁
pages/                  站內子頁
partials/menu.html      共用選單（只維護這一支，全站同步）
partials/footer.html    共用頁尾
assets/css/site.css     全站樣式
assets/js/include.js    載入選單/頁尾、修正站內連結路徑
assets/images/          圖片
_template.html          新增頁面範本
CNAME                   自訂網域 ai.ugm.com.tw
.nojekyll               純 HTML 直接發布，不經 Jekyll 處理
```

選單項目可混放：站內頁（`data-path`）、外連新分頁（加 `↗`）、外連同分頁（少用）。
本機預覽請用小伺服器（VS Code Live Server 或 `python -m http.server`），
不要雙擊 HTML 開檔，選單會因瀏覽器安全限制載不出來。
