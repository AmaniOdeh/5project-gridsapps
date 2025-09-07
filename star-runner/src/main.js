import {EventBus} from './eventBus.js';
import {Game} from './game.js';
import {UI} from './ui.js';

(async function () {
  const canvas = document.getElementById('game');
  const bus = new EventBus();
  const ui = new UI(bus);

  const settings = {
    stars: JSON.parse(localStorage.getItem('sr_stars') || 'true'),
    sfx: JSON.parse(localStorage.getItem('sr_sfx') || 'true'),
    difficulty: localStorage.getItem('sr_diff') || 'easy'
  };

  const ovStart = document.getElementById('ovStart');
  const btnStart = document.getElementById('btnStart');
  const btnPause = document.getElementById('btnPause');
  const ovStartPlay = document.getElementById('ovStartPlay');
  const ovStartReset = document.getElementById('ovStartReset');

  const chkStars = document.getElementById('chkStars');
  chkStars.checked = settings.stars;
  const chkSfx = document.getElementById('chkSfx');
  chkSfx.checked = settings.sfx;

  document.querySelectorAll('input[name=difficulty]').forEach(r=>{
    r.checked = r.value === settings.difficulty;
    r.addEventListener('change', ()=>{
      settings.difficulty = r.value;
      localStorage.setItem('sr_diff', settings.difficulty);
    });
  });
  chkStars.addEventListener('change', ()=>{ settings.stars = chkStars.checked; localStorage.setItem('sr_stars', settings.stars); });
  chkSfx.addEventListener('change', ()=>{ settings.sfx = chkSfx.checked; localStorage.setItem('sr_sfx', settings.sfx); });

  let game = new Game(canvas, bus, settings);
  try { await game.load(); } catch(e){ console.warn('levels load fallback', e); }

  function applyDifficulty(diff){
    if(diff==='easy') game.levelIndex = 0;
    if(diff==='normal') game.levelIndex = 1;
    if(diff==='hard') game.levelIndex = 2;
  }
  function start(){
    ui.show(ovStart, false);
    applyDifficulty(settings.difficulty);
    game.start();
  }

  btnStart.addEventListener('click', start);
  ovStartPlay.addEventListener('click', start);
  ovStartReset.addEventListener('click', ()=>{ localStorage.removeItem('sr_high'); location.reload(); });

  document.getElementById('ovResume').addEventListener('click', ()=> game.togglePause());
  document.getElementById('ovRestart').addEventListener('click', ()=> location.reload());
  document.getElementById('ovAgain').addEventListener('click', ()=> location.reload());

  btnPause.addEventListener('click', ()=> game.togglePause());

  window.addEventListener('keydown', (e)=>{
    if(e.code==='KeyP'){ game.togglePause(); e.preventDefault(); }
    if(['ArrowLeft','ArrowRight','Space','KeyA','KeyD'].includes(e.code)){
      game.inputDown(e.code); e.preventDefault();
    }
  });
  window.addEventListener('keyup', (e)=>{
    if(['ArrowLeft','ArrowRight','Space','KeyA','KeyD'].includes(e.code)){
      game.inputUp(e.code); e.preventDefault();
    }
  });
})();
