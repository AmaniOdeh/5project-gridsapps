### 1) Print & CLI args
```js
// app.js
const args = process.argv.slice(2);
console.log(`Hello${args.length ? '-' + args.join('-') : ''}`);
```

### 2) CommonJS export
```js
// math.js
exports.add = (a, b) => a + b;
// index.js
const { add } = require('./math');
console.log(add(3, 4)); // 7
```

### 3) ESM import
```json
// package.json
{ "type": "module" }
```
```js
// math.js
export const add = (a, b) => a + b;
// index.js
import { add } from './math.js';
console.log(add(3, 4));
```

### 4) process.env
```js
const port = process.env.PORT || 3000;
console.log(`Listening on :${port}`);
```

### 5) Event loop order #1
**Output:** A, E, D, C, B

### 6) Event loop order #2 (setImmediate after read)
```js
const fs = require('fs');
fs.readFile('file.txt', () => {
  setImmediate(() => console.log('after-read'));
});
```

### 7) fs readFile vs readFileSync
```js
const fs = require('fs');
const sync = fs.readFileSync('data.txt');
console.log('sync bytes:', sync.length);
fs.readFile('data.txt', (e, d) => {
  if (e) throw e;
  console.log('async bytes:', d.length);
});
```

### 8) fs write & append
```js
const fs = require('fs');
fs.writeFileSync('out.txt', 'Hello');
fs.appendFileSync('out.txt', 'World');
```

### 9) fs/promises write JSON
```js
import { writeFile } from 'fs/promises';
await writeFile('result.json', JSON.stringify({ ok: true }));
```

### 10) path.join
```js
const path = require('path');
const __dirname_ = '/usr/app';
console.log(path.join(__dirname_, 'assets', 'img', 'logo.png'));
```

### 11) URL parsing
```js
const { URL } = require('url');
const u = new URL('https://example.com/api?x=10&y=test');
console.log(u.searchParams.get('x'), u.searchParams.get('y'));
```

### 12) EventEmitter basics
```js
const { EventEmitter } = require('events');
const ee = new EventEmitter();
let count = 0;
ee.on('ping', () => count++);
ee.emit('ping');
ee.emit('ping');
console.log(count); // 2
```

### 13) Remove listener
```js
const { EventEmitter } = require('events');
const ee = new EventEmitter();
const log1 = () => console.log('log1');
const log2 = () => console.log('log2');
ee.on('evt', log1);
ee.on('evt', log2);
ee.off('evt', log2);
ee.emit('evt'); // only log1
```

### 14) HTTP server (core)
```js
const http = require('http');
http.createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ status: 'ok' }));
}).listen(3000);
```

### 15) HTTP routing (core)
```js
const http = require('http');
http.createServer((req, res) => {
  if (req.url === '/hello' && req.method === 'GET') {
    res.writeHead(200);
    res.end('Hello');
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
}).listen(3000);
```

### 16) Stream readable — count lines
```js
const fs = require('fs');
let lines = 0;
fs.createReadStream('input.txt', 'utf8')
  .on('data', chunk => { lines += (chunk.match(/\n/g) || []).length; })
  .on('end', () => console.log('lines:', lines + 1));
```

### 17) Stream pipe gzip
```js
const fs = require('fs');
const zlib = require('zlib');
fs.createReadStream('big.txt')
  .pipe(zlib.createGzip())
  .pipe(fs.createWriteStream('big.txt.gz'));
```

### 18) Backpressure manual pipe
```js
const fs = require('fs');
const rs = fs.createReadStream('in.bin');
const ws = fs.createWriteStream('out.bin');
rs.on('data', chunk => {
  if (!ws.write(chunk)) rs.pause();
});
ws.on('drain', () => rs.resume());
rs.on('end', () => ws.end());
```

### 19) delay(ms)
```js
const delay = ms => new Promise(r => setTimeout(r, ms));
```

### 20) NPM scripts
```json
// package.json
{
  "scripts": {
    "start": "node server.js",
    "dev": "node --watch server.js"
  }
}
```

### 21) Semver ^ vs ~
- `^1.2.3` → `>=1.2.3 <2.0.0`
- `~1.2.3` → `>=1.2.3 <1.3.0`

### 22) npx
```bash
npx cowsay "Node!"
```

### 23) OS info
```js
const os = require('os');
console.log({ platform: os.platform(), cpus: os.cpus().length, memMB: Math.round(os.totalmem()/1024/1024) });
```

### 24) Console timing
```js
const fs = require('fs');
console.time('read');
fs.readFile('large.bin', () => console.timeEnd('read'));
```

### 25) Buffer basics (hex)
```js
const buf = Buffer.from('hello', 'utf8');
console.log(buf.toString('hex'));
```

### 26) Buffer concat
```js
const a = Buffer.from('Hello');
const b = Buffer.from('World');
console.log(Buffer.concat([a, b]).toString());
```

### 27) __dirname in ESM
```js
import { fileURLToPath } from 'url';
import { dirname } from 'path';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
```

### 28) AbortController + timers/promises
```js
import { setTimeout as sleep } from 'timers/promises';
const ac = new AbortController();
setTimeout(() => ac.abort(), 100);
try { await sleep(10_000, null, { signal: ac.signal }); }
catch(e){ console.log('aborted'); }
```

### 29) REPL
- Enter: `node`
- Version: `process.version`
- Exit: `.exit` or `Ctrl+D`

### 30) Small CLI `--upper`
```js
#!/usr/bin/env node
const i = process.argv.indexOf('--upper');
if (i !== -1 && process.argv[i+1]) console.log(process.argv[i+1].toUpperCase());
else console.log('Usage: --upper "text"');
```

---

## Level 2 — Intermediate (31–70)

### 31) Callbacks → Promises
```js
import { readFile } from 'fs/promises';
const d = await readFile('a.txt');
console.log(d.length);
```

### 32) Promise.all
```js
import { readFile } from 'fs/promises';
const [a, b] = await Promise.all([readFile('a.txt'), readFile('b.txt')]);
console.log(a.length + b.length);
```

### 33) Race vs AllSettled
- **race** returns the first settled (resolve/reject).
- **allSettled** waits for all and reports `{status, value|reason}`.

### 34) safe(asyncFn)
```js
const safe = fn => (...args) => fn(...args).then(d => [null, d]).catch(e => [e]);
```

### 35) retry(fn, times)
```js
const retry = async (fn, times=3) => {
  let last;
  for (let i=0;i<times;i++) {
    try { return await fn(); } catch (e) { last = e; }
  }
  throw last;
};
```

### 36) HTTP JSON server POST /sum
```js
const http = require('http');
http.createServer((req,res)=>{
  if (req.method==='POST' && req.url==='/sum'){
    let body=''; req.on('data',c=>body+=c);
    req.on('end',()=>{
      const {a,b} = JSON.parse(body||'{}');
      res.setHeader('Content-Type','application/json');
      res.end(JSON.stringify({ sum:(a||0)+(b||0) }));
    });
  } else { res.writeHead(404).end(); }
}).listen(3000);
```

### 37) Query params greet
```js
const http = require('http');
const { URL } = require('url');
http.createServer((req,res)=>{
  const u = new URL(req.url, 'http://x');
  if (u.pathname==='/greet') res.end(`Hello, ${u.searchParams.get('name')||'Guest'}`);
  else res.writeHead(404).end();
}).listen(3000);
```

### 38) Minimal middleware runner
```js
const run = (middlewares, req, res) => {
  let i = 0;
  const next = (err) => {
    if (err || i === middlewares.length) return;
    middlewares[i++](req, res, next);
  };
  next();
};
```

### 39) Express basic app
```js
const express = require('express');
const app = express();
app.get('/', (_req,res)=>res.send('OK'));
app.listen(3000);
```

### 40) Express params
```js
app.get('/users/:id', (req,res)=> res.json({ id: Number(req.params.id) }));
```

### 41) Express middleware log duration
```js
app.use((req,res,next)=>{
  const t = Date.now();
  res.on('finish', ()=> console.log(req.method, req.url, Date.now()-t,'ms'));
  next();
});
```

### 42) Express error handler
```js
app.use((err, _req, res, _next)=>{
  res.status(500).json({ message: err.message });
});
```

### 43) Express validation email required
```js
app.use(express.json());
app.post('/users', (req,res)=>{
  if (!req.body?.email) return res.status(400).json({ message:'email required' });
  res.status(201).json({ ok:true });
});
```

### 44) Express static
```js
app.use('/static', express.static('public'));
```

### 45) Express templating EJS
```js
app.set('view engine','ejs');
app.get('/', (_req,res)=> res.render('index', { title: 'Home' }));
```

### 46) In-memory CRUD /todos
```js
app.use(express.json());
const todos = new Map(); let id = 1;
app.get('/todos', (_req,res)=> res.json([...todos.values()]));
app.post('/todos',(req,res)=>{ const t={ id:id++, text:req.body.text||''}; todos.set(t.id,t); res.status(201).json(t); });
app.get('/todos/:id',(req,res)=>{ const t=todos.get(+req.params.id); t?res.json(t):res.sendStatus(404); });
app.put('/todos/:id',(req,res)=>{ const i=+req.params.id; if(!todos.has(i)) return res.sendStatus(404); const t={...todos.get(i),...req.body}; todos.set(i,t); res.json(t); });
app.delete('/todos/:id',(req,res)=>{ todos.delete(+req.params.id); res.sendStatus(204); });
```

### 47) Mongoose connect
```js
const mongoose = require('mongoose');
mongoose.connect('mongodb://localhost:27017/app').then(()=>console.log('connected'));
```

### 48) Mongoose schema User
```js
const { Schema, model } = require('mongoose');
const userSchema = new Schema({
  email: { type: String, unique: true },
  createdAt: { type: Date, default: Date.now }
});
const User = model('User', userSchema);
```

### 49) Mongoose CRUD
```js
const u = await User.create({ email: 'a@b.com' });
const f = await User.findOne({ email: 'a@b.com' });
await User.updateOne({ _id: f._id }, { $set: { email: 'c@d.com' } });
await User.deleteOne({ _id: u._id });
```

### 50) Mongoose validation
```js
const userSchema2 = new Schema({
  email: { type:String, required:true, match:/.+@.+\..+/ }
});
```

### 51) Mongoose compound index
```js
userSchema.index({ email:1, createdAt:-1 });
```

### 52) Mongo aggregation sum by status
```js
// db.orders.aggregate([
//   { $group: { _id: '$status', total: { $sum: '$total' } } }
// ])
```

### 53) Mongo transactions (session)
```js
const session = await mongoose.startSession();
session.startTransaction();
try {
  await User.create([{ email:'x@y.com'}], { session });
  await User.create([{ email:'z@y.com'}], { session });
  await session.commitTransaction();
} catch(e) { await session.abortTransaction(); }
finally { session.endSession(); }
```

### 54) Prisma schema
```prisma
model User {
  id    Int    @id @default(autoincrement())
  email String @unique
}
```

### 55) Prisma query by domain
```ts
await prisma.user.findMany({ where: { email: { endsWith: '@example.com' } } });
```

### 56) Prisma update verified
```ts
await prisma.user.update({ where: { id }, data: { verified: true } });
```

### 57) Sanitize echo (no XSS)
```js
const escape = s => String(s).replace(/[&<>\"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
app.get('/echo', (req,res)=> res.send(escape(req.query.name||'')) );
```

### 58) Rate limiting (in-memory)
```js
const hits = new Map();
app.use((req,res,next)=>{
  const ip = req.ip;
  const now = Date.now();
  const windowMs = 60_000;
  const rec = hits.get(ip)||[];
  const recent = rec.filter(t => now - t < windowMs);
  if (recent.length >= 60) return res.status(429).send('Too Many Requests');
  recent.push(now); hits.set(ip, recent); next();
});
```

### 59) Cookie & Session (signed cookie)
```js
const cookieParser = require('cookie-parser');
app.use(cookieParser('secret'));
app.get('/set', (_req,res)=>{ res.cookie('sid','123',{ signed:true }); res.send('ok'); });
app.get('/get', (req,res)=> res.send(req.signedCookies.sid||'none'));
```

### 60) JWT login
```js
const jwt = require('jsonwebtoken');
app.post('/login', (req,res)=>{
  const { userId, password } = req.body;
  // validate...
  const token = jwt.sign({ userId }, 'secret', { algorithm:'HS256', expiresIn:'1h' });
  res.json({ token });
});
```

### 61) JWT verify middleware
```js
const auth = (req,res,next)=>{
  const h = req.headers.authorization||'';
  const t = h.startsWith('Bearer ')? h.slice(7):null;
  try { req.user = jwt.verify(t,'secret'); next(); }
  catch { res.sendStatus(401); }
};
```

### 62) Password hashing bcrypt
```js
const bcrypt = require('bcrypt');
const hash = await bcrypt.hash('pass', 10);
const ok = await bcrypt.compare('pass', hash);
```

### 63) CSRF concept (mitigation)
Cookie-based sessions auto-send cookies; attacker site can trigger state-changing requests. Mitigate with CSRF token or `SameSite` cookies.

### 64) CORS allow single origin
```js
const cors = require('cors');
app.use(cors({ origin: 'https://app.example.com' }));
```

### 65) File upload multer
```js
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });
app.post('/avatar', upload.single('avatar'), (req,res)=> res.json({ file: req.file.filename }));
```

### 66) WebSocket (ws) echo
```js
const { WebSocketServer } = require('ws');
const wss = new WebSocketServer({ port: 8080 });
wss.on('connection', ws => ws.on('message', m => ws.send('server:'+m)));
```

### 67) Socket.IO rooms
```js
const { Server } = require('socket.io');
const io = new Server(3000);
io.on('connection', s => {
  s.on('join', r => s.join(r));
  s.on('msg', ({room, text}) => s.to(room).emit('msg', text));
});
```

### 68) Config per env
```js
require('dotenv').config();
const env = process.env.NODE_ENV;
if (!['dev','test','prod'].includes(env)) throw new Error('Invalid NODE_ENV');
```

### 69) Logger winston rotate
```js
const winston = require('winston');
require('winston-daily-rotate-file');
const transport = new winston.transports.DailyRotateFile({ filename:'logs/app-%DATE%.log', datePattern:'YYYY-MM-DD' });
const logger = winston.createLogger({ format: winston.format.json(), transports:[transport] });
```

### 70) Graceful shutdown
```js
const server = app.listen(3000);
process.on('SIGINT', async ()=>{
  server.close(()=> console.log('HTTP closed'));
  await mongoose.connection.close();
  process.exit(0);
});
```

---

## Level 3 — Advanced (71–100)

### 71) Transform uppercase
```js
const { Transform } = require('stream');
class Upper extends Transform { _transform(ch, _e, cb){ cb(null, ch.toString().toUpperCase()); } }
process.stdin.pipe(new Upper()).pipe(process.stdout);
```

### 72) CSV parse to JSON lines
```js
const fs = require('fs');
fs.createReadStream('in.csv','utf8').on('data',chunk=>{
  chunk.trim().split(/\r?\n/).forEach(line=>{
    const [name, age] = line.split(',');
    if (name && age) console.log(JSON.stringify({ name, age: Number(age) }));
  });
});
```

### 73) Base64 ⇄ UTF-8
```js
const b64 = Buffer.from('hello','utf8').toString('base64');
const txt = Buffer.from(b64, 'base64').toString('utf8');
```

### 74) Cluster HTTP
```js
const cluster = require('cluster');
const http = require('http');
const os = require('os');
if (cluster.isPrimary) {
  os.cpus().forEach(()=> cluster.fork());
  for (const id in cluster.workers) console.log('worker', cluster.workers[id].process.pid);
} else {
  http.createServer((_req,res)=>res.end('ok')).listen(3000);
}
```

### 75) Child process exec
```js
const { exec } = require('child_process');
exec('ls -la', (e, stdout) => console.log(stdout.length));
```

### 76) Child process spawn
```js
const { spawn } = require('child_process');
const p = spawn('node', ['-v']);
p.stdout.pipe(process.stdout);
```

### 77) Worker Threads Fibonacci
```js
// main.js
const { Worker } = require('worker_threads');
new Worker('./fib.js');
// fib.js
const { parentPort } = require('worker_threads');
const fib = n => n<2?n:fib(n-1)+fib(n-2);
parentPort.postMessage(fib(40));
```

### 78) MessageChannel
```js
const { Worker, MessageChannel } = require('worker_threads');
const w = new Worker('./worker.js');
const { port1, port2 } = new MessageChannel();
w.postMessage({ port: port2 }, [port2]);
port1.on('message', m => console.log('from worker', m));
// worker.js
const { parentPort } = require('worker_threads');
parentPort.once('message', ({ port })=>{ port.postMessage('hi'); });
```

### 79) performance marks
```js
const { performance, PerformanceObserver } = require('perf_hooks');
const obs = new PerformanceObserver((l)=> console.log(l.getEntries()[0].duration));
obs.observe({ entryTypes:['measure'] });
performance.mark('a');
await new Promise(r=>setTimeout(r,100));
performance.mark('b');
performance.measure('op','a','b');
```

### 80) Cache GET /data 5s
```js
const cache = { value:null, ts:0 };
app.get('/data', async (_req,res)=>{
  if (Date.now()-cache.ts<5000 && cache.value) return res.json(cache.value);
  const data = { time: Date.now() };
  cache.value = data; cache.ts = Date.now();
  res.json(data);
});
```

### 81) Redis cache pseudocode
```js
// if (await redis.exists(key)) return JSON.parse(await redis.get(key));
// const data = await db.getPosts();
// await redis.setEx(key, 60, JSON.stringify(data));
// return data;
```

### 82) BullMQ queue
```js
const { Queue, Worker } = require('bullmq');
const queue = new Queue('emails');
await queue.add('send', { to:'a@b.com' });
new Worker('emails', async job => { /* send */ }, { concurrency:5 });
```

### 83) Microservice HTTP client retries
```js
import http from 'http';
const call = (a,b, tries=3) => new Promise((resolve,reject)=>{
  const attempt = i => {
    http.get(`http://b/sum?a=${a}&b=${b}`, res=>{
      let data=''; res.on('data',c=>data+=c); res.on('end',()=>resolve(JSON.parse(data)));
    }).on('error', e => i<tries? attempt(i+1): reject(e));
  };
  attempt(1);
});
```

### 84) GraphQL Apollo hello
```js
const { ApolloServer, gql } = require('apollo-server');
const typeDefs = gql`type Query{ hello:String }`;
const resolvers = { Query:{ hello:()=> 'Hello' } };
new ApolloServer({ typeDefs, resolvers }).listen({ port:4000 });
```

### 85) GraphQL mutation add
```js
const typeDefs = gql`
  type Query{ hello:String }
  type Mutation{ add(a:Int,b:Int):Int }
`;
const resolvers = { Mutation:{ add:(_,{a,b})=> a+b } };
```

### 86) TypeScript types.d.ts and use
```ts
// types.d.ts
export type User = { id:number; email:string };
// app.ts
import type { User } from './types';
const u: User = { id:1, email:'a@b.com' };
```

### 87) tsconfig for Node ESM ES2022
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Node",
    "strict": true,
    "outDir": "dist"
  },
  "include": ["src/**/*"]
}
```

### 88) Zod validation
```js
import { z } from 'zod';
const schema = z.object({ email: z.string().email(), age: z.number().int().min(0) });
app.post('/data', (req,res)=>{
  const r = schema.safeParse(req.body);
  if (!r.success) return res.status(400).json(r.error.format());
  res.json(r.data);
});
```

### 89) Feature flags
```js
const enabled = process.env.FEATURE_NEW_HOME === 'true';
app.get('/home', (_req,res)=> res.send(enabled? 'New Home' : 'Old Home'));
```

### 90) OpenAPI (Swagger UI)
```js
const swaggerUi = require('swagger-ui-express');
const swaggerDoc = { openapi:'3.0.0', info:{ title:'API', version:'1.0.0' }, paths:{} };
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));
```

### 91) Jest unit test
```js
// sum.js
exports.sum = (a,b)=>a+b;
// sum.test.js
const { sum } = require('./sum');
test('sum', ()=> expect(sum(2,3)).toBe(5));
```

### 92) Supertest GET /health
```js
// app.js
const express = require('express');
const app = express();
app.get('/health', (_req,res)=> res.json({ ok:true }));
module.exports = app;
// app.test.js
const request = require('supertest');
const app = require('./app');
test('health', async ()=>{
  await request(app).get('/health').expect(200).expect({ ok:true });
});
```

### 93) Mock fs.readFile
```js
jest.mock('fs', ()=>({ readFile: (p,cb)=> cb(null, Buffer.from('hello')) }));
```

### 94) Node inspector & VS Code
- Run: `node --inspect-brk index.js`
- VS Code `launch.json` attach config:
```json
{
  "version": "0.2.0",
  "configurations": [
    { "type":"node", "request":"attach", "name":"Attach", "port":9229 }
  ]
}
```

### 95) PM2 cluster & reload
```bash
pm2 start app.js -i max
pm2 reload all --update-env
```

### 96) dotenv + zod env validation
```js
require('dotenv').config();
const { z } = require('zod');
const Env = z.object({ PORT: z.string().regex(/^[0-9]+$/) });
const env = Env.parse(process.env);
```

### 97) Helmet & security header
```js
const helmet = require('helmet');
app.use(helmet());
// Helmet sets X-Content-Type-Options: nosniff
```

### 98) JSON body size 100kb
```js
app.use(express.json({ limit: '100kb' }));
```

### 99) Redis token bucket (sketch)
```js
// key = `rl:${ip}` -> { tokens, ts }
// on request: refill = (now - ts)*rate; tokens = min(burst, tokens+refill);
// if tokens>=1 -> tokens-=1 allow, else 429; save {tokens, now} with EX.
```

### 100) Blue/Green deploy (3 lines)
- Run Blue and Green versions behind a load balancer.
- Shift traffic to Green after health checks pass.
- If issues, roll back by routing back to Blue instantly.
