/* Temporary local developer controls. Not saved to player settings and hidden behind F8. */
const DevTools = {
  speed: false,
  creative: false,
  el: null,
  factor() { return this.creative ? 4 : (this.speed ? 2 : 1); },
  init() {
    if (this.el) return;
    if (!/[?&]dev=1/.test(location.search)) return;   // hidden in the shipped build: add ?dev=1 to the URL to enable F6/F7/F8
    const ui = document.getElementById('ui');
    const el = document.createElement('section');
    el.id = 'devtools';
    el.className = 'hidden';
    el.innerHTML = `
      <div class="dev-head"><span>DEV PANEL</span><span>F8</span></div>
      <div class="dev-actions">
        <button type="button" data-dev="speed">2× SPEED <kbd>F6</kbd></button>
        <button type="button" data-dev="creative">CREATIVE <kbd>F7</kbd></button>
      </div>
      <div class="dev-state">Normal speed · collisions on</div>`;
    ui.appendChild(el); this.el = el;
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-dev]'); if (!b) return;
      if (b.dataset.dev === 'speed') this.setSpeed(!this.speed);
      if (b.dataset.dev === 'creative') this.setCreative(!this.creative);
    });
    const key = e => {
      if (e.repeat || (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) return;
      if (e.code === 'F8') { e.preventDefault(); this.togglePanel(); }
      if (e.code === 'F6') { e.preventDefault(); this.setSpeed(!this.speed); }
      if (e.code === 'F7') { e.preventDefault(); this.setCreative(!this.creative); }
    };
    window.addEventListener('keydown', key);
    this.keyHandler = key;
    // Reapply on scene transitions, so title, dialogue, battles and cutscenes all inherit the selected rate.
    this.game = window.__game;
    if (this.game && this.game.events) this.game.events.on('step', this.applyAll, this);
    this.refresh();
  },
  togglePanel() { if (this.el) this.el.classList.toggle('hidden'); },
  setSpeed(v) { this.speed = !!v; if (v) this.creative = false; this.applyAll(); this.refresh(); },
  setCreative(v) { this.creative = !!v; if (v) this.speed = false; this.applyAll(); this.refresh(); },
  applyAll() {
    const g = this.game || window.__game; if (!g) return;
    const rate = this.factor();
    for (const scene of g.scene.getScenes(true)) {
      if (scene.time && scene.time.timeScale !== rate) scene.time.timeScale = rate;
      if (scene.tweens && scene.tweens.timeScale !== rate) scene.tweens.timeScale = rate;
    }
  },
  refresh() {
    if (!this.el) return;
    this.el.querySelector('[data-dev="speed"]').classList.toggle('active', this.speed);
    this.el.querySelector('[data-dev="creative"]').classList.toggle('active', this.creative);
    this.el.querySelector('.dev-state').textContent = this.creative
      ? 'CREATIVE · 4× speed · free flight · extended reach'
      : this.speed ? '2× speed · collisions normal' : 'Normal speed · collisions on';
  }
};
