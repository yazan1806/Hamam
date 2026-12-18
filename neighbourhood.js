"use strict";
// All levels are expressed in the same pixel coordinates as the main parapet.
let district = false,
  levels = [],
  balconies = [],
  neighbours = [],
  glazing = [],
  nextExcursion = 12;
function planDistrict(settings) {
  district = settings.portrait === "Neighbourhood" && spanW - W >= 180;
  levels = [];
  balconies = [];
  neighbours = [];
  glazing = [];
  if (!district) return;
  const w = spanW - W,
    rise = 4 * min(11, Math.floor(Y / 30)),
    run = R(w * 0.155);
  for (let i = 0; i < 3; i++) {
    const start = W + R(w * (0.065 + i * 0.294));
    levels.push({ start, end: start + run, base: Y + 17 - rise * i, rise });
  }
}
function pavement(x) {
  if (!district || x < W) return Y + 17;
  let y = Y + 17;
  for (const s of levels) {
    if (x < s.start) break;
    const steps = min(
      s.rise / 4,
      Math.floor(((x - s.start) * s.rise) / 4 / (s.end - s.start)) + 1,
    );
    y -= 4 * steps;
  }
  return y;
}
function districtPaint() {
  const bottom = spanH - skyTop,
    night = nightLevel > 0.45;
  const shade = "#261d38",
    brass = "#ffad5c",
    teal = "#276063";
  const stucco = night
    ? ["#713b51", "#4c415f", "#8a494a", "#3f5265"]
    : ["#c86550", "#97606a", "#dc8a55", "#548381"];
  function pot(x, y) {
    box(x - 3, y - 5, 7, 5, "#af4b38");
    box(x - 4, y - 6, 9, 2, brass);
    for (let j = -2; j <= 2; j++)
      bar(
        x,
        y - 6,
        x + j * 3,
        y - 13 + Math.abs(j) * 2,
        j % 2 ? "#4ba178" : "#267068",
      );
    dot(x - 2, y - 11, "#ff6e79");
    dot(x + 4, y - 10, "#ffe67f");
  }
  function rail(x, y, w) {
    box(x, y - 10, w, 2, shade);
    box(x, y - 10, w, 1, "#e99b67");
    for (let i = 0; i < w; i += 5) box(x + i, y - 9, 1, 10, ink);
  }
  function windowAt(x, y, w, on) {
    let a = R(w / 2),
      k = on ? "#ffbc5f" : "#34405d";
    oval(x, y - 13, a + 2, 8, shade);
    box(x - a - 2, y - 13, w + 5, 16, shade);
    oval(x, y - 13, a, 6, k);
    box(x - a, y - 13, w + 1, 13, k);
    if (on) {
      box(x - a + 2, y - 12, 3, 11, "#ffe497");
      glazing.push({ x, y });
    }
    box(x, y - 19, 1, 20, dark);
    box(x - a, y - 13, w, 1, dark);
    for (let d of [-1, 1]) {
      let u = x + d * (a + 4) - 1;
      box(u, y - 14, 4, 15, teal);
      for (let i = 0; i < 5; i++) box(u, y - 13 + i * 3, 3, 1, "#183f4b");
    }
    box(x - a - 3, y + 1, w + 7, 2, edge);
  }
  function balcony(x, y, w) {
    box(x, y, w, 4, shade);
    box(x, y, w, 1, brass);
    for (let j = 5; j < w - 2; j += 13)
      bar(x + j, y + 4, x + j + 4, y + 8, ink);
    balconies.push({ x, y, w });
    pot(x + w - 6, y);
  }
  function facade(l, r, y, k, back) {
    let w = r - l,
      m = R((l + r) / 2);
    box(l, y, w, bottom - y, stucco[k]);
    box(l, y, 3, bottom - y, "#dc7953");
    box(r - 6, y, 6, bottom - y, "#361c385c");
    box(l - 2, y - 1, w + 4, 5, ink);
    box(l - 2, y - 1, w + 4, 2, brass);
    box(l, y + 4, w, 3, "#301c385c");
    for (let j = 0; j < 20; j++) {
      let u = l + 4 + ((j * 19) % (w - 14)),
        v = y + 7 + ((j * 17) % max(12, bottom - y - 8));
      box(u, v, 6, 1, "#ffd29328");
    }
    for (let floor = 0; y + floor * 41 + 25 < bottom - 24; floor++) {
      let v = y + floor * 41 + 29;
      if (!back && v > F - 4) break;
      if (back && floor > 0) break;
      if (w > 58) {
        windowAt(m - 14, v, 12, (floor + k) % 3 !== 0);
        windowAt(m + 14, v, 12, (floor + k) % 3 !== 2);
      } else windowAt(m, v, 12, true);
      if ((k + floor) % 2 === 0 || back) {
        const width = min(47, w - 6),
          x = m - R(width / 2);
        if (back) {
          box(x, v + 3, width, 3, shade);
          rail(x, v + 3, width);
          pot(x + 5, v + 3);
        } else balcony(x, v + 3, width);
      }
    }
  }
  c.save();
  c.beginPath();
  c.rect(W, -skyTop, spanW - W, spanH);
  c.clip();
  // Smaller homes and roof gardens behind the stairway.
  for (let i = 0; i < 3; i++) {
    const s = levels[i],
      l = s.end - 19,
      r = (levels[i + 1]?.start ?? spanW) - 4;
    const y = s.base - s.rise - 47 - (i === 1 ? 10 : 0);
    facade(l, r, y, (i + 2) % 4, true);
    pot(r - 11, y - 1);
    const cx = l + 13;
    if (i === 1) {
      box(cx - 5, y - 21, 13, 20, teal);
      box(cx - 6, y - 22, 15, 3, dark);
      box(cx - 6, y - 12, 15, 2, dark);
      box(cx - 5, y - 20, 2, 18, "#449088");
    } else {
      box(cx, y - 10, 2, 10, ink);
      for (let a = -8; a <= 8; a++)
        box(cx + a, y - 12 + a * 0.54, 1, 2 + (64 - a * a) * 0.06, shade);
      bar(cx, y - 10, cx + 5, y - 18, ink);
      dot(cx + 5, y - 18, brass);
    }
    if (i === 0)
      neighbours.push({
        x: r - 19,
        y: y - 1,
        range: 5,
        coat: "#ffbe68",
        role: "wave",
      });
  }
  // The front buildings share their stair profile with the cat.
  for (let i = 0; i < 3; i++) {
    const s = levels[i],
      l = s.end,
      r = levels[i + 1]?.start ?? spanW,
      y = s.base - s.rise;
    facade(l, r, y, i, false);
    const width = (levels[i + 1]?.start ?? spanW) - l;
    pot(l + 5, y - 1);
    neighbours.push({
      terrace: true,
      x: l + R(width * 0.55),
      y: y - 1,
      range: max(3, R(width * 0.32)),
      coat: ["#58d3bf", "#f27b76", "#ffd67f"][i],
      role: i === 1 ? "wave" : "walk",
    });
  }
  for (const s of levels) {
    for (let x = s.start; x < s.end; x++) {
      const y = pavement(x);
      box(x, y, 1, bottom - y, "#442c43");
      box(x, y, 1, 2, brass);
      box(x, y + 3, 1, 6, "#995346");
      if ((x - s.start) % 6 === 0) box(x, y - 13, 1, 13, ink);
      const u = s.base - ((x - s.start) / (s.end - s.start)) * s.rise;
      box(x, u - 16, 1, 2, dark);
      dot(x, u - 16, edge);
      if ((x - s.start) % 10 < 6) box(x, y + 13, 1, 1, wood);
    }
    const center = R((s.start + s.end) / 2);
    for (let v = s.base + 18; v < F - 7; v += 41) {
      windowAt(center, v, 12, v % 3 !== 0);
      box(center - 10, v + 3, 21, 2, ink);
      pot(center + 7, v + 3);
      for (let n = 0; n < 4; n++)
        box(s.start + 3 + (n % 2) * 4, v + 6 + n * 3, 6, 1, "#613a50");
    }
    box(s.start - 1, s.base - 18, 2, 18, ink);
    oval(s.start, s.base - 20, 2, 3, lit);
  }
  for (let i = 0; i < balconies.length; i += 2) {
    const b = balconies[i];
    neighbours.push({
      x: b.x + 12,
      y: b.y,
      range: 3,
      coat: i % 4 ? "#f99e6c" : "#91c7fa",
      role: "wave",
    });
  }
  // A row of shops under striped canvas awnings.
  const street = F + 20;
  if (bottom > street + 7) {
    box(W, street, spanW - W, bottom - street, "#35263e");
    box(W, street, spanW - W, 2, edge);
    for (let x = W + 11, i = 0; x < spanW - 18; x += 48, i++) {
      box(x, street - 23, 39, 23, shade);
      for (let j = 0; j < 3; j++) {
        box(
          x + 3 + j * 12,
          street - 18,
          9,
          16,
          j === 1 ? "#7a4144" : "#ed9654",
        );
        box(x + 4 + j * 12, street - 15, 7, 1, ink);
        box(x + 4 + j * 12, street - 9, 7, 2, ink);
        box(x + 6 + j * 12, street - 6, 2, 4, lit);
      }
      for (let j = 0; j < 8; j++) {
        const k = j % 2 ? "#ffd397" : i % 2 ? "#278181" : "#cb4651";
        box(x + j * 5, street - 25, 5, 6, k);
        oval(x + j * 5 + 2, street - 19, 2, 2, k);
      }
      if (i % 2 === 0) pot(x + 37, street);
    }
    neighbours.push({
      x: W + (spanW - W) * 0.49,
      y: street,
      range: (spanW - W) * 0.37,
      coat: "#73ccc5",
      role: "walk",
    });
  }
  c.restore();
}
function residentAt(x, y) {
  if (!district || x < W) return null;
  let best = null,
    dist = Infinity;
  for (const p of neighbours) {
    const dx = x - (p.screenX ?? p.x),
      dy = y - p.y + 9;
    if (Math.abs(dx) > 9 || Math.abs(dy) > 12) continue;
    const score = dx * dx + dy * dy;
    if (score < dist) {
      best = p;
      dist = score;
    }
  }
  return best;
}
// Both actors share a clock and contact point. Only people standing on
// the cat's current terrace can reach him.
function petStep(q) {
  if (
    !district ||
    dance ||
    q.waiting ||
    now < huntAfter ||
    now < actEnd ||
    now < curiousUntil ||
    (q.state !== "walk" && q.state !== "creep")
  ) {
    q.pet = null;
    return false;
  }
  if (q.pet) {
    if (
      !neighbours.includes(q.pet) ||
      q.pet.greeting ||
      now - q.petStart >= 2.1
    ) {
      q.pet = null;
      return false;
    }
    return true;
  }
  if (q.x < W || now < q.nextPet) return false;
  for (const p of neighbours) {
    if (!p.terrace || p.greeting || now < p.nextPat || p.screenX === undefined)
      continue;
    const gap = (p.screenX - q.x) * q.direction;
    if (gap < 8 || gap > 14 || Math.abs(p.y + 1 - pavement(q.x)) > 4) continue;
    q.pet = p;
    q.petStart = now;
    q.nextPet = now + 5;
    p.nextPat = now + 16;
    return true;
  }
  return false;
}
function patBob(q) {
  return R(1.5 * sin((now - q.petStart) * tau * 1.5));
}
function patHand(q) {
  const p = q.pet,
    d = q.direction,
    age = now - q.petStart;
  const reach = min(1, age * 5, (2.1 - age) * 5);
  const x = p.screenX,
    y = p.y;
  const head = R(q.x) + d * R(catScale * (10 + R(2 * sin(age * tau * 1.5))));
  const hx = R(x - 4 * d + (head - x + 4 * d) * reach);
  const hy = R(y - 6 + (pavement(q.x) + catScale * (-13 + patBob(q)) - y + 6) * reach);
  for (let j = 0; j < 2; j++) {
    bar(x - 2 * d, y - 9 + j, x - 5 * d, y - 10 + j, p.coat);
    bar(x - 5 * d, y - 10 + j, hx, hy + j, "#ffd29a");
  }
  box(hx - 1, hy - 1, 4, 2, "#ffe1a0");
  if (age > 0.25 && age < 1.96) {
    const h = y - 21 - R(age * 5),
      u = R(q.x) + d * 7;
    box(u - 3, h, 2, 2, "#ff6384");
    box(u + 1, h, 2, 2, "#ff6384");
    for (let j = 0; j < 4; j++)
      box(u - 3 + j, h + 1 + j, 7 - j * 2, 1, "#ff6384");
    dot(u - 2, h, "#fff0c1");
  }
}
function residents(t) {
  const hovered = residentAt(mouseX, mouseY);
  for (let i = 0; i < glazing.length; i++) {
    const p = glazing[i];
    if (sin(t * 0.4 + i * 8) > 0.64) box(p.x + 2, p.y - 11, 4, 9, "#fff4aa85");
  }
  for (let i = 0; i < neighbours.length; i++) {
    const p = neighbours[i];
    if (hovered === p) {
      if (!p.greeting) {
        p.since = t;
        p.side = mouseX < (p.screenX ?? p.x) ? -1 : 1;
      }
      p.until = t + 0.45;
    }
    p.greeting = t < (p.until ?? -1);
    // Pause the person's own walking clock so they resume on the same step.
    const petting = cat?.pet === p;
    if (p.greeting || petting)
      p.paused = (p.paused ?? 0) + max(0, t - (p.last ?? t));
    p.last = t;
    const a =
      (t - (p.paused ?? 0)) * (i === neighbours.length - 1 ? 0.18 : 0.67) +
      i * 2.7;
    const x = (p.screenX = R(p.x + p.range * sin(a))),
      y = p.y,
      d = petting ? -cat.direction : p.greeting ? p.side : cos(a) > 0 ? 1 : -1;
    const stride =
      petting || p.greeting || p.role === "wave" ? 0 : R(2 * sin(t * 9 + i));
    for (let s of [-1, 1]) bar(x + s, y - 5, x + s * (1 + stride), y - 1, ink);
    box(x - 3, y - 11, 7, 7, p.coat);
    box(x - 3, y - 6, 7, 2, "#29163555");
    box(x - 2, y - 16, 5, 5, "#d18a5c");
    box(x - 3, y - 17, 7, 2, ink);
    box(x - 2 * d - 1, y - 16, 2, 4, ink);
    dot(x + d, y - 14, ink);
    if (i % 3 === 0) box(x - 3, y - 18, 7, 2, "#ffe1a0");
    if (p.greeting) {
      const age = t - p.since,
        swing = sin(age * 12);
      const handX = x + d * (6 + R(3 * swing)),
        handY = y - 18 + R(2 * swing * swing);
      for (let j = 0; j < 2; j++) {
        bar(x + 2 * d, y - 10 + j, x + 6 * d, y - 12 + j, p.coat);
        bar(x + 6 * d, y - 12 + j, handX, handY + j, p.coat);
      }
      box(handX - 1, handY - 1, 3, 3, "#ffe2ae");
      dot(x - d, y - 14, ink);
      if (age < 1.6) {
        const h = y - 25 - R(5 * age);
        box(x - 3, h, 2, 2, "#ff6587");
        box(x + 1, h, 2, 2, "#ff6587");
        for (let j = 0; j < 4; j++)
          box(x - 3 + j, h + 1 + j, 7 - 2 * j, 1, "#ff6587");
        dot(x - 2, h, "#ffd2cd");
      }
    } else {
      if (petting) continue;
      bar(x + 2 * d, y - 10, x + 5 * d, y - 6, p.coat);
      dot(x + 5 * d, y - 6, "#ffd097");
    }
  }
  for (let b of balconies) {
    box(b.x, b.y - 8, b.w, 1, ink);
    for (let i = 0; i < b.w; i += 5) box(b.x + i, b.y - 8, 1, 8, ink);
  }
}
function excursion() {
  if (
    !district ||
    dance ||
    now < huntAfter ||
    now < nextExcursion ||
    crumbs.length
  )
    return;
  nextExcursion = now + 7 + r() * 8;
  const choices = birds.filter(
    (p) =>
      p.home.type === "wire" && p.mode === "rest" && Math.abs(p.x - cat.x) > 50,
  );
  const b = choices[rand(choices.length)];
  if (!b || !balconies.length) return;
  const dest = balconies[rand(balconies.length)];
  fly(b, "balcony", 1.9, dest.x + dest.w - 16, dest.y - 8);
}
