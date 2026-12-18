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
    if (document.getElementById('lirich-cookie-banner')) return;
    preference = read();
    const css = document.createElement('style');
    css.id = 'lirich-cookie-ui-style';
    css.textContent = `
      .lirich-cookie-banner[hidden]{display:none!important}
      .lirich-cookie-banner,.lirich-cookie-dialog{--lc-ink:#341a16;--lc-line:#e3ded8;box-sizing:border-box;color:var(--lc-ink);background:#fff;font:400 14px/1.45 var(--lirich-english-font,Arial,sans-serif)}
      .lirich-cookie-banner *,.lirich-cookie-dialog *{box-sizing:border-box}
      .lirich-cookie-banner{position:fixed;z-index:1000;inset:auto auto max(16px,env(safe-area-inset-bottom)) 50%;transform:translateX(-50%);width:min(1080px,calc(100% - 32px));display:flex;align-items:center;justify-content:space-between;gap:20px;padding:18px 22px;border:1px solid var(--lc-line);border-radius:16px;box-shadow:0 12px 34px #341a161f}
      .lirich-cookie-banner h2,.lirich-cookie-dialog h2{font-size:17px;font-weight:700;line-height:1.2;letter-spacing:normal;margin:0 0 5px;color:inherit}
      .lirich-cookie-banner p,.lirich-cookie-dialog p{margin:0;font-size:13px;line-height:1.45;letter-spacing:normal;color:#65544f}
      .lirich-cookie-actions{display:flex;align-items:center;gap:8px;flex:none}
      .lirich-cookie-button,.lirich-cookie-manage,.lirich-cookie-close,.lirich-cookie-footer{appearance:none;cursor:pointer;font:inherit;letter-spacing:normal;text-transform:none;box-shadow:none}
      .lirich-cookie-button{min-height:44px;padding:10px 17px;border:1px solid var(--lc-ink);border-radius:999px;background:var(--lc-ink);color:white;font-size:13px;font-weight:700;white-space:nowrap}
      .lirich-cookie-button:hover{background:#513029;border-color:#513029}
      .lirich-cookie-manage,.lirich-cookie-footer{padding:6px 2px;border:0;background:transparent;color:inherit;text-decoration:underline;text-underline-offset:3px}
      .lirich-cookie-manage{min-height:44px;margin-right:4px;font-size:13px}
      .lirich-cookie-footer{min-height:30px;font-size:13px}
      .lirich-cookie-banner button:focus-visible,.lirich-cookie-dialog button:focus-visible,.lirich-cookie-dialog input:focus-visible,.lirich-cookie-footer:focus-visible{outline:2px solid currentColor;outline-offset:3px}
      .lirich-cookie-button:focus-visible{outline-color:var(--lc-ink)!important}
      .lirich-cookie-dialog{width:min(560px,calc(100% - 32px));max-height:calc(100% - 32px);overflow:auto;margin:auto;border:1px solid var(--lc-line);border-radius:18px;padding:24px}
      .lirich-cookie-dialog:not([open]){display:none}
      .lirich-cookie-dialog::backdrop{background:#21141070}
      .lirich-cookie-dialog h2{margin:0 45px 8px;font-size:20px}
      .lirich-cookie-dialog>p{margin-bottom:16px}
      .lirich-cookie-close{position:absolute;right:16px;top:16px;border:0;border-radius:50%;width:36px;height:36px;background:#f1eeeb;color:var(--lc-ink);font:400 22px/1 Arial,sans-serif;padding:0}
      .lirich-cookie-option{border-top:1px solid var(--lc-line);padding:14px 0;display:grid;grid-template-columns:1fr auto;align-items:center;gap:4px 12px}
      .lirich-cookie-option p{grid-column:1/-1}
      .lirich-cookie-option span{font-size:13px;color:#65544f}
      .lirich-cookie-option input{accent-color:var(--lc-ink);width:22px;height:22px}
      @media(max-width:765px){.lirich-cookie-banner{display:block;padding:15px 16px}.lirich-cookie-actions{margin-top:8px;display:grid;grid-template-columns:1fr 1fr}.lirich-cookie-manage{grid-column:1/-1;margin:0;min-height:32px;text-align:left}.lirich-cookie-button{padding-inline:8px;white-space:normal}}
    `;
    document.head.append(css);
    const banner = document.createElement('section');
    banner.id = 'lirich-cookie-banner';
    banner.className = 'lirich-cookie-banner';
    banner.setAttribute('aria-labelledby','lirich-cookie-title');
    banner.innerHTML = '<div><h2 id="lirich-cookie-title">Cookie choices</h2><p>Optional analytics helps us improve the site. Rejecting it won’t affect browsing or enquiries.</p></div><div class="lirich-cookie-actions"><button type="button" class="lirich-cookie-manage">Manage preferences</button><button type="button" class="lirich-cookie-button" data-choice="reject">Reject non-essential</button><button type="button" class="lirich-cookie-button" data-choice="allow">Accept</button></div>';
    const dialog = document.createElement('dialog');
    dialog.className = 'lirich-cookie-dialog';
    dialog.id = 'lirich-cookie-dialog';
    dialog.setAttribute('aria-labelledby','lirich-cookie-preference-title');
    dialog.innerHTML = '<button type="button" class="lirich-cookie-close" aria-label="Close preferences">×</button><h2 id="lirich-cookie-preference-title">Cookie preferences</h2><p>Choose whether to allow analytics. You can change your choice at any time from the footer.</p><div class="lirich-cookie-option"><strong>Essential</strong><span>Always on</span><p>Supports basic website functions, including remembering this choice.</p></div><div class="lirich-cookie-option"><label for="lirich-cookie-analytics"><strong>Analytics</strong></label><input id="lirich-cookie-analytics" type="checkbox"><p>Allows Google Analytics to measure visits and how the site is used. It is optional.</p></div><button type="button" class="lirich-cookie-button" data-save>Save preferences</button>';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'lirich-cookie-footer';
    toggle.textContent = 'Cookie preferences';
    toggle.setAttribute('aria-haspopup','dialog');
    toggle.setAttribute('aria-controls',dialog.id);
    const checkbox = dialog.querySelector('input');
    let opener = null;
    function refresh() {
      banner.hidden = preference === 'allow' || preference === 'reject';
    }
    function open(e) {
      opener = e.currentTarget;
      checkbox.checked = preference === 'allow';
      dialog.showModal();
    }
    function apply(value) {
      preference = value;
      if (value === 'allow') enable();
      else disable();
      refresh();
    }
    function choose(value) {
      write(value);
      apply(value);
      if (dialog.open) dialog.close();
      else toggle.focus({preventScroll:true});
    }
    banner.querySelector('.lirich-cookie-manage').addEventListener('click',open);
    toggle.addEventListener('click',open);
    banner.querySelectorAll('[data-choice]').forEach(button => button.addEventListener('click',() => choose(button.dataset.choice)));
    dialog.querySelector('.lirich-cookie-close').addEventListener('click',() => dialog.close());
    dialog.querySelector('[data-save]').addEventListener('click',() => choose(checkbox.checked ? 'allow' : 'reject'));
    dialog.addEventListener('close',() => {
      if (opener && opener.isConnected && !opener.closest('[hidden]')) opener.focus({preventScroll:true});
      else toggle.focus({preventScroll:true});
    });
    (document.querySelector('footer') || document.body).append(toggle);
    document.body.append(banner,dialog);
    refresh();
    if (preference === 'allow') enable();
    else disable();
    window.addEventListener('storage',event => {
      if (event.key === KEY && (event.newValue === 'allow' || event.newValue === 'reject') && event.newValue !== preference) {
        checkbox.checked = event.newValue === 'allow';
        apply(event.newValue);
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once: true});
  else mount();
})();

