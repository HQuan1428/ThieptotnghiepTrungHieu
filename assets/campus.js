// Bản đồ chỉ dẫn trong khuôn viên HCM-UTE, vẽ bằng canvas 2D. Dùng chung $, calm, fontsReady với index.html.
// Tọa độ tính bằng mét, gốc ở Cổng Chính, đã xoay thẳng theo trục trường: x sang phải, y âm là đi sâu vào trong.
// Nguồn: © OpenStreetMap (ODbL). Hội trường lớn, khu A, vài khối giữa trường và các bãi cỏ bên trong đặt theo bản đồ hiện trạng 1/500, lệch 1-7 m.
// Độ cao các khối là ước lượng theo số tầng. Cây, xe, cửa sổ, đồ trên mái là vẽ thêm cho giống thật, không phải số liệu.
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
// Cây rải lệch trên từng bãi cỏ, mở lần nào cũng như nhau; tránh nhà, và tránh đường để tán cây không che lối đi
const noise = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const inside = ([x, y], q) => q.reduce((c, [ax, ay], i) => { const [bx, by] = q[(i || q.length) - 1]; return (ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax ? !c : c; }, false);
LAWNS.forEach((lawn, n) => {
  if (n === 2 || n === 3) return;       // dải cỏ trước tòa trung tâm đã có hàng cọ
  const xs = lawn.map(p => p[0]), ys = lawn.map(p => p[1]);
  for (let y = Math.min(...ys) + 4; y < Math.max(...ys); y += 11) for (let x = Math.min(...xs) + 4; x < Math.max(...xs); x += 11) {
    const k = x * 7 + y * 13, p = [x + 5 * noise(k) - 1, y + 5 * noise(k + 1) - 1];
    if (inside(p, lawn) && snap(p).d > 7 && snap([p[0], p[1] - 6]).d > 7 && !BLOCKS.some(b => p[0] > b[0] - 3 && p[0] < b[2] + 3 && p[1] > b[1] - 2 && p[1] < b[3] + 3)) TREES.push(p);
  }
});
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
// mái, tường, kính, gờ sáng
const COLORS = { h: ['#f6f7fb', '#b9c6e4', '#5d7dbd', '#eef2fb'], c: ['#dbe5f8', '#34539f', '#5f8be0', '#f4f8ff'], r: ['#f0dcd8', '#c98f8c', '#8d4a4d', '#f8ebe8'], x: ['#e6e8ee', '#bcc3d2', '#8f9ab2', '#f2f4f8'], d: ['#f3ead2', '#d8c79f', '#8f7b4d', '#fdf8ea'] };
const end = P[goal.node];
let W = 0, H = 0, zoom = 1, now, me = P[0], path = null, gone = 0, spot = null, scale = null, step = 0, raf = 0, last = 0, said;

const X = x => (x - now.x) * now.s + W / 2, Y = y => (y - now.y) * now.s + H / 2;
function shape(points, fill, stroke) {
  g.beginPath(); points.forEach(p => g.lineTo(X(p[0]), Y(p[1]))); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1; g.stroke(); }
}
function line(points, width, color, dash = []) {
  g.beginPath(); points.forEach(p => g.lineTo(X(p[0]), Y(p[1])));
  g.lineWidth = width; g.strokeStyle = color; g.lineJoin = 'round'; g.lineCap = dash.length ? 'butt' : 'round'; g.setLineDash(dash); g.stroke(); g.setLineDash([]);
}
const seen = (x1, y1, x2, y2) => X(x2) > -30 && X(x1) < W + 30 && Y(y2) > -30 && Y(y1) < H + 30;
const many = (color, list) => { g.fillStyle = color; g.beginPath(); list.forEach(r => g.rect(...r)); g.fill(); };
// Hình hộp có đáy ở độ cao z0: vẽ mặt trước và mái, trả về mặt trước [trái, trên, rộng, cao] tính bằng px
function box(x1, y1, x2, y2, h, roof, wall, z0 = 0) {
  const l = X(x1), w = X(x2) - l, up = TILT * now.s, t = Y(y2) - (z0 + h) * up, z = h * up, deep = (y2 - y1) * now.s;
  g.fillStyle = wall; g.fillRect(l, t, w, z);
  g.fillStyle = roof; g.fillRect(l, t - deep, w, deep);
  g.strokeStyle = INK; g.lineWidth = .7; g.strokeRect(l, t - deep, w, deep); g.strokeRect(l, t, w, z);
  return [l, t, w, z];
}
function block([x1, y1, x2, y2, h, kind], trail) {
  if (!seen(x1, y1 - h * TILT, x2, y2)) return;
  const [roof, wall, glass, trim] = COLORS[kind], s = now.s, wide = x2 - x1, deep = y2 - y1;
  // Khối cao đứng che lối đi phía sau thì mờ bớt để thấy đường
  g.globalAlpha = trail.some(p => p[0] > x1 - 3 && p[0] < x2 + 3 && p[1] <= y1 && p[1] > y1 - h * TILT - 2) ? .28 : 1;
  const [l, t, w, z] = box(x1, y1, x2, y2, h, roof, wall), top = t - deep * s;
  if (s > .8) {                         // gờ quanh mái, đồ trên mái
    g.strokeStyle = 'rgba(20,36,77,.28)'; g.lineWidth = .8;
    if (kind === 'x') { g.beginPath(); for (let a = 5; a < (wide > deep ? wide : deep) - 2; a += 5) wide > deep ? (g.moveTo(l + a * s, top), g.lineTo(l + a * s, t)) : (g.moveTo(l, top + a * s), g.lineTo(l + w, top + a * s)); g.stroke(); }
    else g.strokeRect(l + 1.3 * s, top + 1.3 * s, w - 2.6 * s, deep * s - 2.6 * s);
    if (h > 40) { box(x1 + 5, y1 + 4, x2 - 5, y1 + 22, 5, '#eef3fd', '#6f8cc9', h); box(x1 + 9, y2 - 13, x1 + 14, y2 - 8, 2, '#fff', '#a9b8d8', h); box(x2 - 14, y2 - 13, x2 - 9, y2 - 8, 2, '#fff', '#a9b8d8', h); }
    else if (kind === 'r') box(x1 + 8, y1 + 5, x2 - 8, y2 - 7, 4, '#f7e9e6', '#d8a5a1', h);
    else if (kind === 'h' || kind === 'c') for (let n = 0, count = Math.max(1, Math.round(wide * deep / 450)); n < count; n++) {      // buồng thang và cục nóng máy lạnh
      const x = wide > deep ? x1 + (n + .5) * wide / count : (x1 + x2) / 2, y = wide > deep ? (y1 + y2) / 2 : y1 + (n + .5) * deep / count;
      box(x - 2.4, y - 2, x + 2.4, y + 2, 2.4, '#fff', '#c5cfe6', h);
      if (s > 1.4) for (const dx of [4.6, 6.6]) if (x + dx < x2 - 2) box(x + dx - .7, y - .6, x + dx + .7, y + .6, .9, '#fff', '#8f9dbd', h);
    }
  }
  if (s > 1.1) {
    const rows = Math.max(1, Math.round(h / 3.7)), cols = Math.max(2, Math.round(wide / 3.2)), fh = z / rows, cw = w / cols, each = (f, from = 0, to = rows) => { const out = []; for (let i = from; i < to; i++) for (let j = 0; j < cols; j++) out.push(f(i, j)); return out; };
    if (kind === 'c' && h > 40) {       // mặt kính và các nẹp trắng của tòa trung tâm
      many(glass, each((i, j) => [l + cw * j, t + fh * (i + .12), cw, fh * .7]));
      many('rgba(16,30,72,.55)', [[l + w * .1, t, w * .14, z * .3], [l + w * .76, t, w * .14, z * .3]]);
      g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(l + w * .3, t); g.lineTo(l + w * .52, t); g.lineTo(l + w * .3, t + z); g.lineTo(l + w * .08, t + z); g.fill();
      many(trim, [0, .1, .24, .4, .6, .76, .9, .985].map(f => [l + w * f, t, Math.max(1.4, w * .015), z]).concat([[l, t, w, fh * .5]]));
    } else if (kind === 'x') {          // cửa cuốn của xưởng
      const doors = Math.max(1, Math.round(wide / 9)), dw = w / doors, dh = Math.min(z * .72, 4.4 * TILT * s);
      many(glass, Array.from({ length: doors }, (_, j) => [l + dw * (j + .2), t + z - dh, dw * .6, dh]));
      many(trim, Array.from({ length: doors * 4 }, (_, n) => [l + dw * ((n >> 2) + .2), t + z - dh + dh * (n % 4) / 4, dw * .6, .7]));
    } else if (kind === 'r') {          // hội trường: hàng cột và cửa kính cao
      many(glass, Array.from({ length: 7 }, (_, j) => [l + w * (j + .2) / 7, t + z * .34, w * .6 / 7, z * .66]));
      many(trim, [[l, t + z * .16, w, z * .1], ...Array.from({ length: 8 }, (_, j) => [l + (w - 2) * j / 7, t + z * .26, 2, z * .74])]);
    } else {
      const shop = kind === 'd' && h < 10;
      many(glass, each((i, j) => [l + cw * (j + .2), t + fh * (i + .28), cw * .6, fh * .46]));
      many('rgba(255,255,255,.45)', each((i, j) => [l + cw * (j + .2), t + fh * (i + .28), cw * .6, fh * .16]));
      many(trim, Array.from({ length: rows }, (_, i) => [l, t + fh * (i + .84), w, Math.max(.8, fh * .1)]).concat(shop ? [] : Array.from({ length: Math.floor(cols / 4) + 1 }, (_, j) => [l + Math.min(cw * 4 * j, w - 1.6), t, 1.6, z])));
      const dw = Math.min(4 * s, w * .3), dh = Math.min(z, 2.9 * TILT * s);
      many(INK, [[l + w / 2 - dw / 2, t + z - dh, dw, dh]]);
      if (shop) for (let n = 0, count = Math.round(wide / 1.6); n < count; n++) many(n % 2 ? '#fffefb' : RED, [[l + w * n / count, t + z - dh * 1.45, w / count + .3, dh * .42]]);      // mái hiên sọc
      else many(trim, [[l + w / 2 - dw * .8, t + z - dh * 1.2, dw * 1.6, dh * .2]]);
    }
  }
  g.globalAlpha = 1;
}
function tree([x, y]) {
  if (!seen(x - 5, y - 10, x + 5, y + 2)) return;
  const k = noise(x * 3 + y), r = (3.2 + 1.5 * k) * now.s, cx = X(x), cy = Y(y), [dark, light] = [['#86a873', '#a9c592'], ['#93ad6e', '#b7cb8f'], ['#7aa07a', '#9dbf98']][Math.floor(k * 3)];
  const blob = (dx, dy, f, color) => { g.fillStyle = color; g.beginPath(); g.arc(cx + dx * r, cy + dy * r, r * f, 0, 7); g.fill(); };
  blob(.35, -.4, 1, 'rgba(20,36,77,.16)');
  g.fillStyle = '#8a7558'; g.fillRect(cx - r * .1, cy - r * .5, r * .2, r * .5);
  if (now.s > 1.1) { blob(-.45, -1, .68, dark); blob(.5, -.95, .64, dark); }
  blob(0, -1.25, .9, dark); blob(-.22, -1.5, .5, light); if (now.s > 1.1) blob(.42, -1.12, .28, light);
}
function palm(x, y) {
  if (!seen(x - 5, y - 9, x + 5, y + 2)) return;
  const s = now.s, cx = X(x), cy = Y(y), top = cy - 7 * s;
  g.fillStyle = 'rgba(20,36,77,.16)'; g.beginPath(); g.ellipse(cx + 1.6 * s, cy, 2.8 * s, 1.2 * s, 0, 0, 7); g.fill();
  g.lineCap = 'round'; g.strokeStyle = '#9c8765'; g.lineWidth = .7 * s; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, top); g.stroke();
  g.lineWidth = .85 * s;
  for (const [dx, dy, color] of [[-3.4, 1.6, '#6f9a68'], [3.4, 1.6, '#6f9a68'], [-3.6, -.6, '#7fa972'], [3.6, -.6, '#7fa972'], [-1.7, 2.6, '#7fa972'], [1.7, 2.6, '#7fa972'], [0, -2.4, '#94bb84']]) { g.strokeStyle = color; g.beginPath(); g.moveTo(cx, top); g.quadraticCurveTo(cx + dx * .55 * s, top - 1.5 * s, cx + dx * s, top + dy * s); g.stroke(); }
}
function flag(x, y, color) {
  if (!seen(x, y - 8, x + 4, y)) return;
  const s = now.s, cx = X(x), cy = Y(y), top = cy - 7.5 * s;
  g.strokeStyle = '#6d7894'; g.lineWidth = Math.max(.8, .28 * s); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, top); g.stroke();
  g.fillStyle = color; g.beginPath(); g.moveTo(cx, top); g.quadraticCurveTo(cx + 1.4 * s, top - .7 * s, cx + 3 * s, top + .2 * s); g.lineTo(cx + 3 * s, top + 2.1 * s); g.quadraticCurveTo(cx + 1.4 * s, top + 1.2 * s, cx, top + 1.9 * s); g.fill();
}
function gate(n) {                      // hai trụ hai bên đường; Cổng Chính có thêm bảng ngang
  const edge = E.find(e => e.includes(n)), [x, y] = P[n], [a, b] = P[edge[0] === n ? edge[1] : edge[0]], d = gap(P[n], [a, b]), nx = (b - y) / d * 5.5, ny = (x - a) / d * 5.5;
  for (const k of [-1, 1]) box(x + nx * k - .9, y + ny * k - .9, x + nx * k + .9, y + ny * k + .9, 5, '#fff', '#9fb0d6');
  if (!n) box(x - 8, y - 2.4, x + 8, y - .4, 1.7, '#fff', '#34539f', 4.4);
}
// Chấm vị trí và ghim đích kiểu Google Maps, vẽ quanh gốc 0, phóng theo cỡ bản đồ
function put(x, y, paint) { g.save(); g.translate(x, y); g.scale(zoom, zoom); paint(); g.restore(); }
function dot(heading) {
  const beat = path && !calm.matches ? step * .8 % 1 : .55;
  g.fillStyle = `rgba(66,133,244,${path && !calm.matches ? .34 * (1 - beat) : .18})`; g.beginPath(); g.arc(0, 0, 10 + 16 * beat, 0, 7); g.fill();
  if (heading !== null) {               // nón sáng chỉ hướng sắp đi
    const glow = g.createRadialGradient(0, 0, 6, 0, 0, 36);
    glow.addColorStop(0, 'rgba(26,115,232,.75)'); glow.addColorStop(1, 'rgba(26,115,232,0)');
    g.fillStyle = glow; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 36, heading - .5, heading + .5); g.fill();
  }
  for (const [y, r, color] of [[1.2, 10.4, 'rgba(20,36,77,.3)'], [0, 9.6, '#fff'], [0, 7, '#1a73e8']]) { g.fillStyle = color; g.beginPath(); g.arc(0, y, r, 0, 7); g.fill(); }
}
function pin() {
  g.fillStyle = 'rgba(20,36,77,.35)'; g.beginPath(); g.ellipse(1.5, 0, 6.5, 2.6, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-1.6, -11, -12.5, -14, -12.5, -26); g.arc(0, -26, 12.5, PI, 0); g.bezierCurveTo(12.5, -14, 1.6, -11, 0, 0);
  g.fillStyle = '#ea4335'; g.fill(); g.strokeStyle = '#b31412'; g.lineWidth = 1; g.stroke();
  g.fillStyle = '#8f1310'; g.beginPath(); g.arc(0, -26, 4.7, 0, 7); g.fill();
}
const turf = (u, v) => { const [a, b, c, d] = PITCH; return [0, 1].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v); };      // điểm trên sân bóng, u và v từ 0 đến 1
function draw() {
  const ratio = Math.min(devicePixelRatio || 1, 2), w = Math.round(W * ratio), h = Math.round(H * ratio), s = now.s;
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  g.clearRect(0, 0, W, H);

  for (const [pts, width] of STREETS) { line(pts, (width + 5) * s + 1.4, 'rgba(20,36,77,.2)'); line(pts, (width + 5) * s, '#e4e3e1'); }      // vỉa hè
  for (const [pts, width] of STREETS) line(pts, width * s, '#fffefb');
  for (const [pts, width] of STREETS) if (width > 8) line(pts, Math.max(.8, .35 * s), '#b9c0d0', [3 * s, 4 * s]);
  line([[68, 28], [67, 18]], 4 * s, '#c3cad8', [.9 * s, .9 * s]);
  for (const q of CITY) {               // nhà dân: khối thấp, nhạt, chỉ làm nền
    if (!seen(q[0] - 25, q[1] - 25, q[0] + 25, q[1] + 25)) continue;
    const up = 5 * TILT, base = [0, 2, 4, 6].map(i => [q[i], q[i + 1]]);
    base.forEach((a, i) => { const b = base[(i + 1) % 4]; shape([a, b, [b[0], b[1] - up], [a[0], a[1] - up]], '#cfd1d8'); });
    shape(base.map(p => [p[0], p[1] - up]), '#efeeec', 'rgba(20,36,77,.22)');
  }
  shape(YARD, '#dfe5ee'); line([...YARD, YARD[0]], 1.5 * s, '#aeb9d0');
  for (const lawn of LAWNS) { shape(lawn, '#c9d8b8'); line([...lawn, lawn[0]], .9 * s, '#a3bd8b'); }
  const inner = E.map(e => e.map(i => P[i])).concat([[[0, 0], [-5, 32]]]);
  inner.forEach(p => line(p, 6.5 * s + 1.6, 'rgba(20,36,77,.16)'));
  inner.forEach(p => line(p, 6.5 * s, '#fffefb'));
  // Sân bóng, sân quần vợt, bãi xe
  for (let i = 0; i < 10; i++) shape([turf(0, i / 10), turf(1, i / 10), turf(1, (i + 1) / 10), turf(0, (i + 1) / 10)], i % 2 ? '#b9cda4' : '#c3d6af');
  const chalk = pts => line(pts.map(p => turf(...p)), Math.max(.8, .3 * s), '#f7faf2');
  chalk([[.07, .05], [.93, .05], [.93, .95], [.07, .95], [.07, .05]]); chalk([[.07, .5], [.93, .5]]); chalk(Array.from({ length: 25 }, (_, i) => [.5 + .135 * Math.cos(i * PI / 12), .5 + .095 * Math.sin(i * PI / 12)]));
  for (const f of [v => v, v => 1 - v]) { chalk([[.22, f(.05)], [.22, f(.21)], [.78, f(.21)], [.78, f(.05)]]); chalk([[.37, f(.05)], [.37, f(.11)], [.63, f(.11)], [.63, f(.05)]]); }
  shape(rect(-265, -59, -252, -35), '#d8a78f', '#fff'); line([[-265, -47], [-252, -47]], 1, '#fff');
  shape(PARKING, '#d2d8e3', 'rgba(20,36,77,.16)');
  for (let y = -140, n = 0; y < -72; y += 7, n++) line([[190 - (y + 148) * .1, y], [244 - (y + 148) * .25, y]], 2.2 * s, ['#8d9bb8', '#b98a8c', '#7f8fa9'][n % 3], [.8 * s, .8 * s]);
  for (const [x1, y1, x2, y2, h] of BLOCKS) { const a = h * .34, b = h * .12; shape([[x1, y1], [x2, y1], [x2 + a, y1 + b], [x2 + a, y2 + b], [x1 + a, y2 + b], [x1, y2]], 'rgba(20,36,77,.17)'); }

  const r = route(me, end), total = length(r), trail = [me, end];
  for (let d = 0; d < total; d += 4) trail.push(along(r, d));
  if (total > 1) { const k = Math.max(.7, Math.min(1, s / 1.8)) * zoom; line(r.map(p => [p[0] + 1 / s, p[1] + 2 / s]), 7 * k, 'rgba(20,36,77,.3)'); line(r, 7 * k, '#7d1220'); line(r, 5 * k, '#b8202f'); line(r, 1.2 * zoom, 'rgba(255,205,205,.6)'); }

  [...BLOCKS.map(b => [b[3], () => block(b, trail)]), ...TREES.map(t => [t[1], () => tree(t)]), ...PALMS.map(x => [-101, () => palm(x, -101)]), ...FLAGS.map(([x, color]) => [-99, () => flag(x, -99, color)]), ...GATES.map(n => [P[n][1], () => gate(n)]),
    [-103.6, () => { box(13, -108, 31, -103.6, 1.2, '#fff', '#dfe7f6', 4); for (const x of [13.6, 29.4]) box(x, -104.6, x + 1, -103.7, 4, '#fff', '#f1f5fc'); }]].sort((a, b) => a[0] - b[0]).forEach(item => item[1]());      // cuối cùng là mái đón trước sảnh

  const named = [];                     // tên phố viết dọc theo phố, cách nhau cho thoáng
  g.font = `500 ${12 * zoom}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  for (const [pts, , name] of STREETS) if (name) for (let d = 45; d < length(pts); d += 30) {
    const a = along(pts, d), b = along(pts, d + 2), angle = Math.atan((b[1] - a[1]) / (b[0] - a[0] || .001)), x = X(a[0]), y = Y(a[1]), edge = 40 * zoom;
    if (x < edge || x > W - edge || y < edge || y > H - edge || named.some(q => Math.hypot(x - q[0], y - q[1]) < (q[2] === name ? 220 : 60) * zoom)) continue;
    named.push([x, y, name]);
    g.save(); g.translate(x, y); g.rotate(angle); g.strokeStyle = '#fffefb'; g.lineWidth = 3 * zoom; g.strokeText(name, 0, 0); g.fillStyle = '#5b6788'; g.fillText(name, 0, 0); g.restore();
  }

  const ex = X(end[0]), ey = Y(end[1]), mx = X(me[0]), my = Y(me[1]), ahead = path ? along(path.pts, gone + 9) : along(r, 9);
  put(mx, my, () => dot(gap(ahead, me) > 1 ? Math.atan2(ahead[1] - me[1], ahead[0] - me[0]) : null));
  put(ex, ey, pin);

  // Nhãn: cái nào đụng nhãn trước thì bỏ
  const taken = [];
  for (let y = H - 112; y < H; y += 20 * zoom) taken.push([W - 56, y, 56]);      // chỗ của nút phóng to, thu nhỏ
  const label = (text, x, y, main) => {
    g.font = `${main ? 700 : 500} ${(main ? 14 : 13) * zoom}px ${FONT}`;
    const tall = 20 * zoom, w = g.measureText(text).width + 12 * zoom, l = Math.max(4, Math.min(W - w - 4, main ? x : x - w / 2)), t = y - tall / 2;
    if (x < -10 || x > W + 10 || t < 2 || t > H - tall - 2 || taken.some(q => l < q[0] + q[2] && q[0] < l + w && Math.abs(t - q[1]) < tall + 1)) return;
    taken.push([l, t, w]);
    g.fillStyle = main ? RED : 'rgba(255,255,255,.9)'; g.beginPath(); g.roundRect ? g.roundRect(l, t, w, tall, 3) : g.rect(l, t, w, tall); g.fill();
    g.fillStyle = main ? '#fff' : INK; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(text, l + 6 * zoom, t + 10.5 * zoom);
  };
  label('Điểm hẹn', ex + 16 * zoom, ey - 26 * zoom, true);
  taken.push([mx - 11 * zoom, my - 10 * zoom, 22 * zoom], [ex - 13 * zoom, ey - 38 * zoom, 26 * zoom], [ex - 13 * zoom, ey - 20 * zoom, 26 * zoom]);      // nhãn không đè lên chấm vị trí và ghim
  label(...((p, name) => [name, X(p[1]), Y(p[2])])(PLACES[0], PLACES[0][0]));
  for (const b of [...BLOCKS].filter(b => b[6]).sort((a, b) => (b[4] > 40) - (a[4] > 40))) label(b[6], X((b[0] + b[2]) / 2), Y((b[1] + b[3]) / 2 - b[4] * TILT));
  PLACES.slice(1).forEach(([name, x, y]) => label(name, X(x), Y(y)));
}

/* ---------- Khung nhìn và chuyển động ---------- */
const fit = (x1, y1, x2, y2) => ({ x: (x1 + x2) / 2, y: (y1 + y2) / 2, s: Math.min(2.6 * zoom, (W - 30) / (x2 - x1), (H - 30) / (y2 - y1)) });
function wanted() {
  if (spot) return { x: spot[0], y: spot[1], s: scale };      // khách tự chỉnh khung nhìn
  if (path) return calm.matches ? now : { x: me[0], y: me[1] - 16, s: scale || 2.6 * zoom };      // giảm chuyển động: chấm vẫn đi, khung nhìn đứng yên
  const r = [...route(me, end), me], xs = r.map(p => p[0]), ys = r.map(p => p[1]);
  const auto = fit(Math.min(...xs) - 45, Math.min(...ys) - 38, Math.max(...xs) + 45, Math.max(...ys) + 24);
  return scale ? { ...auto, s: scale } : auto;
}
// Khung nhìn do khách chỉnh: xa nhất là thấy cả trường, và không trôi ra ngoài vùng có bản đồ
const AREA = [[-300, 295], [-530, 85]], limit = s => Math.max(Math.min(W / 595, H / 615), Math.min(6 * zoom, s));
function aim(x, y, s) {
  scale = s;
  spot = [[x, W], [y, H]].map(([v, size], i) => { const [a, b] = AREA[i], half = size / 2 / s; return b - a < 2 * half ? (a + b) / 2 : Math.max(a + half, Math.min(b - half, v)); });
}
function magnify(k, px = W / 2, py = H / 2) {      // điểm nằm dưới con trỏ đứng yên
  const c = wanted(), s = limit(c.s * k), d = 1 / c.s - 1 / s;
  if (path && !spot && !calm.matches) scale = s;      // đang dẫn đường thì khung nhìn vẫn bám theo chấm
  else aim(c.x + (px - W / 2) * d, c.y + (py - H / 2) * d, s);
  stir();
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
  const to = wanted(), ease = calm.matches ? 1 : 1 - Math.exp(-(scale ? 12 : 5) * dt), moving = Math.abs(to.s - now.s) > .004 || Math.hypot(to.x - now.x, to.y - now.y) > .15;
  const s = now.s + (to.s - now.s) * ease, slide = ease * to.s / s;      // dời theo 1/s để điểm dưới con trỏ không trượt trong lúc phóng
  now = moving ? { x: now.x + (to.x - now.x) * slide, y: now.y + (to.y - now.y) * slide, s } : to;
  speak();
  const m = Math.round(length(route(me, end)));
  $('left').textContent = m < 3 ? '' : `Còn ${m} m, đi bộ khoảng ${Math.max(1, Math.round(m / 75))} phút`;
  if (!path) $('guide').textContent = m < 3 ? 'Đi lại từ cổng' : gap(me, P[0]) < 1 ? 'Dẫn tôi từ cổng' : 'Đi tiếp tới điểm hẹn';
  draw();
  raf = path || moving ? requestAnimationFrame(frame) : 0;
}
function stir() { if (!raf && W) { last = performance.now(); raf = requestAnimationFrame(frame); } }
function walk(to, home) { path = { pts: route(me, to), home }; gone = 0; said = null; stir(); }

let drag = null, slid = false, pinch = null;
const at = (x, y) => { const r = canvas.getBoundingClientRect(); return [x - r.left, y - r.top]; };
canvas.addEventListener('click', e => slid || walk([(e.offsetX - W / 2) / now.s + now.x, (e.offsetY - H / 2) / now.s + now.y], false));
canvas.parentNode.addEventListener('wheel', e => {
  e.preventDefault();
  const turn = Math.max(-150, Math.min(150, e.deltaY * (e.deltaMode ? 33 : 1)));
  magnify(Math.exp(-turn * (e.ctrlKey ? .01 : .0022)), ...at(e.clientX, e.clientY));      // ctrlKey: chụm hai ngón trên bàn di chuột
}, { passive: false });
$('closer').addEventListener('click', () => magnify(1.6));
$('wider').addEventListener('click', () => magnify(1 / 1.6));
canvas.addEventListener('pointerdown', e => {
  slid = false;
  if (e.button || e.pointerType === 'touch') return;
  canvas.setPointerCapture(e.pointerId);
  drag = { px: e.clientX, py: e.clientY, ...now };
});
canvas.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.px, dy = e.clientY - drag.py;
  if (!slid && Math.hypot(dx, dy) < 5) return;
  slid = true;
  aim(drag.x - dx / drag.s, drag.y - dy / drag.s, drag.s);
  now = wanted(); stir();
});
for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { drag = null; });
const fingers = ([a, b]) => ({ mid: at((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2), wide: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1 });
canvas.addEventListener('touchstart', e => {
  if (e.targetTouches.length !== 2) { pinch = null; return; }
  if (e.cancelable) e.preventDefault();
  const { mid: [x, y], wide } = fingers(e.targetTouches);
  pinch = { wide, s: now.s, x: (x - W / 2) / now.s + now.x, y: (y - H / 2) / now.s + now.y };
}, { passive: false });
canvas.addEventListener('touchmove', e => {
  if (!pinch || e.targetTouches.length !== 2) return;
  if (e.cancelable) e.preventDefault();
  const { mid: [x, y], wide } = fingers(e.targetTouches), s = limit(pinch.s * wide / pinch.wide);
  aim(pinch.x - (x - W / 2) / s, pinch.y - (y - H / 2) / s, s);
  now = wanted(); stir();
}, { passive: false });
for (const type of ['touchend', 'touchcancel']) canvas.addEventListener(type, () => { pinch = null; });
$('guide').addEventListener('click', () => { spot = scale = path = null; if (gap(me, end) < 3) me = P[0]; if (calm.matches) now = wanted(); walk(end, true); });

$('campus').hidden = false;
new ResizeObserver(() => {
  if (!canvas.clientWidth || !canvas.clientHeight) return;
  W = canvas.clientWidth; H = canvas.clientHeight;
  zoom = Math.max(1, Math.min(1.7, Math.min(W, H) / 380));
  if (spot) aim(...spot, limit(scale));
  if (!path) now = wanted();
  stir();
}).observe(canvas);
fontsReady.then(stir);
})();
