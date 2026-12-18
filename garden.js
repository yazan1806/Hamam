"use strict";
function gardenLife({
  g,
  w,
  h,
  split,
  top,
  depth,
  sections,
  disk,
  rect,
  ripple,
  config,
}) {
  const { sin, cos, hypot, PI, round } = Math,
    T = 2 * PI;
  const enabled = (k) => config()[k] !== false;
  const key = "garden-1-" + (config().pondId ?? "main");
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(key)) || {};
  } catch {}
  const salt = saved.salt ?? Math.floor(Math.random() * 10000);
  const names =
    "Sora Miso Hana Nori Aki Yuki Riku Umi Mochi Ren Kumo Kai Sakura Pearl Luma Rumi Hoshi Chai Taro Nico Jun Coral Iris Yuzu".split(
      " ",
    );
  const moods = ["Curious", "Shy", "Playful", "Lazy"];
  const records = names.map(
    (name, i) =>
      saved.fish?.[i] ?? {
        name: names[(salt + i) % 24],
        mood: (salt + i) % 4,
        bond: 0,
        meals: 0,
        born: Date.now(),
      },
  );
  let dirty = !saved.fish,
    lastSave = -10;
  function store() {
    if (!dirty || !enabled("memory")) return;
    try {
      localStorage.setItem(key, JSON.stringify({ salt, fish: records }));
      dirty = false;
    } catch {}
  }
  function eat(f) {
    if (!enabled("memory")) return;
    const rec = records[f.i];
    rec.meals++;
    rec.fed = Date.now();
    rec.bond = Math.min(100, rec.bond + 6);
    dirty = true;
    store();
  }
  let path = [],
    panic = -1,
    circle = -1,
    lead = -1,
    center,
    spin = 1;
  function motion(x, y, t) {
    if (!enabled("gestures")) return;
    const p = path.at(-1);
    if (!p || hypot(x - p.x, y - p.y) > 7) ripple(x, y, t);
    path = path.filter((v) => t - v.t < 2.8);
    path.push({ x, y, t });
    if (path.length < 5) return;
    let dx = 0,
      dy = 0,
      angle = 0,
      reverse = 0,
      length = 0;
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i],
        u = b.x - a.x,
        v = b.y - a.y,
        d = hypot(u, v);
      if (d < 3) continue;
      if (dx || dy) {
        const turn = Math.atan2(dx * v - dy * u, dx * u + dy * v);
        if (Math.abs(turn) > 2.45 && t - b.t < 1 && d > 14) reverse++;
        angle += turn;
      }
      dx = u;
      dy = v;
      length += d;
    }
    if (reverse >= 3) {
      panic = t + 2;
      circle = lead = -1;
      path = [];
    } else if (
      Math.abs(angle) > 4.8 &&
      length > 75 &&
      hypot(path[0].x - x, path[0].y - y) < length * 0.32
    ) {
      center = {
        x: path.reduce((n, a) => n + a.x, 0) / path.length,
        y: path.reduce((n, a) => n + a.y, 0) / path.length,
      };
      circle = t + 6;
      spin = Math.sign(angle);
      path = [];
    } else if (length > 40) lead = t + 4;
  }
  let letters = [],
    lastName;
  function formation(f, n, t, beat) {
    const mode = Math.floor(beat / 16) % 4,
      i = f.i,
      q = i / n,
      a = T * q,
      phase = beat * 0.22;
    const cx = w / 2,
      cy = top + depth / 2;
    if (mode === 0 && enabled("hearts"))
      return [
        cx + w * 0.32 * sin(a) ** 3,
        cy -
          depth *
            0.019 *
            (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)),
      ];
    if (mode === 1 && enabled("spirals"))
      return [
        cx + w * (0.06 + 0.34 * q) * cos(2 * a + phase),
        cy + depth * (0.06 + 0.34 * q) * sin(2 * a + phase),
      ];
    if (mode === 2 && enabled("waves"))
      return [w * (0.1 + 0.8 * q), cy + depth * 0.28 * sin(a * 2 + phase)];
    if (mode !== 3 || !enabled("letters")) return null;
    const word = config().danceWord || "HAMAM";
    if (lastName !== word) {
      const tile = document.createElement("canvas");
      tile.width = 80;
      tile.height = 16;
      const ctx = tile.getContext("2d");
      ctx.font = "bold 11px sans-serif";
      ctx.fillText(word, 1, 12, 78);
      const data = ctx.getImageData(0, 0, 80, 16).data;
      letters = [];
      for (let x = 0; x < 80; x++)
        for (let y = 0; y < 16; y++)
          if (data[(y * 80 + x) * 4 + 3] > 120) letters.push([x, y]);
      lastName = word;
    }
    if (!letters.length) return null;
    const width = letters.at(-1)[0] + 1,
      s = Math.min((w * 0.8) / width, (depth * 0.7) / 14);
    const [x, y] = letters[Math.floor(q * letters.length)];
    return [cx + (x - width / 2) * s, cy + (y - 8) * s];
  }
  function steer(f, school, p, t, dt, beat) {
    const rec = records[f.i],
      m = enabled("personalities") ? rec.mood : 0;
    const bond = enabled("memory") ? rec.bond : 0;
    const baby = enabled("babies") && f.i % 5 === 4;
    const growth = enabled("memory")
      ? Math.min(0.4, rec.meals * 0.025 + (Date.now() - rec.born) / 864000000)
      : 0;
    f.size = (baby ? 0.54 : 0.9 + (f.i % 3) * 0.1) + Math.max(0, growth);
    f.coat = bond >= 75 ? 9 : bond >= 40 ? 4 : f.i;
    let x,
      y,
      s = 32;
    const d = p ? hypot(p.x - f.x, p.y - f.y) : Infinity;
    if (p && d < 44 && enabled("memory") && p.still && bond < 100) {
      rec.bond = Math.min(100, bond + dt * 0.45);
      dirty = true;
    }
    if (p && enabled("gestures") && panic > t)
      return [Math.atan2(f.y - p.y, f.x - p.x), 85, 6];
    if (enabled("gestures") && circle > t) {
      x = center.x + 58 * cos(t * spin * 2 + (f.i * T) / school.length);
      y = center.y + 58 * sin(t * spin * 2 + (f.i * T) / school.length);
      s = 115;
    } else if (
      p &&
      enabled("gestures") &&
      (lead > t || (p.still && t - p.t < 16 && (d < 135 + bond || m === 0)))
    ) {
      const a = (f.i * T) / school.length + (m === 2 ? t * 2 : t * 0.35),
        r = m === 1 ? 73 - bond * 0.45 : 24 + (f.i % 3) * 9;
      x = p.x + cos(a) * r;
      y = p.y + sin(a) * r;
      s = lead > t ? 115 : 42;
    } else if (beat !== null) return null;
    else if (
      baby ||
      (enabled("schools") &&
        f.i % 5 &&
        sin(t * 0.19 + Math.floor(f.i / 5)) > -0.3)
    ) {
      const parent = school[f.i - (f.i % 5)];
      x = parent.x - 35 * cos(parent.angle) + sin(f.i * 2) * 22;
      y = parent.y - 35 * sin(parent.angle) + cos(f.i * 2) * 22;
      s = 46;
    } else if (enabled("schools") && w > split && f.i % 5 === 0) {
      x = split + Math.min(w - split, split) * 0.65 * sin(t * 0.09 + f.i);
      y = top + depth * (0.5 + 0.32 * cos(t * 0.13 + f.i));
      s = 24;
    } else if (enabled("personalities"))
      return [
        f.angle + sin(t * 0.8 + f.i) * 0.6,
        [19, 14, 26 + 12 * sin(t * 3), 8][m],
        1.4,
      ];
    else return null;
    if (x < split !== f.x < split) {
      y = Math.max(top + 36, Math.min(top + depth - 36, y));
      if (f.y < top || f.y > top + depth) x = split + 40;
    }
    return [
      Math.atan2(y - f.y, x - f.x),
      Math.min(s, hypot(y - f.y, x - f.x) * 2),
      4,
    ];
  }
  const cyan = "#c6fff7",
    deep = "#103f55",
    leaf = "#71af57",
    rose = "#ff96af";
  function rock(x, y, r) {
    disk(x + 3, y + 4, r, "#093a4855");
    disk(x, y, r, "#28515c");
    disk(x - 1, y - 2, r * 0.89, "#527677");
    disk(x - 2, y - 3, r * 0.72, "#729188");
    rect(x - r * 0.5, y - r * 0.6, round(r * 0.75), 2, "#b3bfa0");
    disk(x - r * 0.5, y - r * 0.44, r * 0.33, "#478758");
    disk(x - r * 0.5, y - r * 0.6, r * 0.24, "#96c65b");
  }
  function bottom(t) {
    for (const [x, y, a, b] of sections) {
      const vertical = b > a;
      if (vertical) {
        const shade = g.createLinearGradient(x, y, x + a * 0.42, y + b * 0.75);
        shade.addColorStop(0, "#003b69ad");
        shade.addColorStop(1, "#06466b55");
        for (let k = 0; k < a; k += 4) {
          g.globalAlpha = x ? Math.min(1, k / (a * 0.34)) : 1;
          rect(x + k, y, 4, b, shade);
        }
        g.globalAlpha = 1;
      }
      if (enabled("stones"))
        for (let j = 0; j < 20; j++) {
          const u = x + a * (0.04 + 0.095 * sin(j * 1.9) + 0.09),
            v = y + b * (0.21 + 0.08 * cos(j * 1.7));
          rock(u, v, 4 + (j % 9));
        }
      if (enabled("snails")) {
        const u = x + a * 0.13 + sin(t * 0.15) * 9,
          v = y + b * 0.21;
        rect(u - 5, v, 12, 3, "#45434a");
        disk(u, v - 2, 4, "#ba6b42");
        disk(u, v - 2, 2, "#faca71");
        disk(u, v - 2, 1, "#754232");
        rect(u + 6, v - 3, 1, 4, deep);
      }
    }
  }
  let lastClock = -100,
    previousConfig;
  function skyClockChanged() {
    const changed = previousConfig !== config();
    previousConfig = config();
    return changed;
  }
  function surface(t, p, beat, school) {
    if (t - lastClock > 5 || skyClockChanged()) {
      skyClock(config());
      lastClock = t;
    }
    if (t - lastSave > 8) {
      lastSave = t;
      store();
    }
    if (
      beat !== null &&
      Math.floor(beat / 16) % 4 === 3 &&
      enabled("letters") &&
      letters.length
    ) {
      const width = letters.at(-1)[0] + 1,
        s = Math.min((w * 0.8) / width, (depth * 0.7) / 14);
      for (const [x, y] of letters)
        rect(
          w / 2 + (x - width / 2) * s,
          top + depth / 2 + (y - 8) * s,
          Math.max(1, round(s * 0.65)),
          Math.max(1, round(s * 0.65)),
          "#affff66e",
        );
    }
    const pulse = beat === null ? 0 : (1 + cos(beat * T)) / 2;
    for (const [x, y, a, b] of sections) {
      const vertical = b > a;
      if (enabled("waterfall") && vertical) {
        const mid = x + a * 0.54;
        for (let i = 0; i < 16; i++)
          rock(mid + (i - 8) * 9, y + 8 + sin(i) * 5, 10 + (i % 6));
        for (let i = 0; i < 30; i++) {
          const u = mid + i * 3 - 45,
            v = y + 62 + 5 * sin(i + t * 2);
          rect(
            u,
            y,
            3,
            round(v - y),
            ["#3387a8", "#7bdde2", "#bae8ed", "#55aec6"][i % 4],
          );
          rect(u, y + ((t * 55 + i * 23) % 52), 2, 9, cyan);
          disk(u, v, 4 + (i % 4), "#dcfff6ba");
        }
        for (let i = 0; i < 6; i++)
          rect(mid - 54 + i * 18, y + 76 + sin(i + t * 3) * 4, 9, 1, cyan);
        for (let i = 0; i < 4; i++) {
          const u = x + a - 9 - i * 8;
          rect(u, y, 5, 95 - i * 13, "#337657");
          rect(u + 1, y, 2, 95 - i * 13, "#91bd56");
          for (let j = 0; j < 4; j++) {
            rect(u - 1, y + 19 * j, 7, 2, deep);
            for (let k = 0; k < 14; k++)
              rect(u - k, y + 19 * j + k * 0.55, 3, 2, leaf);
          }
        }
      }
      if (enabled("bridge") && vertical) {
        for (let i = 0; i < a; i += 9) {
          const v = y + b * 0.73 - 14 * sin((PI * i) / a);
          rect(x + i, v + 6, 10, 36, "#08304366");
          rect(x + i, v, 9, 32, "#743d31");
          rect(x + i, v, 8, 29, i % 2 ? "#cd7943" : "#e09851");
          rect(x + i, v + 1, 7, 2, "#ffcb7c");
          for (let k of [-5, 24]) {
            rect(x + i, v + k, 10, 3, "#782e26");
            rect(x + i, v + k, 10, 1, "#ff7841");
            if (i % 45 === 0) {
              rect(x + i, v + k - 6, 5, 11, "#582837");
              rect(x + i - 1, v + k - 7, 7, 3, "#ffc451");
            }
          }
        }
      }
      const u = x + a * 0.12,
        v = y + b * 0.74;
      if (enabled("frogs")) {
        const phase = t % 9,
          q = Math.min(1, phase, 9 - phase),
          fx = u + a * 0.07 * q,
          fy = v + b * 0.07 * q - 24 * sin(q * PI);
        disk(fx, fy, 6, "#275e43");
        disk(fx, fy - 1, 5, "#99d951");
        for (const k of [-1, 1]) {
          disk(fx + 3 * k, fy - 4, 2, cyan);
          disk(fx + 3 * k, fy - 4, 1, deep);
          disk(fx + 5 * k, fy + 2, 2, leaf);
        }
      }
      if (enabled("dragonflies")) {
        const q = Math.max(0, sin(t * 0.45)),
          fx = u + q * a * (0.35 + 0.2 * sin(t)),
          fy = v - 6 - q * b * (0.35 + 0.15 * cos(t));
        for (const k of [-1, 1])
          for (let i = 0; i < 8; i++)
            rect(fx + k * i, fy + i * sin(t * 32) * 0.5, 2, 3, "#edffffbc");
        rect(fx, fy - 2, 2, 11, "#193952");
        rect(fx, fy, 2, 4, "#53e1ff");
      }
      if (enabled("turtles")) {
        const fx = x + a * (0.55 + 0.28 * cos(t * 0.12)),
          fy = y + b * (0.65 + 0.14 * sin(t * 0.21));
        g.globalAlpha = 0.22 + 0.78 * Math.max(0, sin(t * 0.3));
        for (let k of [-1, 1])
          for (let j of [-1, 1])
            disk(fx + k * 9, fy + j * 7 + sin(t * 3) * 2, 3, leaf);
        disk(fx, fy - 12, 4, leaf);
        disk(fx, fy, 11, "#305343");
        disk(fx, fy, 9, "#94bf69");
        for (let i = 0; i < 6; i++)
          disk(
            fx + 6 * cos((i * T) / 6),
            fy + 6 * sin((i * T) / 6),
            3,
            "#508257",
          );
        disk(fx, fy, 3, "#38765b");
        g.globalAlpha = 1;
      }
      if (enabled("crab")) {
        const fx = x + a * 0.13,
          fy = y + b * 0.21 + 19;
        if (!p || hypot(p.x - fx, p.y - fy) > 52) {
          for (let k of [-1, 1]) {
            for (let i = 0; i < 3; i++)
              rect(fx + k * 7 - 2, fy + i * 2, 5, 1, "#a34133");
            disk(fx + k * 8, fy - 4 + sin(t * 5), 3, "#ff6342");
            disk(fx + 3 * k, fy - 3, 2, deep);
          }
          disk(fx, fy, 5, "#ff8146");
        }
      }
      if (enabled("seasons")) {
        const month = new Date().getMonth();
        for (let i = 0; i < 12; i++) {
          const fx = x + ((t * 6 + i * 83) % a),
            fy = y + ((t * 3 + i * 97) % b) + sin(t + i) * 4;
          disk(
            fx,
            fy,
            2,
            month >= 8 && month < 11
              ? "#ff8b38"
              : month >= 2 && month < 5
                ? "#ffb9cf"
                : month >= 5 && month < 8
                  ? "#add755"
                  : cyan,
          );
          rect(fx - 2, fy, 4, 1, "#fffada");
        }
      }
      if (enabled("rain") && ["Rain", "Storm"].includes(weather))
        for (let i = 0; i < 24; i++) {
          const z = t * 1.3 + i * 0.37,
            j = Math.floor(z),
            fx = x + ((i * 83 + j * 77) % a),
            fy = y + ((i * 119 + j * 41) % b);
          g.globalAlpha = 1 - (z % 1);
          for (let k = 0; k < 32; k++)
            rect(
              fx + cos((k * T) / 32) * (z % 1) * 14,
              fy + sin((k * T) / 32) * (z % 1) * 9,
              1,
              1,
              cyan,
            );
          g.globalAlpha = 1;
        }
      if (enabled("golden") && t % 300 < 14) {
        const fx = x + (a * (t % 300)) / 14,
          fy = y + b * 0.42 + sin(t) * 18;
        for (let i = 0; i < 22; i++)
          disk(
            fx - i,
            fy + sin(i * 0.28 + t * 4) * i * 0.18,
            i < 12 ? 5 : 2,
            "#ffbb21",
          );
        disk(fx - 2, fy - 2, 1, deep);
        for (let i = 0; i < 6; i++)
          rect(fx + sin(t + i) * 18, fy + cos(t + i) * 14, 2, 2, "#fff9a1");
      }
      if (enabled("lights") && pulse) {
        g.globalAlpha = pulse * 0.32;
        disk(u - 4, v - 3, 14, rose);
        disk(x + a * 0.91 - 4, y + b * 0.13 - 3, 14, rose);
        g.globalAlpha = 1;
      }
    }
    if (enabled("dayCycle")) {
      g.globalAlpha = 0.43 * nightLevel;
      rect(0, 0, w, h, "#101345");
      g.globalAlpha = Math.max(0, 1 - dayLight - nightLevel) * 0.28;
      rect(0, 0, w, h, dawn ? "#ffa789" : "#fa7356");
      g.globalAlpha = 1;
    }
    if (enabled("glow") && nightLevel > 0.4) {
      for (let i = 0; i < 95; i++)
        rect(
          (i * 179 + t * 2) % w,
          (i * 133 + sin(t + i) * 6 + h) % h,
          2,
          1,
          cyan,
        );
      for (let i = 0; i < 4; i++) {
        const x = w * (0.12 + i * 0.22),
          y = top + depth * (0.55 + 0.17 * sin(t * 0.35 + i));
        for (let j = 0; j < 5; j++)
          for (let k = 0; k < 17; k++)
            rect(
              x + j * 4 - 8 + sin(t * 3 + k * 0.32) * 2,
              y + k,
              1,
              1,
              "#fabaffaa",
            );
        disk(x, y - 4, 9, "#c89af4bb");
        rect(x - 9, y, 19, 2, cyan);
      }
    }
    if (enabled("lights") && pulse) {
      g.globalAlpha = pulse * 0.12;
      rect(0, 0, w, h, "hsl(" + round((beat * 9) % 360) + ",90%,70%)");
      g.globalAlpha = 1;
    }
    if (p && enabled("labels")) {
      const f = school.find((f) => hypot(f.x - p.x, f.y - p.y) < 32);
      if (f) {
        const r = records[f.i];
        g.font = "bold 10px sans-serif";
        const label =
          r.name +
          " · " +
          moods[r.mood] +
          " · " +
          round(r.bond) +
          "%" +
          (r.fed ? " · " + r.meals + " meals" : "");
        const a = Math.ceil(g.measureText(label).width) + 10,
          x = Math.max(0, Math.min(w - a, f.x - a / 2)),
          y = Math.max(f.x < split ? top : 0, f.y - 26);
        rect(x, y, a, 16, "#103549e6");
        g.fillStyle = cyan;
        g.fillText(label, x + 5, y + 11);
      }
    }
  }
  return { formation, motion, steer, bottom, surface, eat, store };
}
