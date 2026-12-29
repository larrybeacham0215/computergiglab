/* Computer Gig Lab thank-you video split test events.
   Events reuse the visit endpoint. The page field carries the variant and the event:
   thank-you/ab-video, thank-you/ab-video/lead/<lead hash>, thank-you/ab-video/checkout/<lead hash>, thank-you/ab-video/play|half|complete */
(function(){
  var ab=window.CGL_AB;if(!ab)return;
  var API="https://myanlehtftniumeemlhr.supabase.co/functions/v1/cgl-api";
  function get(k){try{return localStorage.getItem(k)||""}catch(e){return ""}}
  var visitor=get("cgl_v");if(!visitor)return;
  function send(ev){
    var body=JSON.stringify({action:"visit",visitor:visitor,page:ab.tag+"/"+ev,ad:get("cgl_ad"),utm_source:get("cgl_src"),utm_campaign:get("cgl_cmp"),referrer:"",device:innerWidth<700?"mobile":"desktop"});
    try{fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:body,keepalive:true}).catch(function(){})}catch(e){}
  }
  var q=new URLSearchParams(location.search),r=q.get("r")||"";
  if(!/^[0-9a-f]{64}$/.test(r))r=get("cgl_r");
  var lead="";
  if(/^[0-9a-f]{64}$/.test(r)&&window.crypto&&crypto.subtle&&window.TextEncoder){
    crypto.subtle.digest("SHA-256",new TextEncoder().encode(r)).then(function(buf){
      lead=Array.prototype.map.call(new Uint8Array(buf),function(b){return("0"+b.toString(16)).slice(-2)}).join("").slice(0,32);
      var k="cgl_ab_link_"+ab.tag+"_"+lead;
      if(!get(k)){send("lead/"+lead);try{localStorage.setItem(k,"1")}catch(e){}}
    }).catch(function(){});
  }
  document.addEventListener("click",function(ev){
    var b=ev.target&&ev.target.closest?ev.target.closest("[data-buy]"):null;
    if(!b||b.disabled)return;
    send("checkout"+(lead?"/"+lead:""));
  },true);
  var v=document.querySelector(".o-pitch video");
  if(!v)return;
  var box=v.parentNode,ov=document.createElement("button");
  ov.type="button";ov.className="o-play";ov.setAttribute("aria-label","Play video");
  ov.innerHTML='<img src="'+v.getAttribute("poster")+'" alt=""><span class="o-playbtn"><svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span><span class="o-playtag">Watch the short video Watch the short video &middot; 1:25middot; 1:43</span>';
  box.appendChild(ov);
  v.controls=false;
  function start(){v.controls=true;if(ov.parentNode)ov.parentNode.removeChild(ov)}
  ov.addEventListener("click",function(){start();var p=v.play();if(p&&p.catch)p.catch(function(){})});
  v.addEventListener("play",start);
  v.addEventListener("error",function(){v.controls=true});
  var seen={};
  function once(ev){if(!seen[ev]){seen[ev]=1;send(ev)}}
  v.addEventListener("play",function(){once("play")});
  v.addEventListener("timeupdate",function(){if(v.duration&&v.currentTime>=v.duration/2)once("half")});
  v.addEventListener("ended",function(){once("complete")});
})();
