const PB = 18;   // đổi số này khi cập nhật: máy học sinh còn bản cũ sẽ tự tải lại
// Phần dùng chung cho trang giáo viên và trang học sinh: kết nối + vẽ.
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const ICON = ['🐶','🐱','🐼','🐯','🦁','🐰','🦊','🐸','🐵','🐷','🐮','🐔','🐧','🦄','🐲','🐢'];
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const nhan = (loai, i) => loai === 2 ? ['Đúng', 'Sai'][i] : LETTERS[i];   // loai: 2 = Đúng/Sai, 3–6 = A đến C–F
const hinh = m => `<span class="ic" aria-hidden="true">${ICON[m % ICON.length]}</span>`;

// Người chơi trong gói tin: [id, tên, icon, điểm, bài làm Part này ("0-2-1", '-' = chưa chọn), điểm Part này, tổng giây, giây Part này, 1 = đã chốt]
const DIEM = 5;   // điểm mỗi câu đúng; bằng điểm thì ai ít giây hơn xếp trên
const phut = g => Math.floor(g / 60) + ':' + String(Math.floor(g % 60)).padStart(2, '0') + ',' + Math.floor(g * 10 % 10);
function xepHang(ps) {
  const s = [...ps].sort((a, b) => b[3] - a[3] || a[6] - b[6]);
  let h = 0;
  return s.map((p, i) => { if (!i || p[3] !== s[i - 1][3] || p[6] !== s[i - 1][6]) h = i + 1; return { h, p }; });
}
// Phần dùng chung khi hiện một câu: nhóm câu có chung bảng lựa chọn (tranh, câu dài) thì bảng hiện một lần
const chungBang = qs => qs.length > 1 && qs.every(q => q.o.length > 3 && (q.tranh || q.o.join('|') === qs[0].o.join('|'))) && (qs[0].tranh || qs[0].o.some(x => x.length > 4));
const bangChung = (q, tr) => `<div class="bang${q.tranh ? ' tranh' : ''}">${q.o.map((x, i) => `<div><b class="o${LETTERS[i]}">${LETTERS[i]}</b>${q.tranh ? tr[i] ? `<img src="${tr[i]}" alt="Tranh ${LETTERS[i]}">` : '' : `<span>${esc(x)}</span>`}</div>`).join('')}</div>`;

// dong = true: bắt đầu từ thứ hạng trước câu này rồi chạy sang thứ hạng mới. Trả về true nếu có bạn đổi hạng.
function veDuong(el, ps, me, toiDa, dong) {
  const moi = xepHang(ps), cu = xepHang(ps.map(p => [p[0], p[1], p[2], p[3] - p[5], 0, 0, p[6] - p[7]]));
  const max = Math.max(1, ...ps.map(p => p[3])), maxCu = Math.max(1, ...cu.map(x => x.p[3]));
  let ds = moi.slice(0, toiDa);
  const m = moi.find(x => x.p[0] === me);
  if (m && !ds.includes(m)) ds = [...ds, m];
  const o = ds.map(({ h, p }, i) => { const k = cu.findIndex(x => x.p[0] === p[0]), c = cu[k]; return { h, p, i, k: Math.min(k, ds.length), hc: c.h, dc: c.p[3], len: k - moi.findIndex(x => x.p[0] === p[0]) }; });
  const mui = x => !p0(ps) && x.len ? `<small class="${x.len > 0 ? 'len' : 'xuong'}">${x.len > 0 ? '▲' : '▼'}${Math.abs(x.len)}</small>` : '';
  el.innerHTML = o.map(x => `<div class="lane${x.p[0] === me ? ' me' : ''}"><b>${dong ? x.hc : x.h}</b><div class="trk"><div class="car">${hinh(x.p[2])}<span>${esc(x.p[1])}${x.p[5] ? ' +' + x.p[5] : ''}${mui(x)}</span></div></div><div class="sc"><span>${dong ? x.dc : x.p[3]}</span><small>${phut(x.p[6])}</small></div></div>`).join('');
  const lanes = [...el.children], xe = [...el.querySelectorAll('.car')], rong = Math.max(0, ...xe.map(c => c.offsetWidth)), cao = lanes[0] ? lanes[0].offsetHeight : 0;
  const x = (c, t) => { c.style.left = Math.max(0, (c.parentNode.clientWidth - rong - 10) * t) + 'px'; };   // cùng điểm thì icon thẳng hàng
  if (!dong) { xe.forEach((c, i) => x(c, o[i].p[3] / max)); return false; }
  el.classList.add('yen');
  o.forEach((v, i) => { x(xe[i], v.dc / maxCu); lanes[i].style.transform = `translateY(${(v.k - i) * cao}px)`; lanes[i].style.zIndex = v.len > 0 ? 2 : 1; });
  el.offsetHeight; el.classList.remove('yen');
  setTimeout(() => {
    if (!el.isConnected) return;
    o.forEach((v, i) => { x(xe[i], v.p[3] / max); lanes[i].style.transform = ''; lanes[i].firstChild.textContent = v.h; if (v.len > 0) lanes[i].classList.add('vuot'); });
    const t0 = performance.now(), dem = t => {
      const k = Math.min(1, (t - t0) / 1100); o.forEach((v, i) => { lanes[i].lastChild.firstChild.textContent = Math.round(v.dc + (v.p[3] - v.dc) * k); });
      if (k < 1) requestAnimationFrame(dem); else setTimeout(() => lanes.forEach(l => l.classList.remove('vuot')), 500);
    };
    requestAnimationFrame(dem);
  }, 900);
  return o.some(v => v.len);
}
const p0 = ps => ps.every(p => p[3] === p[5]);   // câu đầu tiên: chưa có hạng cũ để so

// Âm thanh tạo bằng Web Audio, không cần file
let am = null, tat = false;
function not(f, luc, dai, to = .16, kieu = 'triangle', f2) {
  const t = am.currentTime + luc, o = am.createOscillator(), g = am.createGain();
  o.type = kieu; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dai);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(to, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dai);
  o.connect(g).connect(am.destination); o.start(t); o.stop(t + dai + .05);
}
const TIENG = {   // giai điệu ngũ cung
  cau: () => [523, 659, 784, 1047].forEach((f, i) => not(f, i * .11, i === 3 ? .7 : .3)),
  dem: () => not(880, 0, .12, .09, 'sine'),
  dung: () => { [784, 1047].forEach((f, i) => not(f, i * .13, .5)); not(1319, .26, .8, .1, 'sine'); },
  chuong: () => { not(392, 0, .9, .14, 'sine'); not(523, .02, .9, .07, 'sine'); },
  hang: () => { not(260, 0, .7, .07, 'sine', 900); [587, 784, 880, 1175].forEach((f, i) => not(f, .25 + i * .13, .28, .1)); },
  het: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => not(f, i * .15, i === 5 ? 1.2 : .32))
};
function keu(t) {
  if (tat) return;
  try { am ||= new (window.AudioContext || window.webkitAudioContext)(); if (am.state === 'suspended') am.resume(); TIENG[t](); } catch {}
}

const dietPhao = () => document.querySelectorAll('.phao').forEach(x => x.remove());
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
  return `<div class="buc">${[1, 0, 2].map(i => r[i] ? `<div>${hinh(r[i].p[2])}<p>${esc(r[i].p[1])}</p><div class="b b${i + 1}">${r[i].h}<small>${r[i].p[3]} điểm · ${phut(r[i].p[6])}</small></div></div>` : '<div></div>').join('')}</div>`;
}

// Gửi/nhận qua nhiều máy chủ MQTT công cộng cùng lúc: một máy chủ hỏng thì vẫn chơi được.
const MAYCHU = /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
  ? ['ws://localhost:9001']
  : ['wss://mqtt.eclipseprojects.io:443/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const tu64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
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
