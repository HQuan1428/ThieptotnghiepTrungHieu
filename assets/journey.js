// Màn hành trình: ba dây ảnh kẹp. Dùng chung $, INVITE, PHOTOS, calm, jobs, wake, albumShown với index.html.
(() => {      // bọc lại để tên hàm ở đây không đè lên tên trong index.html và campus.js
'use strict';
const album = $('album'), zoom = $('zoomed');
const SPEED = [-26, 22, -30], GAP = 20, ROPE = 18, SAG = 14;      // px mỗi giây, âm là trôi sang trái
const lines = [...album.querySelectorAll('.line')].map((el, i) => ({ el, i, path: el.querySelector('path'), list: el.querySelector('ul'), ids: [], items: [], off: i * 47, v: SPEED[i], w: 0 }));
let ids = [], halted = false, running = false, last = 0;

function snap(line, k) {
  const id = line.ids[k % line.ids.length], li = document.createElement('li'), button = document.createElement('button'), img = document.createElement('img');
  button.type = 'button'; button.className = 'snap';
  button.setAttribute('aria-label', `Xem ảnh ${ids.indexOf(id) + 1}`);
  button.style.animationDelay = `${-(k * 1.3 + line.i) % 6}s`;
  button.style.animationDuration = `${3 + (k * 7 + line.i * 3) % 5 * .35}s`;
  img.src = PHOTOS + id + '-s.jpg'; img.alt = ''; img.draggable = false; img.decoding = 'async'; img.fetchPriority = 'low';
  button.append(Object.assign(document.createElement('i'), { className: 'peg' }), img);
  button.onclick = e => {      // e.detail = 0 là bấm bằng bàn phím; chuột và ngón tay thì bỏ tiêu điểm, kẻo đóng ảnh xong dây đứng yên
    if (e.detail) { if (line.dragged) return; button.blur(); }
    show(id);
  };
  if (k >= line.ids.length) { li.ariaHidden = 'true'; button.tabIndex = -1; }      // bản lặp lại để dây chạy không hết ảnh
  li.append(button);
  return li;
}
// Đủ ảnh để phủ kín dây, thêm hai tấm ngoài mép; số tấm là bội số của số ảnh nên vòng lặp không bị nhảy
function layout(line) {
  const W = line.el.clientWidth;
  if (!W || !line.ids.length) return line.list.replaceChildren(), line.items = [];
  line.list.replaceChildren(snap(line, 0));
  const wide = line.list.firstChild.offsetWidth, step = wide + GAP, n = line.ids.length * Math.ceil((Math.ceil(W / step) + 2) / line.ids.length);
  for (let k = 1; k < n; k++) line.list.append(snap(line, k));
  Object.assign(line, { w: W, wide, step, items: [...line.list.children] });
  line.path.setAttribute('d', `M0 ${ROPE}Q${W / 2} ${ROPE + 2 * SAG} ${W} ${ROPE}`);
  place(line);
}
function place(line) {
  const total = line.items.length * line.step;
  line.items.forEach((li, k) => {
    const x = ((k * line.step + line.off) % total + total) % total - line.step, t = (x + line.wide / 2) / line.w * 2 - 1;
    const y = SAG * Math.max(0, 1 - t * t), slope = Math.abs(t) < 1 ? -4 * SAG * t / line.w : 0;      // ảnh võng theo dây
    li.style.transform = `translate(${x}px,${y}px) rotate(${slope}rad)`;
  });
}
function drift(now) {
  if (!albumShown()) { running = false; return jobs.delete(drift); }
  const dt = Math.min(.05, (now - last) / 1000);
  last = now;
  for (const line of lines) {
    if (line.held || !line.items.length) continue;
    const still = halted || zoom.open || line.el.querySelector(':focus-visible'), base = still ? 0 : SPEED[line.i] * (calm.matches ? .5 : 1);
    line.v += (base - line.v) * (1 - Math.exp(-dt * 2.5));      // vừa hất tay thì trôi theo đà rồi về nhịp cũ
    line.off += line.v * dt;
    line.el.style.setProperty('--lean', `${Math.max(-9, Math.min(9, (line.v - base) / 40))}deg`);
    place(line);
  }
}
function run() {
  if (running || !albumShown()) return;
  running = true; last = performance.now(); jobs.add(drift); wake();
}
function show(id) {
  const img = zoom.querySelector('img');
  img.src = PHOTOS + id + '.jpg'; img.alt = `Ảnh ${ids.indexOf(id) + 1}`;
  zoom.showModal();
}
zoom.onclick = () => zoom.close();

for (const line of lines) {
  line.el.addEventListener('pointerdown', e => {
    if (e.button) return;
    line.dragged = false;
    line.held = { x: e.clientX, from: e.clientX, at: e.timeStamp };
    line.v = 0;
  });
  line.el.addEventListener('pointermove', e => {
    const { held } = line;
    if (!held) return;
    if (!line.dragged) {
      if (Math.abs(e.clientX - held.from) <= 6) return;
      line.dragged = true;
      line.el.setPointerCapture(e.pointerId);
    }
    const dx = e.clientX - held.x, ms = Math.max(8, e.timeStamp - held.at);
    line.off += dx; line.v = Math.max(-900, Math.min(900, dx / ms * 1000));
    held.x = e.clientX; held.at = e.timeStamp;
    place(line);
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) line.el.addEventListener(type, () => line.held = null);
  line.el.addEventListener('wheel', e => {      // bàn di chuột vuốt ngang
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    line.off -= e.deltaX;
    place(line);
  }, { passive: false });
  let width = 0;
  new ResizeObserver(() => { if (line.el.clientWidth !== width) { width = line.el.clientWidth; layout(line); } }).observe(line.el);
}
$('halt').onclick = () => {
  halted = !halted;
  if (halted) for (const line of lines) line.v = 0;
  const label = halted ? 'Cho ảnh chạy tiếp' : 'Tạm dừng ảnh';
  $('halt').setAttribute('aria-pressed', halted);
  $('halt').setAttribute('aria-label', $('halt').title = label);
};

function render(list = []) {
  if (list.join() === ids.join()) return;
  ids = [...list];
  album.hidden = !ids.length;
  for (const line of lines) {
    line.ids = ids.filter((_, k) => k % 3 === line.i);
    if (!line.ids.length) line.ids = ids;      // một hai tấm thì dây nào cũng có
    layout(line);
  }
}
addEventListener('filled', e => render(e.detail.photos));
addEventListener('albumshow', run);
render(INVITE.photos);
})();
