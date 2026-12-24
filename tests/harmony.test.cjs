const assert = require('node:assert/strict');
const test = require('node:test');
const H = require("./bridge.cjs").Harmony;
const standard=[40,45,50,55,59,64];
function notes(s) {return H.pitches([...s].map(f=>f==="x"?-1:Number(f)),standard);}
test("Posições do violão",()=>{
  for (const [s,want] of Object.entries({
    x35453:"Cmaj7", x32010:"C", x02210:"Am", "022000":"Em", xx0232:"D",
    x2222x:"B9sus4",x02010:"Am7", x32310:"C7 (omit5)",x32000:"Cmaj7",320003:"G",
    xx0212:"D7", x21202:"B7", "032010":"C/E",332010:"C/G",x02200:"Asus2",
    x02230:"Asus4",x2323x:"Bm7(b5)",x3424x:"Cdim7",133211:"F",x13331:"Bb",
    "022100":"E",x24232:"Bm7",x24242:"B7", xx0233:"Dsus4",x355xx:"C5"
  })) assert.equal(H.analyze(notes(s))[0].symbol,want,s);
  assert.deepEqual(H.analyze([]),[]);
  assert.match(H.analyze(notes("x2222x"))[0].title,/sem quinta/);
  assert.equal(H.analyze([55,52,60])[0].symbol,"C/E");
  assert.equal(H.analyze([48,52,55,59])[0].title,"Dó maior com sétima maior");
});
test("Duas notas distintas usam o baixo real, mesmo com oitavas e cordas fora de ordem",()=>{
  const [tritone]=H.analyze(notes("3xx023"));
  assert.equal(tritone.symbol,"G(♭5) (omit3)");
  assert.equal(tritone.symbolBR,"G(♭5) (sem 3ª)");
  assert.equal(tritone.title,"Sol com quinta diminuta, sem terça");
  assert.equal(tritone.tones[1].description,"quinta diminuta");
  assert.equal(H.analyze(notes("3x00xx"))[0].symbolBR,"G5");
  assert.equal(H.analyze([43,47,53])[0].symbolBR,"G7 (sem 5ª)");
  assert.equal(H.analyze([43,46])[0].symbolBR,"Gm (sem 5ª)");
  for(let bass=48;bass<60;bass++) for(let distance=1;distance<12;distance++){
    const [result,alternative]=H.analyze([bass+12,bass,bass+distance]);
    assert.equal(result.root,bass%12);
    assert.equal(alternative.root,(bass+distance)%12);
    assert.equal(result.bass,bass%12);
    assert.equal(result.tones.length,2);
    if(distance===7)assert.equal(result.symbol,result.tones[0].name+"5");
    else {
      assert.match(result.symbol,/\(omit[35]\)/);
      assert.match(result.symbolBR,/\(sem [35]ª\)/);
    }
  }
});
test("Extensões e alterações em doze tonalidades",()=>{
  const examples={
    "7(b9)":[4,10,13],"7(#9)":[4,10,15], "7(#5)":[4,8,10], "7(b5)":[4,6,10],
    "9":[4,10,14], "m9":[3,7,10,14], "6/9":[4,7,9,14], "13":[4,7,10,21],
    "maj9":[4,7,11,14],"maj7(#11)":[4,7,11,18], "m11":[3,7,10,14,17],
    "m(maj7)":[3,7,11], "add9":[4,7,14],"dim":[3,6],"aug":[4,8],
    "m7(b5)":[3,6,10], "sus4":[5,7],"7sus4":[5,7,10],"9sus4":[5,10,14],
    "m6":[3,7,9],"7(b13)":[4,7,10,20]
  };
  for(let root=48;root<60;root++) for(const [suffix,ints] of Object.entries(examples)){
    const a=H.analyze([root,...ints.map(i=>i+root)],"sharp")[0];
    assert.equal(a.symbol,H.note(root,"sharp")+suffix);
  }
});
test("Cada interpretação representa todas as notas em 2.509 conjuntos de até seis alturas",()=>{
  let count=0;
  for(let mask=1;mask<4096;mask++) {
    const pcs=Array.from({length:12},(_,i)=>i).filter(i=>mask>>i&1);
    if(pcs.length>6) continue;
    count++;
    for(const c of H.analyze(pcs)) {
      assert.deepEqual(c.tones.map(t=>t.pc).sort((a,b)=>a-b),pcs);
      for(const t of c.tones) {
        const natural={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[t.name[0]];
        const offset=[...t.name.slice(1)].reduce((n,v)=>n+(v==="#"?1:-1),0);
        assert.equal(t.pc,H.mod(natural+offset));
      }
    }
  }
  assert.equal(count,2509);
});
test("As inversões mantêm as alturas, têm o baixo solicitado e respeitam os limites físicos",()=>{
  for(const tuning of [standard,[38,45,50,55,59,64],[38,45,50,55,57,62]]) {
    for(const shape of ["x35453","x32010","x02210","x02010","x2222x","x21202","x2323x","xx0232","x3424x"]) {
      const chord=H.analyze(notes(shape))[0];
      for(const t of chord.tones.filter(t=>[3,5,7].includes(t.degree))) {
        const frets=H.findShape(chord.tones,t.pc,tuning);
        assert.ok(frets,shape+" "+t.name);
        const pitches=H.pitches(frets,tuning);
        assert.deepEqual(new Set(pitches.map(H.mod)),new Set(notes(shape).map(H.mod)));
        assert.equal(H.mod(Math.min(...pitches)),t.pc);
        assert.ok(H.fingers(frets)<=4);
        assert.ok(Math.max(...frets)<=24);
        assert.ok(Math.max(...frets)-Math.min(...frets.filter(f=>f>0))<=4);
      }
    }
  }
});
test("Escalas e transposições em todas as tônicas",()=>{
  for(const name of Object.keys(H.scales)){
    const basis=H.scale(0,name).tones.map(t=>t.pc);
    for(let root=0;root<12;root++){
      const scale=H.scale(root,name);
      const pcs=scale.tones.map(t=>t.pc);
      assert.equal(new Set(pcs).size,pcs.length);
      assert.deepEqual(pcs,basis.map(pc=>H.mod(pc+root)));
    }
  }
  assert.deepEqual(H.scale(9,"Menor harmônica").tones.map(t=>t.name),["A","B","C","D","E","F","G#"]);
  assert.deepEqual(H.scale(5,"Maior").tones.map(t=>t.name),["F","G","A","Bb","C","D","E"]);
  assert.deepEqual(H.scale(0,"Pentatônica menor").tones.map(t=>t.pc),[0,3,5,7,10]);
  const shapes=[[-1,3,2,0,1,0],[0,2,2,1,0,0],[-1,3,5,4,5,3],[6,8,8,7,6,6],[-1,24,23,23,20,-1]];
  for(const t of [standard,[38,45,50,55,57,62]]){
    for(const shape of shapes) for(const delta of [1,-1]){
      const next=H.transpose(shape,t,delta);
      if(!next) {assert.equal(shape,shapes[1]);assert.equal(delta,-1);continue;}
      assert.deepEqual(H.pitches(next,t).sort(),H.pitches(shape,t).map(p=>p+delta).sort());
      assert.ok(next.every(f=>f>=-1 && f<=24));
    }
  }
  assert.equal(H.transpose([-1,-1,-1,-1,-1,24],standard,1),null);
});
