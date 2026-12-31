const path='../js/';
['figure.js','illustrations.js','exercises.js','program.js','guides.js','engine.js'].forEach(f=>require(path+f));
const P=globalThis.PROGRAM, E=globalThis.ENGINE, EX=globalThis.EX;
let fails=0, nChecks=0; const ok=(c,m)=>{ nChecks++; if(!c){fails++; console.log('FAIL',m);} };
const D=E.D;
// dates
ok(D.dow('2027-01-01')===5,'Day1 Friday'); ok(D.dow('2027-03-01')===1,'Day60 Monday');
ok(E.dayNum('2027-03-01')===60,'Day 60 = 1 Mar');
let types={}; const st={};
const days=[]; for(let i=0;i<60;i++){ const d=D.add(P.start,i); const b=E.day(st,d); days.push(b); types[E.dayType(b)]=(types[E.dayType(b)]||0)+1; }
console.log('day types',types);
ok(days.length===60 && days[59].date==='2027-03-01','60 days');
// every day has at least one item
ok(days.every(d=>d.items.length>0),'every day accounted for');
// no consecutive strength days; no consecutive run days
for(let i=1;i<60;i++){ const a=days[i-1].items.map(x=>x.k), b=days[i].items.map(x=>x.k);
  const sa=a.some(k=>['strength','assess','familiar'].includes(k)), sb=b.some(k=>['strength','assess','familiar'].includes(k));
  if(sa&&sb) console.log('note: consecutive strength-type days', days[i-1].date, a, days[i].date, b);
  ok(!(a.includes('run')&&b.includes('run')),'no back-to-back runs '+days[i].date);
}
// rest days per week
for(let w=1;w<=8;w++){ const wk=days.filter(d=>d.week===w); const rest=wk.filter(d=>E.dayType(d)==='rest').length; const strength=wk.filter(d=>d.items.some(x=>x.k==='strength')).length; const runs=wk.filter(d=>d.items.some(x=>x.k==='run')).length; console.log('week',w,wk[0].date,'..',wk[6].date,'rest',rest,'strength',strength,'runs',runs); ok(rest>=1,'rest day week '+w); }
// runs: original mapping
const runs=E.runItems(null,P.start,'2027-03-01',true); console.log('run slots by 1 Mar:',runs.length);
runs.forEach((r,i)=>{ if([0,12,14,24,25].includes(i)) console.log(' run',i+1,r.date,P.runAt(i).code); });
ok(P.runAt(25).code==='W9R2','Day 60 run is W9R2');
// NHS totals
const nhs={1:28.5,2:29,3:25,4:31.5,'5-1':31,'5-2':31,'5-3':30,'6-1':34,'6-2':33,'6-3':35,7:35,8:38,9:40};
P.runs.slice(0,27).forEach(s=>{ const k=nhs[s.week+'-'+s.run]||nhs[s.week]; ok(Math.abs(E.runTotalSec(s)/60-k)<0.01, 'NHS total '+s.code+' '+E.runTotalSec(s)/60+' vs '+k); });
// workout durations across weeks and ALL variations (worst case)
let maxT=0, worst='';
for(const w of ['A','B','C']) for(let wk=1;wk<=8;wk++){
  const date=D.add('2027-01-04',(wk-1)*7+({A:0,B:2,C:5})[w]);
  const o=E.buildWorkout({},w,date); const t=o.estSecFull; if(t>maxT){maxT=t;worst=w+' wk'+wk;}
  if(wk===1||wk===3||wk===7) console.log('workout',w,'week',wk,'est',(t/60).toFixed(1),'min', o.circuits.map(c=>c.rounds+'x['+c.items.map(i=>i.ex+':'+i.dose).join(', ')+']').join(' | '));
  // worst case: slowest variation in each family
  const fams=P.workouts[w].circuits.map(c=>c.fam);
  const worstState={levels:{}}; fams.flat().forEach(f=>{ const F=P.families[f]; let best=0,bi=0; F.ladder.forEach((id,i)=>{ const s=E.workSec(id,(F.dose[id]||[])[wk-1]||10); if(s>best){best=s;bi=i;} }); worstState.levels[f]=bi; });
  const o2=E.buildWorkout(worstState,w,date); ok(o2.estSecFull<=30*60,'worst-case '+w+' wk'+wk+' '+(o2.estSecFull/60).toFixed(1));
  if(o2.estSecFull>maxT){maxT=o2.estSecFull;worst=w+' wk'+wk+' (worst variations)';}
}
console.log('max workout est (min):',(maxT/60).toFixed(1),worst);
const fam=E.buildFamiliar({},'2027-01-03'); console.log('familiarisation est',(fam.estSec/60).toFixed(1)); ok(fam.estSec<=30*60,'familiar <=30');
console.log('recovery routine min',(E.routineSec('recovery')/60).toFixed(1));
// muscle coverage per week (sets per group) for week 3
const groups=globalThis.MUSCLE_GROUPS; const cover={}; Object.keys(groups).forEach(g=>cover[g]={p:0,s:0});
let push=0,pull=0;
for(const [w,d] of [['A','2027-01-18'],['B','2027-01-20'],['C','2027-01-23']]){ const o=E.buildWorkout({},w,d,{original:true}); o.circuits.forEach(c=>c.items.forEach(it=>{ const ex=EX[it.ex]; Object.keys(groups).forEach(g=>{ if(ex.muscles.p.some(m=>groups[g].includes(m))) cover[g].p+=c.rounds; else if(ex.muscles.s.some(m=>groups[g].includes(m))) cover[g].s+=c.rounds; }); if(ex.pattern==='Push') push+=c.rounds; if(ex.pattern==='Pull') pull+=c.rounds; })); }
console.log('week 3 sets per group (primary/secondary):',JSON.stringify(cover)); console.log('push sets',push,'pull sets',pull);
Object.keys(cover).forEach(g=>ok(cover[g].p+cover[g].s>0,'group trained '+g)); ok(pull>=push,'pull >= push');
// every exercise referenced exists & has illustration and required fields
const ids=new Set(); Object.values(P.families).forEach(F=>{F.ladder.forEach(i=>ids.add(i)); if(F.nobar) ids.add(F.nobar);}); Object.values(P.routines).forEach(r=>r.items.forEach(([i])=>ids.add(i)));
ids.forEach(i=>{ const e=EX[i]; ok(e,'exists '+i); if(!e) return; ok(e.ill&&e.ill.kf&&e.ill.kf.length,'ill '+i); ['name','steps','mistakes','breathe','tempo','muscles'].forEach(k=>ok(e[k],'field '+k+' '+i)); });
Object.keys(EX).forEach(i=>{ const e=EX[i]; ok(e.ill,'library ill '+i); ok(e.steps&&e.steps.length>=3,'steps '+i); ok(e.mistakes&&e.mistakes.length>=2,'mistakes '+i); });
console.log('library size',Object.keys(EX).length);
// sunrise check (London 1 Jan ~08:06/16:02; Belfast 1 Jan ~08:46/16:08)
const fmt=d=>d.toISOString().slice(11,16);
let s=E.sunTimes('2027-01-01',51.5074,-0.1278); console.log('London 1 Jan UTC',fmt(s.rise),fmt(s.set));
s=E.sunTimes('2027-01-01'); console.log('Belfast 1 Jan UTC',fmt(s.rise),fmt(s.set)); s=E.sunTimes('2027-03-01'); console.log('Belfast 1 Mar UTC',fmt(s.rise),fmt(s.set));
console.log('energy age 40', JSON.stringify(E.energy({weightKg:97.5,heightCm:185.4,age:40,activity:'moderate'})));

// injury limitations: no exercise that loads the injured area, substitutes stay in a sensible region, time still <= 30 min
for (const area of ['wrist','shoulder','elbow','knee','back','ankle','hip','calf']) {
  const stI = { injuries: [{ id:'x', area, from:'2027-01-01', until:'2027-03-31', active:true }] };
  let maxI = 0; const swaps = new Set();
  for (const w of ['A','B','C']) for (let wk=1; wk<=8; wk++) {
    const date = D.add('2027-01-04',(wk-1)*7+({A:0,B:2,C:5})[w]);
    const o = E.buildWorkout(stI, w, date);
    o.circuits.forEach(c=>c.items.forEach(it=>{ ok(!(EX[it.ex].stress||[]).includes(area), area+' limitation still loads '+it.ex+' ('+w+' wk'+wk+')'); if (it.note) swaps.add(it.fam+'->'+it.ex); }));
    maxI = Math.max(maxI, o.estSecFull);
  }
  ok(maxI <= 30*60, area+' limitation workouts <= 30 min ('+(maxI/60).toFixed(1)+')');
  console.log('limitation', area, 'max', (maxI/60).toFixed(1), 'min; swaps:', [...swaps].join(', '));
}
console.log(fails? fails+' FAILURES':'ALL ENGINE CHECKS PASSED', '(' + nChecks + ' checks)');
