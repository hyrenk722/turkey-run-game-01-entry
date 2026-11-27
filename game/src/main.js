// Turkey Run — boot, game loop and the state machine that routes input.
// A ?shot= scene renders once and freezes; live play runs every frame.
"use strict";

(function () {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const world = makeWorld();
  recallBest(world);
  Input.bind(canvas);

  const shot = Shots.sceneName();
  const frozen = shot !== "" && Shots.applyScene(world, shot);

  function beginRun() {
    SoundFX.unlock();
    SoundFX.gobble();
    resetRun(world);
  }

  function routeAction(action) {
    switch (world.state) {
      case "title":
        if (action === "jump" || action === "tap" || action === "confirm") beginRun();
        else if (action === "mute") SoundFX.toggleMute();
        break;
      case "playing":
        if (action === "jump" || action === "tap") turkeyJump(world);
        else if (action === "slide") turkeySlide(world);
        else if (action === "pause") world.state = "paused";
        else if (action === "mute") SoundFX.toggleMute();
        break;
      case "paused":
        if (action === "pause" || action === "jump" || action === "tap" || action === "confirm") world.state = "playing";
        else if (action === "mute") SoundFX.toggleMute();
        break;
      default: // caught | escaped
        if (action === "restart" || action === "jump" || action === "tap" || action === "confirm") beginRun();
        else if (action === "mute") SoundFX.toggleMute();
        break;
    }
  }

  let previous = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - previous) / 1000);
    previous = now;
    const actions = Input.drain();
    for (const a of actions) routeAction(a);
    if (!frozen) updateWorld(world, dt);
    renderGame(ctx, world);
    requestAnimationFrame(tick);
  }

  if (frozen) {
    renderGame(ctx, world);
  } else {
    requestAnimationFrame(tick);
  }
})();
