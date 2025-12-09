(function () {
  const st = {
    fcp: null,
    lcp: null,
    cls: 0,
    tbt: 0,
    bytes: 0,
    req: 0,
    nav: null
  };

  const fmtMs = v => (v == null ? '-' : (v | 0) + ' ms');
  const fmtKB = v => (v ? (v / 1024).toFixed(1) + ' KB' : '-');

  new PerformanceObserver(list => {
    const e = list.getEntries().find(e => e.name === 'first-contentful-paint');
    if (e && st.fcp == null) st.fcp = e.startTime;
  }).observe({ type: 'paint', buffered: true });

  new PerformanceObserver(list => {
    const e = list.getEntries().pop();
    if (e) st.lcp = e.renderTime || e.loadTime || e.startTime;
  }).observe({ type: 'largest-contentful-paint', buffered: true });

  new PerformanceObserver(list => {
    for (const e of list.getEntries()) if (!e.hadRecentInput) st.cls += e.value;
  }).observe({ type: 'layout-shift', buffered: true });

  new PerformanceObserver(list => {
    for (const e of list.getEntries()) {
      const over = e.duration - 50;
      if (over > 0) st.tbt += over;
    }
  }).observe({ entryTypes: ['longtask'] });

//Collecte des ressources //

  function collect() {
    const res = performance.getEntriesByType('resource');
    st.req = res.length + 1;

    let total = 0;
    for (const r of res) {
      total += r.transferSize || r.encodedBodySize || 0;
    }
    st.bytes = total;

    st.nav = performance.getEntriesByType('navigation')[0] || null;
  }

  const panel = document.createElement('div');
  panel.id = 'perf-panel';
  panel.style.cssText = `
    position:fixed;right:16px;bottom:16px;z-index:9999;
    width:300px;padding:10px;border-radius:10px;
    color:#fff;background:rgba(5,5,15,.85);font-family:system-ui;
    font-size:13px;line-height:1.4;border:1px solid rgba(255,255,255,.15)
  `;
  panel.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
      <strong>Perfs</strong>
      <div>
        <button id="m-ref" style="padding:4px 8px;border-radius:6px;border:0;background:#7C5CFF;color:#fff">Mesurer</button>
        <button id="m-close" style="padding:4px 8px;border-radius:6px;border:1px solid #999;background:transparent;color:#ccc">×</button>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
      <div>FCP<br><b id="m-fcp">-</b></div>
      <div>LCP<br><b id="m-lcp">-</b></div>
      <div>CLS<br><b id="m-cls">-</b></div>
      <div>TBT<br><b id="m-tbt">-</b></div>
      <div>Requêtes<br><b id="m-req">-</b></div>
      <div>Poids<br><b id="m-bytes">-</b></div>
    </div>
  `;

  document.addEventListener('DOMContentLoaded', () => document.body.appendChild(panel));

  function update() {
    collect();
    panel.querySelector('#m-fcp').textContent = fmtMs(st.fcp);
    panel.querySelector('#m-lcp').textContent = fmtMs(st.lcp);
    panel.querySelector('#m-cls').textContent = st.cls.toFixed(3);
    panel.querySelector('#m-tbt').textContent = fmtMs(st.tbt);
    panel.querySelector('#m-req').textContent = st.req;
    panel.querySelector('#m-bytes').textContent = fmtKB(st.bytes);

    window.__metrics = {
      fcp: st.fcp,
      lcp: st.lcp,
      cls: st.cls,
      tbtApprox: st.tbt,
      totalRequests: st.req,
      totalBytes: st.bytes,
      navigation: st.nav
    };
  }

  document.addEventListener('click', e => {
    if (e.target.id === 'm-ref') update();
    if (e.target.id === 'm-close') panel.remove();
  });

  addEventListener('load', () => setTimeout(update, 0));
})();
