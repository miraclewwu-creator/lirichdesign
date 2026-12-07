(() => {
  'use strict';
  const ID = 'G-BCVE8CMGNL';
  const KEY = 'lirich.analytics.preference.v1';
  const own = location.hostname === 'lirichdesign.com' || location.hostname === 'www.lirichdesign.com';
  if (!own && window.__LIRICH_ANALYTICS_PREVIEW__ !== true) return;
  const DISABLE = 'ga-disable-' + ID;
  window[DISABLE] = true;
  let started = false;
  let preference;
  function read() { try { return localStorage.getItem(KEY); } catch { return null; } }
  function write(value) { try { localStorage.setItem(KEY, value); } catch {} }
  function cleaned(value) {
    try { const u = new URL(value); return /^https?:$/.test(u.protocol) ? u.origin + u.pathname : ''; }
    catch { return ''; }
  }
  function enable() {
    window[DISABLE] = false;
    if (started) { window.gtag('consent','update',{analytics_storage:'granted'}); return; }
    started = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('consent', 'default', {analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'});
    const page = {page_location: cleaned(location.href), page_referrer: cleaned(document.referrer)};
    gtag('set', {...page, send_page_view: false});
    gtag('js', new Date());
    gtag('config', ID, {...page, send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false});
    gtag('event', 'page_view', {...page, send_to: ID});
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.append(tag);
  }
  function disable() {
    window[DISABLE] = true;
    if (typeof window.gtag === 'function') window.gtag('consent','update',{analytics_storage:'denied'});
    for (const item of document.cookie.split(';')) {
      const name = item.trim().split('=')[0];
      if (name !== '_ga' && name !== '_ga_BCVE8CMGNL') continue;
      document.cookie = name + '=; Path=/; Max-Age=0';
      if (own) document.cookie = name + '=; Path=/; Domain=lirichdesign.com; Max-Age=0';
    }
  }
  function mount() {
    preference = read();
    const control = document.createElement('section');
    control.className = 'lirich-analytics-settings';
    control.setAttribute('aria-label','Privacy preferences');
    const toggle = document.createElement('button');
    toggle.type = 'button'; toggle.textContent = 'Privacy preferences';
    const panel = document.createElement('div');
    panel.id = 'lirich-analytics-choices'; panel.hidden = true;
    toggle.setAttribute('aria-controls', panel.id);
    toggle.setAttribute('aria-expanded','false');
    const note = document.createElement('p');
    note.textContent = 'Allow optional analytics to help LIRICH STUDIO understand how this website is used. Analytics are off unless you accept.';
    const reject = document.createElement('button'); reject.type = 'button'; reject.textContent = 'Reject analytics';
    const accept = document.createElement('button'); accept.type = 'button'; accept.textContent = 'Allow analytics';
    function show(open) { panel.hidden = !open; toggle.setAttribute('aria-expanded', String(open)); }
    function choose(value) {
      preference = value; write(value); show(false);
      if (value === 'allow') enable(); else disable();
      toggle.focus();
    }
    toggle.addEventListener('click', () => show(panel.hidden));
    reject.addEventListener('click', () => choose('reject'));
    accept.addEventListener('click', () => choose('allow'));
    panel.append(note, reject, accept); control.append(toggle, panel);
    (document.querySelector('footer') || document.body).append(control);
    if (preference === 'allow') enable();
    if (preference !== 'allow' && preference !== 'reject') show(true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once: true});
  else mount();
})();

