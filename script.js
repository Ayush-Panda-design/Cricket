/* ═══════════════════════════════════════════════════════════════
   IPL CRICKET BLITZ — Full Game Engine
   Features: Teams, Toss, Players, Commentary, Fielders,
             Batting Mode, Bat Swing, Particles, Sound
   ═══════════════════════════════════════════════════════════════ */
'use strict';

// ─── Canvas ───────────────────────────────────────────────────
const canvas = document.getElementById('gameCanvas');
const ctx    = canvas.getContext('2d');

function resizeCanvas() {
  const sb  = document.getElementById('scoreboard');
  const hud = document.getElementById('bottom-hud');
  const sbH = sb  ? sb.offsetHeight  : 52;
  const hdH = hud ? hud.offsetHeight : 178;
  canvas.width  = window.innerWidth;
  canvas.height = Math.max(100, window.innerHeight - sbH - hdH);
}
window.addEventListener('resize', () => { resizeCanvas(); });

// ─── IPL TEAM DATA ────────────────────────────────────────────
const IPL_TEAMS = [
  {
    abbr: 'MI',  name: 'Mumbai Indians',        color: '#005DA0', accent: '#D4AF37',
    players: ['Rohit Sharma','Ishan Kishan','Suryakumar Yadav','Tilak Varma','Hardik Pandya',
              'Kieron Pollard','Tim David','Krunal Pandya','Jasprit Bumrah','Trent Boult','Jofra Archer']
  },
  {
    abbr: 'CSK',  name: 'Chennai Super Kings',  color: '#FDB913', accent: '#00A0E3',
    players: ['Ruturaj Gaikwad','Devon Conway','Ajinkya Rahane','Shivam Dube','MS Dhoni',
              'Ambati Rayudu','Ravindra Jadeja','Moeen Ali','Deepak Chahar','Tushar Deshpande','Matheesha Pathirana']
  },
  {
    abbr: 'RCB',  name: 'Royal Challengers Bangalore', color: '#EC1C24', accent: '#FFD700',
    players: ['Virat Kohli','Faf du Plessis','Glenn Maxwell','Dinesh Karthik','Rajat Patidar',
              'Anuj Rawat','Cameron Green','Wanindu Hasaranga','Harshal Patel','Mohammed Siraj','Josh Hazlewood']
  },
  {
    abbr: 'KKR',  name: 'Kolkata Knight Riders', color: '#3A225D', accent: '#D4AF37',
    players: ['Shreyas Iyer','Venkatesh Iyer','Jason Roy','Andre Russell','Sunil Narine',
              'Rinku Singh','Nitish Rana','Shardul Thakur','Varun Chakravarthy','Umesh Yadav','Tim Southee']
  },
  {
    abbr: 'DC',   name: 'Delhi Capitals',        color: '#0078BC', accent: '#EF1C25',
    players: ['David Warner','Prithvi Shaw','Mitchell Marsh','Rishabh Pant','Axar Patel',
              'Rovman Powell','Lalit Yadav','Kuldeep Yadav','Anrich Nortje','Khaleel Ahmed','Mustafizur Rahman']
  },
  {
    abbr: 'PBKS', name: 'Punjab Kings',          color: '#AA4545', accent: '#D4AF37',
    players: ['Shikhar Dhawan','Mayank Agarwal','Jonny Bairstow','Liam Livingstone','Sam Curran',
              'Bhanuka Rajapaksa','Rishi Dhawan','Arshdeep Singh','Nathan Ellis','Kagiso Rabada','Rahul Chahar']
  },
  {
    abbr: 'RR',   name: 'Rajasthan Royals',      color: '#EA1A85', accent: '#254AA5',
    players: ['Jos Buttler','Yashasvi Jaiswal','Devdutt Padikkal','Sanju Samson','Shimron Hetmyer',
              'Riyan Parag','Ravichandran Ashwin','Trent Boult','Prasidh Krishna','Yuzvendra Chahal','Adam Zampa']
  },
  {
    abbr: 'SRH',  name: 'Sunrisers Hyderabad',   color: '#F7A721', accent: '#E2232A',
    players: ['Mayank Agarwal','Abhishek Sharma','Aiden Markram','Harry Brook','Heinrich Klaasen',
              'Washington Sundar','Marco Jansen','Bhuvneshwar Kumar','T Natarajan','Umran Malik','Pat Cummins']
  },
];

// ─── Commentary bank ──────────────────────────────────────────
const COMMENTARY = {
  0:   ["Dot ball! Tight bowling.","Defended solidly.","No run — disciplined delivery.","Good length, played out.","Dot! Building pressure."],
  1:   ["Quick single taken!","Tapped to mid-on, easy single.","Pushed into the gap, one run.","Sensible cricket, one run.","Worked to leg, they cross."],
  2:   ["Good running between the wickets!","Two runs — well placed!","Driven to the covers, back for two.","Excellent running! Two more.","Two runs, smart work in the field."],
  3:   ["Three runs! Excellent effort!","Pushed hard, three runs completed!","All running between the wickets — three!","Tremendous work, three runs.","Three! Great bat-pad coordination."],
  4:   ["FOUR! Beautiful shot to the boundary!","FOUR! Pierces the gap perfectly!","FOUR! Drives through extra cover — stunner!","FOUR! Pulled away with authority!","FOUR! Flick of the wrists — boundary!","FOUR! Cuts savagely past point!"],
  6:   ["SIX! That's HUGE — into the stands!","SIX! Absolutely CREAMED over long-on!","SIX! Monster hit! The crowd goes wild!","SIX! Maximum! Right out of the ground!","SIX! BOOM! That's flat bat muscle!","SIX! Lofted magnificently — six runs!"],
  W:   ["OUT! Clean bowled — timber!","WICKET! Caught brilliantly at mid-off!","OUT! LBW — plumb in front!","WICKET! Edged to the keeper!","OUT! Run out! Brilliant fielding!","WICKET! Stumped — dhoni-esque keeping!"],
  miss:["Beaten outside off! Great delivery.","Missed it! Looked at the wrong line.","Played and missed — lucky!","That went through the gap in the bat.","Beaten by pace! That was quick."],
  dot: ["Dot ball. Pressure mounts.","Plays out the over.","Good length — played straight."],
};

function getComm(type) {
  const arr = COMMENTARY[type] || COMMENTARY.dot;
  return arr[Math.floor(Math.random() * arr.length)];
}

// ─── AUDIO ENGINE (Web Audio — no files) ─────────────────────
let _ac = null;
function getAC() { if (!_ac) _ac = new (window.AudioContext||window.webkitAudioContext)(); return _ac; }

function playTone(freq, type, dur, vol=0.35, delay=0) {
  try {
    const ac = getAC(), o = ac.createOscillator(), g = ac.createGain();
    o.connect(g); g.connect(ac.destination);
    o.type = type; o.frequency.setValueAtTime(freq, ac.currentTime+delay);
    g.gain.setValueAtTime(vol, ac.currentTime+delay);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime+delay+dur);
    o.start(ac.currentTime+delay); o.stop(ac.currentTime+delay+dur+0.05);
  } catch(e){}
}
const sfx = {
  hit:    () => { playTone(180,'sawtooth',0.07,0.4); playTone(280,'triangle',0.1,0.25,0.02); },
  four:   () => [330,415,523,622].forEach((f,i)=>playTone(f,'sine',0.22,0.32,i*0.07)),
  six:    () => [262,330,415,523,659,784].forEach((f,i)=>playTone(f,'sine',0.28,0.38,i*0.065)),
  wicket: () => { playTone(200,'sawtooth',0.14,0.45); playTone(130,'square',0.22,0.38,0.13); playTone(90,'sawtooth',0.28,0.32,0.28); },
  miss:   () => playTone(100,'triangle',0.15,0.25),
  crowd:  (vol=0.15) => { for(let i=0;i<6;i++) playTone(200+Math.random()*300,'sine',0.3+Math.random()*0.4,vol*Math.random(),i*0.05); },
};

// ─── PARTICLES ────────────────────────────────────────────────
let particles = [];
function spawnParts(x,y,color,n=12,spread=6) {
  for(let i=0;i<n;i++){
    const a=(Math.PI*2/n)*i+Math.random()*0.5, s=2+Math.random()*spread;
    particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-3,r:2+Math.random()*4,life:1,dec:0.02+Math.random()*0.02,color});
  }
}
function updateDrawParts() {
  particles=particles.filter(p=>p.life>0);
  particles.forEach(p=>{
    p.x+=p.vx; p.y+=p.vy; p.vy+=0.15; p.life-=p.dec;
    ctx.save(); ctx.globalAlpha=p.life; ctx.fillStyle=p.color;
    ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill(); ctx.restore();
  });
}

// ─── FLOAT TEXTS ──────────────────────────────────────────────
let floats=[];
function addFloat(txt,x,y,color='#f5c518',size=38) {
  floats.push({txt,x,y,color,size,life:1,vy:-2.2});
}
function updateDrawFloats() {
  floats=floats.filter(f=>f.life>0);
  floats.forEach(f=>{
    f.y+=f.vy; f.life-=0.016;
    ctx.save(); ctx.globalAlpha=f.life;
    ctx.font=`900 ${f.size}px 'Teko',sans-serif`;
    ctx.textAlign='center'; ctx.strokeStyle='rgba(0,0,0,0.8)'; ctx.lineWidth=4;
    ctx.strokeText(f.txt,f.x,f.y); ctx.fillStyle=f.color; ctx.fillText(f.txt,f.x,f.y);
    ctx.restore();
  });
}

// ─── SCREEN FLASH ─────────────────────────────────────────────
let flash={a:0,c:'#fff'};
function doFlash(c='#fff',a=0.4){flash.c=c;flash.a=a;}
function drawFlash(){
  if(flash.a<=0)return;
  ctx.save();ctx.fillStyle=flash.c;ctx.globalAlpha=flash.a;
  ctx.fillRect(0,0,canvas.width,canvas.height);ctx.restore();
  flash.a=Math.max(0,flash.a-0.035);
}

// ─── SHOT TRAIL ───────────────────────────────────────────────
let trail=[];
function addTrail(x,y){trail.push({x,y,life:1});}
function drawTrail(){
  trail=trail.filter(t=>t.life>0);
  trail.forEach(t=>{
    t.life-=0.06;
    ctx.save();ctx.globalAlpha=t.life*0.55;ctx.fillStyle='#f5c518';
    ctx.beginPath();ctx.arc(t.x,t.y,5*t.life,0,Math.PI*2);ctx.fill();ctx.restore();
  });
}

// ─── GAME STATE ───────────────────────────────────────────────
let G = {};   // main game state
let animId = null;
let keys = {};

const TOTAL_OVERS  = 2;   // 2-over match (12 balls)
const MAX_WICKETS  = 10;
const CREASE_OFF   = 90;

// ─── SCREEN MANAGER ───────────────────────────────────────────
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  if(id==='screen-game') {
    setTimeout(()=>{ resizeCanvas(); },50);
  }
}

// ─────────────────────────────────────────────────────────────
//  START SCREEN — build team cards
// ─────────────────────────────────────────────────────────────
let selectedBatTeam=null, selectedBowlTeam=null;

function buildTeamCards() {
  const batGrid  = document.getElementById('batting-teams');
  const bowlGrid = document.getElementById('bowling-teams');

  IPL_TEAMS.forEach((team,i) => {
    // Batting card
    const bc = document.createElement('div');
    bc.className='team-card';
    bc.dataset.idx=i;
    bc.style.borderColor = team.color+'66';
    bc.innerHTML=`<span class="tc-abbr" style="color:${team.color}">${team.abbr}</span>
                  <span class="tc-full">${team.name}</span>
                  <div class="tc-dot" style="background:${team.color}"></div>`;
    bc.addEventListener('click',()=>selectTeam('bat',i,bc));
    batGrid.appendChild(bc);

    // Bowling card
    const bwc = document.createElement('div');
    bwc.className='team-card';
    bwc.dataset.idx=i;
    bwc.style.borderColor = team.color+'66';
    bwc.innerHTML=`<span class="tc-abbr" style="color:${team.color}">${team.abbr}</span>
                   <span class="tc-full">${team.name}</span>
                   <div class="tc-dot" style="background:${team.color}"></div>`;
    bwc.addEventListener('click',()=>selectTeam('bowl',i,bwc));
    bowlGrid.appendChild(bwc);
  });
}

function selectTeam(side, idx, el) {
  const team = IPL_TEAMS[idx];
  if(side==='bat') {
    if(selectedBowlTeam && selectedBowlTeam.abbr===team.abbr){return;}
    document.querySelectorAll('#batting-teams .team-card').forEach(c=>{c.classList.remove('selected');c.style.boxShadow='';});
    el.classList.add('selected');
    el.style.boxShadow=`0 0 16px ${team.color}66`;
    selectedBatTeam = team;
  } else {
    if(selectedBatTeam && selectedBatTeam.abbr===team.abbr){return;}
    document.querySelectorAll('#bowling-teams .team-card').forEach(c=>{c.classList.remove('selected');c.style.boxShadow='';});
    el.classList.add('selected');
    el.style.boxShadow=`0 0 16px ${team.color}66`;
    selectedBowlTeam = team;
  }
  const btn = document.getElementById('btn-start');
  if(selectedBatTeam&&selectedBowlTeam){
    btn.disabled=false;
    btn.textContent=`▶ ${selectedBatTeam.abbr} vs ${selectedBowlTeam.abbr} — PLAY!`;
  }
}

// ─────────────────────────────────────────────────────────────
//  TOSS SCREEN
// ─────────────────────────────────────────────────────────────
let tossWinner=null, tossFlipped=false;

function initToss() {
  tossFlipped=false;
  document.getElementById('toss-title').textContent='TOSS TIME!';
  document.getElementById('toss-result').textContent='';
  document.getElementById('toss-choice').classList.add('hidden');
  document.getElementById('btn-flip').classList.remove('hidden');
  showScreen('screen-toss');
}

document.getElementById('btn-flip').addEventListener('click',()=>{
  if(tossFlipped)return;
  tossFlipped=true;
  document.getElementById('btn-flip').classList.add('hidden');

  const coin=document.getElementById('coin');
  const inner=document.createElement('div');
  inner.className='coin-inner';
  inner.innerHTML=`<div class="coin-face front">H</div><div class="coin-face back">T</div>`;
  coin.innerHTML='';coin.appendChild(inner);

  coin.classList.add('flipping');
  const isHeads=Math.random()<0.5;

  setTimeout(()=>{
    coin.classList.remove('flipping');
    inner.style.transform=isHeads?'rotateY(0deg)':'rotateY(180deg)';
    inner.style.transition='none';

    // Randomly pick winner (computer decides)
    tossWinner = Math.random()<0.5 ? selectedBatTeam : selectedBowlTeam;
    document.getElementById('toss-result').textContent=
      `${isHeads?'HEADS':'TAILS'} — ${tossWinner.abbr} wins the toss!`;
    document.getElementById('toss-winner-text').textContent=
      `${tossWinner.abbr} elects to...`;
    document.getElementById('toss-choice').classList.remove('hidden');
  },1400);
});

document.getElementById('btn-bat').addEventListener('click',()=> startMatch(tossWinner,'bat'));
document.getElementById('btn-bowl').addEventListener('click',()=> startMatch(tossWinner,'bowl'));

// ─────────────────────────────────────────────────────────────
//  MATCH INIT
// ─────────────────────────────────────────────────────────────
function startMatch(tossTeam, choice) {
  // Decide who bats and who bowls
  let batTeam, bowlTeam;
  if(choice==='bat'){
    batTeam  = tossTeam===selectedBatTeam ? selectedBatTeam : selectedBowlTeam;
    bowlTeam = batTeam===selectedBatTeam ? selectedBowlTeam : selectedBatTeam;
  } else {
    bowlTeam = tossTeam===selectedBatTeam ? selectedBatTeam : selectedBowlTeam;
    batTeam  = bowlTeam===selectedBatTeam ? selectedBowlTeam : selectedBatTeam;
  }

  // Build player objects
  const makePlayers = (team) => team.players.map((name,i)=>({name,runs:0,balls:0,fours:0,sixes:0,out:false,bowlerIdx:i}));

  G = {
    running:   false,
    phase:     'idle',        // idle|bowling|swing|result|wicket|over
    phaseTimer:60,

    batTeam, bowlTeam,
    batPlayers:  makePlayers(batTeam),
    bowlPlayers: makePlayers(bowlTeam),

    strikerIdx:    0,
    nonStrikerIdx: 1,
    bowlerIdx:     0,
    nextBowlerIdx: 1,

    score:    0,
    wickets:  0,
    balls:    0,             // total legal balls
    overBalls:0,             // balls in current over
    overs:    0,
    target:   null,

    innings:  1,             // future: 2-innings
    scorecard:[],            // [{name,runs,balls,fours,sixes,howOut}]

    // Batsman sprite state
    batsman: {
      x: 0, y: 0,           // set on resize
      vx: 0,
      swing: 0,             // radians — bat rotation
      swingDir: 1,
      swingPhase: 'idle',   // idle|forward|back
      hitFlash: 0,
      shotDir: null,
    },

    // Ball
    ball: {
      x:0,y:0,r:9,
      vx:0,vy:0,
      active:false,
      hitByBat:false,
    },

    // Timing
    tw: { frame:0, start:0, end:0 },

    // Fielders
    fielders: [],

    // Difficulty
    diffLevel: 1,

    // Commentary
    lastComm: '',
  };

  buildFielders();
  resetBatsmanPos();
  updateScoreboard();
  updatePlayerStrip();

  showScreen('screen-game');
  setCommentary(`${batTeam.abbr} batting vs ${bowlTeam.abbr}. Let's go!`);

  G.running = true;
  if(!animId) gameLoop();
}

function resetBatsmanPos() {
  G.batsman.x = canvas.width/2;
  G.batsman.y = canvas.height - CREASE_OFF;
  G.batsman.vx = 0;
  G.batsman.swing = 0;
  G.batsman.swingPhase = 'idle';
  G.batsman.shotDir = null;
  G.batsman.hitFlash = 0;
}

// ─────────────────────────────────────────────────────────────
//  FIELDERS (Simple)
// ─────────────────────────────────────────────────────────────
function buildFielders() {
  const W=canvas.width, H=canvas.height;
  G.fielders = [
    {name:'Cover',      bx:W*0.72, by:H*0.45, x:0,y:0, r:7, col:'#4a9',moving:false,vx:0,vy:0},
    {name:'Mid-on',     bx:W*0.42, by:H*0.42, x:0,y:0, r:7, col:'#4a9',moving:false,vx:0,vy:0},
    {name:'Mid-off',    bx:W*0.58, by:H*0.40, x:0,y:0, r:7, col:'#4a9',moving:false,vx:0,vy:0},
    {name:'Fine Leg',   bx:W*0.25, by:H*0.55, x:0,y:0, r:7, col:'#4a9',moving:false,vx:0,vy:0},
    {name:'Deep Square',bx:W*0.80, by:H*0.60, x:0,y:0, r:7, col:'#4a9',moving:false,vx:0,vy:0},
    {name:'Long-on',    bx:W*0.45, by:H*0.25, x:0,y:0, r:7, col:'#4a9',moving:false,vx:0,vy:0},
    {name:'Long-off',   bx:W*0.60, by:H*0.22, x:0,y:0, r:7, col:'#4a9',moving:false,vx:0,vy:0},
    {name:'Slip',       bx:W*0.62, by:H*0.68, x:0,y:0, r:7, col:'#e74',moving:false,vx:0,vy:0},
    {name:'Gully',      bx:W*0.70, by:H*0.62, x:0,y:0, r:7, col:'#4a9',moving:false,vx:0,vy:0},
  ];
  G.fielders.forEach(f=>{f.x=f.bx;f.y=f.by;});
}

// ─────────────────────────────────────────────────────────────
//  DELIVER BALL
// ─────────────────────────────────────────────────────────────
function deliverBall() {
  const W=canvas.width, H=canvas.height;
  const spd = 3.5 + G.diffLevel*0.5 + Math.random()*1.8;
  const lat  = (Math.random()-0.5)*3;

  G.ball.x = W/2 + lat*8;
  G.ball.y = 60;
  G.ball.vx = lat*0.18;
  G.ball.vy = spd;
  G.ball.active  = true;
  G.ball.hitByBat= false;

  const frames = (H - CREASE_OFF - 60) / spd;
  G.tw.start = Math.floor(frames*0.74);
  G.tw.end   = Math.floor(frames*1.08);
  G.tw.frame = 0;

  G.phase = 'bowling';
  G.batsman.shotDir = null;
}

// ─────────────────────────────────────────────────────────────
//  HANDLE SHOT
// ─────────────────────────────────────────────────────────────
function handleShot(dir) {
  if(G.phase!=='bowling') return;
  if(G.batsman.shotDir) return;

  G.batsman.shotDir = dir;
  G.batsman.swingDir = dir==='left' ? -1 : 1;
  G.batsman.swingPhase = 'forward';

  const tw=G.tw, frame=tw.frame;
  const ideal=(tw.start+tw.end)/2;
  const diff=Math.abs(frame-ideal);

  let outcome;
  if(diff<8)       outcome='perfect';
  else if(diff<20) outcome='good';
  else if(diff<36) outcome='poor';
  else             outcome='miss';

  processOutcome(outcome,dir);
}

// ─────────────────────────────────────────────────────────────
//  PROCESS OUTCOME
// ─────────────────────────────────────────────────────────────
function processOutcome(outcome, dir) {
  const W=canvas.width, H=canvas.height;
  const bx=G.batsman.x, by=G.batsman.y-30;

  const striker    = G.batPlayers[G.strikerIdx];
  const bowler     = G.bowlPlayers[G.bowlerIdx];

  let runs=0, out=false, comm='';

  // Check fielder proximity for run reduction
  function nearFielder(angle) {
    const ballEndX = bx + Math.cos(angle)*200;
    const ballEndY = by + Math.sin(angle)*200;
    return G.fielders.some(f=> Math.hypot(f.x-ballEndX,f.y-ballEndY)<80);
  }

  if(outcome==='perfect') {
    const baseRuns = Math.random()<0.55 ? 6 : 4;
    const shotAngle = dir==='straight'?-Math.PI/2 : dir==='left'?-Math.PI*0.72 : -Math.PI*0.28;
    const blocked   = nearFielder(shotAngle) && baseRuns===4;
    runs = blocked ? 2 : baseRuns;

    if(runs===6) {
      comm=getComm(6); sfx.six(); sfx.crowd(0.25);
      addFloat('SIX! 💥',W/2,H/3,'#f5c518',52);
      doFlash('#ffe259',0.35);
      spawnParts(bx,by,'#f5c518',24,8);
      striker.sixes++;
    } else if(runs===4) {
      comm=getComm(4); sfx.four(); sfx.crowd(0.18);
      addFloat('FOUR! 🎯',W/2,H/3,'#4fc3f7',46);
      doFlash('#4fc3f7',0.22);
      spawnParts(bx,by,'#4fc3f7',16,6);
      striker.fours++;
    } else {
      comm=getComm(2); sfx.hit();
      addFloat(`${runs} RUNS`,W/2,H/3,'#81c784',36);
      spawnParts(bx,by,'#81c784',10);
    }
    G.batsman.hitFlash=1;
    launchBall(dir,18+runs);

  } else if(outcome==='good') {
    const shotAngle = dir==='straight'?-Math.PI/2 : dir==='left'?-Math.PI*0.65 : -Math.PI*0.35;
    const blocked   = nearFielder(shotAngle);
    runs = blocked ? 1 : (Math.random()<0.5?2:1);
    comm=getComm(runs); sfx.hit();
    addFloat(`${runs} RUN${runs>1?'S':''}`,W/2,H/3,'#a5d6a7',32);
    G.batsman.hitFlash=0.6;
    spawnParts(bx,by,'#81c784',8);
    launchBall(dir,9);
    // Animate nearby fielder
    animateFielderTowardBall(dir);

  } else if(outcome==='poor') {
    // Edge / mishit — 50% chance of wicket
    const edgeWicket = Math.random()<0.5;
    if(edgeWicket) {
      out=true; runs=0;
      comm=getComm('W'); sfx.wicket();
      addFloat('OUT! ❌',W/2,H/3,'#ef5350',48);
      doFlash('#ef5350',0.3);
      spawnParts(bx,by,'#ef5350',18);
      striker.out=true; striker.howOut='Edged/Bowled';
    } else {
      runs=1; comm=getComm(1); sfx.hit();
      addFloat('1 RUN',W/2,H/3,'#aaa',28);
      launchBall(dir,5);
    }
    G.batsman.hitFlash=0.4;

  } else {
    // Miss
    sfx.miss();
    // 25% LBW
    const lbw = Math.random()<0.25;
    if(lbw){
      out=true; comm='OUT! LBW — plumb in front!';
      addFloat('LBW! ❌',W/2,H/3,'#ef5350',44);
      doFlash('#ef5350',0.28);
      sfx.wicket();
      spawnParts(bx,by,'#ef5350',14);
      striker.out=true; striker.howOut='LBW';
    } else {
      comm=getComm('miss');
      addFloat('MISS',W/2,H/3,'#ff8a65',28);
    }
  }

  // Update player stats
  striker.runs  += runs;
  striker.balls += 1;
  bowler.wickets = (bowler.wickets||0) + (out?1:0);
  bowler.runsConceded = (bowler.runsConceded||0) + runs;
  bowler.ballsBowled  = (bowler.ballsBowled||0) + 1;

  // Update match totals
  G.score   += runs;
  G.balls   += 1;
  G.overBalls += 1;
  if(out) G.wickets += 1;

  setCommentary(comm);
  updateScoreboard();
  updatePlayerStrip();

  G.phase = out ? 'wicket' : 'result';
  G.phaseTimer = out ? 80 : 50;

  // Difficulty ramp
  G.diffLevel = 1 + Math.floor(G.balls/6)*0.4;

  // Rotate strike on odd runs
  if(runs%2===1 && !out) rotateStrike();
}

function launchBall(dir, speed) {
  const angle = dir==='straight'? -Math.PI/2 : dir==='left'? -Math.PI*0.72 : -Math.PI*0.28;
  G.ball.vx = Math.cos(angle)*speed;
  G.ball.vy = Math.sin(angle)*speed;
  G.ball.hitByBat=true;
}

function rotateStrike() {
  [G.strikerIdx, G.nonStrikerIdx] = [G.nonStrikerIdx, G.strikerIdx];
}

function animateFielderTowardBall(dir) {
  // Move a random fielder in the shot direction briefly
  const f = G.fielders[Math.floor(Math.random()*G.fielders.length)];
  f.moving=true; f.frames=30;
  f.vx=(dir==='left'?-1:dir==='right'?1:0)*1.5;
  f.vy=-1.5;
}

// ─────────────────────────────────────────────────────────────
//  OVER MANAGEMENT
// ─────────────────────────────────────────────────────────────
function handleOverEnd() {
  G.overs++;
  G.overBalls=0;
  // Rotate bowler
  G.bowlerIdx = (G.bowlerIdx + 1 + Math.floor(Math.random()*2)) % G.bowlPlayers.length;
  // Rotate strike at end of over
  rotateStrike();
  setCommentary(`End of over ${G.overs}. Score: ${G.score}/${G.wickets}`);
  updatePlayerStrip();
  addFloat(`OVER ${G.overs}!`,canvas.width/2,canvas.height/3,'#f5c518',38);
}

function handleWicket() {
  G.strikerIdx++;
  if(G.strikerIdx>=11) G.strikerIdx=10; // cap
  // Make sure non-striker is different
  if(G.nonStrikerIdx===G.strikerIdx) G.nonStrikerIdx=(G.strikerIdx+1)%11;
  updatePlayerStrip();
}

// ─────────────────────────────────────────────────────────────
//  HUD / SCOREBOARD UPDATES
// ─────────────────────────────────────────────────────────────
function updateScoreboard() {
  const overs = Math.floor(G.balls/6)+'.'+G.overBalls;
  const rr    = G.balls>0 ? ((G.score/G.balls)*6).toFixed(2) : '0.00';
  document.getElementById('sb-bat-abbr').textContent   = G.batTeam.abbr;
  document.getElementById('sb-score').textContent      = `${G.score}/${G.wickets}`;
  document.getElementById('sb-overs').textContent      = `${Math.floor(G.balls/6)}.${G.overBalls} OV`;
  document.getElementById('sb-bowl-abbr').textContent  = G.bowlTeam.abbr;
  document.getElementById('sb-rr').textContent         = `RR ${rr}`;
  document.getElementById('sb-bat-abbr').style.color   = G.batTeam.color;
  document.getElementById('sb-bowl-abbr').style.color  = G.bowlTeam.color;
  if(G.target) document.getElementById('sb-target').textContent=`Target: ${G.target}`;
}

function updatePlayerStrip() {
  const s  = G.batPlayers[G.strikerIdx]  || {name:'—',runs:0,balls:0};
  const ns = G.batPlayers[G.nonStrikerIdx] || {name:'—',runs:0,balls:0};
  const bw = G.bowlPlayers[G.bowlerIdx]  || {name:'—',wickets:0,runsConceded:0,ballsBowled:0};

  document.getElementById('ps-striker').textContent        = s.name.split(' ').pop();
  document.getElementById('ps-striker-score').textContent  = `${s.runs}(${s.balls})`;
  document.getElementById('ps-nonstriker').textContent     = ns.name.split(' ').pop();
  document.getElementById('ps-nonstriker-score').textContent= `${ns.runs}(${ns.balls})`;
  document.getElementById('ps-bowler').textContent         = bw.name.split(' ').pop();

  const wk=bw.wickets||0, rc=bw.runsConceded||0, bb=bw.ballsBowled||0;
  document.getElementById('ps-bowler-stats').textContent   = `${wk}-${rc}(${Math.floor(bb/6)}.${bb%6})`;
}

function setCommentary(text) {
  G.lastComm=text;
  document.getElementById('commentary-text').textContent=text;
}

// ─────────────────────────────────────────────────────────────
//  GAME OVER / SUMMARY
// ─────────────────────────────────────────────────────────────
function endMatch() {
  G.running=false;
  cancelAnimationFrame(animId); animId=null;

  saveScore(G.score);

  const rr = G.balls>0?((G.score/G.balls)*6).toFixed(2):'0.00';
  const ratings=[
    [0,'Tail-ender 🐢 — Back to nets!'],
    [20,'Club Cricketer ⭐ — Decent knock!'],
    [40,'Middle-order Pro 🏏 — Good show!'],
    [70,'Hard Hitter 💪 — Brilliant innings!'],
    [100,'IPL Legend 🏆 — Absolutely GOAT!'],
  ];
  const rating=ratings.reduce((r,v)=>G.score>=v[0]?v:r,ratings[0]);

  document.getElementById('sum-title').textContent=`${G.batTeam.abbr} INNINGS`;
  document.getElementById('sum-winner').textContent=`${G.score}/${G.wickets} in ${Math.floor(G.balls/6)}.${G.overBalls} Overs — ${rating[1]}`;
  document.getElementById('sum-winner').style.color=G.batTeam.color||'#f5c518';

  // Stats grid
  document.getElementById('sum-stats').innerHTML=`
    <div class="stat-card"><span class="sc-val">${G.score}</span><span class="sc-lbl">RUNS</span></div>
    <div class="stat-card"><span class="sc-val">${G.wickets}</span><span class="sc-lbl">WICKETS</span></div>
    <div class="stat-card"><span class="sc-val">${Math.floor(G.balls/6)}.${G.overBalls}</span><span class="sc-lbl">OVERS</span></div>
    <div class="stat-card"><span class="sc-val">${rr}</span><span class="sc-lbl">RUN RATE</span></div>
  `;

  // Scorecard
  const batters = G.batPlayers.filter(p=>p.balls>0||p.out);
  let sc=`<h4>BATTING SCORECARD</h4>`;
  const topScorer = [...batters].sort((a,b)=>b.runs-a.runs)[0];
  batters.forEach(p=>{
    const cls=topScorer&&p.name===topScorer.name?'scorecard-row top-scorer':'scorecard-row';
    sc+=`<div class="${cls}">
      <span>${p.name}</span>
      <span>${p.out?p.howOut||'Bowled':'not out'}</span>
      <span>${p.runs} (${p.balls}b) ${p.fours?p.fours+'×4':''}${p.sixes?' '+p.sixes+'×6':''}</span>
    </div>`;
  });

  const bowlers = G.bowlPlayers.filter(b=>b.ballsBowled>0);
  if(bowlers.length){
    sc+=`<h4 style="margin-top:14px">BOWLING FIGURES</h4>`;
    bowlers.forEach(b=>{
      sc+=`<div class="scorecard-row">
        <span>${b.name}</span>
        <span>${Math.floor(b.ballsBowled/6)}.${b.ballsBowled%6} overs</span>
        <span>${b.wickets||0}-${b.runsConceded||0}</span>
      </div>`;
    });
  }

  document.getElementById('sum-scorecard').innerHTML=sc;
  showScreen('screen-summary');
  renderLeaderboard();
}

// ─────────────────────────────────────────────────────────────
//  LEADERBOARD
// ─────────────────────────────────────────────────────────────
function saveScore(score) {
  let lb=JSON.parse(localStorage.getItem('iplBlitzLB')||'[]');
  lb.push({score, team:G.batTeam.abbr, date:new Date().toLocaleDateString()});
  lb.sort((a,b)=>b.score-a.score); lb=lb.slice(0,5);
  localStorage.setItem('iplBlitzLB',JSON.stringify(lb));
}

function renderLeaderboard() {
  const lb=JSON.parse(localStorage.getItem('iplBlitzLB')||'[]');
  const el=document.getElementById('lb-list');
  if(!lb.length){el.innerHTML='<li class="lb-empty">No scores yet!</li>';return;}
  el.innerHTML=lb.map((e,i)=>
    `<li><span>${['🥇','🥈','🥉','4th','5th'][i]} ${e.team} — ${e.date}</span><span>${e.score} runs</span></li>`
  ).join('');
}

// ─────────────────────────────────────────────────────────────
//  STADIUM BACKGROUND DRAW
// ─────────────────────────────────────────────────────────────
function drawBackground() {
  const W=canvas.width, H=canvas.height;

  // Sky
  const sky=ctx.createLinearGradient(0,0,0,H*0.5);
  sky.addColorStop(0,'#050c1a'); sky.addColorStop(1,'#0e2340');
  ctx.fillStyle=sky; ctx.fillRect(0,0,W,H);

  // Stars
  ctx.fillStyle='rgba(255,255,255,0.55)';
  for(let i=0;i<55;i++){
    ctx.beginPath();
    ctx.arc((i*137.5)%W, (i*71.3)%(H*0.38), 0.6+(i%3)*0.3,0,Math.PI*2);
    ctx.fill();
  }

  // Floodlights (4)
  [W*0.08,W*0.28,W*0.72,W*0.92].forEach(px=>{
    ctx.strokeStyle='#7a8fa8'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(px,H*0.5); ctx.lineTo(px,H*0.12); ctx.stroke();
    const lg=ctx.createRadialGradient(px,H*0.12,0,px,H*0.12,80);
    lg.addColorStop(0,'rgba(255,245,180,0.4)'); lg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=lg; ctx.beginPath(); ctx.arc(px,H*0.12,80,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#ffe9a0'; ctx.fillRect(px-14,H*0.106,28,9);
  });

  // Stands
  const batColor = G.batTeam ? G.batTeam.color+'22' : '#00194422';
  const bowlColor= G.bowlTeam? G.bowlTeam.color+'22' : '#19000022';
  const standGrad=ctx.createLinearGradient(0,0,W,0);
  standGrad.addColorStop(0,batColor); standGrad.addColorStop(1,bowlColor);

  for(let r=0;r<7;r++){
    const ty=H*0.15+(H*0.36/7)*r, by2=ty+(H*0.36/7);
    ctx.fillStyle=r%2===0?'#111e30':'#0e1928'; ctx.fillRect(0,ty,W,by2-ty);
    // Crowd dots
    for(let dx=(r%2)*9;dx<W;dx+=16){
      const hue=(dx*9+r*55)%360;
      ctx.fillStyle=`hsla(${hue},65%,60%,0.5)`;
      ctx.beginPath(); ctx.arc(dx,ty+(by2-ty)*0.4+Math.sin(dx*0.12)*3,4.5,0,Math.PI*2); ctx.fill();
    }
  }

  // Ad boards
  const adH=20, adY=H*0.51;
  const adCols=['#e63946','#f5c518','#2196f3','#4caf50','#ff9800','#9c27b0','#00bcd4','#ff5722'];
  const adLabels=['MI','CSK','RCB','KKR','IPL','T20','BLITZ','PLAY'];
  adCols.forEach((c,i)=>{
    const aw=W/adCols.length;
    ctx.fillStyle=c; ctx.fillRect(i*aw,adY,aw,adH);
    ctx.fillStyle='rgba(255,255,255,0.9)';
    ctx.font='bold 10px Teko,sans-serif'; ctx.textAlign='center';
    ctx.fillText(adLabels[i],i*aw+aw/2,adY+14);
  });

  // Outfield
  const field=ctx.createLinearGradient(0,H*0.53,0,H);
  field.addColorStop(0,'#14602a'); field.addColorStop(0.5,'#1a7a34'); field.addColorStop(1,'#14602a');
  ctx.fillStyle=field; ctx.fillRect(0,H*0.53,W,H);
  // Mowing stripes
  for(let i=0;i<12;i++){
    if(i%2===0){ctx.fillStyle='rgba(0,0,0,0.07)'; ctx.fillRect(0,H*0.53+(H*0.47/12)*i,W,H*0.47/12);}
  }

  // Boundary ellipse
  ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.ellipse(W/2,H*0.7,W*0.46,H*0.22,0,0,Math.PI*2); ctx.stroke();

  // Pitch
  const pW=Math.min(W*0.14,110), pX=(W-pW)/2;
  const pitchG=ctx.createLinearGradient(0,H*0.52,0,H);
  pitchG.addColorStop(0,'#c8a86c'); pitchG.addColorStop(1,'#b8954a');
  ctx.fillStyle=pitchG; ctx.fillRect(pX,H*0.52,pW,H*0.52);

  // Crease lines
  const crY=H-CREASE_OFF;
  ctx.strokeStyle='rgba(255,255,255,0.85)'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(pX-10,crY); ctx.lineTo(pX+pW+10,crY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(pX-10,H*0.57); ctx.lineTo(pX+pW+10,H*0.57); ctx.stroke();

  // Stumps
  const stH=46;
  ctx.strokeStyle='#ddd'; ctx.lineWidth=3;
  for(let s=0;s<3;s++){
    const sx=pX+pW*(s+1)/4;
    ctx.beginPath(); ctx.moveTo(sx,crY); ctx.lineTo(sx,crY-stH); ctx.stroke();
  }
  ctx.strokeStyle='#bbb'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(pX+pW*0.2,crY-stH+1); ctx.lineTo(pX+pW*0.8,crY-stH+1); ctx.stroke();
}

// ─────────────────────────────────────────────────────────────
//  DRAW FIELDERS
// ─────────────────────────────────────────────────────────────
function drawFielders() {
  G.fielders.forEach(f=>{
    if(f.moving){
      f.x+=f.vx; f.y+=f.vy; f.frames--;
      if(f.frames<=0){f.moving=false;}
    }
    ctx.save();
    ctx.fillStyle=G.bowlTeam?G.bowlTeam.color:f.col;
    ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,0.8)'; ctx.font='9px Barlow Condensed,sans-serif';
    ctx.textAlign='center'; ctx.fillText(f.name.split(' ')[0],f.x,f.y-11);
    ctx.restore();
  });
}

// ─────────────────────────────────────────────────────────────
//  DRAW BATSMAN
// ─────────────────────────────────────────────────────────────
function drawBatsman(b) {
  ctx.save();
  ctx.translate(b.x, b.y);

  if(b.hitFlash>0){ctx.shadowColor='#f5c518';ctx.shadowBlur=28*b.hitFlash;}

  const tc = G.batTeam ? G.batTeam.color : '#fff';

  // Body/jersey (team color)
  ctx.fillStyle = b.hitFlash>0 ? `rgba(255,255,220,${0.5+b.hitFlash*0.5})` : tc;
  ctx.beginPath(); ctx.roundRect(-13,-54,26,40,4); ctx.fill();

  // Helmet
  ctx.fillStyle='#1a1a2e';
  ctx.beginPath(); ctx.arc(0,-62,17,Math.PI,0); ctx.fill();
  // Grille
  ctx.strokeStyle='rgba(200,200,200,0.7)'; ctx.lineWidth=1.5;
  for(let i=-10;i<=10;i+=5){ctx.beginPath();ctx.moveTo(i,-59);ctx.lineTo(i,-48);ctx.stroke();}
  ctx.beginPath();ctx.moveTo(-12,-54);ctx.lineTo(12,-54);ctx.stroke();
  // Helmet stripe (team accent)
  ctx.fillStyle=G.batTeam?G.batTeam.accent:'#f5c518';
  ctx.fillRect(-17,-66,4,14);

  // Pads
  ctx.fillStyle='#f0f0e8';
  ctx.fillRect(-14,-13,12,28); ctx.fillRect(2,-13,12,28);
  ctx.strokeStyle='#ccc';ctx.lineWidth=1;
  [-5,3,11].forEach(py=>{
    ctx.beginPath();ctx.moveTo(-14,py);ctx.lineTo(-2,py);ctx.stroke();
    ctx.beginPath();ctx.moveTo(2,py);ctx.lineTo(14,py);ctx.stroke();
  });

  // BAT SWING
  const swingAngle = b.swing * b.swingDir;
  ctx.rotate(swingAngle);

  // Handle
  ctx.strokeStyle='#6b3a1f'; ctx.lineWidth=5;
  ctx.beginPath(); ctx.moveTo(0,-38); ctx.lineTo(0,8); ctx.stroke();
  // Grip tape
  ctx.strokeStyle='rgba(0,0,0,0.3)'; ctx.lineWidth=2;
  for(let gy=-38;gy<-10;gy+=7){ctx.beginPath();ctx.moveTo(-3,gy);ctx.lineTo(3,gy);ctx.stroke();}

  // Blade
  const bg=ctx.createLinearGradient(-10,0,10,0);
  bg.addColorStop(0,'#c0994a'); bg.addColorStop(0.5,'#ddb868'); bg.addColorStop(1,'#c0994a');
  ctx.fillStyle=bg; ctx.strokeStyle='#956d2e'; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.roundRect(-10,8,20,52,5); ctx.fill(); ctx.stroke();
  // Sweet spot line
  ctx.strokeStyle='rgba(255,200,80,0.45)'; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.moveTo(-8,28); ctx.lineTo(8,28); ctx.stroke();

  ctx.restore();
}

// ─────────────────────────────────────────────────────────────
//  DRAW BALL
// ─────────────────────────────────────────────────────────────
function drawBall() {
  const b=G.ball;
  if(!b.active)return;
  ctx.save();
  // Shadow
  ctx.fillStyle='rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(b.x+3,b.y+4,b.r*0.9,b.r*0.4,0,0,Math.PI*2); ctx.fill();
  // Ball
  const bg=ctx.createRadialGradient(b.x-b.r*0.3,b.y-b.r*0.3,b.r*0.1,b.x,b.y,b.r);
  bg.addColorStop(0,'#ff6060'); bg.addColorStop(0.5,'#cc1111'); bg.addColorStop(1,'#770000');
  ctx.fillStyle=bg; ctx.shadowColor='rgba(220,0,0,0.5)'; ctx.shadowBlur=7;
  ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2); ctx.fill();
  // Seam
  ctx.strokeStyle='rgba(255,255,255,0.32)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.arc(b.x,b.y,b.r*0.7,0.3,Math.PI-0.3); ctx.stroke();
  ctx.beginPath(); ctx.arc(b.x,b.y,b.r*0.7,Math.PI+0.3,2*Math.PI-0.3); ctx.stroke();
  // Shine
  ctx.fillStyle='rgba(255,255,255,0.4)';
  ctx.beginPath(); ctx.ellipse(b.x-b.r*0.3,b.y-b.r*0.3,b.r*0.22,b.r*0.13,-0.5,0,Math.PI*2); ctx.fill();
  ctx.restore();
}

// ─────────────────────────────────────────────────────────────
//  TIMING BAR
// ─────────────────────────────────────────────────────────────
function drawTimingBar() {
  const W=canvas.width, H=canvas.height;
  const bw=200, bh=16, bx=(W-bw)/2, by=H-22;
  ctx.fillStyle='rgba(0,0,0,0.5)';
  ctx.beginPath(); ctx.roundRect(bx,by,bw,bh,8); ctx.fill();

  const tw=G.tw, total=tw.end+8;
  const ps=(tw.start-6)/total*bw, pe=tw.end/total*bw;
  // Perfect zone (green)
  ctx.fillStyle='rgba(80,200,100,0.5)';
  ctx.beginPath(); ctx.roundRect(bx+ps,by,pe-ps,bh,4); ctx.fill();
  // Good zone (yellow)
  const gs=Math.max(0,(tw.start-20)/total*bw);
  ctx.fillStyle='rgba(245,197,24,0.3)';
  ctx.beginPath(); ctx.roundRect(bx+gs,by,ps-gs,bh,4); ctx.fill();

  // Cursor
  const frac=Math.min(tw.frame/total,1);
  ctx.fillStyle='#fff';
  ctx.beginPath(); ctx.roundRect(bx+frac*bw-3,by-2,6,bh+4,2); ctx.fill();

  ctx.fillStyle='rgba(255,255,255,0.45)'; ctx.font='10px Barlow Condensed,sans-serif';
  ctx.textAlign='center'; ctx.fillText('TIMING — HIT IN GREEN ZONE',W/2,by-5);
}

// ─────────────────────────────────────────────────────────────
//  MAIN GAME LOOP
// ─────────────────────────────────────────────────────────────
function gameLoop() {
  if(!G.running){ animId=null; return; }
  animId=requestAnimationFrame(gameLoop);

  ctx.clearRect(0,0,canvas.width,canvas.height);
  drawBackground();

  const W=canvas.width, H=canvas.height;

  // ── Phase machine ──
  switch(G.phase) {

    case 'idle':
      G.phaseTimer--;
      if(G.phaseTimer<=0) deliverBall();
      break;

    case 'bowling':
      G.tw.frame++;
      G.ball.x+=G.ball.vx; G.ball.y+=G.ball.vy;

      // Batsman movement (smooth)
      if(keys['ArrowLeft']||G._leftDown) {
        G.batsman.x = Math.max(40, G.batsman.x - 3.5);
      }
      if(keys['ArrowRight']||G._rightDown) {
        G.batsman.x = Math.min(W-40, G.batsman.x + 3.5);
      }
      // Key shot triggers
      if(!G.batsman.shotDir){
        if(keys[' ']||keys['ArrowUp']) handleShot('straight');
        if(keys['z']||keys['Z'])       handleShot('left');
        if(keys['x']||keys['X'])       handleShot('right');
      }

      // Ball passes batsman without shot → dot or LBW
      if(G.ball.y > H - CREASE_OFF + 35 && !G.batsman.shotDir){
        const lbw=Math.random()<0.2;
        if(lbw){
          G.wickets++;
          const striker=G.batPlayers[G.strikerIdx];
          striker.balls++; striker.out=true; striker.howOut='LBW';
          G.balls++; G.overBalls++;
          sfx.wicket(); setCommentary('OUT! LBW — umpire raises the finger!');
          addFloat('LBW! ❌',W/2,H/3,'#ef5350',44);
          doFlash('#ef5350',0.28);
          updateScoreboard(); updatePlayerStrip();
          G.phase='wicket'; G.phaseTimer=80;
        } else {
          const striker=G.batPlayers[G.strikerIdx];
          striker.balls++; G.balls++; G.overBalls++;
          setCommentary(getComm('dot'));
          addFloat('DOT',W/2,H/3,'#888',24);
          updateScoreboard(); updatePlayerStrip();
          G.phase='result'; G.phaseTimer=40;
        }
        G.ball.active=false;
        checkOverOrEnd();
        break;
      }

      // Ball off screen after hit
      if(G.ball.y<-60||G.ball.x<-120||G.ball.x>W+120) G.ball.active=false;
      if(G.ball.hitByBat&&G.ball.active) addTrail(G.ball.x,G.ball.y);
      break;

    case 'result':
      G.phaseTimer--;
      if(G.phaseTimer<=0){
        G.batsman.shotDir=null; G.batsman.swingPhase='idle';
        G.batsman.hitFlash=0; G.ball.active=false;
        G.phase='idle'; G.phaseTimer=35;
      }
      break;

    case 'wicket':
      G.phaseTimer--;
      if(G.phaseTimer<=0){
        handleWicket();
        resetBatsmanPos();
        if(G.wickets>=MAX_WICKETS||(G.overs>=TOTAL_OVERS&&G.overBalls===0)){
          endMatch(); return;
        }
        G.phase='idle'; G.phaseTimer=50;
      }
      break;

    case 'over':
      G.phaseTimer--;
      if(G.phaseTimer<=0){
        if(G.overs>=TOTAL_OVERS){ endMatch(); return; }
        G.phase='idle'; G.phaseTimer=40;
      }
      break;
  }

  // Bat swing animation
  if(G.batsman.swingPhase==='forward'){
    G.batsman.swing=Math.min(G.batsman.swing+0.08, Math.PI/2.8);
    if(G.batsman.swing>=Math.PI/2.8) G.batsman.swingPhase='back';
  } else if(G.batsman.swingPhase==='back'){
    G.batsman.swing=Math.max(G.batsman.swing-0.05,0);
    if(G.batsman.swing<=0) G.batsman.swingPhase='idle';
  }

  if(G.batsman.hitFlash>0) G.batsman.hitFlash=Math.max(0,G.batsman.hitFlash-0.04);

  // Draw everything
  drawFielders();
  drawTrail();
  drawBall();
  drawBatsman(G.batsman);
  updateDrawParts();
  updateDrawFloats();
  drawFlash();

  if(G.phase==='bowling'&&!G.batsman.shotDir) drawTimingBar();
}

// Helper: check over-end or match-end after every ball
function checkOverOrEnd(){
  if(G.overBalls>=6){ handleOverEnd(); if(G.overs>=TOTAL_OVERS){G.phase='over';G.phaseTimer=60;}else{G.phase='over';G.phaseTimer=55;} }
  if(G.wickets>=MAX_WICKETS){ endMatch(); }
}

// ─────────────────────────────────────────────────────────────
//  KEYBOARD INPUT
// ─────────────────────────────────────────────────────────────
document.addEventListener('keydown',e=>{
  keys[e.key]=true;
  if([' ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) e.preventDefault();
});
document.addEventListener('keyup',e=>{ keys[e.key]=false; });

// ─────────────────────────────────────────────────────────────
//  ON-SCREEN BUTTONS
// ─────────────────────────────────────────────────────────────
function handleBtnLeft(down){ if(G) G._leftDown=down; }
function handleBtnRight(down){ if(G) G._rightDown=down; }
function handleBtnShot(){ handleShot('straight'); }

document.getElementById('btn-left').addEventListener('mousedown',()=>handleBtnLeft(true));
document.getElementById('btn-left').addEventListener('mouseup',()=>handleBtnLeft(false));
document.getElementById('btn-left').addEventListener('mouseleave',()=>handleBtnLeft(false));

document.getElementById('btn-right').addEventListener('mousedown',()=>handleBtnRight(true));
document.getElementById('btn-right').addEventListener('mouseup',()=>handleBtnRight(false));
document.getElementById('btn-right').addEventListener('mouseleave',()=>handleBtnRight(false));

document.getElementById('btn-shot').addEventListener('click', ()=>handleShot('straight'));

// Directional shot buttons
document.getElementById('btn-left').addEventListener('click', ()=>{
  if(G.phase==='bowling') handleShot('left');
});
document.getElementById('btn-right').addEventListener('click', ()=>{
  if(G.phase==='bowling') handleShot('right');
});

// Canvas click → straight shot
canvas.addEventListener('click',()=>{ if(G.running&&G.phase==='bowling') handleShot('straight'); });

// Swipe → shot direction
let touchX0=0;
canvas.addEventListener('touchstart',e=>{touchX0=e.touches[0].clientX;},{passive:true});
canvas.addEventListener('touchend',e=>{
  if(!G.running||G.phase!=='bowling')return;
  const dx=e.changedTouches[0].clientX-touchX0;
  if(Math.abs(dx)<25)      handleShot('straight');
  else if(dx<0)             handleShot('left');
  else                      handleShot('right');
},{passive:true});

// ─────────────────────────────────────────────────────────────
//  NAVIGATION BUTTONS
// ─────────────────────────────────────────────────────────────
document.getElementById('btn-start').addEventListener('click',()=>{
  if(!selectedBatTeam||!selectedBowlTeam)return;
  initToss();
});

document.getElementById('btn-play-again').addEventListener('click',()=>{
  if(animId){cancelAnimationFrame(animId);animId=null;}
  showScreen('screen-start');
  renderLeaderboard();
  selectedBatTeam=null; selectedBowlTeam=null;
  document.querySelectorAll('.team-card').forEach(c=>{c.classList.remove('selected');c.style.boxShadow='';});
  document.getElementById('btn-start').disabled=true;
  document.getElementById('btn-start').textContent='SELECT BOTH TEAMS TO PLAY';
});

document.getElementById('btn-menu').addEventListener('click',()=>{
  if(animId){cancelAnimationFrame(animId);animId=null;}
  showScreen('screen-start');
  renderLeaderboard();
});

// ─────────────────────────────────────────────────────────────
//  INIT
// ─────────────────────────────────────────────────────────────
buildTeamCards();
renderLeaderboard();
resizeCanvas();
showScreen('screen-start');

// Warm up AudioContext on first user interaction
document.addEventListener('click',()=>{try{getAC().resume();}catch(e){}},{once:true});