
export const clamp = (v,min,max)=> Math.min(max, Math.max(min,v));
export const rand = (min, max)=> Math.random()*(max-min)+min;
export const chance = (p)=> Math.random() < p;
export const now = ()=> performance.now();

export function rectCircleCollide(rx, ry, rw, rh, cx, cy, cr){
  const nx = clamp(cx, rx, rx+rw);
  const ny = clamp(cy, ry, ry+rh);
  const dx = cx - nx;
  const dy = cy - ny;
  return dx*dx + dy*dy <= cr*cr;
}
export function rectRectCollide(a,b){
  return a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
}

// Device pixel ratio scaling
export function fitHiDPI(canvas){
  const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.floor(rect.width * dpr);
  canvas.height = Math.floor(rect.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr,0,0,dpr,0,0);
  return ctx;
}
