import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
const engine=readFileSync(new URL('../src/engine.js',import.meta.url),'utf8');
const load=()=>new Function(engine+';return{newGame,aiStep,endTurn,visible,canSee,get S(){return S},clear(){EV=[]}}')();
function play(mode,turns,seed){const G=load();G.newGame([0,1,2,3].map(fac=>({name:'P'+fac,ai:1,fac})),seed,{size:0,mode,rounds:mode==='points'?turns:0});
 while(!G.S.over&&G.S.turn<=turns){while(G.aiStep())G.clear();
  assert.equal(new Set(G.S.units.map(u=>u.x+','+u.y)).size,G.S.units.length,'two units share a square');
  for(const p of G.S.players)assert.ok(p.food>=0&&p.ore>=0&&p.sci>=0,'negative stores');
  G.endTurn();G.clear()}return G}
test('four rivals play 60 turns of conquest',()=>{assert.ok(play('conquest',60,9).S.players.some(p=>p.age>=3))});
test('a points match ends with a winner',()=>{assert.ok(play('points',40,140).S.over)});
test('units out of sight stay hidden',()=>{const G=load();G.newGame([0,1].map(fac=>({name:'P'+fac,ai:1,fac})),5,{size:0,mode:'conquest',rounds:0});
 for(const u of G.S.units)if(u.o===1)assert.equal(G.visible(0,u),false)});
test('every script in the built page parses',()=>{const s=[...readFileSync(new URL('../index.html',import.meta.url),'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)];assert.equal(s.length,3);for(const m of s)new Script(m[1])});
