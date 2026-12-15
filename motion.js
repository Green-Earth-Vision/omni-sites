/* Media/Marketing, 2026-12-15 (Josh 16:49: "make everything on all sites move in like that").
   One shared file for every site we run: blocks build in as you scroll, the first screen rises in on load,
   and a thin bar along the top shows how far down the page you are. Words and layout are untouched.
   Safe by design: nothing is hidden unless this script runs; people who ask their device for less motion
   get the page as it is; fixed or sticky parts, menus, dialogs and forms in use never move. */
(function () {
  if (window.__omniMotion) return; window.__omniMotion = 1;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  var css = '.om-mv{opacity:0;transform:translateY(34px);transition:opacity .85s cubic-bezier(.2,.7,.2,1),transform .85s cubic-bezier(.2,.7,.2,1)}' +
    '.om-mv.om-on{opacity:1;transform:none}' +
    '.om-bar{position:fixed;top:0;left:0;height:3px;width:0;z-index:2147483000;pointer-events:none;background:linear-gradient(90deg,var(--om-bar1,#2FF1D8),var(--om-bar2,#e8b75a));transition:width .1s linear}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function start() {
    var root = document.querySelector('main') || document.body;
    var SKIP = 'header,footer,nav,dialog,form,[role=dialog],[aria-modal],script,style,template,noscript,.om-bar';
    var picks = [];
    // the building blocks: each section's own children, cards and pictures; never the page shell
    var blocks = root.querySelectorAll('section > *, article, main > *, .card, figure, img, h1, h2, h3, ul > li, ol > li, details, table, blockquote, [class*="card"], [class*="tile"]');
    for (var i = 0; i < blocks.length; i++) {
      var el = blocks[i];
      if (el.closest(SKIP)) continue;
      var cs = getComputedStyle(el);
      if (!el.offsetParent || el.offsetHeight === 0 || el.parentElement.closest('details:not([open])')) continue;
      if (cs.position === 'fixed' || cs.position === 'sticky' || cs.display === 'none' || cs.display === 'inline') continue;
      if (el.offsetHeight > window.innerHeight * 1.6) continue; // too tall to move as one piece: its parts move instead
      picks.push(el);
    }
    picks = picks.filter(function (el) { for (var j = 0; j < picks.length; j++) { if (picks[j] !== el && picks[j].contains(el)) return false; } return true; });
    var seen = new Map();
    picks.forEach(function (el) {
      var p = el.parentNode, n = seen.get(p) || 0; seen.set(p, n + 1);
      el.style.transitionDelay = Math.min(n, 5) * 0.08 + 's';
      el.classList.add('om-mv');
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('om-on'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    picks.forEach(function (el) { io.observe(el); });
    // whatever is already on the first screen rises in at once
    requestAnimationFrame(function () {
      picks.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('om-on'); });
    });
    // a link to a spot on the page, or printing, shows everything at once
    function showAll() { picks.forEach(function (el) { el.classList.add('om-on'); }); }
    addEventListener('beforeprint', showAll);
    addEventListener('hashchange', showAll);
    document.addEventListener('toggle', showAll, true);
    // the reading bar
    var bar = document.createElement('div'); bar.className = 'om-bar'; bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    function track() { var h = document.documentElement, max = h.scrollHeight - h.clientHeight; bar.style.width = (max > 0 ? h.scrollTop / max * 100 : 0) + '%';
      // nothing above the bottom of the screen ever stays hidden, even at the very end of the page
      for (var k = 0; k < picks.length; k++) { var el = picks[k]; if (!el.classList.contains('om-on') && el.getBoundingClientRect().top < window.innerHeight) el.classList.add('om-on'); } }
    addEventListener('scroll', track, { passive: true }); track();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
