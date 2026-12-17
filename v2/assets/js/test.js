/* =========================================================
   可用性測試模式（期末作業 User Test 用）
   - 開啟：任一頁網址加 ?test=1&p=P1&v=V1（p＝受測者代號，v＝原型版本）
   - 流程：任務一說明 → 執行（計時、記錄頁面與點擊）→ SEQ
           → 任務二說明 → 執行 → SEQ
           → SUS 10 題 → UEQ-S 8 題 → 開放題 → 主持人紀錄 → 存檔
   - 結果存在本機 localStorage（hy_test_results），在 test-results.html 彙整與匯出 CSV
   - 不加參數時完全不影響網站
   ========================================================= */
(function () {
  const HY = window.HY;
  const SKEY = 'hy_test_session', RKEY = 'hy_test_results';
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 忽略 */ } };
  const page = () => location.pathname.split('/').pop() || 'index.html';
  const dayAfter = () => HY.timeSlots()[2].day; // 後天的日期標籤（如 12/11），與預約對話框一致

  /* ---------- 任務設定（V1、V2 必須相同） ---------- */
  const TASKS = [
    {
      id: 'T1', title: '預約一次到店試色', event: 'trial_booked', startPage: 'index.html',
      script: () => [
        '情境：你上班日會化淡妝（一週 3–5 天），最困擾的是網路上買的色號常常不對，最近想換一瓶粉底液。朋友推薦了 HYACINTH，可以先到門市試色再決定。',
        '請從這個網站的首頁開始，完成以下事情：',
        '① 找到適合你的推薦品項',
        '② 選擇一間位在「中山區」的門市',
        '③ 預約「明天 14:00–17:00」到店試色',
        '看到「試色預約成功」畫面，就表示完成了。過程中請盡量說出你在想什麼。',
      ],
      check: d => d.store === 's3' && d.slot === '明天 14:00–17:00',   // 白瓷 Beauty Lab 南西（中山區）
      pathPages: ['index.html', 'quiz.html'],                             // 最短路徑頁面；其他記為「偏離」
    },
    {
      id: 'T2', title: '預約換瓶並取得取貨 QR', event: 'swap_booked', startPage: 'index.html',
      script: () => [
        `情境：你已經是 HYACINTH 的會員（Mia），手上有幾瓶正在使用。你發現粉底液快用完了，想在後天（${dayAfter()}）下班後去換一瓶新的。`,
        '請從這個網站的首頁開始，完成以下事情：',
        '① 找到你那瓶快用完的粉底液',
        '② 預約到「忠孝敦化」的門市換瓶，色號與容量維持原本的',
        `③ 時段選「後天（${dayAfter()}）19:00–21:00」`,
        '看到「預約成功」與取貨 QR，就表示完成了。過程中請盡量說出你在想什麼。',
      ],
      check: d => d.store === 's1' && d.slot === `${dayAfter()} 19:00–21:00` && d.product === 'foundation'
        && d.shade === '02 自然膚' && +d.ml === 30,
      pathPages: ['index.html', 'bottles.html'],
    },
  ];

  /* ---------- 量表 ---------- */
  const SUS = [
    '我想我會願意經常使用這個網站。',
    '我覺得這個網站過於複雜。',
    '我覺得這個網站很容易使用。',
    '我想我需要有人協助才能使用這個網站。',
    '我覺得這個網站的各項功能整合得很好。',
    '我覺得這個網站有太多不一致的地方。',
    '我想大部分的人都能很快學會使用這個網站。',
    '我覺得這個網站用起來很笨拙、很麻煩。',
    '使用這個網站時，我覺得很有信心。',
    '我需要先學很多東西，才能開始使用這個網站。',
  ];
  // UEQ-S：左為負向、右為正向；1–4 實用品質，5–8 享樂品質
  const UEQ = [
    ['阻礙的', '支持的'], ['複雜的', '簡單的'], ['沒效率的', '有效率的'], ['令人混淆的', '清楚的'],
    ['無聊的', '令人興奮的'], ['無趣的', '有趣的'], ['傳統的', '創新的'], ['普通的', '前衛的'],
  ];
  // 標準量表用詞不改（保持效度），只對較抽象的詞加註說明
  const UEQ_HINT = { 0: '（阻礙的＝妨礙你完成想做的事；支持的＝幫助你順利完成想做的事）' };
  const susScore =a => a.reduce((s, v, i) => s + (i % 2 === 0 ? v - 1 : 5 - v), 0) * 2.5;
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const ueqScores = a => {
    const t = a.map(v => v - 4); // 1–7 → −3～+3
    return { prag: mean(t.slice(0, 4)), hed: mean(t.slice(4)), all: mean(t) };
  };

  /* ---------- 工作階段 ---------- */
  let S = get(SKEY, null);
  const save = () => set(SKEY, S);
  const cur = () => S.tasks[S.ti];
  const TK = () => TASKS[S.ti];
  const log = (type, data = {}) => {
    if (!S || S.phase !== 'run') return;
    cur().events.push({ t: Date.now() - cur().t0, type, page: page(), ...data });
    save();
  };

  // 網址帶 ?test=1 → 開新的一輪（會重設示範資料）
  if (HY.param('test') === '1') {
    S = {
      pid: (HY.param('p') || 'P?').toUpperCase(), ver: (HY.param('v') || 'V1').toUpperCase(),
      remote: HY.param('r') === '1', // 遠端：受測者自己填背景、最後下載／複製結果傳回
      phase: 'brief', ti: 0, tasks: TASKS.map(t => ({ id: t.id, events: [] })),
    };
    try { localStorage.removeItem('hyacinth_proto_v1'); } catch (e) { /* 忽略 */ }
    save();
    history.replaceState(null, '', location.pathname); // 網址不留參數，受測者看不到
  }

  HY.testEvent = (name, data = {}) => {
    if (!S || S.phase !== 'run') return;
    log(name, data);
    if (name === TK().event) {
      cur().correct = TK().check(data);
      cur().booked = data;
      finishTask(true);
    }
  };

  function finishTask(done) {
    const c = cur();
    c.done = done; c.time = +((Date.now() - c.t0) / 1000).toFixed(1);
    S.phase = 'seq'; save();
    setTimeout(render, done ? 1600 : 0); // 讓受測者先看到成功畫面
  }

  /* ---------- UI ---------- */
  const css = `
  .tm-pill{position:fixed;left:16px;bottom:16px;z-index:400;display:flex;gap:8px;align-items:center;background:var(--paper);border:1px solid var(--line);
    border-radius:999px;padding:6px 6px 6px 14px;box-shadow:0 8px 24px rgba(42,42,34,.15);font-size:.82rem}
  .tm-pill .dot{width:8px;height:8px;border-radius:50%;background:var(--terra);animation:tmP 1.6s infinite}
  @keyframes tmP{50%{opacity:.3}}
  .tm-pill button{border:1px solid var(--line);background:var(--bg);border-radius:999px;padding:5px 12px;font-size:.8rem}
  .tm-ov{position:fixed;inset:0;z-index:500;background:rgba(42,42,34,.5);display:grid;place-items:center;padding:16px;overflow:auto}
  .tm-card{background:var(--bg);border-radius:24px;width:min(720px,100%);max-height:calc(100vh - 32px);overflow:auto;padding:clamp(22px,4vw,40px)}
  .tm-card h2{font-size:1.5rem;margin:.2em 0 .6em}
  .tm-card .task{background:var(--paper);border:1px solid var(--line);border-radius:16px;padding:18px 20px;line-height:1.9}
  .tm-card .task p{margin:0 0 .4em}
  .tm-prog{display:flex;gap:6px;margin-bottom:18px}.tm-prog i{flex:1;height:4px;border-radius:4px;background:var(--line)}.tm-prog i.on{background:var(--terra)}
  .tm-q{padding:14px 0;border-bottom:1px solid var(--line)}
  .tm-q .qt{font-size:.95rem;margin-bottom:10px}
  .tm-scale{display:grid;gap:6px;align-items:center}
  .tm-scale.s5{grid-template-columns:auto repeat(5,minmax(0,1fr)) auto}
  .tm-scale.s7{grid-template-columns:5.5em repeat(7,minmax(0,1fr)) 5.5em}
  .tm-scale .end{font-size:.75rem;color:var(--muted)}
  .tm-scale .end.r{text-align:right}
  .tm-scale button{aspect-ratio:1;max-width:44px;width:100%;justify-self:center;border-radius:50%;border:1.5px solid var(--line);background:var(--paper);font-size:.85rem;color:var(--muted)}
  .tm-scale button.on{background:var(--terra);border-color:var(--terra);color:#fff}
  .tm-q.miss .qt{color:var(--danger)}
  .tm-card textarea{width:100%;min-height:110px;border:1px solid var(--line);border-radius:12px;padding:12px;font:inherit;background:var(--paper)}
  .tm-actions{display:flex;justify-content:space-between;gap:10px;margin-top:22px;flex-wrap:wrap}
  .tm-kv{display:grid;grid-template-columns:8em 1fr;gap:6px 12px;font-size:.9rem;background:var(--paper);border-radius:14px;padding:14px 16px;margin:12px 0}
  @media (max-width:560px){.tm-scale.s7{grid-template-columns:repeat(7,minmax(0,1fr))}.tm-scale.s7 .end{grid-column:span 7/span 7;text-align:left}.tm-scale.s7 .end.r{text-align:right}
    .tm-scale.s5{grid-template-columns:repeat(5,minmax(0,1fr))}.tm-scale.s5 .end{grid-column:span 5/span 5}}
  `;
  const el = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; };
  const clear = () => document.querySelectorAll('.tm-ov,.tm-pill').forEach(n => n.remove());
  const scale = (n, val, l, r) => `<div class="tm-scale s${n}"><span class="end">${l}</span>${Array.from({ length: n }, (_, k) => k + 1)
    .map(v => `<button type="button" data-v="${v}" class="${val === v ? 'on' : ''}" aria-label="${l}到${r}，第 ${v} 格">${v}</button>`).join('')}<span class="end r">${r}</span></div>`;

  function render() {
    clear();
    if (!S) return;
    if (S.phase === 'brief') return brief();
    if (S.phase === 'run') return pill();
    if (S.phase === 'seq') return seq();
    if (S.phase === 'survey') return survey();
    if (S.phase === 'saved') { S = null; set(SKEY, null); }
  }

  const taskHTML = () => `<div class="task">${TK().script().map(l => `<p>${HY.esc(l)}</p>`).join('')}</div>`;

  function brief() {
    const ov = el(`<div class="tm-ov"><div class="tm-card">
      <span class="eyebrow">Usability test · ${HY.esc(S.pid)} · ${HY.esc(S.ver)} · 任務 ${S.ti + 1} / ${TASKS.length}</span>
      <h2>任務${S.ti === 0 ? '一' : '二'}：${TK().title}</h2>
      ${taskHTML()}
      <div class="tm-actions"><span></span><button class="btn" id="tm-start">我準備好了，開始任務</button></div>
    </div></div>`);
    document.body.appendChild(ov);
    ov.querySelector('#tm-start').onclick = () => {
      S.phase = 'run'; cur().t0 = Date.now(); save();
      if (page() !== TK().startPage) { location.href = TK().startPage; return; } // 載入後記錄 page_view
      log('page_view'); render();
    };
  }

  function pill() {
    const p = el(`<div class="tm-pill" role="status"><span class="dot"></span><span>任務${S.ti === 0 ? '一' : '二'}・${HY.esc(S.pid)}</span>
      <button id="tm-task">看任務</button><button id="tm-quit">無法完成</button></div>`);
    document.body.appendChild(p);
    p.querySelector('#tm-task').onclick = () => {
      log('reread_task');
      const ov = el(`<div class="tm-ov"><div class="tm-card"><h2>任務內容</h2>${taskHTML()}
        <div class="tm-actions"><span></span><button class="btn" id="tm-back">繼續任務</button></div></div></div>`);
      document.body.appendChild(ov);
      ov.querySelector('#tm-back').onclick = () => ov.remove();
    };
    p.querySelector('#tm-quit').onclick = () => {
      if (confirm('確定要結束這個任務嗎？（會記錄為未完成）')) { log('give_up'); finishTask(false); }
    };
  }

  // SEQ：每個任務結束後 1 題
  function seq() {
    const c = cur();
    const ov = el(`<div class="tm-ov"><div class="tm-card">
      <span class="eyebrow">任務${S.ti === 0 ? '一' : '二'}結束・Single Ease Question</span>
      <h2>${c.done ? '完成了！' : '辛苦了！'}整體來說，剛剛這個任務有多容易？</h2>
      <div class="tm-q" data-i="0">${scale(7, c.seq, '非常困難', '非常容易')}</div>
      <div class="tm-actions"><span></span><button class="btn" id="tm-next">${S.ti < TASKS.length - 1 ? '下一個任務' : '下一步：問卷'}</button></div>
    </div></div>`);
    document.body.appendChild(ov);
    ov.querySelector('.tm-scale').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      c.seq = +b.dataset.v; save();
      ov.querySelectorAll('.tm-scale button').forEach(x => x.classList.toggle('on', x === b)); ov.querySelector('.tm-q').classList.remove('miss');
    });
    ov.querySelector('#tm-next').onclick = () => {
      if (!c.seq) { ov.querySelector('.tm-q').classList.add('miss'); return; }
      HY.closeModal();
      if (S.ti < TASKS.length - 1) { S.ti++; S.phase = 'brief'; }
      else { S.phase = 'survey'; S.step = 0; S.sus = Array(10).fill(0); S.ueq = Array(8).fill(0); }
      save(); render();
    };
  }

  function survey() {
    const steps = ['SUS', 'UEQ-S', '開放題', '主持人'];
    const prog = `<div class="tm-prog">${steps.map((_, i) => `<i class="${i <= S.step ? 'on' : ''}"></i>`).join('')}</div>`;
    let inner = '';
    if (S.step === 0) {
      inner = `<span class="eyebrow">問卷 1 / 3・System Usability Scale</span>
        <h2>兩個任務都結束了，謝謝你！</h2>
        <p class="small muted">請依剛才使用整個網站的感受，選擇你同意的程度。1＝非常不同意，5＝非常同意。</p>
        ${SUS.map((q, i) => `<div class="tm-q" data-i="${i}"><div class="qt">${i + 1}. ${q}</div>${scale(5, S.sus[i], '非常不同意', '非常同意')}</div>`).join('')}`;
    } else if (S.step === 1) {
      inner = `<span class="eyebrow">問卷 2 / 3・UEQ-S</span>
        <h2>你覺得這個網站是…</h2>
        <p class="small muted">每一題左右是一組相反的形容詞，請選擇比較接近你感受的位置。中間代表兩者之間。</p>
        ${UEQ.map(([l, r], i) => `<div class="tm-q" data-i="${i}"><div class="qt">${i + 1}.${UEQ_HINT[i] ? ` <span class="small muted">${UEQ_HINT[i]}</span>` : ''}</div>${scale(7, S.ueq[i], l, r)}</div>`).join('')}`;
    } else if (S.step === 2) {
      inner = `<span class="eyebrow">問卷 3 / 3・開放題</span>
        <h2>操作時最困難的是什麼？</h2>
        <textarea id="tm-hard" placeholder="例如：哪一步找不到、哪個字看不懂、哪裡和你預期的不一樣…">${HY.esc(S.hard || '')}</textarea>
        <p class="small muted" style="margin:16px 0 6px">其他想法或建議（選填）</p>
        <textarea id="tm-more" style="min-height:70px">${HY.esc(S.more || '')}</textarea>`;
    } else if (S.remote) {
      inner = `<span class="eyebrow">最後一步・關於你</span>
        <h2>簡單介紹一下自己</h2>
        <p class="small muted">只用來分析，不會公開。請填年齡層、職業，以及平常買美妝的習慣。</p>
        <textarea id="tm-bg" style="min-height:90px" placeholder="例如：22 歲、大學生、每月買美妝 1–2 次、沒用過容器循環或美妝訂閱服務">${HY.esc(S.bg || '')}</textarea>`;
    } else {
      const u = ueqScores(S.ueq);
      const tl = (c, i) => `<span>任務${i === 0 ? '一' : '二'}</span><b>${c.done ? (c.correct ? '完成（內容正確）' : '完成，但內容有誤') : '未完成'}・${Math.round(c.time)} 秒・SEQ ${c.seq}
        ${c.booked ? `<br><span class="small muted">${HY.esc((HY.station(c.booked.store) || {}).name || '')}・${HY.esc(c.booked.slot)}${c.booked.shade ? `・${HY.esc(c.booked.shade)} ${c.booked.ml}ml` : ''}</span>` : ''}</b>`;
      inner = `<span class="eyebrow">主持人填寫（請把電腦拿回來）</span>
        <h2>${HY.esc(S.pid)} 測試結果</h2>
        <div class="tm-kv">
          ${S.tasks.map(tl).join('')}
          <span>SUS</span><b>${susScore(S.sus).toFixed(1)}</b>
          <span>UEQ-S</span><b>實用 ${u.prag.toFixed(2)}／享樂 ${u.hed.toFixed(2)}／整體 ${u.all.toFixed(2)}</b>
        </div>
        <p class="small muted" style="margin:6px 0">受測者背景（年齡層、是否常買美妝、是否用過循環／訂閱服務）</p>
        <textarea id="tm-bg" style="min-height:60px" placeholder="例如：25 歲、上班族、每月買美妝 1–2 次、沒用過容器循環服務">${HY.esc(S.bg || '')}</textarea>
        <p class="small muted" style="margin:14px 0 6px">任務一觀察到的錯誤／卡點</p>
        <textarea id="tm-note1" style="min-height:70px" placeholder="例如：問卷結果頁找不到預約按鈕，先點了「儲存試色卡」…">${HY.esc(S.note1 || '')}</textarea>
        <p class="small muted" style="margin:14px 0 6px">任務二觀察到的錯誤／卡點</p>
        <textarea id="tm-note2" style="min-height:70px" placeholder="例如：不知道「我的瓶身」在哪裡、預約時沒注意色號…">${HY.esc(S.note2 || '')}</textarea>`;
    }
    const ov = el(`<div class="tm-ov"><div class="tm-card">${prog}${inner}
      <div class="tm-actions">${S.step > 0 ? '<button class="btn btn-ghost" id="tm-prev">上一步</button>' : '<span></span>'}
      <button class="btn" id="tm-next">${S.step === 3 ? (S.remote ? '送出' : '儲存這筆結果') : '下一步'}</button></div></div></div>`);
    document.body.appendChild(ov);
    ov.querySelectorAll('.tm-scale').forEach(sc => sc.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const q = b.closest('.tm-q'); const i = +q.dataset.i;
      (S.step === 0 ? S.sus : S.ueq)[i] = +b.dataset.v; save();
      sc.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); q.classList.remove('miss');
    }));
    const keep = () => {
      const v = id => { const n = ov.querySelector(id); return n ? n.value.trim() : undefined; };
      if (S.step === 2) { S.hard = v('#tm-hard'); S.more = v('#tm-more'); }
      if (S.step === 3) { S.bg = v('#tm-bg'); S.note1 = v('#tm-note1'); S.note2 = v('#tm-note2'); }
      save();
    };
    const prev = ov.querySelector('#tm-prev'); if (prev) prev.onclick = () => { keep(); S.step--; save(); render(); };
    ov.querySelector('#tm-next').onclick = () => {
      keep();
      const arr = S.step === 0 ? S.sus : S.step === 1 ? S.ueq : null;
      if (arr && arr.includes(0)) {
        ov.querySelectorAll('.tm-q').forEach(q => q.classList.toggle('miss', !arr[+q.dataset.i]));
        ov.querySelector('.tm-q.miss').scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      if (S.step === 2 && !S.hard) { ov.querySelector('#tm-hard').focus(); ov.querySelector('#tm-hard').placeholder = '這題必填，寫「沒有」也可以'; return; }
      if (S.step === 3 && S.remote && !S.bg) { ov.querySelector('#tm-bg').focus(); return; }
      if (S.step < 3) { S.step++; save(); render(); return; }
      store();
    };
  }

  /* ---------- 存檔 ---------- */
  function analyse(ev, pathPages) {
    const pages = []; ev.filter(e => e.type === 'page_view').forEach(e => { if (pages[pages.length - 1] !== e.page) pages.push(e.page); });
    const off = pages.filter(p => !pathPages.includes(p));
    const pauses = []; // 兩個事件之間超過 20 秒
    for (let i = 1; i < ev.length; i++) {
      const gap = (ev[i].t - ev[i - 1].t) / 1000;
      if (gap >= 20) pauses.push(`${ev[i - 1].page}「${ev[i - 1].label || ev[i - 1].type}」後停 ${gap.toFixed(0)} 秒`);
    }
    return {
      path: pages.join(' → '), offPages: off.length, offList: [...new Set(off)].join('、'),
      clicks: ev.filter(e => e.type === 'click').length,
      modalCloses: ev.filter(e => e.type === 'modal_close').length,
      rereads: ev.filter(e => e.type === 'reread_task').length,
      pauses: pauses.join('；'),
    };
  }
  function store() {
    const u = ueqScores(S.ueq);
    const rec = {
      id: S.pid + '-' + S.ver + '-' + Date.now().toString(36), pid: S.pid, ver: S.ver,
      date: new Date().toISOString(),
      tasks: S.tasks.map((c, i) => ({
        id: c.id, title: TASKS[i].title, done: !!c.done, correct: !!c.correct, time: c.time, seq: c.seq,
        booked: c.booked || null, note: S['note' + (i + 1)] || '', events: c.events, ...analyse(c.events, TASKS[i].pathPages),
      })),
      sus: susScore(S.sus), susRaw: S.sus, ueqRaw: S.ueq,
      ueqPrag: +u.prag.toFixed(3), ueqHed: +u.hed.toFixed(3), ueqAll: +u.all.toFixed(3),
      hard: S.hard || '', more: S.more || '', bg: S.bg || '', remote: !!S.remote,
    };
    const all = get(RKEY, []); all.push(rec); set(RKEY, all);
    S.phase = 'saved'; save();
    clear();
    if (S.remote) return remoteDone(rec);
    const ov = el(`<div class="tm-ov"><div class="tm-card center">
      <span class="eyebrow">Saved</span><h2>已儲存 ${HY.esc(rec.pid)} 的結果</h2>
      <p class="muted small">目前共有 ${all.length} 筆紀錄。下一位受測者請重新開啟帶 ?test=1&amp;p=… 的網址。</p>
      <div class="tm-actions" style="justify-content:center"><a class="btn" href="test-results.html">查看結果彙整</a>
      <button class="btn btn-ghost" id="tm-close">回到網站</button></div></div></div>`);
    document.body.appendChild(ov);
    ov.querySelector('#tm-close').onclick = () => { ov.remove(); set(SKEY, null); S = null; };
  }

  // 遠端受測者：結果只在他的瀏覽器，請他下載檔案或複製文字傳回給主持人
  function remoteDone(rec) {
    const text = 'HYACINTH-TEST:' + JSON.stringify([rec]);
    const name = `HYACINTH_${rec.pid}_${rec.ver}.json`;
    const dl = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify([rec])], { type: 'application/json' }));
      a.download = name; document.body.appendChild(a); a.click(); a.remove();
    };
    const ov = el(`<div class="tm-ov"><div class="tm-card center">
      <span class="eyebrow">Thank you</span><h2>謝謝你完成測試！</h2>
      <p class="muted">最後一步：請把結果傳回給邀請你的人（LINE、Messenger、Email 都可以）。兩種方式擇一：</p>
      <div class="tm-actions" style="justify-content:center">
        <button class="btn" id="tm-copy">複製結果文字（手機建議）</button>
        <button class="btn btn-ghost" id="tm-dl">下載結果檔 ${HY.esc(name)}</button>
      </div>
      <p class="small muted" id="tm-msg" style="margin-top:14px">複製後直接貼到聊天視窗送出即可。</p>
    </div></div>`);
    document.body.appendChild(ov);
    ov.querySelector('#tm-dl').onclick = () => { dl(); ov.querySelector('#tm-msg').textContent = '已下載，請把檔案傳給邀請你的人。'; };
    ov.querySelector('#tm-copy').onclick = async () => {
      const msg = ov.querySelector('#tm-msg');
      try { await navigator.clipboard.writeText(text); msg.textContent = '✓ 已複製！請貼到聊天視窗傳給邀請你的人。'; }
      catch (e) {
        msg.innerHTML = '無法自動複製，請長按下方文字全選後複製：';
        const ta = document.createElement('textarea'); ta.value = text; ta.readOnly = true; ta.style.marginTop = '8px';
        msg.after(ta); ta.select();
      }
    };
    set(SKEY, null);
  }

  /* ---------- 啟動 ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    if (!S) return;
    if (!S.tasks) { S = null; set(SKEY, null); return; } // 舊格式的工作階段
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    if (S.phase === 'run') log('page_view');
    // 點擊紀錄（測試 UI 本身不記）
    document.addEventListener('click', e => {
      if (!S || S.phase !== 'run' || e.target.closest('.tm-pill,.tm-ov')) return;
      const t = e.target.closest('a,button,input,select,label,[data-id],.opt,.chip,.p-card,.station') || e.target;
      const label = (t.getAttribute('aria-label') || t.innerText || t.value || t.alt || t.tagName).replace(/\s+/g, ' ').trim().slice(0, 40);
      const extra = t.dataset && t.dataset.slot ? { slot: t.dataset.slot } : {};
      log('click', { label, tag: t.tagName.toLowerCase(), href: t.getAttribute('href') || undefined, ...extra });
    }, true);
    document.addEventListener('change', e => {
      if (!S || S.phase !== 'run' || !e.target.matches('select')) return;
      log('select', { label: e.target.options[e.target.selectedIndex].text.slice(0, 40) });
    }, true);
    // 對話框中途關閉（沒完成就關掉，常代表卡住）
    const close = HY.closeModal;
    HY.closeModal = () => { if (HY.$('#hy-modal.open') && S && S.phase === 'run') log('modal_close'); close(); };
    render();
  });
})();
