// Phần dùng chung cho trang giáo viên và trang học sinh: kết nối + vẽ.
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const ICON = ['🐶','🐱','🐼','🐯','🦁','🐰','🦊','🐸','🐵','🐷','🐮','🐔','🐧','🦄','🐲','🐢'];
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const nhan = (loai, i) => loai === 2 ? ['Đúng', 'Sai'][i] : LETTERS[i];   // loai: 2 = Đúng/Sai, 3–6 = A đến C–F
const hinh = m => `<span class="ic" aria-hidden="true">${ICON[m % ICON.length]}</span>`;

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
  el.innerHTML = ds.map(({ h, p }) => `<div class="lane${p[0] === me ? ' me' : ''}"><b>${h}</b><div class="trk"><div class="car" data-x="${p[3] / max}">${hinh(p[2])}<span>${esc(p[1])}${p[5] ? ' +' + p[5] : ''}</span></div></div><div class="sc">${p[3]}</div></div>`).join('');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const xs = [...el.querySelectorAll('.car')], rong = Math.max(0, ...xs.map(c => c.offsetWidth));  // cùng điểm thì icon thẳng hàng
    xs.forEach(c => { c.style.left = Math.max(0, (c.parentNode.clientWidth - rong) * c.dataset.x) + 'px'; });
  }));
}

function phao() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const d = document.createElement('div'), m = ['#e58f7b', '#f0c36b', '#59b8a6', '#7fa9d6', '#b49ad8', '#e59ab0']; d.className = 'phao';
  d.innerHTML = Array.from({ length: 70 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${m[i % 6]};--q:${Math.random() * 1400 - 700}deg;animation-duration:${2 + Math.random() * 2}s;animation-delay:${Math.random() * .7}s"></i>`).join('');
  document.body.append(d); setTimeout(() => d.remove(), 5000);
}
const dongHo = '<div class="tg" id="tg" hidden><div><i></i></div><b></b></div>';
function chayGio(han, tong) {   // han: mốc hết giờ (ms), tong: tổng số giây
  const t = $('tg'); if (!t) return; t.hidden = !han; if (!han) return;
  const c = Math.max(0, han - Date.now()) / 1000;
  t.querySelector('i').style.width = Math.min(100, c / tong * 100) + '%'; t.querySelector('b').textContent = Math.ceil(c); t.classList.toggle('gap', c <= 5);
}
function buc(ps) {
  const r = xepHang(ps).slice(0, 3);
  return `<div class="buc">${[1, 0, 2].map(i => r[i] ? `<div>${hinh(r[i].p[2])}<p>${esc(r[i].p[1])}</p><div class="b b${r[i].h}">${r[i].h}<small>${r[i].p[3]} điểm</small></div></div>` : '<div></div>').join('')}</div>`;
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
