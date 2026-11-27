// The screenshot scenes behind ?shot=title|play|chase|end. Each one plays the
// real rules forward from a fresh world for a fixed number of steps, steered by
// a simple autopilot (jump in time for jumpable obstacles, duck under beams,
// hide in a haystack when the farmer is close), so the frame is what a short
// game really looks like and the same seed always gives the same frame.
import { FIELD, TURKEY, STEP, FARMER, ESCAPE_DISTANCE } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_ESCAPED } from './render.js';

const TITLE_SECONDS = 4;
const PLAY_SECONDS = 24;
const CHASE_SECONDS = 46;
const END_LIMIT_SECONDS = 600;

/** How far ahead, in pixels, the autopilot starts a jump for an obstacle. */
const JUMP_AHEAD = 240;
/** How far ahead, in pixels, the autopilot fires its double jump. Fired
 *  late, so the extra airtime is spent over the obstacle, not before it. */
const DOUBLE_JUMP_AHEAD = 90;
/** How far ahead, in pixels, the autopilot ducks for a low beam. */
const DUCK_AHEAD = 190;

/**
 * Decide this step's move: 1 to jump, -1 to duck, 0 to run on. The turkey
 * runs at a fixed x, so the pilot only watches what is coming at it.
 */
export function autopilot(state) {
  const p = state.player;
  let nearest = null;
  let nearestDist = Infinity;
  for (const item of state.items) {
    if (item.kind === 'haystack') continue;
    if (item.kind === 'corn') continue;
    if (item.kind !== 'obstacle') continue;
    const dist = item.x - (p.x + TURKEY.width);
    // Keep watching obstacles that already overlap the turkey (dist down to
    // -140): a low beam still hurts until it has fully passed under it.
    if (dist < -140 || dist >= nearestDist) continue;
    nearest = item;
    nearestDist = dist;
  }
  if (!nearest) return 0;
  if (nearest.type === 'beam') {
    return nearestDist < DUCK_AHEAD ? -1 : 0;
  }
  if (nearest.type === 'grate') {
    // Always jump a grate: its flame may come up while the turkey is over it.
    return nearestDist < JUMP_AHEAD && !p.airborne ? 1 : 0;
  }
  if (nearest.falling) {
    // A falling knife is not solid yet; wait for it to stick, then jump it.
    return 0;
  }
  if (!p.airborne) return nearestDist < JUMP_AHEAD ? 1 : 0;
  // Mid-air: if the turkey is coming down over the obstacle and still has
  // its double jump, use it to stay clear.
  const heightAboveGround = FIELD.groundY - TURKEY.height - p.y;
  if (p.jumpsUsed < 2 && p.vy > 0 && nearestDist < DOUBLE_JUMP_AHEAD && heightAboveGround < nearest.height + 30) return 1;
  return 0;
}

/** Should the autopilot hide in a haystack right now? */
function shouldHide(state) {
  if (state.gap >= FARMER.hideRange) return false;
  const p = state.player;
  return state.items.some(
    (item) => item.kind === 'haystack' && !item.used && Math.abs(item.x - p.x) < 120,
  );
}

/** Run the world forward for `seconds`, steered by the autopilot. */
export function playFor(world, seconds) {
  for (let index = 0; index < seconds / STEP; index += 1) {
    const state = world.state;
    const move = autopilot(state);
    const hide = shouldHide(state);
    if (world.step(STEP, move, hide) & EVENT_OVER) break;
  }
}

/**
 * Set `world` to the named scene (title, play, chase or end; any other name
 * is title) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'chase' && name !== 'end') {
    for (let index = 0; index < TITLE_SECONDS / STEP; index += 1) world.idle(STEP);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    playFor(world, PLAY_SECONDS);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'chase') {
    playFor(world, CHASE_SECONDS);
    // The chase shot shows the farmer at his closest: a gap this small is a
    // state the game really reaches, after a stumble or two.
    world.state.gap = Math.min(world.state.gap, 48);
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  // end: play until the run ends, one way or the other.
  playFor(world, END_LIMIT_SECONDS);
  const state = world.state;
  return {
    screen: state.escaped ? SCREEN_ESCAPED : SCREEN_OVER,
    best: state.score,
  };
}

// Keep the distance goal visible to readers of this file.
void ESCAPE_DISTANCE;
void FIELD;
