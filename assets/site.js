(function(){
  var API="https://myanlehtftniumeemlhr.supabase.co/functions/v1/cgl-api";
  var root=document.documentElement.getAttribute("data-root")||"./";
  var base=new URL(root,location.href).href.replace(/\/$/,"");
  var q=new URLSearchParams(location.search);
  function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
  function tag(v){return String(v||"").toLowerCase().replace(/[^a-z0-9_-]/g,"").slice(0,80)}
  var ad=tag(q.get("ad"));
  if(ad){var prevAd=store("cgl_ad")||"";store("cgl_ad",ad);if(q.has("utm_source")||prevAd!==ad)store("cgl_src",tag(q.get("utm_source")));if(q.has("utm_campaign")||prevAd!==ad)store("cgl_cmp",tag(q.get("utm_campaign")))}
  else ad=store("cgl_ad")||"";
  var r=q.get("r")||"";
  if(/^[0-9a-f]{64}$/.test(r)) store("cgl_r",r); else r=store("cgl_r")||"";
  var e=tag(q.get("e"));
  var visitor=store("cgl_v");
  if(!visitor){visitor=(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2));store("cgl_v",visitor)}
  function call(body){return fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify(body)}).then(function(x){return x.json()})}
  var page=document.body.getAttribute("data-page")||"home";
  var attr={ad:ad,utm_source:store("cgl_src")||"",utm_campaign:store("cgl_cmp")||""};
  try{call({action:"visit",visitor:visitor,page:(window.CGL_AB&&CGL_AB.tag)||page,ad:ad,utm_source:attr.utm_source,utm_campaign:attr.utm_campaign,referrer:document.referrer.split("?")[0],device:innerWidth<700?"mobile":"desktop"}).catch(function(){})}catch(x){}
  var $=function(s){return document.querySelector(s)};
  /* Opt-in sticker split test: link a new signup to this visitor so the lead counts for the variant.
     Records <variant tag>/lead/<first 32 hex of sha256(lead token)> in cgl_visits, same as the thank-you test. */
  function linkOptin(t){
    try{
      var ab=window.CGL_AB;
      if(page!=="home"||!ab||!/^home\/(ab|qa|fixed)-(sticker|nosticker)$/.test(ab.tag))return Promise.resolve();
      if(!/^[0-9a-f]{64}$/.test(t)||!(window.crypto&&crypto.subtle&&window.TextEncoder))return Promise.resolve();
      return crypto.subtle.digest("SHA-256",new TextEncoder().encode(t)).then(function(buf){
        var lead=Array.prototype.map.call(new Uint8Array(buf),function(b){return("0"+b.toString(16)).slice(-2)}).join("").slice(0,32);
        return fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify({action:"visit",visitor:visitor,page:ab.tag+"/lead/"+lead,ad:ad,utm_source:attr.utm_source,utm_campaign:attr.utm_campaign,referrer:"",device:innerWidth<700?"mobile":"desktop"}),keepalive:true}).catch(function(){});
      }).catch(function(){});
    }catch(x){return Promise.resolve()}
  }
  var form=$("#optin");
  if(form) form.addEventListener("submit",function(ev){
    ev.preventDefault();
    var b=form.querySelector("button"),err=$("#optin-err"),label=b.textContent;
    err.textContent="";b.disabled=true;b.textContent="Sending your sampler...";
    call({action:"optin",first_name:form.first_name.value,email:form.email.value,website:form.website.value,ad:ad,utm_source:attr.utm_source,utm_campaign:attr.utm_campaign}).then(function(d){
      if(d.ok&&d.r){store("cgl_r",d.r);var go=function(){location.href=base+"/thank-you/?r="+d.r};linkOptin(d.r).then(go,go);return}
      if(d.ok&&d.existing){try{localStorage.removeItem("cgl_r")}catch(x){}location.href=base+"/thank-you/?sent=1";return}
      throw new Error(d.error||"Please try again.");
    }).catch(function(x){err.textContent=x.message==="Failed to fetch"?"We could not reach the server. Please try again.":x.message;b.disabled=false;b.textContent=label});
  });
  document.querySelectorAll("[data-buy]").forEach(function(b){
    b.addEventListener("click",function(ev){
      ev.preventDefault();
      var label=b.textContent,err=b.parentNode.querySelector(".err");
      if(err)err.textContent="";b.disabled=true;b.textContent="Opening secure checkout...";
      call({action:"checkout",r:r,ad:ad,e:e,from:page,base:base,ab:window.CGL_AB?CGL_AB.kind+"-"+CGL_AB.variant:""}).then(function(d){
        if(d.ok&&d.url){location.href=d.url;return}
        throw new Error(d.error||"Checkout is unavailable. Please try again.");
      }).catch(function(x){if(err)err.textContent=x.message==="Failed to fetch"?"We could not reach checkout. Please try again.":x.message;b.disabled=false;b.textContent=label});
    });
  });
  window.addEventListener("pageshow",function(ev){if(ev.persisted)location.reload()});
  if(page==="thank-you"){
    var dl=$("#sampler"),note=$("#sampler-note"),title=$("#sampler-title");
    var fb=function(){dl.href=base+"/dl/computer-gig-lab-free-sampler.pdf";dl.setAttribute("download","");dl.classList.remove("hidden");title.textContent="Your free sampler is ready";note.textContent="Download it now and save a copy."};
    if(q.get("sent")||!r){fb()}
    else call({action:"sampler",r:r}).then(function(d){
      if(!d.ok)throw 0;
      dl.href=d.download;
      if(d.first_name)title.textContent=d.first_name+", your sampler is ready";
      note.textContent=d.emailed?"We also emailed you a copy.":"Download it now and save a copy.";
    }).catch(fb);
  }
  if(page==="access"){
    var t=q.get("t")||"",sid=q.get("session_id")||"",pi=q.get("payment_intent")||"",pis=q.get("payment_intent_client_secret")||"",tries=0;
    function show(id){["loading","ready","missing"].forEach(function(i){$("#"+i).classList.toggle("hidden",i!==id)})}
    function load(){
      call({action:"access",t:t,session_id:sid,payment_intent:pi,client_secret:pis}).then(function(d){
        if(d.ok){
          try{sessionStorage.removeItem("cgl_pi")}catch(x){}
          history.replaceState(null,"",location.pathname+"?t="+d.token);
          $("#dl").href=d.download;$("#view").href=d.view;
          $("#who").textContent="A copy of this link was sent to "+d.email+".";
          show("ready");return;
        }
        if(d.state==="pending"&&tries++<8){setTimeout(load,2500);return}
        if(d.state==="unpaid"&&pi){location.replace(base+"/checkout/");return}
        show("missing");
      }).catch(function(){show("missing")});
    }
    if(t||sid||(pi&&pis))load();else show("missing");
  }
  if(page==="unsubscribe"){
    var u=q.get("u")||"",ub=$("#unsub");
    if(!u){ub.classList.add("hidden");$("#unsub-msg").textContent="Please use the unsubscribe link at the bottom of any Computer Gig Lab email."}
    ub.addEventListener("click",function(){
      ub.disabled=true;
      call({action:"unsubscribe",u:u}).then(function(d){
        if(!d.ok)throw 0;
        $("#unsub-title").textContent="You are unsubscribed";
        $("#unsub-msg").textContent="You will not receive any more Computer Gig Lab emails.";
        ub.classList.add("hidden");
      }).catch(function(){$("#unsub-err").textContent="We could not process that link. Please try again or email hello@computergiglab.com.";ub.disabled=false});
    });
  }
})();
