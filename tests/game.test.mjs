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
test('the log keeps your own captures and new ages, and nobody else\'s',()=>{const G=new Function(engine+';return{newGame,doCapture,doAdvance,addUnit,get S(){return S}}')();
 G.newGame([{name:'A',ai:false,fac:0},{name:'B',ai:true,fac:1}],5,{size:0,mode:'conquest',rounds:0});const S=G.S,free=Object.keys(S.sites).map(Number).filter(i=>S.sites[i].type==='base'&&S.sites[i].owner<0);
 const take=(o,i)=>{const u=G.addUnit(o,'inf',1,i);while(S.sites[i].owner!==o)G.doCapture(u)};take(0,free[0]);take(1,free[1]);
 Object.assign(S.players[0],{food:999,ore:999});G.doAdvance(0,0);
 assert.deepEqual(S.players[0].log.map(e=>[e.w,e.t,e.ty||e.g]),[['cap',1,'base'],['age',1,2]]);assert.equal(S.players[1].log,undefined)});
test('match statistics follow every player',()=>{const S=play('conquest',30,9).S;assert.deepEqual(S.tl.map(t=>t[0]),[10,20,30]);
 for(const p of S.players)assert.deepEqual((p.an?.ages||[]).map(a=>a[0]),Array.from({length:p.age-1},(_,i)=>i+2));
 assert.ok(S.players.some(p=>p.an.caps>0&&Object.keys(p.an.tr).length>0))});
test('every map size charges the same prices',()=>{const at=size=>{const G=load();G.newGame([0,1,2,3].map(fac=>({name:'P'+fac,ai:1,fac})),5,{size});const S=G.S;return[S.pace,S.ec]};
 assert.deepEqual(at(1),at(0));assert.deepEqual(at(2),at(0))});
test('auto attack picks the strongest enemy the unit is good against',()=>{const G=new Function(engine+';return{newGame,addUnit,autoTarget,autoStep,ix,get S(){return S}}')();
 G.newGame([{name:'A',ai:false,fac:0},{name:'B',ai:true,fac:1}],5,{size:0});const S=G.S,at=(x,y)=>G.ix(x,y);S.units=[];
 for(let y=1;y<20;y++)for(let x=1;x<20;x++){S.tiles[at(x,y)]={t:'plain',fg:null,rg:0};delete S.sites[at(x,y)];S.players[0].seen[at(x,y)]=1}
 const mk=(o,r,x,y)=>{const u=G.addUnit(o,r,6,at(x,y));u.moved=u.acted=false;return u},bomber=mk(0,'bomb',10,10),fighter=mk(0,'air',9,10);
 const inf=mk(1,'inf',12,10),tank=mk(1,'heavy',12,12),plane=mk(1,'bomb',8,12);
 assert.equal(G.autoTarget(bomber).e,tank);assert.equal(G.autoTarget(fighter).e,plane);
 S.units=S.units.filter(u=>u!==plane);assert.equal(G.autoTarget(fighter).e,tank);
 bomber.auto=3;assert.ok(G.autoStep(bomber));assert.ok(tank.hp<10&&bomber.acted);
 const far=mk(1,'bomb',19,19);S.units=[fighter,far];S.players[0].seen.fill(1);mk(0,'scout',18,18);fighter.auto=3;fighter.x=3;fighter.y=3;
 assert.equal(G.autoTarget(fighter),null);assert.ok(G.autoStep(fighter));assert.ok(fighter.moved&&!fighter.acted&&fighter.x+fighter.y>6);
 fighter.moved=false;S.units=[fighter];assert.equal(G.autoStep(fighter),false);assert.equal(fighter.moved,false)});
test('a unit holding a city does not leave it to attack',()=>{const G=new Function(engine+';return{newGame,addUnit,autoTarget,ix,get S(){return S}}')();
 G.newGame([{name:'A',ai:false,fac:0},{name:'B',ai:true,fac:1}],5,{size:0});const S=G.S,c=+Object.keys(S.sites).find(i=>S.sites[i].type==='cap'&&S.sites[i].owner===0),x=c%S.w,y=c/S.w|0;S.units=[];
 for(let a=1;a<4;a++)S.tiles[c+a]={t:'plain',fg:null,rg:0};delete S.sites[c+1];delete S.sites[c+2];delete S.sites[c+3];
 const g=G.addUnit(0,'inf',1,c);g.moved=g.acted=false;const e=G.addUnit(1,'inf',1,c+3);assert.equal(G.autoTarget(g),null);e.x=x+1;assert.equal(G.autoTarget(g).e,e)});
test('auto forage works open mines when there is nothing to forage',()=>{const G=new Function(engine+';return{newGame,addUnit,autoStep,needsOrders,endTurn,get S(){return S}}')();
 G.newGame([{name:'A',ai:false,fac:0},{name:'B',ai:true,fac:1}],5,{size:0});const S=G.S,at=(x,y)=>y*S.w+x,mine=Object.values(S.sites).find(s=>s.type==='mine');S.units=[];
 for(let y=1;y<24;y++)for(let x=1;x<24;x++){S.tiles[at(x,y)]={t:'plain',fg:null,rg:0};delete S.sites[at(x,y)];S.players[0].seen[at(x,y)]=1}
 const put=(x,y,o)=>{S.sites[at(x,y)]={...mine,owner:o}},mk=(x,y)=>{const u=G.addUnit(0,'inf',1,at(x,y));u.auto=2;u.moved=u.acted=false;return u},ready=()=>{for(const u of S.units)u.moved=u.acted=false};
 put(10,12,-1);const a=mk(10,10),b=mk(10,11);assert.equal(G.autoStep(a),false);assert.ok(G.needsOrders(a));/* never captures */
 put(16,10,0);put(10,18,0);for(let t=0;t<6;t++){ready();G.autoStep(a);G.autoStep(b)}
 assert.deepEqual([a,b].map(u=>at(u.x,u.y)).sort((x,y)=>x-y),[at(16,10),at(10,18)]);/* one each */ready();assert.ok(!G.needsOrders(a)&&!G.needsOrders(b));
 const w=[a,b].find(u=>u.x===16);S.tiles[at(15,10)].fg='berry';G.autoStep(w);assert.equal(at(w.x,w.y),at(15,10));assert.ok(w.acted&&S.tiles[at(15,10)].rg>0);/* forage first */
 ready();G.autoStep(w);assert.equal(at(w.x,w.y),at(16,10));/* and back to the mine */
 ready();const e=G.addUnit(1,'inf',1,at(18,10));w.x=10;w.y=10;delete w.wk;S.units=[w,e];b.x=10;G.autoStep(w);assert.ok(w.wk!==at(16,10));/* not beside a rival */});
test('a rival on one of your cities is reported, capital first',()=>{const G=new Function(engine+';return{newGame,addUnit,sieges,get S(){return S}}')();
 G.newGame([{name:'A',ai:false,fac:0},{name:'B',ai:true,fac:1}],5,{size:0});const S=G.S,cap=+Object.keys(S.sites).find(i=>S.sites[i].type==='cap'&&S.sites[i].owner===0),base=+Object.keys(S.sites).find(i=>S.sites[i].type==='base');S.units=[];S.sites[base].owner=0;
 assert.equal(G.sieges(0).length,0);G.addUnit(1,'inf',1,base);G.addUnit(1,'inf',1,cap);S.sites[cap].cp=20;const L=G.sieges(0);assert.deepEqual(L.map(x=>[x.i,x.cap]),[[cap,true],[base,false]]);assert.equal(L[0].n,2);
 S.units.pop();G.addUnit(1,'air',5,cap);assert.equal(G.sieges(0).length,1);/* aircraft can't capture */G.addUnit(0,'inf',1,base);assert.equal(G.sieges(1).length,0)});
test('a found deposit is marked only on your own side, and only while you need it',()=>{for(const n of [2,3,4]){const G=new Function(engine+';return{newGame,addUnit,wanted,mySide,seat,dist,xy,MATNEED,get S(){return S}}')();
 G.newGame(Array.from({length:n},(_,k)=>({name:'P'+k,ai:k>0,fac:k})),5,{size:0});const S=G.S;for(let k=0;k<n;k++){const q=G.seat(k),s=S.sites[q.y*S.w+q.x];assert.ok(s.type==='cap'&&s.owner===k)}
 const V=Object.keys(S.sites).map(Number).filter(i=>S.sites[i].type==='vein'&&S.sites[i].k===1),mine=V.filter(i=>G.mySide(0,i)),i=mine[0],s=S.sites[i],P=S.players[0];assert.ok(mine.length&&mine.length<V.length);
 S.units=[];P.seen.fill(0);assert.ok(!G.wanted(0,i,s));P.seen.fill(1);assert.ok(G.wanted(0,i,s));assert.ok(V.filter(j=>!mine.includes(j)).every(j=>!G.wanted(0,j,S.sites[j])));
 s.owner=0;assert.ok(G.wanted(0,i,s));G.addUnit(0,'inf',1,i);assert.ok(!G.wanted(0,i,s));S.units=[];P.mat[1]=G.MATNEED[1];assert.ok(!G.wanted(0,i,s));P.age=2;assert.ok(!G.wanted(0,i,s))}});
test('a deposit you own is marked anywhere, until a unit that can mine stands on it',()=>{const G=new Function(engine+';return{newGame,addUnit,wanted,mySide,get S(){return S}}')();
 G.newGame([{name:'A',ai:false,fac:0},{name:'B',ai:true,fac:1}],5,{size:0});const S=G.S,P=S.players[0];P.age=3;P.seen.fill(1);S.units=[];const i=+Object.keys(S.sites).find(i=>S.sites[i].type==='vein'&&S.sites[i].k===3&&!G.mySide(0,+i)),s=S.sites[i];
 assert.ok(!G.wanted(0,i,s));s.owner=0;assert.ok(G.wanted(0,i,s));G.addUnit(0,'shock',3,i);assert.ok(G.wanted(0,i,s));/* an Axeman can't mine */S.units=[];G.addUnit(0,'inf',3,i);assert.ok(!G.wanted(0,i,s))});
test('auto forage slightly prefers ore over food',()=>{const G=new Function(engine+';return{newGame,addUnit,autoStep,get S(){return S}}')();
 G.newGame([{name:'A',ai:false,fac:0},{name:'B',ai:true,fac:1}],5,{size:0});const S=G.S,at=(x,y)=>y*S.w+x,run=(food,ore)=>{S.units=[];S.players[0].goals=[];for(let y=1;y<20;y++)for(let x=1;x<20;x++){S.tiles[at(x,y)]={t:'plain',fg:null,rg:0};delete S.sites[at(x,y)];S.players[0].seen[at(x,y)]=1}
  S.tiles[at(10+food,10)].fg='berry';S.tiles[at(10-ore,10)].fg='scrap';const u=G.addUnit(0,'inf',1,at(10,10));u.auto=2;u.moved=u.acted=false;assert.ok(G.autoStep(u)&&u.acted);return u.x<10?'ore':'food'};
 assert.deepEqual([run(1,1),run(1,2),run(2,3),run(1,3),run(2,1)],['ore','ore','ore','food','ore'])});
test('trading for a material needs a deposit of it, and costs more each age',()=>{const G=new Function(engine+';return{newGame,doTrade,canTrade,tradeRate,mySites,get S(){return S}}')();
 G.newGame([0,1].map(fac=>({name:'P'+fac,ai:0,fac})),5,{size:0});const S=G.S,P=S.players[0],V=k=>Object.values(S.sites).find(s=>s.type==='vein'&&s.k===k&&s.owner!==0);P.ore=1000;
 G.doTrade(0);assert.equal(P.ore,1000);V(2).owner=0;assert.equal(G.canTrade(0),false);V(1).owner=0;assert.equal(G.canTrade(0),true);G.doTrade(0);assert.deepEqual([P.ore,P.mat[1]],[970,1]);
 P.ore=29;assert.equal(G.canTrade(0),false);assert.deepEqual([1,2,3,4,5,6].map(a=>(P.age=a,G.tradeRate(0))),[30,50,70,90,110,130]);
 S.sites[G.mySites(0,'cap')[0]].b=['market'];assert.deepEqual([1,2,3,4,5,6].map(a=>(P.age=a,G.tradeRate(0))),[21,35,49,63,77,91])});
