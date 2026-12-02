/* Small click tracking for GA4. Loaded on every page after the Google tag.
   - mailto links  -> contact_email_click
   - .cta buttons  -> cta_click (with the link text and target)
   - first-touch UTM / gclid is kept in sessionStorage so the intake form can send it along. */
(function () {
  function send(name, params) {
    if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('mailto:') === 0) {
      send('contact_email_click', { link_url: href, page_path: location.pathname });
    } else if (a.classList.contains('cta')) {
      send('cta_click', { link_text: (a.textContent || '').trim().slice(0, 60), link_url: href, page_path: location.pathname });
    }
  });

  try {
    var q = new URLSearchParams(location.search);
    var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'];
    if (!sessionStorage.getItem('bg_attr')) {
      var attr = { landing: location.pathname, referrer: document.referrer || '' };
      keys.forEach(function (k) { if (q.get(k)) attr[k] = q.get(k); });
      sessionStorage.setItem('bg_attr', JSON.stringify(attr));
    }
  } catch (err) { /* storage blocked: fine */ }
})();
