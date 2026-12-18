"use strict";
let ctx,
  stream,
  analyser,
  data,
  prev,
  signal,
  wanted = false,
  job = 0,
  statusText = "off",
  audible = false,
  clockBeat = 0,
  period = 0.5,
  lastSound = -20,
  lastOnset = -20,
  dropTime = -20,
  energy = 0,
  fluxMean = 0,
  previousTime = 0,
  history = [];
function capture(on) {
  if (on === wanted) return;
  wanted = on;
  job++;
  stopAudio();
  if (on) connect(job, 0);
}
function stopAudio() {
  if (stream)
    for (let tr of stream.getTracks()) {
      tr.onended = null;
      tr.stop();
    }
  if (ctx) ctx.close();
  ctx = stream = analyser = null;
  statusText = "off";
  audible = false;
  lastSound = -20;
}
async function connect(id, n) {
  if (id !== job) return;
  try {
    let s = await navigator.mediaDevices.getDisplayMedia({
      audio: true,
      video: true,
    });
    for (let tr of s.getVideoTracks()) tr.stop();
    if (id !== job) {
      for (let tr of s.getTracks()) tr.stop();
      return;
    }
    stream = s;
    let track = s.getAudioTracks()[0];
    if (!track) throw Error("Missing audio");
    ctx = new AudioContext({ latencyHint: "interactive" });
    analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0;
    ctx.createMediaStreamSource(s).connect(analyser);
    data = new Uint8Array(512);
    prev = new Uint8Array(512);
    signal = new Float32Array(1024);
    statusText = "quiet";
    track.onended = () => retry(id, n);
  } catch (e) {
    if (id === job) {
      console.warn(e.message);
      retry(id, n);
    }
  }
}
function retry(id, n) {
  stopAudio();
  statusText = "no permission";
  if (n < 3) setTimeout(() => connect(id, n + 1), 1500 * 2 ** n);
}
function listenFrame(t) {
  let dt = t - previousTime;
  previousTime = t;
  clockBeat += dt / period;
  if (!analyser) return;
  analyser.getByteFrequencyData(data);
  analyser.getFloatTimeDomainData(signal);
  let e = 0,
    flux = 0,
    power = 0;
  for (let j = 0; j < signal.length; j++) power += signal[j] * signal[j];
  for (let j = 1; j < 256; j++) {
    if ((j * ctx.sampleRate) / 1024 < 190) e += data[j] ** 2;
    flux += max(0, data[j] - prev[j]);
    prev[j] = data[j];
  }
  if (power > 0.00025) lastSound = t;
  audible = t - lastSound < 5;
  statusText = audible ? "listening" : "quiet";
  if (
    audible &&
    t - lastOnset > 0.255 &&
    (flux > max(650, fluxMean * 1.65) || e > max(18000, energy * 1.45))
  ) {
    let gap = t - lastOnset;
    if (gap < 2) {
      while (gap > 0.77) gap /= 2;
      while (gap < 0.33) gap *= 2;
      history.push(gap);
      if (history.length > 9) history.shift();
      let sorted = history.slice().sort((a, b) => a - b);
      period += (sorted[sorted.length >> 1] - period) * 0.32;
    }
    clockBeat += (R(clockBeat) - clockBeat) * (gap > 2 ? 1 : 0.45);
    if (e > max(56000, energy * 2)) dropTime = t;
    lastOnset = t;
  }
  energy += 0.13 * (e - energy);
  fluxMean += 0.12 * (flux - fluxMean);
}
