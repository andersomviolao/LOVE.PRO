const {chromium}=require("playwright-core");
const path=require("node:path");
const os=require("node:os");
const fs=require("node:fs");
const {pathToFileURL}=require("node:url");
const assert=require("node:assert/strict");

// Teste a entrada real de áudio do navegador sem acessar o microfone físico.
const rate=48000;
const frames=rate*3;
const wav=Buffer.alloc(44+frames*2);
wav.write("RIFF");wav.writeUInt32LE(wav.length-8,4);wav.write("WAVEfmt ",8);
wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);
wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*2,28);
wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);
wav.write("data",36);wav.writeUInt32LE(frames*2,40);
for(let i=0;i<frames;i++){
  const hz=110*2**([0,-25,30][Math.floor(i/rate)]/1200);
  const a=2*Math.PI*hz*i/rate;
  wav.writeInt16LE(Math.round(15500*Math.sin(a)+5300*Math.sin(2*a)),44+i*2);
}
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"acordes-mic-"));
 const file=path.join(tmp,"input.wav");
 fs.writeFileSync(file,wav);
 const browser=await chromium.launch({channel:"msedge",args:[
   "--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream",
   "--use-file-for-fake-audio-capture="+file
 ]});
 try{
   const page=await browser.newPage({offline:true,viewport:{width:1280,height:820}});
   const errors=[];
   page.on("pageerror",e=>errors.push(e.message));
   const source=path.resolve("dist/index.html");
   await page.goto(pathToFileURL(source).href);
 await page.click("#confirmOrientation");
   await page.evaluate(()=>{
     const acquire=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
     navigator.mediaDevices.getUserMedia=async constraints=>{
       const stream=await acquire(constraints);
       window.captured=stream.getAudioTracks()[0];
       return stream;
     };
   });
   await page.click("#metronome");
   await page.click("#tuner");
   for(const offset of [0,-25,30]) {
     await page.waitForFunction(n=>{
       const fader=document.getElementById("tuner");
       const pos=parseFloat(fader.style.getPropertyValue("--position"));
       return document.getElementById("pitch").textContent==="A2" && Math.abs(pos-50-n)<=2;
     },offset,{timeout:4500});
     if(!offset){
       assert.match(await page.getAttribute("#tuner","title"),/Afinada/);
       assert.match(await page.getAttribute("#tuner","style"),/hsl\(145/);
       await page.waitForTimeout(140);
       await page.screenshot({path:path.join(os.tmpdir(),"acordes-active.png")});
     }
     console.log(await page.getAttribute("#tuner","title"));
   }
   await page.click("#tuner");
   assert.equal(await page.evaluate(()=>window.captured.readyState),"ended");
   assert.equal(await page.textContent("#pitch"),"Afinador");
   await page.evaluate(()=>{navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException("","NotAllowedError")};});
   await page.click("#tuner");
   await page.waitForSelector("#toast.show");
   assert.match(await page.textContent("#toast"),/Permita/);
   assert.equal(await page.getAttribute("#tuner","aria-pressed"),"false");
   assert.deepEqual(errors,[]);
   console.log("Entrada simulada, desligamento e permissão negada aprovados.");
 } finally {
   await browser.close();
   fs.unlinkSync(file);fs.rmdirSync(tmp);
 }
})();
