/* Computer Gig Lab /upsell/. One-click video training add-on after checkout. */
(function(){
  var API="https://myanlehtftniumeemlhr.supabase.co/functions/v1/cgl-api";
  var root=document.documentElement.getAttribute("data-root")||"./";
  var base=new URL(root,location.href).href.replace(/\/$/,"");
  var q=new URLSearchParams(location.search);
  var $=function(id){return document.getElementById(id)};
  function sess(k,v){try{if(v===undefined)return sessionStorage.getItem(k);if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,v)}catch(e){return null}}
  var pi=q.get("payment_intent")||"",secret=q.get("payment_intent_client_secret")||"";
  // A redirect back from the add-on's own 3D Secure step carries the add-on's intent. Use the saved parent order.
  var saved=sess("cgl_up")||"";
  var resumed=false;
  if(q.get("up")==="1"&&saved){secret=saved;pi=saved.split("_secret_")[0];resumed=true}
  else if(!secret&&saved){secret=saved;pi=saved.split("_secret_")[0]}
  if(!/^pi_[A-Za-z0-9]+_secret_[A-Za-z0-9]+$/.test(secret)||secret.split("_secret_")[0]!==pi){location.replace(base+"/access/");return}
  sess("cgl_up",secret);
  sess("cgl_pi",null);
  history.replaceState(null,"",location.pathname);
  function call(action,extra){
    var b={action:action,payment_intent:pi,client_secret:secret};
    for(var k in (extra||{}))b[k]=extra[k];
    return fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify(b)}).then(function(x){return x.json()});
  }
  var yes=$("up-yes"),yes2=$("up-yes2"),label=$("up-label"),err=$("up-err"),no=$("up-no"),no2=$("up-no2");
  var LABEL=label.textContent;
  var offer=null,busy=false,gone=false,tries=0,stripe=null,cardEls=null,cardSecret="";
  function money(c,cur){var v=c/100;try{return new Intl.NumberFormat("en-US",{style:"currency",currency:(cur||"usd").toUpperCase(),minimumFractionDigits:c%100?2:0}).format(v)}catch(e){return "$"+v}}
  function toAccess(t){
    if(gone)return;gone=true;sess("cgl_up",null);
    location.replace(t?base+"/access/?t="+t:base+"/access/?payment_intent="+encodeURIComponent(pi)+"&payment_intent_client_secret="+encodeURIComponent(secret));
  }
  function setBusy(on,text){
    busy=on;yes.disabled=on;yes2.disabled=on;yes.classList.toggle("busy",on);label.textContent=on?(text||"Adding to your order..."):LABEL;
    no.classList.toggle("off",on);no2.classList.toggle("off",on);
  }
  function loadStripe(){
    if(stripe)return Promise.resolve(stripe);
    return new Promise(function(ok,bad){
      function make(){stripe=window.Stripe(offer.publishable_key);ok(stripe)}
      if(window.Stripe)return make();
      var s=document.createElement("script");s.src="https://js.stripe.com/endive/stripe.js";s.onload=make;s.onerror=bad;document.head.appendChild(s);
    });
  }
  function render(d){
    offer=d;
    document.querySelectorAll("[data-price]").forEach(function(n){n.textContent=money(d.amount,d.currency)});
    var c=d.card;
    var how="the card you just used";
    if(c&&c.last4){
      var brand=c.brand?c.brand.charAt(0).toUpperCase()+c.brand.slice(1):"card";
      if(c.brand==="amex")brand="American Express";if(c.brand==="mastercard")brand="Mastercard";
      how="your "+(c.wallet==="apple_pay"?"Apple Pay ":c.wallet==="google_pay"?"Google Pay ":"")+brand+" ending in "+c.last4;
    }
    $("up-fine").textContent="One-time "+money(d.amount,d.currency)+" charge to "+how+" \u00b7 Instant access \u00b7 14-day money-back guarantee";
    if(d.offer==="downsell"){
      $("up-eyebrow").innerHTML="<span>Special Offer</span> The AI Operator Video Training";
      $("up-title").innerHTML="Get the Video Training <em>for Less</em>";
      $("up-sub").textContent="Same 25 walkthroughs and 25 Gig Kits, with the same 14-day guarantee, at a lower one-time price.";
    }
    if(d.videos&&d.videos.length){
      var list=$("up-list");list.innerHTML="";
      d.videos.forEach(function(v){
        var li=document.createElement("li"),n=document.createElement("span"),w=document.createElement("div"),s=document.createElement("strong"),p=document.createElement("p");
        n.className="up-num";n.textContent=(v.slot<10?"0":"")+v.slot;s.textContent=v.title;p.textContent=v.summary||"";
        w.appendChild(s);w.appendChild(p);var k=document.createElement("span");k.className="up-kt";k.textContent="Video + Gig Kit";w.appendChild(k);li.appendChild(n);li.appendChild(w);list.appendChild(li);
      });
    }
    no.href=no2.href=base+"/access/?t="+d.access;
    $("up-loading").classList.add("hidden");$("up-main").classList.remove("hidden");
  }
  function poll(n){
    setBusy(true,"Confirming your payment...");
    call("upsell_status").then(function(d){
      if(d.state==="paid")return paid(d);
      if(d.state==="charging"&&n<15)return setTimeout(function(){poll(n+1)},2000);
      if(d.state==="skip")return toAccess(d.access);
      if(d.state==="charging"){setBusy(false);err.textContent="Your payment is still processing. We'll email your video library link as soon as it clears.";yes.classList.add("hidden");return}
      failed(d,"We could not complete this payment.");
    }).catch(function(){if(n<15)setTimeout(function(){poll(n+1)},2000);else{setBusy(false);err.textContent="We lost the connection. Reload this page to check your order."}});
  }
  function paid(d){setBusy(true,"Added. Opening your playbook...");toAccess(d.access)}
  function failed(d,fallback){
    setBusy(false);
    err.textContent=(d.error||fallback||"We could not complete this payment.")+" Your playbook order is not affected.";
    if(d.client_secret)showCard(d.client_secret);
  }
  function showCard(cs){
    loadStripe().then(function(s){
      if(cardSecret===cs)return;
      cardSecret=cs;
      $("up-stripe").innerHTML="";
      $("up-card").classList.remove("hidden");yes.classList.add("hidden");$("up-fine").classList.add("hidden");
      cardEls=s.elements({clientSecret:cs,locale:"en",appearance:{theme:"stripe",variables:{colorPrimary:"#145a55",fontFamily:"Inter, system-ui, sans-serif",borderRadius:"10px"}}});
      cardEls.create("payment",{layout:{type:"tabs",defaultCollapsed:false},defaultValues:{billingDetails:{address:{country:"US"}}},wallets:{applePay:"auto",googlePay:"auto",link:"never"}}).mount("#up-stripe");
    }).catch(function(){});
  }
  $("up-card-go").addEventListener("click",function(){
    if(busy||!cardEls)return;
    var b=this;err.textContent="";setBusy(true);b.disabled=true;
    stripe.confirmPayment({elements:cardEls,confirmParams:{return_url:base+"/upsell/?up=1"},redirect:"if_required"}).then(function(r){
      b.disabled=false;
      if(r.error){
        var p=r.error.payment_intent;
        if(p&&(p.status==="succeeded"||p.status==="processing"))return poll(0);
        setBusy(false);err.textContent=r.error.message||"We could not complete this payment.";return;
      }
      poll(0);
    }).catch(function(){b.disabled=false;setBusy(false);err.textContent="We could not complete this payment."});
  });
  function authenticate(d){
    setBusy(true,"Verifying with your bank...");
    loadStripe().then(function(s){
      var p=d.next_action?s.handleNextAction({clientSecret:d.client_secret}):s.confirmCardPayment(d.client_secret,{payment_method:d.payment_method,return_url:base+"/upsell/?up=1"});
      return p.then(function(r){
        if(r.error){
          var x=r.error.payment_intent;
          if(x&&(x.status==="succeeded"||x.status==="processing"))return poll(0);
          return call("upsell_status",{failed:true}).then(function(st){
            if(st.state==="paid")return paid(st);
            failed({error:"Your bank could not verify this payment.",client_secret:st.client_secret||d.client_secret});
          });
        }
        poll(0);
      });
    }).catch(function(){failed(d,"We could not verify this payment.")});
  }
  function accept(){
    if(busy||gone||!offer)return;
    if(!$("up-card").classList.contains("hidden")){$("up-card").scrollIntoView({behavior:"smooth",block:"center"});return}
    err.textContent="";setBusy(true);
    call("upsell_accept",{price_id:offer.price_id}).then(function(d){
      if(d.state==="paid")return paid(d);
      if(d.state==="skip")return toAccess(d.access);
      if(d.state==="charging")return poll(0);
      if(d.state==="action")return authenticate(d);
      if(d.state==="changed"){setBusy(false);return load()}
      if(d.state==="unavailable")return toAccess();
      failed(d);
    }).catch(function(){poll(0)});
  }
  function decline(ev){
    ev.preventDefault();
    if(busy||gone)return;
    setBusy(true,"One moment...");
    call("upsell_decline").then(function(d){
      if(d.state==="offer"){setBusy(false);err.textContent="";render(d);window.scrollTo(0,0);return}
      if(d.state==="charging")return poll(0);
      toAccess(d.access||(offer&&offer.access));
    }).catch(function(){toAccess(offer&&offer.access)});
  }
  yes.addEventListener("click",accept);
  yes2.addEventListener("click",function(){$("up-yes").scrollIntoView({block:"center"});accept()});
  no.addEventListener("click",decline);no2.addEventListener("click",decline);
  function load(){
    call("upsell_offer").then(function(d){
      if(d.state==="offer"){render(d);if(resumed){resumed=false;poll(0)}return}
      if(d.state==="charging"){render(d);return poll(0)}
      if(d.state==="skip")return toAccess(d.access);
      if(d.state==="pending"&&tries++<8)return setTimeout(load,2500);
      if(d.state==="unpaid"){gone=true;sess("cgl_up",null);sess("cgl_pi",secret);location.replace(base+"/checkout/");return}
      toAccess();
    }).catch(function(){if(tries++<2)return setTimeout(load,1500);toAccess()});
  }
  load();
})();
