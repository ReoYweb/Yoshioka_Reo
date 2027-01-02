// 読み込みが終わってから、ページ内リンクをなめらかに動かす
window.addEventListener("load", () => {
  setTimeout(() => document.documentElement.classList.add("is-loaded"), 300);
});

// 目次: 今読んでいる項目を目立たせる（PCだけ）
(() => {
  const links = [...document.querySelectorAll(".toc a")];
  const chapters = links.map((link) => document.querySelector(link.hash));
  const isPc = window.matchMedia("(min-width: 768px)");
  let waiting = false;

  const update = () => {
    waiting = false;
    let current = -1;
    if (isPc.matches) {
      // 画面の上から3分の1を通り過ぎた、いちばん下の章を「今読んでいる項目」とする
      const line = window.innerHeight / 3;
      current = 0;
      chapters.forEach((chapter, i) => {
        if (chapter.getBoundingClientRect().top <= line) current = i;
      });
      // ページの一番下まで来たら、最後の章にする
      const page = document.documentElement;
      if (window.scrollY + window.innerHeight >= page.scrollHeight - 2) current = links.length - 1;
    }
    links.forEach((link, i) => {
      if (i === current) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };

  const request = () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(update);
  };

  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  update();
})();

// アプリ画面: 横に動かせるときだけ、キーボードの矢印キーでも動かせるようにする
(() => {
  const scrollers = document.querySelectorAll("[data-screens]");

  const update = () => {
    scrollers.forEach((el) => {
      const scrollable = getComputedStyle(el).overflowX === "auto" && el.scrollWidth > el.clientWidth;
      if (scrollable) {
        el.tabIndex = 0;
        el.setAttribute("role", "region");
      } else {
        el.removeAttribute("tabindex");
        el.setAttribute("role", "group");
      }
    });
  };

  window.addEventListener("resize", update);
  window.addEventListener("load", update);
  update();
})();
