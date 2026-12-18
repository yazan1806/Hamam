"use strict";
const sprites = [],
  birds = [],
  crumbs = [],
  feathers = [],
  moves = [
    "Circle",
    "Figure 8",
    "Wave",
    "Heart",
    "Vee",
    "Spiral",
    "Double ring",
    "Helix",
    "Swoop",
    "HAMAM",
  ];
let cfg,
  cat,
  mouseX = -500,
  mouseY = -500,
  now = 0,
  last = 0,
  nextSolo = 5,
  lap = -10,
  feeding = -12,
  dance = false,
  startBeat = 0,
  beat = 0,
  move = 0,
  section = -1,
  bag = [],
  paused = false,
  frames = 0,
  demo = false,
  demoStart = 0;
let nextSpriteCheck = 0;
function cache() {
  const previous = c;
  sprites.length = 0;
  buildSprites();
  c = previous;
  nextSpriteCheck = now + 3;
}
function buildSprites() {
  for (let palette of [
    "7885a1 b7bdd1 45506d 272640",
    "fff7e2 fffff8 dcd6db a09aaf",
    "ad5142 f3b38d 813739 482539",
    "423952 58516a 282238 171428",
    "fff4ea fffff4 757996 372f49",
    "d29b70 ffd8a3 a56e59 633d45",
    "ffbc28 fff4ae ffda48 be670b",
  ]) {
    let [body, belly, wing, stripe] = palette.split(" ").map((v) => "#" + v);
    for (let f = 0; f < 18; f++) {
      let el = document.createElement("canvas");
      el.width = 32;
      el.height = 32;
      c = el.getContext("2d", { willReadFrequently: true });
      sprites.push(el);
      let fly = f >= 5,
        land = f === 17,
        peck = f === 2,
        puff = f === 3,
        x = fly ? 21 : peck ? 22 : 20,
        y = fly ? 14 : peck ? 18 : f === 1 ? 10 : 11;
      if (!fly || land)
        for (let i = 14; i < 18; i += 3) {
          box(i, 19, 1, 3, "#eb8087");
          box(i, 21, 3, 1, "#ff9b94");
        }
      for (let j = 0; j < (land ? 7 : fly ? 4 : 3); j++)
        bar(14, 17, fly ? 6 : 8, 14 + j, ink);
      box(fly ? 7 : 9, 15, 5, 1, wing);
      oval(16, 17, 5, puff ? 4 : 3, ink);
      oval(16, 17, 4, puff ? 3 : 2, belly);
      oval(19, 15, 3, 3, ink);
      oval(19, 15, 2, 3, body);
      oval(x, y, 3, 3, ink);
      oval(x, y, 2, 2, fly ? body : wing);
      box(x + 1, y - 1, 1, 1, "#ff6626");
      box(x + 3, y, 2, 1, "#ffc386");
      dot(x + 3, y - 1, "#fffada");
      if (!peck && !fly) {
        box(18, 13, 3, 1, "#3db2a1");
        box(19, 14, 2, 1, "#965da4");
      }
      if (!fly) {
        oval(14, 16, 4, 2, ink);
        oval(14, 16, 3, 1, body);
        box(12, 15, 2, 2, wing);
        bar(12, 16, 13, 17, stripe);
        bar(14, 16, 15, 17, stripe);
        if (f === 4) box(14, 17, 4, 1, wing);
      } else {
        let a = land ? -1.35 : 1.45 * cos(((f - 5) * pi) / 6);
        for (let j = 0; j < 7; j++) {
          let l = 11 - j * 0.65,
            u = R(14 - cos(a) * l + j * 0.65),
            v = R(16 + sin(a) * l + (j - 3) * cos(a));
          bar(13 + j, 16, u, v, ink);
          bar(13 + j, 16, u + 1, v, wing);
          bar(13 + j, 16, (u + 15 + j) * 0.5, (v + 16) * 0.5, body);
        }
      }
    }
  }
}
let overTower = false,
  hoverStart = null;
function towerPointer(x, y) {
  const dx = Math.abs(x - X);
  const onWire =
    lanterns.length > 0 &&
    x >= W + 7 &&
    x <= spanW - 7 &&
    y >= wireY(x) - 16 &&
    y <= wireY(x) + 7;
  const inside =
    birds.some(
      (b) =>
        b.home.type === "folder" &&
        Math.abs(x - b.home.x) < 10 &&
        y < b.home.y &&
        y > b.home.y - 16,
    ) ||
    onWire ||
    lanterns.some((p) => Math.abs(p.x - x) < 12 && Math.abs(p.y - y) < 18) ||
    (y >= T - 46 && y <= T - 14 && dx <= 46) ||
    (y >= T - 14 && y <= T + 96 && dx <= 64) ||
    (y > T + 96 && y < F && dx <= 34) ||
    (y >= T - 60 && y < T - 46 && dx <= 19);
  if (
    inside &&
    !overTower &&
    !demo &&
    !dance &&
    birds.every(
      (b) =>
        b.mode === "rest" ||
        b.mode === "solo" ||
        b.mode === "return" ||
        b.mode === "visit" ||
        b.mode === "balcony",
    )
  ) {
    hoverStart = clockBeat;
    window.hamam?.flight?.();
  }
  overTower = inside;
}
// The Windows icon cell starts just above the bitmap. Align the feet to the folder lip.
function syncFolders(o) {
  if (!o.layout || !W) return;
  const l = o.layout;
  const homes = [];
  if (o.icons)
    for (const [px, py, id, lip] of o.iconPoints || []) {
      if (!id) continue;
      const x = R((px * spanW) / l.full);
      const y =
        R(
          ((py + l.top + (lip ?? (13 * l.px) / l.width / 1.25)) * spanH) /
            (l.top + l.bottom),
        ) - skyTop;
      if (
        x < 12 ||
        x > spanW - 12 ||
        y < (x > W ? -skyTop : 0) + 4 ||
        y > (x > W ? spanH - skyTop : H) - 2
      )
        continue;
      homes.push({ x, y, id, type: "folder" });
    }
  homes.sort((a, b) => a.id - b.id);
  const old = birds.slice(o.count);
  if (
    old.length === homes.length &&
    old.every(
      (b, i) =>
        b.home.id === homes[i].id &&
        b.home.x === homes[i].x &&
        b.home.y === homes[i].y,
    )
  )
    return;
  birds.length = o.count;
  for (const home of homes) {
    const b = old.find((p) => p.home.id === home.id);
    if (b) {
      const moved = b.home.x !== home.x || b.home.y !== home.y;
      b.home = home;
      if (moved && !dance && ["rest", "return", "solo"].includes(b.mode)) {
        const distance = Math.hypot(home.x - b.x, home.y - b.y);
        fly(b, "return", min(1.55, 0.32 + distance / 440), home.x, home.y);
      }
      birds.push(b);
    } else
      birds.push({
        home,
        x: home.x,
        y: home.y,
        d: home.id % 2 ? 1 : -1,
        color: [0, 1, 5, 0, 2][home.id],
        phase: r() * 10,
        mode: "rest",
        delay: 0,
        dx: 0,
        dy: 0,
      });
  }
}
function isPond(o){return o?.wallpaper==="Koi"||o?.wallpaper==="Living pond"}
function setup(o) {
  pondScene?.dispose();pondScene=null;
  cfg = o;
  if (!innerWidth || !innerHeight) return;
  if(isPond(o)){
    const layout=o.layout,scale=o.eco?4:3;
    W=R((layout?.width??innerWidth)/scale);H=R((layout?.height??innerHeight)/scale);
    const unit=layout?layout.px/W:scale;
    spanW=layout?R(layout.full/unit):W;skyTop=layout?R(layout.top/unit):0;
    spanH=layout?R((layout.top+layout.bottom)/unit):H;
    sky.width=live.width=1;sky.height=live.height=1;
    sprites.length=0;birds.length=0;c=null;dance=false;
    return;
  }
  if(pondCanvas){pondCanvas.hidden=true;pondCanvas.width=pondCanvas.height=1}
  if (!sprites.length) cache();
  visit = null;
  actEnd = 0;
  curiousUntil = 0;
  paint(o);
  if (o.tower) {
    // Use the outer ends first, then fill the inner perches in a second pass.
    spots.length = 0;
    for (let inner of [false, true])
      for (let row of [-32, -16, 0, 20, 36, 52, 71, 91]) {
        let offset = row < 0 ? (inner ? 13 : 35) : inner ? 32 : 53;
        for (let side of [-1, 1]) spot(X + side * offset, T + row, "tower");
      }
  }
  // Interleave both groups so each keeps a permanent place in the same flock.
  if (o.tower && lanterns.length) {
    const n = min(Math.floor(o.count / 4), Math.floor((spanW - W - 24) / 20));
    for (let i = 0; i < n; i++) {
      const x = R(W + 12 + ((spanW - W - 24) * (i + 0.5)) / n);
      spots.splice(4 * i + 1, 0, { x, y: wireY(x), type: "wire" });
    }
  }
  if (!o.tower) {
    hoverStart = null;
    overTower = false;
  }
  birds.length = crumbs.length = feathers.length = 0;
  feeding = lap = now - 20;
  for (let i = 0; i < o.count; i++) {
    let pick = rand(spots.length);
    if (i === 0)
      pick = max(
        0,
        spots.findIndex((p) => p.type === "rail" && p.x > W * 0.22),
      );
    if (i === 1) pick = spots.length - 1;
    if (o.tower) pick = 0;
    let home = spots.splice(pick, 1)[0];
    birds.push({
      home,
      x: home.x,
      y: home.y,
      d: r() < 0.5 ? 1 : -1,
      color: i % 6,
      phase: r() * 10,
      mode: "rest",
      delay: 0,
      dx: 0,
      dy: 0,
    });
  }
  syncFolders(o);
  patrol();
}
function fly(b, mode, duration, x, y) {
  b.mode = mode;
  b.sx = b.x;
  b.sy = b.y;
  b.time = now;
  b.duration = duration;
  b.tx = x;
  b.ty = y;
}
function home(b) {
  fly(b, "return", 1.45, b.home.x, b.home.y);
}
function scatter(b) {
  if (b.mode !== "rest") return;
  feathers.push({ x: b.x, y: b.y, t: now });
  if (!cfg.tower && b.home.type !== "folder" && spots.length) {
    let i = R(r() * (spots.length - 1)),
      p = b.home;
    b.home = spots[i];
    spots[i] = p;
  }
  fly(b, "solo", 2.2, 20 + r() * (W - 40), 32 + r() * Y * 0.38);
}
function action(a) {
  if (a === "cat") {
    catPointer(cat.x, pavement(cat.x) - 8 - cat.lift);
    return;
  }
  if (dance) return;
  returnVisitor();
  crumbs.length = 0;
  feeding = lap = now - 20;
  if (a === "lap") {
    lap = now;
    for (let b of birds) fly(b, "lap", 7, 0, 0);
  }
  if (a === "seeds") {
    feeding = now;
    for (let i = 0; i < 52; i++)
      crumbs.push({ x: W * 0.35 + (r() - 0.5) * 140, y: F - 5 + r() * 3 });
    birds.forEach((b, i) =>
      i < 7 ? fly(b, "feed", 1.6, W * 0.35 + (i - 3) * 19, F - 3) : home(b),
    );
  }
}
let huntAfter = 0;
function patrol(direction = 1, x = R(W * 0.22)) {
  const route = [];
  // Aim for the lowest occupied bar and one of the central wire perches.
  for (const kind of ["tower", "wire", "rail"]) {
    let target = null,
      best = Infinity;
    for (const b of birds) {
      const p = b.home;
      if (p.type !== kind) continue;
      let score =
        kind === "tower"
          ? -p.y + direction * (p.x - X) * 0.07
          : Math.abs(p.x - (kind === "wire" ? (W + spanW) / 2 : W * 0.4));
      if (score < best) {
        best = score;
        target = b;
      }
    }
    if (target && direction * (target.home.x - x) >= 32) route.push(target);
  }
  route.sort((a, b) => direction * (a.home.x - b.home.x));
  cat = {
    x,
    direction,
    route,
    index: 0,
    t: now,
    state: "walk",
    lift: 0,
    waiting: false,
  };
}
const catScale = 0.5;
function catPointer(x, y) {
  const q = cat;
  if (!q) return false;
  const dx = (x - q.x) * q.direction,
    dy = pavement(q.x) - q.lift - y;
  const sitting = q.waiting || q.state === "sit";
  if (
    dx < (sitting ? -16 : -29) * catScale - 2 ||
    dx > 19 * catScale + 2 ||
    dy < -3 ||
    dy > (sitting ? 29 : 22) * catScale + 2
  )
    return false;
  // A single pass cannot turn the cat around as it crosses the seam.
  if (q.state === "sprint") return true;
  const right = spanW > W ? q.x < W : q.x < W / 2;
  q.direction = right ? 1 : -1;
  q.goal =
    spanW > W
      ? right
        ? W + (spanW - W) * 0.24
        : W * 0.88
      : W * (right ? 0.84 : 0.16);
  q.pet = null;
  interruptLife();
  q.state = "sprint";
  q.waiting = false;
  q.speed = 88;
  q.startLift = q.lift;
  q.t = now;
  return true;
}
function catStep(dt) {
  if (petStep(cat) || catLife(cat, dt)) return;
  const q = cat,
    d = q.direction,
    b = q.route[q.index],
    t = now - q.t;
  if (q.state === "sprint") {
    const remaining = Math.abs(q.goal - q.x);
    q.speed = min(245, q.speed + dt * 800, Math.sqrt(1500 * remaining));
    const stride = min(remaining, dt * q.speed);
    q.x += d * stride;
    q.lift = q.startLift * max(0, 1 - (t / 0.32) ** 2);
    if (stride >= remaining) {
      patrol(d, q.goal);
      cat.state = "sit";
    }
    return;
  }
  if (q.state === "jump") {
    const f = min(1, t / q.duration);
    q.x = max(30, min(spanW - 30, q.from + d * 56 * f));
    q.lift = q.height * 4 * f * (1 - f);
    if (district && q.x > W) {
      const landing = pavement(max(30, min(spanW - 30, q.from + d * 56)));
      q.lift += pavement(q.x) - ((1 - f) * pavement(q.from) + f * landing);
    }
    if (f >= 0.28 && !q.missed) {
      q.missed = true;
      const before = feathers.length;
      for (const other of birds) {
        if (
          other.mode === "rest" &&
          Math.hypot(other.x - b.home.x, other.y - b.home.y) < 55
        )
          scatter(other);
      }
      if (cfg.extras && feathers.length > before && r() < 0.32) {
        feathers.pop();
        q.caught = true;
      }
    }
    if (f >= 1) {
      q.index++;
      q.state = "sit";
      if (q.caught && !dance) {
        q.caught = false;
        extra("Feather game");
      }
      q.t = now;
    }
    return;
  }
  // Wait on the current roof during dances and while the next target is away.
  q.waiting =
    dance || now < huntAfter || !!(b && b.mode !== "rest" && q.state !== "sit");
  if (q.waiting) {
    q.x = max(18, min(spanW - 18, q.x));
    q.t = now;
    return;
  }
  if (q.state === "sit") {
    if (t > 2.6) {
      q.state = "walk";
      q.t = now;
    }
    return;
  }
  if (!b) {
    const edge = d > 0 ? spanW - 32 : 32;
    q.x += d * dt * 40;
    if (d * (edge - q.x) <= 0) {
      patrol(-d, edge);
      cat.state = "sit";
    }
    return;
  }
  const gap = d * (b.home.x - q.x);
  if (gap > 78) {
    q.x += d * dt * 38;
    return;
  }
  if (gap > 38) {
    q.state = "creep";
    q.x += d * dt * 16;
    return;
  }
  if (q.state !== "coil") {
    q.state = "coil";
    q.t = now;
    return;
  }
  if (t < 0.38) return;
  q.state = "jump";
  q.from = q.x;
  q.t = now;
  q.missed = false;
  q.height = max(18, pavement(b.home.x) - b.home.y - 15);
  q.duration = max(0.7, Math.sqrt(q.height / 74));
}
const catPixels = document.createElement("canvas");
catPixels.width = 80;
catPixels.height = 48;
function tabby(q = cat, friend = false) {
  const target = c;
  const bounce = q.state === "sprint" ? R(2 * Math.abs(sin(now * 18))) : 0;
  const floor = R(pavement(q.x) - q.lift - bounce);
  c = catPixels.getContext("2d");
  c.clearRect(0, 0, 80, 48);
  try { drawTabby(q, friend); } finally { c = target; }
  c.save();
  c.imageSmoothingEnabled = false;
  c.translate(R(q.x), floor);
  c.scale(q.direction, 1);
  c.drawImage(catPixels, -20, -20, 40, 24);
  c.restore();
}
function drawTabby(q, friend) {
  let s = q.waiting || q.state === "sit",
    sprint = q.state === "sprint",
    leap = q.state === "jump",
    low = q.state === "creep" || q.state === "coil",
    x = 0,
    y =
      pavement(q.x) - R(q.lift) - (sprint ? R(2 * Math.abs(sin(now * 18))) : 0),
    k = friend ? "#929bb4" : "#eb722d",
    z = friend ? "#444259" : "#943831",
    a = s ? 10 : low ? 4 : 7;
  c.save();
  c.translate(40, 40);
  y = 0;
  if (specialPose(q, y, k, z)) {
    c.restore();
    return;
  }
  const groove =
    dance && !friend && (now - dropTime < 1.6 || (demo && beat % 8 < 2)) && s;
  if (groove)
    c.translate(R(3 * sin(beat * tau)), -R(4 * Math.abs(sin(beat * pi))));
  if (!friend && now < actEnd && activity === "Tail chase")
    c.translate(R(7 * cos((now - actStart) * 10)), 0);
  for (let i = 0; i < 19; i++) {
    let h = s
      ? y - 1 - R(2 * sin(i * 0.25 + now * 3))
      : sprint
        ? y - 7 - R(2 * sin(i * 0.27 + now * 15))
        : leap
          ? y - 7 + R(i * 0.3)
          : low
            ? y - 4
            : y - 6 - R(13 * sin(i * 0.12) + 2 * sin(now * 4 + i * 0.3));
    box(s ? x - 6 + i : x - 9 - i, h - 2, 3, 3, i % 6 < 2 ? z : k);
  }
  for (let i = 0; i < 4; i++) {
    if (sprint) {
      const hip = i < 2 ? -8 : 5;
      const foot = hip + R(7 * sin(now * 24 + i * 2.7)),
        h = y - R(3 * max(0, cos(now * 24 + i * 2.7)));
      for (let j = 0; j < 3; j++) bar(hip + j, y - a, foot + j, h, k);
      box(foot, h, 4, 1, "#ffd392");
      continue;
    }
    if (leap) {
      const front = i >= 2,
        px = front ? 17 : -15,
        py = y + (front ? -17 + i : 0);
      for (let j = 0; j < 3; j++) bar(front ? 5 : -6, y - 7 + j, px, py + j, k);
      box(px - 1, py, 4, 3, "#ffd392");
      continue;
    }
    let j = s || q.pet ? 0 : R(2 * sin(now * 12 + i * 4));
    box(x + (i < 2 ? -7 : 4) + (i % 2) * 4 + j, y - a, 3, a, k);
    box(x + (i < 2 ? -7 : 4) + (i % 2) * 4 + j, y - 1, 4, 1, "#ffd392");
  }
  oval(x - 2, y - a, s ? 7 : 11, 5, k);
  if (s) {
    oval(x - 5, y - 6, 7, 6, k);
    oval(x + 3, y - 11, 5, 8, k);
    box(x + 5, y - 13, 3, 7, lit);
  }
  for (let i = -8; i <= 0; i += 4) box(x + i, y - a - 4, 2, 4, z);
  let u = x + (s ? 5 : 10),
    v = y - a - (s ? 9 : low ? 1 : 4) + (dance ? R(cos(tau * beat) * 2) : 0);
  if (q.pet) v = y - 8 + patBob(q);
  oval(u, v, 6, 5, k);
  for (let i = 0; i < 4; i++) {
    box(u - 5, v - 7 + i, i + 1, 1, k);
    box(u + 4 - i, v - 7 + i, i + 1, 1, k);
  }
  box(u - 1, v - 4, 1, 3, z);
  if (q.pet) box(u, v - 1, 3, 1, ink);
  else box(u + 1, v - 1, 2, 2, ink);
  dot(u + 5, v - 1, ink);
  box(u + 2, v + 2, 5, 2, "#ffdb98");
  dot(u + 5, v + 1, dark);
  box(
    s ? 3 : 6,
    y - a - (s ? 4 : 1),
    s ? 7 : 3,
    s ? 2 : 6,
    friend ? "#c04774" : "#18aea1",
  );
  box(9, y - a + (s ? -2 : 4), 2, 2, "#ffe77a");
  if (groove)
    for (let side of [-1, 1]) {
      bar(3, y - 12, side * 10, y - 19 + R(3 * sin(tau * beat) * side), k);
      box(side * 10, y - 20 + R(3 * sin(tau * beat) * side), 3, 3, "#ffcf96");
    }
  if (q.caught && leap) {
    bar(15, y - 9, 24, y - 12, "#fff8dc");
    box(21, y - 12, 4, 2, "#e4e6f4");
  }
  if (s && !dance && !q.waiting) {
    box(u + 5, v + 5, 3, 6, k);
    box(u + 4, v + 4, 4, 2, "#ffda96");
    if (sin(now * 10) > 0) dot(u + 4, v + 4, "#ff7285");
  }
  c.restore();
}
// Sample the heart by distance along its outline, including the two cusps.
const heart = new Float64Array(1025);
for (let j = 1; j <= 1024; j++) {
  let a = ((j - 0.5) * tau) / 1024;
  heart[j] =
    heart[j - 1] +
    Math.hypot(
      3 * sin(a) ** 2 * cos(a) * 2,
      (13 * sin(a) - 10 * sin(2 * a) - 6 * sin(3 * a) - 4 * sin(4 * a)) / 17,
    );
}
function heartAngle(p) {
  let k = (p - Math.floor(p)) * heart[1024],
    lo = 0,
    hi = 1024;
  while (hi - lo > 1) {
    let mid = (lo + hi) >> 1;
    if (heart[mid] < k) lo = mid;
    else hi = mid;
  }
  return (tau * (lo + (k - heart[lo]) / (heart[hi] - heart[lo]))) / 1024;
}
function target(b, i, m, t) {
  if (m === 10) {
    letterTarget(b, i);
    return;
  }
  let n = birds.length,
    p = i / n,
    f = i / (n - 1),
    d = section % 2 ? -1 : 1,
    a = tau * (p + (d * t) / 16),
    x = cos(a),
    y = sin(a),
    cx = 0.5,
    rx = 0.39,
    ry = 0.38,
    cy = 0.51;
  switch (m) {
    case 0:
      cx = 0.64;
      rx = 0.31;
      break;
    case 1:
      y = sin(a * 2) * 0.82;
      break;
    case 2:
      x = 2 * f - 1;
      y = 0.55 * sin(f * tau * 1.6 - (d * t * pi) / 2);
      break;
    case 3:
      a = heartAngle(p + (d * t) / 16);
      x = sin(a) ** 3;
      y = -(13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 17;
      cy = 0.45;
      break;
    case 4:
      x = (2 * f - 1) * 0.7 + 0.3 * sin((t * pi) / 8);
      y = Math.abs(2 * f - 1) * 1.45 - 0.7;
      break;
    case 5:
      let rad = (0.2 + (0.8 * t) / 16) * Math.sqrt(0.02 + 0.98 * f);
      x = rad * cos(2 * a);
      y = rad * sin(2 * a);
      break;
    case 6:
      x = (i % 2 ? -0.53 : 0.53) + 0.43 * cos(a);
      y = 0.64 * sin(a) * (i % 2 ? -1 : 1);
      break;
    case 7:
      cx = 0.72;
      let rise = (p + t / 16) % 1;
      x = 0.39 * sin(2 * a);
      y = 1 - 2 * rise;
      break;
    case 8:
      cy = 0.48 + 0.23 * sin((t * pi) / 4);
      ry = 0.21;
      break;
    case 9:
      cx = 0.64;
      rx = 0.31;
      break;
  }
  let pulse =
    m === 9
      ? 1
      : 1 +
        0.063 * (1 - (t % 1)) ** 4 +
        0.26 * max(0, 1 - (now - dropTime) * 2);
  b.tx = W * (cx + x * rx * pulse);
  b.ty = Y * (cy + y * ry * pulse);
  if (spanW > W) {
    // Wide opening figure, then a smaller figure high over the second rooftop.
    if (section % 2 === 1 && m !== 9) {
      b.tx = W + (spanW - W) * (0.5 + 0.39 * x * min(pulse, 1.12));
      b.ty = Y * 0.27 + min(125, (Y + skyTop) * 0.31) * y * pulse;
    } else {
      b.tx = spanW * (0.52 + 0.425 * x * pulse);
      if (m === 7) b.tx = spanW * (0.72 + 0.43 * x * pulse);
    }
  }
}
function update(dt) {
  if (demo || (hoverStart !== null && clockBeat - hoverStart >= 32))
    hoverStart = null;
  if (forcedName !== null && clockBeat - forcedName >= 16) {
    forcedName = null;
    section = -1;
    startBeat = demo ? (now - demoStart) * 2 : clockBeat;
  }
  let active =
    forcedName !== null || demo || (cfg.tower ? hoverStart !== null : audible);
  if (
    active !== dance ||
    (active && beat > (demo ? (now - demoStart) * 2 : clockBeat) + 1)
  ) {
    dance = active;
    if (dance && hoverStart === null) bag = [];
    if (!dance) huntAfter = now + 7;
    crumbs.length = 0;
    section = -1;
    startBeat = demo ? (now - demoStart) * 2 : clockBeat;
    birds.forEach((b, i) => {
      b.delay = dance && cfg.tower && lanterns.length ? now : now + i * 0.07;
      if (dance) {
        if (b.mode !== "rest") b.mode = "dance";
      } else b.mode = "wait";
    });
  }
  beat = demo ? (now - demoStart) * 2 : clockBeat;
  let t = max(0, section * 16, beat - startBeat);
  if (dance && section < Math.floor(t / 16)) {
    section = Math.floor(t / 16);
    if (!bag.length || (hoverStart !== null && bag.includes(9))) {
      bag = moves.slice(0, hoverStart !== null ? 9 : 10).map((_, i) => i);
      for (let j = bag.length - 1; j > 0; j--) {
        let k = rand(j + 1);
        [bag[k], bag[j]] = [bag[j], bag[k]];
      }
      if (bag[bag.length - 1] === move) bag.reverse();
    }
    move = forcedName !== null ? 9 : bag.pop();
  }
  if (
    !cfg.tower &&
    !dance &&
    now > nextSolo &&
    now - lap > 9 &&
    now - feeding > 12
  ) {
    let b = birds[rand(birds.length)];
    if (b.mode === "rest") scatter(b);
    nextSolo = now + 4 + r() * 8;
  }
  if (crumbs.length && now - feeding > 2)
    crumbs.length = max(0, 52 - Math.floor((now - feeding - 2) * 7));
  excursion();
  animalStep(dt);
  catStep(dt);
  for (let i = 0; i < birds.length; i++) {
    let b = birds[i],
      old = b.x;
    if (!Number.isFinite(b.x) || !Number.isFinite(b.y)) {
      b.x = b.home.x;
      b.y = b.home.y;
      b.mode = "rest";
    }
    if (dance && now >= b.delay) b.mode = "dance";
    if (b.mode === "wait" && now >= b.delay) home(b);
    if (b.mode === "rest") continue;
    // home() sets a new start time and duration on this very frame.
    const age = now - b.time;
    if (b.mode === "balcony") {
      visitStep(b, age);
      if (age > 4.5) home(b);
      continue;
    }
    if (b.mode === "visit") {
      visitStep(b, age);
      continue;
    }
    if (b.mode === "dance" || b.mode === "lap" || b.mode === "wait") {
      let l = b.mode === "lap";
      target(
        b,
        i,
        l ? 9 : move === 9 ? 10 : move,
        l ? ((now - lap) * 16) / 7 : t % 16,
      );
      let speed = spanW > W && Math.abs(b.tx - b.x) > 135 ? 2.8 : 7;
      let blend = min(1, dt * speed);
      b.x += (b.tx - b.x) * blend;
      b.y += (b.ty - b.y) * blend;
      if (l && age > 7) home(b);
    } else {
      const k = min(1, age / b.duration);
      let h = k * k * (3 - 2 * k);
      b.x = b.sx + (b.tx - b.sx) * h;
      const arc = b.home.type === "folder" ? min(44, Math.hypot(b.tx-b.sx,b.ty-b.sy)*0.25) : 44;
      b.y = b.sy + (b.ty - b.sy) * h - arc * sin(pi * k);
      if (k === 1) {
        if (b.mode === "return") {
          b.x = b.home.x;
          b.y = b.home.y;
          b.mode = "rest";
          continue;
        } else if (b.mode === "solo" || !crumbs.length) home(b);
      }
    }
    let dx = b.x - mouseX,
      dy = b.y - mouseY,
      dist = Math.hypot(dx, dy);
    if (
      dist < 40 &&
      !(dance && move === 9) &&
      b.mode !== "rest" &&
      b.mode !== "feed" &&
      b.mode !== "return"
    ) {
      b.x += dx * dt * 5;
      b.y += dy * dt * 5;
    }
    b.x = max(14, min(spanW - 14, b.x));
    if (b.mode === "return" && b.home.type === "folder") {
      b.y = max((b.x > W ? -skyTop : 0) + 6, b.y);
    } else b.y = max(
      b.x > W + 18 ? 23 - skyTop : 23,
      min(b.mode === "dance" ? Y - 8 : F, b.y),
    );
    if (Math.abs(old - b.x) > 0.25) b.d = Math.sign(b.x - old);
  }
}
function draw(t) {
  // Offscreen pigeon canvases can lose their pixels independently of the city.
  if (now >= nextSpriteCheck) {
    nextSpriteCheck = now + 3;
    const probe = sprites[0]?.getContext("2d");
    if (sprites.length !== 126 || !probe || probe.isContextLost?.() ||
        !probe.getImageData(0, 0, 32, 32).data.some(Boolean)) cache();
  }
  c.clearRect(0, 0, spanW, spanH);
  c.translate(0, skyTop);
  skyObjects(t);
  cityLife(t);
  if (district) residents(t);
  if (spanW > W) lights(t);
  if (dance && move === 9) nameTrails();
  laundry(t);
  for (let i = 0; i < crumbs.length; i++) {
    let p = crumbs[i];
    box(p.x, p.y, 2, 1, "#ffda73");
  }
  for (let j = feathers.length - 1; j >= 0; j--) {
    let p = feathers[j],
      a = t - p.t;
    if (p.y + a * 17 > F || a > 12) feathers.splice(j, 1);
    else box(p.x + sin(4 * a) * 5, p.y + 17 * a, 3, 1, "#ffefe0");
  }
  nestAndGuest();
  if (cat) {
    tabby();
    if (cat.pet) patHand(cat);
    catDetails();
  }
  for (let i = 0; i < birds.length; i++) {
    let b = birds[i];
    let q = t + b.phase,
      feed = b.mode === "feed" && t - b.time >= b.duration,
      rest =
        b.mode === "rest" ||
        feed ||
        ((b.mode === "visit" || b.mode === "balcony") &&
          t - b.time >= b.duration),
      f = 0,
      x = b.x,
      y = b.y;
    if (rest) {
      let a = q % 7;
      f = feed
        ? sin(10 * q) > 0
          ? 2
          : 0
        : a < 0.45
          ? 2
          : a < 1.6
            ? 3
            : a < 3
              ? 1
              : a < 4
                ? 4
                : 0;
      x += R(sin(q * 1.2));
      if (!feed && b.home.type === "wire") y = wireY(x);
      if (!feed && a < 0.12) b.d = sin(q * 0.5) > 0 ? 1 : -1;
    } else {
      let land =
        (b.mode === "return" || b.mode === "feed") &&
        t - b.time > b.duration - 0.36;
      f = land
        ? 17
        : 5 +
          (b.mode === "dance"
            ? R((beat - (demo ? startBeat : 0)) * 12) % 12
            : b.ty >= y && sin(q * 4) > 0.55
              ? 3
              : R(q * 44) % 12);
      y += 3;
    }
    c.setTransform(b.d, 0, 0, 1, R(x), skyTop + R(y));
    const golden = i === goldIndex && now < goldUntil;
    if (golden) {
      oval(0, -6, 11, 8, "#ffdc402c");
      dot(7, -14 + R(2 * sin(now * 5)), "#fff9b8");
    }
    c.imageSmoothingEnabled = false;
    const tight = rest && b.home.type === "folder" && y + (x > W ? skyTop : 0) < 10;
    c.drawImage(sprites[(golden ? 6 : b.color) * 18 + f], ...(tight ? [-6,-8,12,12] : [-10,-14,20,20]));
    if (rest) {
      box(-1, -1, 1, 1, "#ff9b94");
      box(1, -1, 1, 1, "#ff9b94");
    }
    if (visit?.b === b && visit.kind === "Build nest") {
      bar(3, -6, 10, -9, "#7f4228");
      bar(12, -12, 14, -16, lit);
    }
  }
  c.setTransform(1, 0, 0, 1, 0, skyTop);
  air(t);
  c.resetTransform();
  frames++;
}
function sample(m) {
  section = 0;
  beat = 10;
  birds.forEach((b, i) => {
    target(b, i, m, 12);
    b.mode = "dance";
    b.x = b.tx;
    b.y = b.ty;
  });
  draw(1);
}
let pondScene,remoteBeat;
const pondCanvas=document.querySelector("#pond");
function pondBeat(){
 if(demo)return (now-demoStart)*2;
 if(cfg.music&&audible)return clockBeat;
 if(remoteBeat&&now-remoteBeat.time<5)return remoteBeat.value+(now-remoteBeat.time)/remoteBeat.period;
 return null;
}
function tick() {
  if (paused) return;
  let time = performance.now() / 1000,
    dt = min(0.2, time - last);
  last = time;
  now += dt;
  listenFrame(now);
  if(isPond(cfg)){
    if(!pondScene)pondScene=createPond(pondCanvas,spanW,spanH,W,skyTop,H,cfg.wallpaper==="Living pond"?()=>cfg:null);
    pondCanvas.hidden=false;
    pondScene.frame(now,dt,cfg.fishCount,cfg.puffer,pondBeat());
    frames++;
    timer=setTimeout(tick,cfg.eco?75:cfg.save?80:40);
    return;
  }
  update(dt);
  draw(now);
  let flying = !!cat && !cat.waiting && cat.state !== "sit";
  for (let b of birds) if (b.mode !== "rest") flying = true;
  let fps = dance
    ? cfg.save
      ? 20
      : 30
    : flying
      ? cfg.save
        ? 15
        : 24
      : cfg.save
        ? 6
        : 10;
  timer = setTimeout(
    tick,
    max(1, 1000 / fps - (performance.now() - time * 1000)),
  );
}
let timer;
if (window.hamam) {
  hamam.on((type, v) => {
    if (type === "config") {
      if (
        !cfg || cfg.wallpaper!==v.wallpaper||cfg.eco!==v.eco||
        cfg.tower !== v.tower ||
        cfg.count !== v.count ||
        cfg.portrait !== v.portrait ||
        cfg.roof !== v.roof ||
        cfg.floor !== v.floor ||
        JSON.stringify(cfg.layout) !== JSON.stringify(v.layout)
      )
        setup(v);
      cfg = v;
      if(!isPond(v)){
        if(pondCanvas)pondCanvas.hidden=true;
        pondScene=null;remoteBeat=null;
      syncFolders(v);
      recolor(v);
      }
      if (v.demo && !demo) {
        demoStart = now;
        dance = false;
      }
      if (!v.demo && demo && audible && !v.tower) dance = false;
      demo = v.demo;
      if (paused && !v.sleep&&!isPond(v)) cache();
      paused = v.sleep;
      capture(v.music && !paused);
      clearTimeout(timer);
      if (!paused && W) tick();
    } else if(isPond(cfg)){
      if(type==="mouse")pondScene?.mouse(v.x*W/(cfg.layout?.px??innerWidth),skyTop+v.y*H/(cfg.layout?.py??innerHeight),now);
      if(type==="seeds")pondScene?.feed(now);
      if(type==="pondBeat")remoteBeat=v?{...v,time:now}:null;
    } else if (type === "mouse") {
      let x = (v.x * W) / (cfg.layout?.px ?? innerWidth),
        y = (v.y * H) / (cfg.layout?.py ?? innerHeight);
      swipe(x, y);
      curiousPointer(x, y);
      if (
        cat.pet &&
        residentAt(x, y) === cat.pet &&
        Math.abs(x - cat.pet.screenX) <= 5
      ) {
        cat.pet = null;
        mouseX = x;
        mouseY = y;
        return;
      }
      if (catPointer(x, y)) {
        mouseX = x;
        mouseY = y;
        return;
      }
      if (residentAt(x, y)) {
        mouseX = x;
        mouseY = y;
        overTower = false;
        return;
      }
      if (cfg.tower) towerPointer(x, y);
      else if (
        !dance &&
        mouseX !== -500 &&
        Math.hypot(x - mouseX, y - mouseY) > 5
      )
        for (let b of birds) if (Math.hypot(b.x - x, b.y - y) < 31) scatter(b);
      mouseX = x;
      mouseY = y;
    } else if (type === "flight") {
      if (!dance && !demo && cfg?.tower) hoverStart = clockBeat;
    } else if (type === "icons") {
      if (cfg) {
        cfg.iconPoints = v;
        syncFolders(cfg);
      }
    } else if (type === "clock") {
      if (cfg && !paused) recolor(cfg);
    } else if (type === "extra") {
      extra(v);
    } else action(type);
  });
  setInterval(() => {
    if (!paused) hamam.ping(frames, statusText, isPond(cfg)?"":dance ? moves[move] : "",cfg?.music&&audible?{value:clockBeat,period}:null);
  }, 3000);
  window.addEventListener("resize", () => {
    if (cfg && innerWidth && innerHeight) {
      setup(cfg);
      clearTimeout(timer);
      tick();
    }
  });
  window.addEventListener("pagehide",()=>pondScene?.dispose());
  hamam.ready();
}
