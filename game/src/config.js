// Gobble Dash — tuning constants. One place for every number that shapes
// how the escape feels: speed, gravity, stages, farmer pressure, scoring.
export const VIEW = { w: 960, h: 540, groundY: 470 };

export const TURKEY = {
  x: 170,
  w: 64,
  h: 58,
  jumpV: -760,
  gravity: 2350,
  slideH: 30,
  slideTime: 0.55,
};

export const RUN = {
  startSpeed: 260,
  maxSpeed: 560,
  accelPerMetre: 0.22,
  escapeDistance: 1000, // metres to the woods: reach it and the turkey lives
  startLives: 3,
};

// Stages the run travels through, farmyard first, kitchen last. Each stage
// has its own palette, scenery and obstacle mix; difficulty rises with it.
export const STAGES = [
  {
    name: 'FARMYARD',
    from: 0,
    sky: ['#ffd98a', '#f7b95c'],
    ground: '#a9713f',
    grass: '#7fae4c',
    obstacles: ['fence', 'hay', 'pumpkin'],
    spawnGap: [420, 700],
  },
  {
    name: 'BARNYARD',
    from: 350,
    sky: ['#f9b06a', '#e07f4a'],
    ground: '#96603a',
    grass: '#8aa84e',
    obstacles: ['fence', 'hay', 'knife', 'pumpkin'],
    spawnGap: [380, 620],
  },
  {
    name: 'KITCHEN',
    from: 700,
    sky: ['#e8896b', '#c65a4a'],
    ground: '#7c4a33',
    grass: '#6f7f45',
    obstacles: ['oven', 'knife', 'fence', 'hay'],
    spawnGap: [340, 560],
  },
];

export const SCORE = {
  corn: 25,
  perMetre: 1,
  nearMiss: 15,
  stageBonus: 150,
};

export const FARMER = {
  startGap: 150, // pixels of breathing room behind the turkey
  catchGap: 8,
  gainOnHit: 62, // farmer closes in this far when the turkey stumbles
  recoverPerSecond: 7, // clean running slowly buys room again
  maxGap: 190,
};
