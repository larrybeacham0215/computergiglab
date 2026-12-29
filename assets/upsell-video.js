/* Computer Gig Lab /upsell/ pitch video. Click to play with sound, like the thank-you page video. */
(function(){
  var box=document.getElementById("up-video");
  if(!box)return;
  var img=box.querySelector("img");
  var v=document.createElement("video");
  v.playsInline=true;v.preload="metadata";
  v.setAttribute("playsinline","");
  v.setAttribute("controlslist","nodownload");
  v.setAttribute("aria-label","A short video about The AI Operator Video Training");
  v.poster=box.getAttribute("data-poster");
  v.src=box.getAttribute("data-src");
  var b=document.createElement("button");
  b.type="button";b.className="up-vplay";b.setAttribute("aria-label","Play the video with sound");
  b.innerHTML='<span class="up-vplay-ic"><svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span><span class="up-vplay-tx">Watch with sound</span>';
  function start(){
    v.controls=true;v.muted=false;
    if(b.parentNode)b.parentNode.removeChild(b);
    var p=v.play();if(p&&p.catch)p.catch(function(){});
  }
  b.addEventListener("click",start);
  v.addEventListener("play",function(){v.controls=true;if(b.parentNode)b.parentNode.removeChild(b)});
  v.addEventListener("error",function(){if(img){box.innerHTML="";box.appendChild(img)}});
  box.innerHTML="";box.appendChild(v);box.appendChild(b);
  // The video names the $47 price, so hide it if a lower-priced offer is ever shown.
  var eb=document.getElementById("up-eyebrow");
  if(eb&&window.MutationObserver)new MutationObserver(function(){
    if(/Special Offer/.test(eb.textContent)){v.pause();box.classList.add("hidden")}
  }).observe(eb,{childList:true,subtree:true,characterData:true});
})();
