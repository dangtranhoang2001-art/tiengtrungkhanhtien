// Phần dùng chung cho trang giáo viên và trang học sinh: kết nối + vẽ.
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const MAU = ['#c4705f', '#6f96b8', '#7fa886', '#d3a562', '#9b86b3', '#67a3a3', '#cf93a3', '#eef0ee'];
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const nhan = (loai, i) => loai === 2 ? ['Đúng', 'Sai'][i] : LETTERS[i];   // loai: 2 = Đúng/Sai, 3–6 = A đến C–F
const xe = m => `<svg viewBox="0 0 66 36" aria-hidden="true"><path d="M4 26v-8q0-4 5-5l9-2 8-7q2-2 5-2h13q4 0 6 3l6 7 5 2q3 1 3 5v7z" fill="${MAU[m % MAU.length]}" stroke="#fff" stroke-width="1.5"/><path d="M23 12l6-6h6v6zM38 6h6q2 0 3 2l3 4H38z" fill="#d0ebff"/><path d="M60 17h3v4h-4z" fill="#f3e3b0"/><circle cx="17" cy="27" r="7" fill="#33403d" stroke="#adb5bd" stroke-width="2.5"/><circle cx="50" cy="27" r="7" fill="#33403d" stroke="#adb5bd" stroke-width="2.5"/></svg>`;

// Người chơi trong gói tin: [id, tên, màu, điểm, đã trả lời, điểm câu này]
function xepHang(ps) {
  const s = [...ps].sort((a, b) => b[3] - a[3]);
  let h = 0;
  return s.map((p, i) => { if (!i || p[3] !== s[i - 1][3]) h = i + 1; return { h, p }; });
}
function veDuong(el, ps, me, toiDa) {
  const r = xepHang(ps), max = Math.max(1, ...ps.map(p => p[3]));
  let ds = r.slice(0, toiDa);
  const m = r.find(x => x.p[0] === me);
  if (m && !ds.includes(m)) ds = [...ds, m];
  el.innerHTML = ds.map(({ h, p }) => `<div class="lane${p[0] === me ? ' me' : ''}"><b>${h}</b><div class="trk"><div class="car" data-x="${p[3] / max}">${xe(p[2])}<span>${esc(p[1])}${p[5] ? ' +' + p[5] : ''}</span></div></div><div class="sc">${p[3]}</div></div>`).join('');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const xs = [...el.querySelectorAll('.car')], rong = Math.max(0, ...xs.map(c => c.offsetWidth));  // cùng điểm thì xe thẳng hàng
    xs.forEach(c => { c.style.left = Math.max(0, (c.parentNode.clientWidth - rong) * c.dataset.x) + 'px'; });
  }));
}

// Gửi/nhận qua nhiều máy chủ MQTT công cộng cùng lúc: một máy chủ hỏng thì vẫn chơi được.
const MAYCHU = /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
  ? ['ws://localhost:9001']
  : ['wss://mqtt.eclipseprojects.io:443/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
function ketNoi(nghe, nhan, trangThai) {
  const cs = MAYCHU.map(u => {
    const c = mqtt.connect(u, { clientId: 'hyjyz' + Math.random().toString(36).slice(2, 12), reconnectPeriod: 3000, connectTimeout: 8000, keepalive: 30 });
    c.on('connect', () => c.subscribe(nghe, () => bao()));
    ['close', 'offline'].forEach(e => c.on(e, bao));
    c.on('error', () => {});
    c.on('message', (_, d) => { let o; try { o = JSON.parse(d.toString()); } catch { return; } if (o && typeof o === 'object') nhan(o); });
    return c;
  });
  function bao() { trangThai(cs.filter(c => c.connected).length); }
  return { gui: (t, o) => { const s = JSON.stringify(o); cs.forEach(c => c.connected && c.publish(t, s)); }, dong: () => cs.forEach(c => c.end(true)) };
}
const kenh = (phong, dau) => `hanyujiayouzhan/nghe-truc-tiep/${phong}/${dau}`;
