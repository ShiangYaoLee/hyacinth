/* 方案卡片（首頁與方案頁共用） */
HY.renderPlanCards = function (el, { onPick } = {}) {
  const st = HY.load();
  el.innerHTML = ['payg', 'lite', 'full'].map(k => {
    const p = HY.PLANS[k];
    const featured = k === 'lite';
    const current = st.plan === k;
    return `<div class="plan ${featured ? 'featured' : ''}">
      ${featured ? '<span class="ribbon">最多人選擇</span>' : ''}
      <div class="name">${p.name}<span class="en">${p.en}</span></div>
      <div class="for">${p.for}</div>
      <div class="price">${p.price ? HY.nt(p.price).replace('NT$', '<small style="margin:0 2px 0 0">NT$</small>') : '<span style="font-size:.7em">依用量</span>'}${p.price ? '<small>／月</small>' : ''}</div>
      <div class="price-note">${p.price ? `含 ${HY.nt(p.credit)} 內容物額度・${p.swaps}換瓶` : '押金歸還全額退，無月費'}</div>
      <ul>${p.features.map(([t, ok]) => `<li class="${ok ? '' : 'no'}">${t}</li>`).join('')}</ul>
      ${k === 'payg'
        ? `<a class="btn btn-ghost btn-block" href="quiz.html">先去試色</a>`
        : current
          ? `<button class="btn btn-ghost btn-block" disabled>目前方案</button>`
          : `<button class="btn ${featured ? '' : 'btn-ghost'} btn-block" data-pick="${k}">選擇${p.name}方案</button>`}
    </div>`;
  }).join('');
  if (el._bound) return; el._bound = true;
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-pick]'); if (!b) return;
    const k = b.dataset.pick; const p = HY.PLANS[k];
    const body = HY.modal(`訂閱${p.name}方案`, `
      <p>每月 <b>${HY.nt(p.price)}</b>，含 ${HY.nt(p.credit)} 內容物額度、${p.bottlesFree} 組瓶身免押金、${p.swaps}換瓶。</p>
      <div class="note-free">✓ 無綁約，隨時取消。升級後，目前手上瓶身的押金會自動轉為首月折抵。</div>
      <p class="small muted">原型展示：不會真的扣款。</p>
      <button class="btn btn-block" id="confirm-plan">確認訂閱（示意）</button>`);
    HY.$('#confirm-plan', body).addEventListener('click', () => {
      const s = HY.load(); s.plan = k; s.credit = 0; s.swapsUsed = 0;
      s.history.unshift({ t: Date.now(), text: `升級為 ${p.name} 方案`, amt: '−' + HY.nt(p.price) });
      HY.save(s); HY.closeModal(); HY.toast(`已切換為「${p.name}」方案`);
      HY.renderPlanCards(el);
      if (onPick) onPick(k);
    });
  });
};
