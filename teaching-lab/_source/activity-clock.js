"use strict";

// Shared countdown for the two four-minute activities. Derive time from a deadline
// so delays in browser callbacks do not extend the activity.
function createActivityClock({duration, onTick}) {
  const display = document.getElementById("time");
  const start = document.getElementById("start");
  const pause = document.getElementById("pause");
  const initialLabel = start.textContent;
  let remaining = duration * 1000;
  let deadline = 0;
  let interval;

  function tick() {
    if (deadline) remaining = Math.max(0, deadline - Date.now());
    const seconds = Math.ceil(remaining / 1000);
    display.textContent = Math.floor(seconds/60) + ":" + String(seconds%60).padStart(2, "0");
    onTick(seconds);
    if (!seconds) {
      clearInterval(interval);
      deadline = 0;
      pause.disabled = true;
      start.hidden = false;
      start.textContent = "Restart activity";
    }
  }

  function resume() {
    deadline = Date.now() + remaining;
    interval = setInterval(tick, 150);
    pause.textContent = "Pause";
    tick();
  }

  pause.addEventListener("click", () => {
    if (!deadline) return resume();
    tick();
    clearInterval(interval);
    deadline = 0;
    if (remaining) pause.textContent = "Resume";
  });

  function reset() {
    clearInterval(interval);
    deadline = 0;
    remaining = duration * 1000;
    start.hidden = false;
    start.textContent = initialLabel;
    pause.disabled = false;
    pause.textContent = "Pause";
    tick();
  }

  return {
    reset,
    start() {
      reset();
      start.hidden = true;
      resume();
    }
  };
}
