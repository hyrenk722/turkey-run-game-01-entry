// Turkey Run — all sound is synthesized with WebAudio. No sound files exist.
"use strict";

const SoundFX = (function () {
  let audioCtx = null;
  let silent = false;

  function context() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function beep(freq, seconds, kind, loud, glideTo) {
    if (silent) return;
    const ac = context();
    if (!ac) return;
    const start = ac.currentTime;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = kind || "sine";
    osc.frequency.setValueAtTime(freq, start);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, glideTo), start + seconds);
    amp.gain.setValueAtTime(loud || 0.12, start);
    amp.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  function thud(seconds, loud) {
    if (silent) return;
    const ac = context();
    if (!ac) return;
    const len = Math.floor(ac.sampleRate * seconds);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const amp = ac.createGain();
    amp.gain.setValueAtTime(loud || 0.15, ac.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + seconds);
    src.connect(amp);
    amp.connect(ac.destination);
    src.start();
  }

  return {
    unlock: context,
    toggleMute: function () { silent = !silent; return silent; },
    isMuted: function () { return silent; },
    jump: function () { beep(420, 0.16, "square", 0.07, 760); },
    doubleJump: function () { beep(560, 0.14, "square", 0.06, 980); },
    corn: function () { beep(880, 0.09, "sine", 0.12); beep(1318, 0.12, "sine", 0.09); },
    hit: function () { thud(0.22, 0.22); beep(140, 0.3, "sawtooth", 0.14, 60); },
    gobble: function () {
      beep(300, 0.08, "square", 0.08, 220);
      setTimeout(function () { beep(280, 0.08, "square", 0.08, 200); }, 90);
      setTimeout(function () { beep(340, 0.12, "square", 0.08, 240); }, 180);
    },
    caught: function () {
      beep(392, 0.22, "triangle", 0.14);
      setTimeout(function () { beep(311, 0.22, "triangle", 0.14); }, 200);
      setTimeout(function () { beep(233, 0.5, "triangle", 0.14); }, 400);
    },
    escaped: function () {
      const tune = [523, 659, 784, 1047, 1319];
      tune.forEach(function (f, i) {
        setTimeout(function () { beep(f, 0.22, "triangle", 0.13); }, i * 120);
      });
    },
    click: function () { beep(660, 0.06, "sine", 0.08); },
  };
})();
