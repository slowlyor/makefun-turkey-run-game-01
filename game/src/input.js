// Gobble Dash — keyboard + mouse input. The game polls a small edge-triggered
// queue each frame, so a jump pressed between frames is never lost.
export class Input {
  constructor(canvas, onAction) {
    this.queue = [];
    this.held = new Set();
    this.onAction = onAction; // (action) => void, for menu clicks / restarts
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();
      if ([' ', 'arrowup', 'arrowdown'].includes(key)) e.preventDefault();
      this.held.add(key);
      this.queue.push(key);
      if (this.onAction) this.onAction(key);
    });
    window.addEventListener('keyup', (e) => this.held.delete(e.key.toLowerCase()));
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.queue.push('click');
      if (this.onAction) this.onAction('click');
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  take(action) {
    const i = this.queue.indexOf(action);
    if (i >= 0) { this.queue.splice(i, 1); return true; }
    return false;
  }

  jumpPressed() {
    return this.take(' ') || this.take('arrowup') || this.take('w') || this.take('click');
  }

  slideHeld() {
    return this.held.has('arrowdown') || this.held.has('s');
  }

  drain() { this.queue.length = 0; }
}
