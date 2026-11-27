// Turkey Run — the simulation: turkey physics, the chasing farmer, spawns,
// collisions, scoring and the win/lose conditions. No drawing lives here.
"use strict";

function makeTurkey() {
  return {
    x: CONFIG.turkeyStartX,
    y: CONFIG.groundY,
    vy: 0,
    width: 64,
    height: 58,
    sliding: false,
    slideLeft: 0,
    jumpsUsed: 0,
    grounded: true,
    stride: 0,
    grace: 0,
  };
}

function makeFarmer() {
  return { gap: CONFIG.farmerGapStart, stride: 0, lunge: 0 };
}

function makeWorld() {
  return {
    state: "title", // title | playing | paused | caught | escaped
    time: 0,
    distance: 0,
    score: 0,
    corn: 0,
    lives: CONFIG.livesStart,
    speed: CONFIG.startSpeed,
    best: 0,
    turkey: makeTurkey(),
    farmer: makeFarmer(),
    obstacles: [],
    corns: [],
    leaves: [],
    dust: [],
    spawnIn: 1.1,
    shake: 0,
    banner: "",
    bannerLeft: 0,
  };
}

function currentSpeed(w) {
  return Math.min(CONFIG.topSpeed, CONFIG.startSpeed + w.distance * CONFIG.speedPerMetre);
}

function addOven(w, x) {
  w.obstacles.push({ kind: "oven", x: x, y: CONFIG.groundY - CONFIG.ovenH, w: CONFIG.ovenW, h: CONFIG.ovenH, scored: false });
}

function addCleaver(w, x) {
  w.obstacles.push({ kind: "cleaver", x: x, y: -CONFIG.cleaverH, w: CONFIG.cleaverW, h: CONFIG.cleaverH, fall: 0, down: false, scored: false });
}

function addCornArc(w, x, y) {
  for (let i = 0; i < 3; i++) {
    w.corns.push({ x: x + i * 46, y: y - Math.sin((i / 2) * Math.PI) * 46, r: CONFIG.cornR, eaten: false });
  }
}

function spawnWave(w) {
  const x = CONFIG.width + 80;
  const roll = Math.random();
  const hard = w.distance > 700;
  if (roll < 0.40) {
    addOven(w, x);
    if (Math.random() < 0.55) addCornArc(w, x + 130, CONFIG.groundY - 150);
  } else if (roll < 0.70) {
    addCleaver(w, x);
    addCornArc(w, x + 60, CONFIG.groundY - 60);
  } else if (roll < 0.86) {
    addOven(w, x);
    addOven(w, x + 130);
    if (hard) addCleaver(w, x + 260);
  } else {
    addCornArc(w, x, CONFIG.groundY - 60);
  }
}

function turkeyHitbox(t) {
  const h = t.sliding ? 34 : t.height;
  return { x: t.x - 26, y: t.y - h, w: 52, h: h };
}

function rectsTouch(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function turkeyHurt(w) {
  const t = w.turkey;
  if (t.grace > 0) return;
  w.lives -= 1;
  t.grace = CONFIG.invulnerableSeconds;
  w.farmer.lunge = 1;
  w.shake = 0.35;
  SoundFX.hit();
  if (w.lives <= 0) {
    w.state = "caught";
    SoundFX.caught();
    storeBest(w);
  } else {
    w.banner = "OUCH! The farmer is right behind you!";
    w.bannerLeft = 1.2;
  }
}

function eatCorn(w, c) {
  c.eaten = true;
  w.corn += 1;
  w.score += CONFIG.cornPoints;
  SoundFX.corn();
}

function storeBest(w) {
  try {
    const prev = Number(window.localStorage.getItem("turkeyRunBest") || 0);
    if (w.score > prev) window.localStorage.setItem("turkeyRunBest", String(w.score));
    w.best = Math.max(prev, w.score);
  } catch (e) { w.best = w.score; }
}

function recallBest(w) {
  try { w.best = Number(window.localStorage.getItem("turkeyRunBest") || 0); } catch (e) { w.best = 0; }
}

function resetRun(w) {
  w.distance = 0;
  w.score = 0;
  w.corn = 0;
  w.lives = CONFIG.livesStart;
  w.speed = CONFIG.startSpeed;
  w.turkey = makeTurkey();
  w.farmer = makeFarmer();
  w.obstacles = [];
  w.corns = [];
  w.dust = [];
  w.spawnIn = 1.0;
  w.shake = 0;
  w.banner = "";
  w.bannerLeft = 0;
  w.state = "playing";
}

function turkeyJump(w) {
  const t = w.turkey;
  if (t.grounded) {
    t.vy = CONFIG.jumpVelocity;
    t.grounded = false;
    t.jumpsUsed = 1;
    t.sliding = false;
    SoundFX.jump();
  } else if (t.jumpsUsed < 2) {
    t.vy = CONFIG.doubleJumpVelocity;
    t.jumpsUsed = 2;
    SoundFX.doubleJump();
  }
}

function turkeySlide(w) {
  const t = w.turkey;
  if (t.grounded && !t.sliding) {
    t.sliding = true;
    t.slideLeft = CONFIG.slideSeconds;
  }
}

function updateWorld(w, dt) {
  w.time += dt;
  const t = w.turkey;
  const f = w.farmer;

  // Autumn leaves drift down across the farmyard.
  if (w.leaves.length < 26 && Math.random() < dt * 6) {
    w.leaves.push({ x: Math.random() * CONFIG.width, y: -10, vy: 30 + Math.random() * 40, sway: Math.random() * Math.PI * 2, size: 5 + Math.random() * 6 });
  }
  for (const leaf of w.leaves) {
    leaf.y += leaf.vy * dt;
    leaf.x += Math.sin(w.time * 2 + leaf.sway) * 24 * dt;
  }
  w.leaves = w.leaves.filter(function (l) { return l.y < CONFIG.height + 12; });

  if (w.state !== "playing") return;

  w.speed = currentSpeed(w);
  w.distance += (w.speed * dt) / 28;
  w.score += w.speed * dt * 0.02;

  // Turkey vertical physics.
  t.vy += CONFIG.gravity * dt;
  t.y += t.vy * dt;
  if (t.y >= CONFIG.groundY) {
    t.y = CONFIG.groundY;
    t.vy = 0;
    t.grounded = true;
    t.jumpsUsed = 0;
  }
  if (t.sliding) {
    t.slideLeft -= dt;
    if (t.slideLeft <= 0) t.sliding = false;
  }
  t.stride += dt * (w.speed / 28);
  if (t.grace > 0) t.grace -= dt;

  // Dust puffs at the turkey's feet while it runs.
  if (t.grounded && Math.random() < dt * 14) {
    w.dust.push({ x: t.x - 26, y: CONFIG.groundY - 2, r: 3 + Math.random() * 4, life: 0.5 });
  }
  for (const d of w.dust) { d.x -= w.speed * dt * 0.6; d.life -= dt; d.r += dt * 10; }
  w.dust = w.dust.filter(function (d) { return d.life > 0; });

  // The farmer closes in when the turkey is hit, and eases off on clean runs.
  const wantGap = Math.max(CONFIG.farmerGapMin, CONFIG.farmerGapStart - w.distance * 0.004);
  f.gap += (wantGap - f.gap) * dt * 0.55;
  if (f.lunge > 0) {
    f.gap -= 260 * dt * f.lunge;
    f.lunge = Math.max(0, f.lunge - dt * 1.4);
  }
  f.gap = Math.max(CONFIG.farmerGapMin, f.gap);
  f.stride += dt * (w.speed / 26);

  if (w.bannerLeft > 0) w.bannerLeft -= dt;
  if (w.shake > 0) w.shake -= dt;

  // Spawn waves.
  w.spawnIn -= dt;
  if (w.spawnIn <= 0) {
    spawnWave(w);
    w.spawnIn = (CONFIG.gapMin + Math.random() * (CONFIG.gapMax - CONFIG.gapMin)) / w.speed;
  }

  // Obstacles scroll left; cleavers fall from the sky and stick.
  const box = turkeyHitbox(t);
  for (const o of w.obstacles) {
    o.x -= w.speed * dt;
    if (o.kind === "cleaver" && !o.down) {
      o.fall += 2400 * dt;
      o.y += o.fall * dt;
      if (o.y >= CONFIG.groundY - o.h) { o.y = CONFIG.groundY - o.h; o.down = true; }
    }
    if (!o.scored && o.x + o.w < t.x - 30) {
      o.scored = true;
      w.score += CONFIG.dodgePoints;
    }
    if (rectsTouch(box, { x: o.x, y: o.y, w: o.w, h: o.h })) turkeyHurt(w);
  }
  w.obstacles = w.obstacles.filter(function (o) { return o.x > -140; });

  // Corn pickups scroll left too.
  for (const c of w.corns) {
    c.x -= w.speed * dt;
    if (!c.eaten && rectsTouch(box, { x: c.x - c.r, y: c.y - c.r, w: c.r * 2, h: c.r * 2 })) eatCorn(w, c);
  }
  w.corns = w.corns.filter(function (c) { return c.x > -40 && !c.eaten; });

  // 1500 metres: the turkey is free.
  if (w.distance >= CONFIG.escapeAt) {
    w.state = "escaped";
    SoundFX.escaped();
    storeBest(w);
  }
}
