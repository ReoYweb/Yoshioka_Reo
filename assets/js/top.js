// 読み込みが終わってから、ページ内リンクをなめらかに動かす
window.addEventListener("load", () => {
  setTimeout(() => document.documentElement.classList.add("is-loaded"), 300);
});

// 「その他のUI/UXの仕事」の動画
// 画面に入ったら自動で再生し、くり返し続ける（見えていないあいだは止めて、電池と通信を節約する）
// クリック・タップ・Enter・スペースで、停止と再生ができる
// 「視差効果を減らす」の設定では自動で再生せず、押したときだけ再生する
(() => {
  const movie = document.querySelector("[data-movie]");
  if (!movie) return;

  const video = movie.querySelector("video");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let wantsPlay = !reduceMotion.matches;
  let isVisible = false;

  const update = () => {
    if (wantsPlay && isVisible) {
      // 省電力モードなどで自動再生を断られたら、静止画のまま押されるのを待つ
      video.play().catch((error) => {
        if (error.name === "NotAllowedError") wantsPlay = false;
      });
    } else {
      video.pause();
    }
  };

  video.addEventListener("play", () => movie.setAttribute("aria-pressed", "true"));
  video.addEventListener("pause", () => movie.setAttribute("aria-pressed", "false"));

  new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    update();
  }).observe(movie);

  movie.addEventListener("click", () => {
    wantsPlay = video.paused;
    update();
  });

  // 途中で設定が変わったら、それに合わせる
  reduceMotion.addEventListener("change", () => {
    wantsPlay = !reduceMotion.matches;
    update();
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
