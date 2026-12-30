// Headless simulation regression check. Rendering and real device input need
// separate checks. The game itself does not use any Node dependencies.
const assert = require('node:assert/strict');
const { createCanvas, Path2D } = require('@napi-rs/canvas');
global.window = global;
global.THREE = require('../vendor/three.min.js');
global.Path2D = Path2D;
global.document = {createElement: () => createCanvas(1, 1)};
global.matchMedia = () => ({matches: false});
for (const script of ['fruit','animals','orchard','effects','paint','game']) require('../src/'+script+'.js');
let seed=98;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
const actors = [], hits = [], sounds=[];
let marks=0;
const create = makeAnimal, coat = Juice.coat, paint = Juice.makePaint;
global.makeAnimal = kind => {
  const rig = create(kind);
  actors.push(rig);
  return rig;
};
Juice.coat = rig => {
  const state = coat(rig);
  return {...state,paint(p,f){ hits.push([actors.indexOf(rig),f]); state.paint(p,f) }};
};
Juice.makePaint = scene => {
  const state = paint(scene);
  return {...state,splash(...args){ marks++;state.splash(...args) },reset(){ marks=0;state.reset() }};
};
let objects, camera;
const game = createGame({
  shadowMap:{},render(s,c){objects=s.children.length;camera=c}
},{trigger(kind){sounds.push(kind)}},false);
const c=game.controls, hero=actors[0].root;
function run(n){for(let k=0;k<n;k++)game.update(1/60)}
game.resize(1280,720);
game.reset();
assert.equal(actors.length,5);
for(let i=0;i<5;i++){
  game.reset();
  assert(game.focused);
  game.select(i);
  c.fire=true;run(1);c.fire=false;run(22);
  assert(hits.some(([id,f])=>id===1&&f===i),'First shot should splash the bunny with fruit '+i);
  assert(marks>0);
}
game.reset();assert.equal(marks,0);
hero.position.set(4.85,0,.2);c.z=1;run(72);
assert.equal(hero.position.y,2.05);
c.z=-1;run(92);assert.equal(hero.position.y,0);
game.reset();c.jump=true;run(17);assert(hero.position.y>1);
run(53);assert.equal(hero.position.y,0);
game.reset();
c.fire=true;
for(let i=0;i<200;i++){
  game.look(.12,Math.sin(i*.13)*.025);game.select(i%5);
  c.z=Math.cos(i*.3);c.x=Math.sin(i*.3);run(15);
  for(const {root} of actors)assert(root.position.length()<24&&root.position.y>=0);
}
game.finish();const finalMarks=marks,portraits=new Set();
for(let s=0;s<=game.length;s+=.25){
  const id=game.tour(s,.25);game.render();
  if(id>=0)portraits.add(id);
  assert(camera.position.length()>0);
}
assert.equal(marks,finalMarks);assert.equal(portraits.size,5);
assert(objects<160,'Fruit pool and batched splashes should remain bounded');
assert(sounds.includes('launch')&&sounds.includes('splash'));
// Change player several times in the same scene, with no duplicate actors.
for (const id of [1, 2, 4, 3, 0]) {
  game.reset(id);assert.equal(game.player,id);
  const who=actors[id].root;
  assert.deepEqual(who.position.toArray(),[0,0,8]);
  assert.equal(new Set(actors.map(a=>a.root.position.toArray().join(','))).size,5);
  assert.equal(marks,0);
  hits.length=0;
  c.fire=true;run(1);c.fire=false;run(22);
  assert.deepEqual(hits[0],[id===1?0:1,0]);
  c.z=1;run(20);assert(who.position.z<7);
  game.finish();
  const cast=Array.from({length:5},(_,i)=>game.tour(5+i*2.8,.02));
  assert.equal(cast[4],id);assert.equal(new Set(cast).size,5);
  assert(actors.every(a=>a.root.visible));
}
game.resize(390,844);game.reset();
assert(game.focused);assert.equal(marks,0);assert.equal(hero.position.z,8);
console.log('Round checks passed. Reviewed five fruit types, movement, collisions, paint, portraits and reset.');
