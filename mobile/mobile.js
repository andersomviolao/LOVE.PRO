(() => {
  // Alguns WebViews permitem usar o braço, mas não oferecem Web Audio.
  if(!window.AudioContext && window.webkitAudioContext)window.AudioContext=window.webkitAudioContext;
  if(!window.AudioContext){
    const explain=()=>toast("O áudio não está disponível neste navegador. No iPhone, abra no Safari.");
    Guitar.layer=async (_notes,_volume,_delay,done)=>{done();explain();};
    Guitar.play=async (_notes,_volume,_delay,done)=>{if(done){done();explain();}};
    document.addEventListener("click",event=>{
      if(event.target.closest?.("#runLoop,#tuner,#metronome,#previewStep")){
        event.stopImmediatePropagation();explain();
      }
    },true);
  }
  const standalone=window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const installPanel=document.getElementById("installPanel");
  const android=/Android/i.test(navigator.userAgent);
  const ios=/iPhone|iPad|iPod/i.test(navigator.userAgent)||
    (navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  function openInstall(){
    document.getElementById("installIOS").open=ios;
    document.getElementById("installAndroid").open=android;
    installPanel.showModal();
    installPanel.scrollTop=0;
  }
  const trigger=document.getElementById("installLove");
  trigger.hidden=Boolean(standalone);
  trigger.addEventListener("click",openInstall);
  document.getElementById("howToInstall").addEventListener("click",openInstall);
  installPanel.addEventListener("click",e=>{
    if(e.target!==installPanel)return;
    const r=installPanel.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)installPanel.close();
  });
  let status="Preparando acesso offline…";
  const show=text=>{
    status=text;
    const node=document.getElementById("offlineStatus");
    if(node)node.textContent=text;
  };
  document.addEventListener("click",event=>{
    if(!event.target.closest?.("#settings"))return;
    const panel=document.createElement("section");
    panel.className="appInfo";
    const text=document.createElement("p");
    text.id="offlineStatus";text.role="status";text.textContent=status;
    panel.append(text);
    if(!standalone){
      const info=document.createElement("button");
      info.textContent="Instalar Love";
      info.type="button";
      info.addEventListener("click",openInstall);
      panel.append(info);
    }
    document.getElementById("help")?.before(panel);
  });
  const unavailable="Uso offline indisponível. Confira a conexão e abra novamente.";
  if(!navigator.serviceWorker || !window.isSecureContext){show(unavailable);return;}
  const timer=setTimeout(()=>show(unavailable),20000);
  navigator.serviceWorker.register("./sw.js",{scope:"./",updateViaCache:"none"})
    .then(reg=>{
      const inspect=()=>{
        if(reg.waiting && reg.active)show("Atualização pronta. Feche e abra o aplicativo.");
      };
      reg.addEventListener("updatefound",()=>reg.installing?.addEventListener("statechange",inspect));
      return navigator.serviceWorker.ready;
    }).then(reg=>{
      clearTimeout(timer);
      show(reg.waiting?"Atualização pronta. Feche e abra o aplicativo.":"Disponível offline neste dispositivo.");
    }).catch(()=>{clearTimeout(timer);show(unavailable);});
})();
