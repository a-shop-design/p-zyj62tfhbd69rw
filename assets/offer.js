/*! LINE登録の特別価格の期限。人が触った・スクロールしたときに、GASへ期限を聞く（リンク検査のロボットで期限が始まらないように） */
(function () {
  var box = document.getElementById('price');
  if (!box) return;
  var ep = box.getAttribute('data-endpoint');
  var t = box.getAttribute('data-t');
  var days = Number(box.getAttribute('data-days')) || 3;
  var local = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var preview = /[?&]preview=1/.test(location.search);
  try { preview = preview || localStorage.getItem('jl_optout') === '1'; } catch (e) {}

  function label(ymd) {
    var p = ymd.split('-').map(Number);
    return p[1] + '月' + p[2] + '日（' + '日月火水木金土'.charAt(new Date(p[0], p[1] - 1, p[2]).getDay()) + '）';
  }
  function show(r) {
    if (!r || !/^\d{4}-\d{2}-\d{2}$/.test(r.until)) return;
    document.querySelectorAll('[data-until]').forEach(function (el) { el.textContent = label(r.until) + 'まで'; });
    if (!r.over) return;
    box.querySelector('[data-ended]').textContent = label(r.until);
    box.querySelector('.offer-on').hidden = true;
    box.querySelector('.offer-off').hidden = false;
    var tz = document.querySelector('.offer-teaser');
    if (tz) tz.hidden = true;
    var s = document.querySelector('[data-sticky]');
    if (s) s.textContent = 'LINEで質問する';
  }
  var asked = false;
  function ask() {
    if (asked) return;
    asked = true;
    if (local || !ep || !t) {
      // 手元の見本：今日から数える。?over=1 で期限切れの見た目
      var d = new Date(Date.now() + 9 * 3600e3 + (/[?&]over=1/.test(location.search) ? -1 : days) * 86400e3);
      return show({ until: d.toISOString().slice(0, 10), over: /[?&]over=1/.test(location.search) });
    }
    fetch(ep + '?d=' + encodeURIComponent(t) + (preview ? '&p=1' : ''))
      .then(function (r) { return r.json(); })
      .then(show)
      .catch(function () {}); // つながらないときは「開いた日から3日以内」のまま
  }
  ['touchstart', 'pointerdown', 'keydown', 'wheel', 'scroll'].forEach(function (n) {
    window.addEventListener(n, ask, { passive: true, once: true });
  });
})();
