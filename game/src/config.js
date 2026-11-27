// Gobble Dash — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Distance, in metres, the turkey must cover to reach the forest and escape. */
export const ESCAPE_DISTANCE = 3000;

/** The turkey runs at a fixed screen x; the world scrolls past it. */
export const TURKEY = {
  x: 300,
  width: 64,
  height: 58,
  duckHeight: 34,
  /** A floaty jump: about 1.1 seconds in the air, so the turkey can clear a
   *  whole obstacle while it passes underneath. */
  jumpVelocity: 1000,
  /** A second jump in mid-air, smaller than the first: it forgives a jump
   *  timed a fraction late and lets the turkey clear wide obstacles. */
  doubleJumpVelocity: 750,
  gravity: 1800,
  runSpeed: 380,
  speedPerMetre: 0.055,
  maxSpeed: 560,
};

/** The farmer starts this many metres behind the turkey. */
export const FARMER = {
  startGap: 220,
  /** Metres per second the farmer gains on a clean run (the turkey must outrun him). */
  gainRate: 1.2,
  /** Metres the farmer gains when the turkey stumbles into an obstacle. */
  stumbleGain: 45,
  /** Metres the farmer loses when the turkey hides in a haystack. */
  hideLoss: 70,
  /** How close the farmer must be for a haystack hide to work. */
  hideRange: 150,
  width: 58,
  height: 96,
};

export const LIVES = 3;

/** Seconds of invulnerability after a stumble, so one obstacle cannot eat two lives. */
export const INVULNERABLE = 1.6;

/** A hide lasts this long; the turkey bursts out with a short speed boost after it. */
export const HIDE = { duration: 1.6, boostSeconds: 1.2, boostSpeed: 120 };

export const CORN = { points: 10, goldenPoints: 25, size: 26 };

/** Obstacle kinds. Jumpable ones are cleared by being airborne over them;
 *  low beams are cleared by ducking under them; flame grates hurt only while
 *  their flame is up and the turkey is on the ground over them. */
export const OBSTACLE = {
  fence: { width: 26, height: 74, jump: true },
  haybale: { width: 64, height: 52, jump: true },
  pin: { width: 46, height: 26, jump: true },
  knife: { width: 18, height: 64, jump: true },
  oven: { width: 84, height: 110, jump: true },
  beam: { width: 70, height: 40, duck: true },
  grate: { width: 56, height: 18, flame: true },
};

/** The three stages of the escape, by distance. Each stage changes the
 *  scenery, the obstacle mix and how fast the world scrolls. */
export const STAGES = [
  {
    name: 'Farmyard',
    from: 0,
    to: 1000,
    obstacles: ['fence', 'haybale', 'pin'],
    spawnGap: [540, 840],
    sky: '#f7c873',
    skyTop: '#f2a65a',
    ground: '#a9713d',
    grass: '#7da23c',
  },
  {
    name: 'Barn',
    from: 1000,
    to: 2000,
    obstacles: ['fence', 'haybale', 'pin', 'knife', 'beam'],
    spawnGap: [500, 780],
    sky: '#a06a45',
    skyTop: '#7a4a33',
    ground: '#6e4a2f',
    grass: '#c9a227',
  },
  {
    name: 'Kitchen',
    from: 2000,
    to: 3000,
    obstacles: ['oven', 'grate', 'knife', 'pin', 'beam'],
    spawnGap: [480, 740],
    sky: '#e8dcc8',
    skyTop: '#c9b18c',
    ground: '#7a5a44',
    grass: '#b3543f',
  },
];

export const PALETTE = {
  turkeyBody: '#8a5a2e',
  turkeyWing: '#6e4522',
  turkeyTail: ['#a0522d', '#d2691e', '#e8a33c', '#c96a2e'],
  turkeyHead: '#e8e4da',
  turkeyWattle: '#e5534b',
  turkeyBeak: '#f2a93b',
  turkeyLeg: '#e8a33c',
  farmerShirt: '#3b6ea5',
  farmerOveralls: '#2f4d6d',
  farmerSkin: '#e8b98a',
  farmerHat: '#d9c27a',
  corn: '#f2c94c',
  cornGolden: '#ffd700',
  knifeBlade: '#d7dce3',
  knifeHandle: '#7a4a26',
  ovenBody: '#4a4a52',
  ovenDoor: '#c96a2e',
  flame: '#ff7a1a',
  flameCore: '#ffd23f',
  hay: '#e3b93e',
  hayDark: '#c99a2a',
  panel: 'rgba(40, 26, 14, 0.82)',
  text: '#fff6e6',
  muted: '#d9c9a8',
  danger: '#e5534b',
  good: '#7dc24a',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-dash.best';
