const test=require("node:test");
const assert=require("node:assert/strict");
const {detector,reading,measure}=require("./bridge.cjs").MusicAudio;
test("O afinador mede cordas e harmônicos em até 2 cents de erro",()=>{
  for(const rate of [44100,48000,96000]) {
    const size=rate>48000?8192:4096;
    const detect=detector(rate,size);
    for(const midi of [28,36,38,40,45,50,55,59,64,69,76]) {
      for(const offset of [-43,-21,-5,0,4,17,46]){
        const hz=440*2**((midi-69+offset/100)/12);
        const signal=Float32Array.from({length:size},(_,i)=>{
          const t=2*Math.PI*hz*i/rate;
          return (.3*Math.sin(t)+.22*Math.sin(2*t+.5)+.1*Math.sin(3*t+2))*Math.exp(-i/rate);
        });
        const f=detect(signal);
        const out=reading(f);
        assert.equal(out.midi,midi);
        assert.ok(Math.abs(out.cents-offset)<=2,[midi,offset,out.cents].join(", "));
      }
    }
    assert.equal(detect(new Float32Array(size)),null);
    let seed=13;
    const noise=Float32Array.from({length:size},()=>((seed=seed*16807%2147483647)/2147483647-.5)*.5);
    assert.equal(detect(noise),null);
  }
});
test("O metrônomo mantém a duração e acentua o primeiro tempo do compasso",()=>{
  const rate=22050;
  for(const tempo of [20,83,90,137,300]) for(const meter of ["2/4","3/4","4/4","5/4","6/8","12/8"]) {
    const n=parseInt(meter,10);
    const buffer=measure(tempo,meter,rate);
    assert.equal(buffer.length,Math.round(n*rate*60/tempo));
    const peaks=[];
    for(let i=0;i<n;i++){
      const start=Math.round(i*buffer.length/n);
      assert.ok(buffer[start+1]>0);
      peaks.push(Math.max(...buffer.slice(start,start+1100)));
      assert.equal(buffer[start+1300],0);
    }
    assert.ok(peaks.slice(1).every(p=>p>.22 && p<peaks[0]));
  }
});
