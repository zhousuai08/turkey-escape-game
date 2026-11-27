// Gobble Dash — the game loop and screens.
// ?seed=N fixes the world. ?shot=title|play|chase|end (with &seed=N) stages a
// deterministic scene and sets window.__shotReady for a screenshot.

import { FIELD, STEP, BEST_KEY, FARMER, FONT } from './config.js';
import { createRandom } from './random.js';
import { createInput, ACTION } from './input.js';
import { createWorld, EVENT_STUMBLE, EVENT_CORN, EVENT_GOLDEN, EVENT_HIDE, EVENT_CAUGHT, EVENT_ESCAPED, EVENT_STAGE, EVENT_OVER } from './world.js';
import { createAudio } from './audio.js';
import { drawWorld, drawHud, drawTitle, drawOver, drawPause, SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER, SCREEN_ESCAPED } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const input = createInput(canvas);
const audio = createAudio();
const world = createWorld(createRandom(seed));

let screen = SCREEN_TITLE;
let best = Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
let paused = false;
let stageFlash = 0;
let stageFlashText = '';

function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = Math.round(FIELD.width * scale);
  canvas.height = Math.round(FIELD.height * scale);
  canvas.style.width = `${canvas.width}px`;
  canvas.style.height = `${canvas.height}px`;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}
window.addEventListener('resize', resize);
resize();

function say(text) {
  if (statusEl) statusEl.textContent = text;
}

function startRun() {
  world.reset();
  screen = SCREEN_PLAY;
  paused = false;
  stageFlash = 0;
  audio.unlock();
  audio.gobble();
  audio.startMusic();
  say('Run! Jump the fences, duck the beams, dodge the knives.');
}

function endRun() {
  const score = world.state.score;
  if (score > best) {
    best = score;
    window.localStorage.setItem(BEST_KEY, String(best));
  }
  audio.stopMusic();
  screen = world.state.escaped ? SCREEN_ESCAPED : SCREEN_OVER;
  if (world.state.escaped) audio.escaped();
  else audio.caught();
  say(world.state.escaped ? `Escaped! Score ${score}.` : `Caught! Score ${score}. Press R to run again.`);
}

function handleEvents(events) {
  if (events & EVENT_STUMBLE) {
    audio.stumble();
    audio.farmerYell();
    say('Ouch! The farmer is gaining on you!');
  }
  if (events & EVENT_CORN) audio.corn();
  if (events & EVENT_GOLDEN) audio.golden();
  if (events & EVENT_HIDE) {
    audio.hide();
    say('Hidden in the hay. The farmer is searching…');
  }
  if (events & EVENT_STAGE) {
    const stage = world.state.stage;
    stageFlash = 2.2;
    stageFlashText = stage.name === 'Kitchen' ? 'THE KITCHEN — watch the ovens!' : stage.name === 'Barn' ? 'THE BARN — knives and beams!' : 'THE FARMYARD';
    audio.gobble();
  }
  if (events & EVENT_OVER) endRun();
}

function stepGame(dt) {
  const jump = input.consume(ACTION.jump);
  const duck = input.duckHeld;
  const hide = input.consume(ACTION.hide);
  const move = jump ? 1 : duck ? -1 : 0;
  const events = world.step(dt, move, hide);
  handleEvents(events);
  if (stageFlash > 0) stageFlash -= dt;
}

function draw() {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  if (screen === SCREEN_TITLE) {
    drawWorld(ctx, world.state, world.state.time);
    input.buttons = drawTitle(ctx, world.state, best);
  } else if (screen === SCREEN_PLAY) {
    drawWorld(ctx, world.state, world.state.time);
    drawHud(ctx, world.state);
    if (stageFlash > 0) {
      ctx.fillStyle = `rgba(20, 12, 6, ${Math.min(0.85, stageFlash)})`;
      ctx.font = `bold 40px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd23f';
      ctx.fillText(stageFlashText, FIELD.width / 2, 200);
    }
    if (paused) drawPause(ctx);
    input.buttons = [];
  } else {
    drawWorld(ctx, world.state, world.state.time);
    drawHud(ctx, world.state);
    input.buttons = drawOver(ctx, world.state, best);
  }
}

let last = performance.now();
let accumulator = 0;

function frame(now) {
  requestAnimationFrame(frame);
  const elapsed = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (input.consume(ACTION.mute)) {
    const muted = audio.toggleMute();
    say(muted ? 'Sound off.' : 'Sound on.');
  }
  if (screen === SCREEN_TITLE) {
    // The farm idles behind the title while the turkey waits.
    world.idle(STEP);
    if (input.consume(ACTION.start) || input.consume(ACTION.jump) || input.consume(ACTION.restart)) startRun();
    draw();
    return;
  }
  if (screen === SCREEN_PLAY) {
    if (input.consume(ACTION.pause)) {
      paused = !paused;
      say(paused ? 'Paused.' : 'Running!');
    }
    if (!paused) {
      accumulator += elapsed;
      while (accumulator >= STEP) {
        stepGame(STEP);
        accumulator -= STEP;
        if (world.state.over) break;
      }
    }
    draw();
    return;
  }
  // Over / escaped screens.
  if (input.consume(ACTION.restart) || input.consume(ACTION.jump) || input.consume(ACTION.start)) startRun();
  draw();
}

function runShot(name) {
  const result = stageShot(name, world);
  screen = result.screen;
  if (screen === SCREEN_OVER || screen === SCREEN_ESCAPED) {
    const score = world.state.score;
    if (score > best) best = score;
  }
  draw();
  window.__shotReady = true;
}

// Menu buttons are clicked with the mouse: the canvas pointerdown also jumps,
// so buttons are checked on pointerup through the click position.
canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * FIELD.width;
  const y = ((event.clientY - rect.top) / rect.height) * FIELD.height;
  const action = input.clickAt(x, y);
  if (action === 'start' || action === 'restart') {
    audio.unlock();
    startRun();
  }
});

if (shot) {
  runShot(shot);
} else {
  requestAnimationFrame(frame);
}
