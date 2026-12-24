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
for(const name of fs.readdirSync("web/src")){
 const from="web/src/"+name;
 const to="dist/src/"+name;
 if(name.endsWith(".ts")){
   const {code}=esbuild.transformSync(fs.readFileSync(from,"utf8"),{
      loader:"ts",target:"es2022",charset:"utf8",define:{__ENGINE_BYTES__:JSON.stringify(encoded)}
   });
   fs.writeFileSync(to.slice(0,-3)+".js",code);
 }else if(name.endsWith(".css"))fs.copyFileSync(from,to);
}
