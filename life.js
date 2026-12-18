"use strict";
let nextEvent = 18,
  eventIndex = 0,
  visitor = -60,
  goldUntil = -1,
  goldIndex = 0,
  activity = "",
  actStart = -20,
  actEnd = -10,
  visit = null,
  twigCount = 0,
  nextTwig = 0,
  hatch = -1,
  forcedName = null,
  curiousUntil = 0,
  curiousAfter = 0,
  catLabel = 0,
  guest = null;
const playList = [
  "Balloon",
  "Build nest",
  "Cat visitor",
  "Head perch",
  "Fireworks",
  "Visit icon",
  "Feather game",
  "Tail chase",
  "Nap",
  "Golden pigeon",
];
// Letter strokes in a five-unit high grid. The flock is spaced by path length.
const A = [[0,5,2,0],[2,0,4,5],[1,3,3,3]];
const M = [[0,5,0,0],[0,0,2,3],[2,3,4,0],[4,0,4,5]];
const shapes = [[[0,0,0,5],[0,2.5,4,2.5],[4,0,4,5]],A,M,A,M];
const paths = [];
let total = 0;
shapes.forEach((shape, i) => {
  for (const [x, y, u, v] of shape) {
    let len = Math.hypot(u - x, v - y);
    paths.push({ x: i * 6 + x, y, u: i * 6 + u, v, len, start: total });
    total += len;
  }
});
function letterTarget(b, i) {
  let l = (total * (i + 0.25)) / birds.length,
    s = paths.find((p) => p.start + p.len >= l),
    f = (l - s.start) / s.len;
  const unit = min(W / 34, Y / 10);
  b.tx = W * 0.5 + (s.x + (s.u - s.x) * f - 14) * unit;
  b.ty = Y * 0.39 + (s.y + (s.v - s.y) * f - 2.5) * unit;
}
function nameTrails() {
  const a = min(W / 34, Y / 10);
  for (let s of paths) {
    const x = W * 0.5 + (s.x - 14) * a,
      y = Y * 0.39 + (s.y - 2.5) * a,
      u = W * 0.5 + (s.u - 14) * a,
      v = Y * 0.39 + (s.v - 2.5) * a;
    for (let j = -2; j <= 2; j++) bar(x, y + j, u, v + j, "#ffd98736");
    bar(x, y, u, v, "#fff4c8");
  }
}
function returnVisitor() {
  if (visit && visit.b.mode === "visit") home(visit.b);
  visit = null;
}
function trip(kind) {
  if (visit || dance || !birds.length) return;
  const b = birds.find((p) => p.mode === "rest" && p.home.type !== "wire");
  if (!b) return;
  let x = X + 19,
    y = T + 51;
  if (kind === "Visit icon") {
    const list = (cfg.iconPoints || [])
      .filter((p) => !p[2])
      .map(([x, y]) => ({
        x: R((x * W) / cfg.layout.px),
        y: R((y * H) / cfg.layout.py),
      }))
      .filter(
        (p) =>
          p.x > 11 &&
          p.x < spanW - 11 &&
          p.y > (p.x > W ? -skyTop : 0) + 22 &&
          p.y < Y - 21,
      );
    if (!list.length) return;
    const p = list[rand(list.length)];
    x = p.x;
    y = p.y;
  } else if (kind === "Head perch") {
    if (!cat || cat.state === "sprint" || cat.state === "jump") return;
    curiousUntil = 0;
    cat.state = "sit";
    cat.t = now;
    actStart = now;
    activity = kind;
    actEnd = now + 5;
    x = cat.x + 3 * cat.direction;
    y = pavement(cat.x) - 12;
  }
  fly(b, "visit", 1.3, x, y);
  visit = { b, kind, end: now + (kind === "Build nest" ? 2 : 4.7) };
}
function extra(kind) {
  if (
    (dance || cat?.state === "sprint" || cat?.state === "jump" || visit) &&
    ["Nap", "Head perch", "Feather game", "Tail chase", "Visit icon"].includes(
      kind,
    )
  ) {
    pendingLife = kind;
    return;
  }
  if (kind === "HAMAM") {
    returnVisitor();
    forcedName = clockBeat;
    hoverStart = null;
    dance = false;
    return;
  }
  if (kind === "Balloon") balloon = now - 4;
  else if (kind === "Fireworks") rocket = now;
  else if (kind === "Cat visitor") visitor = now;
  else if (kind === "Golden pigeon") {
    goldUntil = now + 38;
    goldIndex = rand(birds.length);
  } else if (kind === "Build nest") {
    twigCount = 0;
    hatch = -1;
    nextTwig = now + 0.01;
    trip(kind);
  } else if (kind === "Head perch" || kind === "Visit icon") trip(kind);
  else if (cat && cat.state !== "jump" && cat.state !== "sprint") {
    activity = kind;
    curiousUntil = 0;
    actStart = now;
    actEnd = now + (kind === "Nap" ? 10 : 5);
  }
}
let pendingLife = "";
function animalStep(dt) {
  if (
    pendingLife &&
    !dance &&
    !visit &&
    cat.state !== "sprint" &&
    cat.state !== "jump"
  ) {
    const job = pendingLife;
    pendingLife = "";
    extra(job);
  }
  if (dance) {
    returnVisitor();
    actEnd = now;
    curiousUntil = 0;
  } else if (cfg.extras) {
    if (now >= nextEvent) {
      const kind = playList[eventIndex++ % playList.length];
      if (kind !== "Golden pigeon" || r() < 0.32) extra(kind);
      nextEvent = now + 21 + 12 * r();
    }
  }
  if (!dance && !visit && nextTwig > 0 && now >= nextTwig && twigCount < 5)
    trip("Build nest");
  if (!visit) return;
  let { b, kind, end } = visit;
  if (b.mode !== "visit") {
    visit = null;
    return;
  }
  if (now >= end) {
    if (kind === "Build nest") {
      twigCount++;
      nextTwig = now + 3;
      if (twigCount === 5) {
        hatch = now + 6;
        nextTwig = 0;
      }
    }
    returnVisitor();
  }
}
function visitStep(b, age) {
  let k = min(1, age / b.duration),
    f = k * k * (3 - 2 * k);
  b.x = b.sx + (b.tx - b.sx) * f;
  b.y = b.sy + (b.ty - b.sy) * f - 44 * sin(pi * k);
}
function interruptLife() {
  if (visit?.kind === "Head perch") returnVisitor();
  actEnd = now;
  curiousUntil = 0;
  curiousAfter = now + 5;
}
function curiousPointer(x, y) {
  if (!cat) return;
  const dx = Math.abs(x - cat.x);
  if (dx < 35 && Math.abs(pavement(cat.x) - 17 - y) < 35) catLabel = now + 1.6;
  if (
    now >= actEnd &&
    !dance &&
    now > curiousAfter &&
    cat.state === "walk" &&
    dx > 35 &&
    dx < 116 &&
    Math.abs(pavement(cat.x) - 17 - y) < 50
  ) {
    curiousUntil = now + 1.45;
    curiousAfter = now + 6;
  }
}
function catLife(q, dt) {
  if (dance || q.state === "sprint" || q.state === "jump") return false;
  if (q.replan && now >= curiousUntil && now >= actEnd) {
    patrol(q.direction, q.x);
    return true;
  }
  if (now < curiousUntil) {
    q.replan = true;
    let d = Math.sign(mouseX - q.x);
    if (Math.abs(mouseX - q.x) > 32) {
      q.direction = d;
      q.x = max(30, min(spanW - 30, q.x + d * dt * 25));
    }

    return true;
  }
  if (now >= actEnd) return false;
  q.waiting = false;
  q.t = now;
  if (activity === "Tail chase") {
    q.direction = sin((now - actStart) * 10) > 0 ? 1 : -1;
    q.replan = true;
  }
  return true;
}
function catDetails() {
  if (!cat) return;
  let x = R(cat.x),
    y = pavement(cat.x) - R(cat.lift),
    d = cat.direction;
  if (now < catLabel) {
    c.save();
    c.fillStyle = "#221932ed";
    c.fillRect(x - 19, y - 33, 38, 15);
    c.font = "bold 11px Segoe UI";
    c.textAlign = "center";
    c.fillStyle = "#ffdea1";
    c.fillText("Miso", x, y - 22);
    c.restore();
  }
  if (!dance && now < actEnd && activity === "Feather game") {
    let a = now - actStart,
      px = x + d * R(catScale * (17 + 4 * sin(8 * a))),
      py = y - R(4 + Math.abs(sin(5 * a)) * 12);
    bar(x + d * 3, y - 3, px - d * 3, py + 3, "#fbaf68");
    bar(px - 3, py + 1, px + 3, py - 2, "#fff3df");
    box(px - 1, py - 2, 3, 3, "#bac8dd");
  }
  if (!dance && now < actEnd && activity === "Nap" && now - actStart < 8) {
    for (let j = 0; j < 2; j++) {
      let v = y - 13 - j * 6 - R((now * 2) % 4);
      box(x + 9 + j * 4, v, 4, 1, "#fff1c4");
      bar(x + 12 + j * 4, v, x + 9 + j * 4, v + 3, "#fff1c4");
      box(x + 9 + j * 4, v + 3, 4, 1, "#fff1c4");
    }
  }
}
function nestAndGuest() {
  if (twigCount) {
    const x = X + 19,
      y = T + 51;
    for (let j = 0; j < twigCount * 3; j++)
      bar(
        x - 9 + (j % 4),
        y - (j % 4),
        x + 9 - (j % 5),
        y - ((j * 3) % 5),
        j % 2 ? "#ffbb6c" : "#a86945",
      );
    if (hatch > 0) {
      if (now < hatch) {
        oval(x - 3, y - 5, 2, 3, "#fff3ca");
        oval(x + 3, y - 5, 2, 3, "#fff3ca");
      } else {
        const age = now - hatch;
        for (let j = 0; j < 2; j++) {
          let scale = 0.625 * min(1, 0.38 + age / 100);
          let px = x + (j ? 1 : -1) * (4 + scale * 5),
            py = y - 2 + R(sin(now * 5 + j));
          if (age > 110) {
            let f = min(1, (age - 110) / 2);
            px += f * ((j ? W * 0.1 : W * 0.91) - px);
            py -= sin(pi * f) * 105 + f * 35;
          }
          if (age < 112)
            c.drawImage(
              sprites[(j + 1) * 18 + (age > 110 ? 5 + (R(now * 30) % 12) : 0)],
              R(px - 16 * scale),
              R(py - 22 * scale),
              R(32 * scale),
              R(32 * scale),
            );
        }
      }
    }
  }
  const age = now - visitor;
  if (age >= 0 && age < 28) {
    let x = spanW + 24 - min(1, age / 7, (28 - age) / 7) * (spanW * 0.24);
    if (!guest) guest = {};
    Object.assign(guest, {
      x,
      direction: age < 21 ? -1 : 1,
      lift: 0,
      state: age > 7 && age < 21 ? "sit" : "walk",
      waiting: false,
    });
    tabby(guest, true);
  }
}
function specialPose(q, y, k, z) {
  if (q !== cat || now >= actEnd || dance) return false;
  const a = now - actStart;
  if (activity === "Nap") {
    const stretch = a >= 8,
      wide = stretch ? 16 : 11;
    oval(-2, y - 5, wide, 5, k);
    oval(stretch ? 11 : 5, y - 6, 5, 5, k);
    box(stretch ? 12 : 6, y - 6, 3, 1, ink);
    box(stretch ? 8 : 2, y - 12, 3, 4, k);
    for (let i = -9; i < 0; i += 4) box(i, y - 9, 2, 4, z);
    box(2, y - 4, stretch ? 20 : 8, 3, "#ffc790");
    box(stretch ? 6 : 1, y - 6, 2, 4, "#25a699");
    bar(-10, y - 4, -18, y - (stretch ? 12 : 2), k);
    return true;
  }
  return false;
}
