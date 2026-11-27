// Keyboard and mouse input, kept apart from the simulation so the game can be
// driven by a real player, by a click, or by the screenshot autopilot.
// Every action is an edge: holding a key does not repeat it.

export const ACTION = {
  jump: 'jump',
  duck: 'duck',
  hide: 'hide',
  start: 'start',
  restart: 'restart',
  pause: 'pause',
  mute: 'mute',
  next: 'next',
};

/** Keys that jump, duck, hide, start, pause and mute. */
const KEYMAP = {
  Space: ACTION.jump,
  ArrowUp: ACTION.jump,
  KeyW: ACTION.jump,
  ArrowDown: ACTION.duck,
  KeyS: ACTION.duck,
  KeyH: ACTION.hide,
  Enter: ACTION.start,
  KeyR: ACTION.restart,
  KeyP: ACTION.pause,
  KeyM: ACTION.mute,
  KeyN: ACTION.next,
};

/**
 * A tiny queue of actions pressed since the last frame. `consume` takes one
 * action; `duckHeld` stays true while the duck key is held down.
 */
export function createInput(canvas) {
  const queue = [];
  let duckHeld = false;
  let pointerDown = false;

  function press(action) {
    if (queue[queue.length - 1] !== action) queue.push(action);
  }

  function onKeyDown(event) {
    const action = KEYMAP[event.code];
    if (!action) return;
    event.preventDefault();
    if (event.repeat) return;
    if (action === ACTION.duck) duckHeld = true;
    press(action);
  }

  function onKeyUp(event) {
    if (KEYMAP[event.code] === ACTION.duck) duckHeld = false;
  }

  function onPointerDown(event) {
    event.preventDefault();
    pointerDown = true;
    press(ACTION.jump);
  }

  function onPointerUp() {
    pointerDown = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);

  return {
    consume(action) {
      const index = queue.indexOf(action);
      if (index === -1) return false;
      queue.splice(index, 1);
      return true;
    },
    has(action) {
      return queue.includes(action);
    },
    clear() {
      queue.length = 0;
    },
    get duckHeld() {
      return duckHeld;
    },
    get pointerDown() {
      return pointerDown;
    },
    /** Clickable rectangles for menus: [x, y, w, h, action]. */
    buttons: [],
    clickAt(x, y) {
      for (const [bx, by, bw, bh, action] of this.buttons) {
        if (x >= bx && x <= bx + bw && y >= by && y <= by + bh) return action;
      }
      return null;
    },
  };
}
