/* 首頁互動：收費簡介表、資訊圖表、捲動揭露、數字滾動、浪費計算器、一次性 vs 循環比較 */
document.addEventListener('DOMContentLoaded', () => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- 收費簡介表（資料來自 data.js，改價格只要改一處） ---- */
  const P = HY.PLANS, dep = HY.DEPOSIT.body + HY.DEPOSIT.head;
  const cols = ['payg', 'lite', 'full'];
  const rows = [
    ['月費', id => P[id].price ? `<b class="pt-price">${HY.nt(P[id].price)}</b><small>／月</small>` : '<b class="pt-price">免月費</b>'],
    ['適合', id => P[id].for],
    ['押金', id => P[id].bottlesFree ? `${P[id].bottlesFree} 組免押金` : `每組 ${HY.nt(dep)}<small>（瓶身 ${HY.DEPOSIT.body}＋瓶頭 ${HY.DEPOSIT.head}，歸還全退）</small>`],
    ['內容物', id => P[id].credit ? `含 ${HY.nt(P[id].credit)} 額度` : '依用量計價'],
    ['換瓶消毒', id => P[id].price ? P[id].swaps : `每次 ${HY.nt(HY.SWAP_FEE)} 服務費`],
  ];
  HY.$('#plan-table').innerHTML = `
    <thead><tr><th></th>${cols.map(id => `<th class="${id === 'lite' ? 'hl' : ''}">${id === 'lite' ? '<span class="pt-badge">最多人選</span>' : ''}${P[id].name}<span class="en">${P[id].en}</span></th>`).join('')}</tr></thead>
    <tbody>${rows.map(([k, f]) => `<tr><th scope="row">${k}</th>${cols.map(id => `<td class="${id === 'lite' ? 'hl' : ''}">${f(id)}</td>`).join('')}</tr>`).join('')}
    <tr class="pt-cta"><th></th>${cols.map(id => `<td class="${id === 'lite' ? 'hl' : ''}"><a class="btn btn-sm ${id === 'lite' ? '' : 'btn-ghost'}" href="${id === 'payg' ? 'quiz.html' : 'plans.html'}">${id === 'payg' ? '先去試色' : '了解方案'}</a></td>`).join('')}</tr></tbody>`;

  // 手機版：同樣資料改成直排卡片
  HY.$('#plan-mini').innerHTML = cols.map(id => `
    <div class="pm ${id === 'lite' ? 'hl' : ''}">
      <div class="pm-head"><div><b>${P[id].name}</b><span class="en">${P[id].en}</span></div>${id === 'lite' ? '<span class="pt-badge">最多人選</span>' : ''}</div>
      <dl>${rows.map(([k, f]) => `<dt>${k}</dt><dd>${f(id)}</dd>`).join('')}</dl>
    </div>`).join('');

  /* ---- 評價 ---- */
  HY.$('#reviews').innerHTML = HY.REVIEWS.default.map(r => `
    <article class="review">
      <div class="stars" aria-label="${r.stars} 顆星">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</div>
      <p>${HY.esc(r.text)}</p>
      <div class="meta">${r.skin.map(s => `<span class="tag">${s}</span>`).join('')}<span class="tag tag-olive">已循環 ${r.cycles} 次</span></div>
      <div class="who"><span class="avatar">${r.name[0]}</span><span class="small">${r.name}</span></div>
    </article>`).join('');

  /* ---- 資訊圖表素材 ---- */
  const bottleIco = '<svg viewBox="0 0 20 40"><rect x="7" y="0" width="6" height="7" rx="1.5" class="cap"/><rect x="2" y="8" width="16" height="32" rx="4"/></svg>';
  HY.$('#ig-bottles').innerHTML = Array.from({ length: 12 }, (_, i) => `<i style="transition-delay:${i * 60}ms">${bottleIco}</i>`).join('');
  // 抽屜：58 件彩妝，17 件幾乎沒用過（散落分布）
  const unused = new Set([2, 5, 9, 12, 16, 19, 23, 27, 30, 34, 37, 41, 44, 48, 51, 54, 57]);
  HY.$('#drawer').innerHTML = Array.from({ length: 58 }, (_, i) => `<i class="${unused.has(i) ? 'hl' : ''}" style="transition-delay:${i * 14}ms"></i>`).join('');

  /* ---- 數字滾動 ---- */
  function countUp(el) {
    const to = +el.dataset.count; const dur = 1400; const t0 = performance.now();
    if (reduce) { el.textContent = to.toLocaleString('en-US'); return; }
    const tick = now => {
      const p = Math.min(1, (now - t0) / dur); const e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e).toLocaleString('en-US');
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---- 捲動揭露 ---- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      HY.$$('[data-count]', en.target).forEach(countUp);
      if (en.target.classList.contains('vs')) drawVs();
      io.unobserve(en.target);
    });
  }, { threshold: 0.2 });
  HY.$$('.reveal').forEach(el => io.observe(el));

  /* ---- 浪費計算器 ---- */
  const PACK_G = 35, CYCLES = 10;
  const wNew = HY.$('#w-new'), wIdle = HY.$('#w-idle'), wPrice = HY.$('#w-price');
  function calc() {
    const n = +wNew.value, idle = +wIdle.value / 100, price = +wPrice.value;
    HY.$('#o-new').textContent = n; HY.$('#o-idle').textContent = Math.round(idle * 100) + '%'; HY.$('#o-price').textContent = HY.nt(price);
    const idleN = Math.round(n * idle);
    const kg = n * PACK_G / 1000;
    const glass = Math.max(1, Math.ceil(n / CYCLES)); // 循環瓶：每支用 10 次
    HY.$('#r-pack').innerHTML = `${n}<small>件</small>`;
    HY.$('#r-idle').innerHTML = `${idleN}<small>件</small>`;
    HY.$('#r-money').textContent = HY.nt(idleN * price);
    HY.$('#r-kg').innerHTML = `${kg.toFixed(2)}<small>kg</small>`;
    HY.$('#r-switch').textContent = `改用 HYACINTH 循環瓶，一年可少丟 ${n - glass} 件包裝`;
    HY.$('#r-switch-sub').textContent = `${n} 次補充只需要約 ${glass} 支玻璃瓶身循環使用。先在門市試色再帶走、小容量用完再換，減少那 ${idleN} 件沒用完的浪費。`;
  }
  [wNew, wIdle, wPrice].forEach(i => i.addEventListener('input', calc));
  calc();

  /* ---- 一次性 vs 循環 ---- */
  let years = 1;
  function drawVs() {
    const single = 3 * 4 * years; // 3 項 × 每年 4 瓶
    const reuse = 3;              // 3 支瓶身重複使用
    const max = 3 * 4 * 5;
    HY.$('#vs-single').style.width = (single / max * 100) + '%';
    HY.$('#vs-reuse').style.width = Math.max(2, reuse / max * 100) + '%';
    HY.$('#vs-single-v').innerHTML = `${single}<small>件</small>`;
    HY.$('#vs-reuse-v').innerHTML = `${reuse}<small>支</small>`;
    HY.$('#vs-saved').textContent = single - reuse;
  }
  HY.$('#vs-years').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    HY.$$('#vs-years button').forEach(x => x.classList.remove('on')); b.classList.add('on');
    years = +b.dataset.y; drawVs();
  });
});
