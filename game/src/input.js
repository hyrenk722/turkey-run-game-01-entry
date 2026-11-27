// Turkey Run — keyboard and pointer input, delivered as a small action queue.
"use strict";

const Input = (function () {
  const pending = [];
  let jumpDown = false;

  function enqueue(action) { pending.push(action); }

  function keyDown(e) {
    if (e.repeat) return;
    switch (e.code) {
      case "Space":
      case "ArrowUp":
      case "KeyW":
        e.preventDefault();
        jumpDown = true;
        enqueue("jump");
        break;
      case "ArrowDown":
      case "KeyS":
        e.preventDefault();
        enqueue("slide");
        break;
      case "KeyR":
        enqueue("restart");
        break;
      case "KeyP":
        enqueue("pause");
        break;
      case "KeyM":
        enqueue("mute");
        break;
      case "Enter":
        enqueue("confirm");
        break;
      default:
        break;
    }
  }

  function keyUp(e) {
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") jumpDown = false;
  }

  function bind(canvas) {
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);
    canvas.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      SoundFX.unlock();
      enqueue("tap");
    });
    canvas.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  }

  return {
    bind: bind,
    drain: function () { return pending.splice(0, pending.length); },
    isJumpHeld: function () { return jumpDown; },
  };
})();
