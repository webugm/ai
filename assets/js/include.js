// 載入共用選單與頁尾：partials/menu.html、partials/footer.html
// 選單只維護一支，每支頁面放 <div data-include="menu"></div> 即可。
(function () {
  var script = document.currentScript;
  // 本檔位置：assets/js/include.js → 往上兩層是網站根目錄
  // 相容 GitHub Pages 專案網址（/repo名/）與自訂網域（/）兩種情況
  var root = new URL("../../", script.src);

  function normalize(pathname) {
    // /index.html 與 / 視為同一頁
    return pathname.replace(/index\.html$/, "");
  }

  function setupMenu(container) {
    // 站內連結：data-path 從網站根目錄算起，轉成正確網址
    var links = container.querySelectorAll("a[data-path]");
    links.forEach(function (a) {
      var url = new URL(a.getAttribute("data-path"), root);
      a.href = url.href;
      if (normalize(url.pathname) === normalize(location.pathname)) {
        a.classList.add("active");
        a.setAttribute("aria-current", "page");
        // 目前頁在子選單裡時，父層分組按鈕也標示
        var group = a.closest(".nav-group");
        if (group) {
          var gt = group.querySelector(".nav-group-toggle");
          if (gt) gt.classList.add("active");
        }
      }
    });
    // 兩層選單：分組按鈕點按展開/收合（手機手風琴；電腦版另有 hover）
    container.querySelectorAll(".nav-group-toggle").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var group = btn.closest(".nav-group");
        var willOpen = !group.classList.contains("open");
        container.querySelectorAll(".nav-group.open").forEach(function (g) {
          g.classList.remove("open");
          var b = g.querySelector(".nav-group-toggle");
          if (b) b.setAttribute("aria-expanded", "false");
        });
        if (willOpen) {
          group.classList.add("open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
    // 手機版選單開合
    var toggle = container.querySelector(".nav-toggle");
    var nav = container.querySelector(".site-nav");
    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var open = nav.classList.toggle("open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.setAttribute("aria-label", open ? "關閉選單" : "開啟選單");
      });
    }
  }

  function load(name) {
    var el = document.querySelector('[data-include="' + name + '"]');
    if (!el) return;
    fetch(new URL("partials/" + name + ".html", root), { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error(res.status);
        return res.text();
      })
      .then(function (html) {
        el.innerHTML = html;
        if (name === "menu") setupMenu(el);
      })
      .catch(function () {
        // 載入失敗（例如本機 file:// 直接開檔）時的保底
        el.innerHTML =
          '<p class="include-fallback">選單載入中斷，<a href="' +
          root.href +
          '">點此回首頁</a></p>';
      });
  }

  load("menu");
  load("footer");
})();
