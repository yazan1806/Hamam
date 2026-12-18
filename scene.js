"use strict";
const sky = document.querySelector("#sky"),
  live = document.querySelector("#live"),
  pi = Math.PI,
  tau = 2 * pi,
  { sin, cos, round: R, random: r, min, max } = Math;
let spanW,
  spanH,
  skyTop,
  lanterns = [],
  twinkles = [];
let c,
  W,
  H,
  Y,
  X,
  T,
  F,
  spots = [],
  line = [],
  seed;
function rand(n) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return Math.floor((seed * n) / 4294967296);
}
function box(x, y, w, h, k) {
  c.fillStyle = k;
  c.fillRect(R(x), R(y), R(w), R(h));
}
function dot(x, y, k) {
  box(x, y, 1, 1, k);
}
function bar(x, y, u, v, k) {
  let n = max(1, R(max(Math.abs(u - x), Math.abs(y - v))));
  for (let i = 0; i <= n; i++)
    dot(x + ((u - x) * i) / n, y + ((v - y) * i) / n, k);
}
function oval(x, y, a, b, k) {
  for (let j = -b; j <= b; j++) {
    let d = R(a * Math.sqrt(1 - (j * j) / (b * b)));
    box(x - d, y + j, 2 * d + 1, 1, k);
  }
}
const ink = "#201930",
  dark = "#36203c",
  lit = "#ffb064",
  wood = "#874047",
  edge = "#df734c";
function spot(x, y, type = "bar") {
  spots.push({ x: R(x), y: R(y), type });
}
function paint(cfg) {
  skyPhase = skyClock(cfg);
  cityWindows = [];
  river = [];
  const layout = cfg.layout;
  W = R((layout?.width ?? innerWidth) / 3);
  H = R((layout?.height ?? innerHeight) / 3);
  const unit = layout ? layout.px / W : 3;
  spanW = layout ? R(layout.full / unit) : W;
  skyTop = layout ? R(layout.top / unit) : 0;
  spanH = layout ? R((layout.top + layout.bottom) / unit) : H;
  lanterns = [];
  twinkles = [];
  for (let el of [sky, live]) {
    el.width = spanW;
    el.height = spanH;
  }
  const bg = document.createElement("canvas");
  bg.width = spanW;
  bg.height = spanH;
  c = bg.getContext("2d");
  c.translate(0, skyTop);
  seed = 411;
  spots = [];
  line = [];
  F = R((cfg.floor * H) / (layout?.height ?? innerHeight));
  Y = F - 41;
  planDistrict(cfg);
  X = R(W * (H > W ? 0.54 : 0.72));
  T = Y - min(148, R(Y * 0.46));
  let h = R(Y * 0.82),
    sun = R(W * (H > W ? 0.24 : 0.37)),
    sy = h - 37 - R(dayLight * h * 0.52);
  const colors = [
      "#231f53",
      "#35275f",
      "#492f70",
      "#65377e",
      "#823f85",
      "#a54786",
      "#c85483",
      "#de607d",
      "#f37076",
      "#fd876b",
      "#ffa263",
      "#ffbb6c",
      "#ffce83",
    ],
    matrix = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  skyPalette(colors);
  const primaryW = W;
  W = spanW;
  for (let y = 0; y < H; y++) {
    let f = min(12, (y / h) * 12),
      i = f | 0;
    box(0, y, W, 1, colors[i]);
    for (let x = 0; x < W; x++)
      if ((f - i) * 16 > matrix[(y % 4) * 4 + (x % 4)] + 0.5)
        dot(x, y, colors[i + 1]);
  }
  for (let i = 0; i < W / 5; i++) {
    let x = rand(W),
      y = rand(h * 0.49);
    if (dayLight < 0.4 && i % 17 === 0) {
      box(x - 1, y, 3, 1, "#e49cba");
      box(x, y - 1, 1, 3, "#e49cba");
    }
    if (dayLight < 0.4) dot(x, y, "#ffe8bd");
  }
  if (spanW > primaryW) nightSky(primaryW, colors[0]);
  if (nightLevel < 0.45) {
    for (let a = 50; a > 31; a -= 3) oval(sun, sy, a, a, "#ffd16516");
    oval(sun, sy, 30, 30, "#fff6b0");
    for (let j = 0; j < 7; j++) box(sun - 31, sy + 8 + j * 4, 62, 1, "#ffb467");
  } else if (spanW === primaryW) {
    oval(sun, 60, 18, 18, "#fff4bd");
    oval(sun + 7, 55, 17, 17, colors[2]);
  }
  for (let i = 0; i < (skyTop ? 37 : 26); i++) {
    let x = rand(W),
      y = R(h * 0.25) + rand(h * 0.67),
      w = rand(65) + 18;
    if (Math.abs(x - sun) < 49 && Math.abs(y - sy) < 21) continue;
    for (let j = 0; j < 10; j++) {
      let a = x + rand(w) - w / 2,
        b = rand(6) + 1;
      oval(
        a,
        y - b,
        rand(19) + 6,
        b,
        nightLevel > 0.4
          ? "#484070"
          : dayLight > 0.4
            ? "#fbeedb"
            : y < h * 0.57
              ? "#bd568c"
              : "#f77c78",
      );
      box(
        a - 10,
        y,
        22,
        1,
        nightLevel > 0.4 ? "#665483" : dayLight > 0.4 ? "#ffffff" : "#ffaf88",
      );
    }
    box(
      x - w / 2,
      y + 3,
      w * 0.66,
      1,
      nightLevel > 0.4 ? "#665483" : "#ffb280",
    );
  }
  function city(base, height, k, side) {
    for (let x = -4; x < W;) {
      let w = 6 + rand(18),
        a = base - 4 - rand(height);
      box(x, a, w, Y + 20 - a, k);
      box(x, a, w * 0.27, Y + 20 - a, side);
      box(x + 2, a - 2, w * 0.45, 2, k);
      if (rand(4) == 0) box(x + 3, a - 10, 1, 10, k);
      for (let u = x + 2; u < x + w - 1; u += 4)
        for (let y = a + 3; y < base; y += 5)
          if (rand(3) == 0) {
            box(u, y, 2, 2, rand(3) ? side : lit);
            if (
              (base === Y + 6 || base === h + 16) &&
              y < Y - 10 &&
              (u < W * 0.29 || u > W * 0.45 || y < Y - 22) &&
              Math.abs(u - X) > 40 &&
              Math.abs(u - primaryW * 0.105) > 26 &&
              Math.abs(u - primaryW * 0.56) > 16 &&
              Math.abs(u - primaryW * 0.91) > 16 &&
              u < primaryW
            )
              cityWindows.push({ x: u, y });
          }
      x += w - 1;
    }
  }
  box(0, Y, W, 20, dark);
  city(h + 7, 17, "#ec8568", "#fa9b68");
  if (cfg.roof === "Giza") {
    box(0, h - 2, W, Y - h + 3, "#e68457");
    for (let [x, a] of [
      [0.45, 0.21],
      [0.29, 0.34],
      [0.125, 0.23],
    ]) {
      let b = R(a * h),
        u = R(primaryW * x);
      for (let j = 0; j <= b; j++) {
        let l = R(j * 1.14),
          s = R(j * 0.32);
        box(u - l, h - b + j, l + s + 1, 1, j % 5 ? "#944560" : "#a34d58");
        box(u + s, h - b + j, l - s + 1, 1, j % 5 ? "#ffb457" : "#f39656");
        for (let m = 0; m < j / 9; m++)
          dot(u - l + rand(l + s), h - b + j, "#bb5a53");
      }
    }
  } else {
    city(h + 16, 24, "#c46768", "#df7663");
    let u = R(primaryW * 0.205),
      b = h - R(h * 0.48),
      k = "#683352";
    for (let i = 0; i < h - b + 10; i++) {
      let d = 4 + R(max(0, 21 - i) ** 2 / 86);
      box(u - d, b + i, 2 * d + 1, 1, k);
      box(u + d - 1, b + i, 2, 1, edge);
      for (let j = -d; j <= d; j++)
        if ((i + j) % 7 === 0 || (i - j) % 7 === 0)
          dot(u + j, b + i, "#dc7663");
    }
    for (let i = 0; i < 30; i++)
      box(u - 1, b - 39 + i, 3, 1, i % 6 < 3 ? k : "#ea945e");
    dot(u, b - 40, "#ff3333");
    oval(u, b - 7, 12, 5, k);
    box(u - 13, b - 6, 27, 5, dark);
    for (let i = -11; i < 13; i += 3) box(u + i, b - 5, 2, 3, lit);
    box(u - 11, b, 23, 1, edge);
    box(0, h + 14, W, Y - h - 13, "#99517b");
    for (let i = 0; i < W * 2; i++) {
      let x = rand(W);
      box(
        x,
        h + 14 + rand(Y - h - 14),
        rand(17),
        1,
        Math.abs(x - sun) < rand(55)
          ? "#ffcd72"
          : rand(2)
            ? "#da6d76"
            : "#b95c78",
      );
    }
  }
  city(Y + 6, 30, "#743659", "#99435c");
  for (let x = 28; x < W; x += 104 + rand(94)) {
    let y = Y - 22 - rand(12);
    oval(x, y, 13, 12, "#552b50");
    box(x - 14, y, 29, 39, "#552b50");
    box(x, y - 17, 1, 7, dark);
    box(x + 18, y - 25, 5, 55, "#552b50");
    box(x + 16, y - 18, 9, 2, wood);
    oval(x + 20, y - 25, 2, 5, dark);
    box(x + 20, y - 34, 1, 7, dark);
  }
  if (W > primaryW) citadel(primaryW);
  city(Y + 21, 28, "#432445", "#642d50");
  if (cfg.roof !== "Giza") {
    const left = R(W * 0.29),
      right = R(W * 0.45);
    for (let j = 0; j < 11; j++) {
      box(
        left + j * 2,
        Y - 20 + j,
        right - left - j * 4,
        1,
        nightLevel > 0.4 ? "#354372" : "#b06587",
      );
      for (let i = 0; i < 6; i++)
        river.push({
          x: left + 25 + ((i * 19 + j * 7) % max(1, right - left - 53)),
          y: Y - 20 + j,
        });
    }
    for (let i = left; i < right; i += 8) box(i, Y - 20, 4, 1, "#e69975");
  }
  cityShade();
  box(0, Y + 18, W, 22, dark);
  box(0, Y + 18, W, 2, edge);
  box(0, Y + 21, W, 3, ink);
  for (let x = 0; x < W; x += 19) {
    box(x, Y, 2, 19, ink);
    box(x, Y + 26, 15, 1, "#502744");
    box(x + 9, Y + 33, 17, 1, "#502744");
  }
  box(0, Y, W, 3, ink);
  box(0, Y, W, 1, lit);
  box(0, Y + 10, W, 1, ink);
  box(0, F - 5, W, H, wood);
  box(0, F - 5, W, 1, edge);
  for (let i = 0; i < W / 5; i++)
    box(rand(W), F - 4 + rand(4), rand(19), 1, dark);
  W = primaryW;
  let aTank = R(W * 0.105);
  for (let x = 13; x < W - 8; x += 17)
    if (
      (x < W * 0.57 || x > X + 68) &&
      Math.abs(x - aTank) > 24 &&
      x > 70 &&
      Math.abs(x - W * 0.91) > 24
    )
      spot(x, Y, "rail");
  let a = R(W * 0.105);
  for (let i of [-16, 14]) box(a + i, Y - 29, 3, 64, ink);
  bar(a - 16, Y - 24, a + 15, Y + 29, ink);
  bar(a + 15, Y - 24, a - 16, Y + 29, ink);
  oval(a, Y - 62, 22, 5, "#aa534c");
  box(a - 22, Y - 62, 45, 38, dark);
  box(a + 7, Y - 62, 15, 38, "#69334c");
  box(a + 17, Y - 62, 4, 38, wood);
  for (let j = 0; j < 5; j++) box(a - 23, Y - 61 + j * 9, 47, 2, ink);
  spot(a - 10, Y - 66);
  spot(a + 10, Y - 66);
  for (let x of [R(W * 0.91), R(W * 0.56)]) {
    box(x, Y - 16, 3, 52, ink);
    for (let i = -14; i <= 14; i++) {
      bar(
        x + i,
        Y - 23 + i * 0.65,
        x + i,
        Y - 23 + i * 0.65 + (196 - i * i) / 18,
        "#341d39",
      );
      dot(x + i, Y - 23 + i * 0.65, edge);
    }
    bar(x, Y - 19, x + 9, Y - 34, dark);
    box(x + 7, Y - 36, 5, 4, ink);
    spot(x + 9, Y - 36);
  }
  let end = R(W * 0.39);
  box(end, Y - 47, 2, 70, dark);
  for (let i = a + 21; i <= end; i++) {
    let y = Y - 43 + R(10 * sin((pi * (i - a - 21)) / (end - a - 21)));
    dot(i, y, ink);
    if ((end - i) % 18 === 9)
      line.push([i, y, ["#f9b288", "#994360", "#367281", "#e88055"][rand(4)]]);
  }
  // Timber loft
  function post(x, y, w, h) {
    box(x, y, w, h, ink);
    box(x + 1, y, w - 2, h, wood);
    box(x + 1, y, 1, h, edge);
  }
  for (let i of [-33, 29]) post(X + i, T, 5, F - T - 4);
  for (let j = 0; j < 2; j++) {
    let y = T + 47 + j * 35;
    bar(X - 29, y, X + 29, y + 36, ink);
    bar(X + 29, y, X - 29, y + 36, ink);
  }
  box(X - 34, T, 68, 52, dark);
  for (let j = 0; j < 11; j++) {
    box(X - 33, T + 2 + j * 4, 65, 3, wood);
    box(X - 33, T + 2 + j * 4, 65, 1, "#b35645");
  }
  post(X - 8, T + 11, 16, 40);
  box(X - 6, T + 13, 12, 37, dark);
  box(X + 3, T + 30, 2, 2, lit);
  for (let i of [-25, -15, 15, 25])
    for (let j of [9, 24, 39]) {
      box(X + i - 3, T + j, 7, 7, ink);
      box(X + i - 4, T + j + 7, 9, 1, lit);
    }
  for (let s of [-1, 1]) {
    bar(X + s * 32, T, X + s * 17, T - 32, ink);
    bar(X + s * 31, T, X + s * 16, T - 32, wood);
    bar(X + s * 28, T, X - s * 15, T - 31, dark);
    post(X + s * 17, T - 35, 3, 34);
  }
  post(X, T - 59, 3, 29);
  for (let i = 0; i < 17; i++)
    box(
      X + 3 + i,
      T - 58 + R(sin(i / 3)),
      1,
      9 - i * 0.18,
      i < 8 ? "#fb4538" : "#c22440",
    );
  for (let j of [-32, -16, 0, 20, 36, 52, 71, 91]) {
    let w = j < 0 ? 43 : 61;
    box(X - w, T + j, w * 2, 3, ink);
    box(X - w, T + j, w * 2, 1, edge);
    for (let s of [-1, 1]) {
      spot(X + s * (w - 7), T + j);
      if (j >= 0) spot(X + s * 37, T + j);
    }
  }
  for (let i = 0; i < F - T - 54; i += 7) box(X - 25, T + 53 + i, 15, 2, wood);
  for (let i of [-26, -11]) post(X + i, T + 52, 3, F - T - 55);
  if (spanW > W) terrace();
  weatherShade();
  sky.getContext("2d").drawImage(bg, 0, 0);
  c = live.getContext("2d");
}
function laundry(t) {
  for (let i = 0; i < line.length; i++) {
    let p = line[i],
      x = p[0],
      y = p[1],
      a = min(2, wind) * sin(t * (1 + wind) + i * 0.6);
    for (let j = 0; j < 15; j++) {
      let u = x + R((a * j) / 5);
      box(u - 5, y + j, 11, 1, p[2]);
      box(u - 5, y + j, 2, 1, "#40173955");
      if (i % 2 && j < 5) box(u - 8, y + j, 17, 1, p[2]);
    }
    box(x - 4, y - 1, 1, 3, lit);
  }
}
function nightSky(left, baseSky) {
  if (dayLight > 0.4) {
    box(
      left - 1,
      -skyTop,
      spanW - left + 1,
      skyTop,
      baseSky,
    );
    return;
  }
  const w = spanW - left,
    moon = R(left + w * 0.68),
    my = -R(skyTop * 0.45);
  // Continue the active palette seamlessly above the landscape display.
  for (let y = -skyTop; y < 0; y++) {
    const t = y / skyTop;
    box(left - 1, y, w + 1, 1, blendColor(baseSky, "#101333", t * t * 0.38));
  }
  for (let j = 0; j < w * 0.52; j++) {
    let x = left + rand(w),
      y = rand(skyTop + 75) - skyTop;
    if (Math.hypot(x - moon, y - my) < 32) continue;
    dot(x, y, j % 3 ? "#a68cb8" : "#ffe6b4");
    if (j % 9 === 0) twinkles.push({ x, y });
  }
  for (let radius = 42; radius > 20; radius -= 4)
    oval(moon, my, radius, radius, "#ffcc7b09");
  for (let j = -20; j <= 20; j++)
    for (let i = -20; i <= 20; i++) {
      let d = i * i + j * j;
      if (d <= 400 && (i - 8) ** 2 + (j + 6) ** 2 > 361)
        dot(moon + i, my + j, d > 355 ? "#ffd487" : "#fff7cb");
    }
}
function citadel(left) {
  const x = R(left + (spanW - left) * 0.55),
    base = Y - 27 - (district ? levels[2].rise * 2 : 0);
  const plum = "#512847",
    light = "#a24a56",
    gold = "#ffb766";
  function dome(u, y, a) {
    box(u - a, y, a * 2, base - y, plum);
    for (let i = 0; i < a; i++) {
      let l = R(Math.sqrt(a * a - i * i));
      box(u - l, y - i, 2 * l + 1, 1, plum);
      box(u - l, y - i, max(1, l * 0.24), 1, light);
      if (i % 3 !== 0) dot(u - l, y - i, "#fa9963");
      for (let j = -2; j <= 2; j++) dot(u + j * l * 0.29, y - i, "#783451");
    }
    box(u - 1, y - a - 8, 2, 10, plum);
    oval(u, y - a - 6, 2, 2, plum);
    box(u - a - 2, y, 2 * a + 5, 3, dark);
    box(u - a - 2, y, 2 * a + 5, 1, light);
    for (let j = -a + 3; j < a - 2; j += 6) {
      box(u + j, y + 6, 3, 7, dark);
      box(u + j + 1, y + 5, 1, 6, gold);
      box(u + j, y + 7, 3, 3, lit);
    }
  }
  if (district) {
    box(x - 58, base - 2, 117, Y - base + 16, plum);
    for (let i = -54; i <= 54; i += 9) {
      box(x + i, base + 4, 5, Y - base + 5, "#40213e");
      box(x + i + 1, base + 5, 2, 7, gold);
    }
    for (let s of [-1, 1])
      box(x + s * 64 - 6, base - 2, 13, Y - base + 14, plum);
  }
  for (let s of [-1, 1]) {
    let u = x + s * 64,
      y = base - (s < 0 ? 129 : 148);
    box(u - 6, y + 34, 13, base - y - 34, plum);
    box(u - 6, y + 34, 3, base - y - 34, light);
    box(u - 3, y + 12, 7, 48, plum);
    for (let j of [24, 48, 75]) {
      box(u - 9, y + j, 19, 3, dark);
      box(u - 9, y + j, 19, 1, edge);
      for (let i = -8; i <= 8; i += 4) box(u + i, y + j - 4, 1, 4, plum);
      box(u - 8, y + j - 4, 17, 1, plum);
      for (let i = -2; i <= 2; i += 4) box(u + i, y + j - 12, 1, 7, gold);
    }
    for (let j = 0; j < 20; j++)
      box(u - j * 0.22, y - 8 + j, 1 + j * 0.44, 1, plum);
    box(u, y - 16, 1, 12, plum);
    dot(u, y - 17, lit);
  }
  dome(x, base - 52, 33);
  for (let i of [-1, 1]) dome(x + i * 39, base - 28, 19);
  dome(x, base - 18, 20);
}
function wireY(x) {
  const t = (x - W - 12) / (spanW - W - 24);
  if (district) return R(Y - 62 - levels[2].rise * 3 * t + 12 * sin(pi * t));
  return R(Y - 65 - 31 * t + 31 * sin(pi * t));
}
function terrace() {
  let w = spanW - W;
  for (let side of [0, 1]) {
    const u = side ? spanW - 12 : W + 12,
      v = district ? wireY(u) - 4 : Y - (side ? 99 : 68);
    box(u - 2, v, 5, F - v, ink);
    box(u - 1, v, 1, F - v, wood);
    oval(u, v, 3, 3, ink);
  }
  for (let j = 0; j <= w - 24; j++) {
    const x = W + 12 + j,
      y = wireY(x);
    box(x, y, 1, 2, ink);
    if (j % 11 === 5) {
      box(x, y + 2, 1, 3, dark);
      oval(x, R(y) + 5, 3, 3, "#ffac492e");
      box(x - 1, y + 4, 2, 2, "#fff4ad");
    }
  }
  for (let i = 0; i < 5; i++) {
    let t = (i + 0.5) / 5,
      x = R(W + 12 + (w - 24) * t),
      a = wireY(x),
      y = a + 16 + (i % 2 ? 7 : 0);
    box(x, a, 1, y - a, ink);
    lanterns.push({ x, y });
  }
  // The portrait screen may expose more terrace below the main taskbar.
  const depth = spanH - skyTop - F;
  if (depth > 0) {
    c.save();
    c.beginPath();
    c.rect(W, F, spanW - W, depth);
    c.clip();
    const cx = (W + spanW) / 2;
    let row = 0;
    for (let v = 0; v < depth;) {
      const size = 8 + row * 3;
      box(
        W,
        F + v,
        spanW - W,
        size,
        ["#854049", "#753749", "#653045", "#532841"][min(3, row)],
      );
      box(W, F + v, spanW - W, 1, "#48223a");
      box(W, F + v + 1, spanW - W, 1, "#a5504c");
      for (let j = -6; j <= 6; j++) {
        const d = (j + (row % 2) * 0.5) * 32;
        bar(
          cx + d * (1 + v / 75),
          F + v,
          cx + d * (1 + (v + size) / 75),
          F + v + size,
          "#48223a",
        );
        box(cx + d * (1 + v / 75) + 5, F + v + 2, 9, 1, "#ee875638");
      }
      v += size;
      row++;
    }
    c.restore();
  }
  if (district) {
    districtPaint();
    return;
  }
  // Pots of date palms in silhouette.
  for (let s of [1, -1]) {
    let u = s > 0 ? W + 34 : spanW - 27,
      v = F - 67;
    for (let i = 0; i < 53; i++) box(u + s * i * 0.12, v + i, 4, 1, ink);
    for (let i = -4; i <= 4; i++)
      for (let j = 0; j < 26; j++) {
        let x = u + i * j * 0.35,
          y = v - j * (1.9 - Math.abs(i) * 0.27) + j * j * 0.061;
        box(x, y, 2, 2, ink);
        if (j % 2 === 0) bar(x, y, x + i * 0.8, y + 5, ink);
      }
    box(u + s * 6 - 10, F - 23, 24, 4, dark);
    box(u + s * 6 - 8, F - 19, 20, 14, ink);
    box(u + s * 6 - 10, F - 23, 24, 1, edge);
  }
}
function lights(t) {
  for (let i = 0; i < twinkles.length; i++) {
    let p = twinkles[i],
      a = sin(t * 1.6 + i * 7);
    if (a > 0.68) {
      box(p.x - 1, p.y, 3, 1, "#e4b7ca");
      box(p.x, p.y - 2, 1, 5, "#dbafc7");
      dot(p.x, p.y, "#fff4ba");
    }
  }
  let progress = dayLight > 0.45 ? 10 : t % 19;
  if (progress < 1.6) {
    for (let j = 0; j < 28; j++) {
      let f = progress - j * 0.014;
      if (f > 0 && f < 1.2)
        dot(
          spanW - 23 - f * 183,
          -skyTop + 12 + f * 72,
          j < 3 ? "#fffacf" : j < 12 ? "#feb7ad" : "#a77cac",
        );
    }
  }
  for (let i = 0; i < lanterns.length; i++) {
    let p = lanterns[i],
      x = p.x + R(sin(t * 1.4 + i) * 1.3),
      y = p.y;
    let hot = Math.abs(mouseX - p.x) < 12 && Math.abs(mouseY - y) < 18;
    let a = hot
      ? 22
      : 12 + R(3 * cos(dance || audible ? beat * tau : t * 3 + i));
    oval(x, y, a, a, "#ff9b3525");
    oval(x, y, 9, 10, "#ffb32a39");
    for (let j = 0; j < 6; j++) box(x - j, y - 10 + j, 2 * j + 1, 1, ink);
    box(x - 5, y - 5, 11, 12, ink);
    box(x - 4, y - 4, 9, 10, i % 2 ? "#ed5a35" : "#f88b32");
    box(x - 2, y - 4, 5, 10, hot ? "#fffbd9" : "#ffdd70");
    box(x - 1, y - 2, 3, 6, "#fff9c0");
    for (let s of [-1, 1]) box(x + s * 3, y - 5, 1, 11, wood);
    box(x - 6, y - 5, 13, 1, lit);
    box(x - 6, y + 6, 13, 2, ink);
    box(x - 2, y + 8, 5, 2, ink);
    box(x, y + 10, 1, 4, edge);
  }
}
