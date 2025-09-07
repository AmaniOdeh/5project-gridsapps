
import {Enemy, PowerUp} from './entities.js';
import {rand} from './utils.js';

export function makeEnemy(bounds, level){
  const type = Math.random() < 0.6 ? 'red' : 'yellow';
  const x = rand(6, bounds.w - 30);
  const speed = rand(level.enemySpeed[0], level.enemySpeed[1]);
  return new Enemy(x, -30, speed, type);
}
export function maybePowerUp(bounds, level){
  if(Math.random() < (level.powerRate||0)) {
    const x = rand(10, bounds.w-26);
    return new PowerUp(x, -20, 'double');
  }
  return null;
}
