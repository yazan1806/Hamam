"use strict";
// Coordinates are in pond pixels, including the portrait display's upper extension.
function createPond(
  canvas,
  w,
  h,
  split = w,
  top = 0,
  depth = h,
  config = null,
) {
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d", { alpha: false, willReadFrequently: true }),
    { cos, sin, random, round, hypot, PI } = Math,
    T = 2 * PI;
  const rect = (x, y, a, b, color) => {
    g.fillStyle = color;
    g.fillRect(round(x), round(y), a, b);
  };
  function disk(x, y, r, color) {
    for (let dy = -Math.floor(r); dy <= r; dy++) {
      const dx = round(Math.sqrt(r * r - dy * dy));
      rect(x - dx, y + dy, 2 * dx + 1, 1, color);
    }
  }
  const gradient = g.createLinearGradient(0, 0, w, h);
  ["#117485", "#22b8b2", "#63daca", "#48ccc3", "#168b9d"].forEach((v, i) =>
    gradient.addColorStop(i / 4, v),
  );
  rect(0, 0, w, h, gradient);
  for (let i = 0; i < (w * h) / 240; i++) {
    const x = random() * w,
      y = random() * h;
    disk(x, y, random() * 24, i % 3 ? "#ffe39a06" : "#055a7808");
    rect(x, y, 2, 1, "#fbffcd46");
  }
  // Cache a seamless tile of refracted light using distances to two nearest sites.
  const tile = document.createElement("canvas");
  tile.width = tile.height = 144;
  const a = tile.getContext("2d"),
    sites = Array.from({ length: 18 }, () => [random() * 144, random() * 144]);
  for (let x = 0; x < 144; x++)
    for (let y = 0; y < 144; y++) {
      let first = Infinity,
        next = Infinity;
      for (const [u, v] of sites) {
        let dx = Math.abs(x - u),
          dy = Math.abs(y - v),
          d = Math.min(dx, 144 - dx) ** 2 + Math.min(dy, 144 - dy) ** 2;
        if (d < first) {
          next = first;
          first = d;
        } else if (d < next) next = d;
      }
      const diff = Math.sqrt(next) - Math.sqrt(first);
      if (diff < 5) {
        a.fillStyle = diff < 1.6 ? "#dcffe9" : "#baffeb60";
        a.fillRect(x, y, 1, 1);
      }
    }
  const bed = document.createElement("canvas");
  bed.width = w;
  bed.height = h;
  bed.getContext("2d").drawImage(canvas, 0, 0);
  const net = g.createPattern(tile, "repeat");
  function water(t) {
    g.drawImage(bed, 0, 0);
    for (let j of [1, -1]) {
      g.save();
      g.globalAlpha = j === 1 ? 0.18 : 0.09;
      g.translate(round(sin(t * 0.19) * 14 * j), round(t * j * 2) % 144);
      g.scale(j === 1 ? 1 : 1.4, 1);
      rect(-20, -150, w + 40, h + 300, net);
      g.restore();
    }
  }
  const white = "#fff6d8",
    red = "#f04725",
    ink = "#192e43",
    gold = "#ffc443";
  const coats = [
    [white, red, red],
    [white, red, white],
    [white, red, ink],
    [ink, red, white],
    [gold, "#ffe47a", gold],
    ["#cee6ed", white, "#c6def2"],
    ["#ffdf45", "#f98e26", white],
    [white, ink, ink],
    [ink, gold, white],
    ["#83adbf", "#ff842d", "#33547a"],
    ["#405577", red, red],
    ["#729cbd", "#ffa555", "#27507d"],
    ["#b5804c", "#81523c", "#daa16b"],
    ["#ff8124", "#db441c", "#ffab36"],
  ];
  function fish(x, y, i, size = 1, angle = random() * T) {
    return {
      x,
      y,
      i,
      size,
      angle,
      spine: Array.from({ length: 18 }, (_, j) => [
        x - j * size * 2 * cos(angle),
        y - j * size * 2 * sin(angle),
      ]),
    };
  }
  function advance(f, speed, dt) {
    f.x += cos(f.angle) * speed * dt;
    f.y += sin(f.angle) * speed * dt;
    f.spine[0][0] = f.x;
    f.spine[0][1] = f.y;
    for (let j = 1; j < f.spine.length; j++) {
      const [x, y] = f.spine[j - 1],
        [u, v] = f.spine[j],
        b = Math.atan2(v - y, u - x);
      f.spine[j][0] = x + cos(b) * 2 * f.size;
      f.spine[j][1] = y + sin(b) * 2 * f.size;
    }
  }
  function paint(f, t) {
    const [base, patch, accent] = coats[(f.coat ?? f.i) % coats.length],
      s = f.size;
    for (let j = 17; j >= 0; j -= 2) {
      const [x, y] = f.spine[j];
      disk(x + 4, y + 7, (j < 10 ? 5 : 2) * s, "#07556533");
    }
    for (let outline of [true, false])
      for (let j = 17; j >= 0; j--) {
        const [x, y] = f.spine[j],
          [u, v] = f.spine[j ? j - 1 : 0],
          b = j ? Math.atan2(v - y, u - x) : f.angle;
        const side = (d, r, color) =>
          disk(x - sin(b) * d * s, y + cos(b) * d * s, r * s, color);
        if (outline && (j === 5 || j === 11 || j > 14))
          for (const k of [-1, 1]) {
            const length =
              j === 5 ? 7 + sin(t * 5 + f.i) : j === 11 ? 4 : j - 14;
            side(k * length, 1.6, accent);
            side(k * (length - 1), 1.6, base);
          }
        const r = [2, 4, 5, 5, 5, 5, 5, 4, 4, 4, 3, 3, 2, 2, 1.6, 1, 1, 1][j];
        if (outline) {
          side(0, r + 0.7, "#194051");
          continue;
        }
        side(0, r, base);
        if (j === 2 || (f.i % 14 !== 1 && (j === 5 || j === 9 || j === 12)))
          side(j === 5 ? -1 : 0, r * 0.87, j === 9 ? accent : patch);
        if (j > 3 && j < 12) {
          side(j % 2 ? 1 : 2, 0.65, "#14345065");
          side(-2, 0.55, "#ffffffaa");
        }
        if (j === 2)
          for (const k of [-1, 1]) {
            side(k * 3.6, 1.3, white);
            side(k * 3.6, 0.8, ink);
          }
      }
  }
  const sections = [[0, top, split, depth]];
  if (split < w) sections.push([split, 0, w - split, h]);
  let school = [],
    food = [],
    rings = [],
    pointer = null;
  const ripple = (x, y, t) => rings.push({ x, y, t });
  const life = config
    ? gardenLife({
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
      })
    : null;
  function feed(t) {
    for (const [x, y, width, height] of sections)
      for (let i = 0; i < 8; i++)
        food.push({
          x: x + width * 0.5 + random() * 54 - 27,
          y: y + height * 0.48 + random() * 24,
          t,
        });
    food = food.slice(-48);
  }
  function mouse(x, y, t) {
    if (
      life &&
      (x < 0 ||
        x > w ||
        y < 0 ||
        y > h ||
        (x < split && (y < top || y > top + depth)))
    ) {
      pointer = null;
      return;
    }
    life?.motion(x, y, t);
    const fast =
      pointer &&
      t - pointer.t < 0.4 &&
      hypot(pointer.x - x, pointer.y - y) > 10;
    pointer = { x, y, t };
    if (fast && !life)
      for (const f of school)
        if (hypot(f.x - x, f.y - y) < 48) {
          f.escape = t + 0.8;
          f.away = Math.atan2(f.y - y, f.x - x);
          ripple(f.x, f.y, t);
        }
  }
  function surface(t) {
    for (const [left, y0, width, height] of sections) {
      for (let i = 0; i < 5; i++) {
        const x =
            left +
            width * [0.12, 0.19, 0.09, 0.91, 0.85][i] +
            2 * sin(t * 0.4 + i),
          y = y0 + height * [0.74, 0.81, 0.85, 0.13, 0.21][i],
          r = [18, 13, 9, 16, 10][i];
        disk(x + 3, y + 5, r, "#07576c59");
        for (let dy = -r; dy <= r; dy++) {
          const dx = round(Math.sqrt(r * r - dy * dy));
          rect(
            x - dx,
            y + dy,
            dx + 1 + Math.min(dx, Math.abs(dy) * 3),
            1,
            dy < -r * 0.7 ? "#b8df6d" : dy > r * 0.7 ? "#267960" : "#55a85b",
          );
        }
        for (let k = 1; k < 8; k++)
          for (let j = 1; j < r - 1; j++)
            rect(
              x + j * cos((k * T) / 8),
              y + j * sin((k * T) / 8),
              1,
              1,
              "#96cc65",
            );
        if (i % 3 === 0) {
          for (let k = 0; k < 8; k++) {
            disk(
              x - 4 + 5 * cos((k * T) / 8),
              y - 3 + 5 * sin((k * T) / 8),
              2.6,
              "#ff87ae",
            );
            disk(
              x - 4 + 3 * cos((k * T) / 8),
              y - 3 + 3 * sin((k * T) / 8),
              2,
              "#ffdaea",
            );
          }
          disk(x - 4, y - 3, 2, gold);
        }
      }
    }
    for (let i = 0; i < 35; i++) {
      let x = ((i * 173) % w) + sin(t + i) * 3,
        y = h - ((i * 71 + t * 7) % h);
      rect(x, y, 2, 1, "#dcfffdbb");
      rect(x - 1, y + 1, 1, 2, "#dcfffd75");
    }
    rings = rings.filter((p) => t - p.t < 1);
    for (const p of rings) {
      let age = t - p.t;
      g.globalAlpha = 1 - age;
      for (let j = 0; j < 90; j++)
        rect(
          p.x + age * 22 * cos((j * T) / 90),
          p.y + age * 18 * sin((j * T) / 90),
          1,
          1,
          white,
        );
      g.globalAlpha = 1;
    }
  }

  function frame(t, dt, count, puffer, beat) {
    water(t);
    life?.bottom(t);
    if (pointer && !pointer.still && t - pointer.t > 0.22) {
      pointer.still = true;
      ripple(pointer.x, pointer.y, t);
    }
    if (school.length !== count)
      school = Array.from({ length: count }, (_, i) => {
        const [x, y, a, b] = sections[i % sections.length];
        return fish(
          x + a * (0.2 + 0.6 * random()),
          y + b * (0.2 + 0.6 * random()),
          i,
          0.76 + random() * 0.56,
        );
      });
    food = food.filter((p) => t - p.t < 12);
    for (const p of food) {
      p.y += dt * 1.6;
      disk(p.x, p.y, 2, "#763f29");
      disk(p.x, p.y - 1, 1, gold);
    }
    for (const f of school) {
      let target = f.angle + sin(t * 0.72 + f.i * 13) * 0.7,
        speed = 14 + 6 * cos(t * 0.63 + f.i),
        turn = 1.5;
      const left = f.x < split,
        low = left ? top : 0,
        high = left ? top + depth : h;
      const near = food.find(
        (p) => hypot(f.x - p.x, f.y - p.y) < 210 && f.x < split === p.x < split,
      );
      const intent = life?.steer(f, school, pointer, t, dt, beat);
      if (f.escape > t) {
        target = f.away;
        speed = 90;
        turn = 9;
      } else if (near) {
        target = Math.atan2(near.y - f.y, near.x - f.x);
        speed = 65;
        turn = 7;
        if (hypot(f.x - near.x, f.y - near.y) < 10) {
          life?.eat(f);
          food.splice(food.indexOf(near), 1);
          ripple(f.x, f.y, t);
        }
      } else if (intent) {
        [target, speed, turn] = intent;
      } else if (beat !== null) {
        const [x, y, a, b] = sections[f.i % sections.length],
          phase =
            (T * Math.floor(f.i / sections.length)) /
              Math.ceil(count / sections.length) +
            beat * 0.18;
        const mode = Math.floor(beat / 16) % 3;
        const [u, v] = life?.formation(f, count, t, beat) ?? [
          x + a * (0.5 + 0.32 * cos(phase)),
          y + b * (0.5 + 0.31 * sin(phase * (mode + 1))),
        ];
        target = Math.atan2(v - f.y, u - f.x);
        speed = Math.min(hypot(u - f.x, v - f.y) * 3, 90 + 38 * cos(beat * T));
        turn = 5;
      }
      if (beat === null && !near && !(f.escape > t)) {
        const close = school.find(
          (other) => other !== f && hypot(other.x - f.x, other.y - f.y) < 23,
        );
        if (close) {
          target = Math.atan2(f.y - close.y, f.x - close.x);
          turn = 3;
        }
      }
      const minX = f.y < top || f.y > top + depth ? split : 0;
      if (
        f.x < minX + 24 ||
        f.x > w - 24 ||
        f.y < low + 24 ||
        f.y > high - 24
      ) {
        target = Math.atan2((low + high) / 2 - f.y, (minX + w) / 2 - f.x);
        turn = 6;
        speed = 24;
      }
      const delta = target - f.angle;
      f.angle += Math.atan2(sin(delta), cos(delta)) * Math.min(1, dt * turn);
      advance(f, speed, dt);
      f.x = Math.max(4, Math.min(w - 4, f.x));
      f.y = Math.max(4, Math.min(h - 4, f.y));
      if (f.x < split) f.y = Math.max(top + 4, Math.min(top + depth - 4, f.y));
      paint(f, t);
    }
    if (puffer) {
      const x = split * (0.5 + 0.25 * cos(t * 0.26)),
        y = top + depth * (0.5 + 0.29 * sin(t * 0.4)),
        r =
          pointer && hypot(pointer.x - x, pointer.y - y) < 44
            ? 14
            : 7 + (beat === null ? 0 : 3 * Math.max(0, cos(T * beat)));
      disk(x + 3, y + 5, r, "#16526966");
      for (let i = 0; i < 16; i++)
        disk(
          x + r * cos((i * T) / 16),
          y + r * sin((i * T) / 16),
          1.6,
          "#804435",
        );
      disk(x, y, r, "#ffb445");
      disk(x, y + 2, r - 2, "#fff0bd");
      for (let i of [-1, 1]) disk(x + i * r * 0.45, y - 2, 1.5, ink);
      disk(x, y + 3, 1.6, red);
    }
    surface(t);
    life?.surface(t, pointer, beat, school);
  }
  return {
    dispose: () => life?.store(),
    frame,
    feed,
    mouse,
    water,
    fish,
    paint,
    advance,
    surface,
  };
}
