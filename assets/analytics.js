/* French Wine — Google Analytics 4 (G-0REFXBF5Z9) with a CNIL-compliant consent banner.
   Loaded by assets/theme.js on every page (no page needs editing).
   - Nothing is sent to Google until the visitor clicks « Accepter / Accept ».
   - « Refuser / Refuse » is as easy as accepting; the choice is remembered (accept 13 months, refuse 6 months)
     in localStorage + a cookie shared by vinopedia.wine and www. (like the FR/EN choice).
   - window.fwCookies() reopens the banner (button on Infos/Confidentialite.html) so consent can be withdrawn.
   - GA only loads on vinopedia.wine itself, so local tests do not pollute the statistics. */
(function () {
  if (window.__fwGA) return; window.__fwGA = true;
  var GA_ID = 'G-0REFXBF5Z9', KEY = 'fw_consent';
  var MONTH = 30 * 24 * 3600 * 1000, KEEP = { granted: 13 * MONTH, denied: 6 * MONTH };
  var root = document.documentElement;
  var me = document.currentScript && document.currentScript.src;
  var PRIVACY = me ? me.replace(/assets\/analytics\.js(\?.*)?$/, 'Infos/Confidentialite.html#cookies') : '';
  var LIVE = /(^|\.)vinopedia\.wine$/.test(location.hostname);

  function lang() {
    var l = '';
    try { l = localStorage.getItem('fw_lang') || ''; } catch (e) {}
    return (root.lang || l || 'fr').slice(0, 2) === 'en' ? 'en' : 'fr';
  }

  // ---- stored choice ------------------------------------------------------------------
  function readChoice() {
    var raw = '';
    try { raw = localStorage.getItem(KEY) || ''; } catch (e) {}
    if (!raw) { var m = document.cookie.match(/(?:^|;\s*)fw_consent=([^;]+)/); if (m) raw = decodeURIComponent(m[1]); }
    var c = null;
    try { c = JSON.parse(raw); } catch (e) {}
    if (!c || (c.v !== 'granted' && c.v !== 'denied') || !(Date.now() - c.t < KEEP[c.v])) return '';
    return c.v;
  }
  function saveChoice(v) {
    var raw = JSON.stringify({ v: v, t: Date.now() });
    try { localStorage.setItem(KEY, raw); } catch (e) {}
    var dom = LIVE ? '; domain=.vinopedia.wine' : '';
    try { document.cookie = 'fw_consent=' + encodeURIComponent(raw) + '; max-age=' + Math.round(KEEP[v] / 1000) + '; path=/; SameSite=Lax' + dom; } catch (e) {}
  }

  // ---- Google Analytics -----------------------------------------------------------------
  var loaded = false;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  function startGA() {
    if (loaded) { gtag('consent', 'update', { analytics_storage: 'granted' }); return; }
    if (!LIVE) { if (window.console) console.info('[analytics] consent granted — GA not loaded outside vinopedia.wine'); return; }
    loaded = true;
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }
  function stopGA() {
    if (loaded) gtag('consent', 'update', { analytics_storage: 'denied' });
    // remove any _ga cookies already set (on this host and on .vinopedia.wine)
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (/^_ga/.test(n)) ['', '; domain=.vinopedia.wine', '; domain=' + location.hostname].forEach(function (d) {
        document.cookie = n + '=; max-age=0; path=/' + d;
      });
    });
  }

  // ---- banner ---------------------------------------------------------------------------
  var CSS =
    '.fw-consent{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9500;width:min(560px,calc(100% - 24px));' +
    'box-sizing:border-box;padding:14px 16px 12px;border-radius:12px;background:rgba(24,5,11,.96);color:#f5efe3;' +
    'border:1px solid rgba(201,162,39,.55);box-shadow:0 8px 28px rgba(0,0,0,.45);' +
    'font:400 13px/1.45 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Arial,sans-serif;}' +
    'html[data-theme="cream"] .fw-consent{background:rgba(255,253,248,.98);color:#2e1419;border-color:rgba(122,28,46,.45);}' +
    '.fw-consent b{color:#e0c060;font-weight:600;}' +
    'html[data-theme="cream"] .fw-consent b{color:#7a1c2e;}' +
    '.fw-consent p{margin:0 0 10px;}' +
    '.fw-consent a{color:inherit;text-decoration:underline;text-underline-offset:2px;}' +
    '.fw-consent .fw-cbtns{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;}' +
    '.fw-consent button{font:600 13px/1 inherit;font-family:inherit;padding:9px 18px;border-radius:999px;cursor:pointer;' +
    'border:1px solid rgba(201,162,39,.7);background:transparent;color:inherit;min-width:110px;}' +
    '.fw-consent button:hover{background:rgba(201,162,39,.18);}' +
    'html[data-theme="cream"] .fw-consent button{border-color:rgba(122,28,46,.6);}' +
    'html[data-theme="cream"] .fw-consent button:hover{background:rgba(122,28,46,.08);}' +
    '@media print{.fw-consent{display:none;}}';

  var box = null;
  function text() {
    var more = PRIVACY ? ' <a href="' + PRIVACY + (lang() === 'en' ? '-en' : '') + '">' + (lang() === 'en' ? 'Learn more' : 'En savoir plus') + '</a>' : '';
    return lang() === 'en'
      ? { t: '<b>Audience measurement.</b> With your consent, the site uses Google Analytics to count visits and see which pages are read. No advertising, no data sold.' + more,
          yes: 'Accept', no: 'Refuse' }
      : { t: '<b>Mesure d’audience.</b> Avec votre accord, le site utilise Google Analytics pour compter les visites et savoir quelles pages sont lues. Aucune publicité, aucune donnée vendue.' + more,
          yes: 'Accepter', no: 'Refuser' };
  }
  function render() {
    if (!box) return;
    var x = text();
    box.innerHTML = '<p>' + x.t + '</p><div class="fw-cbtns">' +
      '<button type="button" data-v="denied">' + x.no + '</button>' +
      '<button type="button" data-v="granted">' + x.yes + '</button></div>';
  }
  function show() {
    if (!document.body) { document.addEventListener('DOMContentLoaded', show); return; }
    if (!document.getElementById('fw-consent-css')) {
      var st = document.createElement('style'); st.id = 'fw-consent-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    if (!box) {
      box = document.createElement('div'); box.className = 'fw-consent';
      box.setAttribute('role', 'dialog'); box.setAttribute('aria-live', 'polite');
      box.addEventListener('click', function (e) {
        var v = e.target && e.target.getAttribute && e.target.getAttribute('data-v');
        if (!v) return;
        saveChoice(v);
        if (v === 'granted') startGA(); else stopGA();
        box.remove(); box = null;
      });
    }
    if (!show.obs) { show.obs = new MutationObserver(render); show.obs.observe(root, { attributes: true, attributeFilter: ['lang'] }); }
    render();
    document.body.appendChild(box);
  }
  window.fwCookies = show;

  var c = readChoice();
  if (c === 'granted') startGA();
  else if (!c) show();
})();
