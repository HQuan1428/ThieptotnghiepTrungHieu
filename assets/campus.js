// Bản đồ chỉ dẫn trong khuôn viên HCM-UTE, vẽ bằng canvas 2D. Dùng chung $, calm, fontsReady với index.html.
// Tọa độ tính bằng mét, gốc ở Cổng Chính, đã xoay thẳng theo trục trường: x sang phải, y âm là đi sâu vào trong.
// Nguồn: © OpenStreetMap (ODbL). Hội trường lớn, khu A và vài khối giữa trường đặt theo bản đồ hiện trạng 1/500, lệch 1-7 m.
// Độ cao các khối là ước lượng theo số tầng.
(() => {
const GOALS = { 'sanh': { node: 14, name: 'sảnh tòa trung tâm' }, 'hoi-truong': { node: 7, name: 'Hội trường lớn' } };
const goal = GOALS[INVITE.meetAt] || GOALS.sanh;

/* ---------- Dữ liệu ---------- */
const P = [[0, 0], [-8, -23], [-40, -54], [-49, -70], [-51, -91], [-54, -158], [13, -155], [14, -171], [96, -155], [93, -94], [23, -93], [26, -27], [92, -31], [186, -41], [22, -103],
  [-149, -85], [-185, -83], [-178, 6], [-176, 32], [165, -157], [221, -155], [264, -157], [97, -280], [165, -281], [96, -380], [60, -378], [56, -410], [-55, -411], [-55, -234], [212, -100], [125, -397], [143, -409]];
const E = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8], [8, 9], [9, 10], [10, 4], [10, 11], [11, 1], [11, 12], [12, 9], [12, 13], [10, 14], [4, 15], [15, 16], [16, 17], [17, 18],
  [8, 19], [19, 20], [20, 21], [20, 29], [8, 22], [22, 23], [23, 19], [22, 24], [24, 25], [25, 26], [26, 27], [27, 28], [28, 5], [24, 30], [30, 31]];
const GATES = [0, 18, 21, 31];
const VIA = { '1-2': 'men theo bãi cỏ', '1-11': 'dọc bãi cỏ', '11-10': 'vào lối giữa hai bãi cỏ', '4-10': 'ra trước tòa trung tâm', '9-10': 'ra trước tòa trung tâm', '5-6': 'ra sau tòa trung tâm', '8-6': 'ra sau tòa trung tâm', '6-7': 'vào hội trường' };
// Mỗi khối: x1, y1, x2, y2, cao, màu, tên
const BLOCKS = [[-4, -404, 12, -333, 19, 'h'], [36, -404, 52, -333, 19, 'h'], [12, -376, 36, -360, 19, 'h', 'Khu B'], [-38, -406, -20, -325, 19, 'h', 'Khu C'], [-37, -292, -20, -235, 15, 'h', 'Khu D'],
  [5, -458, 20, -428, 19, 'd'], [20, -440, 84, -428, 19, 'd', 'Ký túc xá D'], [2, -319, 44, -293, 9, 'c', 'Thư viện'], [0, -292, 13, -235, 11, 'h'], [31, -292, 44, -235, 11, 'h', 'Khu A'], [-50, -229, -12, -204, 9, 'h'], [48, -232, 84, -216, 9, 'h'],
  [2, -208, 44, -177, 13, 'r', 'Hội trường lớn'],
  [-43, -147, 4, -131, 15, 'h'], [39, -147, 84, -131, 15, 'h'], [-43, -131, -35, -122, 15, 'h'], [77, -131, 84, -122, 15, 'h'], [-43, -122, 4, -108, 15, 'h'], [39, -122, 84, -108, 15, 'h'], [2, -150, 41, -107, 45, 'c', 'Tòa trung tâm'],
  [109, -250, 155, -221, 30, 'h', 'Khu F1'], [105, -209, 155, -179, 15, 'h'], [103, -278, 150, -258, 8, 'x'], [102, -331, 125, -292, 8, 'x'], [135, -332, 158, -291, 8, 'x'], [102, -364, 137, -342, 8, 'x'], [173, -257, 213, -165, 8, 'x'], [167, -340, 184, -308, 8, 'x'],
  [111, -390, 122, -370, 6, 'd'], [74, -423, 112, -405, 6, 'd'], [61, -373, 86, -356, 6, 'd'], [53, -314, 64, -295, 6, 'd'],
  [-168, -158, -114, -136, 19, 'h', 'Khu công nghệ cao'], [-94, -160, -69, -138, 8, 'd', 'Căn tin'], [-98, -128, -67, -95, 8, 'd', 'Siêu thị sinh viên'], [-223, -156, -197, -111, 8, 'x'], [-257, -134, -232, -90, 8, 'x'], [-233, -78, -191, -15, 9, 'x', 'Xưởng thực hành'],
  [-162, -80, -143, -50, 8, 'x'], [-133, -21, -105, -6, 9, 'h'], [-132, 1, -102, 15, 9, 'h'], [-112, -65, -94, -18, 8, 'x'], [6, -20, 14, -8, 4, 'd', 'Nhà bảo vệ']];
const YARD = [[-264, 41], [-176, 32], [-15, 17], [0, 0], [202, -20], [231, -71], [268, -218], [262, -246], [106, -446], [73, -502], [-7, -461], [7, -436], [-22, -419], [-63, -421], [-61, -166], [-189, -174], [-231, -155], [-229, -135], [-258, -133], [-255, -94], [-269, -77], [-278, 10]];
const LAWNS = [[[29, -33], [28, -66], [40, -75], [49, -87], [88, -89], [90, -42], [87, -38]], [[-41, -88], [-41, -71], [-34, -58], [-9, -31], [17, -33], [20, -66], [10, -72], [2, -87]]];
const PITCH = [[107, -135], [174, -138], [173, -44], [107, -40]], PARKING = [[184, -148], [175, -60], [214, -44], [231, -71], [250, -148]];
const TREES = [[-30, -74], [-18, -52], [-4, -70], [-6, -44], [12, -46], [38, -46], [52, -60], [66, -44], [76, -72], [82, -50], [60, -80], [-88, -60], [-80, -30], [-76, 0], [-60, -30], [-44, -20], [-46, -190], [-34, -180], [-20, -192], [-14, -176], [70, -190], [84, -180], [60, -270], [76, -300], [80, -250], [66, -330], [116, -168], [136, -166], [-64, -60], [-30, -10], [-60, 6], [50, -26]];
const PLACES = [['Cổng Chính', -24, 11], ['Sân vận động', 140, -88], ['Bãi giữ xe máy', 212, -112], ['Cổng Lê Văn Chí', 246, -170], ['Cổng phụ', -176, 46], ['Cổng sau', 160, -420]];

/* ---------- Tìm đường ---------- */
const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const far = P.map((_, i) => P.map((_, j) => i === j ? 0 : Infinity)), next = P.map(() => P.map((_, j) => j));
for (const [a, b] of E) far[a][b] = far[b][a] = gap(P[a], P[b]);
P.forEach((_, k) => P.forEach((_, i) => P.forEach((_, j) => {
  if (far[i][k] + far[k][j] < far[i][j]) { far[i][j] = far[i][k] + far[k][j]; next[i][j] = next[i][k]; }
})));
console.assert(Object.values(GOALS).every(g => GATES.every(i => far[i][g.node] < 900)), 'campus: có cổng không đi tới được điểm hẹn');

function snap(p) {                      // điểm gần nhất nằm trên đường
  let best;
  for (const edge of E) {
    const [a, b] = edge.map(i => P[i]), vx = b[0] - a[0], vy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy)));
    const at = [a[0] + vx * t, a[1] + vy * t], d = gap(p, at);
    if (!best || d < best.d) best = { edge, at, d };
  }
  return best;
}
function route(from, to) {
  const a = snap(from), b = snap(to), pts = [a.at];
  if (a.edge !== b.edge) {
    let best = Infinity, i, j;
    for (const m of a.edge) for (const n of b.edge) {
      const d = gap(a.at, P[m]) + far[m][n] + gap(P[n], b.at);
      if (d < best) { best = d; i = m; j = n; }
    }
    for (pts.push(P[i]); i !== j;) pts.push(P[i = next[i][j]]);
  }
  pts.push(b.at);
  return pts.filter((p, i) => !i || gap(p, pts[i - 1]) > .5);
}
const length = r => r.reduce((sum, p, i) => i ? sum + gap(p, r[i - 1]) : 0, 0);
function along(r, d) {
  for (let i = 1; i < r.length; i++) {
    const l = gap(r[i], r[i - 1]);
    if (d < l) return [r[i - 1][0] + (r[i][0] - r[i - 1][0]) * d / l, r[i - 1][1] + (r[i][1] - r[i - 1][1]) * d / l];
    d -= l;
  }
  return r[r.length - 1];
}
// Lời chỉ dẫn từng chặng. Đường hơi cong thì bỏ qua, trừ khi đó là ngã ba thật
function directions(r) {
  const out = [];
  let d = 0;
  for (let i = 1; i < r.length; i++) {
    d += gap(r[i], r[i - 1]);
    if (i === r.length - 1) break;
    const ax = r[i][0] - r[i - 1][0], ay = r[i][1] - r[i - 1][1], bx = r[i + 1][0] - r[i][0], by = r[i + 1][1] - r[i][1];
    const turn = Math.atan2(ax * by - ay * bx, ax * bx + ay * by), node = r.map(p => P.indexOf(p)), fork = E.flat().filter(n => n === node[i]).length > 2;
    if (Math.abs(turn) < (fork ? .4 : .7)) continue;
    const via = VIA[`${node[i]}-${node[i + 1]}`];
    out.push(`Đi ${Math.round(d)} m rồi ${Math.abs(turn) < .9 ? 'chếch' : 'rẽ'} ${turn > 0 ? 'phải' : 'trái'}${via ? ', ' + via : ''}.`);
    d = 0;
  }
  if (length(r) > 3) out.push(`Đi thẳng ${Math.round(d)} m là tới ${goal.name}.`);
  return out;
}

/* ---------- Vẽ ---------- */
const canvas = $('ground'), g = canvas.getContext('2d');
if (!g) return;
const TILT = .6;                        // độ cao hiện lên màn hình bằng bao nhiêu phần so với mặt đất
const css = getComputedStyle(document.documentElement), INK = css.getPropertyValue('--ink').trim(), RED = css.getPropertyValue('--red').trim(), FONT = css.getPropertyValue('--text');
// mái, tường, cửa sổ
const COLORS = { h: ['#f6f7fb', '#b4c1e0', '#eef2fb'], c: ['#dbe5f8', '#34539f', '#9dbcf0'], r: ['#f0dcd8', '#c98f8c', '#f8ebe8'], x: ['#e6e8ee', '#bcc3d2', '#e6e8ee'], d: ['#f3ead2', '#d2c096', '#faf4e4'] };
const end = P[goal.node];
let W = 0, H = 0, zoom = 1, now, me = P[0], path = null, gone = 0, step = 0, all = false, raf = 0, last = 0, said;

const X = x => (x - now.x) * now.s + W / 2, Y = y => (y - now.y) * now.s + H / 2;
function shape(points, fill, stroke) {
  g.beginPath(); points.forEach(p => g.lineTo(X(p[0]), Y(p[1]))); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1; g.stroke(); }
}
function line(points, width, color, dash = []) {
  g.beginPath(); points.forEach(p => g.lineTo(X(p[0]), Y(p[1])));
  g.lineWidth = width; g.strokeStyle = color; g.lineJoin = g.lineCap = 'round'; g.setLineDash(dash); g.stroke(); g.setLineDash([]);
}
function block([x1, y1, x2, y2, h, kind], trail) {
  const l = X(x1), w = X(x2) - l, t = Y(y1), b = Y(y2), z = h * TILT * now.s, [roof, wall, pane] = COLORS[kind];
  // Khối cao đứng che lối đi phía sau thì mờ bớt để thấy đường
  g.globalAlpha = trail.some(p => p[0] > x1 - 3 && p[0] < x2 + 3 && p[1] <= y1 && p[1] > y1 - h * TILT - 5) ? .28 : 1;
  g.fillStyle = wall; g.fillRect(l, b - z, w, z);
  if (now.s > 1.2) {
    const rows = Math.max(1, Math.floor(h / 3.7)), cols = Math.max(1, Math.floor((x2 - x1) / 4.6));
    g.fillStyle = pane;
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) g.fillRect(l + w * (j + .28) / cols, b - z + z * (i + .3) / rows, w * .44 / cols, z * .42 / rows);
  }
  g.fillStyle = roof; g.fillRect(l, t - z, w, b - t);
  g.strokeStyle = INK; g.lineWidth = .7; g.strokeRect(l, t - z, w, b - t); g.strokeRect(l, b - z, w, z);
  g.globalAlpha = 1;
}
function tree([x, y]) {
  const r = 4 * now.s, cx = X(x), cy = Y(y);
  for (const [dx, dy, k, color] of [[.35, -.5, 1, 'rgba(20,36,77,.16)'], [0, -1, 1, '#8dab78'], [-.2, -1.25, .66, '#abc497']]) { g.fillStyle = color; g.beginPath(); g.arc(cx + dx * r, cy + dy * r, r * k, 0, 7); g.fill(); }
}
function cap(x, y, k, color) {
  g.fillStyle = color; g.beginPath(); g.moveTo(x, y - 6 * k); g.lineTo(x + 11 * k, y - k); g.lineTo(x, y + 4 * k); g.lineTo(x - 11 * k, y - k); g.fill();
  g.fillRect(x - 5 * k, y + k, 10 * k, 4 * k);
}
// Nhân vật và con dấu vẽ quanh gốc 0, phóng theo cỡ bản đồ
function put(x, y, paint) { g.save(); g.translate(x, y); g.scale(zoom, zoom); paint(0, 0); g.restore(); }
function graduate(x, y) {
  const hop = path ? Math.abs(Math.sin(step * 9)) * 2.5 : 0;
  g.fillStyle = 'rgba(20,36,77,.3)'; g.beginPath(); g.ellipse(x + 2, y, 9, 4, 0, 0, 7); g.fill();
  const b = y - hop;
  g.beginPath(); g.moveTo(x, b - 23); g.lineTo(x + 9, b - 1); g.lineTo(x - 9, b - 1); g.closePath();
  g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(); g.fillStyle = INK; g.fill();
  g.fillStyle = RED; g.fillRect(x - 1.5, b - 18, 3, 16);
  g.fillStyle = '#efc9a4'; g.beginPath(); g.arc(x, b - 25, 6, 0, 7); g.fill();
  cap(x, b - 31, 1, INK);
  g.fillStyle = '#d9a02a'; g.fillRect(x + 8, b - 32, 1.6, 7);
}
function seal(x, y) {
  g.fillStyle = 'rgba(20,36,77,.3)'; g.beginPath(); g.arc(x + 2, y + 3, 14, 0, 7); g.fill();
  g.fillStyle = RED; g.beginPath();
  for (let i = 0; i < 40; i++) { const a = i * PI / 20, r = 14 + 1.1 * Math.sin(a * 5) + .7 * Math.sin(a * 3 + 1); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  g.fill();
  g.strokeStyle = '#d9666c'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, 10, 0, 7); g.stroke();
  cap(x, y, .72, '#f6dcd6');
}
function draw() {
  const ratio = Math.min(devicePixelRatio || 1, 2), w = Math.round(W * ratio), h = Math.round(H * ratio), s = now.s;
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  g.clearRect(0, 0, W, H);

  const streets = [[[[-330, 76], [320, -8]], 15], [[[88, -518], [97, -471], [119, -441], [186, -353], [245, -275], [269, -217], [271, -201], [264, -157], [240, -80], [222, 4]], 11]];
  for (const [pts, width] of streets) { line(pts, width * s + 2, 'rgba(20,36,77,.22)'); line(pts, width * s, '#fffefb'); }
  shape(YARD, '#dfe5ee', 'rgba(20,36,77,.35)');
  const inner = E.map(e => e.map(i => P[i])).concat([[[0, 0], [-5, 32]]]);
  inner.forEach(p => line(p, 6.5 * s + 1.6, 'rgba(20,36,77,.16)'));
  inner.forEach(p => line(p, 6.5 * s, '#fffefb'));
  LAWNS.forEach(p => shape(p, '#c9d8b8', 'rgba(20,36,77,.16)'));
  shape(PITCH, '#b9cda4', 'rgba(20,36,77,.16)');
  line([[112, -130], [168, -132], [168, -50], [112, -46], [112, -130]], 1.2, '#f4f8ee');
  shape(PARKING, '#d2d8e3', 'rgba(20,36,77,.16)');
  for (const [x1, y1, x2, y2, h] of BLOCKS) { const a = h * .34, b = h * .12; shape([[x1, y1], [x2, y1], [x2 + a, y1 + b], [x2 + a, y2 + b], [x1 + a, y2 + b], [x1, y2]], 'rgba(20,36,77,.17)'); }

  const r = route(me, end), total = length(r), trail = [me, end];
  for (let d = 0; d < total; d += 4) trail.push(along(r, d));
  if (total > 1) { const k = Math.max(.7, Math.min(1, s / 1.8)) * zoom; line(r.map(p => [p[0] + 1 / s, p[1] + 2 / s]), 7 * k, 'rgba(20,36,77,.3)'); line(r, 7 * k, '#7d1220'); line(r, 5 * k, '#b8202f'); line(r, 1.2 * zoom, 'rgba(255,205,205,.6)'); }

  [...BLOCKS.map(b => [b[3], () => block(b, trail)]), ...TREES.map(t => [t[1], () => tree(t)]), [me[1] + .01, () => put(X(me[0]), Y(me[1]), graduate)]].sort((a, b) => a[0] - b[0]).forEach(item => item[1]());

  // Nhãn: cái nào đụng nhãn trước thì bỏ
  const taken = [];
  const label = (text, x, y, main) => {
    g.font = `${main ? 700 : 500} ${(main ? 14 : 13) * zoom}px ${FONT}`;
    const tall = 20 * zoom, w = g.measureText(text).width + 12 * zoom, l = Math.max(4, Math.min(W - w - 4, x - w / 2)), t = y - tall / 2;
    if (x < -10 || x > W + 10 || t < 2 || t > H - tall - 2 || taken.some(q => l < q[0] + q[2] && q[0] < l + w && Math.abs(t - q[1]) < tall + 1)) return;
    taken.push([l, t, w]);
    g.fillStyle = main ? RED : 'rgba(255,255,255,.9)'; g.beginPath(); g.roundRect ? g.roundRect(l, t, w, tall, 3) : g.rect(l, t, w, tall); g.fill();
    g.fillStyle = main ? '#fff' : INK; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(text, l + 6 * zoom, t + 10.5 * zoom);
  };
  const here = total < 3, ex = X(end[0]) + (here ? 26 * zoom : 0), ey = Y(end[1]), mx = X(me[0]) - 11 * zoom, my = Y(me[1]);
  put(ex, here ? ey - 4 * zoom : ey, seal);
  label('Điểm hẹn', ex, ey + 27 * zoom, true);
  taken.push([mx, my - 38 * zoom, 22 * zoom], [mx, my - 20 * zoom, 22 * zoom], [ex - 14 * zoom, ey - 12 * zoom, 28 * zoom]);      // nhãn không đè lên nhân vật và con dấu
  label(...((p, name) => [name, X(p[1]), Y(p[2])])(PLACES[0], PLACES[0][0]));
  for (const b of [...BLOCKS].filter(b => b[6]).sort((a, b) => (b[4] > 40) - (a[4] > 40))) label(b[6], X((b[0] + b[2]) / 2), Y((b[1] + b[3]) / 2 - b[4] * TILT));
  PLACES.slice(1).forEach(([name, x, y]) => label(name, X(x), Y(y)));
}

/* ---------- Khung nhìn và chuyển động ---------- */
const fit = (x1, y1, x2, y2) => ({ x: (x1 + x2) / 2, y: (y1 + y2) / 2, s: Math.min(2.6 * zoom, (W - 30) / (x2 - x1), (H - 30) / (y2 - y1)) });
function wanted() {
  if (all) return fit(-290, -520, 285, 70);
  if (path) return calm.matches ? now : { x: me[0], y: me[1] - 16, s: 2.6 * zoom };      // giảm chuyển động: nhân vật vẫn đi, khung nhìn đứng yên
  const r = [...route(me, end), me], xs = r.map(p => p[0]), ys = r.map(p => p[1]);
  return fit(Math.min(...xs) - 45, Math.min(...ys) - 38, Math.max(...xs) + 45, Math.max(...ys) + 24);
}
function speak() {
  const text = directions(route(me, end)), key = text.length + '|' + !path;
  if (key === said || path && !path.home) return;
  said = key;
  $('lead').textContent = text[0] || `Đã tới ${goal.name}.`;
  canvas.setAttribute('aria-label', 'Bản đồ khuôn viên. ' + (text.join(' ') || `Bạn đang ở ${goal.name}.`));
}
function frame(t) {
  const dt = Math.min(.05, Math.max(0, (t - last) / 1000));
  last = t;
  if (path) {
    step += dt; gone += 17 * dt;
    me = along(path.pts, gone);
    if (gone >= length(path.pts)) path = null;
  }
  const to = wanted(), ease = calm.matches ? 1 : 1 - Math.exp(-5 * dt), moving = Math.abs(to.s - now.s) > .004 || Math.hypot(to.x - now.x, to.y - now.y) > .15;
  now = moving ? { x: now.x + (to.x - now.x) * ease, y: now.y + (to.y - now.y) * ease, s: now.s + (to.s - now.s) * ease } : to;
  speak();
  const m = Math.round(length(route(me, end)));
  $('left').textContent = m < 3 ? '' : `Còn ${m} m, đi bộ khoảng ${Math.max(1, Math.round(m / 75))} phút`;
  if (!path) $('guide').textContent = m < 3 ? 'Đi lại từ cổng' : gap(me, P[0]) < 1 ? 'Dẫn tôi từ cổng' : 'Đi tiếp tới điểm hẹn';
  draw();
  raf = path || moving ? requestAnimationFrame(frame) : 0;
}
function stir() { if (!raf && W) { last = performance.now(); raf = requestAnimationFrame(frame); } }
function walk(to, home) { path = { pts: route(me, to), home }; gone = 0; said = null; stir(); }

canvas.addEventListener('click', e => walk([(e.offsetX - W / 2) / now.s + now.x, (e.offsetY - H / 2) / now.s + now.y], false));
$('guide').addEventListener('click', () => { if (gap(me, end) < 3) me = P[0]; walk(end, true); });
$('whole').addEventListener('click', () => { all = !all; $('whole').setAttribute('aria-pressed', all); stir(); });

$('campus').hidden = false;
new ResizeObserver(() => {
  if (!canvas.clientWidth || !canvas.clientHeight) return;
  W = canvas.clientWidth; H = canvas.clientHeight;
  zoom = Math.max(1, Math.min(1.7, Math.min(W, H) / 380));
  if (!path) now = wanted();
  stir();
}).observe(canvas);
fontsReady.then(stir);
})();
