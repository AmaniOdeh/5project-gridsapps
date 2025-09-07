
import {clamp, rectCircleCollide} from './utils.js';

export class Entity {
  constructor(x,y){ this.x=x; this.y=y; this.vx=0; this.vy=0; this.w=20; this.h=20; this.alive=true; }
  update(dt, game){ this.x += this.vx*dt; this.y += this.vy*dt; }
  draw(ctx){ ctx.fillStyle='#fff'; ctx.fillRect(this.x, this.y, this.w, this.h); }
}

export class Player extends Entity {
  constructor(x,y){
    super(x,y);
    this.w=28; this.h=24;
    this.speed = 260;
    this.cooldown = 0;
    this.fireDelay = 180; // ms
    this.lives = 3;
    this.doubleFire = false;
    this._unpower = null; // closure remover
  }
  moveDir(dx, dt, bounds){
    this.x += dx * this.speed * dt;
    this.x = clamp(this.x, 6, bounds.w - this.w - 6);
  }
  tryShoot(time, bullets){
    if (time < this.cooldown) return;
    this.cooldown = time + this.fireDelay;
    const cx = this.x + this.w/2; const top = this.y - 6;
    const mk = (ox)=> new Bullet(cx+ox, top, -460, true);
    if(this.doubleFire){
      bullets.push(mk(-8), mk(8));
    } else {
      bullets.push(mk(0));
    }
  }
  powerDoubleFire(ms){
    if(this._unpower) this._unpower(); // cancel previous
    this.doubleFire = true;
    let active = true;
    const timer = setTimeout(()=>{ if(active){ this.doubleFire=false; active=false; } }, ms);
    this._unpower = ()=>{ clearTimeout(timer); this.doubleFire=false; active=false; };
  }
  draw(ctx){
    ctx.fillStyle='#7dd3fc';
    ctx.fillRect(this.x, this.y, this.w, this.h);
    ctx.fillStyle='#38bdf8';
    ctx.fillRect(this.x+6, this.y+4, this.w-12, this.h-8);
  }
}

export class Bullet extends Entity {
  constructor(x,y, vy, friendly){
    super(x,y); this.r = 3.5; this.vy = vy; this.friendly = friendly; this.damage = 1;
  }
  update(dt){ this.y += this.vy*dt; if(this.y < -20 || this.y > 10000) this.alive=false; }
  draw(ctx){
    ctx.fillStyle = this.friendly ? '#fcd34d' : '#fb7185';
    ctx.beginPath(); ctx.arc(this.x, this.y, this.r, 0, Math.PI*2); ctx.fill();
  }
}

export class Enemy extends Entity {
  constructor(x,y, speed=80, kind='red'){
    super(x,y); this.w=24; this.h=24; this.vy = speed; this.kind=kind; this.hp = kind==='red'?1:2;
    this.t=0;
  }
  update(dt, game){
    this.y += this.vy*dt;
    this.t += dt;
    if(this.kind==='yellow'){ this.x += Math.sin(this.t*6)*2; }
    if(this.y > game.bounds.h + 40) this.alive=false;
  }
  draw(ctx){
    if(this.kind==='red'){ ctx.fillStyle='#ef4444'; }
    else { ctx.fillStyle='#f59e0b'; }
    ctx.fillRect(this.x, this.y, this.w, this.h);
  }
}

export class PowerUp extends Entity {
  constructor(x,y,kind='double'){
    super(x,y); this.kind = kind; this.w=16; this.h=16; this.vy=60;
  }
  update(dt){ this.y += this.vy*dt; if(this.y > 2000) this.alive=false; }
  draw(ctx){
    const g = this.kind==='double' ? '#34d399' : '#a78bfa';
    const h = this.kind==='double' ? '#059669' : '#7c3aed';
    const {x,y,w,hh} = {x:this.x, y:this.y, w:this.w, hh:this.h};
    const ctx = arguments[0];
    ctx.fillStyle=g; ctx.fillRect(x,y,w,hh);
    ctx.fillStyle=h; ctx.fillRect(x+3,y+3,w-6,hh-6);
  }
}

// Simple helpers for collision
export function bulletHitsEnemy(b,e){ return rectCircleCollide(e.x,e.y,e.w,e.h,b.x,b.y,b.r); }
export function playerHitsEnemy(p,e){ return (p.x < e.x+e.w && p.x+p.w > e.x && p.y < e.y+e.h && p.y+p.h > e.y); }
export function playerHitsPower(p,q){ return (p.x < q.x+q.w && p.x+p.w > q.x && p.y < q.y+q.h && p.y+p.h > q.y); }
