/* さわやか・信頼（tm-clean）のトップ：右上の写真を、ヘッダーのメニューの左端から画面の右端まで広げる。
 * メニューが写真の上に乗るので、ページのいちばん上ではヘッダーを透明にして、メニューの文字を白くする（CSS 側）。
 */
(function () {
  var d = document, hero = d.querySelector('.hero-clean');
  if (!hero) return;
  function fit() {
    var nav = d.querySelector('.site-nav:not(.many)'), left = 0;
    if (nav && getComputedStyle(nav).position !== 'absolute') left = nav.getBoundingClientRect().left;
    if (!left) { var tel = d.querySelector('.header-tel'); if (tel && tel.offsetWidth) left = tel.getBoundingClientRect().left - 120; }
    hero.style.setProperty('--hc-navl', left > 200 ? left + 'px' : '48%');
  }
  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('load', fit);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(fit);
})();
