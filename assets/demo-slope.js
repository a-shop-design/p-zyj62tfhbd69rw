/* 見た目の型：ナチュラル・斜めの帯（tm-slope）の動き。make-slope-theme.mjs が書き出したもの（直接直さない） */
if (document.body.classList.contains('tm-slope')) {
/* =========================================================
 * 株式会社SEGA-建匠 デモサイト 共通スクリプト（ライブラリなし・ページの最後で読み込む）
 * ========================================================= */
(function () {
  var d = document, W = window, root = d.documentElement;
  var reduce = W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- ヘッダー：スクロールで細いヘッダーが追いかける ---------- */
  var hd = d.getElementById('sg-hd');
  var badge = d.querySelector('.sg-float-cta');
  function onScroll() {
    var y = W.scrollY || W.pageYOffset;
    if (hd) {
      if (y > 520 && !hd.classList.contains('is-fixed')) hd.classList.add('is-fixed');
      else if (y < 160 && hd.classList.contains('is-fixed')) hd.classList.remove('is-fixed');
    }
    if (badge) badge.classList.toggle('is-show', y > 80);
  }
  W.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 全画面メニュー ---------- */
  var menuBtns = d.querySelectorAll('[data-menu-open]');
  var closeBtns = d.querySelectorAll('[data-menu-close]');
  function setMenu(open) {
    d.body.classList.toggle('is-menu-open', open);
    [].forEach.call(menuBtns, function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
  }
  [].forEach.call(menuBtns, function (b) { b.addEventListener('click', function () { setMenu(true); }); });
  [].forEach.call(closeBtns, function (b) { b.addEventListener('click', function () { setMenu(false); }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  [].forEach.call(d.querySelectorAll('.sg-gmenu a'), function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- ヒーローの写真（5枚が切りかわる） ---------- */
  var slides = d.querySelectorAll('.sg-hero-slide');
  if (slides.length > 1 && !reduce) {
    var cur = 0, prev = -1;
    setInterval(function () {
      if (prev >= 0) slides[prev].classList.remove('is-prev');
      slides[cur].classList.remove('is-active');
      slides[cur].classList.add('is-prev');
      prev = cur;
      cur = (cur + 1) % slides.length;
      slides[cur].classList.add('is-active');
    }, 6000);
  }

  /* ---------- 画面に入ったらふわっと出る ---------- */
  var rvs = d.querySelectorAll('.sg-rv');
  if ('IntersectionObserver' in W && !reduce) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    [].forEach.call(rvs, function (el) { io.observe(el); });
  } else {
    [].forEach.call(rvs, function (el) { el.classList.add('is-in'); });
  }

  /* ---------- カードの横スライダー ---------- */
  [].forEach.call(d.querySelectorAll('[data-slider]'), function (sl) {
    var track = sl.querySelector('.sg-sl-track'), pv = sl.querySelector('.sg-sl-btn.sg-prev'), nx = sl.querySelector('.sg-sl-btn.sg-next');
    var bar = sl.querySelector('.sg-sl-bar'), thumb = sl.querySelector('.sg-sl-thumb');
    function stepW() { var c = track.querySelector('.sg-ncard'); return c ? c.getBoundingClientRect().width + 24 : 300; }
    function max() { return Math.max(0, track.scrollWidth - track.clientWidth); }
    function update() {
      var m = max(), p = m > 0 ? track.scrollLeft / m : 0;
      p = Math.max(0, Math.min(1, p));
      thumb.style.left = 'calc(' + p.toFixed(4) + ' * (100% - 24px))';
      pv.disabled = track.scrollLeft <= 2;
      nx.disabled = track.scrollLeft >= m - 2;
    }
    pv.addEventListener('click', function () { track.scrollBy({ left: -stepW(), behavior: 'smooth' }); });
    nx.addEventListener('click', function () { track.scrollBy({ left: stepW(), behavior: 'smooth' }); });
    track.addEventListener('scroll', update, { passive: true });
    W.addEventListener('resize', update);
    // つまみ・バーで動かす
    var dragging = false;
    function seek(x) {
      var r = bar.getBoundingClientRect();
      var p = Math.max(0, Math.min(1, (x - r.left - 12) / Math.max(1, r.width - 24)));
      track.style.scrollBehavior = 'auto';
      track.scrollLeft = p * max();
    }
    bar.addEventListener('pointerdown', function (e) { dragging = true; bar.setPointerCapture(e.pointerId); seek(e.clientX); });
    bar.addEventListener('pointermove', function (e) { if (dragging) seek(e.clientX); });
    function end() { dragging = false; track.style.scrollBehavior = ''; }
    bar.addEventListener('pointerup', end);
    bar.addEventListener('pointercancel', end);
    update();
    W.addEventListener('load', update);
  });
})();


/* トップの施工実績：縦にスクロールすると、カードが横に流れる（スクロールジャック。2026-12-19）
 * 区画を画面に止めたまま、縦の移動ぶんだけ横に送る。矢印・バーは縦スクロールに置きかえる。 */
(function () {
  var W = window, d = document;
  var still = /[?&]shot=1/.test(location.search) || (W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  [].forEach.call(d.querySelectorAll('[data-hjack]'), function (hj) {
    var st = hj.querySelector('.sg-hj-sticky'), track = hj.querySelector('.sg-sl-track');
    if (!st || !track || still) return;
    hj.classList.add('is-on');
    var dist = 0;
    function max() { return Math.max(0, track.scrollWidth - track.clientWidth); }
    function layout() {
      dist = max();
      hj.style.height = (st.offsetHeight + dist) + 'px';
      var hd = parseFloat(getComputedStyle(d.documentElement).getPropertyValue('--sg-hd')) || 80;
      st.style.top = Math.max(hd, (innerHeight - st.offsetHeight) / 2) + 'px';
      tick();
    }
    function tick() {
      var r = hj.getBoundingClientRect(), t = parseFloat(st.style.top) || 0;
      var p = dist ? Math.max(0, Math.min(1, (t - r.top) / dist)) : 0;
      track.scrollLeft = p * dist;
    }
    // 矢印・バー：横ではなく縦に動かす（ページのスクロール位置を変える）
    function goTo(p) { var t = parseFloat(st.style.top) || 0; var y = hj.getBoundingClientRect().top + scrollY - t + p * dist; W.scrollTo({ top: y, behavior: 'smooth' }); }
    var ctrl = hj.querySelector('.sg-sl-ctrl');
    if (ctrl) {
      ctrl.addEventListener('click', function (e) {
        var b = e.target.closest('.sg-sl-btn'); if (!b) return;
        e.stopPropagation(); e.preventDefault();
        var c = track.querySelector('.sg-ncard'), step = c ? (c.getBoundingClientRect().width + 24) / Math.max(1, dist) : 0.25;
        goTo(Math.max(0, Math.min(1, track.scrollLeft / Math.max(1, dist) + (b.classList.contains('sg-next') ? step : -step))));
      }, true);
      var bar = hj.querySelector('.sg-sl-bar');
      if (bar) bar.addEventListener('pointerdown', function (e) {
        e.stopPropagation(); e.preventDefault();
        var r = bar.getBoundingClientRect(); goTo(Math.max(0, Math.min(1, (e.clientX - r.left - 12) / Math.max(1, r.width - 24))));
      }, true);
    }
    // 横スワイプ・横ホイールは使わせない（縦の位置とずれるため）
    track.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.preventDefault(); }, { passive: false });
    W.addEventListener('scroll', tick, { passive: true });
    W.addEventListener('resize', layout);
    W.addEventListener('load', layout);
    layout();
  });
})();

/* トップの工事の種類：右のカードに合わせて、左の番号・名前・バーを切りかえる（2026-12-19） */
(function () {
  var W = window, d = document;
  [].forEach.call(d.querySelectorAll('[data-wmsplit]'), function (sp) {
    var names = JSON.parse(sp.getAttribute('data-names') || '[]');
    var now = sp.querySelector('.sg-wm-now'), no = sp.querySelector('.sg-wm-now-no b'), nm = sp.querySelector('.sg-wm-now-name'), en = sp.querySelector('.sg-wm-now-en'), bar = sp.querySelector('.sg-wm-now-bar i');
    var cards = sp.querySelectorAll('[data-wm]'), cur = 0, timer;
    if (!now || !cards.length) return;
    function set(i) {
      if (i === cur) return; cur = i;
      now.classList.add('is-swap'); clearTimeout(timer);
      timer = setTimeout(function () { no.textContent = ('0' + (i + 1)).slice(-2); nm.textContent = names[i][0]; en.textContent = names[i][1]; now.classList.remove('is-swap'); }, 220);
    }
    function tick() {
      var mid = innerHeight * 0.5, best = 0;
      [].forEach.call(cards, function (c, i) { if (c.getBoundingClientRect().top < mid) best = i; });
      set(best);
      var r = sp.querySelector('.sg-wm-panel').getBoundingClientRect();
      var p = Math.max(0, Math.min(1, (mid - r.top) / Math.max(1, r.height)));
      bar.style.width = (p * 100).toFixed(1) + '%';
    }
    W.addEventListener('scroll', tick, { passive: true });
    W.addEventListener('resize', tick);
    tick();
  });
})();

}
