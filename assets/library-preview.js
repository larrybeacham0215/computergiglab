/* Computer Gig Lab locked video library preview. */
(function(){
  var root=document.documentElement.getAttribute("data-root")||"./";
  var base=new URL(root,location.href).href.replace(/\/$/,"");
  var A=base+"/assets/library/";
  var CATALOG=[{"slot":1,"gig":1,"title":"Review Response Desk for Cafes","duration":187,"chapters":13,"kit":true},{"slot":2,"gig":2,"title":"Google Profile Posting Service for Local Shops","duration":149,"chapters":13,"kit":true},{"slot":3,"gig":3,"title":"Menu Board and Description Desk for Restaurants","duration":126,"chapters":12,"kit":true},{"slot":4,"gig":4,"title":"Missed-Call Text-Back Desk for Contractors and Salons","duration":122,"chapters":12,"kit":true},{"slot":5,"gig":5,"title":"Appointment Reminder and Confirmation Desk","duration":141,"chapters":13,"kit":true},{"slot":6,"gig":6,"title":"Website FAQ and Front-Desk Answer Service","duration":109,"chapters":11,"kit":true},{"slot":7,"gig":10,"title":"Estimate Follow-Up Desk for Contractors","duration":112,"chapters":12,"kit":true},{"slot":8,"gig":11,"title":"Before-and-After Social Posting Service","duration":131,"chapters":14,"kit":true},{"slot":9,"gig":12,"title":"Window Sign and Flyer Production Desk","duration":126,"chapters":13,"kit":true},{"slot":10,"gig":15,"title":"New Customer Welcome and Referral Desk","duration":98,"chapters":12,"kit":true},{"slot":11,"gig":19,"title":"Listing Description Desk for Local Realtors","duration":104,"chapters":12,"kit":true},{"slot":12,"gig":20,"title":"Salon Rebooking and Fill-the-Chair Desk","duration":88,"chapters":11,"kit":true},{"slot":13,"gig":22,"title":"Daily Specials Publishing Desk for Restaurants","duration":96,"chapters":11,"kit":true},{"slot":14,"gig":26,"title":"Short-Form Content Engine for Local Brands","duration":129,"chapters":14,"kit":true},{"slot":15,"gig":52,"title":"Meeting-to-Action Operations Service","duration":102,"chapters":12,"kit":true},{"slot":16,"gig":54,"title":"SOP and Knowledge-Base Operations Service","duration":109,"chapters":13,"kit":true},{"slot":17,"gig":56,"title":"Invoice Follow-Up Operations Service","duration":103,"chapters":11,"kit":true},{"slot":18,"gig":57,"title":"Spreadsheet Data-Cleaning Operations Service","duration":121,"chapters":14,"kit":true},{"slot":19,"gig":61,"title":"Intake Form Operations Service","duration":89,"chapters":11,"kit":true},{"slot":20,"gig":66,"title":"Proposal Production Operations Service","duration":101,"chapters":13,"kit":true},{"slot":21,"gig":7,"title":"Seasonal Promo Calendar Operations for Local Shops","duration":139,"chapters":12,"kit":true},{"slot":22,"gig":8,"title":"Hiring Inbox and Interview Coordination Desk","duration":148,"chapters":12,"kit":true},{"slot":23,"gig":9,"title":"Staff Training One-Pager Operations","duration":146,"chapters":12,"kit":true},{"slot":24,"gig":13,"title":"Loyalty Offer Operations for Repeat-Customer Shops","duration":148,"chapters":12,"kit":true},{"slot":25,"gig":14,"title":"Complaint Recovery Coaching Desk for Front-Line Teams","duration":148,"chapters":13,"kit":true}];
  var LOCK='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 0 1 6 0v3H9zm3 4a1.6 1.6 0 0 1 .8 3v1.5h-1.6V17a1.6 1.6 0 0 1 .8-3z"/></svg>';
  var PLAY='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
  function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
  function dur(s){s=Math.round(s||0);var m=Math.floor(s/60),r=s%60;return m+":"+(r<10?"0":"")+r}
  function pad(n){return(n<10?"0":"")+n}
  function grid(box,list,opts){
    opts=opts||{};box.innerHTML="";
    (list&&list.length?list:CATALOG).forEach(function(v){
      var card=el(opts.href?"a":"button","lk-card"+(opts.open?" open":""));
      if(opts.href)card.href=opts.href;else card.type="button";
      card.setAttribute("aria-label",v.title+(opts.open?". Open in your video library":". Locked"));
      var th=el("div","lk-thumb");
      if(v.slot<=25){var im=el("img");im.src=A+pad(v.slot)+".webp?v=1";im.alt="";im.width=640;im.height=360;im.loading="lazy";im.decoding="async";th.appendChild(im)}
      else{th.appendChild(el("span","lk-ph",pad(v.slot)))}
      var badge=el("span","lk-badge");badge.innerHTML=opts.open?PLAY:LOCK;th.appendChild(badge);
      if(v.duration)th.appendChild(el("span","lk-dur",dur(v.duration)));
      var body=el("div","lk-body");
      body.appendChild(el("strong","lk-title",v.title));
      var meta=el("div","lk-meta");
      if(v.chapters)meta.appendChild(el("span","lk-ch",v.chapters+" chapters"));
      if(v.kit!==false)meta.appendChild(el("span","lk-kit","Gig Kit included"));
      body.appendChild(meta);
      card.appendChild(th);card.appendChild(body);
      if(!opts.href&&opts.onClick)card.addEventListener("click",function(){opts.onClick(v)});
      box.appendChild(card);
    });
  }
  function player(box,opts){
    opts=opts||{};box.innerHTML="";box.classList.add("lk-player");
    var v=el("video");v.preload="none";v.playsInline=true;v.setAttribute("playsinline","");v.poster=A+"preview.webp?v=1";
    var s=el("source");s.src=A+"preview.mp4?v=1";s.type="video/mp4";v.appendChild(s);
    var ov=el("button","lk-ov");ov.type="button";ov.setAttribute("aria-label","Play the free preview");
    ov.innerHTML='<img src="'+A+'preview.webp?v=1" alt="" width="1280" height="720" loading="lazy"><span class="lk-play">'+PLAY+'</span><span class="lk-ptag">Free preview &middot; 0:45</span>';
    var end=el("div","lk-end hidden");
    end.appendChild(el("span","lk-endk","End of the free preview"));
    end.appendChild(el("strong","",opts.endTitle||"Keep watching with the full video training"));
    if(opts.endLabel){
      var go=el(opts.endHref?"a":"button","btn lk-endgo",opts.endLabel);
      if(opts.endHref)go.href=opts.endHref;else{go.type="button";go.addEventListener("click",opts.onEnd)}
      end.appendChild(go);
    }
    var again=el("button","lk-again","Watch the preview again");again.type="button";
    again.addEventListener("click",function(){end.classList.add("hidden");v.controls=true;v.currentTime=0;v.play()});
    end.appendChild(again);
    box.appendChild(v);box.appendChild(ov);box.appendChild(end);
    function start(){v.controls=true;ov.classList.add("hidden")}
    ov.addEventListener("click",function(){start();var p=v.play();if(p&&p.catch)p.catch(function(){})});
    v.addEventListener("play",function(){start();end.classList.add("hidden");document.querySelectorAll("video").forEach(function(o){if(o!==v&&!o.paused)o.pause()})});
    v.addEventListener("ended",function(){v.controls=false;end.classList.remove("hidden")});
    return v;
  }
  window.CGL_LIB={grid:grid,player:player,base:base,catalog:CATALOG,lock:LOCK};
  var ty=document.getElementById("lk-ty");
  if(ty){
    var q=new URLSearchParams(location.search),r=q.get("r")||"";
    try{if(!/^[0-9a-f]{64}$/.test(r))r=localStorage.getItem("cgl_r")||""}catch(e){}
    var qs=new URLSearchParams();
    if(/^[0-9a-f]{64}$/.test(r))qs.set("r",r);
    var ad=(q.get("ad")||"").toLowerCase().replace(/[^a-z0-9_-]/g,"");if(ad)qs.set("ad",ad);
    var href=base+"/playbook/"+(qs.toString()?"?"+qs.toString():"");
    ty.querySelectorAll("[data-lk-cta]").forEach(function(a){a.href=href});
    player(document.getElementById("lk-ty-player"),{endTitle:"Get the playbook first, then add the video training",endLabel:"See the Full Playbook",endHref:href});
    grid(document.getElementById("lk-ty-grid"),CATALOG,{onClick:function(){var c=document.getElementById("lk-ty-cta");c.scrollIntoView({behavior:"smooth",block:"center"});c.focus({preventScroll:true})}});
  }
})();
