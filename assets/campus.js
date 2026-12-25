// Bản đồ chỉ dẫn trong khuôn viên HCM-UTE, vẽ bằng canvas 2D. Dùng chung $, page, calm, fontsReady, mapOpen, INVITE với index.html và admin.html.
// Tọa độ tính bằng mét, gốc ở Cổng Chính, đã xoay thẳng theo trục trường: x sang phải, y âm là đi sâu vào trong.
// Nguồn: © OpenStreetMap (ODbL). Hội trường lớn, khu A, vài khối giữa trường và các bãi cỏ bên trong đặt theo bản đồ hiện trạng 1/500, lệch 1-7 m.
// Độ cao các khối là ước lượng theo số tầng. Cây, xe, cửa sổ, đồ trên mái là vẽ thêm cho giống thật, không phải số liệu.
(() => {
const PI = Math.PI;

/* ---------- Dữ liệu ---------- */
const P = [[0, 0], [-8, -23], [-40, -54], [-49, -70], [-51, -91], [-54, -158], [13, -155], [14, -171], [96, -155], [93, -94], [23, -93], [26, -27], [92, -31], [186, -41], [22, -103],
  [-149, -85], [-185, -83], [-178, 6], [-176, 32], [165, -157], [221, -155], [264, -157], [97, -280], [165, -281], [96, -380], [60, -378], [56, -410], [-55, -411], [-55, -234], [212, -100], [125, -397], [143, -409]];
const E = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8], [8, 9], [9, 10], [10, 4], [10, 11], [11, 1], [11, 12], [12, 9], [12, 13], [10, 14], [4, 15], [15, 16], [16, 17], [17, 18],
  [8, 19], [19, 20], [20, 21], [20, 29], [8, 22], [22, 23], [23, 19], [22, 24], [24, 25], [25, 26], [26, 27], [27, 28], [28, 5], [24, 30], [30, 31]];
const GATES = [0, 18, 21, 31];
// Mỗi khối: x1, y1, x2, y2, cao, màu, tên
const BLOCKS = [[-4, -404, 12, -333, 19, 'h'], [36, -404, 52, -333, 19, 'h'], [12, -376, 36, -360, 19, 'h', 'Khu B'], [-38, -406, -20, -325, 19, 'h', 'Khu C'], [-37, -292, -20, -235, 15, 'h', 'Khu D'],
  [5, -458, 20, -428, 19, 'd'], [20, -440, 84, -428, 19, 'd', 'Ký túc xá D'], [2, -319, 44, -293, 9, 'c', 'Thư viện'], [0, -292, 13, -235, 11, 'h'], [31, -292, 44, -235, 11, 'h', 'Khu A'], [-50, -229, -12, -204, 9, 'h'], [48, -232, 84, -216, 9, 'h'],
  [2, -208, 44, -177, 13, 'r', 'Hội trường lớn'],
  [-43, -147, 4, -131, 15, 'h'], [39, -147, 84, -131, 15, 'h'], [-43, -131, -35, -122, 15, 'h'], [77, -131, 84, -122, 15, 'h'], [-43, -122, 4, -108, 15, 'h'], [39, -122, 84, -108, 15, 'h'], [2, -150, 41, -107, 45, 'c', 'Tòa trung tâm'],
  [109, -250, 155, -221, 30, 'h', 'Khu F1'], [105, -209, 155, -179, 15, 'h'], [103, -278, 150, -258, 8, 'x'], [102, -331, 125, -292, 8, 'x'], [135, -332, 158, -291, 8, 'x'], [102, -364, 137, -342, 8, 'x'], [173, -257, 213, -165, 8, 'x'], [167, -340, 184, -308, 8, 'x'],
  [111, -390, 122, -370, 6, 'd'], [74, -423, 112, -405, 6, 'd'], [61, -373, 86, -356, 6, 'd'], [53, -314, 64, -295, 6, 'd'],
  [-168, -158, -114, -136, 19, 'h', 'Khu công nghệ cao'], [-94, -160, -69, -138, 8, 'd', 'Căn tin'], [-98, -128, -67, -95, 8, 'd', 'Siêu thị sinh viên'], [-223, -156, -197, -111, 8, 'x'], [-257, -134, -232, -90, 8, 'x'], [-233, -78, -191, -15, 9, 'x', 'Xưởng thực hành'],
  [-162, -80, -143, -50, 8, 'x'], [-133, -21, -105, -6, 9, 'h'], [-132, 1, -102, 15, 9, 'h'], [-112, -65, -94, -18, 8, 'x'], [6, -20, 14, -8, 4, 'd', 'Nhà bảo vệ'], [235, -184, 253, -162, 4, 'd', 'Bãi giữ xe đạp']];
const YARD = [[-264, 41], [-176, 32], [-15, 17], [0, 0], [202, -20], [231, -71], [268, -218], [262, -246], [106, -446], [73, -502], [-7, -461], [7, -436], [-22, -419], [-63, -421], [-61, -166], [-189, -174], [-231, -155], [-229, -135], [-258, -133], [-255, -94], [-269, -77], [-278, 10]];
const rect = (x1, y1, x2, y2) => [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];
const LAWNS = [[[29, -33], [28, -66], [40, -75], [49, -87], [88, -89], [90, -42], [87, -38]], [[-41, -88], [-41, -71], [-34, -58], [-9, -31], [17, -33], [20, -66], [10, -72], [2, -87]],
  ...[[-46, -107, 5, -98], [39, -107, 87, -98], [-49, -201, 0, -166], [46, -206, 54, -172], [104, -177, 156, -163], [14, -291, 30, -237], [-18, -291, -3, -237], [-49, -291, -39, -237], [-48, -321, -3, -297], [52, -324, 89, -239], [56, -374, 90, -329],
    [-17, -404, -6, -329], [-49, -404, -40, -329], [15, -356, 33, -334], [126, -331, 134, -292], [101, -373, 140, -337], [-162, -129, -152, -92], [-146, -129, -114, -92], [-140, -78, -115, -26], [-172, -46, -140, -4]].map(r => rect(...r))];
const PITCH = [[107, -135], [174, -138], [173, -44], [107, -40]], PARKING = [[184, -148], [175, -60], [214, -44], [231, -71], [250, -148]];
const TREES = [[-88, -60], [-80, -30], [-76, 0], [-60, -30], [-44, -20], [70, -190], [84, -180], [-64, -60], [-30, -10], [-60, 6], [50, -22], [-90, -10], [-48, 8], [70, -23], [-74, -80], [-60, -84]];      // cây trên sân; cây trên bãi cỏ rải bên dưới
const PALMS = [-41, -33, -25, -17, -9, 47, 55, 63, 71, 79], FLAGS = [[5, '#d9a02a'], [9, '#c8202f'], [13, '#2f62c4'], [31, '#c8202f'], [35, '#d9a02a'], [39, '#c8202f']];      // hàng cọ và cột cờ trước tòa trung tâm
// Phố quanh trường: các điểm, bề rộng, tên
const STREETS = [[[[-345, 57], [-272, 56], [-225, 52], [-175, 46], [-58, 33], [-10, 28], [52, 21]], 17, 'Võ Văn Ngân'], [[[52, 21], [68, 30], [146, 25], [188, 21], [238, 48]], 9, 'Võ Văn Ngân'], [[[52, 21], [67, 17], [173, 9], [195, 7], [233, 24], [259, 39]], 9], [[[52, 21], [65, 2], [172, -7], [204, -7]], 7],
  [[[88, -518], [97, -471], [119, -441], [186, -353], [245, -275], [269, -217], [271, -201], [264, -157], [240, -80], [234, -50], [212, -19], [195, 7]], 12, 'Lê Văn Chí'], [[[340, -115], [313, -94], [278, -66], [234, -50]], 9], [[[-58, 33], [-63, 114]], 7, 'Hữu Nghị'], [[[52, 21], [54, 37], [51, 57], [10, 156]], 8, 'Thống Nhất'],
  [[[-66, -444], [-67, -380], [-70, -237], [-67, -180], [-131, -189]], 6, 'Đường số 7'], [[[88, -518], [65, -506], [-24, -456], [-46, -446], [-84, -444], [-131, -448], [-263, -443], [-360, -456]], 9, 'Hoàng Diệu 2'], [[[-265, 56], [-272, 20], [-282, 10], [-272, -80], [-258, -95], [-262, -148], [-203, -161]], 5],
  [[[-239, -443], [-239, -428], [-285, -356], [-302, -329], [-321, -273], [-345, -171], [-397, 28]], 7, 'Đường số 6'], [[[-321, -273], [-268, -262], [-232, -246], [-208, -260], [-188, -252]], 6, 'Số 5']];
// Nhà dân quanh trường, mỗi nhà bốn góc
const CITY = [[-198,-427,-195,-405,-243,-398,-246,-420],[-243,-387,-265,-353,-274,-359,-252,-393],[93,34,94,41,86,42,86,35],[-272,39,-309,43,-311,24,-274,20],[40,47,32,43,34,37,43,41],[101,39,98,47,95,45,98,37],[67,37,75,40,71,49,63,46],[-320,50,-323,18,-274,13,-271,45],[14,40,14,50,4,50,4,41],[22,42,23,51,18,51,17,42],[-27,52,-28,42,-24,42,-23,51],[151,51,155,42,158,43,154,52],[-79,46,-79,53,-85,54,-86,46],[166,54,158,51,161,45,169,48],[-28,42,-27,54,-32,55,-33,43],[108,55,101,52,103,46,110,49],[132,52,137,39,147,44,142,56],[73,49,70,57,60,53,63,46],[151,57,143,54,145,49,153,53],[24,58,22,39,31,38,33,57],[-36,51,-35,58,-41,58,-42,52],[162,59,156,56,158,51,164,54],[84,45,78,61,71,59,77,43],[-12,62,-14,45,-9,45,-7,62],[27,59,34,45,40,48,33,62],[135,54,145,58,143,62,133,59],[150,62,142,59,144,55,151,58],[170,53,165,63,161,62,166,51],[-104,62,-108,63,-110,52,-105,51],[-148,54,-147,63,-154,63,-155,55],[0,52,1,64,-3,64,-4,52],[106,59,116,36,128,41,118,64],[-13,55,-12,64,-16,64,-17,56],[83,64,91,44,95,46,87,65],[-188,64,-194,65,-195,56,-189,56],[-48,66,-49,56,-42,56,-41,65],[-70,65,-69,51,-64,51,-65,66],[40,61,38,66,33,64,35,58],[158,66,150,62,152,58,160,62],[-130,66,-133,66,-134,54,-131,54],[-158,57,-155,56,-154,66,-157,66],[-171,59,-170,66,-175,66,-176,60],[19,68,18,52,27,52,28,67],[119,65,124,54,129,56,124,68],[-21,60,-20,67,-29,68,-30,61],[-165,67,-169,68,-170,58,-166,58],[-8,62,-7,70,-12,70,-13,63],[-92,70,-97,70,-98,63,-93,62],[136,62,133,70,129,69,132,60],[147,62,156,66,153,70,145,66],[5,55,5,71,1,71,0,55],[9,71,9,64,14,63,15,71],[-92,71,-93,56,-88,55,-87,70],[-65,66,-65,72,-69,72,-70,66],[-125,72,-126,64,-121,64,-121,71],[91,68,96,56,108,60,102,73],[164,64,160,73,156,71,160,62],[-69,51,-70,74,-79,74,-78,50],[-81,62,-79,74,-85,74,-87,62],[111,65,107,74,103,72,107,63],[143,63,139,74,133,71,137,61],[-244,62,-229,61,-227,72,-242,74],[-106,75,-107,67,-101,67,-101,74],[32,62,25,76,21,74,28,60],[-53,69,-41,72,-42,76,-54,74],[118,64,112,76,106,73,112,61],[154,76,147,73,149,69,156,72],[-152,76,-153,71,-145,70,-145,75],[34,77,27,74,30,67,37,70],[-15,78,-17,64,-13,64,-11,77],[-24,67,-23,77,-28,78,-29,67],[-211,78,-213,66,-209,66,-208,78],[-223,66,-213,65,-212,78,-222,79],[-95,80,-96,72,-89,71,-88,80],[-100,80,-106,80,-106,75,-101,74],[-153,76,-145,75,-144,79,-153,80],[-269,80,-274,80,-275,70,-270,70],[-87,75,-73,76,-73,81,-87,81],[125,69,119,81,113,78,119,66],[-144,81,-147,53,-135,52,-132,80],[-161,70,-160,81,-164,81,-166,71],[-183,55,-180,80,-186,81,-189,56],[-206,58,-201,57,-199,80,-205,81],[-255,73,-244,73,-244,80,-255,81],[-269,72,-265,72,-264,80,-268,81],[-120,82,-121,61,-115,60,-114,82],[-256,73,-255,81,-259,82,-260,74],[-52,76,-45,76,-45,83,-53,83],[-296,82,-301,83,-303,73,-297,72],[142,84,135,81,138,76,144,79],[5,85,-8,82,-6,72,7,76],[29,85,18,81,21,75,31,79],[-75,80,-67,79,-67,84,-74,85],[10,77,20,81,18,86,8,82],[-90,82,-82,81,-81,86,-89,87],[-192,65,-190,86,-197,87,-200,66],[-227,86,-240,87,-242,70,-229,69],[-241,87,-255,86,-254,81,-241,82],[-113,87,-120,87,-120,82,-113,82],[-42,87,-41,75,-31,76,-32,88],[124,80,131,83,129,88,122,85],[-125,88,-125,79,-121,79,-121,88],[-173,85,-164,85,-164,89,-174,89],[20,82,29,85,27,90,18,86],[-30,82,-16,84,-17,91,-31,88],[-28,86,-20,87,-20,92,-28,91],[-241,92,-260,91,-259,85,-240,87],[-1,84,7,87,5,93,-3,90],[-157,93,-167,93,-167,89,-157,89],[133,81,148,87,145,94,130,88],[-181,94,-190,94,-190,88,-181,88],[-190,94,-197,94,-197,87,-190,87],[7,88,9,83,26,90,24,95],[-198,81,-198,95,-215,95,-215,82],[65,67,115,88,111,96,62,74],[-78,91,-69,92,-69,97,-78,97],[-176,88,-176,97,-181,97,-181,88],[-24,97,-35,95,-34,91,-23,93],[8,88,21,94,19,98,6,92],[-53,91,-41,93,-42,98,-53,97],[-272,83,-272,100,-279,100,-280,83],[-282,83,-282,102,-290,102,-290,83],[-128,83,-127,104,-140,105,-140,83]];
const PLACES = [['Cổng Chính', -24, 11], ['Sân vận động', 140, -88], ['Bãi giữ xe máy', 212, -112], ['Cổng Lê Văn Chí', 246, -170], ['Cổng phụ', -176, 46], ['Cổng sau', 160, -420]];

/* ---------- Tìm đường ---------- */
const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const far = P.map((_, i) => P.map((_, j) => i === j ? 0 : Infinity)), next = P.map(() => P.map((_, j) => j));
for (const [a, b] of E) far[a][b] = far[b][a] = gap(P[a], P[b]);
P.forEach((_, k) => P.forEach((_, i) => P.forEach((_, j) => {
  if (far[i][k] + far[k][j] < far[i][j]) { far[i][j] = far[i][k] + far[k][j]; next[i][j] = next[i][k]; }
})));
console.assert(far[0].every(d => d < Infinity), 'campus: có đoạn đường không nối với Cổng Chính');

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
const inside = ([x, y], q) => q.reduce((c, [ax, ay], i) => { const [bx, by] = q[(i || q.length) - 1]; return (ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax ? !c : c; }, false);
// Từ chỗ khách chạm tới điểm hẹn. Chạm ngoài hàng rào thì vào bằng cổng nào gần nhất
function plan(p) {
  const door = inside(p, YARD) ? p : P[GATES.reduce((a, b) => gap(p, P[a]) <= gap(p, P[b]) ? a : b)];
  const pts = route(door, end), total = length(pts);
  return { p, pts, total, meters: Math.round(gap(p, pts[0]) + total + gap(pts[pts.length - 1], end)) };
}

/* ---------- Góc nhìn: bản đồ xoay nhẹ và nghiêng, thấy mặt trước, mặt phải và mái của từng khối ---------- */
const canvas = $('ground'), screen = canvas.getContext('2d');
if (!screen) return;
const COS = Math.cos(.3), SIN = Math.sin(.3), DEEP = .78, UP = .62;      // bề sâu và độ cao hiện lên màn hình bằng bao nhiêu phần
const flat = ([x, y], z = 0) => [x * COS - y * SIN, (x * SIN + y * COS) * DEEP - z * UP];
const unflat = (u, v, z = 0) => { const d = (v + z * UP) / DEEP; return [u * COS + d * SIN, d * COS - u * SIN]; };
const css = getComputedStyle(document.documentElement), INK = css.getPropertyValue('--ink').trim(), RED = css.getPropertyValue('--red').trim(), FONT = css.getPropertyValue('--text');
const shade = a => `rgba(24,40,92,${a})`;
// mái, tường, kính, gờ sáng
const COLORS = { h: ['#fbfcff', '#e6ecf9', '#6f9be6', '#ffffff'], c: ['#dfeafd', '#4f86e0', '#a9caff', '#ffffff'], r: ['#ee9a86', '#fdeee7', '#a8503f', '#ffffff'], x: ['#cfdaeb', '#eceff6', '#9babc9', '#ffffff'], d: ['#f6bd6b', '#fff0d0', '#bd8436', '#ffffff'] };
const pinning = 'pin' in canvas.dataset;      // bản đồ trong trang admin: bấm là dời ghim
let end = INVITE.meetAt;                // [x, y, độ cao]
const LIFE = 9;      // sau chừng này giây thì mọi thứ trên bản đồ đứng yên
let g = screen, ratio = 1, W = 0, H = 0, zoom = 1, now, trip = plan(P[0]), live = false, age = 0, spot = null, scale = null, raf = 0, last = 0;

const X = (x, y) => (x * COS - y * SIN - now.x) * now.s + W / 2, Y = (x, y, z = 0) => ((x * SIN + y * COS) * DEEP - z * UP - now.y) * now.s + H / 2;
const seen = (x1, y1, x2, y2, h = 0) => X(x2, y1) > -30 && X(x1, y2) < W + 30 && Y(x2, y2) > -30 && Y(x1, y1, h) < H + 30;
const px = () => g.setTransform(ratio, 0, 0, ratio, 0, 0);      // vẽ theo điểm ảnh màn hình
function floor(z = 0) { const k = ratio * now.s; g.setTransform(k * COS, k * SIN * DEEP, -k * SIN, k * COS * DEEP, ratio * X(0, 0), ratio * Y(0, 0, z)); }      // vẽ theo mét trên mặt phẳng nằm ngang ở độ cao z
function face(x, y, z, side) {          // vẽ theo mét trên mặt đứng: ngang tính từ góc trái, dọc tính từ dưới lên. side: mặt bên phải
  const k = ratio * now.s;
  g.setTransform(k * (side ? SIN : COS), k * (side ? -COS : SIN) * DEEP, 0, -k * UP, ratio * X(x, y), ratio * Y(x, y, z));
}
const many = (color, list) => { g.fillStyle = color; g.beginPath(); list.forEach(r => g.rect(...r)); g.fill(); };
function fade(z1, z2, a, b) { const f = g.createLinearGradient(0, z1, 0, z2); f.addColorStop(0, a); f.addColorStop(1, b); return f; }
function trace(points, close) { g.beginPath(); points.forEach(p => g.lineTo(...p)); if (close) g.closePath(); }
function fill(points, color) { trace(points, true); g.fillStyle = color; g.fill(); }
function line(points, width, color, dash = []) {
  trace(points); g.lineWidth = width; g.strokeStyle = color; g.lineJoin = 'round'; g.lineCap = dash.length ? 'butt' : 'round'; g.setLineDash(dash); g.stroke(); g.setLineDash([]);
}

/* ---------- Khối nhà, cây ---------- */
function box(x1, y1, x2, y2, z, h, roof, wall) {
  face(x1, y2, z); g.fillStyle = wall; g.fillRect(0, 0, x2 - x1, h);
  face(x2, y2, z, true); g.fillRect(0, 0, y2 - y1, h); g.fillStyle = shade(.26); g.fillRect(0, 0, y2 - y1, h);
  floor(z + h); g.fillStyle = roof; g.fillRect(x1, y1, x2 - x1, y2 - y1);
}
function tiles(corners, z, rise, color) {      // mái dốc bốn phía, đỉnh ở giữa
  const n = corners.length, xs = corners.map(p => p[0]), ys = corners.map(p => p[1]), mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
  const w = Math.max(...xs) - Math.min(...xs), d = Math.max(...ys) - Math.min(...ys), a = Math.max(0, w - d) / 2, b = Math.max(0, d - w) / 2;
  const top = [[mx - a, my - b], [mx + a, my + b]].map(p => [X(...p), Y(...p, z + rise)]), at = corners.map(p => [X(...p), Y(...p, z)]);
  px();
  // corners: sau trái, sau phải, trước phải, trước trái
  for (const [i, j, k, l, dark] of [[0, 1, 1, 0, .05], [3, 0, 0, 1, -.22], [1, 2, 1, 0, .24], [2, 3, 0, 1, .02]]) {
    const quad = [at[i], at[j], ...(i === 0 || i === 2 ? (b ? [top[i ? 1 : 0]] : i ? [top[0], top[1]] : [top[1], top[0]]) : (a ? [top[i === 1 ? 1 : 0]] : i === 1 ? [top[1], top[0]] : [top[0], top[1]]))];
    fill(quad, color); fill(quad, dark < 0 ? `rgba(255,255,255,${-dark})` : shade(dark));
  }
}
function wall(len, h, kind, side) {
  const [, paint, glass, trim] = COLORS[kind], tower = h > 40, rows = Math.max(1, Math.round(h / 3.7)), cols = Math.max(1, Math.round(len / 3.2)), fh = h / rows, cw = len / cols;
  const grid = f => { const out = []; for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) out.push(f(cw * j, fh * i, i * 31 + j)); return out; };
  g.fillStyle = tower ? fade(0, h, '#2a5cc6', '#7db0fb') : paint; g.fillRect(0, 0, len, h);
  if (now.s > .85) {
    if (tower) {                        // mặt kính, vài ô hắt sáng, các nẹp trắng
      many('rgba(12,34,104,.3)', Array.from({ length: rows }, (_, i) => [0, fh * i, len, fh * .2]));
      many('rgba(255,255,255,.2)', grid((a, z, n) => noise(n) > .72 ? [a, z + fh * .2, cw, fh * .8] : [0, 0, 0, 0]));
      many(trim, [0, .1, .24, .4, .6, .76, .9, .985].map(f => [len * f, 0, Math.max(.4, len * .015), h]).concat([[0, h - 1.6, len, 1.6]]));
    } else if (kind === 'x') {          // cửa cuốn của xưởng
      const n = Math.max(1, Math.round(len / 9)), w = len / n, tall = Math.min(h * .68, 4.6);
      many(glass, Array.from({ length: n }, (_, j) => [w * (j + .2), 0, w * .6, tall]));
      many('rgba(255,255,255,.55)', Array.from({ length: n * 3 }, (_, j) => [w * ((j / 3 | 0) + .2), tall * (j % 3 + .7) / 3, w * .6, .22]));
    } else if (kind === 'r') {          // hội trường: hàng cột và cửa kính cao
      const n = Math.max(3, Math.round(len / 5.5));
      many(glass, Array.from({ length: n }, (_, j) => [len * (j + .24) / n, 0, len * .52 / n, h * .68]));
      many('rgba(255,255,255,.35)', Array.from({ length: n }, (_, j) => [len * (j + .24) / n, h * .5, len * .52 / n, h * .18]));
    } else {
      many(glass, grid((a, z) => [a + cw * .16, z + fh * .24, cw * .68, fh * .5]));
      many('rgba(255,255,255,.42)', grid((a, z) => [a + cw * .16, z + fh * .56, cw * .68, fh * .18]));
      many(trim, Array.from({ length: rows }, (_, i) => [0, fh * (i + .96), len, fh * .1]));
      if (!side) many(INK, [[len / 2 - 1.6, 0, 3.2, Math.min(2.8, h * .5)]]);
      if (!side && kind === 'd') for (let n = 0, count = Math.round(len / 1.8); n < count; n++) many(n % 2 ? '#fff' : RED, [[len * n / count, 2.7, len / count + .05, 1]]);      // mái hiên sọc
    }
  }
  if (side) { g.fillStyle = shade(.28); g.fillRect(0, 0, len, h); }
  g.fillStyle = fade(0, Math.min(h, 8), shade(.24), shade(0)); g.fillRect(0, 0, len, Math.min(h, 8));      // chân tường tối dần
}
function block([x1, y1, x2, y2, h, kind]) {
  const roof = COLORS[kind][0], s = now.s, wide = x2 - x1, deep = y2 - y1;
  face(x1, y2, 0); wall(wide, h, kind);
  face(x2, y2, 0, true); wall(deep, h, kind, true);
  if (kind === 'd' || kind === 'r') return tiles(rect(x1 - .8, y1 - .8, x2 + .8, y2 + .8), h, Math.min(wide, deep) * .22, roof);
  floor(h); g.fillStyle = roof; g.fillRect(x1, y1, wide, deep);
  if (s < .85) return;
  g.lineWidth = .55; g.strokeStyle = shade(.13);      // gờ quanh mái, hoặc sóng tôn
  if (kind === 'x') { g.beginPath(); for (let a = 2.5; a < Math.max(wide, deep); a += 2.5) wide > deep ? (g.moveTo(x1 + a, y1), g.lineTo(x1 + a, y2)) : (g.moveTo(x1, y1 + a), g.lineTo(x2, y1 + a)); g.stroke(); return; }
  g.strokeRect(x1 + 1.3, y1 + 1.3, wide - 2.6, deep - 2.6);
  if (h > 40) { box(x1 + 5, y1 + 5, x2 - 5, y1 + 23, h, 6, '#f4f8ff', '#8fb2ee'); box(x1 + 8, y2 - 14, x1 + 14, y2 - 8, h, 2.4, '#fff', '#c3d2ee'); box(x2 - 14, y2 - 14, x2 - 8, y2 - 8, h, 2.4, '#fff', '#c3d2ee'); return; }
  for (let n = 0, count = Math.max(1, Math.round(wide * deep / 450)); n < count; n++) {      // buồng thang và cục nóng máy lạnh
    const x = wide > deep ? x1 + (n + .5) * wide / count : (x1 + x2) / 2, y = wide > deep ? (y1 + y2) / 2 : y1 + (n + .5) * deep / count;
    box(x - 2.6, y - 2.2, x + 2.6, y + 2.2, h, 2.6, '#fff', '#cdd8ee');
    if (s > 1.6) for (const dx of [4.6, 6.8]) if (x + dx < x2 - 2) box(x + dx - .7, y - .7, x + dx + .7, y + .7, h, 1, '#fff', '#a9b7d3');
  }
}
function sprite(w, h, paint) { const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = 2 * w; c.height = 2 * h; k.scale(2, 2); paint(k); return c; }
// Cây vẽ sẵn một lần thành hình nhỏ rồi in lại nhiều chỗ. Gốc cây ở (48, 96), tán rộng chừng 68
const LEAVES = [['#b9e08f', '#6fb35a', '#3f8449'], ['#cbe594', '#8dbd57', '#558b42'], ['#a5dca0', '#5aa870', '#357a56']].map(([light, mid, dark]) => sprite(110, 116, c => {
  c.fillStyle = shade(.2); c.beginPath(); c.ellipse(66, 97, 31, 12, .12, 0, 7); c.fill();
  c.fillStyle = '#8f6e4c'; c.fillRect(45, 70, 6, 27);
  for (const [x, y, r] of [[33, 60, 21], [64, 61, 20], [48, 42, 27]]) {
    const f = c.createRadialGradient(x - r * .4, y - r * .5, r * .1, x, y, r); f.addColorStop(0, light); f.addColorStop(.55, mid); f.addColorStop(1, dark);
    c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
}));
const PALM = sprite(100, 110, c => {     // gốc ở (45, 100), 10 điểm ảnh là 1 mét
  c.fillStyle = shade(.18); c.beginPath(); c.ellipse(60, 101, 26, 8, .12, 0, 7); c.fill();
  c.lineCap = 'round'; c.strokeStyle = '#a58a62'; c.lineWidth = 6; c.beginPath(); c.moveTo(45, 100); c.lineTo(45, 30); c.stroke();
  c.lineWidth = 8;
  for (const [x, y, color] of [[-34, 18, '#4f9452'], [34, 18, '#4f9452'], [-36, -4, '#6bb060'], [36, -4, '#6bb060'], [-17, 27, '#6bb060'], [17, 27, '#6bb060'], [0, -24, '#95cf79']]) { c.strokeStyle = color; c.beginPath(); c.moveTo(45, 30); c.quadraticCurveTo(45 + x * .55, 14, 45 + x, 30 + y); c.stroke(); }
});
function plant(image, x, y, k, footX, footY) { px(); g.drawImage(image, X(x, y) - footX * k, Y(x, y) - footY * k, image.width / 2 * k, image.height / 2 * k); }
function flag(x, y, color) {
  const s = now.s, cx = X(x, y), cy = Y(x, y), top = cy - 8 * s;
  px(); g.strokeStyle = '#7f8aa6'; g.lineWidth = Math.max(.8, .28 * s); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, top); g.stroke();
  g.fillStyle = color; g.beginPath(); g.moveTo(cx, top); g.quadraticCurveTo(cx + 1.4 * s, top - .7 * s, cx + 3 * s, top + .2 * s); g.lineTo(cx + 3 * s, top + 2.1 * s); g.quadraticCurveTo(cx + 1.4 * s, top + 1.2 * s, cx, top + 1.9 * s); g.fill();
}
function gate(n) {                      // hai trụ hai bên đường; Cổng Chính có thêm bảng ngang
  const edge = E.find(e => e.includes(n)), [x, y] = P[n], [a, b] = P[edge[0] === n ? edge[1] : edge[0]], d = gap(P[n], [a, b]), nx = (b - y) / d * 5.5, ny = (x - a) / d * 5.5;
  for (const k of nx > 0 ? [-1, 1] : [1, -1]) box(x + nx * k - .9, y + ny * k - .9, x + nx * k + .9, y + ny * k + .9, 0, 5, '#fff', '#b7c6e6');
  if (!n) box(x - 8, y - 2.4, x + 8, y - .4, 4.4, 2, '#fff', '#2f62c4');
}

// Cây rải lệch trên từng bãi cỏ, mở lần nào cũng như nhau; tránh nhà, và tránh đường để tán cây không che lối đi
const noise = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
LAWNS.forEach((lawn, n) => {
  if (n === 2 || n === 3) return;       // dải cỏ trước tòa trung tâm đã có hàng cọ
  const xs = lawn.map(p => p[0]), ys = lawn.map(p => p[1]);
  for (let y = Math.min(...ys) + 4; y < Math.max(...ys); y += 11) for (let x = Math.min(...xs) + 4; x < Math.max(...xs); x += 11) {
    const k = x * 7 + y * 13, p = [x + 5 * noise(k) - 1, y + 5 * noise(k + 1) - 1];
    if (inside(p, lawn) && snap(p).d > 7 && snap([p[0] - 2, p[1] - 6]).d > 7 && !BLOCKS.some(b => p[0] > b[0] - 3 && p[0] < b[2] + 3 && p[1] > b[1] - 2 && p[1] < b[3] + 3)) TREES.push(p);
  }
});
// Mọi vật đứng trên mặt đất, xếp từ xa tới gần: vật nào bị che thì vẽ trước
const THINGS = (() => {
  const small = (x, y, h, paint) => ({ x1: x - 1, y1: y - 1, x2: x + 1, y2: y + 1, h, paint });
  const all = [...BLOCKS.map(b => ({ x1: b[0], y1: b[1], x2: b[2], y2: b[3], h: b[4], b, paint: () => block(b) })),
    ...TREES.map(([x, y]) => { const k = noise(x * 3 + y); return small(x, y, 9, () => plant(LEAVES[Math.floor(k * 3)], x, y, (3.3 + 1.5 * k) * now.s / 34, 48, 96)); }),
    ...PALMS.map(x => small(x, -101, 10, () => plant(PALM, x, -101, now.s / 10, 45, 100))), ...FLAGS.map(([x, color]) => small(x, -99, 9, () => flag(x, -99, color))),
    ...GATES.map(n => small(...P[n], 7, () => gate(n))),
    { x1: 13, y1: -107, x2: 31, y2: -103, h: 6, paint() { for (const x of [13.4, 29.6]) box(x, -104.8, x + 1, -103.8, 0, 4, '#fff', '#eef3fc'); box(12.6, -107, 31.4, -103.4, 4, 1.4, '#fff', '#cfdcf4'); } }];      // mái đón trước sảnh
  const clear = (a, b) => a.x2 - 2.5 <= b.x1 || a.y2 - 2.5 <= b.y1, out = [], met = new Set();
  const visit = a => { if (met.has(a)) return; met.add(a); for (const b of all) if (clear(b, a) && !clear(a, b)) visit(b); out.push(a); };
  all.sort((a, b) => flat([a.x2, a.y2])[1] - flat([b.x2, b.y2])[1]).forEach(visit);
  return out;
})();
const HOMES = CITY.map(q => [[4, 5], [6, 7], [0, 1], [2, 3]].map(([i, j]) => [q[i], q[j]])).map(q => {      // nhà dân quanh trường: xếp lại góc cho đúng chiều rồi mới dựng khối
  const [cx, cy] = [0, 1].map(i => q.reduce((sum, p) => sum + p[i], 0) / 4), turned = q.map(p => ({ p, a: Math.atan2(p[1] - cy, p[0] - cx) })).sort((a, b) => a.a - b.a).map(o => o.p);
  return { q: turned, y: flat([cx, cy])[1], color: ['#f3e6d6', '#f1ddd2', '#eceef2', '#f4ecd9', '#e6ebf0'][Math.floor(noise(cx + cy) * 5)] };
}).sort((a, b) => a.y - b.y);
const turf = (u, v) => { const [a, b, c, d] = PITCH; return [0, 1].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v); };      // điểm trên sân bóng, u và v từ 0 đến 1

const DRIVE = [[0, 0], [-5, 32]];       // từ Cổng Chính ra đường Võ Văn Ngân
function ground() {
  px(); g.fillStyle = '#e4e8e6'; g.fillRect(0, 0, W, H);
  floor();
  for (const [pts, width] of STREETS) line(pts, width + 5, '#d3d8de');      // vỉa hè
  line(DRIVE, 8, '#d2daea');
  for (const [pts, width] of [...STREETS, [DRIVE, 6.8]]) line(pts, width, '#fff');
  for (const [pts, width] of STREETS) if (width > 8) line(pts, .45, '#b9c4d8', [3, 4]);
  line([[68, 28], [67, 18]], 4, '#cdd4e0', [.9, .9]);
  for (const { q, color } of HOMES) {
    const [x, y] = q[0];
    if (!seen(x - 25, y - 25, x + 25, y + 25, 10)) continue;
    floor(); fill(q.map(p => [p[0] + 3, p[1] + 1]), shade(.12));
    px(); q.forEach((a, i) => { const b = q[(i + 1) % 4]; if (flat(b)[0] < flat(a)[0]) fill([[X(...a), Y(...a)], [X(...b), Y(...b)], [X(...b), Y(...b, 5)], [X(...a), Y(...a, 5)]], i % 2 ? '#c9cfdb' : '#dfe2e8'); });
    fill(q.map(p => [X(...p), Y(...p, 5)]), color); g.strokeStyle = shade(.14); g.lineWidth = 1; g.stroke();
  }
  floor();
  fill(YARD, '#f1f4f9'); line([...YARD, YARD[0]], 1.3, '#a9b8d6');
  for (const lawn of LAWNS) { fill(lawn, '#cbe6ae'); line([...lawn, lawn[0]], 1, '#aad287'); }
  const inner = E.map(e => e.map(i => P[i]));
  inner.forEach(p => line(p, 8, '#d2daea'));
  inner.forEach(p => line(p, 6.8, '#fff'));
  // Sân bóng, sân quần vợt, bãi xe
  for (let i = 0; i < 10; i++) fill([turf(0, i / 10), turf(1, i / 10), turf(1, (i + 1) / 10), turf(0, (i + 1) / 10)], i % 2 ? '#8cc873' : '#9bd482');
  const chalk = pts => line(pts.map(p => turf(...p)), Math.max(.5, .9 / now.s), '#fbfff6');
  chalk([[.07, .05], [.93, .05], [.93, .95], [.07, .95], [.07, .05]]); chalk([[.07, .5], [.93, .5]]); chalk(Array.from({ length: 25 }, (_, i) => [.5 + .135 * Math.cos(i * PI / 12), .5 + .095 * Math.sin(i * PI / 12)]));
  for (const f of [v => v, v => 1 - v]) { chalk([[.22, f(.05)], [.22, f(.21)], [.78, f(.21)], [.78, f(.05)]]); chalk([[.37, f(.05)], [.37, f(.11)], [.63, f(.11)], [.63, f(.05)]]); }
  fill(rect(-265, -59, -252, -35), '#e39a78'); line([[-265, -47], [-252, -47]], .5, '#fff');
  fill(PARKING, '#dbe2ee');
  for (let y = -140, n = 0; y < -72; y += 7, n++) line([[190 - (y + 148) * .1, y], [244 - (y + 148) * .25, y]], 2.2, ['#7f9bd0', '#d98d86', '#93a3c0'][n % 3], [.8, .8]);
  g.beginPath();                        // bóng đổ của mọi khối là một hình, chỗ chồng nhau không bị sậm hai lần
  for (const [x1, y1, x2, y2, h] of BLOCKS) { const a = Math.min(h, 24) * .5, b = a * .3; [[x1, y1], [x2, y1], [x2 + a, y1 + b], [x2 + a, y2 + b], [x1 + a, y2 + b], [x1, y2]].forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); }
  g.fillStyle = shade(.17); g.fill();
}
function things() { px(); g.clearRect(0, 0, W, H); for (const t of THINGS) if (seen(t.x1 - 5, t.y1 - 5, t.x2 + 5, t.y2 + 5, t.h)) t.paint(); }
// Góc nhìn cố định nên dời hay phóng bản đồ chỉ là dời, phóng ảnh đã in. whole: in sẵn gần cả trường, hơi mờ, dùng lúc đang chuyển động. sharp: in nét đúng khung nhìn, chỉ in lại khi sắp dừng
let whole, sharp;
function print(old, view) {
  const keep = [now, W, H, ratio], out = { ...view, sheets: old ? old.sheets : [0, 1].map(() => document.createElement('canvas').getContext('2d')) };
  now = view; ({ W, H, ratio } = view);
  [ground, things].forEach((paint, i) => { g = out.sheets[i]; const w = Math.round(W * ratio), h = Math.round(H * ratio); if (g.canvas.width !== w || g.canvas.height !== h) { g.canvas.width = w; g.canvas.height = h; } paint(); });
  [now, W, H, ratio] = keep; g = screen;
  return out;
}
const fresh = v => sharp && ['x', 'y', 's'].every(k => sharp[k] === v[k]) && sharp.W === W && sharp.H === H && sharp.ratio === ratio;
function paste(i) {
  const spot = v => { const k = now.s / v.s; return [(v.x - now.x) * now.s + (W - v.W * k) / 2, (v.y - now.y) * now.s + (H - v.H * k) / 2, v.W * k, v.H * k]; };
  px();
  if (fresh(now)) return g.drawImage(sharp.sheets[i].canvas, 0, 0, W, H);
  const crisp = sharp && sharp.s * sharp.ratio > whole.s * whole.ratio && spot(sharp);
  g.save();
  if (crisp) { g.beginPath(); g.rect(0, 0, W, H); g.rect(...crisp); g.clip('evenodd'); }      // chỗ nào có bản nét thì khỏi lót bản mờ
  g.drawImage(whole.sheets[i].canvas, ...spot(whole));
  g.restore();
  if (crisp) g.drawImage(sharp.sheets[i].canvas, ...crisp);
}

/* ---------- Đường đi, chấm, ghim, chữ ---------- */
const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const put = (x, y, k, paint) => { g.save(); g.translate(x, y); g.scale(k, k); paint(); g.restore(); };
function bend(pts) {                    // đường gấp khúc, các góc bo tròn
  g.beginPath(); g.moveTo(...pts[0]);
  for (let i = 1; i < pts.length - 1; i++) g.arcTo(...pts[i], ...pts[i + 1], Math.min(9 * zoom, gap(pts[i], pts[i - 1]) / 2.2, gap(pts[i], pts[i + 1]) / 2.2));
  g.lineTo(...pts[pts.length - 1]);
}
function ribbon(done, ghost) {          // ghost: phần khuất sau nhà, in mờ đè lên trên
  const upto = trip.total * done, pts = [trip.pts[0]], k = zoom * Math.max(.8, Math.min(1.15, now.s / 2));
  if (upto < 1) return;
  for (let i = 1, d = 0; i < trip.pts.length; i++) { d += gap(trip.pts[i], trip.pts[i - 1]); if (d >= upto) { pts.push(along(trip.pts, upto)); break; } pts.push(trip.pts[i]); }
  const at = pts.map(p => [X(...p), Y(...p)]), stroke = (width, color) => { g.lineWidth = width * k; g.strokeStyle = color; g.stroke(); };
  g.save(); g.lineJoin = g.lineCap = 'round'; g.globalAlpha = ghost ? .32 : 1;
  if (!ghost) { bend(at.map(([x, y]) => [x + 1, y + 3 * k])); stroke(11, shade(.28)); bend(at); stroke(11, '#fff'); } else bend(at);
  stroke(7, RED);
  if (!ghost) {                         // mũi tên trắng nhỏ trôi về phía điểm hẹn
    const every = 20 * k / now.s, flow = calm.matches ? 0 : Math.min(age, LIFE) * 13 / now.s;
    g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 1.7 * k; g.beginPath();
    for (let d = (flow % every) + every * .4; d < upto - every * .3; d += every) {
      const a = along(trip.pts, d), b = along(trip.pts, d + .5), x = X(...a), y = Y(...a), t = Math.atan2(Y(...b) - y, X(...b) - x), c = Math.cos(t) * 2.3 * k, s = Math.sin(t) * 2.3 * k;
      g.moveTo(x - c + s, y - s - c); g.lineTo(x + c * .6, y + s * .6); g.lineTo(x - c - s, y - s + c);
    }
    g.stroke();
  }
  g.restore();
}
function dot(beat) {
  g.fillStyle = `rgba(66,133,244,${.36 * (1 - beat)})`; g.beginPath(); g.arc(0, 0, 9 + 19 * beat, 0, 7); g.fill();
  for (const [y, r, color] of [[1.4, 10.4, shade(.3)], [0, 9.6, '#fff'], [0, 6.8, '#1a73e8']]) { g.fillStyle = color; g.beginPath(); g.arc(0, y, r, 0, 7); g.fill(); }
}
function pin() {
  g.fillStyle = shade(.32); g.beginPath(); g.ellipse(2, 0, 7, 2.8, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-1.6, -12, -14, -15, -14, -29); g.arc(0, -29, 14, PI, 0); g.bezierCurveTo(14, -15, 1.6, -12, 0, 0);
  g.fillStyle = fade(-43, 0, '#f2574a', '#c3202c'); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -29, 5.4, 0, 7); g.fill();
}
function chip(l, t, w, h, color) {      // miếng nhãn bo tròn, có bóng
  g.save(); g.shadowColor = shade(.35); g.shadowBlur = 8 * ratio; g.shadowOffsetY = 2 * ratio; g.fillStyle = color; g.beginPath(); g.roundRect ? g.roundRect(l, t, w, h, h / 2) : g.rect(l, t, w, h); g.fill(); g.restore();
}
const word = id => $(id).value ?? $(id).textContent;      // ô nhập trong admin, dòng chữ trên thiệp
function draw() {
  const w = Math.round(W * ratio), h = Math.round(H * ratio);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  px(); g.fillStyle = '#e4e8e6'; g.fillRect(0, 0, W, H);
  const pace = .55 + Math.min(1.1, trip.total / 420), done = live ? smooth(age / pace) : 0, near = trip.meters < 6, idle = age > LIFE || calm.matches;
  const [mx, my] = [X(...trip.p), Y(...trip.p)], [ex, ey] = [X(...end), Y(...end)], start = trip.pts[0];
  const dots = (a, b, color) => { line([a, b], 4 * zoom, '#fff'); line([a, b], 2.6 * zoom, color, [2.6 * zoom, 4 * zoom]); };
  paste(0);
  if (!near) {
    if (gap(trip.p, start) > 3) dots([mx, my], [X(...start), Y(...start)], '#1a73e8');      // từ chỗ chạm ra tới đường
    ribbon(done);
  }
  paste(1);
  if (!near) ribbon(done, true);
  const [sx, sy] = [X(...trip.pts[trip.pts.length - 1]), Y(...trip.pts[trip.pts.length - 1])];
  if (!near && done === 1 && Math.hypot(ex - sx, ey - sy) > 8 * zoom) dots([sx, sy], [ex, ey], RED);      // ghim nằm ngoài đường thì chấm từ đường vào tới ghim

  // Tên phố viết dọc theo phố, cách nhau cho thoáng
  const named = [];
  const halo = (text, x, y, color, width) => { g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,255,255,.94)'; g.lineWidth = width * zoom; g.strokeText(text, x, y); g.fillStyle = color; g.fillText(text, x, y); };
  g.font = `500 ${12 * zoom}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [pts, , name] of STREETS) if (name) for (let d = 45; d < length(pts); d += 30) {
    const a = along(pts, d), b = along(pts, d + 2), x = X(...a), y = Y(...a), dx = X(...b) - x, edge = 40 * zoom;
    if (x < edge || x > W - edge || y < edge || y > H - edge || x > W - 80 && y > H - 125 || named.some(q => Math.hypot(x - q[0], y - q[1]) < (q[2] === name ? 240 : 70) * zoom)) continue;
    named.push([x, y, name]);
    g.save(); g.translate(x, y); g.rotate(Math.atan((Y(...b) - y) / (dx || .001))); halo(name, 0, 0, '#66739a', 3); g.restore();
  }

  // Chữ: cái nào đụng chữ trước thì bỏ. taken: các ô [trái, trên, rộng, cao] đã có chủ
  const taken = [[W - 58, H - 108, 58, 108], [0, H - 20, 110, 20], [mx - 12 * zoom, my - 12 * zoom, 24 * zoom, 24 * zoom], [ex - 16 * zoom, ey - 46 * zoom, 32 * zoom, 50 * zoom]];
  const free = (l, t, w, h) => l > 3 && t > 3 && l + w < W - 3 && t + h < H - 3 && !taken.some(q => l < q[0] + q[2] && q[0] < l + w && t < q[1] + q[3] && q[1] < t + h);
  g.textAlign = 'left'; g.font = `700 ${14.5 * zoom}px ${FONT}`;
  const tw = g.measureText(word('meetLabel')).width + 22 * zoom, tall = 26 * zoom, tag = ex + 25 * zoom + tw < W ? 1 : -1, tl = tag > 0 ? ex + 19 * zoom : ex - 19 * zoom - tw, tt = ey - 42 * zoom;
  taken.push([tl - 4, tt - 4, tw + 8, tall + 8]);
  let eta;
  if (!near) {                          // thời gian đi bộ, đặt cạnh giữa đường, bên nào trống thì đặt
    for (let d = 0; d < trip.total; d += 12 / now.s) { const p = along(trip.pts, d); taken.push([X(...p) - 7, Y(...p) - 7, 14, 14]); }
    const time = `${Math.max(1, Math.round(trip.meters / 75))} phút đi bộ`, len = `${trip.meters} m`, h = 30 * zoom;
    g.font = `700 ${14.5 * zoom}px ${FONT}`; const a = g.measureText(time).width; g.font = `500 ${14.5 * zoom}px ${FONT}`; const w = a + g.measureText(len).width + 33 * zoom;
    for (const f of [.5, .4, .6, .3, .7, .2, .8, .1, .9]) {
      const p = along(trip.pts, trip.total * f), x = X(...p), y = Y(...p), l = [x + 19 * zoom, x - 19 * zoom - w].find(l => free(l, y - h / 2, w, h));
      if (l === undefined) continue;
      eta = { l, t: y - h / 2 }; break;
    }
    eta = { l: 12, t: 12, ...eta, w, h, a, time, len }; taken.push([eta.l - 4, eta.t - 4, w + 8, h + 8]);      // không còn chỗ thì lên góc trên
  }
  const label = (text, x, y, main) => {
    g.font = `${main ? 700 : 500} ${(main ? 14 : 13) * zoom}px ${FONT}`;
    const w = g.measureText(text).width, l = x - w / 2, h = 16 * zoom;
    if (!free(l - 4, y - h / 2 - 3, w + 8, h + 6)) return;
    taken.push([l - 7, y - h / 2 - 5, w + 14, h + 10]);
    halo(text, l, y, INK, 4);
  };
  PLACES.slice(0, 1).forEach(([name, x, y]) => label(name, X(x, y), Y(x, y), true));
  for (const b of [...BLOCKS].filter(b => b[6]).sort((a, b) => (b[4] > 40) - (a[4] > 40))) label(b[6], X((b[0] + b[2]) / 2, (b[1] + b[3]) / 2), Y((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, b[4]), b[4] > 40);
  PLACES.slice(1).forEach(([name, x, y]) => label(name, X(x, y), Y(x, y)));

  const beat = idle ? .5 : age * .75 % 1, land = age - pace, hop = idle || land < 0 || land > .5 ? 0 : Math.sin(land / .5 * PI);
  if (!near) put(mx, my, zoom * (idle ? 1 : .5 + .5 * smooth(age / .25)), () => dot(beat));
  put(ex, ey - 9 * hop * zoom, zoom * (1 + .08 * hop), pin);
  chip(tl, tt, tw, tall, RED); g.font = `700 ${14.5 * zoom}px ${FONT}`; g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(word('meetLabel'), tl + 11 * zoom, tt + tall / 2 + .5);
  if (eta && done === 1) {
    const { l, t, w, h, a, time, len } = eta;
    chip(l, t, w, h, '#fff'); g.font = `700 ${14.5 * zoom}px ${FONT}`; g.fillStyle = INK; g.fillText(time, l + 13 * zoom, t + h / 2 + .5); g.font = `500 ${14.5 * zoom}px ${FONT}`; g.fillStyle = '#66739a'; g.fillText(len, l + a + 20 * zoom, t + h / 2 + .5);
  }
}

/* ---------- Khung nhìn và thao tác. now.x, now.y tính trên mặt phẳng nhìn (flat), không phải mét trên đất ---------- */
function wanted() {
  if (spot) return { x: spot[0], y: spot[1], s: scale };      // khách tự chỉnh khung nhìn
  const all = [trip.p, end, ...trip.pts].map(p => flat(p, p[2])), [x1, x2] = [Math.min, Math.max].map(f => f(...all.map(p => p[0]))), [y1, y2] = [Math.min, Math.max].map(f => f(...all.map(p => p[1])));
  const s = Math.min(2.7 * zoom, (W - 110 * zoom) / (x2 - x1), (H - 150 * zoom) / (y2 - y1));      // chừa chỗ cho ghim ở trên, nhãn hai bên
  const [x, y] = hold((x1 + x2) / 2, (y1 + y2) / 2 - 24 * zoom / s, s);
  return { x, y, s };
}
// Khung nhìn không trôi ra ngoài khuôn viên; xa nhất là gần trọn trường
const bounds = YARD.map(p => flat(p)), AREA = [0, 1].map(i => [Math.min(...bounds.map(p => p[i])) - 30, Math.max(...bounds.map(p => p[i])) + 30]);
const limit = s => { const a = W / (AREA[0][1] - AREA[0][0]), b = H / (AREA[1][1] - AREA[1][0]); return Math.max(a, b * .85, Math.min(6 * zoom, s)); };
const hold = (x, y, s) => [[x, W], [y, H]].map(([v, size], i) => { const [a, b] = AREA[i], half = size / 2 / s; return b - a < 2 * half ? (a + b) / 2 : Math.max(a + half, Math.min(b - half, v)); });
function aim(x, y, s) {
  scale = s; spot = hold(x, y, s);
}
function magnify(k, x = W / 2, y = H / 2) {      // điểm nằm dưới con trỏ đứng yên
  const c = wanted(), s = limit(c.s * k), d = 1 / c.s - 1 / s;
  aim(c.x + (x - W / 2) * d, c.y + (y - H / 2) * d, s);
  stir();
}
function frame(t) {
  const dt = Math.min(.05, Math.max(0, (t - last) / 1000));
  last = t;
  if (live) age += dt;
  const to = wanted(), ease = calm.matches ? 1 : 1 - Math.exp(-(spot ? 12 : 5) * dt), moving = Math.abs(to.s - now.s) > .004 || Math.hypot(to.x - now.x, to.y - now.y) > .15;
  const s = now.s + (to.s - now.s) * ease, slide = ease * to.s / s;      // dời theo 1/s để điểm dưới con trỏ không trượt trong lúc phóng
  now = moving ? { x: now.x + (to.x - now.x) * slide, y: now.y + (to.y - now.y) * slide, s } : to;
  const still = !drag && !pinch && Math.abs(to.s / now.s - 1) < .03 && Math.hypot(to.x - now.x, to.y - now.y) * now.s < 8;      // còn chút xíu nữa là dừng thì in nét luôn cho khung sắp tới
  if (!whole && !fresh(now)) sharp = print(sharp, { ...now, W, H, ratio });
  else if (still && !fresh(to)) sharp = print(sharp, { ...to, W, H, ratio });
  draw();
  raf = moving || live && age < LIFE ? requestAnimationFrame(frame) : 0;
}
function stir() { if (!raf && W) { last = performance.now(); raf = requestAnimationFrame(frame); } }
function go(p) {                        // vẽ đường từ p tới điểm hẹn
  trip = plan(p); age = calm.matches ? LIFE : 0;
  canvas.setAttribute('aria-label', `Bản đồ khuôn viên. ${trip.meters < 6 ? 'Đây là' : `Còn ${trip.meters} m, đi bộ khoảng ${Math.max(1, Math.round(trip.meters / 75))} phút là tới`} ${word('meetText')}.`);
  if (!pinning) spot = scale = null;
  stir();
}
function hit(x, y) {                    // [x, y, độ cao, nhà] của chỗ nằm dưới con trỏ
  const u = (x - W / 2) / now.s + now.x, v = (y - H / 2) / now.s + now.y;
  for (const { b } of [...THINGS].reverse()) if (b) for (let z = b[4]; z > 0; z -= 1.5) {
    const [a, c] = unflat(u, v, z);
    if (a > b[0] && a < b[2] && c > b[1] && c < b[3]) return [a, c, z, b];
  }
  return [...unflat(u, v), 0];
}
function pick(x, y) {                   // chạm trúng nhà nào thì đi từ lối gần nhà đó nhất, không thì đi từ đúng chỗ chạm
  const [a, c, , b] = hit(x, y);
  return b ? snap([(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]).at : [a, c];
}
canvas.pin = p => { if (String(p) !== String(end)) { end = p; go(P[0]); } stir(); };
function stick(x, y) {                  // ghim đúng chỗ bấm, trên mái hay tường nhà cũng được; ngoài hàng rào thì ghim vào đường gần nhất
  const [a, c, z] = hit(x, y), p = inside([a, c], YARD) ? [a, c, z] : [...snap([a, c]).at, 0];
  aim(now.x, now.y, now.s);
  canvas.pin(p.map(v => Math.round(v * 10) / 10));
  canvas.dispatchEvent(new CustomEvent('pin', { detail: end }));
}
if (pinning) canvas.addEventListener('keydown', e => {
  const way = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key];
  if (way) { e.preventDefault(); stick(X(...end) + way[0], Y(...end) + way[1]); }
});

let drag = null, slid = false, pinch = null;
const at = (x, y) => { const r = canvas.getBoundingClientRect(); return [x - r.left, y - r.top]; };
canvas.addEventListener('click', e => slid || (pinning ? stick(e.offsetX, e.offsetY) : go(pick(e.offsetX, e.offsetY))));
canvas.parentNode.addEventListener('wheel', e => {
  e.preventDefault();
  const turn = Math.max(-150, Math.min(150, e.deltaY * (e.deltaMode ? 33 : 1)));
  magnify(Math.exp(-turn * (e.ctrlKey ? .01 : .0022)), ...at(e.clientX, e.clientY));      // ctrlKey: chụm hai ngón trên bàn di chuột
}, { passive: false });
$('closer').addEventListener('click', () => magnify(1.6));
$('wider').addEventListener('click', () => magnify(1 / 1.6));
canvas.addEventListener('pointerdown', e => {
  slid = false;
  if (e.button || !e.isPrimary) return;
  canvas.setPointerCapture(e.pointerId);
  drag = { px: e.clientX, py: e.clientY, ...now };
});
canvas.addEventListener('pointermove', e => {
  if (!drag || !e.isPrimary) return;
  const dx = e.clientX - drag.px, dy = e.clientY - drag.py;
  if (!slid && Math.hypot(dx, dy) < (e.pointerType === 'mouse' ? 5 : 9)) return;
  slid = true;
  aim(drag.x - dx / drag.s, drag.y - dy / drag.s, drag.s);
  now = wanted(); stir();
});
for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { drag = null; stir(); });
const fingers = ([a, b]) => ({ mid: at((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2), wide: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1 });
canvas.addEventListener('touchstart', e => {
  if (e.targetTouches.length !== 2) { pinch = null; return; }
  if (e.cancelable) e.preventDefault();
  const { mid: [x, y], wide } = fingers(e.targetTouches);
  drag = null; slid = true;
  pinch = { wide, s: now.s, x: (x - W / 2) / now.s + now.x, y: (y - H / 2) / now.s + now.y };
}, { passive: false });
canvas.addEventListener('touchmove', e => {
  if (!pinch || e.targetTouches.length !== 2) return;
  if (e.cancelable) e.preventDefault();
  const { mid: [x, y], wide } = fingers(e.targetTouches), s = limit(pinch.s * wide / pinch.wide);
  aim(pinch.x - (x - W / 2) / s, pinch.y - (y - H / 2) / s, s);
  now = wanted(); stir();
}, { passive: false });
for (const type of ['touchend', 'touchcancel']) canvas.addEventListener(type, () => { pinch = null; stir(); });

// Khách nhìn thấy trang bản đồ rồi thì đường từ Cổng Chính mới tự vẽ ra
function show() {
  canvas.style.touchAction = page.style.overflowY !== 'hidden' && page.scrollHeight > innerHeight + 2 ? 'pan-y' : 'none';      // trang vừa màn hình thì một ngón dời bản đồ; trang dài hơn thì vuốt dọc vẫn để cuộn trang
  if (!live && mapOpen()) { live = true; go(P[0]); }
}
addEventListener('mapopen', show);
$('campus').hidden = false;
new ResizeObserver(() => {
  if (!canvas.clientWidth || !canvas.clientHeight) return;
  W = canvas.clientWidth; H = canvas.clientHeight; ratio = Math.min(devicePixelRatio || 1, 2);
  zoom = Math.max(1, Math.min(1.7, Math.min(W, H) / 380));
  if (pinning && !spot) aim(0, 0, 0);      // mở ra là thấy gần trọn trường
  if (spot) aim(...spot, limit(scale));
  now = wanted();
  stir(); show();
}).observe(canvas);
fontsReady.then(stir);
(window.requestIdleCallback || setTimeout)(() => {
  const [[x1, x2], [y1, y2]] = AREA;
  whole = print(null, { x: (x1 + x2) / 2, y: (y1 + y2) / 2, s: 2, W: 2 * (x2 - x1 + 120), H: 2 * (y2 - y1 + 120), ratio: 1 });
});
})();
