/* M4 臺北站點地圖：Leaflet 真實街道底圖；離線時改用 SVG 示意圖 */
document.addEventListener('DOMContentLoaded', () => {
  const qType = HY.param('type');
  const f = {
    type: ['store', 'recycle'].includes(qType) ? qType : 'all',
    me: localGet('hy_me') || '大安',
    active: HY.param('focus'),
  };
  function localGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function localSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 忽略 */ } }

  const meSel = HY.$('#me');
  meSel.innerHTML = HY.DISTRICTS.map(d => `<option value="${d.name}">${d.name}區・${d.mrt}</option>`).join('');
  meSel.value = f.me;
  HY.$$('#type-seg button').forEach(b => b.classList.toggle('on', b.dataset.t === f.type));

  const me = () => HY.DISTRICTS.find(d => d.name === f.me);
  const walk = km => km < 1.2 ? `步行約 ${Math.max(1, Math.round(km / 4.5 * 60))} 分` : `捷運約 ${Math.round(6 + km * 2.2)} 分`;
  const visible = () => HY.STATIONS
    .filter(s => f.type === 'all' || s.type === f.type)
    .map(s => ({ s, km: HY.distKm(me(), s) }))
    .sort((a, b) => a.km - b.km);

  /* ---------- 地圖 ---------- */
  const useLeaflet = !!window.L;
  let map, markers = {}, meMarker, route, halo;
  if (useLeaflet) {
    map = L.map('leaflet', { zoomControl: false, scrollWheelZoom: false, attributionControl: false }).setView([25.05, 121.545], 12);
    L.control.zoom({ position: 'topright' }).addTo(map);
    // Esri Light Gray Canvas：免金鑰、淺灰極簡街道底圖＋中文地名標註
    const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/';
    L.tileLayer(ESRI + 'World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', { maxZoom: 16 }).addTo(map);
    L.tileLayer(ESRI + 'World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}', { maxZoom: 16, pane: 'shadowPane' }).addTo(map);
    map.setMaxZoom(16);
    HY.$('#attr').innerHTML = 'Tiles © <a href="https://www.esri.com" target="_blank" rel="noopener">Esri</a> — Esri, HERE, Garmin, © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
    map.on('click', () => { f.active = null; render(); });
  } else {
    HY.$('#leaflet').hidden = true; HY.$('.map-overlay.top').hidden = false;
    HY.$('#map-svg').hidden = false;
    HY.$('#d-labels').innerHTML = HY.DISTRICTS.map(d => `<text x="${d.x}" y="${d.y}">${d.name}</text>`).join('');
  }

  function icon(s, active) {
    const full = s.type === 'recycle' && HY.stationStatus(s) === 'full';
    const cls = s.type === 'store' ? 'mk-store' : full ? 'mk-recycle full' : 'mk-recycle';
    return L.divIcon({ className: '', html: `<div class="mk ${cls} ${active ? 'on' : ''}"><i></i></div>`, iconSize: [28, 28], iconAnchor: [14, 14] });
  }

  function render() {
    const list = visible();
    const ids = list.map(x => x.s.id);
    HY.$('#count').textContent = `離 ${me().mrt} 最近的 ${list.length} 個站點` + (f.type === 'store' ? '・已篩選可試色門市' : '');

    if (useLeaflet) {
      HY.STATIONS.forEach(s => {
        const show = ids.includes(s.id);
        if (!markers[s.id]) {
          markers[s.id] = L.marker([s.lat, s.lng], { icon: icon(s, false), title: s.name, keyboard: true })
            .on('click', e => { L.DomEvent.stopPropagation(e); activate(s.id, true); });
        }
        markers[s.id].setIcon(icon(s, s.id === f.active));
        markers[s.id].setZIndexOffset(s.id === f.active ? 1000 : 0);
        if (show) markers[s.id].addTo(map); else markers[s.id].remove();
      });
      const m = me();
      if (meMarker) meMarker.remove();
      meMarker = L.marker([m.lat, m.lng], { icon: L.divIcon({ className: '', html: '<div class="me-pin"><i></i></div>', iconSize: [44, 44], iconAnchor: [22, 22] }), zIndexOffset: 900, interactive: false }).addTo(map);
      if (route) route.remove(); if (halo) halo.remove();
      const act = HY.station(f.active);
      if (act && ids.includes(act.id)) {
        route = L.polyline([[m.lat, m.lng], [act.lat, act.lng]], { color: '#A8775A', weight: 2.5, dashArray: '2 7', lineCap: 'round' }).addTo(map);
        route.bindTooltip(`${HY.distKm(m, act).toFixed(1)} km`, { permanent: true, direction: 'center', className: 'route-label' });
        halo = L.circle([act.lat, act.lng], { radius: 260, color: '#4D5038', weight: 0, fillColor: '#8E9B6A', fillOpacity: .22, interactive: false }).addTo(map);
      }
    } else {
      HY.$('#pins').innerHTML = HY.STATIONS.map(s => {
        const show = ids.includes(s.id);
        const full = s.type === 'recycle' && HY.stationStatus(s) === 'full';
        const g = s.type === 'store'
          ? `<circle r="9" fill="#4D5038" stroke="#fff" stroke-width="3"/>`
          : `<circle r="8" fill="#fff" stroke="${full ? '#B98A3E' : '#858666'}" stroke-width="3.5"/>`;
        return `<g class="pin ${s.id === f.active ? 'active' : ''}" data-id="${s.id}" transform="translate(${s.x} ${s.y})" style="opacity:${show ? 1 : .15}"><g>${g}</g><title>${s.name}</title></g>`;
      }).join('');
    }

    HY.$('#list').innerHTML = list.length ? list.map(({ s, km }) => {
      const status = HY.stationStatus(s);
      return `<article class="station ${s.id === f.active ? 'active' : ''}" data-id="${s.id}" id="st-${s.id}" tabindex="0">
        <span class="mk-dot ${s.type} ${s.type === 'recycle' && status === 'full' ? 'full' : ''}"></span>
        <div>
          <div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline">
            <h3>${s.name}</h3><span class="dist">${km.toFixed(1)} km</span>
          </div>
          <div class="addr">${s.district}區・${s.addr}${s.mrt ? '<br>' + s.mrt : ''}</div>
          <div class="svc">${s.type === 'store'
            ? '<span class="tag tag-olive">試色</span><span class="tag tag-olive">預約換瓶</span><span class="tag">歸還</span>'
            : '<span class="tag">僅歸還</span><span class="tag">押金即時結算</span>'}</div>
          <div class="foot">
            ${s.type === 'store'
              ? `<span class="muted">營業 ${s.hours}・${walk(km)}</span><button class="btn btn-sm" data-book="${s.id}">預約此門市換瓶</button>`
              : `<span>${status === 'full' ? '<span class="tag tag-warn">即將額滿</span>' : '<span class="tag tag-olive">目前可投遞</span>'}
                 <span class="capacity ${status === 'full' ? 'high' : ''}" title="回收箱容量 ${s.capacity}%"><i style="width:${s.capacity}%"></i></span></span>
                 <span class="muted small">${s.hours}・${walk(km)}</span>`}
          </div>
        </div></article>`;
    }).join('') : '<div class="empty">沒有符合條件的站點。</div>';

    // 底部卡
    const card = HY.$('#sel-card');
    const act = HY.station(f.active);
    if (act && ids.includes(act.id)) {
      const km = HY.distKm(me(), act);
      card.hidden = false;
      card.innerHTML = `
        <div class="sel-main">
          <span class="small" style="color:var(--sage);letter-spacing:.12em">${act.type === 'store' ? 'PARTNER STORE' : 'RETURN POINT'}</span>
          <b>${act.name}</b>
        </div>
        <div class="sel-kv"><span>距離</span><b>${km.toFixed(1)} km</b></div>
        <div class="sel-kv"><span>${km < 1.2 ? '步行' : '交通'}</span><b>${walk(km).replace(/^(步行|捷運)約 /, '')}</b></div>
        ${act.type === 'store'
          ? `<button class="btn btn-sm" data-book="${act.id}">預約換瓶</button>`
          : `<a class="btn btn-sm" href="bottles.html">去歸還</a>`}`;
    } else card.hidden = true;
  }

  function activate(id, fromMap) {
    f.active = id; render();
    const s = HY.station(id);
    if (useLeaflet && s) {
      const m = me();
      // 留白避開左上「我現在在」與下方資訊卡
      map.flyToBounds(L.latLngBounds([[m.lat, m.lng], [s.lat, s.lng]]), { maxZoom: 15, duration: .6, paddingTopLeft: [40, 110], paddingBottomRight: [40, 120] });
    }
    const el = HY.$('#st-' + id);
    if (el && fromMap) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  HY.$('#type-seg').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    HY.$$('#type-seg button').forEach(x => x.classList.remove('on')); b.classList.add('on'); f.type = b.dataset.t; render();
  });
  meSel.addEventListener('change', () => {
    f.me = meSel.value; localSet('hy_me', f.me);
    const nearest = visible()[0];
    if (nearest) activate(nearest.s.id, false); else render();
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-book]'); if (b) { HY.openBooking({ storeId: b.dataset.book }); return; }
    const c = e.target.closest('.station'); if (c) activate(c.dataset.id, false);
    const p = e.target.closest('#pins .pin'); if (p) activate(p.dataset.id, true);
  });
  HY.$('#list').addEventListener('keydown', e => { const c = e.target.closest('.station'); if (c && e.key === 'Enter') activate(c.dataset.id, false); });

  if (!f.active) f.active = visible()[0] && visible()[0].s.id;
  render();
  if (useLeaflet) setTimeout(() => { map.invalidateSize(); if (f.active) activate(f.active, true); }, 150);
});
