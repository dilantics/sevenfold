/* Sevenfold rules engine. Plain JSON state in S, no DOM, so it can later run on a server for online play. */
const AGES=['Stone','Bronze','Iron','Gunpowder','Industrial','Modern','Future'];
/* Eighteen unit lines. Each line starts in its first age and gets a new unit every age after that. */
const NAMES={
 inf:['Clubber','Shield bearer','Swordsman','Musketeer','Rifleman','Trooper','Exo trooper'],
 pike:['Spear hunter','Hoplite','Pikeman','Halberdier','Anti-tank rifle','Missile team','Plasma lancer'],
 shock:['Brute','Axeman','Berserker','Grenadier','Flame trooper','Commando','Blade droid'],
 scout:['Tracker','Runner','Light rider','Pathfinder','Scout car','Recon buggy','Recon drone'],
 rng:['Slinger','Archer','Crossbowman','Cannon','Howitzer','Rocket truck','Railgun'],
 medic:['Shaman','Healer','Monk','Surgeon','Medic','Ambulance','Nanite drone'],
 fast:['Boar rider','Chariot','Horseman','Dragoon','Motorbike','Tank','Hover tank'],
 heavy:['Mammoth rider','War elephant','Cataphract','War wagon','Landship','Heavy tank','Strider'],
 siege:[,'Catapult','Trebuchet','Bombard','Siege gun','Missile launcher','Ion cannon'],
 mach:[,,,,'Steam digger','Excavator','Builder bot'],
 aa:[,,,,'Flak gun','SAM truck','Laser battery'],
 titan:[,,,,,,'Titan'],
 air:[,,,,'Biplane','Jet fighter','Saucer'],
 bomb:[,,,,'Zeppelin','Heavy bomber','Stealth wing'],
 heli:[,,,,,'Gunship','Hover gunship'],
 plane:[,,,,,'Seaplane','Drone wing'],
 ship:['War canoe','Trireme','Longship','Sloop','Gunboat','Missile boat','Hydrofoil'],
 lander:[,,,'Barge','Landing craft','Assault ship','Hover lander'],
 cruiser:[,,,,'Cruiser','Missile cruiser','Laser cruiser'],
 bship:[,,,'Galleon','Dreadnought','Battleship','Arsenal ship'],
 sub:[,,,,'Submarine','Submarine','Ghost sub'],
 carrier:[,,,,,'Carrier','Sky carrier'],
 beast:['Mammoth'],wolf:['Wolf pack']};
const ROLE={ // food, ore, move, first age, value, group
 inf:{f:4,o:2,m:3,a:1,v:1.1,g:0,n:'Infantry',d:'Captures, mines, forages, farms'},
 pike:{f:5,o:3,m:3,a:1,v:1.3,g:0,n:'Pikes',d:'Stops riders and armor. Captures'},
 shock:{f:6,o:3,m:3,a:1,v:1.4,g:0,n:'Shock troops',d:'Shreds foot and guns. Captures'},
 scout:{f:4,o:1,m:6,a:1,v:.9,g:0,n:'Scouts',d:'Cheap, sees far, crosses anything'},
 rng:{f:5,o:5,m:3,a:1,v:1.6,g:0,n:'Ranged',d:'Fires from afar, not after moving'},
 medic:{f:6,o:2,m:4,a:1,v:1.4,g:0,n:'Medics',d:'Heals neighbors 2 HP a turn'},
 fast:{f:6,o:5,m:5,a:1,v:1.8,g:1,n:'Riders',d:'Runs down guns and foot'},
 heavy:{f:10,o:9,m:4,a:1,v:2.8,g:1,n:'Heavies',d:'Breaks lines. Fears pikes'},
 siege:{f:5,o:9,m:3,a:2,v:2.4,g:1,n:'Siege',d:'Long range, ignores cover'},
 mach:{f:5,o:6,m:5,a:5,v:1.6,g:1,n:'Work machines',d:'Mines +3 ore, forages double, farms'},
 aa:{f:6,o:6,m:5,a:5,v:2,g:1,n:'Anti-air',d:'Tears down aircraft, range 2'},
 titan:{f:24,o:28,m:4,a:7,v:6,g:1,n:'Titan',d:'Walking super weapon'},
 air:{f:8,o:10,m:8,a:5,v:2.8,g:2,n:'Fighters',d:'Rules the sky, light on ground'},
 bomb:{f:11,o:14,m:6,a:5,v:3.6,g:2,n:'Bombers',d:'Flattens ground and ships'},
 heli:{f:8,o:10,m:6,a:6,v:3,g:2,n:'Gunships',d:'All-round flyer, hunts subs'},
 plane:{f:6,o:8,m:8,a:6,v:2.6,g:2,n:'Seaplanes',d:'Built aboard carriers. Hits ships, air and ground'},
 ship:{f:3,o:4,m:7,a:3,v:1.3,g:3,n:'Gunboats',d:'Fast scout. Carries 1 foot soldier, 1 shot at ships'},
 lander:{f:5,o:6,m:6,a:4,v:2,g:3,n:'Landers',d:'Unarmed. Carries any 2 ground units'},
 cruiser:{f:7,o:9,m:6,a:5,v:2.8,g:3,n:'Cruisers',d:'Destroys aircraft and subs. Carries 2 gunships'},
 bship:{f:10,o:15,m:5,a:5,v:4.2,g:3,n:'Battleships',d:'Range 3 to 5, moves and fires in one turn'},
 sub:{f:8,o:12,m:6,a:6,v:3.4,g:3,n:'Submarines',d:'Hidden while dived. Sinks big ships'},
 carrier:{f:12,o:16,m:5,a:6,v:4.4,g:3,n:'Carriers',d:'Repairs 2 aircraft, builds seaplanes, shoots down air'},
 beast:{f:0,o:0,m:0,a:9,v:1,n:'Wild',d:'Wild'},wolf:{f:0,o:0,m:0,a:9,v:1,n:'Wild',d:'Wild'}};
const GROUPS=['On foot','Ground','Air','Sea'];
/* Percent of 10 HP dealt at even age. Rows attack, columns defend. */
const COLS='inf pike shock scout rng siege medic fast heavy mach aa air bomb heli titan ship bship sub beast'.split(' '),HIT={};
for(const[k,v]of Object.entries({
 inf:'55 50 60 65 70 70 75 45 20 60 45 12 10 25 8 12 5 0 50',
 pike:'50 45 55 65 65 70 75 85 70 75 55 0 0 15 30 15 10 0 70',
 shock:'75 60 60 75 85 90 90 40 30 75 65 0 0 10 12 12 6 0 65',
 scout:'40 32 40 50 60 60 70 35 10 45 30 5 0 10 3 5 2 0 40',
 rng:'75 70 80 70 65 60 80 55 40 60 60 25 20 45 25 40 25 0 70',
 siege:'80 80 80 65 85 80 85 75 75 85 85 0 0 0 60 65 60 0 80',
 medic:'0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
 fast:'70 35 70 80 90 95 95 55 30 85 65 8 5 12 15 20 8 0 60',
 heavy:'90 55 90 90 100 100 100 80 55 100 90 5 5 12 35 40 25 0 90',
 mach:'15 10 12 15 20 20 25 8 4 20 10 0 0 0 1 0 0 0 15',
 aa:'50 45 50 55 50 45 60 30 12 45 45 95 90 105 30 15 8 0 40',
 air:'30 25 30 45 45 45 50 35 20 45 25 60 95 90 20 25 15 0 40',
 bomb:'95 90 95 90 95 100 100 95 85 105 70 0 0 0 60 85 75 25 100',
 heli:'75 60 75 75 75 75 85 75 55 75 35 15 20 60 30 50 30 60 80',
 titan:'100 90 100 105 105 110 110 95 80 110 95 40 40 60 55 70 60 0 110',
 beast:'32 22 35 40 50 50 55 32 12 40 30 0 0 0 2 0 0 0 0',
 wolf:'28 18 22 40 50 50 55 28 8 30 25 0 0 0 1 0 0 0 0'})){HIT[k]={};v.split(' ').forEach((n,i)=>HIT[k][COLS[i]]=+n);HIT[k].wolf=HIT[k].beast}
/* Sea matchups. Order: gunboat, lander, cruiser, battleship, submarine, carrier, seaplane */
const SEA=['ship','lander','cruiser','bship','sub','carrier','plane'],AIRS=['air','bomb','heli','plane'];
for(const k in HIT){const h=HIT[k],a=h.ship||0,b=h.bship||0;Object.assign(h,{lander:a,cruiser:Math.round((a+b)/2),carrier:Math.round(b*1.1),plane:h.air||0})}
const seaRow=(k,v,land)=>{const h=HIT[k]=HIT[k]||{};for(const c of COLS)if(!SEA.includes(c)&&!AIRS.includes(c))h[c]=land?.[c]??(land?land.all:h[c]||0);for(const c of AIRS)h[c]=h[c]||0;SEA.forEach((c,i)=>h[c]=v[i]);h.wolf=h.beast};
seaRow('ship',[55,50,35,30,40,30,0]);seaRow('lander',[0,0,0,0,0,0,0]);seaRow('cruiser',[50,40,28,8,90,8,105]);seaRow('sub',[85,95,25,65,55,110,0]);
seaRow('bship',[95,75,95,50,65,60,0],{all:78,heavy:60,titan:45,fast:72});seaRow('carrier',[0,0,0,0,0,0,100]);seaRow('plane',[60,60,40,45,55,65,55],{all:65,heavy:48,titan:28,aa:35});
seaRow('bomb',[95,95,50,75,60,85,0]);seaRow('heli',[75,60,20,25,25,25,70]);
Object.assign(HIT.cruiser,{air:110,bomb:105,heli:115});Object.assign(HIT.carrier,{air:100,bomb:100,heli:115});Object.assign(HIT.plane,{air:45,bomb:55,heli:85});HIT.air.plane=70;HIT.aa.plane=100;
for(const c of SEA)if(!COLS.includes(c))COLS.splice(COLS.length-1,0,c);
const isIn=(...a)=>{const q=new Set(a);return u=>q.has(u.role||u)};
const indirect=isIn('rng','siege','bship'),takes=isIn('inf','pike','shock'),labors=isIn('inf','mach'),flies=isIn('air','bomb','heli','plane'),sails=isIn('ship','lander','cruiser','bship','sub','carrier'),planted=isIn('rng','siege'),wild=isIn('beast','wolf');
const onFoot=u=>['inf','pike','shock','scout','medic'].includes(u.role)&&!(u.role==='medic'&&u.age===6)||u.role==='rng'&&u.age<4;
const TERR={plain:{n:'Plains',s:1,c:1,q:1},forest:{n:'Forest',s:2,c:1,q:2},hill:{n:'Hills',s:3,c:2,q:3},mtn:{n:'Mountain',s:4,c:2,q:0},ruin:{n:'Old ruins',s:2,c:1,q:2},water:{n:'Water',s:0,c:0,q:0},scorch:{n:'Scorched land',s:0,c:2,q:2}},ROAD={n:'Road',s:0};
const SITE={cap:{n:'Capital',s:4,cp:30},base:{n:'Settlement',s:3,cp:20},mine:{n:'Mine',s:2,cp:10},farm:{n:'Farm',s:1,cp:10},relic:{n:'Relic',s:2,cp:10},vein:{n:'Deposit',s:2,cp:10},port:{n:'Seaport',s:2,cp:20}};
const INN=[
 [{k:'fire',n:'Fire',d:'Foraging gives 3 more'},{k:'hunt',n:'Hunting',d:'All units hit wild bands 25% harder'},{k:'clay',n:'Pottery',d:'Cities grow a third faster'},{k:'song',n:'Storytelling',d:'+1 science in every city'}],
 [{k:'irrig',n:'Irrigation',d:'Farms make +1 food'},{k:'wheel',n:'The Wheel',d:'Riders move 1 farther'},{k:'sail',n:'Sailing',d:'Ships move 2 farther'},{k:'mason',n:'Masonry',d:'Buildings cost 25% less'}],
 [{k:'tools',n:'Iron Tools',d:'Mines +1 ore, foraging +3'},{k:'phal',n:'Shield Wall',d:'Infantry take 15% less damage'},{k:'sieg',n:'Siegecraft',d:'Siege units hit 20% harder'},{k:'coin',n:'Currency',d:'+1 ore in every city'}],
 [{k:'ball',n:'Ballistics',d:'Ranged units hit 15% harder'},{k:'guild',n:'Guilds',d:'Units cost 15% less'},{k:'drill',n:'Drill',d:'Pikes and shock troops hit 15% harder'},{k:'chart',n:'Ocean Charts',d:'Ships hit 15% harder'}],
 [{k:'med',n:'Medicine',d:'All units heal 1 HP a turn'},{k:'draft',n:'Mass Draft',d:'+6 unit limit'},{k:'armor',n:'Armor Plate',d:'Heavies and riders take 15% less damage'},{k:'rail',n:'Railways',d:'Ground units move 1 farther'}],
 [{k:'auto',n:'Robotics',d:'Unmanned mines make +3 ore'},{k:'wing',n:'Air Command',d:'Aircraft hit 20% harder'},{k:'radar',n:'Radar',d:'Anti-air gets +1 range'},{k:'net',n:'Computers',d:'+2 science in every city'}],
 [{k:'nano',n:'Nanoforge',d:'Upgrades are free'},{k:'orbit',n:'Orbital Array',d:'Star strikes recharge in 1 turn'},{k:'works',n:'Titan Works',d:'Titans cost 30% less'},{k:'clone',n:'Cloning',d:'Foot troops cost 30% less'}]];
const AGECOST=[0,[13,9],[32,28],[50,48],[74,72],[100,100],[130,135]];
/* A unit already staffing a mine needs no orders */
const staffing=u=>{const s=S.sites[ix(u.x,u.y)];return!!s&&(s.type==='mine'||s.type==='vein')&&s.owner===u.o&&labors(u)&&(u.role==='mach'||S.players[u.o].age<6)};
/* Points mode: what each objective is worth */
const PTS={relic:2,center:3,first:8,age:4,kill:2,wild:1,cap:25};
const isPts=()=>S.mode==='points';
const award=(p,n,i,t)=>{if(!isPts()||p<0||!n)return;S.players[p].pts+=n;EV.push({k:'pts',p,n,i,t})};
const relicWorth=i=>i===ix(S.w>>1,S.w>>1)?PTS.center:PTS.relic;
const relicPts=p=>mySites(p,'relic').reduce((s,i)=>s+relicWorth(i),0);
let S=null,EV=[];
const rnd=()=>{S.rng=(S.rng*1664525+1013904223)>>>0;return S.rng/4294967296};
const ix=(x,y)=>y*S.w+x, inb=(x,y)=>x>=0&&y>=0&&x<S.w&&y<S.w;
const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const xy=i=>({x:i%S.w,y:i/S.w|0});
const unitAt=i=>S.units.find(u=>u.x===i%S.w&&u.y===(i/S.w|0));
const uid=id=>S.units.find(u=>u.id===id);
const mySites=(p,...t)=>Object.keys(S.sites).map(Number).filter(i=>S.sites[i].owner===p&&(!t.length||t.includes(S.sites[i].type)));
const has=(p,k)=>p>=0&&S.players[p].inn.includes(k);
const uname=u=>u.o<0&&u.role==='inf'?'Raiders':NAMES[u.role][u.age-1];
/* ---- Commanders ---- */
const FACS=[
 {n:'Ember',who:'Marshal Kesta',p:'Foot troops hit 10% harder',pow:'Wildfire',pd:'Your units hit 30% harder this turn'},
 {n:'Tide',who:'Admiral Oren',p:'Ships move 2 farther',pow:'Floodtide',pd:'Your units move 2 farther this turn'},
 {n:'Moss',who:'Elder Wyn',p:'Farms make +1 food, cities grow faster',pow:'Regrowth',pd:'All your units heal 4 HP'},
 {n:'Dusk',who:'Oracle Sable',p:'25% more science, units see farther',pow:'Eclipse',pd:'Enemies within 4 tiles of your units lose 2 HP'}];
const fac=p=>p>=0?S.players[p].fac??-1:-1,powered=p=>p>=0&&S.players[p].pw===S.turn;
const powerNeed=p=>80+50*(S.players[p].pn||0),powerReady=p=>fac(p)>=0&&(S.players[p].ch||0)>=powerNeed(p)&&!powered(p);
const charge=(p,n)=>{if(fac(p)>=0)S.players[p].ch=Math.min(powerNeed(p),(S.players[p].ch||0)+n)};
function doPower(p){const P=S.players[p];P.ch=0;P.pn=(P.pn||0)+1;P.pw=S.turn;EV.push({k:'power',p});
 if(P.fac===2)for(const u of S.units)if(u.o===p)u.hp=Math.min(10,u.hp+4);
 if(P.fac===3){const my=S.units.filter(u=>u.o===p);for(const v of S.units.filter(v=>v.o!==p&&v.o>=0&&hostile(p,v.o)&&my.some(u=>dist(u,v)<=4)))v.hp=Math.max(1,v.hp-2)}}
/* ---- Veterans ---- */
const RANKS=['','Veteran','Elite','Legend'],rank=u=>{const x=u.xp||0;return x>=12?3:x>=7?2:x>=3?1:0};
/* ---- Diplomacy: every pair is at war, in a truce or allied ---- */
const pact=(a,b)=>S.dip?.[Math.min(a,b)+'-'+Math.max(a,b)]||{s:'war'};
const hostile=(a,b)=>a!==b&&(a<0||b<0||pact(a,b).s==='war');
const TRUCE=12;
function setPact(a,b,k){S.dip=S.dip||{};S.dip[Math.min(a,b)+'-'+Math.max(a,b)]={s:k,t:S.turn+(k==='truce'?TRUCE:0)};EV.push({k:'pact',a,b,s:k})}
const allyOf=p=>S.players.find(q=>q.alive&&q.id!==p&&pact(p,q.id).s==='ally');
const might=p=>S.units.reduce((n,u)=>u.o===p?n+ROLE[u.role].v*(1+.15*(u.age-1))*u.hp/10:n,0)+mySites(p,'cap','base').length*2.5+1;
/* Alliances are switched off for now; set this to true to bring them back */
const ALLIANCES=false;
/* Truces too: with this off everyone stays at war and computer rivals make no offers */
const TRUCES=false;
const canAlly=(a,b)=>ALLIANCES&&S.players.filter(p=>p.alive).length>2&&!allyOf(a)&&!allyOf(b);
function wouldAccept(q,p,k){/* does computer player q accept p's offer? */if((S.players[q].grudge?.[p]||-99)>S.turn-20)return false;const m=might(p)/might(q);
 if(k==='truce')return m>.95;const top=S.players.filter(x=>x.alive&&x.id!==p&&x.id!==q).reduce((a,x)=>Math.max(a,might(x.id)),0);return canAlly(p,q)&&m>.7&&top>Math.max(might(p),might(q))*.9}
function offer(p,q,k){const Q=S.players[q];if(Q.ai){const yes=wouldAccept(q,p,k);if(yes)setPact(p,q,k);return yes?'yes':'no'}Q.inbox=(Q.inbox||[]).filter(m=>m.from!==p);Q.inbox.push({from:p,k});return'sent'}
function breakPact(p,q){const g=S.players[q].grudge=S.players[q].grudge||{};g[p]=S.turn;setPact(p,q,'war')}
function tidyPacts(){const al=S.players.filter(p=>p.alive);for(const a of al)for(const b of al)if(a.id<b.id){const q=pact(a.id,b.id);if(q.s==='truce'&&S.turn>=q.t||q.s==='ally'&&al.length<3)setPact(a.id,b.id,'war')}}
/* ---- Cities ---- */
const BLD={
 granary:{n:'Granary',c:[0,14],a:1,d:'+3 food, faster growth'},
 workshop:{n:'Workshop',c:[10,10],a:1,d:'+3 ore'},
 barracks:{n:'Barracks',c:[8,16],a:1,d:'Units trained here start as veterans'},
 walls:{n:'Walls',c:[0,24],a:2,d:'+2 defense for units standing here'},
 library:{n:'Library',c:[14,18],a:2,d:'+3 science'},
 market:{n:'Market',c:[16,16],a:2,d:'+2 food, +2 ore, cheaper trades'},
 harbor:{n:'Fishery',c:[10,20],a:2,d:'+4 food',w:1},
 hospital:{n:'Hospital',c:[16,24],a:4,d:'Units here heal 3 more HP'},
 factory:{n:'Factory',c:[20,50],a:5,d:'+4 ore, machines cost 20% less'},
 dome:{n:'Star Dome',c:[50,70],a:6,d:'Blocks star strikes within 3 tiles'}};
const MAXLV=6,isCity=s=>!!s&&(s.type==='cap'||s.type==='base'),hasB=(s,k)=>!!s&&!!s.b&&s.b.includes(k);
const cpMax=s=>SITE[s.type].cp;
const growNeed=s=>Math.round((s.lv||1)*10*(S.ec||1));
const bldCost=(p,k)=>BLD[k].c.map(v=>Math.round(v*1.5*(S.ec||1)*(has(p,'mason')?.75:1)));
const bldList=(p,i)=>Object.keys(BLD).filter(k=>BLD[k].a<=S.players[p].age&&!hasB(S.sites[i],k)&&(!BLD[k].w||coast(i)));
const canBuild=(p,i,k)=>{const s=S.sites[i];return s.owner===p&&isCity(s)&&(s.b||[]).length<(s.lv||1)&&s.bt!==S.turn&&!hasB(s,k)&&afford(p,bldCost(p,k))};
/* Cities with an open building slot this turn, and whether anything there is affordable now */
const hasRoom=(p,i)=>{const s=S.sites[i];return isCity(s)&&s.owner===p&&(s.b||[]).length<(s.lv||1)&&s.bt!==S.turn&&bldList(p,i).length>0};
const canPay=(p,i)=>bldList(p,i).some(k=>canBuild(p,i,k));
function doBuild(p,i,k){const s=S.sites[i];pay(p,bldCost(p,k));const full=s.cp>=cpMax(s);s.b=[...(s.b||[]),k];s.bt=S.turn;if(full)s.cp=cpMax(s);EV.push({k:'built',i,b:k,p})}
/* food, ore and science from one city */
function cityYield(p,i){const s=S.sites[i],lv=s.lv||1;
 return[(s.type==='cap'?4:2)+lv+(hasB(s,'granary')?3:0)+(hasB(s,'market')?2:0)+(hasB(s,'harbor')?4:0),(s.type==='cap'?2:0)+lv+(hasB(s,'workshop')?3:0)+(hasB(s,'market')?2:0)+(hasB(s,'factory')?4:0)+(has(p,'coin')?1:0),(s.type==='cap'?1:0)+lv+(hasB(s,'library')?3:0)+(has(p,'song')?1:0)+(has(p,'net')?2:0)]}
function science(p){let n=0;for(const i of mySites(p,'cap','base'))n+=cityYield(p,i)[2];return Math.round(n*(fac(p)===3?1.25:1)*(S.players[p].bonus||1))}
function grow(p){for(const i of mySites(p,'cap','base')){const s=S.sites[i];s.lv=s.lv||1;if(s.lv>=MAXLV)continue;s.gr=(s.gr||0)+(1+(hasB(s,'granary')?.5:0))*(has(p,'clay')?1.33:1)*(fac(p)===2?1.25:1);if(s.gr>=growNeed(s)){s.gr=0;s.lv++;EV.push({k:'grow',i,p,lv:s.lv})}}}
/* ---- Research: anything from the ages you have reached ---- */
const techCost=a=>Math.round((40+90*a)*(S.ec||1));
const techs=p=>INN.flatMap((L,a)=>a<S.players[p].age?L.filter(t=>!has(p,t.k)).map(t=>({...t,a})):[]);
function doResearch(p,k){const t=techs(p).find(t=>t.k===k);S.players[p].sci-=techCost(t.a);S.players[p].inn.push(k);EV.push({k:'tech',p,t:t.n})}
const wet=i=>S.tiles[i].t==='water';
function cost(p,role,age,at){const a=age||S.players[p].age,R=ROLE[role],k=(R.a<3?1+.45*(a-1):2+.35*(a-R.a))*(has(p,'guild')?.85:1)*(role==='titan'&&has(p,'works')?.7:1)*(ROLE[role].g===0&&has(p,'clone')?.7:1)*(at!=null&&(ROLE[role].g===1||ROLE[role].g===2)&&hasB(S.sites[at],'factory')?.8:1);return[Math.round(R.f*k),Math.round(R.o*k)]}
function ageCost(p){const P=S.players[p];if(P.age>6)return null;/* knowledge spreads: 12% off for every rival already ahead */const ahead=S.players.filter(q=>q.alive&&q.age>P.age).length;return AGECOST[P.age].map(v=>Math.round(v*(S.pace||1)*(1-Math.min(.36,.12*ahead))))}
const strikeCost=()=>[40,60];
const afford=(p,c)=>S.players[p].food>=c[0]&&S.players[p].ore>=c[1];
const pay=(p,c)=>{S.players[p].food-=c[0];S.players[p].ore-=c[1]};
/* Every age is earned: food and ore, a material found on the map, and three of four deeds */
const MATS=[,'Copper','Iron','Saltpeter','Coal','Oil','Starstone'],MATNEED=[0,5,8,10,12,14,16];
const siteName=s=>s.type==='vein'?MATS[s.k]+' deposit':SITE[s.type].n;
/* A deposit stays hidden until its owner-to-be reaches the age that can use it */
/* Where each seat's capital starts, and whether a tile is on player p's side: closer to their start than to any rival still in the game */
const seat=k=>{const w=S.w,M={48:5,72:7}[w]||9,e=w-1-M;return S.players.length===2?[{x:M,y:M},{x:e,y:e}][k]:[{x:M,y:M},{x:e,y:M},{x:e,y:e},{x:M,y:e}][k]};
const mySide=(p,i)=>{const q=xy(i),d=dist(q,seat(p));return S.players.every(r=>r.id===p||!r.alive||dist(q,seat(r.id))>d)};
/* A found deposit of the material p needs next, on p's own side or already p's, that is not being worked for p yet */
const wanted=(p,i,s)=>{const P=S.players[p];return!!s&&s.type==='vein'&&s.k===P.age&&!!P.seen[i]&&matOf(p)<MATNEED[P.age]&&(s.owner===p?veinRate(p,i)<1:mySide(p,i))};
const hidden=(p,i)=>{const s=S.sites[i];return!!s&&s.type==='vein'&&s.k>S.players[p].age};
const D_=(t,n,v)=>({t,n,v}),kinds=p=>(S.players[p].st.k||[]).length,seenPct=p=>Math.floor(S.players[p].seen.reduce((a,b)=>a+b,0)/S.players[p].seen.length*100),mine_=(p,f)=>S.units.filter(u=>u.o===p&&f(u)).length;
const DEEDS=[null,
 [D_('Forage 5 times',5,p=>S.players[p].st.f||0),D_('Hold 2 settlements',2,p=>mySites(p,'base').length),D_('Hold a mine',1,p=>mySites(p,'mine').length),D_('Beat a wild band',1,p=>S.players[p].kills)],
 [D_('Build 3 farms',3,p=>mySites(p,'farm').length),D_('Hold 2 mines',2,p=>mySites(p,'mine').length),D_('Destroy 4 units',4,p=>S.players[p].kills),D_('Train 4 kinds of unit',4,kinds)],
 [D_('Hold 5 settlements',5,p=>mySites(p,'base').length),D_('Destroy 8 units',8,p=>S.players[p].kills),D_('Build 4 city buildings',4,p=>[...mySites(p,'cap'),...mySites(p,'base')].reduce((a,i)=>a+(S.sites[i].b||[]).length,0)),D_('Explore 20% of the map',20,seenPct)],
 [D_('Hold 4 mines',4,p=>mySites(p,'mine').length),D_('Destroy 15 units',15,p=>S.players[p].kills),D_('Train 7 kinds of unit',7,kinds),D_('Field 16 units at once',16,p=>mine_(p,()=>1))],
 [D_('Run 2 work machines',2,p=>mine_(p,u=>u.role==='mach')),D_('Destroy 25 units',25,p=>S.players[p].kills),D_('Grow a city to level 4',4,p=>[...mySites(p,'cap'),...mySites(p,'base')].reduce((a,i)=>Math.max(a,S.sites[i].lv||1),0)),D_('Hold 8 settlements',8,p=>mySites(p,'base').length)],
 [D_('Fly 3 aircraft',3,p=>mine_(p,flies)),D_('Destroy 40 units',40,p=>S.players[p].kills),D_('Train 11 kinds of unit',11,kinds),D_('Explore 45% of the map',45,seenPct)]];
const NEEDDEEDS=3;
function deeds(p){const P=S.players[p];if(!S.earn||P.age>6)return[];P.dd=P.dd||[];return DEEDS[P.age].map((d,i)=>{const v=Math.min(d.n,d.v(p));if(v>=d.n)P.dd[i]=1;return{t:d.t,n:d.n,v:P.dd[i]?d.n:v,done:!!P.dd[i]}})}
const matOf=p=>S.players[p].mat?.[S.players[p].age]||0;
function ready(p){const c=ageCost(p);return!!c&&afford(p,c)&&(!S.earn||matOf(p)>=MATNEED[S.players[p].age]&&deeds(p).filter(d=>d.done).length>=NEEDDEEDS)}
/* Trading ore for the material needs a deposit of it in your hands, worked or not */
const ownsVein=p=>mySites(p,'vein').some(i=>S.sites[i].k===S.players[p].age);
const tradeRate=p=>Math.round((10+20*S.players[p].age)*(mySites(p,'cap','base').some(i=>hasB(S.sites[i],'market'))?.7:1));
const canTrade=p=>ownsVein(p)&&S.players[p].ore>=tradeRate(p);
function doTrade(p){if(!canTrade(p))return;const P=S.players[p];P.ore-=tradeRate(p);P.mat[P.age]=matOf(p)+1;EV.push({k:'trade',p})}
function veinRate(p,i){const u=unitAt(i),P=S.players[p];return u&&u.o===p&&labors(u)?u.role==='mach'?2:1:P.age>5?1:0}
const supply=p=>8+2*mySites(p,'cap','base').length+(has(p,'draft')?6:0);
const count=p=>S.units.reduce((n,u)=>u.o===p?n+1+(u.cg?u.cg.length:0):n,0);
function mineRate(p,i){const P=S.players[p],u=unitAt(i),manned=u&&u.o===p&&labors(u),full=3+P.age+(has(p,'tools')?1:0);
 if(manned)return full+(u.role==='mach'?3:P.age>5?2:0);const a=P.age<4?0:P.age<6?full>>1:full;return a+(has(p,'auto')?3:0)}
/* Armies eat: past the first six units, each costs food by its age */
function upkeep(p){const L=S.units.filter(u=>u.o===p).flatMap(u=>[u.age,...cargo(u).map(c=>c.age)]).sort((a,b)=>b-a).slice(6);return Math.round(L.reduce((n,a)=>n+.5+.35*a,0))}
function income(p){let f=0,o=0;for(const i of mySites(p)){const s=S.sites[i];
 if(isCity(s)){const y=cityYield(p,i);f+=y[0];o+=y[1]}
 if(s.type==='mine')o+=mineRate(p,i);
 if(s.type==='port')f+=portFood(p);
 if(s.type==='vein'&&s.k<S.players[p].age)o+=veinRate(p,i)*4;
 if(s.type==='farm')f+=2+(S.players[p].age>>1)+(has(p,'irrig')?1:0)+(fac(p)===2?1:0)}
 const b=S.players[p].bonus||1;return[Math.round(f*b),Math.round(o*b)]}
const stars=(i,u)=>{if(u&&flies(u))return 0;const s=S.sites[i];return s?SITE[s.type].s+(hasB(s,'walls')?2:0):S.tiles[i].r?0:TERR[S.tiles[i].t].s};
const range=u=>u.role==='rng'?[2,u.age<4?2:u.age<7?3:4]:u.role==='siege'?u.age<4?[2,3]:u.age<7?[3,4]:[3,5]:u.role==='bship'?[3,5]:u.role==='aa'?[1,has(u.o,'radar')?3:2]:[1,1];
/* ---- Life at sea: fuel, ammunition, cargo and diving ---- */
const FUEL={ship:99,lander:99,cruiser:99,bship:99,sub:70,carrier:99},AMMO={ship:1,cruiser:9,bship:6,sub:6},VIS={ship:3,lander:2,cruiser:6,bship:4,sub:6,carrier:5};
const fuel=u=>u.fu??FUEL[u.role],ammo=u=>AMMO[u.role]?u.am??AMMO[u.role]:99;
const spend=u=>{if(AMMO[u.role])u.am=ammo(u)-1};
const resupply=u=>{delete u.fu;delete u.am;if(u.role==='carrier')u.sp=4};
/* a unit shows only while in view; a dived submarine only to someone right beside it */
/* Everywhere unit e could go and strike on its next turn, using only what player p can see: move is where it could stand, hit is what it could then attack */
function threat(p,e){const D=spread(e,moveOf(e),false,S.units.filter(v=>v===e||visible(p,v))).D,home=ix(e.x,e.y),move=new Set(),hit=new Set(),seen=S.players[p].seen;
 for(const i of D.keys()){const v=unitAt(i);if(seen[i]&&(v===e||!v||!visible(p,v)))move.add(i)}
 const armed=S.units.some(v=>v.o===p&&canHit(e,{...v,dv:0})),R=range(e);if(armed)for(const i of planted(e)?[home]:move){const{x,y}=xy(i);for(let b=-R[1];b<=R[1];b++)for(let a=-R[1];a<=R[1];a++){const d=Math.abs(a)+Math.abs(b);if(d>=R[0]&&d<=R[1]&&inb(x+a,y+b))hit.add(ix(x+a,y+b))}}
 return{move,hit,armed}}
const visible=(p,u)=>u.o===p||canSee(p,ix(u.x,u.y))&&(!u.dv||S.units.some(v=>v.o===p&&dist(v,u)<=1));
const HOLD={ship:[1,u=>takes(u)],lander:[2,u=>!flies(u)&&!sails(u)],cruiser:[2,u=>u.role==='heli'],carrier:[2,u=>flies(u)]};
const cargo=u=>u.cg||[];
const boardAt=(u,s)=>{if(u===s||u.o!==s.o||u.moved||u.acted||!HOLD[s.role]||cargo(s).length>=HOLD[s.role][0]||!HOLD[s.role][1](u)||dist(u,s)>moveOf(u)*2+1)return -1;let b=-1,bd=1e9;for(const[i,d]of reach(u).D)if(dist(xy(i),s)===1&&(d<=moveOf(u)-1||d===0)&&d<bd){bd=d;b=i}return b};
function boardPath(u,s){const P=reach(u).P,path=[boardAt(u,s)];while(P.has(path[0]))path.unshift(P.get(path[0]));return[...path,ix(s.x,s.y)]}
function doBoard(u,s){leave(u);S.units=S.units.filter(v=>v!==u);for(const k of['go','gd','auto','lab'])delete u[k];s.cg=[...cargo(s),u];EV.push({k:'pop',i:ix(s.x,s.y),t:uname(u)+' aboard',p:s.o})}
const dropSpots=(s,c)=>[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>inb(s.x+a,s.y+b)).map(([a,b])=>ix(s.x+a,s.y+b)).filter(i=>!unitAt(i)&&stepCost(c,i)<99);
/* ground troops rest after landing; aircraft launched before the ship moves can act at once */
function doUnload(s,k,i){const c=cargo(s)[k],hot=flies(c)&&!s.moved&&!s.acted&&!c.fresh;s.cg=cargo(s).filter(v=>v!==c);c.x=i%S.w;c.y=i/S.w|0;c.moved=c.acted=!hot;delete c.fresh;delete c.ai;S.units.push(c);if(!hot)s.moved=true;see(s.o,c.x,c.y,sight(c));EV.push({k:'pop',i,t:uname(c)+(flies(c)?' launched':' landed'),p:s.o})}
const canPlane=u=>u.role==='carrier'&&!u.acted&&cargo(u).length<2&&(u.sp??4)>0&&count(u.o)<supply(u.o);
function doPlane(u){pay(u.o,cost(u.o,'plane'));u.sp=(u.sp??4)-1;u.cg=[...cargo(u),{id:S.nid++,o:u.o,role:'plane',age:S.players[u.o].age,hp:10,x:u.x,y:u.y,moved:true,acted:true,fresh:1}];u.acted=u.moved=true;EV.push({k:'pop',i:ix(u.x,u.y),t:NAMES.plane[S.players[u.o].age-1]+' built',p:u.o})}
function doDive(u){u.dv=u.dv?0:1;u.acted=u.moved=true;EV.push({k:'pop',i:ix(u.x,u.y),t:u.dv?'Dived':'Surfaced',p:u.o})}
/* Start of a turn at sea: burn a day of fuel, refit beside a seaport, tend aircraft aboard, sink when dry */
function seaDay(p){for(const u of S.units.filter(u=>u.o===p&&sails(u))){for(const c of cargo(u)){delete c.fresh;if(flies(c))c.hp=Math.min(10,c.hp+2)}if(berth(u)){resupply(u);continue}u.fu=fuel(u)-(u.dv?5:1);
  if(u.fu<=0){S.units=S.units.filter(v=>v!==u);EV.push({k:'sunk',i:ix(u.x,u.y),p,t:uname(u)+' ran out of fuel and sank'})}}}
const hitOf=(a,d)=>HIT[a.role][d.role]*(sails(a)&&has(a.o,'chart')?1.15:1);
const canHit=(a,d)=>hostile(a.o,d.o)&&hitOf(a,d)>0&&!(a.role==='rng'&&flies(d)&&a.age<5)&&ammo(a)>0&&!(d.dv&&a.role!=='cruiser'&&a.role!=='sub');
function damage(a,d,at,hp){if(!canHit(a,d))return 0;
 let v=hitOf(a,d)/10*(1+.1*rank(a))*(1-.07*rank(d))*(fac(a.o)===0&&onFoot(a)?1.1:1)*(fac(a.o)===0&&powered(a.o)?1.3:1)*(d.o<0&&has(a.o,'hunt')?1.25:1)*Math.pow(1.2,a.age-d.age)*(hp==null?a.hp:hp)/10;
 if(a.role==='rng'&&has(a.o,'ball'))v*=1.15;if(flies(a)&&has(a.o,'wing'))v*=1.2;if(a.role==='siege'&&has(a.o,'sieg'))v*=1.2;if((a.role==='pike'||a.role==='shock')&&has(a.o,'drill'))v*=1.15;if((d.role==='heavy'||d.role==='fast')&&has(d.o,'armor'))v*=.85;if(d.role==='inf'&&has(d.o,'phal'))v*=.85;
 if(a.role!=='siege')v*=1-stars(at==null?ix(d.x,d.y):at,d)*.08*d.hp/10;return Math.min(d.hp,Math.max(1,Math.round(v)))}
function forecast(a,d,from){const dealt=damage(a,d);const near=dist(xy(from),d)===1;
 const back=dealt<d.hp&&near&&!indirect(d)&&canHit(d,a)?damage(d,a,from,d.hp-dealt):0;return[dealt,back]}
function stepCost(u,i){const t=S.tiles[i];if(flies(u))return 1;if(sails(u))return t.t==='water'?1:99;if(t.t==='water')return 99;if(t.r)return .5;if(S.sites[i])return 1;const T=TERR[t.t];if(u.role==='scout'&&t.t!=='water')return 1;return(onFoot(u)?T.c:T.q)||99}
function moveOf(u){return ROLE[u.role].m+(u.role==='fast'&&has(u.o,'wheel')?1:0)+(sails(u)&&has(u.o,'sail')?2:0)+(fac(u.o)===1&&sails(u)?2:0)+(fac(u.o)===1&&powered(u.o)?2:0)+(ROLE[u.role].g===1&&has(u.o,'rail')?1:0)+(u.age>4?1:0)+(u.age>6?1:0)}
function spread(u,limit,ignore,known){const D=new Map([[ix(u.x,u.y),0]]),P=new Map(),B=[[ix(u.x,u.y)]],n=S.w;
 const occ=new Map((known||(ignore||u.o<0)?known||S.units:S.units.filter(v=>visible(u.o,v))).map(v=>[v.y*n+v.x,v]));
 for(let d=0;d<B.length;d++)for(const i of B[d]||[]){if(D.get(i)!==d/2)continue;const x=i%n;
  for(const j of[x<n-1?i+1:-1,x?i-1:-1,i+n<n*n?i+n:-1,i-n]){if(j<0)continue;if(!ignore){const o=occ.get(j);if(o&&o.o!==u.o&&(o.o<0||pact(o.o,u.o).s!=='ally'))continue}
   const c=stepCost(u,j),e=d/2+c;if(c<99&&e<=limit&&!(D.get(j)<=e)){D.set(j,e);P.set(j,i);(B[e*2]=B[e*2]||[]).push(j)}}}
 return{D,P,occ}}
function reach(u){if(u.moved||u.acted)return{D:new Map([[ix(u.x,u.y),0]]),P:new Map()};const r=spread(u,moveOf(u));
 for(const j of[...r.D.keys()]){const o=r.occ.get(j);if(o&&o!==u)r.D.delete(j)}return r}
function see(p,x,y,r){const s=S.players[p].seen;let n=0;for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(Math.abs(a)+Math.abs(b)<=r+1&&inb(x+a,y+b)&&!s[ix(x+a,y+b)]){s[ix(x+a,y+b)]=1;n++}return n}
const HIGH={forest:1,hill:1,mtn:2};
const sight=u=>{const i=ix(u.x,u.y);return(fac(u.o)===3?1:0)+(VIS[u.role]||(flies(u)||u.role==='scout'?5:3))+(flies(u)||sails(u)||S.sites[i]?0:HIGH[S.tiles[i].t]||0)};
/* ---- Fog of war ---- "seen" is land once explored, which stays on the map. "vision" is what a player can see right now:
   around each unit by its sight, and the 24 squares around everything they own. Computer players live by the same rules. */
let siteTick=0;const VC=[];
function vision(p){let h=siteTick;for(const u of S.units)if(u.o===p)h=(h*31+u.id*7+u.x*131+u.y*17011)|0;const c=VC[p];if(c&&c.h===h&&c.t===S.tiles)return c.V;
 const w=S.w,V=new Uint8Array(w*w);
 for(const u of S.units){if(u.o!==p)continue;const r=sight(u);for(let b=-r;b<=r;b++){const y=u.y+b;if(y<0||y>=w)continue;const k=Math.min(r,r+1-Math.abs(b));for(let x=Math.max(0,u.x-k);x<=Math.min(w-1,u.x+k);x++)V[y*w+x]=1}}
 for(const k in S.sites)if(S.sites[k].owner===p){const X=k%w,Y=k/w|0;for(let y=Math.max(0,Y-2);y<=Math.min(w-1,Y+2);y++)for(let x=Math.max(0,X-2);x<=Math.min(w-1,X+2);x++)V[y*w+x]=1}
 VC[p]={h,t:S.tiles,V};return V}
const canSee=(p,i)=>!!vision(p)[i];
/* A player remembers each site as it was when last in view */
const snap=s=>({type:s.type,owner:s.owner,lv:s.lv,k:s.k,b:s.b,cp:cpMax(s)});
function remember(p){const P=S.players[p],V=vision(p),m=P.mem=P.mem||{};for(let i=0;i<V.length;i++)if(V[i])P.seen[i]=1;for(const i in S.sites)if(V[i])m[i]=snap(S.sites[i]);for(const i in m)if(V[i]&&!S.sites[i])delete m[i]}
const siteView=(p,i)=>{const s=S.sites[i];return s&&s.owner===p||canSee(p,i)?s:S.players[p].mem?.[i]};
const spotted=(p,i)=>{const v=unitAt(i);return v&&visible(p,v)?v:null};
function addUnit(o,role,age,i,done){const u={id:S.nid++,o,role,age,hp:10,x:i%S.w,y:i/S.w|0,moved:!!done,acted:!!done};S.units.push(u);if(o>=0)see(o,u.x,u.y,2);return u}
function leave(u){const s=S.sites[ix(u.x,u.y)];if(s&&s.owner!==u.o)s.cp=cpMax(s)}
function doMove(u,i){const r=reach(u);if(!r.D.has(i))return false;delete u.gd;const path=[i];let j=i;while(r.P.has(j)){j=r.P.get(j);path.unshift(j)}
 if(path.length>1)leave(u);let n=0;const from=ix(u.x,u.y);let trap=0;for(let q=1;q<path.length;q++){const v=unitAt(path[q]);if(v&&v!==u&&!visible(u.o,v)){trap=1;path.length=q;while(path.length>1&&unitAt(path[path.length-1]))path.length--;break}}if(sails(u)&&path.length>1)u.fu=fuel(u)-2;
 for(const k of path){u.x=k%S.w;u.y=k/S.w|0;n+=see(u.o,u.x,u.y,sight(u))}
 u.moved=true;remember(u.o);EV.push({k:'move',id:u.id,path,dv:u.dv,o:u.o});if(trap){u.acted=true;EV.push({k:'trap',i:ix(u.x,u.y),p:u.o})}return{from,found:n+trap}}
/* Standing orders: march to a far tile over several turns, or guard until a rival comes near */
const foeNear=(u,n)=>S.units.some(v=>v.o!==u.o&&v.o>=0&&hostile(u.o,v.o)&&dist(u,v)<=n&&visible(u.o,v));
const needsOrders=u=>!u.acted&&(!u.auto||u.auto>1)&&!staffing(u)&&!(u.auto===2&&workGain(u,ix(u.x,u.y))>0)&&u.go==null&&!(u.gd&&!foeNear(u,5));
function route(u,goal){const f=spread(u,999,true);if(!f.D.has(goal))return null;const path=[goal];let j=goal;while(f.P.has(j)){j=f.P.get(j);path.unshift(j)}return{path,turns:Math.max(1,Math.ceil(f.D.get(goal)/moveOf(u)))}}
function march(u){if(u.go==null||u.moved||u.acted)return false;const here=ix(u.x,u.y),fresh=u.gn;delete u.gn;if(here===u.go||!fresh&&foeNear(u,4)){delete u.go;return false}
 const g=xy(u.go),F=spread({...u,x:g.x,y:g.y},999,true).D;let b=here,bd=F.get(here)??1e9;for(const i of reach(u).D.keys()){const d=F.get(i)??1e9;if(d<bd){bd=d;b=i}}
 if(b===here){delete u.go;return false}const go=u.go;doMove(u,b);if(b===go||foeNear(u,4))delete u.go;return true}
/* Automatic scouts explore, automatic infantry forage. Both stop when a rival is close. */
function frontier(u,F){const P=S.players[u.o],seen=P.seen;P.goals=P.goals||[];for(const i of F.keys())if(!seen[i]&&!P.goals.some(g=>typeof g==='number'&&dist(xy(g),xy(i))<7))return i;for(const i of F.keys())if(!seen[i])return i;return null}
/* What a worker would add each turn at a mine or deposit this player owns */
function workGain(u,i){const s=S.sites[i],P=S.players[u.o];if(!s||s.owner!==u.o||!labors(u)||s.type!=='mine'&&s.type!=='vein')return 0;const m=u.role==='mach';if(s.type==='vein')return(m?2:1)-(P.age>5?1:0);const full=3+P.age+(has(u.o,'tools')?1:0),a=P.age<4?0:P.age<6?full>>1:full;return full+(m?3:P.age>5?2:0)-a-(has(u.o,'auto')?3:0)}
/* With nothing to forage: walk to the nearest open mine or deposit and work it. One forager per site, and never next to a rival */
function workStep(u){const h=ix(u.x,u.y),at=S.sites[h];if(canCap(u)&&at.cp<cpMax(at))return false;
 const open=i=>{const v=unitAt(i);return(!v||v===u)&&workGain(u,i)>0&&!foeNear({...u,x:i%S.w,y:i/S.w|0},3)&&!S.units.some(w=>w!==u&&w.o===u.o&&(w.auto===2&&w.wk===i||w.go===i))};
 if(open(h)){u.wk=h;return true}const F=spread(u,999,true);let g=null,b=1e9;for(const i of mySites(u.o,'mine','vein').map(Number)){const d=F.D.get(i);if(d!=null&&open(i)&&(i===u.wk?0:d)<b){b=i===u.wk?0:d;g=i}}
 if(g==null){delete u.wk;return false}u.wk=g;aiGo(u,g,F.P);if(ix(u.x,u.y)===h)return false;u.acted=u.moved=true;return true}
/* Auto forage: collect the nearest ripe food or salvage it can reach this turn, otherwise work the nearest open mine or deposit. With neither it stays put and asks the player for orders. It keeps foraging from wherever it is moved */
function forageStep(u){const P=S.players[u.o];let g=null,b=1e9;for(const[i,d]of reach(u).D){const t=S.tiles[i];if(!t.fg||t.rg>0||!P.seen[i]||P.goals.includes(i))continue;const c=d-(FORAGE[t.fg].o?1.1:0);/* ore wins ties, and up to one tile farther */if(c<b){b=c;g=i}}
 if(g==null)return workStep(u);delete u.wk;P.goals.push(g);if(g!==ix(u.x,u.y))doMove(u,g);if(canForage(u))doForage(u);return true}
/* Burn: clear trees or a berry bush for good, leaving open plains and a little food */
const BURN=2,BURNCOST=[0,2],canBurn=u=>{const i=ix(u.x,u.y),t=S.tiles[i];return labors(u)&&!S.sites[i]&&(t.t==='forest'||t.fg==='berry'&&t.rg<=0)};
function doBurn(u){siteTick++;if(!afford(u.o,BURNCOST))return;pay(u.o,BURNCOST);const i=ix(u.x,u.y),t=S.tiles[i];t.t='plain';t.fg=null;t.rg=0;S.players[u.o].food+=BURN;u.acted=u.moved=true;EV.push({k:'burn',i,p:u.o})}
function autoStep(u){if(!u.auto||u.moved||u.acted)return false;if(u.auto===3)return attackStep(u);const P=S.players[u.o];if(P.tt!==S.turn){P.tt=S.turn;P.goals=[]}if(foeNear(u,3)){delete u.auto;return false}
 if(labors(u)&&u.auto===2)return forageStep(u);if(u.role!=='scout'){delete u.auto;return false}const F=spread(u,90,true),g=frontier(u,F.D);if(g==null){delete u.auto;return false}P.goals.push(g);aiGo(u,g,F.P);return true}
/* The best square to hit e from this turn, or -1 */
function spotFor(u,e,D){if(u.acted)return -1;const R=range(u),h=ix(u.x,u.y),d=dist(u,e);if(d>moveOf(u)*2+R[1]||!canHit(u,e))return -1;if(planted(u))return !u.moved&&d>=R[0]&&d<=R[1]?h:-1;if(d>=R[0]&&d<=R[1])return h;if(u.moved)return -1;let b=-1,bs=-1;for(const[i,c]of D||reach(u).D){{const q=dist(xy(i),e);if(q>R[1]||q<R[0])continue}const v=stars(i,u)*10-c;if(b<0||v>bs){bs=v;b=i}}return b}
/* Auto attack: go for the most expensive enemy in reach that this kind of unit is good against, or failing that the most expensive one it can hit. With nothing in reach it heads for the nearest visible rival it is good against, or the nearest it can hit. With none in sight it stays put and asks for orders.
   It never walks off a city it is holding or a capture it has begun, leaves mine workers alone, and skips a fight it would not survive unless the target falls too */
const TOP={},worth=e=>(ROLE[e.role].f+ROLE[e.role].o)*(1+.45*(e.age-1)),armed=r=>(TOP[r]??=Math.max(...COLS.filter(c=>!wild(c)).map(c=>HIT[r][c]||0)))>=40,goodVs=(u,e)=>armed(u.role)&&hitOf(u,e)>=TOP[u.role]*.57;
const holds=u=>{const s=S.sites[ix(u.x,u.y)];return!flies(u)&&!!s&&(s.owner===u.o&&isCity(s)||canCap(u)&&s.cp<cpMax(s))};
function autoTarget(u){if(u.moved||u.acted||staffing(u))return null;const h=ix(u.x,u.y),D=holds(u)?new Map([[h,0]]):reach(u).D;let b=null;
 for(const e of S.units){if(e.o===u.o||!hostile(u.o,e.o)||!visible(u.o,e))continue;const at=spotFor(u,e,D);if(at<0)continue;const[x,y]=forecast(u,e,at);if(y>=u.hp&&x<e.hp)continue;const c=[goodVs(u,e)?1:0,worth(e),x,-e.id];const k=b?c.findIndex((v,i)=>v!==b.c[i]):0;if(!b||c[k]>b.c[k])b={e,at,c}}return b}
function autoGoal(u){if(u.moved||u.acted||staffing(u)||holds(u)||sails(u)&&fuel(u)<20)return -1;const h=ix(u.x,u.y),L=S.units.filter(e=>e.o>=0&&e.o!==u.o&&visible(u.o,e)&&canHit(u,e)).map(e=>({e,g:goodVs(u,e)?0:1,d:dist(u,e)})).sort((a,b)=>a.g-b.g||a.d-b.d).slice(0,6);if(!L.length)return -1;const D=reach(u).D;
 for(const{e}of L){const F=spread({...u,x:e.x,y:e.y},999,true).D;if(!F.has(h))continue;let b=h,bd=F.get(h);for(const i of D.keys()){const d=F.get(i)??1e9;if(d<bd){bd=d;b=i}}if(b!==h)return b}return -1}
function attackStep(u){const t=autoTarget(u);if(!t){const g=autoGoal(u);if(g<0)return false;delete u.gd;return!!doMove(u,g)}delete u.gd;if(t.at!==ix(u.x,u.y)){if(!doMove(u,t.at))return false;if(u.acted||ix(u.x,u.y)!==t.at||!canHit(u,t.e))return true}doAttack(u,t.e);return true}
/* Units that can be hit back go last, once the long guns have softened things up */
const autoOrder=L=>L.sort((a,b)=>(b.auto===3&&indirect(b))-(a.auto===3&&indirect(a)));
const squad=u=>S.units.filter(v=>v.o===u.o&&dist(u,v)<=4&&!v.acted&&!v.auto&&!staffing(v)&&sails(v)===sails(u));
function groupMarch(L,goal){const g=xy(goal),spots=[];for(let r=0,m=Math.max(7,Math.ceil(Math.sqrt(L.length))+4);r<m;r++)for(let b=-r;b<=r;b++)for(const a of new Set([r-Math.abs(b),Math.abs(b)-r]))if(inb(g.x+a,g.y+b))spots.push(ix(g.x+a,g.y+b));let n=0;
 for(const v of L){const F=spread(v,999,true).D,k=spots.findIndex(i=>F.has(i)&&(!unitAt(i)||unitAt(i).o===v.o)&&!(wet(i)&&!sails(v)&&!flies(v)));if(k>=0){v.go=spots[k];v.gn=1;delete v.gd;spots.splice(k,1);n++}}return n}
/* Combine: walk onto a damaged unit of the same kind and age, pool HP up to 10, then rest */
const alike=(a,b)=>a!==b&&a.o===b.o&&a.o>=0&&a.role===b.role&&a.age===b.age&&b.hp<10&&!cargo(a).length&&!cargo(b).length&&!a.moved&&!a.acted;
const canMerge=(a,b)=>alike(a,b)&&dist(a,b)<=moveOf(a)*2&&spread(a,moveOf(a)).D.has(ix(b.x,b.y));
function mergePath(a,b){const P=spread(a,moveOf(a)).P,path=[ix(b.x,b.y)];while(P.has(path[0]))path.unshift(P.get(path[0]));return path}
function doMerge(a,b){leave(a);b.hp=Math.min(10,b.hp+a.hp);b.xp=Math.max(a.xp||0,b.xp||0);b.moved=b.acted=true;delete b.go;delete b.auto;if(a.lab)b.lab=1;S.units=S.units.filter(u=>u!==a);EV.push({k:'pop',i:ix(b.x,b.y),t:'Combined: '+b.hp+' HP',p:b.o})}
/* Only a unit that has done nothing this turn can be scrapped */
const canScrap=u=>!u.moved&&!u.acted&&!cargo(u).length;
function doScrap(u){if(!canScrap(u))return;leave(u);S.units=S.units.filter(v=>v!==u)}
function kill(u,by){leave(u);if(u.o>=0)stat(u.o).lost++;S.units=S.units.filter(v=>v!==u);if(u.o<0&&by>=0){const P=S.players[by];P.food+=8;P.ore+=4;EV.push({k:'pop',i:ix(u.x,u.y),t:'+8 food  +4 ore',p:by})}
 if(by>=0){S.players[by].kills++;award(by,u.o<0?PTS.wild:PTS.kill,ix(u.x,u.y))}}
/* Match statistics for tuning the game, kept for every player: when each age began (turn, seconds played), units trained by kind, units lost, places taken, and a snapshot of everyone every 10 turns */
const secs=()=>Math.round((S.ms||0)/1000),stat=p=>S.players[p].an=S.players[p].an||{ages:[],tr:{},lost:0,caps:0};
const snapStats=()=>{(S.tl=S.tl||[]).push([S.turn,secs(),S.players.map(q=>q.alive?[q.age,mySites(q.id).length,count(q.id),q.kills]:0)])};
/* Each human player keeps a short record of their own fights, captures and new ages: x is damage to the other side, y damage to them */
const card=u=>({r:u.role,a:u.age,o:u.o,x:u.xp||0});
function note(p,e){const P=S.players[p];if(p<0||P.ai)return;P.log=[...(P.log||[]).slice(-119),{t:S.turn,...e}];P.lc=(P.lc||0)+(e.w==='def'?1:0)}
function doAttack(a,d){const from=ix(a.x,a.y),A={...a},B={...d},[x,y]=forecast(a,d,from);d.hp-=x;a.hp-=y;spend(a);if(y)spend(d);a.acted=a.moved=true;a.xp=(a.xp||0)+1+(d.hp<=0?2:0);d.xp=(d.xp||0)+(y?1:0)+(a.hp<=0?2:0);charge(a.o,x*ROLE[d.role].v*.5+y*ROLE[a.role].v*.7);charge(d.o,x*ROLE[d.role].v*.7+y*ROLE[a.role].v*.5);
 EV.push({k:'fight',a:A,d:B,x,y,ta:S.tiles[from].t,td:S.tiles[ix(d.x,d.y)].t});
 note(a.o,{w:'att',me:card(A),foe:card(B),x,y,k:d.hp<=0?1:0,l:a.hp<=0?1:0,i:ix(d.x,d.y)});note(d.o,{w:'def',me:card(B),foe:card(A),x:y,y:x,k:a.hp<=0?1:0,l:d.hp<=0?1:0,i:ix(d.x,d.y)});
 if(d.hp<=0)kill(d,a.o);if(a.hp<=0)kill(a,d.o)}
const canCap=u=>{const s=S.sites[ix(u.x,u.y)];return!!s&&s.owner!==u.o&&takes(u)&&hostile(u.o,s.owner)&&!hidden(u.o,ix(u.x,u.y))};
/* Cities of player p with a rival's foot troops on them: who, and how many more of their turns it takes. Capital first, then the most urgent */
function sieges(p){const L=[];for(const k of mySites(p,'cap','base')){const i=+k,s=S.sites[i],u=unitAt(i);if(u&&u.o>=0&&u.o!==p&&takes(u)&&hostile(p,u.o)&&visible(p,u))L.push({i,u,cap:s.type==='cap',n:Math.max(1,Math.ceil(s.cp/u.hp))})}return L.sort((a,b)=>b.cap-a.cap||a.n-b.n)}
function doCapture(u){const i=ix(u.x,u.y),s=S.sites[i];s.cp-=u.hp;u.acted=u.moved=true;
 if(s.cp>0){EV.push({k:'pop',i,t:'Capturing, '+s.cp+' left',p:u.o});return}
 const old=s.owner,watch=S.players.filter(q=>canSee(q.id,i)).map(q=>q.id);siteTick++;if(isCity(s)&&old>=0){s.lv=Math.max(1,(s.lv||1)-1);s.gr=0;if(s.b&&s.b.length)s.b=s.b.slice(0,Math.min(s.lv,s.b.length-1))}s.cp=cpMax(s);s.owner=u.o;see(u.o,u.x,u.y,3);EV.push({k:'cap',i,o:u.o,type:s.type});stat(u.o).caps++;note(u.o,{w:'cap',ty:s.type,vk:s.k,from:old,me:card(u),i});
 for(const q of watch)(S.players[q].mem=S.players[q].mem||{})[i]=snap(s);if(s.type==='cap'&&old>=0){eliminate(old,u.o);award(u.o,PTS.cap,i)}checkWin()}
function eliminate(p,by){siteTick++;if(!S.players[p].alive)return;S.players[p].alive=false;stat(p).out=[S.turn,by];S.units=S.units.filter(u=>u.o!==p);for(const i of mySites(p))S.sites[i].owner=by;EV.push({k:'say',t:S.players[p].name+' has fallen'});tidyPacts()}
const FORAGE={berry:{n:'Berries',f:6,o:0},game:{n:'Wild game',f:9,o:0},scrap:{n:'Salvage',f:0,o:7}};
const canForage=u=>{const t=S.tiles[ix(u.x,u.y)];return!!t.fg&&t.rg<=0&&labors(u)};
function forageYield(u){const F=FORAGE[S.tiles[ix(u.x,u.y)].fg],b=S.players[u.o].age-1+(has(u.o,'tools')?3:0)+(has(u.o,'fire')?3:0);const k=u.role==='mach'?2:1;return[F.f?(F.f+b)*k:0,F.o?(F.o+b)*k:0]}
function doForage(u){const i=ix(u.x,u.y),t=S.tiles[i],[f,o]=forageYield(u),P=S.players[u.o];P.food+=f;P.ore+=o;P.st.f=(P.st.f||0)+1;t.rg=t.fg==='scrap'?9:6;u.acted=u.moved=true;EV.push({k:'pop',i,t:'+'+(f?f+' food':o+' ore'),p:u.o})}
const nearBase=(p,i,r)=>mySites(p,'cap','base').some(j=>dist(xy(i),xy(j))<=r);
const FARM=[0,8];
const canFarm=u=>{const i=ix(u.x,u.y);return labors(u)&&S.tiles[i].t==='plain'&&!S.sites[i]&&!S.tiles[i].r&&nearBase(u.o,i,1)};
function doFarm(u){siteTick++;pay(u.o,FARM);const i=ix(u.x,u.y);S.sites[i]={type:'farm',owner:u.o,cp:10};S.tiles[i].fg=null;u.acted=u.moved=true;EV.push({k:'cap',i,o:u.o,type:'farm',built:1})}
const canLaunch=(p,i)=>{const s=S.sites[i];return s.owner===p&&s.type==='port'&&S.players[p].age>=ROLE.ship.a&&s.pt!==S.turn&&dock(i)>=0};
const canTrain=(p,i)=>S.sites[i]&&S.sites[i].type==='port'?canLaunch(p,i):S.sites[i]&&S.sites[i].owner===p&&(S.sites[i].type==='cap'||S.sites[i].type==='base')&&!(S.sites[i].stun>=S.turn)&&!unitAt(i);
/* Seaports fish from the start, and from the Iron age they are the only place that builds ships: one a turn, launched onto free water beside them */
const portFood=p=>S.players[p].age>1?2:1;
let seaOf=null,seaS=null;
function lake(i){if(seaOf!==S.tiles){seaOf=S.tiles;seaS=new Map();S.tiles.forEach((t,k)=>{if(t.t!=='water'||seaS.has(k))return;const c={n:0},q=[k];seaS.set(k,c);while(q.length){const{x,y}=xy(q.pop());c.n++;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(inb(x+a,y+b)){const j=ix(x+a,y+b);if(S.tiles[j].t==='water'&&!seaS.has(j)){seaS.set(j,c);q.push(j)}}}})}return seaS.get(i)?.n||0}
const coast=i=>{const{x,y}=xy(i);return[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>inb(x+a,y+b)&&wet(ix(x+a,y+b))&&lake(ix(x+a,y+b))>=8)};
function dock(i){const{x,y}=xy(i);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(inb(x+a,y+b)){const j=ix(x+a,y+b);if(S.tiles[j].t==='water'&&!unitAt(j)&&lake(j)>=8)return j}return -1}
const roles=(p,i)=>Object.keys(ROLE).filter(r=>ROLE[r].a<=S.players[p].age&&r!=='plane'&&(i!=null&&S.sites[i].type==='port')===sails(r));
/* The settlement that serves a unit: under it, or beside it for ships */
function berth(u){const ok=i=>{const s=S.sites[i];return s&&s.owner===u.o&&(sails(u)?s.type==='port':s.type==='cap'||s.type==='base')};if(!sails(u))return ok(ix(u.x,u.y));return[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>inb(u.x+a,u.y+b)&&ok(ix(u.x+a,u.y+b)))}
function doTrain(p,i,role){const c=cost(p,role,null,i);if(!canTrain(p,i)||!afford(p,c)||count(p)>=supply(p))return false;const at=sails(role)?dock(i):i;if(at<0)return false;pay(p,c);if(sails(role))S.sites[i].pt=S.turn;const nu=addUnit(p,role,S.players[p].age,at,true);if(hasB(S.sites[i],'barracks'))nu.xp=3;if(role==='sub')nu.dv=1;const K=S.players[p].st;K.k=K.k||[];if(!K.k.includes(role))K.k.push(role);const tr=stat(p).tr;tr[role]=(tr[role]||0)+1;EV.push({k:'train',i});return true}
const upCost=u=>has(u.o,'nano')?[0,0]:cost(u.o,u.role).map(v=>Math.ceil(v/2));
const canUp=u=>u.o>=0&&u.age<S.players[u.o].age&&berth(u);
function doUp(u){pay(u.o,upCost(u));S.players[u.o].st.u=(S.players[u.o].st.u||0)+1;u.age=S.players[u.o].age;u.acted=u.moved=true;EV.push({k:'pop',i:ix(u.x,u.y),t:uname(u),p:u.o})}
function doAdvance(p,n){const P=S.players[p];pay(p,ageCost(p));P.inn.push(INN[P.age][n].k);if(P.mat)P.mat[P.age]=0;P.dd=[];P.age++;EV.push({k:'age',p,age:P.age});stat(p).ages.push([P.age,S.turn,secs()]);note(p,{w:'age',g:P.age,i:mySites(p,'cap')[0]});award(p,S.players.some(q=>q.id!==p&&q.age>=P.age)?PTS.age:PTS.first)}
function canStrike(p){const P=S.players[p];return P.age===7&&S.turn>=P.nextStrike&&afford(p,strikeCost(p))}
const domed=(p,i)=>Object.entries(S.sites).some(([j,s])=>s.owner>=0&&s.owner!==p&&hasB(s,'dome')&&dist(xy(+j),xy(i))<=3);
function doStrike(p,i){pay(p,strikeCost(p));siteTick++;S.players[p].nextStrike=S.turn+(has(p,'orbit')?1:3);const c=xy(i);EV.push({k:'strike',i});
 for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!inb(c.x+a,c.y+b))continue;const j=ix(c.x+a,c.y+b),t=S.tiles[j],u=unitAt(j),s=S.sites[j];
  if(u){const n=Math.min(u.hp,a||b?5:8);u.hp-=n;if(u.o!==p){note(p,{w:'att',s:1,foe:card(u),x:n,y:0,k:u.hp<=0?1:0,i:j});note(u.o,{w:'def',s:1,me:card(u),foe:{o:p},x:0,y:n,l:u.hp<=0?1:0,i:j})}if(u.hp<=0)kill(u,u.o===p?-1:p)}
  if(s&&(s.type==='cap'||s.type==='base')&&s.owner!==p){s.cp=Math.min(s.cp,8);s.stun=S.turn+1}if(s&&s.type==='farm')delete S.sites[j];if(t.t!=='water'&&!S.sites[j]){t.t='scorch';t.fg=null;delete t.r;S.scars=(S.scars||0)+1}}}
const score=p=>{const P=S.players[p];if(isPts())return P.pts;return P.alive?P.age*10+mySites(p).length*3+count(p):0};
function checkWin(){if(S.over)return;const al=S.players.filter(p=>p.alive);
 if(al.length===1)S.over={p:al[0].id,why:'Every rival capital has fallen'};
 if(S.over)EV.push({k:'over'})}
/* Points mode is decided at the end of a round, so everyone gets the same number of turns. */
function checkPoints(){if(S.over||!isPts())return;const last=S.turn>S.rounds,al=S.players.filter(p=>p.alive).sort((a,b)=>b.pts-a.pts||mySites(b.id).length-mySites(a.id).length||b.age-a.age||b.kills-a.kills);
 const hit=S.goal&&al[0].pts>=S.goal;if(hit||last){S.over={p:al[0].id,why:hit?'Reached '+S.goal+' points first':'Most points after '+S.rounds+' rounds'};EV.push({k:'over'})}}
function startTurn(){const p=S.cur,P=S.players[p];remember(p);
 checkWin();seaDay(p);const[f,o]=income(p);if(S.turn>1){P.food=Math.max(0,P.food+f-upkeep(p));P.ore+=o;P.sci=(P.sci||0)+science(p);grow(p);{const al=allyOf(p);if(al)al.seen.forEach((v,k)=>{if(v)P.seen[k]=1})}for(const i of mySites(p,'vein')){const k=S.sites[i].k,n=veinRate(p,i);if(k>=P.age&&n){P.mat[k]=(P.mat[k]||0)+n;if(k===P.age)EV.push({k:'pop',i,t:'+'+n+' '+MATS[k].toLowerCase(),p})}}}
 for(const u of S.units)if(u.o===p){u.moved=u.acted=false;delete u.ai;u.hp=Math.min(10,u.hp+(rank(u)===3?1:0)+(S.units.some(m=>m.o===p&&m.role==='medic'&&m!==u&&dist(m,u)===1)?2:0)+(has(p,'med')?1:0))}}
/* Ending a turn on your own land heals: 4 HP in a city (or docked beside one), 2 on any other property */
function restHeal(u){const s=S.sites[ix(u.x,u.y)];if(berth(u))return 4+(hasB(s,'hospital')?3:0);return s&&s.owner===u.o?2:0}
function rest(p){const L=[];for(const u of S.units)if(u.o===p&&sails(u)&&berth(u))resupply(u);for(const u of S.units)if(u.o===p&&u.hp<10){const n=Math.min(10-u.hp,restHeal(u));if(n>0){u.hp+=n;L.push([ix(u.x,u.y),n])}}if(L.length)EV.push({k:'heal',p,L})}
function endTurn(){let n=S.cur;rest(n);for(const q of S.players)if(q.alive)remember(q.id);const round=S.turn;S.players[n].inbox=[];for(const i of mySites(n,'relic'))award(n,relicWorth(i),i);do{n++;if(n>=S.players.length){n=0;S.turn++;for(const t of S.tiles)if(t.rg>0)t.rg--}}while(!S.players[n].alive);S.cur=n;if(S.turn>round&&S.turn%10===0)snapStats();if(S.turn>round)tidyPacts();if(S.turn>round)checkPoints();if(!S.over)startTurn()}

function newGame(defs,seed,opt={}){const n=defs.length,size=opt.size||0,w=[48,72,100][size],M=[5,7,9][size],four=n>2;
 for(let tries=0;tries<200;tries++){
  S={v:3,mode:opt.mode||'conquest',rounds:opt.rounds||0,goal:opt.goal||0,pace:9,ec:1,big:1,ports:1,port2:1,cap30:1,earn:1,w,turn:1,cur:0,rng:(seed+tries*7919)>>>0,nid:1,tiles:[],sites:{},units:[],over:null,
   players:defs.map((d,i)=>({id:i,name:d.name,ai:d.ai,bonus:(d.bonus||1)*(n===3&&i===1?1.2:1),age:1,food:16,ore:10,inn:[],mat:[0,0,0,0,0,0,0],st:{},dd:[],alive:true,sci:0,fac:d.fac??i,ch:0,inbox:[],pts:0,kills:0,nextStrike:0,seen:Array(w*w).fill(0)}))};
  for(let k=0;k<9;k++)rnd();
  const orb=i=>{const{x,y}=xy(i);return four?[i,ix(w-1-y,x),ix(w-1-x,w-1-y),ix(y,w-1-x)]:[i,ix(w-1-x,w-1-y)]};
  /* Smooth noise ranked by share of the map, so every map has real seas, ranges and woods */
  const noise=c=>{const m=Math.ceil(w/c)+2,G=Array.from({length:m*m},rnd),e=t=>t*t*(3-2*t);const v=Array.from({length:w*w},(_,i)=>{const{x,y}=xy(i),X=x/c,Y=y/c,a=X|0,b=Y|0,f=e(X-a),g=e(Y-b);return(G[b*m+a]*(1-f)+G[b*m+a+1]*f)*(1-g)+(G[b*m+m+a]*(1-f)+G[b*m+m+a+1]*f)*g+rnd()*.12});
   const f=v.map((q,i)=>q-(i===Math.min(...orb(i))?0:9)),R=[...f].filter(q=>q>-5).sort((a,b)=>a-b);return i=>{const q=v[Math.min(...orb(i))];let lo=0,hi=R.length;while(lo<hi){const k=lo+hi>>1;R[k]<q?lo=k+1:hi=k}return lo/R.length}};
  const A=noise(9),B=noise(5),C=noise(3.5);S.tiles=Array.from({length:w*w},()=>({t:'plain',fg:null,rg:0}));
  const set=(i,f)=>orb(i).forEach(j=>f(S.tiles[j],j));
  for(let i=0;i<w*w;i++){if(Math.min(...orb(i))!==i)continue;const a=A(i),b=B(i),c=C(i),r=rnd();let t='plain';
   if(a<.1)t='water';else if(b>.9)t='mtn';else if(b>.81)t='hill';else if(c>.78)t='forest';else if(r<.06)t='ruin';else if(r<.1)t='forest';
   const fg=t==='ruin'?'scrap':t==='forest'&&rnd()<.22?'game':t==='plain'&&rnd()<.1?'berry':null;set(i,T=>{T.t=t;T.fg=fg})}
  const cap=ix(M,M),cs=orb(cap);
  for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)if(a*a+b*b<6)set(ix(M+a,M+b),T=>{T.t='plain';T.fg=null});
  /* The shared sea: a channel runs from every capital's harbor to a central sea.
     Each channel ends at its capital, so land still wraps around it and roads can link all seats. */
  const H=(w-1)/2,sea=new Set(),keep=(x,y)=>Math.abs(x-M)+Math.abs(y-M)<=2&&!(x>M&&y===M),blob=(X,Y,R)=>{for(let y=Math.floor(Y-R);y<=Y+R;y++)for(let x=Math.floor(X-R);x<=X+R;x++)if(x>0&&y>0&&x<w-1&&y<w-1&&(x-X)**2+(y-Y)**2<=R*R&&!orb(ix(x,y)).some(q=>{const a=xy(q);return keep(a.x,a.y)}))orb(ix(x,y)).forEach(q=>sea.add(q))};
  sea.add(ix(M+1,M));sea.add(ix(M+2,M));orb(ix(M+1,M)).concat(orb(ix(M+2,M))).forEach(q=>sea.add(q));
  const bend=(rnd()-.5)*w*.3,mx=(M+H)/2+bend*.7,my=(M+H)/2-bend*.7,bay=.35+rnd()*.3;
  for(let t=0;t<=1;t+=1/(w*3)){const u=1-t,X=u*u*(M+3)+2*u*t*mx+t*t*H,Y=u*u*M+2*u*t*my+t*t*H;blob(X,Y,Math.abs(t-bay)<.03?w*.065:t<.08?1:1.5)}
  blob(H,H,w*.12);for(const q of sea){const a=xy(q);S.tiles[q]={t:'water',fg:null,rg:0}}
  const car={x:M,y:M,role:'fast',o:0,age:1};let r=spread(car,999,true);
  if(cs.some(c=>!r.D.has(c))&&tries>9){/* stray ponds or peaks block the way: clear them, never the sea */S.tiles.forEach((t,q)=>{if(!sea.has(q)&&(t.t==='water'||t.t==='mtn'))t.t='plain'});r=spread(car,999,true)}
  if(cs.some(c=>!r.D.has(c)))continue;const main=r.D;
  const used=[...cs];const shore=q=>{const{x,y}=xy(q);return[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>inb(x+a,y+b)&&sea.has(ix(x+a,y+b))&&wet(ix(x+a,y+b)))};const place=(type,lo,hi,gap,guard,k,port)=>{for(let q=0;q<400;q++){let i=rnd()*w*w|0;if(hi<16){const a=M-hi+(rnd()*(2*hi+1)|0),b=M-hi+(rnd()*(2*hi+1)|0);if(!inb(a,b))continue;i=ix(a,b)}const d=Math.min(...cs.map(c=>dist(xy(i),xy(c))));
    const O=[...new Set(orb(i))];if(O.some(j=>!main.has(j)||port&&!shore(j))||O.length<cs.length||d<lo||d>hi||used.some(j=>dist(xy(i),xy(j))<gap)||O.some(j=>j!==i&&dist(xy(i),xy(j))<gap))continue;
    for(const j of O){used.push(j);S.tiles[j]={t:type==='mine'||type==='vein'?'hill':'plain',fg:null,rg:0};S.sites[j]={type,owner:-1,cp:SITE[type].cp};if(k)S.sites[j].k=k;if(type==='base'){S.sites[j].lv=1;S.sites[j].b=[]}if(guard)S.units.push({id:S.nid++,o:-1,role:guard,age:1,hp:guard==='beast'?10:guard==='wolf'?8:7,x:j%w,y:j/w|0,moved:true,acted:true})}return true}return false};
  const B0=(n===2?[13,20,30]:[8,12,17])[size],M0=(n===2?[10,16,24]:[6,9,13])[size],far=w*2;
  let ok=place('mine',2,4,2)&&place('port',3,9,2,null,null,1)&&place('base',4,6,3)&&place('mine',5,9,3)&&place('base',6,11,4,'inf');
  if(ok&&isPts())for(let k=0;k<(n===2?[3,4,6]:[2,3,4])[size];k++)ok=place('relic',8,far,5)&&ok;
  for(let k=1;k<7;k++){const lo=4+k*2,hi=[0,11,17,24,32,42,54][k];ok=ok&&(place('vein',lo,hi,3,null,k)||place('vein',lo,far,2,null,k))}
  if(!ok)continue;
  for(let k=1;k<7;k++)place('vein',10+k*2,far,4,[null,'wolf','beast'][k%3],k);
  for(let k=0;k<(n===2?[2,3,4]:[1,2,2])[size];k++)place('port',10,far,6,[null,'inf'][k%2],null,1);
  /* Port towns along the channels, so ships have somewhere to launch from and something to raid */
  const ports=n===2?[2,3,5][size]:[1,2,3][size];for(let k=0;k<ports;k++)place('base',7,far,5,[null,'inf','wolf'][k%3],null,1);
  for(let k=2+ports;k<Math.max(B0,M0+ports);k++){if(k<B0)place('base',7,far,5,['inf','wolf',null,'inf'][k%4]);if(k-ports<M0)place('mine',7,far,4,['beast',null,'wolf'][k%3])}
  const mid=ix(w>>1,w>>1);if(!wet(mid)&&isPts()&&used.some(j=>dist(xy(j),xy(mid))<2))continue;if(!wet(mid)&&!S.sites[mid]&&!used.some(j=>dist(xy(j),xy(mid))<2)){S.tiles[mid]={t:'plain',fg:null,rg:0};S.sites[mid]={type:isPts()?'relic':'base',owner:-1,cp:isPts()?10:20};S.units.push({id:S.nid++,o:-1,role:'inf',age:2,hp:10,x:mid%w,y:mid/w|0,moved:true,acted:true})}
  const order=n===2?[0,1]:n===3?[0,1,2]:[0,1,2,3];
  cs.forEach((c,k)=>{S.sites[c]={type:order[k]==null?'base':'cap',owner:order[k]==null?-1:k,cp:order[k]==null?20:30,lv:order[k]==null?1:2,b:[]}});
  for(const[a,b,f]of[[1,-1,'berry'],[-1,1,'berry'],[0,2,'berry']])set(ix(M+a,M+b),T=>{if(T.t==='plain')T.fg=f});
  r=spread(car,999,true);if(cs.some(c=>!r.D.has(c))||Object.keys(S.sites).some(i=>+i!==mid&&!r.D.has(+i)))continue;
  /* Roads tie every settlement and mine to the capitals, the same way for every seat */
  const net=new Set(cs),todo=Object.keys(S.sites).map(Number).filter(i=>i!==mid&&Math.min(...orb(i))===i&&S.sites[i].type!=='cap'&&S.sites[i].type!=='vein').sort((a,b)=>r.D.get(a)-r.D.get(b));
  const lay=(from,hit)=>{const q=xy(from),f=spread({...car,x:q.x,y:q.y},999,true);let b=-1,bd=1e9;for(const[i,d]of f.D)if(i!==from&&hit(i)&&d<bd){bd=d;b=i}for(;b>=0;b=f.P.has(b)?f.P.get(b):-1)orb(b).forEach(j=>{net.add(j);const t=S.tiles[j];t.r=1;t.fg=null;if(!S.sites[j])t.t='plain'})};
  for(const i of todo)if(S.sites[i].type!=='relic'||rnd()<.5)lay(i,j=>net.has(j));lay(cs[0],j=>j===cs[1]);
  /* every capital must reach the same water */
  seaOf=null;const port0=c=>{const{x,y}=xy(c);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(wet(ix(x+a,y+b))&&sea.has(ix(x+a,y+b)))return ix(x+a,y+b);return -1};lake(port0(cs[0]));if(cs.some(c=>port0(c)<0||seaS.get(port0(c))!==seaS.get(port0(cs[0])))||Object.keys(S.sites).some(i=>S.sites[i].type==='port'&&(dock(+i)<0||seaS.get(dock(+i))!==seaS.get(port0(cs[0])))))continue;
  S.players.forEach((p,k)=>{const c=cs[k],q=xy(c);see(k,q.x,q.y,5);const near=[...spread({...car,x:q.x,y:q.y},4,true).D.keys()].filter(j=>j!==c&&!S.sites[j]&&!wet(j)).slice(0,3);['inf','inf','scout'].forEach((t,j)=>addUnit(k,t,1,near[j]))});
  siteTick++;for(const q of S.players)remember(q.id);EV=[];return S}
 throw Error('map')}

/* ---- Computer player: one decision per call, false when its turn is finished ---- */
function aiStep(){const p=S.cur,P=S.players[p];if(S.over)return false;
 const army=S.units.filter(u=>u.o===p&&!u.lab).length,known=v=>visible(p,v),foes=S.units.filter(u=>u.o>=0&&u.o!==p&&hostile(p,u.o)&&known(u));
 const home=mySites(p,'cap')[0];const threat=home!=null&&foes.filter(u=>dist(u,xy(home))<5&&!sails(u)).length;
 if(P.tt!==S.turn){P.tt=S.turn;P.goals=[];aiTalk(p,P);
  const jobs=Math.min(10,1+(P.age<6?mySites(p,'mine').length:0)+mySites(p,'vein').filter(i=>S.sites[i].k===P.age).length),L=S.units.filter(u=>u.o===p&&u.role==='inf'),w=L.filter(u=>u.lab);
  if(w.length>jobs)delete w[w.length-1].lab;else if(w.length<jobs){const n=L.filter(u=>!u.lab);if(n.length&&(!w.length||L.length>2))n[0].lab=1}}
 const c=ageCost(p);if(S.earn&&c&&ownsVein(p)&&P.ore>=c[1]+tradeRate(p)&&P.food>=c[0]*.6&&matOf(p)<MATNEED[P.age]){doTrade(p);return true}
 if(ready(p)&&!(threat&&army<2)){doAdvance(p,rnd()*INN[P.age].length|0);return true}
 {const L=techs(p).filter(t=>techCost(t.a)<=(P.sci||0));if(L.length){L.sort((a,b)=>b.a-a.a);doResearch(p,L[rnd()*Math.min(3,L.length)|0].k);return true}}
 if(powerReady(p)&&S.units.filter(u=>u.o===p&&foes.some(f=>dist(f,u)<=3)).length>2){doPower(p);return true}
 if(canStrike(p)){let b=null,bs=P.ore>140?1:9;for(const f of[...foes,...S.players.filter(q=>q.alive&&q.id!==p).flatMap(q=>mySites(q.id,'cap').filter(i=>P.mem?.[i]&&hostile(p,q.id)).map(xy))]){const v=S.units.reduce((s,u)=>Math.abs(u.x-f.x)<2&&Math.abs(u.y-f.y)<2?s+(u.o===p?-9:u.o<0?0:4*ROLE[u.role].v):s,0)+((S.sites[ix(f.x,f.y)]||{}).type==='cap'?(S.units.some(u=>u.o===p&&u.role==='inf'&&dist(u,f)<6&&dist(u,f)>2)?45:12):0);if(v>bs){bs=v;b=f}}if(b&&!domed(p,ix(b.x,b.y))){doStrike(p,ix(b.x,b.y));return true}}
 const u=S.units.filter(v=>v.o===p&&!v.acted&&!v.ai).sort((a,b)=>indirect(b)-indirect(a)||(a.lab||0)-(b.lab||0)||b.hp-a.hp)[0];
 if(u){u.ai=1;if(u.role==='carrier'&&aiCarrier(u,p,foes))return true;(u.role==='medic'?aiMedic:u.role==='mach'||u.lab&&!foes.some(f=>dist(f,u)<3)?aiWorker:aiFighter)(u,p,P,home,army);return true}
 for(const i of mySites(p,'cap','base')){const s=S.sites[i];if((s.b||[]).length>=(s.lv||1)||s.bt===S.turn)continue;const near=foes.some(f=>dist(f,xy(i))<8);
  const L=bldList(p,i).filter(k=>{const c=bldCost(p,k);return P.food>=c[0]*1.4&&P.ore>=c[1]*1.4});if(!L.length)continue;const W={granary:3,workshop:3.5,library:3,market:2.5,harbor:1.5,barracks:s.type==='cap'?2.5:1,walls:near||s.type==='cap'?4:.6,hospital:near?2:.5,factory:3,dome:s.type==='cap'?4:.3};let t=rnd()*L.reduce((a,k)=>a+W[k],0),k=L[0];for(const q of L){t-=W[q];if(t<=0){k=q;break}}doBuild(p,i,k);return true}
 const want=4+Math.floor(S.turn/3)+threat*2,rich=!c||(P.food>c[0]*1.3&&P.ore>c[1]*.8)||(P.ore>c[1]*1.3&&P.food>c[0]*.8);
 if(count(p)<supply(p)&&army>3&&!threat)for(const i of mySites(p,'port')){if(!canTrain(p,i))continue;const fleet=S.units.filter(v=>v.o===p&&sails(v)).length;if(fleet>=Math.min(2+army*.3,3+foes.filter(sails).length+S.turn/30))continue;
  const L=roles(p,i).filter(r=>afford(p,cost(p,r))&&r!=='lander'&&(r==='ship'?fleet<2:r==='cruiser'?foes.some(f=>flies(f)||f.role==='sub'):r==='carrier'?fleet>2&&!S.units.some(v=>v.o===p&&v.role==='carrier'):aiSea(p,i,r)));if(L.length&&doTrain(p,i,L[rnd()*L.length|0]))return true}
 if(count(p)<supply(p))for(const i of mySites(p,'cap','base')){if(!canTrain(p,i))continue;
  if(S.units.filter(v=>v.o===p&&v.role==='inf').length<2+Math.min(6,mySites(p,'mine').length)&&P.age<6&&doTrain(p,i,'inf'))return true;
  if(army<want||rich||threat){const n=r=>S.units.filter(v=>v.o===p&&v.role===r).length;
   /* Prefer whatever answers the armies in play */
   const L=roles(p,i).map(r=>{const c=cost(p,r,null,i),val=c[0]+c[1];let w=.6;for(const f of foes.slice(0,24))w+=HIT[r][f.role]/100*ROLE[f.role].v/Math.max(4,foes.length)*2;w*=ROLE[r].v/Math.sqrt(val);
    if(r==='medic')w=army>4&&n(r)<army/7?.5:0;if(r==='mach')w=n(r)<3?.5:0;if(r==='scout')w=n(r)<(S.w>60?3:2)&&S.turn<60?1.2:0;if(sails(r))w=n('ship')+n('bship')+n('sub')<3+foes.filter(sails).length&&0;if(r==='aa')w*=foes.some(flies)?1.2:.1;if(takes(r)&&S.units.filter(v=>v.o===p&&takes(v)&&!v.lab).length<2+army/3)w*=2.2;if(flies(r)&&n(r)>3)w*=.3;return[r,w]});
   let t=rnd()*L.reduce((s,q)=>s+q[1],0),r=L[0][0];for(const q of L){t-=q[1];if(t<=0){r=q[0];break}}
   if(doTrain(p,i,r)||((threat||army<want/2)&&doTrain(p,i,'inf')))return true}}
 return false}
function aiSea(p,i,role){const d=dock(i);if(d<0)return false;const q=xy(d),R=role==='bship'?5:2,F=spread({...q,role,o:p,age:S.players[p].age},99,true).D,T=S.units.filter(u=>u.o>=0&&hostile(p,u.o)&&visible(p,u)&&HIT[role][u.role]).concat(role==='bship'?Object.keys(S.players[p].mem||{}).filter(k=>{const s=siteView(p,+k);return s&&s.owner>=0&&hostile(p,s.owner)}).map(k=>xy(+k)):[]);if(!T.length)return false;for(const j of F.keys()){const a=xy(j);if(T.some(t=>dist(t,a)<=R))return true}return false}
/* A carrier keeps its deck busy: launch at anything close, otherwise build */
function aiCarrier(u,p,foes){if(cargo(u).length&&foes.some(f=>dist(f,u)<12)){const s=dropSpots(u,cargo(u)[0]);if(s.length){doUnload(u,0,s[0]);delete u.ai;return true}}if(canPlane(u)&&afford(p,cost(p,'plane'))){doPlane(u);return true}return false}
/* Weaker rivals band together against the leader, and sue for peace when they are losing */
function aiTalk(p,P){if(!TRUCES&&!ALLIANCES){P.inbox=[];return}for(const m of P.inbox||[])if(wouldAccept(p,m.from,m.k))setPact(p,m.from,m.k);P.inbox=[];
 if(S.turn<12||(S.turn+p*3)%6)return;const al=S.players.filter(q=>q.alive&&q.id!==p),top=al.reduce((a,q)=>might(q.id)>might(a.id)?q:a);
 if(al.length>1&&might(top.id)>might(p)*1.15){const f=al.find(q=>q!==top&&canAlly(p,q.id)&&(q.ai?wouldAccept(q.id,p,'ally'):true));if(f){offer(p,f.id,'ally');if(!f.ai)return}}
 for(const q of al)if(pact(p,q.id).s==='war'&&might(q.id)>might(p)*1.5&&S.turn>15&&TRUCES)offer(p,q.id,'truce')}
function aiMedic(u,p){const R=reach(u).D;let b=null,bs=0;for(const i of R.keys()){const q=xy(i);let v=stars(i,u)*.2;for(const a of S.units){if(a.o!==p&&!visible(p,a))continue;const d=dist(a,q);if(a.o===p&&a!==u&&!a.lab)v+=d===1?1+(10-a.hp):Math.max(0,(20-d)*.03);else if(a.o>=0&&a.o!==p&&d<4)v-=3-d*.5}if(v>bs){bs=v;b=i}}if(b!=null&&b!==ix(u.x,u.y))doMove(u,b)}
function aiGo(u,goal,P){const r=reach(u);if(r.D.has(goal))return ix(u.x,u.y)===goal||doMove(u,goal);
 if(P)for(let i=P.get(goal);i!=null;i=P.get(i))if(r.D.has(i)){if(i===ix(u.x,u.y))break;return doMove(u,i)}
 const g=xy(goal),f=spread({...u,x:g.x,y:g.y},50,true);let b=ix(u.x,u.y),bd=f.D.has(b)?f.D.get(b):1e9;for(const i of r.D.keys()){const d=(f.D.has(i)?f.D.get(i):1e9)-stars(i,u)*.1;if(d<bd-.01){bd=d;b=i}}
 if(b!==ix(u.x,u.y))doMove(u,b)}
function aiFighter(u,p,P,home,army){const r=reach(u),here=ix(u.x,u.y);let best=null,bs=2.5;const R=range(u),foes=S.units.filter(v=>v.o!==p&&visible(p,v)&&canHit(u,v));
 for(const i of r.D.keys()){if(planted(u)&&i!==here)continue;const q=xy(i);
  for(const e of foes){const d=dist(q,e);if(d<R[0]||d>R[1])continue;const[x,y]=forecast(u,e,i),s=S.sites[ix(e.x,e.y)];
   const v=x*ROLE[e.role].v*(e.o<0?.7:1)*(e.age>u.age?1.2:1)-y*ROLE[u.role].v*.6+(x>=e.hp?6:0)+(s&&s.owner===p?6:0)+(s&&s.type==='cap'&&s.owner!==p?7:0)+(s&&s.owner!==p&&e.o<0?3:0)+stars(i,u)*.4-(y>=u.hp?12:0)-(!takes(u)&&S.sites[i]&&S.sites[i].owner!==p?9:0);if(v>bs){bs=v;best={i,e}}}
  if(takes(u)){const s=S.sites[i];if(s&&s.owner!==p&&hostile(p,s.owner)&&!hidden(p,i)){const v={vein:s.k===P.age?26:8,cap:60,port:20,base:24,mine:15,farm:8,relic:42}[s.type]*(u.hp/10)+(i===here&&s.cp<SITE[s.type].cp?15:0);if(v>bs){bs=v;best={i}}}}}
 if(best){if(best.i!==here){doMove(u,best.i);if(u.acted||ix(u.x,u.y)!==best.i)return}if(best.e)doAttack(u,best.e);else doCapture(u);return}
 if(u.hp<6){const m=S.units.find(v=>v.hp+u.hp<=11&&canMerge(u,v));if(m){doMerge(u,m);return}}
 if(canUp(u)&&afford(p,upCost(u))){doUp(u);return}
 const hs=S.sites[here];if(hs&&hs.type==='relic'&&hs.owner===p&&takes(u)&&u.hp>3)return;
 const FF=spread(u,S.w<80?999:75,true),F=FF.D;let g=null,gs=0;const add=(i,v)=>{if(!F.has(i))return;if(P.goals.includes(i)&&(S.sites[i]||{}).type!=='cap')v*=.45;const s=v/(F.get(i)+4);if(s>gs){gs=s;g=i}};
 if(u.hp<5)for(const i of mySites(p,'cap','base'))if(!unitAt(i)||i===here)add(i,300);
 if(u.age<P.age-1&&(!S.players.some(q=>q.alive&&q.id!==p&&mySites(q.id,'cap').some(i=>dist(u,xy(i))<5))))for(const i of mySites(p,'cap','base'))if(!unitAt(i)||i===here)add(i,40);
 for(const k in P.mem){const i=+k,s=siteView(p,i);if(!s||s.owner===p||!hostile(p,s.owner)||hidden(p,i))continue;const base={port:34,vein:s.k===P.age?75:8,cap:P.age>2&&(army>8||S.turn>60)?95+S.turn*(isPts()?3:9):15,base:40,mine:26,farm:8,relic:70}[s.type];add(i,takes(u)?base:s.owner<0&&!spotted(p,i)?1:base*.8)}
 for(const e of foes)if(e.o>=0)add(ix(e.x,e.y),(home!=null&&dist(e,xy(home))<6?90:22)*1);
 if(sails(u)&&(fuel(u)<28||ammo(u)<1||u.hp<4)&&mySites(p,'port').length){if(u.dv&&fuel(u)<20)u.dv=0;if(berth(u))return;g=null;gs=0;for(const i of F.keys())if((!unitAt(i)||i===here)&&berth({...u,x:i%S.w,y:i/S.w|0}))add(i,200);if(g!=null)aiGo(u,g,FF.P);return}
 if(sails(u)){g=null;gs=0;for(const i of F.keys()){if(unitAt(i)&&i!==here)continue;const q=xy(i);let v=0;for(const e of foes)if(e.o>=0){const d=dist(e,q);if(d>=R[0]&&d<=R[1]&&HIT[u.role][e.role])v+=20*ROLE[e.role].v}for(const k in P.mem){if(u.role!=='bship')break;const s=siteView(p,+k);if(s&&s.owner>=0&&hostile(p,s.owner)&&dist(xy(+k),q)<=R[1])v+=s.type==='cap'?25:8}if(v)add(i,v)}if(g==null)g=frontier(u,F)}
 if(!sails(u)&&(u.role==='scout'||g==null||gs<1.2)){const e=frontier(u,F);if(e!=null&&(u.role==='scout'||rnd()<.8)){g=e;gs=1}}
 /* Only foot troops can take a site, so everyone else keeps the tile clear for them */
 const rs=i=>{const s=siteView(p,i);return!!s&&s.owner!==p&&hostile(p,s.owner)&&!hidden(p,i)};if(!takes(u)&&rs(here)){const o=[...r.D.keys()].find(i=>!rs(i));if(o!=null)doMove(u,o);return}
 if(g!=null&&!takes(u)&&rs(g)){if(dist(u,xy(g))<=1)return;g=FF.P.get(g)??g}
 if(g!=null){P.goals.push(g);if(indirect(u)&&!sails(u)){const e=xy(g);if(dist(u,e)<=R[1]&&dist(u,e)>=2)return}aiGo(u,g,FF.P)}}
function aiWorker(u,p,P){const here=ix(u.x,u.y),hs=S.sites[here];
 const act=()=>{const i=ix(u.x,u.y);if(canCap(u))doCapture(u);else if(canForage(u))doForage(u);
  else{if(canFarm(u)&&afford(p,FARM)&&mySites(p,'farm').length<2*mySites(p,'cap','base').length)doFarm(u)}};
 if(hs&&(hs.type==='mine'||hs.type==='vein'&&hs.k===P.age)&&hs.owner===p&&(P.age<6||u.role==='mach')){u.acted=true;return}
 const want=mySites(p,'vein').filter(i=>S.sites[i].k===P.age&&!unitAt(i)),FF=spread(u,want.length?55:22),F=FF.D,B=mySites(p,'cap','base').map(xy),near=q=>B.some(b=>dist(b,q)<=1),farms=mySites(p,'farm').length<2*B.length;let g=null,gs=0;
 const add=(i,v)=>{if(P.goals.includes(i))return;const s=v/(F.get(i)+2.5);if(s<=gs)return;const o=spotted(p,i);if(o&&o!==u)return;gs=s;g=i};
 for(const i of F.keys()){const s=siteView(p,i),t=S.tiles[i];
  if(!P.seen[i]||s&&!hostile(p,s.owner)&&s.owner!==p)continue;
  if(s&&s.type==='vein'){if(s.owner===p?s.k===P.age&&P.age<6:s.k===P.age&&takes(u))add(i,s.owner===p?60:40);continue}
  if(s&&s.type==='mine'&&s.owner===p&&(P.age<6||u.role==='mach'))add(i,26);else if(s&&s.owner!==p&&hostile(p,s.owner)&&s.type!=='cap'&&takes(u))add(i,s.type==='base'?26:24);
  else if(t.fg&&t.rg<=0)add(i,11);
  if(!s&&t.t==='plain'&&!t.r&&farms&&P.ore>=8&&near(xy(i)))add(i,12)}
 if(g!=null){P.goals.push(g);aiGo(u,g,FF.P);if(ix(u.x,u.y)===g&&!u.acted)act()}}
