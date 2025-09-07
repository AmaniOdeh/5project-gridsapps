
export class UI {
  constructor(bus){
    this.bus = bus;
    this.refs = {
      start: document.getElementById('ovStart'),
      pause: document.getElementById('ovPause'),
      over: document.getElementById('ovGameOver'),
      stScore: document.getElementById('stScore'),
      stHigh: document.getElementById('stHigh'),
      stLives: document.getElementById('stLives'),
      stLevel: document.getElementById('stLevel'),
      stPower: document.getElementById('stPower'),
      ovScore: document.getElementById('ovScore'),
      ovBest: document.getElementById('ovBest'),
      log: document.getElementById('log')
    };
    // Subscribe
    bus.on('hud', d => this.setHUD(d));
    bus.on('pause', () => this.show(this.refs.pause, true));
    bus.on('resume', () => this.show(this.refs.pause, false));
    bus.on('level', lv => this.log(`Level up → ${lv}`));
    bus.on('power', p => this.log(`Power-up: ${p.kind} for ${Math.round(p.ms/1000)}s`));
    bus.on('life', l => this.log(`Life lost → ${l}`));
    bus.on('score', s => this.log(`Score → ${s}`));
    bus.on('gameover', s => { this.show(this.refs.over, true); this.setOver(s); });
  }

  setHUD({score, high, lives, level, power}){
    this.refs.stScore.textContent = `Score: ${score}`;
    this.refs.stHigh.textContent = `High: ${high}`;
    this.refs.stLives.textContent = `Lives: ${lives}`;
    this.refs.stLevel.textContent = `Level: ${level}`;
    this.refs.stPower.textContent = `Power: ${power}`;
  }
  setOver({score, high}){
    this.refs.ovScore.textContent = score;
    this.refs.ovBest.textContent = high;
  }
  show(el, on){ el.style.display = on ? 'grid' : 'none'; }
  log(text){
    const d = document.createElement('div');
    d.textContent = `${new Date().toLocaleTimeString()} — ${text}`;
    this.refs.log.appendChild(d);
    this.refs.log.scrollTop = this.refs.log.scrollHeight;
  }
}
