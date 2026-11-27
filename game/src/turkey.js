// Gobble Dash — the turkey. A plump original bird drawn from canvas shapes:
// brown body, fanned tail, red wattle, orange beak, skinny legs that scissor
// as it runs. Jump, slide, stumble and gobble are all states here.
import { TURKEY, VIEW } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.y = VIEW.groundY - TURKEY.h; // top of the bird
    this.vy = 0;
    this.onGround = true;
    this.sliding = false;
    this.slideLeft = 0;
    this.runPhase = 0;
    this.stumble = 0; // seconds of wobble after a hit
    this.dead = false;
  }

  get x() { return TURKEY.x; }
  get w() { return TURKEY.w; }
  get h() { return this.sliding ? TURKEY.slideH : TURKEY.h; }
  get bottom() { return this.y + this.h; }

  jump(sound) {
    if (!this.onGround || this.dead) return false;
    this.vy = TURKEY.jumpV;
    this.onGround = false;
    this.sliding = false;
    if (sound) sound.jump();
    return true;
  }

  startSlide(sound) {
    if (!this.onGround || this.dead || this.sliding) return;
    this.sliding = true;
    this.slideLeft = TURKEY.slideTime;
    if (sound) sound.slide();
  }

  hurt() {
    this.stumble = 0.9;
  }

  update(dt, slideHeld, sound) {
    if (this.dead) return;
    this.runPhase += dt * 14;
    if (this.stumble > 0) this.stumble -= dt;
    if (slideHeld && this.onGround) this.startSlide(sound);
    if (this.sliding) {
      this.slideLeft -= dt;
      if (this.slideLeft <= 0) this.sliding = false;
    }
    if (!this.onGround) {
      this.vy += TURKEY.gravity * dt;
      this.y += this.vy * dt;
      if (this.bottom >= VIEW.groundY) {
        this.y = VIEW.groundY - this.h;
        this.vy = 0;
        this.onGround = true;
      }
    }
  }

  draw(ctx) {
    const x = this.x;
    const y = this.y;
    const w = this.w;
    const h = this.h;
    const wobble = this.stumble > 0 ? Math.sin(this.stumble * 40) * 4 : 0;
    ctx.save();
    ctx.translate(x + w / 2 + wobble, y + h);
    if (this.sliding) {
      ctx.scale(1.25, 0.62);
      ctx.translate(-w * 0.4, -h * 0.4);
    }
    const legSwing = this.onGround ? Math.sin(this.runPhase) * 10 : 6;
    // Legs
    ctx.strokeStyle = '#e8912d';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -6); ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(8, -6); ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();
    // Tail fan
    ctx.fillStyle = '#8a5a2b';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate((i * 0.38) - 0.15);
      ctx.beginPath();
      ctx.ellipse(4, -52, 9, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#c98a3d';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate((i * 0.38) - 0.15);
      ctx.beginPath();
      ctx.ellipse(4, -50, 5, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.ellipse(0, -28, 26, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(-2, -24, 18, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing
    const flap = this.onGround ? Math.sin(this.runPhase * 2) * 3 : -8;
    ctx.fillStyle = '#5a3a1e';
    ctx.beginPath();
    ctx.ellipse(-6, -26 + flap, 13, 9, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Head
    ctx.fillStyle = '#7a4a26';
    ctx.beginPath();
    ctx.arc(16, -52, 11, 0, Math.PI * 2);
    ctx.fill();
    // Beak + snood + wattle (the turkey giveaways)
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(24, -54); ctx.lineTo(36, -50); ctx.lineTo(24, -47);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d43d2a';
    ctx.beginPath();
    ctx.arc(25, -47, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0492f';
    ctx.beginPath();
    ctx.ellipse(20, -42, 4, 6, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Eye (wide when stumbling)
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(19, -55, this.stumble > 0 ? 4.2 : 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(20, -55, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
