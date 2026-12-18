"use strict";
const cityTime = zone => new Intl.DateTimeFormat("en-GB", {
  timeZone: zone,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const minutes = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
let dayLight = 0,
  nightLevel = 0,
  dawn = false,
  weather = "Clear",
  wind = 1,
  cityWindows = [],
  river = [],
  skyPhase = "",
  windSign = 1;
const dayPalette = [
  "#3375b1",
  "#3985c1",
  "#4296ca",
  "#51a4d5",
  "#67b6e0",
  "#80c7e9",
  "#96d5ef",
  "#addff1",
  "#bee6ee",
  "#d3ecec",
  "#ecead9",
  "#ffe6bd",
  "#ffdfad",
];
const nightPalette = [
  "#0b1130",
  "#0f173b",
  "#121d49",
  "#172352",
  "#1d295f",
  "#27306a",
  "#353674",
  "#483c7b",
  "#5b417c",
  "#75487b",
  "#955777",
  "#b06875",
  "#d58b7a",
];
function blendColor(a, b, t) {
  let v = "#";
  for (let i = 1; i < 7; i += 2)
    v += R(
      parseInt(a.slice(i, i + 2), 16) * (1 - t) +
        parseInt(b.slice(i, i + 2), 16) * t,
    )
      .toString(16)
      .padStart(2, "0");
  return v;
}
function skyClock(o) {
  const local = minutes(cityTime(o.forecast?.timezone).format(new Date())),
    rise = minutes(o.forecast?.rise || "07:30"),
    set = minutes(o.forecast?.set || "17:30");
  let offset = min(local - rise, set - local);
  dawn =
    o.light === "Sunrise" ||
    (o.light === "Local clock" && local < (rise + set) / 2);
  if (o.light !== "Local clock")
    offset = o.light === "Night" ? -90 : o.light === "Day" ? 90 : 0;
  dayLight = min(1, max(0, offset / 68));
  nightLevel = min(1, max(0, -offset / 54));
  weather =
    o.weather === "Live"
      ? o.forecast?.weather || "Clear"
      : o.weather || "Clear";
  wind = weather === "Wind" ? 3 : min(3, 0.65 + (o.forecast?.wind || 6) / 20);
  windSign = (o.forecast?.direction ?? 270) < 180 ? -1 : 1;
  return [dayLight, nightLevel, dawn, weather].join("/");
}
function recolor(o) {
  if (!W) return;
  if (skyClock(o) === skyPhase) return;
  const oldSpots = spots,
    oldSeed = seed;
  paint(o);
  spots = oldSpots;
  seed = oldSeed;
}
function skyPalette(colors) {
  for (let i = 0; i < colors.length; i++) {
    let warm = dawn ? blendColor(colors[i], "#ffc4ac", 0.28) : colors[i];
    colors[i] = blendColor(
      blendColor(warm, nightPalette[i], nightLevel),
      dayPalette[i],
      dayLight,
    );
  }
}
function cityShade() {
  // Tint the cached scenery before adding the animated window and traffic lights.
  if (nightLevel > 0) {
    for (let j = R(Y * 0.51); j < Y + 22; j++) {
      c.fillStyle =
        "rgba(8,16,56," +
        nightLevel * 0.53 * min(1, (j - Y * 0.51) / (Y * 0.28)) +
        ")";
      c.fillRect(0, j, spanW, 1);
    }
  }
}
function weatherShade() {
  if (["Cloudy", "Rain", "Fog", "Snow", "Storm"].includes(weather)) {
    box(
      0,
      -skyTop,
      spanW,
      spanH,
      weather === "Fog"
        ? "#c0c6d15c"
        : weather === "Cloudy"
          ? "#7183a619"
          : "#34436255",
    );
  }
}
let rocket = -20,
  balloon = -200,
  meteor = -5,
  meteorX = 0,
  meteorY = 0,
  meteorD = 1,
  kx = 0,
  ky = 0,
  lastSwipe = -10;
function swipe(x, y) {
  if (
    y < Y * 0.72 &&
    mouseX !== -500 &&
    Math.abs(mouseX - x) > 48 &&
    now - lastSwipe > 1
  ) {
    meteor = lastSwipe = now;
    meteorD = x > mouseX ? 1 : -1;
    meteorX = mouseX;
    meteorY = mouseY;
  }
}
function skyObjects(t) {
  let age = t - balloon;
  if (age >= 0 && age < 85) {
    const x = R(-24 + ((spanW + 48) * age) / 85),
      y = R(Y * 0.31 + 17 * sin(age * 0.19) - 20 * sin(age * 0.04));
    for (let i = -16; i <= 21; i++) {
      let radius = R(16 * Math.sqrt(max(0, 1 - (i / (i < 0 ? 16 : 23)) ** 2)));
      box(x - radius, y + i, 2 * radius + 1, 1, "#912946");
      for (let j = -2; j <= 2; j++)
        box(
          x + j * radius * 0.39 - radius * 0.15,
          y + i,
          max(1, radius * 0.29),
          1,
          j % 2 ? "#ffab50" : "#f55c46",
        );
      if (i === 5 || i === 8) box(x - radius, y + i, 2 * radius, 1, "#ffdf83");
    }
    for (let s of [-1, 1]) bar(x + 6 * s, y + 21, x + 3 * s, y + 29, dark);
    box(x - 4, y + 28, 9, 6, wood);
    box(x - 4, y + 28, 9, 1, lit);
    box(x - 1, y + 23, 3, 4, "#fff8bc");
  }
  if (cfg.kite) {
    const aim =
      mouseX > 0 && mouseX < spanW && mouseY < Y * 0.72 && mouseY >= -skyTop;
    const tx = aim ? mouseX + 24 : W * 0.59 + 26 * sin(t * 0.4),
      ty = aim ? mouseY - 20 : 65 + 16 * cos(t * 0.62);
    if (!kx) {
      kx = W * 0.59;
      ky = 62;
    }
    kx += (max(18, min(spanW - 18, tx)) - kx) * 0.14;
    ky += (max(kx > W + 16 ? 17 - skyTop : 18, ty) - ky) * 0.14;
    const x = R(kx),
      y = R(ky);
    // Cotton string and alternating paper bows.
    bar(X, T - 53, x, y, "#ffe7c951");
    let px = x,
      py = y + 13;
    for (let j = 1; j <= 6; j++) {
      const u = x - j * 2 + R(j * sin(j * 0.8 - t * 3)),
        v = y + 13 + j * 5;
      bar(px, py, u, v, "#ffd49c");
      box(u - 2, v, 5, 2, j % 2 ? "#fc6946" : "#61dfcb");
      px = u;
      py = v;
    }
    for (let j = -10; j <= 13; j++) {
      let n = R(10 * (1 - Math.abs(j) / (j < 0 ? 10 : 13)));
      box(x - n, y + j, n, 1, j < 0 ? "#fa4841" : "#fff0ad");
      box(x, y + j, n + 1, 1, j < 0 ? "#ffd682" : "#13868b");
    }
    bar(x - 10, y, x + 10, y, dark);
    bar(x, y - 10, x, y + 13, wood);
  }
  if (t - meteor < 1.1)
    for (let i = 0; i < 32; i++) {
      let f = t - meteor - i * 0.01;
      if (f >= 0 && f < 0.78)
        dot(
          meteorX + meteorD * f * 230,
          meteorY + f * 72,
          i < 4 ? "#fffbe1" : i < 14 ? "#ffdca4" : "#e6b1db",
        );
    }
  if (t - rocket < 7)
    for (let j = 0; j < 7; j++) {
      let f = t - rocket - j * 0.76;
      if (f < 0 || f > 2) continue;
      let x = spanW * (0.14 + ((j * 0.317) % 0.74)),
        y = 45 + ((j * 47) % (Y * 0.38));
      if (f < 0.5) {
        box(x, Y - (Y - y) * f * 2, 2, 6, "#ffebb0");
        continue;
      }
      let u = f - 0.5,
        rad = (1 - Math.exp(-2 * u)) * (40 + (j % 3) * 13);
      for (let m = 0; m < 36; m++) {
        let a = (m * tau) / 36,
          l = rad * (m % 2 ? 0.74 : 1);
        for (let k = 0; k < 4; k++)
          box(
            x + (l - k) * cos(a),
            y + (l - k) * sin(a) + u * u * 17,
            1,
            2,
            k === 0 && u < 1
              ? "#fffbdd"
              : j % 3 === 0
                ? "#ff7696"
                : j % 3 === 1
                  ? "#73e8e4"
                  : "#ffba47",
          );
      }
    }
}
function cityLife(t) {
  const bass = audible || demo ? (1 - (beat % 1)) ** 3 : 0;
  if (nightLevel > 0.1 || bass > 0.03) {
    for (let j = 0; j < cityWindows.length; j++) {
      let p = cityWindows[j];
      if (j % 3 === 0) continue;
      if (j % 8 === 0 && bass > 0.3) box(p.x - 1, p.y - 1, 4, 4, "#ffb44855");
      box(
        p.x,
        p.y,
        2,
        2,
        bass > 0.45 ? "#fffab5" : j % 6 ? "#ffd080" : "#f49761",
      );
    }
  }
  if (nightLevel > 0.15) {
    if (cfg.roof !== "Giza")
      for (let j = 0; j < river.length; j++) {
        let p = river[j];
        box(
          p.x,
          p.y,
          3 + R(2 * sin(j + t * 3)),
          1,
          j % 2 ? "#f7b76c" : "#87caf2",
        );
      }
    const y = Y - 8;
    box(0, y, district ? W : spanW, 5, "#201937");
    for (let j = 0; j < 11; j++) {
      let x = (j * 317 + t * (19 + (j % 4) * 7)) % spanW,
        d = j % 2 ? 1 : -1;
      if (d < 0) x = spanW - x;
      if (district && x > W - 5) continue;
      if (Math.abs(x - X) < 43 || Math.abs(x - W * 0.105) < 26) continue;
      const v = y + (j % 2) * 2;
      box(x - 4, v - 2, 9, 4, "#372d53");
      box(x - 2, v - 3, 5, 2, "#7b6383");
      box(x + 4 * d, v, 2, 1, "#fff5b4");
      dot(x - 4 * d, v, "#ff6547");
    }
  }
  // Tea tray, tulip-shaped glass, and steam.
  const x = R(W * 0.46),
    y = F - 24;
  for (let s of [-1, 1]) box(x + s * 10, y, 3, 20, ink);
  box(x - 16, y, 33, 4, dark);
  box(x - 16, y, 33, 1, lit);
  box(x - 8, y - 2, 15, 2, "#ffc778");
  box(x - 4, y - 11, 7, 9, "#fbd194");
  box(x - 3, y - 9, 5, 7, "#a83722");
  box(x - 5, y - 12, 9, 2, "#fff0b5");
  box(x - 2, y - 8, 1, 4, "#ffc54e");
  for (let i = 0; i < 16; i++)
    dot(
      x + sin(i * 0.55 + t * 3) * 1.8,
      y - 14 - i,
      i < 7 ? "#ffedd4aa" : "#ffedd46a",
    );
}
function air(t) {
  if (weather === "Fog" || weather === "Cloudy" || weather === "Storm") {
    for (let i = 0; i < 9; i++) {
      let x = ((i * 163 + t * wind * 4) % (spanW + 210)) - 105,
        y = weather === "Fog" ? Y - 15 - i * 19 : 10 + i * 17 - skyTop * 0.3;
      oval(
        x,
        y,
        98,
        12,
        weather === "Fog"
          ? "#dfdfef26"
          : weather === "Storm"
            ? "#18183248"
            : "#beb8dd21",
      );
    }
  }
  if (
    weather === "Rain" ||
    weather === "Storm" ||
    weather === "Snow" ||
    weather === "Wind"
  ) {
    const snow = weather === "Snow",
      gust = weather === "Wind";
    for (let j = 0; j < (gust ? 42 : cfg.save ? 88 : 185); j++) {
      let x =
        (j * 173 + t * wind * windSign * (gust ? 105 : 35) + spanW * 100000) %
        spanW;
      let y =
        ((j * 93 + t * (snow ? 23 + (j % 18) : gust ? 8 : 210 + (j % 76))) %
          spanH) -
        skyTop;
      if (snow) box(x + sin(t + j) * 6, y, 1 + (j % 2), 2, "#fffef2cb");
      else if (gust) box(x, y + sin(t * 3 + j) * 8, 11, 1, "#fff7dd61");
      else bar(x, y, x + windSign * wind, y + 5, "#c2e0fa8e");
    }
  }
  if (weather === "Storm" && t % 17 < 0.3) {
    box(0, -skyTop, spanW, spanH, "#cccfff29");
    let x = R(spanW * (0.25 + 0.5 * Math.abs(sin(Math.floor(t / 17))))),
      y = 0;
    for (let i = 0; i < 8; i++) {
      let u = x + (i % 2 ? 9 : -18);
      bar(x, y, u, y + 22, "#faf5ff");
      x = u;
      y += 22;
    }
  }
}
