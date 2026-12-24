// Exportação estática independente do instalador desktop. Requer dist atualizado.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {execFileSync}=require("node:child_process");
const icon=require("./icons.cjs");
const ffmpeg=require("@ffmpeg-installer/ffmpeg").path;
process.chdir(__dirname);
const destination="docs";
const windows="https://github.com/andersomviolao/LOVE.PRO/releases/latest/download/Love-Windows-x64.exe";
const files=new Map();
const read=file=>fs.readFileSync(file,"utf8");
for(const file of ["assets/instruments.js","src/sequence.js","src/rhythm.js","src/playback.js","src/timeline.js",
                   "assets/icon.svg","assets/outfit.woff2","assets/onest.woff2","assets/figtree.woff2","assets/ebony.webp","assets/OFL.txt",
                   "src/engine.js","src/sound.js","src/app.js","src/studio.js","src/bootstrap.js","src/studio.css","src/style.css"])
  files.set(file,file.endsWith(".css")?read("dist/"+file).replace(/[ \t]+$/gm,""):fs.readFileSync("dist/"+file));
for(const file of ["manifest.webmanifest","mobile.css","mobile.js"])
  files.set(file,read("mobile/"+file));
files.set("src/practice.js",read("dist/src/practice.js")
  .replace("no navegador e no Windows","no navegador e nos ajustes do dispositivo"));

for(const size of [180,192,512])files.set("assets/love-"+size+".png",icon(size));
// Uma URL nova evita que o navegador reutilize o ícone da versão anterior.
const iconVersion=crypto.createHash("sha256").update(files.get("assets/icon.svg")).digest("hex").slice(0,12);
const versionIcons=text=>text.replace(/assets\/(?:icon\.svg|love-\d+\.png)(?=")/g,file=>file+"?v="+iconVersion);
files.set("manifest.webmanifest",versionIcons(files.get("manifest.webmanifest")));

// Converte as gravações CC0 para que o Safari não dependa do codec Vorbis.
const source=read("web/assets/nylon.js");
const notes=JSON.parse(source.slice(source.indexOf("{"),source.lastIndexOf("}")+1));
if(Object.keys(notes).length!==12)throw Error("Amostras de violão incompletas");
for(const pitch of Object.keys(notes)){
  const buffer=execFileSync(ffmpeg,["-v","error","-i","pipe:0","-map_metadata","-1","-ac","1","-ar","44100",
    "-codec:a","libmp3lame","-b:a","96k","-f","mp3","pipe:1"],{input:Buffer.from(notes[pitch],"base64"),windowsHide:true});
  notes[pitch]=buffer.toString("base64");
}
files.set("assets/nylon.js",source.split("\n")[0].trimEnd()+"\nconst nylonSamples="+JSON.stringify(notes)+";\n");

const template=read("dist/index.html")
  .replace("initial-scale=1","initial-scale=1,viewport-fit=cover")
  .replace("<title>Love • Violão</title>",`<title>Love • Acordes e escalas para violão</title>
<meta name="description" content="Monte acordes no violão, explore escalas e edite progressões enquanto ouve. Pratique com 12 batidas, 8 timbres, afinador e metrônomo, inclusive offline.">
<meta name="acordes-version" content="__REVISION__">
<meta name="apple-mobile-web-app-title" content="Love">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="apple-touch-icon" sizes="180x180" href="./assets/love-180.png">
<link rel="manifest" href="./manifest.webmanifest">`)
  .replace('<b class="divide"></b>',`<button id="installLove" aria-haspopup="dialog" aria-label="Instalar Love" title="Instalar Love">
        <svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>
        <span>Instalar</span></button>`)
  .replace("</main>","</main>\n"+read("mobile/install.html").replaceAll("__WINDOWS__",windows))
  .replace("</head>",'<link rel="stylesheet" href="./mobile.css">\n<script defer src="./mobile.js"></script>\n</head>');
if(!template.includes("acordes-version")||!template.includes("installLove")||!template.includes(windows))throw Error("Revise o cabeçalho do aplicativo móvel");
const html=versionIcons(template);
const worker=read("mobile/sw.js").replace("__ICON_VERSION__",iconVersion);
const hash=crypto.createHash("sha256").update(html).update(worker);
for(const [file,content] of files)hash.update(file).update(content);
const revision=hash.digest("hex").slice(0,16);
files.set("index.html",html.replace("__REVISION__",revision));
files.set("sw.js",worker.replace("__REVISION__",revision).replace("__FILES__",JSON.stringify([...files.keys()])));
for(const [file,data] of files){
  const out=path.join(destination,file);
  fs.mkdirSync(path.dirname(out),{recursive:true});
  fs.writeFileSync(out,data);
}
fs.writeFileSync(path.join(destination,".nojekyll"),"");
console.log("PWA "+revision+" em "+destination+" ("+files.size+" arquivos).");
