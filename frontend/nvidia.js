(() => {
  const api = (window.FACEMAGIC_API_URL || "").replace(/\/$/, "");
  const $ = id => document.getElementById(id);
  const token = () => sessionStorage.getItem("facemagic_session_token") || "";
  const videoInput = $("recordedVideo");
  const status = $("recordedVideoStatus");
  const processButton = $("processRecordedVideo");
  const resultVideo = $("nvidiaEyeContactResult");
  const downloadLink = $("nvidiaEyeContactDownload");
  let resultUrl = null;
  ["prepareLiveSwap", "activateLiveSwap", "stopLiveSwap"].forEach(id => { const b=$(id); if(b)b.disabled=true; });
  const liveStatus=$("liveSwapStatus");
  if(liveStatus)liveStatus.textContent="NVIDIA Maxine Eye Contact corrige o olhar em arquivos MP4; não faz troca de identidade facial ao vivo.";
  processButton?.addEventListener("click",async()=>{
    const video=videoInput?.files?.[0];
    if(!video){if(status)status.textContent="Selecione um vídeo MP4 H.264.";return;}
    if(video.type!=="video/mp4"||!video.name.toLowerCase().endsWith(".mp4")){if(status)status.textContent="Formato incompatível. A NVIDIA aceita MP4 H.264. WebM e MOV não são aceitos nesta rota.";return;}
    if(video.size<=0||video.size>100*1024*1024){if(status)status.textContent="O arquivo deve ter até 100 MiB.";return;}
    if(!token()){if(status)status.textContent="Entre em uma conta aprovada para processar o vídeo.";return;}
    processButton.disabled=true;if(status)status.textContent="Enviando MP4 para NVIDIA Maxine Eye Contact. O processamento pode levar alguns minutos…";
    try{
      const form=new FormData();form.append("video",video);
      const response=await fetch(api+"/api/engine/eye-contact",{method:"POST",headers:{Authorization:"Bearer "+token()},body:form});
      if(!response.ok){const data=await response.json().catch(()=>({}));throw new Error(data.detail||"A NVIDIA não conseguiu processar este vídeo.");}
      const blob=await response.blob();if(!blob.size)throw new Error("A NVIDIA retornou um arquivo vazio.");
      if(resultUrl)URL.revokeObjectURL(resultUrl);resultUrl=URL.createObjectURL(blob);
      if(resultVideo){resultVideo.src=resultUrl;resultVideo.hidden=false;}
      if(downloadLink){downloadLink.href=resultUrl;downloadLink.download="facemagic-nvidia-eye-contact.mp4";downloadLink.hidden=false;}
      if(status)status.textContent="Processamento NVIDIA concluído. O vídeo corrigido está pronto para assistir ou baixar.";
    }catch(error){if(status)status.textContent=error.message||"Falha ao processar o vídeo na NVIDIA.";}
    finally{processButton.disabled=false;}
  });
  videoInput?.addEventListener("change",()=>{
    const file=videoInput.files?.[0];if(!file)return;
    if(file.type!=="video/mp4"||!file.name.toLowerCase().endsWith(".mp4")){if(status)status.textContent="Selecione MP4 H.264. A NVIDIA Eye Contact não aceita WebM ou MOV.";}
    else if(file.size>100*1024*1024){if(status)status.textContent="O arquivo ultrapassa o limite de 100 MiB da NVIDIA.";}
    else if(status)status.textContent="MP4 selecionado. Pronto para enviar à NVIDIA Maxine.";
  });
  window.addEventListener("beforeunload",()=>{if(resultUrl)URL.revokeObjectURL(resultUrl);});
})();
