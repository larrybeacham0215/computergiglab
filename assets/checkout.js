/* Computer Gig Lab /checkout/. Custom checkout with the Stripe Payment Element when cgl-api reports
   CHECKOUT_MODE=custom with a publishable key. Otherwise it offers the hosted checkout. */
(function(){
  var API="https://myanlehtftniumeemlhr.supabase.co/functions/v1/cgl-api";
  var root=document.documentElement.getAttribute("data-root")||"./";
  var base=new URL(root,location.href).href.replace(/\/$/,"");
  var q=new URLSearchParams(location.search);
  try{if(location.search)sessionStorage.setItem("cgl_co_q",location.search);else q=new URLSearchParams(sessionStorage.getItem("cgl_co_q")||"")}catch(x){}
  function store(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function sess(k,v){try{if(v===undefined)return sessionStorage.getItem(k);if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,v)}catch(e){return null}}
  function tag(v){return String(v||"").toLowerCase().replace(/[^a-z0-9_-]/g,"").slice(0,80)}
  var ad=tag(q.get("ad"))||store("cgl_ad")||"";
  var r=q.get("r")||"";
  if(!/^[0-9a-f]{64}$/.test(r))r=store("cgl_r")||"";
  var from=q.get("from")==="thank-you"?"thank-you":"playbook";
  var eRaw=q.get("e")||"";
  var EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var eEmail=EMAIL.test(eRaw)?eRaw:"";
  var ab=tag(q.get("ab"));
  if(!ab&&from==="thank-you"){var s=store("cgl_ab_ty");if(s==="video"||s==="novideo")ab="ab-"+s}
  var utm_source=tag(q.get("utm_source"))||store("cgl_src")||sess("utm_source")||"";
  var utm_medium=tag(q.get("utm_medium"))||store("cgl_med")||sess("utm_medium")||"";
  var utm_campaign=tag(q.get("utm_campaign"))||store("cgl_cmp")||sess("utm_campaign")||"";
  var utm_content=tag(q.get("utm_content"))||store("cgl_cnt")||sess("utm_content")||"";
  var order={r:r,ad:ad,e:eEmail?"":tag(eRaw),utm_source:utm_source,utm_medium:utm_medium,utm_campaign:utm_campaign,utm_content:utm_content,from:from,ab:ab,base:base};
  var lt=q.get("lt")||"";
  if(lt)order.lt=lt;
  function call(body){return fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify(body)}).then(function(x){return x.json()})}
  function withOrder(o){var x={};for(var k in order)x[k]=order[k];for(var j in o)x[j]=o[j];return x}
  var $=function(id){return document.getElementById(id)};
  var loading=$("co-loading"),form=$("co-form"),fb=$("co-fallback"),go=$("co-go"),err=$("co-err"),btn=$("co-submit"),label=$("co-label");
  var nameIn=$("co-name"),emailIn=$("co-email");
  var LABEL=label.textContent;
  var back=$("co-back");
  if(from==="thank-you"&&r){back.href=base+"/thank-you/?r="+r;back.innerHTML="&larr; Back"}
  else if(r||ad){var bq=new URLSearchParams();if(r)bq.set("r",r);if(ad)bq.set("ad",ad);back.href=base+"/playbook/?"+bq.toString()}
  function netMsg(x,d){var m=x&&x.message;return !m||m==="Failed to fetch"||m==="stripe"||m==="Load failed"?d:m}

  function fallback(msg){if(lt){go.style.display="none";msg=msg&&msg.indexOf("test checkout")>=0?msg:"This test checkout could not load. Please reload the page."}loading.classList.add("hidden");form.classList.add("hidden");fb.classList.remove("hidden");if(msg)$("co-fb-msg").textContent=msg}
  go.addEventListener("click",function(){
    var l=go.textContent,fe=$("co-fb-err");fe.textContent="";go.disabled=true;go.textContent="Opening secure checkout...";
    call(withOrder({action:"checkout",ui:"hosted"})).then(function(d){
      if(d.ok&&d.url){location.href=d.url;return}
      throw new Error(d.error||"Checkout is unavailable. Please try again.");
    }).catch(function(x){fe.textContent=netMsg(x,"We could not reach checkout. Please try again.");go.disabled=false;go.textContent=l});
  });
  function loadStripe(){return new Promise(function(ok,no){if(window.Stripe)return ok(window.Stripe);var s=document.createElement("script");s.src="https://js.stripe.com/endive/stripe.js";s.onload=function(){window.Stripe?ok(window.Stripe):no(new Error("stripe"))};s.onerror=no;document.head.appendChild(s)})}
  function money(c,cur){try{return new Intl.NumberFormat("en-US",{style:"currency",currency:(cur||"usd").toUpperCase()}).format(c/100)}catch(e){return "$"+(c/100).toFixed(2)}}

  function fieldErr(input,msg){$(input.id+"-err").textContent=msg||"";if(msg)input.setAttribute("aria-invalid","true");else input.removeAttribute("aria-invalid")}
  [nameIn,emailIn].forEach(function(i){i.addEventListener("input",function(){fieldErr(i,"");err.textContent=""})});
  function validate(){
    var n=nameIn.value.trim(),m=emailIn.value.trim(),first=null;
    fieldErr(nameIn,n?"":"Please enter your name.");if(!n)first=nameIn;
    fieldErr(emailIn,EMAIL.test(m)?"":"Please enter a valid email address.");if(!EMAIL.test(m)&&!first)first=emailIn;
    if(first){first.focus();return null}
    return {name:n,email:m.toLowerCase()};
  }

  var stripe,elements,intent,busy=false,done=false;
  function setBusy(on,text){busy=on;btn.disabled=on;btn.classList.toggle("busy",on);label.textContent=on?(text||"Processing your order..."):LABEL;nameIn.readOnly=on;emailIn.readOnly=on}
  function accessUrl(){return base+(intent.upsell?"/upsell/":"/access/")+"?payment_intent="+encodeURIComponent(intent.payment_intent)+"&payment_intent_client_secret="+encodeURIComponent(intent.client_secret)}
  function finish(){done=true;setBusy(true,intent.upsell?"Order confirmed...":"Opening your playbook...");location.replace(accessUrl())}
  function fail(msg){if(done)return;setBusy(false);err.textContent=msg||"We could not complete your payment. Please try again."}
  function prepare(who,wallet){
    return call({action:"prepare_intent",client_secret:intent.client_secret,name:who.name,email:who.email,wallet:!!wallet}).then(function(d){
      if(d.ok)return d;
      if(d.state==="expired")sess("cgl_pi",null);
      if(d.field==="email")fieldErr(emailIn,d.error);
      if(d.field==="name")fieldErr(nameIn,d.error);
      throw new Error(d.error||"We could not start your payment. Please try again.");
    });
  }
  function confirm(extra){
    var params={return_url:base+(intent.upsell?"/upsell/":"/access/")};
    if(extra)params.payment_method_data={billing_details:extra};
    return stripe.confirmPayment({elements:elements,confirmParams:params,redirect:"if_required"}).then(function(res){
      if(res.error){
        var pi=res.error.payment_intent;
        if(pi&&(pi.status==="succeeded"||pi.status==="processing"))return finish();
        var t=res.error.type;
        return fail(t==="card_error"||t==="validation_error"?res.error.message:"We could not complete your payment. Please check your details and try again.");
      }
      var st=res.paymentIntent&&res.paymentIntent.status;
      if(st==="succeeded"||st==="processing"||st==="requires_capture")return finish();
      fail("Your payment was not completed. Please try again.");
    });
  }
  form.addEventListener("submit",function(ev){
    ev.preventDefault();
    if(busy||done||!elements)return;
    err.textContent="";
    var who=validate();if(!who)return;
    setBusy(true);
    elements.submit().then(function(s){
      if(s.error){setBusy(false);if(s.error.type!=="validation_error")err.textContent=s.error.message||"Please check your payment details.";return}
      return prepare(who,false).then(function(d){if(d.paid)return finish();return confirm({name:who.name,email:who.email})});
    }).catch(function(x){fail(netMsg(x,"We could not reach checkout. Please check your connection and try again."))});
  });

  var appearance={theme:"stripe",variables:{
    fontFamily:"Inter, system-ui, -apple-system, sans-serif",fontSizeBase:"16px",colorPrimary:"#145a55",colorBackground:"#ffffff",
    colorText:"#0d1b2e",colorTextSecondary:"#5d6878",colorTextPlaceholder:"#94a0b2",colorDanger:"#b3261e",iconColor:"#5d6878",
    borderRadius:"10px",spacingUnit:"4px",gridRowSpacing:"12px",gridColumnSpacing:"12px",
    labelColorText:"#334155",labelFontSize:"13.5px",labelFontWeight:"600",labelSpacing:"6px",
    inputColorBorder:"#cfd7e3",inputBoxShadow:"none",inputFocusColorBorder:"#145a55",inputFocusBoxShadow:"0 0 0 3px rgba(20,90,85,.16)",
    focusBoxShadow:"0 0 0 3px rgba(20,90,85,.16)",focusOutline:"none",buttonExpressCheckoutBorderRadius:"12px"
  },rules:{
    ".Input":{padding:"11px 13px",border:"1px solid #cfd7e3",boxShadow:"none"},
    ".Input:hover":{borderColor:"#a9b6c8"},
    ".Input:focus":{borderColor:"#145a55",boxShadow:"0 0 0 3px rgba(20,90,85,.16)"},
    ".Input--invalid":{borderColor:"#b3261e",boxShadow:"0 0 0 3px rgba(179,38,30,.1)"},
    ".Label":{fontWeight:"600"},
    ".Error":{fontSize:"13px"}
  }};
  if(innerWidth>900&&innerHeight<=780){appearance.variables.gridRowSpacing="8px";appearance.variables.labelSpacing="4px";appearance.rules[".Input"].padding="9px 13px"}
  if(innerWidth<=900){appearance.variables.gridRowSpacing="8px";appearance.variables.labelSpacing="3px";appearance.variables.labelFontSize="13px";appearance.rules[".Input"].padding="8px 12px"}

  function mount(cfg,d){
    intent=d;
    sess("cgl_pi",d.client_secret);
    var consent=$("co-consent");if(consent)consent.classList.toggle("hidden",!d.upsell);
    elements=stripe.elements({clientSecret:d.client_secret,appearance:appearance,loader:"never",locale:"en",
      fonts:[{cssSrc:"https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"}]});
    var pay=elements.create("payment",{
      layout:{type:"tabs",defaultCollapsed:false},
      wallets:{applePay:"never",googlePay:"never",link:"never"},
      fields:{billingDetails:{name:"never",email:"never"}},
      defaultValues:{billingDetails:{address:{country:"US"}}},
      terms:{card:"never",applePay:"never",googlePay:"never"}
    });
    var shown=false;
    function show(){if(shown)return;shown=true;loading.classList.add("hidden");form.classList.remove("co-pending");btn.disabled=false}
    pay.on("ready",show);
    pay.on("loaderror",function(){if(!shown){shown=true;fallback("We could not load checkout here. Continue to our secure payment page to finish your order.")}});
    pay.on("change",function(ev){if(ev.complete)err.textContent=""});
    pay.mount("#co-stripe");
    setTimeout(function(){if(!shown){shown=true;fallback("Checkout is taking longer than expected. Continue to our secure payment page to finish your order.")}},20000);
    try{
      var wrap=$("co-express-wrap");
      var ex=elements.create("expressCheckout",{
        emailRequired:true,buttonHeight:48,buttonType:{applePay:"plain",googlePay:"plain"},
        paymentMethods:{applePay:"auto",googlePay:"auto",link:"never",amazonPay:"never",paypal:"never",klarna:"never"},
        business:{name:"Computer Gig Lab"},
        lineItems:[{name:"The AI Operator Playbook",amount:d.amount}],
        layout:{maxColumns:2,maxRows:1}
      });
      ex.on("availablepaymentmethodschange",function(ev){
        var pm=ev.paymentMethods||{},any=Object.keys(pm).some(function(k){return pm[k]&&pm[k].available});
        wrap.classList.toggle("co-off",!any);
      });
      ex.on("confirm",function(ev){
        if(busy||done){ev.paymentFailed({reason:"fail"});return}
        var bd=ev.billingDetails||{};
        var who={name:(nameIn.value.trim()||bd.name||"").trim(),email:(EMAIL.test(emailIn.value.trim())?emailIn.value.trim():(bd.email||"")).toLowerCase()};
        if(!EMAIL.test(who.email)){ev.paymentFailed({reason:"fail"});fail("Please enter your email address and try again.");return}
        err.textContent="";setBusy(true);
        prepare(who,true).then(function(p){if(p.paid)return finish();return confirm(null)})
          .catch(function(x){ev.paymentFailed({reason:"fail"});fail(netMsg(x,"We could not reach checkout. Please try again."))});
      });
      ex.mount("#co-express");
    }catch(x){}
  }

  var stripeReady=loadStripe();stripeReady.catch(function(){});
  call(lt?{action:"checkout_config",r:r,lt:lt}:{action:"checkout_config",r:r}).then(function(cfg){
    if(!cfg.ok||cfg.mode!=="custom"||!/^pk_(live|test)_/.test(cfg.publishable_key||"")){fallback(lt?cfg.error:undefined);return}
    if(cfg.amount)document.querySelectorAll("[data-amt]").forEach(function(n){n.textContent=money(cfg.amount,cfg.currency)});
    var pf=cfg.prefill||{};
    if(pf.name&&!nameIn.value)nameIn.value=pf.name;
    var em=eEmail||pf.email||"";if(em&&!emailIn.value)emailIn.value=em;
    var nonce=(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2));
    var made=call(withOrder({action:"create_intent",nonce:nonce,client_secret:sess("cgl_pi")||"",upsell:true}));
    return Promise.all([stripeReady,made]).then(function(res){
      var d=res[1];
      if(!d.ok||!d.client_secret)throw new Error(d.error||"Checkout is unavailable. Please try again.");
      if(d.paid){intent=d;finish();return}
      stripe=res[0](cfg.publishable_key);
      mount(cfg,d);
    });
  }).catch(function(x){
    fallback(netMsg(x,"We could not load checkout here. Continue to our secure payment page to finish your order."));
  });
})();
