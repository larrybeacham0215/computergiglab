/* Computer Gig Lab offer pages (/thank-you/ and /playbook/).
   VIDEO: put the MP4 path (relative to the site root) or a full https URL in VIDEO_SRC below.
   Example: var VIDEO_SRC = "assets/playbook-video.mp4";
   Leave it empty to show the poster image. Both pages use this one setting. */
var VIDEO_SRC = "";
(function(){
  var root=document.documentElement.getAttribute("data-root")||"./";
  var base=new URL(root,location.href).href.replace(/\/$/,"");
  document.querySelectorAll("[data-video]").forEach(function(box){
    var src=(box.getAttribute("data-video-src")||VIDEO_SRC||"").trim();
    if(!src)return;
    var v=document.createElement("video");
    v.controls=true;v.playsInline=true;v.preload="metadata";
    v.setAttribute("playsinline","");
    v.setAttribute("controlslist","nodownload");
    var poster=box.getAttribute("data-video-poster");
    if(poster)v.poster=poster;
    v.src=/^(https?:)?\/\//.test(src)?src:base+"/"+src.replace(/^\.?\//,"");
    var img=box.querySelector("img");
    v.addEventListener("error",function(){if(img){box.innerHTML="";box.appendChild(img)}});
    box.innerHTML="";box.appendChild(v);
  });
  var note=document.getElementById("sampler-note"),spam=document.getElementById("o-spam");
  if(note&&spam){
    var sync=function(){spam.classList.toggle("hidden",/Download it now/.test(note.textContent))};
    new MutationObserver(sync).observe(note,{childList:true,characterData:true,subtree:true});sync();
  }
})();
