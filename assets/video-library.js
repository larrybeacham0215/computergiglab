(function(){
  var API="https://myanlehtftniumeemlhr.supabase.co/functions/v1/cgl-api";
  var root=document.documentElement.getAttribute("data-root")||"./";
  var base=new URL(root,location.href).href.replace(/\/$/,"");
  var $=function(id){return document.getElementById(id)};
  var t=new URLSearchParams(location.search).get("t")||"";
  function show(id){["vl-loading","vl-main","vl-missing"].forEach(function(i){$(i).classList.toggle("hidden",i!==id)})}
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
  function dur(s){return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
  var PLAY='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
  var CLOCK='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  function play(v,card){
    document.querySelectorAll(".vl-card.on").forEach(function(c){c.classList.remove("on")});
    card.classList.add("on");
    var vid=$("vl-video");vid.src=v.video;if(v.poster)vid.poster=v.poster;
    $("vl-now").textContent=v.title;$("vl-now-sum").textContent=v.summary+" Pairs with gig "+v.gig+" in your playbook.";
    $("vl-stage").classList.remove("hidden");$("vl-stage").scrollIntoView({behavior:"smooth",block:"start"});
    vid.play().catch(function(){});
  }
  if(!/^[0-9a-f]{64}$/.test(t)){show("vl-missing");return}
  fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify({action:"library",t:t})}).then(function(x){return x.json()}).then(function(d){
    if(!d.ok){show("vl-missing");return}
    var list=d.videos||[],ready=list.filter(function(v){return v.status==="ready"}).length;
    if(d.first_name){$("vl-title").textContent=d.first_name+", here are your ";var em=el("em","","walkthroughs");$("vl-title").appendChild(em)}
    $("vl-count").textContent=ready===list.length?list.length+" walkthroughs":ready+" of "+list.length+" walkthroughs ready";
    if(d.playbook){$("vl-book").href=base+"/access/?t="+d.playbook;$("vl-book").classList.remove("hidden")}
    if(ready<list.length){
      var n=$("vl-note");n.innerHTML="";var w=el("div");
      w.appendChild(el("strong","",ready?"More walkthroughs are on the way. ":"Your walkthroughs are being finished. "));
      w.appendChild(document.createTextNode("Each video appears here as soon as it's ready, and this same link keeps working. If you'd rather not wait, email hello@computergiglab.com and we'll refund you."));
      n.appendChild(w);n.classList.remove("hidden");
    }
    var g=$("vl-grid");
    list.forEach(function(v){
      var on=v.status==="ready";
      var card=el(on?"button":"div","vl-card");if(on)card.type="button";
      var th=el("div","vl-thumb");
      if(v.poster){var im=el("img");im.src=v.poster;im.alt="";im.loading="lazy";th.appendChild(im)}
      th.appendChild(el("span","vl-n",String(v.slot).padStart(2,"0")));
      var ic=el("span","vl-ic");ic.innerHTML=on?PLAY:CLOCK;th.appendChild(ic);
      th.appendChild(el("span","vl-tag",on?(v.duration?dur(v.duration):"Watch"):v.status==="processing"?"Processing":"Coming Soon"));
      var info=el("div","vl-info");
      info.appendChild(el("h3","",v.title));info.appendChild(el("p","",v.summary));info.appendChild(el("span","vl-gig","Playbook gig "+v.gig));
      card.appendChild(th);card.appendChild(info);
      if(on)card.addEventListener("click",function(){play(v,card)});
      g.appendChild(card);
    });
    show("vl-main");
  }).catch(function(){show("vl-missing")});
})();
