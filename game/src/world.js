// Gobble Dash — the simulation. No drawing, no sound, no input here: the
// world only moves numbers, so the same code can be stepped by the game loop,
// by the screenshot stager and by a Node playtest.
//
// The turkey runs right at a fixed screen x while the world scrolls left.
// The farmer chases from behind: the gap between them shrinks on a clean run
// and jumps shut whenever the turkey stumbles. The turkey escapes by covering
// ESCAPE_DISTANCE metres through three stages: Farmyard, Barn, Kitchen.

import { FIELD, STEP, TURKEY, FARMER, LIVES, INVULNERABLE, HIDE, CORN, OBSTACLE, STAGES, ESCAPE_DISTANCE } from './config.js';

export const EVENT_NONE = 0;
export const EVENT_STUMBLE = 1;
export const EVENT_CORN = 2;
export const EVENT_GOLDEN = 4;
export const EVENT_HIDE = 8;
export const EVENT_CAUGHT = 16;
export const EVENT_ESCAPED = 32;
export const EVENT_STAGE = 64;
export const EVENT_OVER = EVENT_CAUGHT | EVENT_ESCAPED;

export const KIND_OBSTACLE = 'obstacle';
export const KIND_CORN = 'corn';
export const KIND_HAYSTACK = 'haystack';

export function stageFor(distance) {
  for (const stage of STAGES) {
    if (distance < stage.to) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export function createWorld(random) {
  const state = {
    time: 0,
    distance: 0,
    score: 0,
    corn: 0,
    lives: LIVES,
    gap: FARMER.startGap,
    speed: TURKEY.runSpeed,
    stage: STAGES[0],
    over: false,
    escaped: false,
    caught: false,
    player: {
      x: TURKEY.x,
      y: FIELD.groundY - TURKEY.height,
      vy: 0,
      airborne: false,
      jumpsUsed: 0,
      ducking: false,
      hiding: false,
      hideTimer: 0,
      invulnerable: 0,
      boostTimer: 0,
      runCycle: 0,
    },
    items: [],
    spawnX: FIELD.width + 200,
    nextSpawn: 500,
    flameTimer: 0,
    stageAnnounced: false,
  };

  function reset() {
    const fresh = createWorld(random);
    Object.assign(state, fresh);
    state.items = [];
  }

  function spawnObstacle(kind, x) {
    const def = OBSTACLE[kind];
    const item = {
      kind: KIND_OBSTACLE,
      type: kind,
      x,
      width: def.width,
      height: def.height,
      y: FIELD.groundY - def.height,
      passed: false,
      hit: false,
    };
    if (kind === 'knife') {
      // A carving knife falls from the sky with a warning, then sticks in the
      // ground as a jumpable obstacle.
      item.falling = true;
      item.y = -90;
      item.fallSpeed = 620;
    }
    if (kind === 'grate') {
      item.flame = false;
      item.flamePhase = random.range(0, 2.4);
    }
    if (kind === 'beam') {
      // A low beam hangs in the air: its bottom clears a ducking turkey
      // (top at groundY - 34) but not a standing one (top at groundY - 58).
      item.height = 28;
      item.y = FIELD.groundY - TURKEY.height - 10;
    }
    state.items.push(item);
  }

  function spawnCorn(x, golden) {
    state.items.push({
      kind: KIND_CORN,
      golden,
      x,
      y: FIELD.groundY - (golden ? 150 : 96) - random.range(0, 60),
      size: CORN.size,
      taken: false,
    });
  }

  function spawnHaystack(x) {
    state.items.push({
      kind: KIND_HAYSTACK,
      x,
      y: FIELD.groundY - 86,
      width: 92,
      height: 86,
      used: false,
    });
  }

  function spawnAhead() {
    const stage = state.stage;
    const [minGap, maxGap] = stage.spawnGap;
    const x = FIELD.width + random.range(80, 240);
    const roll = random.next();
    if (roll < 0.62) {
      spawnObstacle(random.pick(stage.obstacles), x);
    } else if (roll < 0.82) {
      // A little arc of corn, sometimes golden.
      const golden = random.chance(0.25);
      for (let i = 0; i < 3; i += 1) spawnCorn(x + i * 56, golden && i === 1);
    } else if (roll < 0.94) {
      spawnHaystack(x);
    } else {
      // A knife drops onto the path ahead, then a fence to jump after it.
      spawnObstacle('knife', x + 140);
      spawnObstacle('fence', x + 340);
    }
    state.nextSpawn = random.range(minGap, maxGap);
  }

  function playerBox() {
    const p = state.player;
    const height = p.ducking && !p.airborne ? TURKEY.duckHeight : TURKEY.height;
    // Airborne, the box follows p.y (the turkey's top); on the ground it sits
    // on the ground at the ducking or standing height.
    const y = p.airborne ? p.y : FIELD.groundY - height;
    return { x: p.x, y, width: TURKEY.width, height };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  /** A gentle step for the title screen: the farm scrolls by and the turkey
   *  runs in place, but nothing can hurt it and nothing spawns. */
  function idle(dt) {
    state.time += dt;
    state.player.runCycle += dt * 9;
    const scroll = TURKEY.runSpeed * dt;
    state.distance += (scroll / FIELD.width) * 96;
    for (const item of state.items) item.x -= scroll;
    state.items = state.items.filter((item) => item.x + item.width > -80);
  }

  /** One fixed step. `move` is -1 (duck), 0, or 1 (jump pressed this step);
   *  `hide` is true when the hide key was pressed this step. Returns events. */
  function step(dt, move, hide) {
    if (state.over) return EVENT_NONE;
    let events = EVENT_NONE;
    const p = state.player;
    state.time += dt;

    // Speed grows with distance, and briefly after a haystack hide.
    const targetSpeed = Math.min(
      TURKEY.maxSpeed,
      TURKEY.runSpeed + state.distance * TURKEY.speedPerMetre,
    );
    state.speed = targetSpeed + (p.boostTimer > 0 ? HIDE.boostSpeed : 0);
    if (p.boostTimer > 0) p.boostTimer -= dt;

    // The farmer gains a little every second on a clean run.
    if (!p.hiding) state.gap -= FARMER.gainRate * dt;

    // Hiding: the turkey ducks into a haystack while the farmer searches.
    if (hide && !p.hiding && !p.airborne) {
      for (const item of state.items) {
        if (item.kind === KIND_HAYSTACK && !item.used && Math.abs(item.x - p.x) < 120 && state.gap < FARMER.hideRange) {
          item.used = true;
          p.hiding = true;
          p.hideTimer = HIDE.duration;
          state.gap = Math.min(FARMER.startGap, state.gap + FARMER.hideLoss);
          events |= EVENT_HIDE;
          break;
        }
      }
    }
    if (p.hiding) {
      p.hideTimer -= dt;
      if (p.hideTimer <= 0) {
        p.hiding = false;
        p.boostTimer = HIDE.boostSeconds;
      }
    }

    // Jump, double jump and duck.
    if (move === 1 && !p.hiding) {
      if (!p.airborne) {
        p.vy = -TURKEY.jumpVelocity;
        p.airborne = true;
        p.jumpsUsed = 1;
        p.ducking = false;
      } else if (p.jumpsUsed < 2) {
        p.vy = -TURKEY.doubleJumpVelocity;
        p.jumpsUsed = 2;
      }
    }
    // Duck: on the ground it slides low under beams; in the air it is a
    // fast dive, so the turkey can slam down under a beam it jumped too late for.
    if (move === -1 && !p.hiding) {
      p.ducking = true;
      if (p.airborne) p.vy += TURKEY.gravity * 1.4 * dt;
    } else {
      p.ducking = false;
    }
    if (p.airborne) {
      p.vy += TURKEY.gravity * dt;
      p.y += p.vy * dt;
      if (p.y >= FIELD.groundY - TURKEY.height) {
        p.y = FIELD.groundY - TURKEY.height;
        p.vy = 0;
        p.airborne = false;
        p.jumpsUsed = 0;
      }
    }
    p.runCycle += (state.speed / TURKEY.runSpeed) * dt * 9;

    if (p.invulnerable > 0) p.invulnerable -= dt;

    // Scroll the world; distance only grows while the turkey is not hiding.
    const scroll = p.hiding ? 0 : state.speed * dt;
    state.distance += (scroll / FIELD.width) * 96;
    state.flameTimer += dt;

    // Stage changes as the distance grows.
    const stage = stageFor(state.distance);
    if (stage !== state.stage) {
      state.stage = stage;
      state.stageAnnounced = false;
      events |= EVENT_STAGE;
    }

    // Spawn ahead.
    state.nextSpawn -= scroll;
    if (state.nextSpawn <= 0) spawnAhead();

    const box = playerBox();
    for (const item of state.items) {
      item.x -= scroll;
      if (item.kind === KIND_OBSTACLE && item.falling) {
        item.y += item.fallSpeed * dt;
        if (item.y >= FIELD.groundY - item.height) {
          item.y = FIELD.groundY - item.height;
          item.falling = false;
        }
      }
      if (item.kind === KIND_OBSTACLE && item.type === 'grate') {
        // The flame is up for 1.0s, down for 1.4s, on a staggered phase.
        const cycle = (state.flameTimer + item.flamePhase) % 2.4;
        item.flame = cycle < 1.0;
      }
      if (item.x + item.width < -80) {
        item.gone = true;
        continue;
      }
      if (item.kind === KIND_CORN && !item.taken && overlaps(box, { x: item.x, y: item.y, width: item.size, height: item.size })) {
        item.taken = true;
        state.corn += 1;
        state.score += item.golden ? CORN.goldenPoints : CORN.points;
        // Corn is fuel for the escape: each cob buys a little distance.
        state.gap = Math.min(FARMER.startGap, state.gap + (item.golden ? 6 : 3));
        events |= item.golden ? EVENT_GOLDEN : EVENT_CORN;
      }
      if (item.kind === KIND_OBSTACLE && !item.hit && !item.falling) {
        let hit = false;
        if (item.type === 'beam') {
          // A low beam only hurts a turkey that is not ducking under it.
          hit = !p.ducking && overlaps(box, item);
        } else if (item.type === 'grate') {
          // A flame grate only hurts a turkey on the ground while it burns.
          hit = item.flame && !p.airborne && overlaps(box, { x: item.x, y: FIELD.groundY - 30, width: item.width, height: 30 });
        } else {
          hit = overlaps(box, item);
        }
        if (hit) {
          item.hit = true;
          if (p.invulnerable <= 0) {
            state.lives -= 1;
            state.gap -= FARMER.stumbleGain;
            p.invulnerable = INVULNERABLE;
            events |= EVENT_STUMBLE;
            if (state.lives <= 0) {
              state.over = true;
              state.caught = true;
              events |= EVENT_CAUGHT;
              return events;
            }
          }
        } else if (!item.passed && item.x + item.width < p.x) {
          item.passed = true;
          state.score += 1;
          // Clearing an obstacle cleanly puts a little distance on the farmer.
          state.gap = Math.min(FARMER.startGap, state.gap + 2);
        }
      }
    }
    state.items = state.items.filter((item) => !item.gone && !(item.kind === KIND_CORN && item.taken));

    // The farmer catches up: caught.
    if (state.gap <= 0) {
      state.over = true;
      state.caught = true;
      events |= EVENT_CAUGHT;
      return events;
    }

    // The forest gate: escaped.
    if (state.distance >= ESCAPE_DISTANCE) {
      state.over = true;
      state.escaped = true;
      events |= EVENT_ESCAPED;
    }
    return events;
  }

  return { state, reset, step, idle, stageFor };
}
