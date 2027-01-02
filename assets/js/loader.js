// トップのローディング
// 1. Rのロゴが下から波のように塗られる → 2. 名前がFVと同じ動きでせり上がる → 3. 消えてFVの動きが始まる
(() => {
  const root = document.documentElement;
  const loader = document.querySelector(".loader");
  if (!loader) return;
  if (!root.classList.contains("is-loading")) {
    loader.remove();
    return;
  }

  const EASE_OUT = "cubic-bezier(0.215, 0.61, 0.355, 1)";
  // せり上がる動き。FVのコピー（top.css の --rise）と同じ速さにそろえる
  const RISE = { duration: 1100, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "both" };
  const RISE_EACH = 120; // 次の語が出るまで
  const WAVE = 1100; // 波で塗る時間
  const TEXT_START = 1200; // ロゴが左へ寄り、文字の場所が広がる
  const WORD_START = 1300; // 1語目がせり上がりはじめる
  const HOLD = 400; // 全部出てから消えるまで
  const FADE = 500; // 消える時間

  const fill = loader.querySelector(".loader__fill");
  const text = loader.querySelector(".loader__text");

  const rise = (element, delay) =>
    element.animate([{ transform: "translateY(130%)" }, { transform: "none" }], { ...RISE, delay });

  const paintWave = () => {
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(Math.max(now - start, 0) / WAVE, 1);
      const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      const base = 110 - 120 * eased;
      const amp = 12 * Math.sin(t * Math.PI);
      const high = `${base + amp}%`;
      const low = `${base - amp}%`;
      fill.style.clipPath =
        t < 1
          ? `polygon(0% 100%, 100% 100%, 100% ${high}, 75% ${low}, 50% ${high}, 25% ${low}, 0% ${high})`
          : "none";
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const leave = () => {
    loader.classList.add("is-leaving");
    // 消えきるまで、FVの動きは始まる前の状態で待たせる
    root.classList.add("is-covered");
    root.classList.remove("is-loading");
    loader
      .animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE, easing: EASE_OUT, fill: "forwards" })
      .finished.then(() => {
        loader.remove();
        root.classList.remove("is-covered");
        document.dispatchEvent(new Event("loader:done"));
      });
  };

  const play = () => {
    loader.classList.add("is-playing");
    rise(loader.querySelector(".loader__mark"), 0);
    paintWave();
    text.animate([{ maxWidth: "0" }, { maxWidth: `${text.scrollWidth}px` }], {
      ...RISE,
      duration: 900,
      delay: TEXT_START,
    });
    const words = [...text.querySelectorAll(".loader__in")];
    const last = words.map((word, i) => rise(word, WORD_START + RISE_EACH * i)).at(-1);
    last.finished.then(() => setTimeout(leave, HOLD));
  };

  // 読み込みが終わってから始める。回線が遅いときも3秒以上は待たせない
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    play();
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
  setTimeout(start, 3000);
})();
