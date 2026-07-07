// RevOps OS — Main JS

/* ── Active nav highlight ── */
(function () {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-primary a').forEach(a => {
    const href = a.getAttribute('href') || '';
    const base = href.split('#')[0];
    if (base === page || (page === '' && base === 'index.html')) {
      a.classList.add('active');
    } else {
      a.classList.remove('active');
    }
  });
})();

/* ── Sidebar scroll tracking ── */
(function () {
  const sbLinks = document.querySelectorAll('.sb-link[href^="#"]');
  if (!sbLinks.length) return;
  const sections = Array.from(sbLinks)
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);
  const onScroll = () => {
    let active = sections[0];
    sections.forEach(sec => { if (window.scrollY + 120 >= sec.offsetTop) active = sec; });
    sbLinks.forEach(a =>
      a.classList.toggle('active', a.getAttribute('href') === '#' + (active && active.id))
    );
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ── Smooth anchor scroll ── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
});

/* ── Mobile menu ── */
(function () {
  const toggle = document.querySelector('.menu-toggle');
  const nav    = document.querySelector('.nav-primary');
  if (!toggle || !nav) return;
  toggle.addEventListener('click', () => {
    const open = nav.style.display === 'flex';
    nav.style.cssText = open
      ? ''
      : 'display:flex;flex-direction:column;position:fixed;top:63px;left:0;right:0;background:var(--surface,#fff);border-bottom:1px solid var(--border,#E4E4DC);padding:12px 16px;gap:4px;z-index:99;box-shadow:0 8px 24px rgba(0,0,0,0.08)';
  });
})();

/* ── Dark mode ── */
(function () {
  const html  = document.documentElement;
  const saved = localStorage.getItem('ros-theme');
  if (saved === 'dark') html.setAttribute('data-theme', 'dark');

  function syncIcons() {
    const dark = html.getAttribute('data-theme') === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(b => { b.textContent = dark ? '☀' : '☾'; });
  }
  syncIcons();

  document.addEventListener('click', e => {
    if (!e.target.closest('[data-theme-toggle]')) return;
    const isDark = html.getAttribute('data-theme') === 'dark';
    html.setAttribute('data-theme', isDark ? 'light' : 'dark');
    localStorage.setItem('ros-theme', isDark ? 'light' : 'dark');
    syncIcons();
  });
})();

/* ── Search ── */
(function () {
  const IDX = [
    { t: 'ARR Growth Rate', d: '$10–25M target 80–120%. $25–50M: 50–80%. $50–100M: 35–60%.', p: 'metrics.html', a: '#revenue' },
    { t: 'Net Revenue Retention (NRR)', d: 'Target 110%+. Elite 120–130%. The single most important metric in a recurring revenue business.', p: 'metrics.html', a: '#retention' },
    { t: 'Gross Revenue Retention (GRR)', d: 'Target 85–92%. GRR ceiling is 100% — only churn and contraction affect it.', p: 'metrics.html', a: '#retention' },
    { t: 'CAC Payback Period', d: 'Target under 18 months. Elite under 12 months. Formula: CAC ÷ (ACV × Gross Margin).', p: 'metrics.html', a: '#efficiency' },
    { t: 'Magic Number', d: 'GTM efficiency. Target 0.75–1.5. Below 0.5 means stop scaling spend immediately.', p: 'metrics.html', a: '#magic-number' },
    { t: 'Pipeline Coverage', d: 'Target 3–5× pipeline to revenue target. Below 3× is structural failure.', p: 'metrics.html', a: '#coverage' },
    { t: 'Forecast Accuracy', d: 'Target 85–92%. Below 75% means your forecast is storytelling, not operations.', p: 'metrics.html', a: '#forecasting' },
    { t: 'Win Rate', d: 'Target 20–30%. Below 15% signals qualification problems. Above 35% often means too-narrow ICP.', p: 'metrics.html', a: '#funnel' },
    { t: 'Pipeline Velocity', d: 'Formula: Opportunities × Win Rate × Avg Deal Size ÷ Sales Cycle days.', p: 'metrics.html', a: '#velocity' },
    { t: 'Logo Churn Rate', d: 'Annual target: 5–10%. Above 15% is a retention crisis.', p: 'metrics.html', a: '#churn' },
    { t: 'MQL to SQL Conversion', d: 'Target 10–25%. Below 8% signals ICP drift or lead quality issues.', p: 'metrics.html', a: '#funnel' },
    { t: 'Rule of 40', d: 'ARR growth % + FCF margin %. Target 40+. Elite 60+.', p: 'metrics.html', a: '#revenue' },
    { t: 'PLG Metrics', d: 'PQL rate 15–25%, Trial → Paid 8–15%, Time to Activation under 24 hours.', p: 'metrics.html', a: '#plg' },
    { t: 'LTV / CAC Ratio', d: 'Target 3–5×. Below 3× is unsustainable. Above 5× may signal under-investing.', p: 'metrics.html', a: '#efficiency' },
    { t: 'Quota Attainment', d: 'Target 68–80% of reps at quota. Below 55% is a structural compensation or enablement problem.', p: 'metrics.html', a: '#rep-productivity' },
    { t: 'MRR Movement Breakdown', d: 'New, expansion, contraction, churned, reactivated MRR — what each signal means.', p: 'metrics.html', a: '#mrr-movements' },
    { t: 'What is RevOps', d: 'Revenue Operations aligns Sales, Marketing, and Customer Success around shared data, process, and technology.', p: 'playbook.html', a: '#role' },
    { t: 'Forecasting Methodology', d: 'Three-scenario approach: Conservative, Base, and Optimistic anchored to pipeline data, not gut feel.', p: 'playbook.html', a: '#forecasting' },
    { t: 'Weekly Pipeline Review', d: '60-minute structured agenda: coverage check, deal inspection, at-risk deals, forecast update.', p: 'playbook.html', a: '#cadence-weekly' },
    { t: 'Revenue Engine Design', d: 'Full funnel structure from Marketing through CS with SLAs and stage definitions.', p: 'playbook.html', a: '#revenue-engine' },
    { t: 'Operating Cadence', d: 'Daily, weekly, monthly, quarterly rhythm that drives predictable revenue.', p: 'playbook.html', a: '#cadence' },
    { t: 'CRM Selection Guide', d: 'Salesforce vs HubSpot vs Pipedrive — when to use which at each ARR stage.', p: 'stack.html', a: '' },
    { t: 'RevOps Stack by Stage', d: 'Minimum viable stack at $10–25M. Full stack at $25–50M. Advanced stack at $50–100M.', p: 'stack.html', a: '#by-stage' },
    { t: 'Forecasting Tools', d: 'Clari, Gong Forecast, Salesforce Einstein — when to add and which to choose.', p: 'stack.html', a: '' },
    { t: 'Tool Evaluation Framework', d: '4-step process for evaluating any new RevOps tool before buying.', p: 'stack.html', a: '' },
    { t: 'QBR Template', d: 'Quarterly Business Review: half-day agenda with full metrics package and deal review.', p: 'reporting.html', a: '#qbr' },
    { t: 'MBR Template', d: 'Monthly Business Review: 90-minute agenda with full metrics checklist.', p: 'reporting.html', a: '#mbr' },
    { t: 'Board Reporting', d: '5 required elements for board-level revenue reporting done right.', p: 'reporting.html', a: '#board' },
    { t: 'Weekly Forecast Call', d: '30-minute weekly forecast call structure for sales leadership.', p: 'reporting.html', a: '#weekly-forecast' },
    { t: 'Annual Revenue Planning', d: 'Two-pass methodology: Bottoms-up from rep capacity + tops-down from ARR target.', p: 'planning.html', a: '#annual' },
    { t: 'Headcount Modeling', d: 'Sales capacity: rep cohorts × ramp factor × attainment. CS ARR-per-CSM model. SDR model.', p: 'planning.html', a: '#headcount' },
    { t: 'Pipeline Requirements Model', d: 'How to calculate required pipeline from ARR target, win rate, and deal size.', p: 'planning.html', a: '#pipeline-model' },
    { t: 'Scenario Planning', d: 'Conservative, Base, and Optimistic annual scenarios with triggers and contingency actions.', p: 'planning.html', a: '#scenarios' },
    { t: 'AI in RevOps — Where AI Wins', d: 'Pattern recognition, data enrichment, call analysis, automation, forecasting, personalized outreach.', p: 'ai.html', a: '#where-ai-wins' },
    { t: 'What to Automate First', d: 'Priority order for RevOps automation: Do First, Do Second, Do Third.', p: 'ai.html', a: '#automate-first' },
    { t: 'AI Forecasting Tools', d: 'How AI-powered forecasting works and when to add it to your stack.', p: 'ai.html', a: '#ai-forecasting' },
    { t: 'RevOps Glossary', d: 'Definitions for ARR, MRR, NRR, GRR, CAC, LTV, MQL, SQL, PQL and 30+ more terms.', p: 'resources.html', a: '#glossary' },
    { t: 'MEDDIC Qualification', d: 'Metrics, Economic Buyer, Decision Criteria, Decision Process, Identify Pain, Champion.', p: 'resources.html', a: '#frameworks' },
    { t: 'BANT Framework', d: 'Budget, Authority, Need, Timeline — when to use BANT and its limitations.', p: 'resources.html', a: '#frameworks' },
    { t: 'RevOps Red Flags', d: '4 danger signals and 2 warnings that your RevOps function needs urgent attention.', p: 'resources.html', a: '#red-flags' },
    { t: 'Benchmark Cheat Sheet', d: '18 key metrics with below/target/elite thresholds — one-page practitioner reference.', p: 'resources.html', a: '#cheat-sheet' },
    { t: 'When to Hire First RevOps', d: 'Triggers and signals for making the first RevOps hire at a scaling SMB.', p: 'resources.html', a: '#decision' },
    { t: 'Churn Analysis Framework', d: 'Product-fit churn, onboarding churn, economic churn, competitive churn — diagnosis and response.', p: 'metrics.html', a: '#churn' },
  ];

  const PAGE_NAMES = {
    'metrics.html':   'Metrics & Benchmarks',
    'playbook.html':  'RevOps Playbook',
    'stack.html':     'Tools & Stack',
    'reporting.html': 'Reporting',
    'planning.html':  'Planning',
    'ai.html':        'AI in RevOps',
    'resources.html': 'Resources',
    'index.html':     'Home',
  };

  function doSearch(q) {
    if (!q || q.length < 2) return [];
    const ql = q.toLowerCase();
    return IDX.filter(r => r.t.toLowerCase().includes(ql) || r.d.toLowerCase().includes(ql)).slice(0, 9);
  }

  function renderResults(results, q, el) {
    if (!results.length) {
      el.innerHTML = `<div class="search-empty">No results for "<strong>${q}</strong>"</div>`;
      return;
    }
    el.innerHTML = results.map(r => `
      <a href="${r.p}${r.a}" class="search-result">
        <div class="sr-page">${PAGE_NAMES[r.p] || r.p}</div>
        <div class="sr-title">${r.t}</div>
        <div class="sr-desc">${r.d}</div>
      </a>`).join('');
  }

  // Build overlay
  const overlay = document.createElement('div');
  overlay.className = 'search-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.innerHTML = `
    <div class="search-box">
      <div class="search-input-row">
        <span class="search-icon-g">⌕</span>
        <input class="search-input" type="text" placeholder="Search metrics, playbooks, tools…" autocomplete="off" spellcheck="false">
        <button class="search-close" aria-label="Close search">✕</button>
      </div>
      <div class="search-results" id="ros-search-results">
        <div class="search-empty">Type at least 2 characters to search…</div>
      </div>
      <div class="search-hint">↑↓ to navigate · Enter to open · Esc to close · ⌘K anywhere</div>
    </div>`;
  document.body.appendChild(overlay);

  const input   = overlay.querySelector('.search-input');
  const results = overlay.querySelector('#ros-search-results');

  function open()  { overlay.classList.add('open'); setTimeout(() => input.focus(), 40); }
  function close() {
    overlay.classList.remove('open');
    input.value = '';
    results.innerHTML = '<div class="search-empty">Type at least 2 characters to search…</div>';
  }

  document.addEventListener('click', e => { if (e.target.closest('[data-search]')) open(); });
  overlay.querySelector('.search-close').addEventListener('click', close);
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });

  document.addEventListener('keydown', e => {
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && document.activeElement.tagName !== 'INPUT')) {
      e.preventDefault(); open();
    }
    if (e.key === 'Escape' && overlay.classList.contains('open')) close();
  });

  input.addEventListener('input', () => {
    const q = input.value.trim();
    if (q.length < 2) {
      results.innerHTML = '<div class="search-empty">Type at least 2 characters to search…</div>';
    } else {
      renderResults(doSearch(q), q, results);
    }
  });

  // Keyboard navigation inside results
  input.addEventListener('keydown', e => {
    const items = results.querySelectorAll('.search-result');
    if (e.key === 'ArrowDown' && items.length) { e.preventDefault(); items[0].focus(); }
  });
  results.addEventListener('keydown', e => {
    const items = Array.from(results.querySelectorAll('.search-result'));
    const idx   = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' && idx < items.length - 1) { e.preventDefault(); items[idx + 1].focus(); }
    if (e.key === 'ArrowUp')   { e.preventDefault(); idx > 0 ? items[idx - 1].focus() : input.focus(); }
    if (e.key === 'Escape')    close();
  });
})();

/* ── Pipeline Coverage Calculator ── */
function runPipelineCalc() {
  const target  = parseFloat(document.getElementById('cp-target')?.value)  || 0;
  const wr      = parseFloat(document.getElementById('cp-winrate')?.value) / 100 || 0;
  const deal    = parseFloat(document.getElementById('cp-deal')?.value)    || 0;
  const out     = document.getElementById('pipeline-out');
  if (!out) return;
  if (!target || !wr || !deal) { out.classList.remove('show'); return; }

  const reqPipe = target / wr;
  const cov     = reqPipe / target;
  const opps    = Math.ceil(reqPipe / deal);

  let bclass = 'badge-good', blabel = '✓ Healthy Range';
  if (cov < 3)  { bclass = 'badge-bad';  blabel = '⚠ Below Minimum 3×'; }
  if (cov > 5)  { bclass = 'badge-warn'; blabel = '△ Above 5× — Check Qualification'; }
  if (cov > 7)  { bclass = 'badge-bad';  blabel = '⚠ Likely Qualification Problem'; }

  out.classList.add('show');
  out.innerHTML = `
    <div class="calc-out-nums">
      <div class="calc-out-num"><div class="calc-out-val">$${(reqPipe/1000).toFixed(0)}K</div><div class="calc-out-lbl">Required pipeline</div></div>
      <div class="calc-out-num"><div class="calc-out-val">${cov.toFixed(1)}×</div><div class="calc-out-lbl">Coverage ratio</div></div>
      <div class="calc-out-num"><div class="calc-out-val">${opps}</div><div class="calc-out-lbl">Open opportunities needed</div></div>
    </div>
    <div><span class="badge ${bclass}">${blabel}</span></div>
    <div class="calc-out-detail">At a ${(wr*100).toFixed(0)}% win rate and $${(deal/1000).toFixed(0)}K average deal size. Target range: 3–5× coverage. Below 3× = critical risk at quarter-end.</div>`;
}

/* ── CAC Payback Calculator ── */
function runCACCalc() {
  const spend   = parseFloat(document.getElementById('cc-spend')?.value)     || 0;
  const newArr  = parseFloat(document.getElementById('cc-newarr')?.value)    || 0;
  const margin  = parseFloat(document.getElementById('cc-margin')?.value)  / 100 || 0;
  const custs   = parseFloat(document.getElementById('cc-customers')?.value) || 1;
  const out     = document.getElementById('cac-out');
  if (!out) return;
  if (!spend || !newArr || !margin) { out.classList.remove('show'); return; }

  const cac       = spend / custs;
  const acv       = newArr / custs;
  const payback   = (cac / (acv * margin)) * 12;
  const magic     = (newArr * 4) / spend;

  let bclass = 'badge-good', blabel = '✓ Target Range (<18mo)';
  if (payback < 12)  { bclass = 'badge-elite'; blabel = '★ Elite (<12mo)'; }
  if (payback > 18)  { bclass = 'badge-warn';  blabel = '△ Above Target (18–24mo)'; }
  if (payback > 24)  { bclass = 'badge-bad';   blabel = '⚠ High Risk (>24mo)'; }

  let mbclass = 'badge-good', mblabel = `Magic Number ${magic.toFixed(2)} — Healthy`;
  if (magic < 0.5)   { mbclass = 'badge-bad';   mblabel = `Magic Number ${magic.toFixed(2)} — Stop Scaling`; }
  if (magic > 1.5)   { mbclass = 'badge-elite'; mblabel = `Magic Number ${magic.toFixed(2)} — Accelerate`; }

  out.classList.add('show');
  out.innerHTML = `
    <div class="calc-out-nums">
      <div class="calc-out-num"><div class="calc-out-val">${payback.toFixed(1)}mo</div><div class="calc-out-lbl">CAC payback</div></div>
      <div class="calc-out-num"><div class="calc-out-val">$${Math.round(cac/1000)}K</div><div class="calc-out-lbl">Blended CAC</div></div>
      <div class="calc-out-num"><div class="calc-out-val">${magic.toFixed(2)}</div><div class="calc-out-lbl">Magic Number</div></div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">
      <span class="badge ${bclass}">${blabel}</span>
      <span class="badge ${mbclass}">${mblabel}</span>
    </div>
    <div class="calc-out-detail">CAC = S&M spend ÷ new customers. Magic Number = Net New ARR × 4 ÷ Prior-quarter S&M. Target payback &lt;18mo, Magic Number 0.75–1.5.</div>`;
}

/* ── Maturity Assessment ── */
(function () {
  const LEVELS = [
    { name: 'Level 1 — Chaos', desc: 'No standardized process, no reliable forecast. Start with CRM basics, a weekly pipeline review, and consistent stage definitions.' },
    { name: 'Level 2 — Basic Tracking', desc: 'CRM in place but data quality is inconsistent. Reports exist but aren\'t actionable. Focus on data integrity and a repeatable weekly cadence.' },
    { name: 'Level 3 — Predictable', desc: 'You have consistent process and reliable forecasting. Data integrity above 80%. Now optimize velocity, reduce CAC, and formalize the operating cadence.' },
    { name: 'Level 4 — Scalable', desc: 'Data-driven decisions at every level, automated reporting, RevOps as strategic partner. Push to AI augmentation, full funnel attribution, and territory optimization.' },
    { name: 'Level 5 — Optimized', desc: 'AI-augmented operations, full funnel visibility, RevOps driving GTM strategy. Benchmark externally and document your playbook as a competitive asset.' },
  ];
  function lvl(score) {
    if (score <= 2) return 0;
    if (score <= 4) return 1;
    if (score <= 6) return 2;
    if (score <= 8) return 3;
    return 4;
  }

  document.querySelectorAll('.assess-wrap').forEach(wrap => {
    const yBtns  = wrap.querySelectorAll('.assess-yes');
    const nBtns  = wrap.querySelectorAll('.assess-no');
    const bar    = wrap.querySelector('.assess-bar');
    const count  = wrap.querySelector('.assess-count');
    const lEl    = wrap.querySelector('.assess-level');
    const dEl    = wrap.querySelector('.assess-level-desc');
    const sEl    = wrap.querySelector('.assess-score');
    const total  = yBtns.length;

    function update() {
      let score = 0, answered = 0;
      yBtns.forEach((b, i) => {
        const hasAns = b.classList.contains('sel') || nBtns[i]?.classList.contains('sel');
        if (hasAns) answered++;
        if (b.classList.contains('sel')) score++;
      });
      if (bar)   bar.style.width = (answered / total * 100) + '%';
      if (count) count.textContent = `${answered}/${total} answered`;
      if (sEl)   sEl.textContent = answered ? score : '—';
      if (answered === total) {
        const l = LEVELS[lvl(score)];
        if (lEl) lEl.textContent = l.name;
        if (dEl) dEl.textContent = l.desc;
      } else {
        if (lEl) lEl.textContent = 'Answer all questions to see your result';
        if (dEl) dEl.textContent = '';
      }
    }

    yBtns.forEach((btn, i) => btn.addEventListener('click', () => {
      btn.classList.toggle('sel');
      if (btn.classList.contains('sel')) nBtns[i]?.classList.remove('sel');
      update();
    }));
    nBtns.forEach((btn, i) => btn.addEventListener('click', () => {
      btn.classList.toggle('sel');
      if (btn.classList.contains('sel')) yBtns[i]?.classList.remove('sel');
      update();
    }));
    update();
  });
})();

/* ── Anchor copy-links on headings ── */
(function () {
  document.querySelectorAll('.section h2, .section h3').forEach(el => {
    const id = el.id || el.closest('section[id]')?.id;
    if (!id) return;
    const btn = document.createElement('button');
    btn.className = 'anc-btn';
    btn.title = 'Copy link to this section';
    btn.textContent = '#';
    btn.addEventListener('click', () => {
      const url = `${location.origin}${location.pathname}#${id}`;
      navigator.clipboard?.writeText(url).then(() => {
        btn.textContent = '✓';
        setTimeout(() => { btn.textContent = '#'; }, 1600);
      }).catch(() => {});
    });
    el.appendChild(btn);
  });
})();
