/*! デモの感想（3択）と、ありがとうページ。選んだ内容は 'jl:feel' で track.js に渡す（GASへの送信は track.js） */
(function () {
  function tell(v, d, m) {
    document.dispatchEvent(new CustomEvent('jl:feel', { detail: { v: v, d: d || '', m: m || '' } }));
  }

  // デモ：いちばん下の3択
  var box = document.getElementById('feel');
  if (box) {
    box.addEventListener('click', function (e) {
      var a = e.target.closest('[data-feel]');
      if (a) tell(a.getAttribute('data-feel')); // このあと、ありがとうページへ移る
    });
    // 右下の3択（2026-12-22 大瀧さん案）。いつも出しておき、いちばん下の感想の欄が見えている間だけ隠す
    var fab = document.querySelector('.feel-fab');
    var KEY = 'jlFeelMin';
    var mini = function (on) {
      fab.classList.toggle('is-min', on);
      try { sessionStorage.setItem(KEY, on ? '1' : ''); } catch (e) {}
    };
    if (fab) {
      try { if (sessionStorage.getItem(KEY)) fab.classList.add('is-min'); } catch (e) {}
      fab.addEventListener('click', function (e) {
        var a = e.target.closest('[data-feel]');
        if (a) return tell(a.getAttribute('data-feel'));
        if (e.target.closest('.ff-min')) mini(true);
        else if (e.target.closest('.ff-open')) mini(false);
      });
    }
    var place = function () {
      var top = box.getBoundingClientRect().top;
      if (fab) fab.classList.toggle('off', top < window.innerHeight * 0.9);
      document.documentElement.classList.toggle('feel-on', top < window.innerHeight * 0.8);
    };
    window.addEventListener('scroll', place, { passive: true });
    window.addEventListener('resize', place);
    place();
  }

  // ありがとうページ
  var th = document.getElementById('thanks');
  if (th) {
    var m = /[?&]a=(good|other|no)\b/.exec(location.search);
    var kind = m ? m[1] : 'good';
    th.querySelectorAll('[data-only]').forEach(function (el) {
      el.hidden = el.getAttribute('data-only').split(' ').indexOf(kind) < 0;
    });
    // どのボタンも1回押すだけで届く。もう一度押すと取り消し。いくつでも選べる
    var send = th.querySelector('.feel-send');
    var memo = th.querySelector('.feel-memo textarea');
    var sent = th.querySelector('.tw-note');
    var open = th.querySelector('.tw-open');
    var first = sent.innerHTML;
    var written = '';
    var push = function () {
      var on = [].slice.call(th.querySelectorAll('[data-wish].on')).map(function (b) { return b.getAttribute('data-wish'); });
      tell('other', on.join('・'), written);
      var ok = !!(on.length || written);
      sent.classList.toggle('ok', ok);
      sent.innerHTML = ok ? 'ご希望を受け取りました。<br>デモサイトができましたら、メールでお送りします。' : first;
    };
    th.querySelectorAll('[data-wish]').forEach(function (b) {
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        b.setAttribute('aria-pressed', String(b.classList.toggle('on')));
        push();
      });
    });
    open.addEventListener('click', function () {
      var box = th.querySelector('#tw-memo');
      box.hidden = !box.hidden;
      open.setAttribute('aria-expanded', String(!box.hidden));
      if (!box.hidden) memo.focus();
    });
    memo.addEventListener('input', function () { send.disabled = !memo.value.trim(); });
    send.addEventListener('click', function () {
      written = memo.value.trim();
      send.disabled = true;
      push();
    });
  }
})();
