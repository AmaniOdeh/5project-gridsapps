
import {fitHiDPI, rand, chance, now} from './utils.js';
import {EventBus} from './eventBus.js';
import {Player, Bullet, bulletHitsEnemy, playerHitsEnemy, playerHitsPower} from './entities.js';
import {makeEnemy, maybePowerUp} from './factory.js';
import {loadLevels} from './levelsLoader.js';

export class Game {
  constructor(canvas, bus, settings){
    this.canvas = canvas;
    this.ctx = fitHiDPI(canvas);
    this.bus = bus || new EventBus();
    this.bounds = { w: canvas.getBoundingClientRect().width, h: canvas.getBoundingClientRect().height };
    this.settings = settings;
    this.reset();
    this.handleResize = () => { this.ctx = fitHiDPI(this.canvas); this.bounds = { w:this.canvas.getBoundingClientRect().width, h:this.canvas.getBoundingClientRect().height }; };
    window.addEventListener('resize', this.handleResize);
  }

  async load(){
    this.levels = await loadLevels(); // async
  }

  reset(){
    this.player = new Player( (this.bounds?.w||960)/2 - 14, (this.bounds?.h||580) - 60 );
    this.bullets = [];
    this.enemies = [];
    this.powerups = [];
    this.running = false;
    this.levelIndex = 0;
    this.levelTime = 0;
    this.spawnTimer = 0;
    this.score = 0;
    this.high = Number(localStorage.getItem('sr_high')||0);
    this.lives = 3;
    this.keys = new Set();
    this.lastTime = now();
    this.stars = this.makeStars(120);
  }

  makeStars(n){
    const a=[]; const b=this.bounds;
    for(let i=0;i<n;i++){ a.push({x:Math.random()*b.w, y:Math.random()*b.h, s: Math.random()*1.8+0.2, v: 10+Math.random()*40}); }
    return a;
  }

  inputDown(key){ this.keys.add(key); }
  inputUp(key){ this.keys.delete(key); }
  togglePause(){
    if(!this.running) return;
    this.paused = !this.paused;
    this.bus.emit(this.paused ? 'pause' : 'resume');
  }

  start(){
    this.running = true;
    this.paused = false;
    this.lastTime = now();
    this.loop();
  }

  end(){
    this.running = false;
    if(this.score > this.high){ this.high = this.score; localStorage.setItem('sr_high', String(this.high)); }
    this.bus.emit('gameover', { score:this.score, high:this.high });
  }

  loop(){
    if(!this.running) return;
    const t = now();
    const dt = Math.min(0.04, (t - this.lastTime)/1000);
    this.lastTime = t;
    if(!this.paused){
      this.update(dt, t);
      this.draw();
    }
    requestAnimationFrame(()=>this.loop());
  }

  currentLevel(){ return this.levels?.[this.levelIndex] ?? {id:1, enemyRate:0.02, enemySpeed:[80,160], powerRate:0.0015, duration:40}; }

  update(dt, tms){
    // stars
    if(this.settings.stars){
      for(const s of this.stars){ s.y += s.v*dt; if(s.y > this.bounds.h) { s.y= -2; s.x = Math.random()*this.bounds.w; } }
    }

    // level progress
    const L = this.currentLevel();
    this.levelTime += dt;
    if(this.levelTime >= L.duration){
      this.levelIndex = Math.min(this.levelIndex+1, (this.levels?.length||1)-1);
      this.levelTime = 0;
      this.bus.emit('level', this.levelIndex+1);
    }

    // input
    const dir = (this.keys.has('ArrowRight') || this.keys.has('KeyD') ? 1:0) + (this.keys.has('ArrowLeft') || this.keys.has('KeyA') ? -1:0);
    if(dir !== 0) this.player.moveDir(dir, dt, this.bounds);
    if(this.keys.has('Space')) this.player.tryShoot(tms, this.bullets);

    // spawn enemies & powerups
    if(chance(L.enemyRate)) this.enemies.push(makeEnemy(this.bounds, L));
    const pu = maybePowerUp(this.bounds, L); if(pu) this.powerups.push(pu);

    // update lists
    for(const list of [this.bullets, this.enemies, this.powerups]){ for(const it of list){ it.update(dt, this); } }

    // collisions: bullets vs enemies
    for(const b of this.bullets){ if(!b.alive||!b.friendly) continue;
      for(const e of this.enemies){ if(!e.alive) continue;
        if(bulletHitsEnemy(b,e)){ e.hp -= b.damage; b.alive=false; if(e.hp<=0){ e.alive=false; this.score+=10; this.bus.emit('score', this.score);} break; }
      }
    }
    // player vs enemies
    for(const e of this.enemies){ if(e.alive && playerHitsEnemy(this.player, e)){ e.alive=false; this.lives--; this.bus.emit('life', this.lives); if(this.lives<=0){ this.end(); return; } } }
    // player vs powerups
    for(const p of this.powerups){ if(p.alive && playerHitsPower(this.player, p)){ p.alive=false; // closure-timed power
        this.player.powerDoubleFire(8000);
        this.bus.emit('power', {kind:'double', ms:8000});
      }
    }

    // cull dead
    this.bullets = this.bullets.filter(x=>x.alive);
    this.enemies = this.enemies.filter(x=>x.alive);
    this.powerups = this.powerups.filter(x=>x.alive);
  }

  draw(){
    const ctx = this.ctx;
    ctx.clearRect(0,0,this.bounds.w, this.bounds.h);
    // bg stars
    if(this.settings.stars){
      ctx.fillStyle='#fff9';
      for(const s of this.stars){ ctx.fillRect(s.x, s.y, s.s, s.s); }
    }

    // entities
    for(const list of [this.powerups, this.enemies, this.bullets]){ for(const it of list){ it.draw(ctx); } }
    this.player.draw(ctx);

    // hud emit
    this.bus.emit('hud', {score:this.score, high:this.high, lives:this.lives, level:this.levelIndex+1, power: this.player.doubleFire ? 'Double Fire' : '—'});
  }

  dispose(){
    window.removeEventListener('resize', this.handleResize);
  }
}
