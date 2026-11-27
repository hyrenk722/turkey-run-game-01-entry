// Turkey Run — all drawing lives here. Canvas only: no image or font files.
"use strict";

function paintSky(ctx, w) {
  const g = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

  ctx.fillStyle = PALETTE.sunCore;
  ctx.beginPath();
  ctx.arc(1080, 74, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 243, 176, 0.35)";
  ctx.beginPath();
  ctx.arc(1080, 74, 62, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255, 250, 235, 0.9)";
  const drift = (w.time * 12) % 1400;
  paintCloud(ctx, 200 - drift * 0.4, 66, 1);
  paintCloud(ctx, 640 - drift * 0.4, 46, 0.7);
  paintCloud(ctx, 980 - drift * 0.4 + 1400, 88, 0.85);
}

function paintCloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.arc(x, y, 22 * s, 0, Math.PI * 2);
  ctx.arc(x + 24 * s, y - 8 * s, 18 * s, 0, Math.PI * 2);
  ctx.arc(x + 48 * s, y, 20 * s, 0, Math.PI * 2);
  ctx.fill();
}

function paintBarn(ctx, x, y) {
  ctx.fillStyle = PALETTE.barnRed;
  ctx.fillRect(x, y, 120, 78);
  ctx.fillStyle = PALETTE.barnRoof;
  ctx.beginPath();
  ctx.moveTo(x - 8, y);
  ctx.lineTo(x + 60, y - 44);
  ctx.lineTo(x + 128, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#5e2018";
  ctx.fillRect(x + 44, y + 34, 32, 44);
  ctx.strokeStyle = "#e8d27a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 44, y + 34);
  ctx.lineTo(x + 76, y + 78);
  ctx.moveTo(x + 76, y + 34);
  ctx.lineTo(x + 44, y + 78);
  ctx.stroke();
  ctx.fillStyle = "#fff6e0";
  ctx.fillRect(x + 12, y + 14, 18, 18);
  ctx.fillRect(x + 90, y + 14, 18, 18);
}

function paintTree(ctx, x, y, s) {
  ctx.fillStyle = "#6b4423";
  ctx.fillRect(x - 4 * s, y - 34 * s, 8 * s, 34 * s);
  ctx.fillStyle = "#c96a1e";
  ctx.beginPath();
  ctx.arc(x, y - 44 * s, 26 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8a13a";
  ctx.beginPath();
  ctx.arc(x - 16 * s, y - 34 * s, 16 * s, 0, Math.PI * 2);
  ctx.arc(x + 16 * s, y - 34 * s, 16 * s, 0, Math.PI * 2);
  ctx.fill();
}

function paintHay(ctx, x, groundY) {
  if (x < -80 || x > CONFIG.width + 80) return;
  ctx.fillStyle = "#d9a441";
  ctx.beginPath();
  ctx.arc(x, groundY - 14, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#b57f22";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, groundY - 14, 14, 0, Math.PI * 2);
  ctx.stroke();
}

function paintFarmyard(ctx, w) {
  paintSky(ctx, w);

  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(320, 250, 640, 322);
  ctx.quadraticCurveTo(980, 258, 1280, 320);
  ctx.lineTo(1280, 402);
  ctx.lineTo(0, 402);
  ctx.closePath();
  ctx.fill();

  paintBarn(ctx, 1010, 238);
  paintTree(ctx, 120, 300, 1);
  paintTree(ctx, 880, 306, 0.8);
  paintTree(ctx, 60, 316, 0.7);

  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 360);
  ctx.quadraticCurveTo(420, 320, 820, 356);
  ctx.quadraticCurveTo(1080, 372, 1280, 350);
  ctx.lineTo(1280, 402);
  ctx.lineTo(0, 402);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = PALETTE.groundEdge;
  ctx.fillRect(0, CONFIG.groundY, CONFIG.width, 6);
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(0, CONFIG.groundY + 6, CONFIG.width, CONFIG.height - CONFIG.groundY - 6);

  const scroll = (w.distance * 28) % 96;
  ctx.fillStyle = PALETTE.fenceWood;
  for (let x = -scroll; x < CONFIG.width + 96; x += 96) {
    ctx.fillRect(x, CONFIG.groundY - 42, 8, 42);
    ctx.fillRect(x + 40, CONFIG.groundY - 42, 8, 42);
  }
  ctx.fillRect(0, CONFIG.groundY - 40, CONFIG.width, 6);
  ctx.fillRect(0, CONFIG.groundY - 24, CONFIG.width, 5);

  ctx.fillStyle = PALETTE.grass;
  for (let x = -scroll; x < CONFIG.width; x += 72) {
    ctx.beginPath();
    ctx.moveTo(x, CONFIG.groundY + 26);
    ctx.lineTo(x + 5, CONFIG.groundY + 12);
    ctx.lineTo(x + 10, CONFIG.groundY + 26);
    ctx.closePath();
    ctx.fill();
  }
  const hayScroll = (w.distance * 28) % 1280;
  paintHay(ctx, 560 - hayScroll, CONFIG.groundY);
  paintHay(ctx, 1180 - hayScroll, CONFIG.groundY);

  for (const leaf of w.leaves) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(Math.sin(w.time * 3 + leaf.sway) * 0.8);
    ctx.fillStyle = leaf.size > 8 ? "#d97b2f" : "#e8a13a";
    ctx.fillRect(-leaf.size / 2, -leaf.size / 4, leaf.size, leaf.size / 2);
    ctx.restore();
  }
}

function paintTurkeyHead(ctx, x, y) {
  ctx.fillStyle = PALETTE.turkeyHead;
  ctx.beginPath();
  ctx.arc(x, y, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyWattle;
  ctx.beginPath();
  ctx.arc(x + 10, y + 6, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + 2, y - 14, 4, 8);
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(x + 8, y - 2);
  ctx.lineTo(x + 20, y + 2);
  ctx.lineTo(x + 8, y + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#1c1210";
  ctx.beginPath();
  ctx.arc(x + 4, y - 4, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(x + 5, y - 5, 1, 0, Math.PI * 2);
  ctx.fill();
}

function paintTurkey(ctx, t, time) {
  ctx.save();
  ctx.translate(t.x, t.y);
  if (t.grace > 0 && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.35;
  const bob = t.grounded ? Math.sin(t.stride * 6) * 2 : 0;
  ctx.translate(0, bob);

  if (t.sliding) {
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(4, -16, 34, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyTail;
    for (let i = -1; i <= 1; i++) {
      ctx.save();
      ctx.translate(-26, -22);
      ctx.rotate(-0.9 + i * 0.35);
      ctx.beginPath();
      ctx.ellipse(0, -14, 7, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    paintTurkeyHead(ctx, 30, -26);
    ctx.restore();
    return;
  }

  ctx.fillStyle = PALETTE.turkeyTail;
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-22, -30);
    ctx.rotate(i * 0.32 - 0.15);
    ctx.beginPath();
    ctx.ellipse(0, -22, 8, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8d5a2b";
    ctx.beginPath();
    ctx.ellipse(0, -30, 4, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyTail;
    ctx.restore();
  }

  const swing = t.grounded ? Math.sin(t.stride * 10) * 10 : 6;
  ctx.strokeStyle = "#e8a13a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-4, -8);
  ctx.lineTo(-4 + swing, 0);
  ctx.moveTo(6, -8);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();

  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, -30, 30, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyShade;
  ctx.beginPath();
  ctx.ellipse(-4, -26, 22, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyWing;
  ctx.beginPath();
  ctx.ellipse(-6, -28, 16, 11, -0.3, 0, Math.PI * 2);
  ctx.fill();

  paintTurkeyHead(ctx, 22, -52);
  ctx.restore();
}

function paintFarmer(ctx, f, turkeyX, time) {
  const x = turkeyX - f.gap;
  const y = CONFIG.groundY;
  const swing = Math.sin(f.stride * 10);
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = PALETTE.overallsBlue;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(-4 + swing * 12, 0);
  ctx.moveTo(6, -34);
  ctx.lineTo(6 - swing * 12, 0);
  ctx.stroke();
  ctx.fillStyle = PALETTE.shirtBlue;
  ctx.fillRect(-16, -66, 34, 34);
  ctx.fillStyle = PALETTE.overallsBlue;
  ctx.fillRect(-14, -52, 30, 22);
  ctx.fillRect(-14, -52, 8, 30);
  ctx.fillRect(8, -52, 8, 30);
  ctx.strokeStyle = PALETTE.shirtBlue;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(14, -60);
  ctx.lineTo(26, -44 + swing * 8);
  ctx.moveTo(-14, -60);
  ctx.lineTo(-26, -44 - swing * 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(2, -76, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.strawHat;
  ctx.beginPath();
  ctx.ellipse(2, -84, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-10, -96, 24, 12);
  ctx.strokeStyle = "#3a2a18";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, -80);
  ctx.lineTo(2, -78);
  ctx.moveTo(10, -80);
  ctx.lineTo(4, -78);
  ctx.stroke();
  ctx.fillStyle = "#3a2a18";
  ctx.fillRect(-2, -70, 12, 3);
  // Carving fork raised in his right hand.
  ctx.strokeStyle = PALETTE.bladeSteel;
  ctx.lineWidth = 3;
  const hy = -44 + swing * 8;
  ctx.beginPath();
  ctx.moveTo(26, hy);
  ctx.lineTo(34, hy - 22);
  ctx.moveTo(34, hy - 22);
  ctx.lineTo(30, hy - 30);
  ctx.moveTo(34, hy - 22);
  ctx.lineTo(38, hy - 30);
  ctx.stroke();
  ctx.restore();

  if (f.gap < 70) {
    ctx.fillStyle = "#d43d2a";
    ctx.font = "bold 30px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("!", x, y - 112);
  }
}

function paintOven(ctx, o) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.fillStyle = "#3a352f";
  ctx.fillRect(52, -26, 14, 26);
  ctx.fillStyle = "rgba(220, 220, 220, 0.7)";
  ctx.beginPath();
  ctx.arc(59, -34, 7, 0, Math.PI * 2);
  ctx.arc(64, -46, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ovenIron;
  ctx.fillRect(0, 0, o.w, o.h);
  ctx.fillStyle = "#4a4440";
  ctx.fillRect(0, 0, o.w, 10);
  const flicker = 0.75 + Math.sin(Date.now() / 90 + o.x) * 0.25;
  ctx.fillStyle = "rgba(255, 123, 36, " + flicker.toFixed(2) + ")";
  ctx.fillRect(12, 26, 50, 44);
  ctx.strokeStyle = "#ffcf3f";
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 26, 50, 44);
  ctx.strokeStyle = "#1c1210";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(12, 48);
  ctx.lineTo(62, 48);
  ctx.stroke();
  ctx.fillStyle = "#ffd23e";
  ctx.beginPath();
  ctx.moveTo(37, 78);
  ctx.lineTo(48, 92);
  ctx.lineTo(26, 92);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#1c1210";
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("HOT", 37, 90);
  ctx.restore();
}

function paintCleaver(ctx, o) {
  ctx.save();
  ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
  if (!o.down) ctx.rotate(Math.sin(Date.now() / 160 + o.x) * 0.35);
  ctx.fillStyle = PALETTE.handleWood;
  ctx.fillRect(-13, -46, 26, 18);
  ctx.fillStyle = "#2e1f12";
  ctx.beginPath();
  ctx.arc(-6, -37, 2, 0, Math.PI * 2);
  ctx.arc(6, -37, 2, 0, Math.PI * 2);
  ctx.fill();
  // Wide steel blade with a slanted cutting edge.
  ctx.fillStyle = PALETTE.bladeSteel;
  ctx.beginPath();
  ctx.moveTo(-16, -28);
  ctx.lineTo(16, -28);
  ctx.lineTo(16, 12);
  ctx.lineTo(-16, 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#9aa7ad";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#5b6b72";
  ctx.beginPath();
  ctx.arc(6, -18, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10, -24);
  ctx.lineTo(8, -24);
  ctx.stroke();
  ctx.restore();
}

function paintCorn(ctx, c, time) {
  ctx.save();
  ctx.translate(c.x, c.y + Math.sin(time * 3 + c.x) * 3);
  ctx.fillStyle = PALETTE.cornGold;
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 15, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8a13a";
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.arc(i * 4, -4 + Math.abs(i) * 5, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.cornLeaf;
  ctx.beginPath();
  ctx.moveTo(-10, 6);
  ctx.quadraticCurveTo(-16, 18, -8, 20);
  ctx.lineTo(-2, 10);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(10, 6);
  ctx.quadraticCurveTo(16, 18, 8, 20);
  ctx.lineTo(2, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function paintHeart(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.3, y, x - s * 0.6, y - s, x, y - s * 0.3);
  ctx.bezierCurveTo(x + s * 0.6, y - s, x + s * 1.3, y, x, y + s * 0.9);
  ctx.fill();
}

function paintHUD(ctx, w) {
  ctx.fillStyle = PALETTE.hudShade;
  ctx.fillRect(0, 0, CONFIG.width, 52);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, 52, CONFIG.width, 3);

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = PALETTE.hudInk;
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("SCORE  " + Math.floor(w.score), 18, 36);
  ctx.font = "bold 22px sans-serif";
  ctx.fillText(Math.floor(w.distance) + " m", 330, 35);
  ctx.fillStyle = PALETTE.cornGold;
  ctx.fillText("🌽 " + w.corn, 480, 35);

  for (let i = 0; i < CONFIG.livesStart; i++) {
    ctx.fillStyle = i < w.lives ? "#ff4d6d" : "rgba(255,255,255,0.25)";
    paintHeart(ctx, 640 + i * 36, 26, 11);
  }

  const p = Math.min(1, w.distance / CONFIG.escapeAt);
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.fillRect(800, 18, 220, 16);
  ctx.fillStyle = "#5da23c";
  ctx.fillRect(800, 18, 220 * p, 16);
  ctx.strokeStyle = "#fff6e0";
  ctx.lineWidth = 2;
  ctx.strokeRect(800, 18, 220, 16);
  ctx.fillStyle = PALETTE.hudInk;
  ctx.font = "bold 15px sans-serif";
  ctx.fillText("ESCAPE", 1030, 33);

  ctx.textAlign = "right";
  ctx.font = "bold 15px sans-serif";
  ctx.fillStyle = SoundFX.isMuted() ? "#ff9d9d" : "rgba(255,246,224,0.75)";
  ctx.fillText(SoundFX.isMuted() ? "M: MUTED" : "M: SOUND ON", 1262, 33);

  if (w.bannerLeft > 0) {
    ctx.textAlign = "center";
    ctx.font = "bold 26px sans-serif";
    ctx.fillStyle = "#ffcf3f";
    ctx.fillText(w.banner, CONFIG.width / 2, 96);
  }
}

function paintPanel(ctx, x, y, w, h) {
  ctx.fillStyle = "rgba(24, 12, 4, 0.78)";
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
}

function paintTitle(ctx, w) {
  paintFarmyard(ctx, w);
  ctx.fillStyle = "rgba(24, 12, 4, 0.38)";
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

  // Mascot turkey, big, on the right — clear of the text and the panel.
  const mascot = { x: 1075, y: 340, vy: 0, width: 64, height: 58, sliding: false, slideLeft: 0, jumpsUsed: 0, grounded: true, stride: w.time * 2, grace: 0 };
  ctx.save();
  ctx.scale(1.9, 1.9);
  ctx.translate(1075 / 1.9 - 1075, 340 / 1.9 - 340);
  paintTurkey(ctx, mascot, w.time);
  ctx.restore();
  // The farmer, waiting on the left.
  paintFarmer(ctx, { gap: 640 - 130, stride: w.time * 2, lunge: 0 }, 640, w.time);

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffcf3f";
  ctx.font = "bold 84px sans-serif";
  ctx.fillText("TURKEY RUN", 640, 118);
  ctx.fillStyle = "#fff6e0";
  ctx.font = "bold 34px sans-serif";
  ctx.fillText("A Thanksgiving Escape", 640, 164);
  ctx.font = "20px sans-serif";
  ctx.fillText("The farmer is coming. The oven is hot. The cleaver is sharp.", 640, 200);
  ctx.fillText("Dodge it all — grab the corn — and run 1500 m to freedom.", 640, 228);

  paintPanel(ctx, 390, 300, 500, 92);
  ctx.fillStyle = "#fff6e0";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("CLICK  or press  SPACE  to run", 640, 336);
  ctx.font = "18px sans-serif";
  ctx.fillStyle = "#ffcf3f";
  ctx.fillText("SPACE / ↑ jump ×2   •   ↓ slide   •   P pause   •   M sound", 640, 368);

  if (w.best > 0) {
    ctx.fillStyle = "#fff6e0";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("BEST SCORE: " + w.best, 640, 428);
  }
  ctx.fillStyle = "rgba(255,246,224,0.7)";
  ctx.font = "15px sans-serif";
  ctx.fillText("An original game — drawn and sounded with code, no copied art.", 640, 458);
}

function paintCaughtFarmer(ctx) {
  // Big farmer on the left, holding the turkey up by its feet — clear of the panel.
  ctx.save();
  ctx.translate(150, 380);
  ctx.scale(1.5, 1.5);
  ctx.fillStyle = PALETTE.shirtBlue;
  ctx.fillRect(-16, -66, 34, 34);
  ctx.fillStyle = PALETTE.overallsBlue;
  ctx.fillRect(-14, -52, 30, 22);
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(2, -76, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.strawHat;
  ctx.beginPath();
  ctx.ellipse(2, -84, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-10, -96, 24, 12);
  ctx.fillStyle = "#1c1210";
  ctx.font = "bold 14px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("GOTCHA!", 2, -106);
  // Raised arm gripping the turkey's feet.
  ctx.strokeStyle = PALETTE.shirtBlue;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(14, -60);
  ctx.lineTo(34, -78);
  ctx.stroke();
  // The turkey, upside down, dangling from his hand at chest height.
  ctx.save();
  ctx.translate(38, -72);
  ctx.rotate(Math.PI);
  const t = { x: 0, y: 0, vy: 0, width: 64, height: 58, sliding: false, slideLeft: 0, jumpsUsed: 0, grounded: true, stride: 0, grace: 0 };
  paintTurkey(ctx, t, 0);
  ctx.restore();
  ctx.restore();
}

function paintEnding(ctx, w, escaped) {
  paintFarmyard(ctx, w);
  ctx.fillStyle = escaped ? "rgba(20, 60, 20, 0.55)" : "rgba(40, 8, 4, 0.6)";
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

  if (escaped) {
    for (let i = 0; i < 60; i++) {
      const x = (i * 211 + w.time * 40) % 1280;
      const y = (i * 137 + w.time * 90) % 480;
      ctx.fillStyle = ["#ffcf3f", "#ff4d6d", "#5da23c", "#3f6fb5"][i % 4];
      ctx.fillRect(x, y, 8, 5);
    }
    // Free turkey, big, on the right — clear of the score panel.
    const free = { x: 1075, y: 340, vy: 0, width: 64, height: 58, sliding: false, slideLeft: 0, jumpsUsed: 0, grounded: true, stride: w.time * 2, grace: 0 };
    ctx.save();
    ctx.scale(1.8, 1.8);
    ctx.translate(1075 / 1.8 - 1075, 340 / 1.8 - 340);
    paintTurkey(ctx, free, w.time);
    ctx.restore();
  } else {
    // Farmer with the caught turkey, on the left — clear of the panel.
    paintCaughtFarmer(ctx);
  }

  ctx.textAlign = "center";
  ctx.fillStyle = escaped ? "#7dff8a" : "#ff6b5e";
  ctx.font = "bold 76px sans-serif";
  ctx.fillText(escaped ? "ESCAPED!" : "CAUGHT!", 640, 108);
  ctx.fillStyle = "#fff6e0";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText(
    escaped ? "The turkey made it past the farm — Thanksgiving is cancelled!" : "Thanksgiving dinner is served… better luck next run!",
    640, 152
  );

  paintPanel(ctx, 420, 180, 440, 150);
  ctx.fillStyle = "#fff6e0";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("SCORE  " + Math.floor(w.score), 640, 222);
  ctx.font = "22px sans-serif";
  ctx.fillText("Distance: " + Math.floor(w.distance) + " m    •    Corn: " + w.corn, 640, 258);
  ctx.fillText("Best score: " + w.best, 640, 292);
  ctx.fillStyle = "#ffcf3f";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("Press R  or  CLICK  to run again", 640, 372);
}

function paintPaused(ctx) {
  ctx.fillStyle = "rgba(24, 12, 4, 0.6)";
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff6e0";
  ctx.font = "bold 64px sans-serif";
  ctx.fillText("PAUSED", 640, 220);
  ctx.font = "24px sans-serif";
  ctx.fillText("Press P or CLICK to keep running", 640, 264);
}

function renderGame(ctx, w) {
  ctx.save();
  if (w.shake > 0) {
    ctx.translate((Math.random() - 0.5) * w.shake * 24, (Math.random() - 0.5) * w.shake * 24);
  }
  if (w.state === "title") {
    paintTitle(ctx, w);
  } else if (w.state === "caught") {
    paintEnding(ctx, w, false);
  } else if (w.state === "escaped") {
    paintEnding(ctx, w, true);
  } else {
    paintFarmyard(ctx, w);
    // Dust puffs behind the turkey's feet.
    for (const d of w.dust) {
      ctx.fillStyle = "rgba(190, 150, 100, " + Math.max(0, d.life * 1.4).toFixed(2) + ")";
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const c of w.corns) paintCorn(ctx, c, w.time);
    for (const o of w.obstacles) {
      if (o.kind === "oven") paintOven(ctx, o);
      else paintCleaver(ctx, o);
    }
    paintFarmer(ctx, w.farmer, w.turkey.x, w.time);
    paintTurkey(ctx, w.turkey, w.time);
    paintHUD(ctx, w);
    if (w.state === "paused") paintPaused(ctx);
  }
  ctx.restore();
}
