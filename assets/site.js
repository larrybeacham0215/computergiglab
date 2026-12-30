(function(){
  var API="https://myanlehtftniumeemlhr.supabase.co/functions/v1/cgl-api";
  var root=document.documentElement.getAttribute("data-root")||"./";
  var base=new URL(root,location.href).href.replace(/\/$/,"");
  var q=new URLSearchParams(location.search);
  function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
  function sess(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){return null}}
  function tag(v){return String(v||"").toLowerCase().replace(/[^a-z0-9_-]/g,"").slice(0,80)}
  var ad=tag(q.get("ad"));
  if(ad){
    var prevAd=store("cgl_ad")||"";
    store("cgl_ad",ad);
    if(q.has("utm_source")||prevAd!==ad)store("cgl_src",tag(q.get("utm_source")));
    if(q.has("utm_medium")||prevAd!==ad)store("cgl_med",tag(q.get("utm_medium")));
    if(q.has("utm_campaign")||prevAd!==ad)store("cgl_cmp",tag(q.get("utm_campaign")));
    if(q.has("utm_content")||prevAd!==ad)store("cgl_cnt",tag(q.get("utm_content")));
  } else {
    ad=store("cgl_ad")||"";
    if(q.has("utm_source"))store("cgl_src",tag(q.get("utm_source")));
    if(q.has("utm_medium"))store("cgl_med",tag(q.get("utm_medium")));
    if(q.has("utm_campaign"))store("cgl_cmp",tag(q.get("utm_campaign")));
    if(q.has("utm_content"))store("cgl_cnt",tag(q.get("utm_content")));
  }
  var r=q.get("r")||"";
  if(/^[0-9a-f]{64}$/.test(r)) store("cgl_r",r); else r=store("cgl_r")||"";
  var e=tag(q.get("e"));
  var visitor=store("cgl_v");
  if(!visitor){visitor=(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2));store("cgl_v",visitor)}
  function call(body){return fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify(body)}).then(function(x){return x.json()})}
  var page=document.body.getAttribute("data-page")||"home";
  var attr={
    ad:ad,
    utm_source:store("cgl_src")||sess("utm_source")||"",
    utm_medium:store("cgl_med")||sess("utm_medium")||"",
    utm_campaign:store("cgl_cmp")||sess("utm_campaign")||"",
    utm_content:store("cgl_cnt")||sess("utm_content")||""
  };
  if(attr.utm_source)sess("utm_source",attr.utm_source);
  if(attr.utm_medium)sess("utm_medium",attr.utm_medium);
  if(attr.utm_campaign)sess("utm_campaign",attr.utm_campaign);
  if(attr.utm_content)sess("utm_content",attr.utm_content);
  try{call({action:"visit",visitor:visitor,page:(window.CGL_AB&&CGL_AB.tag)||page,ad:ad,utm_source:attr.utm_source,utm_medium:attr.utm_medium,utm_campaign:attr.utm_campaign,utm_content:attr.utm_content,referrer:document.referrer.split("?")[0],device:innerWidth<700?"mobile":"desktop"}).catch(function(){})}catch(x){}
  var $=function(s){return document.querySelector(s)};
  function linkOptin(t){
    try{
      var ab=window.CGL_AB;
      if(page!=="home"||!ab||!/^home\/(ab|qa|fixed)-(sticker|nosticker)$/.test(ab.tag))return Promise.resolve();
      if(!/^[0-9a-f]{64}$/.test(t)||!(window.crypto&&crypto.subtle&&window.TextEncoder))return Promise.resolve();
      return crypto.subtle.digest("SHA-256",new TextEncoder().encode(t)).then(function(buf){
        var lead=Array.prototype.map.call(new Uint8Array(buf),function(b){return("0"+b.toString(16)).slice(-2)}).join("").slice(0,32);
        return fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify({action:"visit",visitor:visitor,page:ab.tag+"/lead/"+lead,ad:ad,utm_source:attr.utm_source,utm_medium:attr.utm_medium,utm_campaign:attr.utm_campaign,utm_content:attr.utm_content,referrer:"",device:innerWidth<700?"mobile":"desktop"}),keepalive:true}).catch(function(){});
      }).catch(function(){});
    }catch(x){return Promise.resolve()}
  }
  var form=$("#optin");
  if(form) form.addEventListener("submit",function(ev){
    ev.preventDefault();
    var b=form.querySelector("button"),err=$("#optin-err"),label=b.textContent;
    err.textContent="";b.disabled=true;b.textContent="Sending your sampler...";
    call({action:"optin",first_name:form.first_name.value,email:form.email.value,website:form.website.value,ad:ad,utm_source:attr.utm_source,utm_medium:attr.utm_medium,utm_campaign:attr.utm_campaign,utm_content:attr.utm_content}).then(function(d){
      if(d.ok&&d.r){
        store("cgl_r",d.r);
        if(attr.utm_campaign)sess("utm_campaign",attr.utm_campaign);
        if(attr.utm_medium)sess("utm_medium",attr.utm_medium);
        var go=function(){location.href=base+"/thank-you/?r="+d.r};
        linkOptin(d.r).then(go,go);return;
      }
      if(d.ok&&d.existing){try{localStorage.removeItem("cgl_r")}catch(x){}location.href=base+"/thank-you/?sent=1";return}
      throw new Error(d.error||"Please try again.");
    }).catch(function(x){err.textContent=x.message==="Failed to fetch"?"We could not reach the server. Please try again.":x.message;b.disabled=false;b.textContent=label});
  });
  document.querySelectorAll("[data-buy]").forEach(function(b){
    b.addEventListener("click",function(ev){
      ev.preventDefault();
      var label=b.textContent,err=b.parentNode.querySelector(".err");
      if(err)err.textContent="";b.disabled=true;b.textContent="Opening secure checkout...";
      call({action:"checkout",r:r,ad:ad,e:e,utm_source:attr.utm_source,utm_medium:attr.utm_medium,utm_campaign:attr.utm_campaign,utm_content:attr.utm_content,from:page,base:base,ab:window.CGL_AB?CGL_AB.kind+"-"+CGL_AB.variant:""}).then(function(d){
        if(d.ok&&d.url){location.href=d.url;return}
        throw new Error(d.error||"Checkout is unavailable. Please try again.");
      }).catch(function(x){if(err)err.textContent=x.message==="Failed to fetch"?"We could not reach checkout. Please try again.":x.message;b.disabled=false;b.textContent=label});
    });
  });
  window.addEventListener("pageshow",function(ev){if(ev.persisted)location.reload()});
  if(page==="thank-you"){
    var dl=$("#sampler"),title=$("#sampler-title");
    var fb=function(){if(dl){dl.href=base+"/dl/computer-gig-lab-free-sampler.pdf";dl.setAttribute("download","")}};
    if(q.get("sent")||!r){fb()}
    else call({action:"sampler",r:r}).then(function(d){
      if(!d.ok)throw 0;
      if(dl){dl.href=d.download;dl.removeAttribute("download")}
      if(d.first_name&&title)title.textContent="Success, "+d.first_name+"! Your Free 10-Gig Sampler is on its way to your inbox.";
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
