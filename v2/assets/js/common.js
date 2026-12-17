/* =========================================================
   HYACINTH 共用功能：導覽列、頁尾、瓶身 SVG、QR、狀態、提示
   ========================================================= */
(function () {
  const HY = window.HY;

  /* ---------- 小工具 ---------- */
  HY.$ = (s, el = document) => el.querySelector(s);
  HY.$$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  HY.nt = n => 'NT$' + Math.round(n).toLocaleString('en-US');
  HY.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  HY.param = k => new URLSearchParams(location.search).get(k);
  HY.product = id => HY.PRODUCTS.find(p => p.id === id);
  HY.station = id => HY.STATIONS.find(s => s.id === id);

  /* ---------- 標誌 ---------- */
  HY.logoHTML = () => '<img class="logo-img" src="assets/img/logo.png" alt="HYACINTH">';

  /* ---------- 瓶身 SVG（比照實作作品：方形厚玻璃＋銅色瓶頭） ---------- */
  let uid = 0;
  HY.bottleSVG = function ({ head = 'pump', liquid = '#D7B79C', level = 0.78, label = '', code = '', w } = {}) {
    const id = 'b' + (++uid);
    const fillTop = 96 + (1 - level) * 118;
    const heads = {
      pump: `<rect x="34" y="50" width="32" height="20" rx="2" fill="url(#cu${id})"/>
             <rect x="46" y="30" width="8" height="22" fill="url(#cu${id})"/>
             <rect x="30" y="20" width="36" height="12" rx="3" fill="url(#cu${id})"/>
             <rect x="64" y="23" width="16" height="5" rx="2" fill="url(#cu${id})"/>`,
      dropper: `<rect x="36" y="44" width="28" height="26" rx="2" fill="url(#cu${id})"/>
                <path d="M40 44 C 38 22, 44 12, 50 12 C 56 12, 62 22, 60 44 Z" fill="#3A302A"/>
                <path d="M44 40 C 43 26, 46 18, 50 17" stroke="rgba(255,255,255,.25)" stroke-width="2" fill="none"/>`,
      brush: `<rect x="36" y="6" width="28" height="64" rx="3" fill="url(#cu${id})"/>
              <g stroke="rgba(60,35,20,.22)" stroke-width="1">${[42, 48, 54, 60].map(x => `<line x1="${x}" y1="8" x2="${x}" y2="68"/>`).join('')}</g>`,
      spray: `<rect x="34" y="52" width="32" height="18" rx="2" fill="url(#cu${id})"/>
              <rect x="38" y="24" width="24" height="30" rx="3" fill="url(#cu${id})"/>
              <circle cx="44" cy="34" r="2" fill="#3A302A"/>`,
      spatula: `<rect x="30" y="44" width="40" height="26" rx="3" fill="url(#cu${id})"/>
                <g stroke="rgba(60,35,20,.22)" stroke-width="1">${[36, 42, 48, 54, 60, 66].map(x => `<line x1="${x}" y1="46" x2="${x}" y2="68"/>`).join('')}</g>`,
    };
    return `<svg viewBox="0 0 100 240" ${w ? `width="${w}"` : ''} xmlns="http://www.w3.org/2000/svg" role="img" aria-label="HYACINTH 玻璃瓶">
      <defs>
        <linearGradient id="cu${id}" x1="0" x2="1">
          <stop offset="0" stop-color="#7A4C35"/><stop offset=".35" stop-color="#E4C2A7"/>
          <stop offset=".55" stop-color="#B9876A"/><stop offset="1" stop-color="#6B4230"/>
        </linearGradient>
        <linearGradient id="gl${id}" x1="0" x2="1">
          <stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".12" stop-color="#ffffff" stop-opacity=".12"/>
          <stop offset=".85" stop-color="#ffffff" stop-opacity=".08"/><stop offset="1" stop-color="#ffffff" stop-opacity=".5"/>
        </linearGradient>
        <linearGradient id="lq${id}" x1="0" x2="1">
          <stop offset="0" stop-color="${liquid}" stop-opacity=".95"/><stop offset=".5" stop-color="${liquid}"/>
          <stop offset="1" stop-color="${liquid}" stop-opacity=".8"/>
        </linearGradient>
        <clipPath id="cv${id}"><rect x="22" y="92" width="56" height="124" rx="4"/></clipPath>
      </defs>
      <rect x="40" y="66" width="20" height="14" fill="#E9E4DC" stroke="rgba(0,0,0,.08)"/>
      <rect x="12" y="76" width="76" height="160" rx="9" fill="rgba(235,232,226,.55)" stroke="rgba(120,110,100,.35)"/>
      <g clip-path="url(#cv${id})">
        <rect x="22" y="${fillTop}" width="56" height="${216 - fillTop + 4}" fill="url(#lq${id})"/>
        <rect x="22" y="${fillTop}" width="56" height="2" fill="rgba(255,255,255,.35)"/>
      </g>
      <rect x="22" y="92" width="56" height="124" rx="4" fill="none" stroke="rgba(255,255,255,.5)"/>
      <rect x="12" y="76" width="76" height="160" rx="9" fill="url(#gl${id})"/>
      <rect x="16" y="218" width="68" height="14" rx="4" fill="rgba(255,255,255,.28)"/>
      ${label ? `<rect x="26" y="104" width="30" height="40" fill="rgba(250,247,242,.82)"/>
        <text x="29" y="113" font-family="Helvetica, Arial" font-size="5" letter-spacing=".5" fill="#4E3D31">${HY.esc(label)}</text>
        <text x="29" y="122" font-family="Helvetica, Arial" font-size="4.5" fill="#4E3D31">${HY.esc(code)}</text>` : ''}
      <text transform="translate(70 212) rotate(-90)" font-family="Cormorant Garamond, Times New Roman, serif" font-size="11" letter-spacing="2.5" fill="rgba(60,48,40,.7)">HYΛCINTH</text>
      ${heads[head] || heads.pump}
    </svg>`;
  };

  /* ---------- 產品實拍照（assets/img/），CAT_IMG 為依類型的備援 ---------- */
  HY.CAT_IMG = { base: 'assets/img/angle-pump.jpg', care: 'assets/img/angle-spray.jpg', lip: 'assets/img/angle-brush.jpg' };
  // 商品照依 HY.PRODUCT_IMG（data.js）：有傳色號就用該色號的圖，否則用列表圖；沒設定的退回依類型
  HY.productImg = (p, shade) => {
    const m = (HY.PRODUCT_IMG || {})[p.id] || {};
    const i = shade ? p.shades.indexOf(shade) : -1;
    const f = (m.shades && i >= 0 && m.shades[i]) || m.card;
    const src = f ? `assets/img/${f}.jpg` : (HY.CAT_IMG[p.cat] || HY.CAT_IMG.base);
    return `<img class="prod-photo" src="${src}" alt="${HY.esc(p.name)}${shade ? ' ' + HY.esc(shade.name) : ''} 玻璃瓶身" loading="lazy">`;
  };

  /* ---------- 假 QR Code（依 seed 產生，固定樣式） ---------- */
  HY.qrSVG = function (seed = 'HY') {
    let h = 2166136261;
    for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; };
    const n = 25; let cells = '';
    const finder = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (finder(x, y)) continue;
      if (rnd() > 0.52) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    }
    const finderBox = (x, y) => `<path d="M${x} ${y}h7v7h-7z M${x + 1} ${y + 1}v5h5v-5z" fill-rule="evenodd"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
    return `<svg viewBox="-1 -1 ${n + 2} ${n + 2}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" role="img" aria-label="QR Code">
      <rect x="-1" y="-1" width="${n + 2}" height="${n + 2}" fill="#fff"/>
      <g fill="#2A2622">${cells}${finderBox(0, 0)}${finderBox(n - 7, 0)}${finderBox(0, n - 7)}</g></svg>`;
  };

  /* ---------- 使用者狀態（localStorage，失敗時用記憶體） ---------- */
  const KEY = 'hyacinth_proto_v1';
  const DAY = 86400000;
  let memory = null;
  function defaultState() {
    const now = Date.now();
    const mk = (id, product, shade, size, head, days, remain, sterile, cyclesOfBottle) => ({
      id, product, shade, size, head, days, openedAt: now - (days - remain) * DAY, sterile, cyclesOfBottle,
      deposit: HY.DEPOSIT.body + HY.DEPOSIT.head,
    });
    return {
      plan: 'payg',
      user: 'Mia',
      bottles: [
        mk('B-2041', 'foundation', '02 自然膚', 30, 'pump', 90, 9, 'HY-2611-1187-C', 6),
        mk('B-1736', 'serum', '原液', 30, 'dropper', 60, 33, 'HY-2611-0952-A', 11),
        mk('B-3302', 'lip', '01 酒紅', 6, 'brush', 120, 84, 'HY-2610-2210-B', 3),
      ],
      returned: 7,
      credit: 0,
      swapsUsed: 0,
      refundBalance: 0,
      history: [
        { t: now - 18 * DAY, text: '於 純回收站｜捷運台北車站 歸還 化妝水瓶身', amt: '+NT$380' },
        { t: now - 33 * DAY, text: '於 白瓷 Beauty Lab 南西 預約換瓶 精華 30ml', amt: '−NT$680' },
      ],
      trialCard: null,
      bookings: [],
    };
  }
  HY.load = function () {
    if (memory) return memory;
    try {
      const raw = localStorage.getItem(KEY);
      memory = raw ? JSON.parse(raw) : defaultState();
    } catch (e) { memory = defaultState(); }
    return memory;
  };
  HY.save = function (st) {
    memory = st;
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* 私密模式時僅保留於記憶體 */ }
  };
  HY.reset = function () { memory = defaultState(); HY.save(memory); };
  HY.remainingDays = b => Math.max(0, Math.ceil(b.days - (Date.now() - b.openedAt) / DAY));

  /* ---------- 提示 / 對話框 ---------- */
  HY.toast = function (msg) {
    let t = HY.$('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600);
  };
  HY.modal = function (title, html) {
    let bd = HY.$('#hy-modal');
    if (!bd) {
      bd = document.createElement('div'); bd.id = 'hy-modal'; bd.className = 'modal-backdrop';
      bd.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="modal-head"><h3></h3><button class="close-x" aria-label="關閉">×</button></div><div class="modal-body"></div></div>`;
      document.body.appendChild(bd);
      bd.addEventListener('click', e => { if (e.target === bd || e.target.closest('.close-x')) HY.closeModal(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape') HY.closeModal(); });
    }
    HY.$('h3', bd).textContent = title;
    HY.$('.modal-body', bd).innerHTML = html;
    requestAnimationFrame(() => bd.classList.add('open'));
    return HY.$('.modal-body', bd);
  };
  HY.closeModal = () => { const bd = HY.$('#hy-modal'); if (bd) bd.classList.remove('open'); };

  /* ---------- 預約換瓶（商品頁、地圖、我的瓶身共用） ---------- */
  HY.timeSlots = function () {
    const out = []; const d = new Date();
    for (let i = 0; i < 4; i++) {
      const day = new Date(d.getTime() + i * DAY);
      const lbl = i === 0 ? '今天' : i === 1 ? '明天' : `${day.getMonth() + 1}/${day.getDate()}`;
      out.push({ day: lbl, slots: ['12:00–14:00', '14:00–17:00', '17:00–19:00', '19:00–21:00'] });
    }
    return out;
  };
  HY.openBooking = function ({ productId, storeId, shade, size } = {}) {
    const st = HY.load();
    const stores = HY.STATIONS.filter(s => s.type === 'store');
    const products = HY.PRODUCTS;
    const sel = { productId: productId || products[0].id, storeId: storeId || stores[0].id, slot: null };
    const days = HY.timeSlots();
    const body = HY.modal('預約到店換瓶', `
      <div class="modal-steps"><i class="on"></i><i class="on"></i><i></i></div>
      <div class="form-row"><label for="bk-p">品項</label>
        <select id="bk-p" class="input">${products.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}</select></div>
      <div class="form-row"><label for="bk-shade">色號／容量</label>
        <select id="bk-shade" class="input"></select></div>
      <div class="form-row"><label for="bk-s">取貨門市</label>
        <select id="bk-s" class="input">${stores.map(s => `<option value="${s.id}">${s.name}（${s.district}）</option>`).join('')}</select></div>
      <div class="form-row"><label>取貨時段</label>
        <div id="bk-slots">${days.map((d, di) => `<div class="small muted" style="margin:8px 0 6px">${d.day}</div>
          <div class="chips">${d.slots.map((s, si) => `<button type="button" class="chip" data-slot="${d.day} ${s}" ${di === 0 && si < 1 ? 'disabled style="opacity:.35"' : ''}>${s}</button>`).join('')}</div>`).join('')}</div></div>
      <div class="calc-box small" id="bk-sum"></div>
      <button class="btn btn-block" id="bk-go" disabled>確認預約並產生取貨 QR</button>`);
    const pSel = HY.$('#bk-p', body), sSel = HY.$('#bk-s', body), shSel = HY.$('#bk-shade', body);
    pSel.value = sel.productId; sSel.value = sel.storeId;
    const fillShades = () => {
      const p = HY.product(pSel.value);
      shSel.innerHTML = p.shades.flatMap(sh => p.sizes.map(z => `<option value="${sh.name}|${z.ml}">${sh.name}・${z.ml}ml（${HY.nt(z.price)}）</option>`)).join('');
      if (shade && size) shSel.value = `${shade}|${size}`;
      summary();
    };
    const summary = () => {
      const p = HY.product(pSel.value); const [, ml] = shSel.value.split('|');
      const z = p.sizes.find(x => x.ml === +ml) || p.sizes[0];
      const plan = HY.PLANS[st.plan];
      const creditLeft = Math.max(0, plan.credit - st.credit);
      const cover = Math.min(creditLeft, z.price);
      const fee = st.plan === 'payg' || (st.plan === 'lite' && st.swapsUsed >= 1) ? HY.SWAP_FEE : 0;
      HY.$('#bk-sum', body).innerHTML = `
        <div class="line-item"><span>內容物 ${z.ml}ml</span><span>${HY.nt(z.price)}</span></div>
        ${plan.credit ? `<div class="line-item"><span>${plan.name}方案額度折抵</span><span>−${HY.nt(cover)}</span></div>` : ''}
        <div class="line-item"><span>換瓶消毒服務費</span><span>${fee ? HY.nt(fee) : '方案免費'}</span></div>
        <div class="line-item"><span>瓶身</span><span>沿用手上空瓶換新（不另收押金）</span></div>
        <div class="line-item eq"><span>到店支付</span><span>${HY.nt(z.price - cover + fee)}</span></div>`;
      sel.price = z.price - cover + fee; sel.cover = cover; sel.ml = z.ml;
    };
    pSel.addEventListener('change', () => { shade = null; fillShades(); });
    shSel.addEventListener('change', summary);
    HY.$('#bk-slots', body).addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b || b.disabled) return;
      HY.$$('#bk-slots .chip', body).forEach(c => c.classList.remove('on')); b.classList.add('on');
      sel.slot = b.dataset.slot; HY.$('#bk-go', body).disabled = false;
    });
    HY.$('#bk-go', body).addEventListener('click', () => {
      const p = HY.product(pSel.value), s = HY.station(sSel.value); const [sh] = shSel.value.split('|');
      const code = 'RF-' + Math.random().toString(36).slice(2, 7).toUpperCase();
      const s2 = HY.load();
      s2.bookings.unshift({ code, product: p.id, shade: sh, ml: sel.ml, store: s.id, slot: sel.slot, price: sel.price, t: Date.now() });
      s2.credit += sel.cover; s2.swapsUsed += 1;
      s2.history.unshift({ t: Date.now(), text: `預約 ${s.name} ${sel.slot} 換瓶：${p.name}`, amt: sel.price ? '−' + HY.nt(sel.price) : '額度折抵' });
      HY.save(s2);
      HY.$('.modal-steps', body).innerHTML = '<i class="on"></i><i class="on"></i><i class="on"></i>';
      body.innerHTML = `<div class="modal-steps"><i class="on"></i><i class="on"></i><i class="on"></i></div>
        <div class="center">
          <span class="tag tag-olive">預約成功</span>
          <h3 style="margin:14px 0 4px">到店出示 QR，免排隊換瓶</h3>
          <p class="muted small">${HY.esc(s.name)}・${HY.esc(sel.slot)}</p>
          <div style="width:180px;margin:0 auto 14px;background:#fff;padding:10px;border-radius:12px">${HY.qrSVG(code)}</div>
          <p class="small">取貨碼 <b style="letter-spacing:.1em">${code}</b></p>
          <div class="calc-box small" style="text-align:left">
            <div class="line-item"><span>${HY.esc(p.name)}</span><span>${HY.esc(sh)}・${sel.ml}ml</span></div>
            <div class="line-item"><span>到店支付</span><span>${HY.nt(sel.price)}</span></div>
            <div class="line-item"><span>記得帶</span><span>手上的空瓶（可現場歸還）</span></div>
          </div>
          <a class="btn btn-block" href="bottles.html">前往我的瓶身</a>
        </div>`;
      if (HY.testEvent) HY.testEvent('swap_booked', { store: s.id, slot: sel.slot, product: p.id, shade: sh, ml: sel.ml });
    });
    fillShades();
  };

  /* ---------- 預約到店試色（問卷結果頁） ---------- */
  HY.openTrialBooking = function ({ storeId, items = [], code } = {}) {
    const stores = HY.STATIONS.filter(s => s.type === 'store');
    const sel = { storeId: storeId || stores[0].id, slot: null };
    const days = HY.timeSlots();
    const body = HY.modal('預約到店試色', `
      <div class="modal-steps"><i class="on"></i><i></i></div>
      <div class="form-row"><label for="tr-s">試色門市</label>
        <select id="tr-s" class="input">${stores.map(s => `<option value="${s.id}">${s.name}（${s.district}）</option>`).join('')}</select></div>
      <div class="form-row"><label>到店時段</label>
        <div id="tr-slots">${days.map((d, di) => `<div class="small muted" style="margin:8px 0 6px">${d.day}</div>
          <div class="chips">${d.slots.map((s, si) => `<button type="button" class="chip" data-slot="${d.day} ${s}" ${di === 0 && si < 1 ? 'disabled style="opacity:.35"' : ''}>${s}</button>`).join('')}</div>`).join('')}</div></div>
      <div class="calc-box small">
        <div class="line-item"><span>試色品項</span><span>${items.map(x => HY.esc(x)).join('、') || '現場由店員推薦'}</span></div>
        <div class="line-item"><span>費用</span><span>試色免費，不需先付款</span></div>
      </div>
      <button class="btn btn-block" id="tr-go" disabled>確認預約試色</button>`);
    const sSel = HY.$('#tr-s', body);
    sSel.value = sel.storeId;
    HY.$('#tr-slots', body).addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b || b.disabled) return;
      HY.$$('#tr-slots .chip', body).forEach(c => c.classList.remove('on')); b.classList.add('on');
      sel.slot = b.dataset.slot; HY.$('#tr-go', body).disabled = false;
    });
    HY.$('#tr-go', body).addEventListener('click', () => {
      const s = HY.station(sSel.value);
      const st = HY.load();
      st.trialBooking = { code: code || 'TC-' + Math.random().toString(36).slice(2, 7).toUpperCase(), store: s.id, slot: sel.slot, items, t: Date.now() };
      HY.save(st);
      body.innerHTML = `<div class="modal-steps"><i class="on"></i><i class="on"></i></div>
        <div class="center" id="trial-done">
          <span class="tag tag-olive">試色預約成功</span>
          <h3 style="margin:14px 0 4px">到店出示 QR，店員會直接帶你試色</h3>
          <p class="muted small">${HY.esc(s.name)}・${HY.esc(sel.slot)}</p>
          <div style="width:180px;margin:0 auto 14px;background:#fff;padding:10px;border-radius:12px">${HY.qrSVG(st.trialBooking.code)}</div>
          <p class="small">試色卡號 <b style="letter-spacing:.1em">${st.trialBooking.code}</b></p>
          <div class="calc-box small" style="text-align:left">
            <div class="line-item"><span>門市地址</span><span>${HY.esc(s.addr)}</span></div>
            <div class="line-item"><span>交通</span><span>${HY.esc(s.mrt || '')}</span></div>
          </div>
          <button class="btn btn-block" onclick="HY.closeModal()">完成</button>
        </div>`;
      if (HY.testEvent) HY.testEvent('trial_booked', { store: s.id, slot: sel.slot });
    });
  };

  /* ---------- 頁首 / 頁尾 ---------- */
  const NAV = [
    ['index.html', '首頁'], ['plans.html', '方案與訂閱'], ['quiz.html', '30 秒推薦'],
    ['catalog.html', '美妝品'], ['map.html', '臺北站點'],
  ];
  function header(active) {
    return `<div class="container nav">
      <a class="logo" href="index.html" aria-label="HYACINTH 首頁">${HY.logoHTML()}</a>
      <ul class="nav-links" id="nav-links">
        ${NAV.map(([h, t]) => `<li><a href="${h}" class="${h === active ? 'active' : ''}">${t}</a></li>`).join('')}
        <li class="only-m"><a href="bottles.html" class="${active === 'bottles.html' ? 'active' : ''}">我的瓶身</a></li>
      </ul>
      <div class="nav-actions">
        <a class="btn btn-ghost btn-sm nav-bottles ${active === 'bottles.html' ? 'on' : ''}" href="bottles.html" aria-label="我的瓶身">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="9" y="2.5" width="6" height="4" rx="1"/><rect x="6" y="6.5" width="12" height="15" rx="2.5"/><path d="M9 12h6"/></svg><span>我的瓶身</span></a>
        <a class="btn btn-sm" href="quiz.html"><span class="hide-s">30 秒</span>專屬推薦</a>
        <button class="menu-btn" aria-label="開啟選單" aria-expanded="false"><span></span><span></span><span></span></button>
      </div></div>`;
  }
  function footer() {
    return `<div class="container">
      <div class="footer-grid">
        <div><a class="logo" href="index.html">${HY.logoHTML()}</a>
          <p class="small" style="margin-top:14px;max-width:300px">美妝容器循環共享。康寧玻璃瓶身 × 模組化瓶頭，讓每一瓶都被用完、被洗淨、再被使用。</p></div>
        <div><h4>服務</h4><ul><li><a href="plans.html">方案與訂閱</a></li><li><a href="quiz.html">30 秒推薦問卷</a></li><li><a href="catalog.html">美妝品</a></li></ul></div>
        <div><h4>據點</h4><ul><li><a href="map.html?type=store">合作門市</a></li><li><a href="map.html?type=recycle">純回收站</a></li></ul></div>
        <div><h4>會員</h4><ul><li><a href="bottles.html">我的瓶身</a></li><li><a href="plans.html#faq">常見問題</a></li></ul></div>
      </div>
      <div class="footer-bottom"><span>© 2026 HYACINTH 循環美妝（原型展示，所有資料皆為示意）</span>
        <button class="text-btn" id="reset-demo">重設示範資料</button></div></div>`;
  }

  document.addEventListener('DOMContentLoaded', () => {
    const page = location.pathname.split('/').pop() || 'index.html';
    const h = HY.$('#site-header'); if (h) { h.className = 'site-header'; h.innerHTML = header(page); }
    const f = HY.$('#site-footer'); if (f) { f.className = 'site-footer'; f.innerHTML = footer(); }
    const style = document.createElement('style');
    style.textContent = '@media (min-width: 961px){.only-m{display:none}}';
    document.head.appendChild(style);
    const btn = HY.$('.menu-btn'), links = HY.$('#nav-links');
    if (btn) btn.addEventListener('click', () => {
      const open = links.classList.toggle('open'); btn.setAttribute('aria-expanded', open);
    });
    window.addEventListener('scroll', () => h && h.classList.toggle('scrolled', scrollY > 8), { passive: true });
    const r = HY.$('#reset-demo');
    if (r) r.addEventListener('click', () => { HY.reset(); HY.toast('已重設示範資料'); setTimeout(() => location.reload(), 600); });
    HY.$$('[data-bottle]').forEach(el => {
      const [head, liquid, level, label, code] = el.dataset.bottle.split('|');
      el.innerHTML = HY.bottleSVG({ head, liquid, level: level ? +level : undefined, label, code });
    });
  });
})();
