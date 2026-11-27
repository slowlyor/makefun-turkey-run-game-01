// Gobble Dash — the world the turkey runs through: the chasing farmer, the
// obstacles it must clear (fences, hay bales, pumpkins, the swinging carving
// knife, the dreaded oven), the corn it grabs, and the three stages from
// farmyard to kitchen. Spawning is seeded-random so a run is fair but fresh.
import { VIEW, STAGES, SCORE, FARMER } from './config.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const KIND = {
  fence:   { w: 26, h: 56, jump: true,  label: 'FENCE' },
  hay:     { w: 54, h: 48, jump: true,  label: 'HAY BALE' },
  pumpkin: { w: 44, h: 34, jump: true,  label: 'PUMPKIN' },
  knife:   { w: 30, h: 96, slide: true, label: 'CARVING KNIFE' },
  oven:    { w: 110, h: 84, jump: true, label: 'OVEN' },
};

export class World {
  constructor(seed = 20261127) {
    this.rng = mulberry32(seed);
    this.reset();
  }

  reset() {
    this.distance = 0;      // metres run
    this.speed = 260;
    this.obstacles = [];
    this.corns = [];
    this.spawnIn = 500;     // px until the next obstacle
    this.cornIn = 260;
    this.farmerGap = FARMER.startGap;
    this.stageIndex = 0;
    this.stageAnnounce = 0;
    this.nearMissFlash = 0;
  }

  stage() {
    let idx = 0;
    for (let i = 0; i < STAGES.length; i++) if (this.distance >= STAGES[i].from) idx = i;
    return STAGES[idx];
  }

  update(dt, turkey, onEvent) {
    const stage = this.stage();
    if (stage !== STAGES[this.stageIndex]) {
      this.stageIndex = STAGES.indexOf(stage);
      this.stageAnnounce = 2.2;
      onEvent('stage', stage);
    }
    if (this.stageAnnounce > 0) this.stageAnnounce -= dt;
    if (this.nearMissFlash > 0) this.nearMissFlash -= dt;

    this.speed = Math.min(560, 260 + this.distance * 0.22);
    const px = this.speed * dt;
    this.distance += (px / 26); // ~26 px on screen is a metre at run speed
    this.farmerGap = Math.min(FARMER.maxGap, this.farmerGap + FARMER.recoverPerSecond * dt);

    // Spawn obstacles.
    this.spawnIn -= px;
    if (this.spawnIn <= 0) {
      const kinds = stage.obstacles;
      const kind = kinds[Math.floor(this.rng() * kinds.length)];
      const gap = stage.spawnGap;
      this.spawnIn = gap[0] + this.rng() * (gap[1] - gap[0]);
      this.obstacles.push({ kind, x: VIEW.w + 40, passed: false, swing: this.rng() * Math.PI * 2 });
      // Sometimes a corn trail arcs over a jumpable obstacle.
      if (KIND[kind].jump && this.rng() < 0.55) {
        for (let i = 0; i < 3; i++) {
          this.corns.push({ x: VIEW.w + 60 + i * 34, y: VIEW.groundY - 150 + Math.abs(i - 1) * 26, got: false });
        }
      }
    }
    this.cornIn -= px;
    if (this.cornIn <= 0) {
      this.cornIn = 320 + this.rng() * 420;
      const n = 3 + Math.floor(this.rng() * 3);
      const baseY = VIEW.groundY - 70 - this.rng() * 90;
      for (let i = 0; i < n; i++) this.corns.push({ x: VIEW.w + 40 + i * 32, y: baseY, got: false });
    }

    // Move everything left; drop what left the screen.
    for (const o of this.obstacles) { o.x -= px; o.swing += dt * 4; }
    for (const c of this.corns) c.x -= px;
    this.obstacles = this.obstacles.filter((o) => o.x > -160);
    this.corns = this.corns.filter((c) => c.x > -30 && !c.got);

    // Corn pickup.
    const tb = { x: turkey.x, y: turkey.y, w: turkey.w, h: turkey.h };
    for (const c of this.corns) {
      if (!c.got && c.x > tb.x - 14 && c.x < tb.x + tb.w && c.y > tb.y - 10 && c.y < tb.y + tb.h + 10) {
        c.got = true;
        onEvent('corn', c);
      }
    }

    // Obstacle collisions and near misses.
    for (const o of this.obstacles) {
      const def = KIND[o.kind];
      const oy = VIEW.groundY - def.h;
      const overlapX = o.x < tb.x + tb.w - 10 && o.x + def.w > tb.x + 8;
      const overlapY = oy < tb.y + tb.h - 6 && oy + def.h > tb.y + 6;
      if (overlapX && overlapY) {
        if (!o.hit) { o.hit = true; onEvent('hit', o); }
      } else if (!o.passed && o.x + def.w < tb.x) {
        o.passed = true;
        // A jump that cleared an obstacle by a whisker is a near miss.
        if (turkey.y < VIEW.groundY - turkey.h - 20) { this.nearMissFlash = 0.7; onEvent('nearmiss', o); }
        else onEvent('clear', o);
      }
    }
  }

  // The farmer closes in after a stumble. Returns true when he catches up.
  stumbleHit() {
    this.farmerGap -= FARMER.gainOnHit;
    return this.farmerGap <= FARMER.catchGap;
  }

  get caught() { return this.farmerGap <= FARMER.catchGap; }
  get escaped() { return this.distance >= 1000; }
  get scoreBonus() { return this.stageIndex * SCORE.stageBonus; }
}

export { KIND };
