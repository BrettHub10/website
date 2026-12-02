/* Project intake form on /contact/.
   Submissions go to a private Google Form in Brett's account
   ("brettgifford.com project intake"), which emails him on each response.
   On success it fires GA4 generate_lead, plus qualify_lead when the budget is $5k+. */
(function () {
  var ACTION = 'https://docs.google.com/forms/d/e/1FAIpQLSciDaIlKsg5ULZXDVWQZgY-fy8LUUc76536l-hzXL0U062DjA/formResponse';
  var ENTRY = {
    name: 'entry.943947844',
    email: 'entry.1320023717',
    company: 'entry.369245711',
    service: 'entry.514203305',
    stage: 'entry.1224648938',
    budget: 'entry.1246308945',
    timeline: 'entry.1296842071',
    details: 'entry.1582476876',
    source: 'entry.294650289',
    attribution: 'entry.2055246499'
  };
  var QUALIFIED = ['$5,000 to $15,000', '$15,000 to $30,000', '$30,000+'];

  var form = document.getElementById('lead-form');
  if (!form) return;
  var status = document.getElementById('form-status');
  var done = document.getElementById('form-done');

  // Preselect a service when linked as /contact/?service=geo etc.
  var pre = { brand: 'Brand identity', web: 'Website', geo: 'AI search visibility', startup: 'Startup launch kit', system: 'AI brand system' };
  var want = new URLSearchParams(location.search).get('service');
  if (want && pre[want]) {
    var box = form.querySelector('input[name=service][value="' + pre[want] + '"]');
    if (box) box.checked = true;
  }

  function val(name) {
    var el = form.elements[name];
    if (!el) return '';
    if (el.length !== undefined && el.tagName !== 'SELECT') {
      var out = [];
      for (var i = 0; i < el.length; i++) if (el[i].checked) out.push(el[i].value);
      return out.join(', ');
    }
    return (el.value || '').trim();
  }

  function fail(msg, field) {
    status.textContent = msg;
    if (field) {
      var f = form.querySelector('[name=' + field + ']');
      if (f && f.focus) f.focus();
    }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.textContent = '';

    if (val('website2')) return; // honeypot: bots fill it, people never see it

    var data = {
      name: val('name'), email: val('email'), company: val('company'),
      service: val('service'), stage: val('stage'), budget: val('budget'),
      timeline: val('timeline'), details: val('details'), source: val('source')
    };

    if (!data.name) return fail('Please add your name.', 'name');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return fail('Please add a valid email so I can reply.', 'email');
    if (!data.service) return fail('Pick at least one thing you need (or "Not sure yet").', 'service');
    if (!data.stage) return fail('Pick the kind of company.', 'stage');
    if (!data.budget) return fail('Pick a budget range. A rough guess is fine.', 'budget');
    if (!data.timeline) return fail('Pick a timeline.', 'timeline');
    if (data.details.length < 10) return fail('Tell me a little about the project.', 'details');

    var attr = '';
    try { attr = sessionStorage.getItem('bg_attr') || ''; } catch (err) {}
    data.attribution = attr;

    var body = new URLSearchParams();
    Object.keys(ENTRY).forEach(function (k) { body.append(ENTRY[k], data[k] || ''); });

    var btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    btn.textContent = 'Sending...';

    fetch(ACTION, { method: 'POST', mode: 'no-cors', body: body })
      .then(function () {
        var params = {
          service: data.service, company_stage: data.stage,
          budget: data.budget, timeline: data.timeline, lead_source: data.source || '(not set)'
        };
        if (typeof window.gtag === 'function') {
          window.gtag('event', 'generate_lead', params);
          if (QUALIFIED.indexOf(data.budget) !== -1) window.gtag('event', 'qualify_lead', params);
        }
        form.style.display = 'none';
        done.classList.add('show');
        done.scrollIntoView({ behavior: 'smooth', block: 'center' });
      })
      .catch(function () {
        btn.disabled = false;
        btn.textContent = 'Send it →';
        fail('That did not go through. Please email brettmgifford@gmail.com instead, sorry about that.');
      });
  });
})();
