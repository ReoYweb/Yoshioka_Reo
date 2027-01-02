// スクロールして見える位置に来たものを、FVと同じ速さでせり上げる（1回だけ）
// data-reveal="rise": 見出し。下の線からせり上がる
// data-reveal="up":   画像・文章・一覧。少しだけ下から、ふわっと上がる
// data-reveal-after="セレクタ": そのセレクタのものが出たあとに出す
// data-talk: 中の文章を、話しているように1文字ずつ出す（data-reveal の中に置く）
(() => {
  const root = document.documentElement;
  if (!root.classList.contains("will-reveal")) return;

  const RISE = { duration: 1100, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" };
  const EACH = 80; // 同時に見えたものを、上から順にずらす間隔
  const NEXT = 900; // data-reveal-after で、前のものが出てから次を出すまでの間
  const AFTER_HERO = 1500; // FVのコピーが出そろうまで
  const TALK = { wait: 500, each: 55, comma: 300, fade: 80 }; // 話し始めるまで / 1文字 / 「、」のあとの間 / 1文字が出る速さ

  // 動かした分だけ下を切り取ると、元の場所の下の線から出てくるように見える
  const FRAMES = {
    rise: [
      { transform: "translateY(100%)", clipPath: "inset(-0.2em -0.2em 100% -0.2em)" },
      { transform: "none", clipPath: "inset(-0.2em)" },
    ],
    up: [
      { transform: "translateY(16px)", opacity: 0 },
      { transform: "none", opacity: 1 },
    ],
  };

  // 文字の場所は先に取ってあるので、話している途中で吹き出しの大きさや改行は変わらない
  const talk = (element, delay) => {
    const original = [...element.childNodes].map((node) => node.cloneNode(true));
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode);

    let time = delay + TALK.wait;
    let last;
    texts.forEach((text) => {
      const letters = [...text.data].map((letter) => {
        const span = document.createElement("span");
        span.textContent = letter;
        return span;
      });
      text.replaceWith(...letters);
      letters.forEach((span) => {
        last = span.animate({ opacity: [0, 1] }, { duration: TALK.fade, delay: time, fill: "backwards" });
        time += TALK.each + (span.textContent === "、" ? TALK.comma : 0);
      });
    });
    // 話し終えたら、元の文章に戻す
    if (last) last.onfinish = () => element.replaceChildren(...original);
  };

  const reveal = (element, delay) => {
    element.animate(FRAMES[element.dataset.reveal], { ...RISE, delay });
    element.removeAttribute("data-reveal");
    element.querySelectorAll("[data-talk]").forEach((text) => talk(text, delay));
  };

  const observer = new IntersectionObserver(
    (entries) => {
      let order = 0;
      entries.forEach(({ target, isIntersecting, boundingClientRect }) => {
        if (isIntersecting) {
          reveal(target, EACH * Math.min(order++, 6));
        } else if (boundingClientRect.bottom < 0) {
          // 途中から開いたときなど、もう通りすぎたものは動かさずに出しておく
          target.removeAttribute("data-reveal");
        } else {
          return;
        }
        observer.unobserve(target);
        // このあとに出すものは、ここから見張り始める
        document.querySelectorAll("[data-reveal-after]").forEach((next) => {
          if (!target.matches(next.dataset.revealAfter)) return;
          setTimeout(() => observer.observe(next), isIntersecting ? NEXT : 0);
        });
      });
    },
    { rootMargin: "0px 0px -80px 0px" }
  );

  let started = false;
  const observe = () => {
    if (started) return;
    started = true;
    document.querySelectorAll("[data-reveal]:not([data-reveal-after])").forEach((element) => observer.observe(element));
  };

  // 画面が縦に長いとMessageも最初から見えるので、FVのあとに出す。スクロールしたらすぐ始める
  const begin = () => {
    if (window.scrollY > 0 || location.hash === "#works") {
      observe();
      return;
    }
    setTimeout(observe, AFTER_HERO);
    window.addEventListener("scroll", observe, { once: true, passive: true });
  };

  if (root.classList.contains("is-loading")) {
    document.addEventListener("loader:done", begin, { once: true });
    setTimeout(observe, 11000); // ローディングが動かなかったときの備え
  } else {
    begin();
  }
})();
