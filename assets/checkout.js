/* Computer Gig Lab /checkout/. Mounts Stripe Embedded Checkout when cgl-api reports CHECKOUT_MODE=embedded
   with a publishable key. Otherwise it offers the hosted checkout. */
(function(){
  var API="https://myanlehtftniumeemlhr.supabase.co/functions/v1/cgl-api";
  var root=document.documentElement.getAttribute("data-root")||"./";
  var base=new URL(root,location.href).href.replace(/\/$/,"");
  var q=new URLSearchParams(location.search);
  function store(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function tag(v){return String(v||"").toLowerCase().replace(/[^a-z0-9_-]/g,"").slice(0,80)}
  var ad=tag(q.get("ad"))||store("cgl_ad")||"";
  var r=q.get("r")||"";
  if(!/^[0-9a-f]{64}$/.test(r))r=store("cgl_r")||"";
  var from=q.get("from")==="thank-you"?"thank-you":"playbook";
  var order={action:"checkout",r:r,ad:ad,e:tag(q.get("e")),from:from,base:base};
  function call(body){return fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify(body)}).then(function(x){return x.json()})}
  function withUi(ui){var o={};for(var k in order)o[k]=order[k];o.ui=ui;return o}
  var $=function(id){return document.getElementById(id)};
  var loading=$("co-loading"),fb=$("co-fallback"),go=$("co-go"),err=$("co-err");
  if(from==="thank-you"&&r){$("co-back").href=base+"/thank-you/?r="+r;$("co-back").textContent="\u2190 Back"}
  else if(ad)$("co-back").href=base+"/playbook/?ad="+ad;
  function fallback(msg){loading.classList.add("hidden");$("co-stripe").innerHTML="";fb.classList.remove("hidden");err.textContent=msg||""}
  go.addEventListener("click",function(){
    var label=go.textContent;err.textContent="";go.disabled=true;go.textContent="Opening secure checkout...";
    call(withUi("hosted")).then(function(d){
      if(d.ok&&d.url){location.href=d.url;return}
      throw new Error(d.error||"Checkout is unavailable. Please try again.");
    }).catch(function(x){err.textContent=x.message==="Failed to fetch"?"We could not reach checkout. Please try again.":x.message;go.disabled=false;go.textContent=label});
  });
  function loadStripe(){return new Promise(function(ok,no){if(window.Stripe)return ok(window.Stripe);var s=document.createElement("script");s.src="https://js.stripe.com/endive/stripe.js";s.onload=function(){window.Stripe?ok(window.Stripe):no(new Error("stripe"))};s.onerror=no;document.head.appendChild(s)})}
  call({action:"checkout_config"}).then(function(cfg){
    if(!cfg.ok||cfg.mode!=="embedded"||!/^pk_(live|test)_/.test(cfg.publishable_key||"")){fallback();return}
    var session=call(withUi("embedded")).then(function(d){
      if(d.ok&&d.client_secret)return d.client_secret;
      throw new Error(d.error||"Checkout is unavailable. Please try again.");
    });
    session.catch(function(){});
    return loadStripe().then(function(S){
      var stripe=S(cfg.publishable_key);
      var make=stripe.createEmbeddedCheckoutPage||stripe.initEmbeddedCheckout;
      return Promise.all([session,make.call(stripe,{fetchClientSecret:function(){return session}})]);
    }).then(function(res){
      loading.classList.add("hidden");
      res[1].mount("#co-stripe");
    });
  }).catch(function(x){
    var m=x&&x.message;
    fallback(m&&m!=="Failed to fetch"&&m!=="stripe"?m:"We could not load checkout here. Please use the button above.");
  });
})();
