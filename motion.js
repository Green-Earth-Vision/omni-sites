/* Media/Marketing, 2026-12-15 (Josh 16:49: "make everything on all sites move in like that").
   One shared file for every site we run: blocks build in as you scroll, the first screen rises in on load,
   and a thin bar along the top shows how far down the page you are. Words and layout are untouched.
   Safe by design: nothing is hidden unless this script runs; people who ask their device for less motion
   get the page as it is; fixed or sticky parts, menus, dialogs and forms in use never move. */
(function () {
  if (window.__omniMotion) return; window.__omniMotion = 1;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  var css = 'html{overflow-x:clip}.om-mv{opacity:0;transform:translateY(48px) scale(.96);transition:opacity .7s cubic-bezier(.2,.7,.2,1),transform .7s cubic-bezier(.2,.7,.2,1)}' +
    '.om-mv.om-l{transform:translateX(-90px)}.om-mv.om-r{transform:translateX(90px)}.om-mv.om-g{transform:scale(.7) rotate(-6deg)}' +
    '.om-mv.om-on{opacity:1;transform:none}' +
    '.om-in{opacity:0;transform:translateX(-28px);transition:opacity .7s ease,transform .7s cubic-bezier(.2,.7,.2,1)}' +
    '.om-on .om-in{opacity:1;transform:none}' +
    '.om-w{display:inline-block;opacity:0;transform:translateY(.55em);transition:opacity .6s ease,transform .6s cubic-bezier(.2,.7,.2,1)}' +
    '.om-on .om-w{opacity:1;transform:none}' +
    '.om-in.om-on,.om-w.om-on{opacity:1;transform:none}' +
    '@keyframes omfloat{0%,100%{translate:0 0}50%{translate:0 -10px}}' +
    '.om-on .om-float,.om-float.om-on{animation:omfloat 7s ease-in-out 1.2s infinite}' +
    '.om-bar{position:fixed;top:0;left:0;height:3px;width:0;z-index:2147483000;pointer-events:none;background:linear-gradient(90deg,var(--om-bar1,#2FF1D8),var(--om-bar2,#e8b75a));transition:width .1s linear}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function start() {
    var SKIP = 'header,nav,dialog,form,[role=dialog],[aria-modal],[role=banner],[role=navigation],.bar,.om-bar,script,style,template,noscript,svg,video,canvas,iframe';
    var limit = Math.max(window.innerHeight * 0.55, 320);
    var picks = [];
    // walk the page: a block small enough to move as one piece moves; a big one is opened up and its parts move
    function visit(el) {
      for (var c = el.firstElementChild; c; c = c.nextElementSibling) {
        if (c.matches(SKIP)) continue;
        var cs = getComputedStyle(c);
        if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed' || cs.position === 'sticky' || cs.position === 'absolute') continue;
        if (c.offsetHeight === 0 || c.closest('details:not([open])') && c.tagName !== 'DETAILS') continue;
        if (c.offsetHeight > limit && c.children.length) { visit(c); continue; }
        if (cs.display.indexOf('inline') === 0 && c.tagName !== 'IMG') continue;
        if (cs.transform !== 'none' || cs.animationName !== 'none') continue; // something that already moves keeps its own motion
        picks.push(c);
      }
    }
    visit(document.body);
    var seen = new Map();
    var side = 0;
    picks.forEach(function (el) {
      var p = el.parentNode, n = seen.get(p) || 0; seen.set(p, n + 1);
      el.style.transitionDelay = Math.min(n, 5) * 0.1 + 's';
      el.classList.add('om-mv');
      // wide boxes sweep in from the sides, turn about; cards in a row rise in one after another; pictures grow in
      if (el.tagName === 'IMG' || el.tagName === 'FIGURE') el.classList.add('om-g');
      else if (el.offsetWidth > window.innerWidth * 0.55 && !/^(H[1-6]|P|FOOTER)$/.test(el.tagName)) el.classList.add(side++ % 2 ? 'om-r' : 'om-l');
    });

    // inside each box: the heading comes in word by word, then each line and button after it, one at a time
    var PARTS = 'h1,h2,h3,h4,h5,h6,p,li,img,figcaption,blockquote,a[class*="btn"],a[class*="button"],button,.chips a,summary';
    function words(h) {
      if (h.dataset.omW || h.children.length || !h.textContent.trim()) return 0;
      var t = h.textContent, out = t.split(/(\s+)/), frag = document.createDocumentFragment(), n = 0;
      h.setAttribute('aria-label', t.trim());
      out.forEach(function (w) {
        if (!w) return;
        if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
        var sp = document.createElement('span'); sp.className = 'om-w'; sp.setAttribute('aria-hidden', 'true'); sp.textContent = w;
        sp.style.transitionDelay = (0.05 + n++ * 0.06).toFixed(2) + 's'; frag.appendChild(sp);
      });
      h.textContent = ''; h.appendChild(frag); h.dataset.omW = '1';
      return n;
    }
    function graphic(img) {
      var src = (img.currentSrc || img.src || '').split('?')[0].toLowerCase();
      if (/\.(png|webp|svg|gif)$/.test(src) && img.offsetWidth < window.innerWidth * 0.6) img.classList.add('om-float');
    }
    picks.forEach(function (box) {
      if (/^H[1-6]$/.test(box.tagName)) { words(box); return; }
      if (box.tagName === 'IMG') { graphic(box); return; }
      var parts = box.querySelectorAll(PARTS), d = 0.18, k = 0;
      for (var i = 0; i < parts.length && k < 14; i++) {
        var el = parts[i];
        if (el.closest('.om-in') || el.closest(SKIP) || el.closest('details:not([open])')) continue;
        var cs = getComputedStyle(el);
        if (cs.position === 'absolute' || cs.position === 'fixed' || cs.transform !== 'none' || cs.animationName !== 'none') continue;
        if (/^H[1-3]$/.test(el.tagName)) { var n = words(el); if (n) { el.querySelectorAll('.om-w').forEach(function (w, j) { w.style.transitionDelay = (d + j * 0.06).toFixed(2) + 's'; }); d += Math.min(n, 8) * 0.06; continue; } }
        if (el.tagName === 'IMG') graphic(el);
        el.classList.add('om-in'); el.style.transitionDelay = d.toFixed(2) + 's'; d += 0.09; k++;
      }
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('om-on'); io.unobserve(e.target); } });
    }, { threshold: 0.05, rootMargin: '0px' });
    picks.forEach(function (el) { io.observe(el); });
    // whatever is already on the first screen rises in at once
    requestAnimationFrame(function () {
      picks.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('om-on'); });
    });
    // a link to a spot on the page, or printing, shows everything at once
    // a part the page's own code later moves out of its box (a phone fold, say) shows by itself, never stays hidden
    function strays() { document.querySelectorAll('.om-in,.om-w').forEach(function (el) { if (!el.closest('.om-mv')) el.classList.add('om-on'); }); }
    addEventListener('load', function () { strays(); setTimeout(strays, 600); setTimeout(strays, 2000); });
    function showAll() { picks.forEach(function (el) { el.classList.add('om-on'); }); strays(); }
    addEventListener('beforeprint', showAll);
    addEventListener('hashchange', showAll);
    document.addEventListener('toggle', showAll, true);
    // the reading bar
    var bar = document.createElement('div'); bar.className = 'om-bar'; bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    function track() { var h = document.documentElement, max = h.scrollHeight - h.clientHeight; bar.style.width = (max > 0 ? h.scrollTop / max * 100 : 0) + '%';
      // nothing above the bottom of the screen ever stays hidden, even at the very end of the page
      for (var k = 0; k < picks.length; k++) { var el = picks[k]; if (!el.classList.contains('om-on') && el.getBoundingClientRect().top < window.innerHeight) el.classList.add('om-on'); } }
    addEventListener('scroll', track, { passive: true }); track(); strays();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
