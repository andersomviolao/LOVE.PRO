const fs=require("node:fs");
const path=require("node:path");
const {execFileSync}=require("node:child_process");
const esbuild=require("esbuild");
process.chdir(__dirname);
const target="wasm32-unknown-unknown";
execFileSync("cargo",["build","--locked","--manifest-path","engine/Cargo.toml","--release","--target",target],{stdio:"inherit"});
const file=path.join(process.env.CARGO_TARGET_DIR||"engine/target",target,"release/acordes_engine.wasm");
const encoded=fs.readFileSync(file).toString("base64");
// O Tauri incorpora todo o dist, inclusive sobras de versões anteriores.
fs.rmSync("dist",{recursive:true,force:true});
fs.mkdirSync("dist/src",{recursive:true});
fs.cpSync("web/assets","dist/assets",{recursive:true});
fs.copyFileSync("web/index.html","dist/index.html");
// Arquivos internos SMF 0. Cada par note-on/off descreve um gesto, sem altura harmônica.
function readGestures(file){
  const bytes=fs.readFileSync(file);
  if(bytes.toString("ascii",0,4)!=="MThd" || bytes.readUInt16BE(12)!==96 ||
    bytes.readUInt32BE(18)!==bytes.length-22)throw Error("MIDI inválido: "+file);
  let i=22,tick=0;
  const delta=()=>{
    let value=0;
    do{value=value*128+(bytes.readUInt8(i)&127);}while(bytes[i++]&128);
    return value;
  };
  const events=[];
  while(i<bytes.length){
    tick+=delta();
    const status=bytes[i++];
    if(status===255 && bytes[i]===47 && tick===768 && events.length)return events;
    const gesture=bytes[i++],velocity=bytes[i++],duration=delta();
    if(status!==153 || !velocity || !duration || bytes[i++]!==137 || bytes[i++]!==gesture || bytes[i++]!==0)
      throw Error("Gesto MIDI inválido: "+file);
    events.push({tick,gesture,velocity,duration});
    tick+=duration;
  }
  throw Error("Fim de pista ausente: "+file);
}
const patterns=Object.fromEntries(fs.readdirSync("web/patterns").filter(n=>n.endsWith(".mid"))
  .map(n=>[path.basename(n,".mid"),readGestures("web/patterns/"+n)]));
for(const name of fs.readdirSync("web/src")){
 const from="web/src/"+name;
 const to="dist/src/"+name;
 if(name.endsWith(".ts")){
   const {code}=esbuild.transformSync(fs.readFileSync(from,"utf8"),{
      loader:"ts",target:"es2022",charset:"utf8",define:{__LOVE_VERSION__:JSON.stringify(require("./package.json").version),__ENGINE_BYTES__:JSON.stringify(encoded),__STROKES__:JSON.stringify(patterns)}
   });
   fs.writeFileSync(to.slice(0,-3)+".js",code);
 }else if(name.endsWith(".css"))fs.copyFileSync(from,to);
}
