// 読み込みが終わってから、ページ内リンクをなめらかに動かす
window.addEventListener("load", () => {
  setTimeout(() => document.documentElement.classList.add("is-loaded"), 300);
});

// 「その他のUI/UXの仕事」の動画
// マウスが使える端末: 乗せている間だけ再生 / タッチ端末: タップで再生と停止
// キーボード: Enter・スペースで再生と停止
(() => {
  const movie = document.querySelector("[data-movie]");
  if (!movie) return;

  const video = movie.querySelector("video");
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const play = () => {
    // 動画ファイルがまだない場合は、静止画のまま何もしない
    video.play().catch(() => {});
  };
  const stop = () => video.pause();
  const toggle = () => (video.paused ? play() : stop());

  video.addEventListener("play", () => movie.setAttribute("aria-pressed", "true"));
  video.addEventListener("pause", () => movie.setAttribute("aria-pressed", "false"));

  // 乗せている間だけの再生は、動きを減らす設定の人には行わない
  movie.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse" && canHover.matches && !reduceMotion.matches) play();
  });
  movie.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse") stop();
  });

  movie.addEventListener("click", (e) => {
    // e.detail が 0 のクリックは、キーボードや読み上げソフトからの操作
    const fromKeyboard = e.detail === 0;
    const hoverPlays = e.pointerType === "mouse" && canHover.matches && !reduceMotion.matches;
    if (fromKeyboard || !hoverPlays) toggle();
  });

  // 途中で「動きを減らす」に切り替わったら止める
  reduceMotion.addEventListener("change", () => {
    if (reduceMotion.matches) stop();
  });
})();

// 「その他のUI/UXの仕事」の表。行を押すと詳細を開閉する（複数を同時に開ける）
// 見た目の切り替えは、aria-expanded を見て top.css で行う
document.querySelectorAll(".service__button").forEach((button) => {
  button.addEventListener("click", () => {
    const isOpen = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!isOpen));
  });
});
