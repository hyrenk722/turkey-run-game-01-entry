// Turkey Run — frozen scenes for the screenshots, picked by ?shot= in the URL.
// title: the title screen. play: mid-chase with the full HUD. caught / escaped:
// the two endings with their score panels.
"use strict";

const Shots = (function () {
  function sceneName() {
    const q = new URLSearchParams(window.location.search);
    return q.get("shot") || "";
  }

  function buildPlayScene(w) {
    resetRun(w);
    w.state = "playing";
    w.score = 1250;
    w.distance = 342;
    w.corn = 7;
    w.lives = 3;
    w.speed = 420;
    w.time = 12.4;
    // Turkey caught mid-jump over the first oven.
    w.turkey.y = CONFIG.groundY - 118;
    w.turkey.vy = -260;
    w.turkey.grounded = false;
    w.turkey.jumpsUsed = 1;
    w.turkey.stride = 3.1;
    // The farmer is right on his tail.
    w.farmer.gap = 96;
    w.farmer.stride = 2.2;
    // Oven under the jump, a cleaver falling, a second oven, a stuck cleaver.
    w.obstacles = [
      { kind: "oven", x: 300, y: CONFIG.groundY - CONFIG.ovenH, w: CONFIG.ovenW, h: CONFIG.ovenH, scored: false },
      { kind: "cleaver", x: 560, y: 150, w: CONFIG.cleaverW, h: CONFIG.cleaverH, fall: 900, down: false, scored: false },
      { kind: "oven", x: 830, y: CONFIG.groundY - CONFIG.ovenH, w: CONFIG.ovenW, h: CONFIG.ovenH, scored: false },
      { kind: "cleaver", x: 950, y: CONFIG.groundY - CONFIG.cleaverH, w: CONFIG.cleaverW, h: CONFIG.cleaverH, fall: 0, down: true, scored: false },
    ];
    // A corn arc to chase and two ears on the ground.
    w.corns = [
      { x: 420, y: CONFIG.groundY - 150, r: CONFIG.cornR, eaten: false },
      { x: 466, y: CONFIG.groundY - 190, r: CONFIG.cornR, eaten: false },
      { x: 512, y: CONFIG.groundY - 150, r: CONFIG.cornR, eaten: false },
      { x: 700, y: CONFIG.groundY - 60, r: CONFIG.cornR, eaten: false },
      { x: 1150, y: CONFIG.groundY - 60, r: CONFIG.cornR, eaten: false },
    ];
    w.leaves = [
      { x: 180, y: 90, vy: 40, sway: 0.4, size: 8 },
      { x: 700, y: 60, vy: 50, sway: 1.2, size: 6 },
      { x: 1120, y: 140, vy: 36, sway: 2.1, size: 9 },
    ];
  }

  function applyScene(w, name) {
    if (name === "title") {
      w.state = "title";
      w.best = 2480;
      w.time = 1.6;
      return true;
    }
    if (name === "play") {
      buildPlayScene(w);
      return true;
    }
    if (name === "caught") {
      resetRun(w);
      w.state = "caught";
      w.score = 1840;
      w.distance = 512;
      w.corn = 11;
      w.lives = 0;
      w.best = 2480;
      w.time = 4.2;
      return true;
    }
    if (name === "escaped") {
      resetRun(w);
      w.state = "escaped";
      w.score = 6320;
      w.distance = 1500;
      w.corn = 38;
      w.lives = 2;
      w.best = 6320;
      w.time = 6.8;
      return true;
    }
    return false;
  }

  return { sceneName: sceneName, applyScene: applyScene };
})();
