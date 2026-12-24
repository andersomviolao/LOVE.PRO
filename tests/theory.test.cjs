const test=require("node:test");
const assert=require("node:assert/strict");
const T=require("./bridge.cjs").Theory;
const H=require("./bridge.cjs").Harmony;
const tuning=[40,45,50,55,59,64];
const sort=arr=>[...arr].sort((a,b)=>a-b);
function chord(name){
  const s=T.shape(name,tuning);
  assert.ok(s,name);
  return H.analyze(H.pitches(s.frets,tuning),s.style).find(x=>x.root===s.root);
}
test("Cifras com omissões voltam às mesmas notas na busca",()=>{
  for(let root=0;root<12;root++)for(let d=1;d<12;d++){
    const [c]=H.analyze([root,root+d]);
    for(const symbol of [c.symbol,c.symbolBR]){
      assert.deepEqual(T.parse(symbol).pcs,[root,(root+d)%12],symbol);
    }
  }
  for(const s of ["G(b5)(no3)","G(♭5) (sem 3ª)","G(b5)(omit3)"]){
    assert.equal(chord(s).symbolBR,"G(♭5) (sem 3ª)");
  }
});
test("Busca por cifragem brasileira e internacional",()=>{
  const cases={
    "":[0,4,7],m:[0,3,7],"7":[0,4,7,10],"m7":[0,3,7,10],"7M":[0,4,7,11],
    "7M(9)":[0,2,4,7,11],maj9:[0,2,4,7,11],"m9":[0,2,3,7,10],"m(9)":[0,2,3,7],
    "7(4/9)":[0,2,5,7,10],"m7(b5)":[0,3,6,10],"7(b9)":[0,1,4,7,10],
    "7(9/13)":[0,2,4,7,9,10],"°":[0,3,6,9],"dim":[0,3,6],"aug":[0,4,8],
    "sus2":[0,2,7],"sus4":[0,5,7],"6/9":[0,2,4,7,9],"7(#9)":[0,3,4,7,10],
    "m7(9/11)":[0,2,3,5,7,10]
  };
  for (const [suffix,intervals] of Object.entries(cases))for(let root=0;root<12;root++){
    const name=H.note(root)+suffix;
    const tones=sort(intervals.map(i=>H.mod(i+root)));
    assert.deepEqual(sort(T.parse(name).pcs),tones,name);
    const c=chord(name);
    assert.equal(c.bass,root,name);
    const notes=sort(c.tones.map(t=>t.pc));
    if(notes.length!==tones.length)assert.deepEqual(notes,tones.filter(n=>n!==H.mod(root+7)),name);
    else assert.deepEqual(notes,tones,name);
  }
  for(const bad of ["","H","Am7/","C??","X7","F/#","C7M("])assert.equal(T.parse(bad),null);
});
test("As montagens preservam baixo, notas, número de dedos e afinação",()=>{
 for(const name of ["C/E","G/B","F#m7","Bb7M","Am","C7M(9)","Bm7(b5)"]) {
  const c=chord(name);
  for(const tuned of [tuning,[38,45,50,55,57,62]]) {
   const list=H.findShape(c.tones,c.bass,tuned,24,true);
   assert.ok(list.length>2,name);
   assert.deepEqual(list[0].frets,H.findShape(c.tones,c.bass,tuned));
   assert.equal(new Set(list.map(o=>o.frets.join(","))).size,list.length);
   for(const item of list){
     const p=H.pitches(item.frets,tuned);
     assert.equal(H.mod(Math.min(...p)),c.bass);
     assert.deepEqual(new Set(p.map(H.mod)),new Set(c.tones.map(t=>t.pc)));
     assert.ok(H.fingers(item.frets)<=4);
   }
  }
 }
});
test("Escalas, substituições e resolução da dominante",()=>{
 const line=["Dm7","G7","C7M"].map(chord);
 const matches=T.compatible(line);
 assert.equal(matches[0].name,"C · Maior");
 assert.ok(T.compatible([line[1]]).some(s=>s.name==="G · Mixolídia"));
 for(const s of matches)for(const c of line)for(const t of c.tones)assert.ok(s.tones.some(n=>n.pc===t.pc));
 assert.equal(T.substitutes(line[1],line,1)[0].symbol,"Db7");
 assert.equal(T.next(line.slice(0,2))[0].symbol,"C");
 assert.equal(T.compatible(["Bm7(b5)","E7","Am7"].map(chord)).length,0);
});
