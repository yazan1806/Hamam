"use strict";
const screenCanvas = document.querySelector("canvas"),
  g = screenCanvas.getContext("2d");
let pond,
  w,
  h,
  hero,
  shoal,
  points,
  lives,
  safe,
  best = Number(localStorage.koiBest) || 0,
  phase = "title",
  mx,
  my,
  last = 0,
  mute = false,
  sound,
  note = 0;
function reset() {
  w = Math.round(innerWidth / 2);
  h = Math.round(innerHeight / 2);
  pond = createPond(screenCanvas, w, h);
  mx = w / 2;
  my = h / 2;
  hero = pond.fish(mx, my, 0, 1);
  shoal = [];
  points = 0;
  lives = 3;
  safe = 0;
}
reset();
onresize = () => {
  phase = "title";
  reset();
};
onmousemove = (e) => {
  mx = e.clientX / 2;
  my = e.clientY / 2;
};
onclick = () => {
  if (phase !== "play") {
    sound ??= new AudioContext();
    reset();
    phase = "play";
  }
};
onkeydown = (e) => {
  if (e.key === "Escape") window.close();
  if (e.key.toLowerCase() === "m") mute = !mute;
};
function tone(freq) {
  if (mute || !sound) return;
  const o = sound.createOscillator(),
    v = sound.createGain();
  o.type = "triangle";
  o.frequency.value = freq;
  v.gain.value = 0.065;
  v.gain.exponentialRampToValueAtTime(0.001, sound.currentTime + 0.2);
  o.connect(v).connect(sound.destination);
  o.start();
  o.stop(sound.currentTime + 0.21);
}
function text(str, x, y, size = 9) {
  g.font = "bold " + size + "px monospace";
  g.textAlign = "center";
  g.fillStyle = "#07334b";
  g.fillText(str, x, y + 1);
  g.fillStyle = "#fff6d8";
  g.fillText(str, x, y);
}
function loop(ms) {
  const t = ms / 1000,
    dt = Math.min(0.05, t - last);
  last = t;
  pond.water(t);
  const level = 1 + Math.floor(points / 60);
  if (phase === "play") {
    if (t >= note) {
      note = t + 0.35;
      tone([220, 330, 440, 494, 392, 330, 294, 247][Math.floor(t / 0.35) % 8]);
    }
    let d = Math.hypot(mx - hero.x, my - hero.y);
    if (d > 1) hero.angle = Math.atan2(my - hero.y, mx - hero.x);
    pond.advance(hero, Math.min(155, d * 6), dt);
    if (shoal.length < 14) {
      const dir = Math.random() < 0.5;
      const hunter =
        shoal.filter((f) => f.size > hero.size).length < 4 &&
        Math.random() < 0.3;
      shoal.push(
        pond.fish(
          dir ? -10 : w + 10,
          18 + Math.random() * (h - 35),
          hunter ? 3 : 4 + Math.floor(Math.random() * 9),
          hero.size * ((hunter ? 1.15 : 0.45) + Math.random() * 0.32),
          dir ? 0 : Math.PI,
        ),
      );
    }
    shoal = shoal.filter((f) => {
      pond.advance(f, 35 + Math.min(45, level * 4), dt);
      pond.paint(f, t);
      if (Math.hypot(f.x - hero.x, f.y - hero.y) < 9 * (hero.size + f.size)) {
        if (f.size < hero.size) {
          points += Math.round(f.size * 10);
          hero.size = Math.min(2.4, 1 + points / 300);
          tone(880);
          if (points > best) {
            best = points;
            localStorage.koiBest = best;
          }
          return false;
        }
        if (t >= safe) {
          safe = t + 2;
          tone(90);
          if (--lives === 0) phase = "over";
          return false;
        }
      }
      return f.x > -70 && f.x < w + 70;
    });
  }
  if (t >= safe || Math.floor(t * 8) % 2) pond.paint(hero, t);
  pond.surface(t);
  g.fillStyle = "#072f48cc";
  g.fillRect(0, 0, w, 18);
  text(
    points +
      " pts  " +
      "♥".repeat(lives) +
      "  Lv " +
      level +
      "   Best " +
      best +
      "   Esc Exit   M " +
      (mute ? "Off" : "On"),
    w / 2,
    12,
    Math.min(10, w / 45),
  );
  g.fillStyle = "#ffcc5e";
  g.fillRect(0, 17, (w * (points % 60)) / 60, 2);
  if (phase !== "play") {
    g.fillStyle = "#08324cdc";
    g.fillRect(w / 2 - 126, h / 2 - 39, 252, 78);
    text(
      phase === "over" ? "Score  " + points : "TIDE CHASE",
      w / 2,
      h / 2 - 12,
      18,
    );
    text("Eat smaller fish. Dodge larger ones.", w / 2, h / 2 + 6);
    text("Click to swim  ·  Mouse to steer", w / 2, h / 2 + 24);
  }
  g.fillStyle = "white";
  g.fillRect(mx - 5, my, 11, 1);
  g.fillRect(mx, my - 5, 1, 11);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
