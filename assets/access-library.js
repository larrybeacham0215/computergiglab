/* Computer Gig Lab access page: video library link or locked preview with later unlock. */
(function(){
  var API="https://myanlehtftniumeemlhr.supabase.co/functions/v1/cgl-api";
  var L=window.CGL_LIB,base=L.base;
  var $=function(id){return document.getElementById(id)};
  var ready=$("ready"),started=false,t="",offer=null,busy=false,stripe=null,els=null,cardSecret="",video=null,confirming=false;
  var q0=new URLSearchParams(location.search),resume=q0.get("unlock")==="1",jump=location.hash==="#video-training";
  function call(action,extra){
    var b={action:action,t:t};for(var k in (extra||{}))b[k]=extra[k];
    return fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify(b)}).then(function(x){return x.json()});
  }
  function money(c,cur){var v=c/100;try{return new Intl.NumberFormat("en-US",{style:"currency",currency:(cur||"usd").toUpperCase(),minimumFractionDigits:c%100?2:0}).format(v)}catch(e){return "$"+v}}
  function err(m){$("lk-err").textContent=m||""}
  function view(id){
    var e=$("lk-err");if(id==="lk-form")$("lk-form").insertBefore(e,$("lk-stripe"));else $("lk-panel").insertBefore(e,$("lk-guar"));["lk-intro","lk-confirm","lk-form","lk-wait","lk-done","lk-closed"].forEach(function(i){$(i).classList.toggle("hidden",i!==id)})}
  function setBusy(on,btn,text){
    busy=on;
    document.querySelectorAll("#lk-panel button,#lk-go2").forEach(function(b){b.disabled=on});
    if(btn){if(!btn.dataset.label)btn.dataset.label=btn.textContent;btn.textContent=on?(text||"One moment..."):btn.dataset.label}
    if(!on)document.querySelectorAll("#lk-panel [data-label]").forEach(function(b){b.textContent=b.dataset.label});
  }
  function wait(m){$("lk-waitmsg").textContent=m;view("lk-wait")}
  function toPanel(){$("lk-panel").scrollIntoView({behavior:"smooth",block:"center"})}
  function ret(){return base+"/access/?t="+t+"&unlock=1"}
  var stripeLoad=null;
  function loadStripe(){
    if(stripe)return Promise.resolve(stripe);
    if(stripeLoad)return stripeLoad;
    stripeLoad=new Promise(function(ok,bad){
      function make(){try{stripe=window.Stripe(offer.publishable_key);ok(stripe)}catch(e){bad(e)}}
      if(window.Stripe)return make();
      var s=document.createElement("script");s.src="https://js.stripe.com/endive/stripe.js";
      var to=setTimeout(function(){s.remove();bad(new Error("timeout"))},15000);
      s.onload=function(){clearTimeout(to);make()};s.onerror=function(){clearTimeout(to);s.remove();bad(new Error("load"))};document.head.appendChild(s);
    });
    stripeLoad.catch(function(){stripeLoad=null});
    return stripeLoad;
  }
  function cardName(c){
    var b=c.brand?c.brand.charAt(0).toUpperCase()+c.brand.slice(1):"Card";
    if(c.brand==="amex")b="American Express";if(c.brand==="mastercard")b="Mastercard";
    return (c.wallet==="apple_pay"?"Apple Pay ":c.wallet==="google_pay"?"Google Pay ":"")+b+" ending in "+c.last4;
  }
  function showSection(){
    $("video-training").classList.remove("hidden");
    document.querySelector(".hero").style.minHeight="0";
    if(!video)video=L.player($("lk-player"),{endLabel:"Unlock the Video Training",onEnd:function(){begin(true)}});
  }
  function count(list){var n=(list&&list.length)||20;$("lk-count").textContent=n+" videos and "+n+" Gig Kits"}
  function owned(d,fresh){
    var href=base+"/video-library/?t="+d.library;
    $("lib-link").href=href;$("lib").classList.remove("hidden");
    $("lk-teaser").classList.add("hidden");
    if(!fresh&&!resume)return;
    showSection();
    if(video&&!video.paused)video.pause();
    busy=false;err("");
    $("lk-tag").textContent="Unlocked";
    $("lk-h").innerHTML="Your Video Training <em>Is Unlocked</em>";
    $("lk-sub").textContent="Pick the gig you want to start with and follow along on your own screen.";
    $("lk-cap").textContent="Walkthrough 01, Review Response Desk for Cafes.";
    var left=document.querySelector("#video-training .lk-left");left.classList.add("hidden");
    document.querySelector("#video-training .lk-stage").style.gridTemplateColumns="minmax(0,560px)";
    document.querySelector("#video-training .lk-stage").style.justifyContent="center";
    $("lk-openlink").href=href;
    view("lk-done");$("lk-guar").classList.add("hidden");$("lk-foot").classList.add("hidden");
    var list=d.videos||(offer&&offer.videos);count(list);
    L.grid($("lk-grid"),list,{open:true,href:href});
    if(fresh)toPanel();
  }
  function render(d){
    offer=d;
    if(d.state==="paid"&&/^[0-9a-f]{64}$/.test(d.library||""))return owned(d,false);
    if(d.state==="closed"){
      showSection();view("lk-closed");$("lk-guar").classList.add("hidden");$("lk-foot").classList.add("hidden");
      count(d.videos);L.grid($("lk-grid"),d.videos,{onClick:toPanel});
      var e=document.querySelector("#lk-player .lk-endgo");if(e)e.remove();
      return;
    }
    if(d.state!=="locked"&&d.state!=="charging")return;
    showSection();
    $("lk-teaser").classList.remove("hidden");
    document.querySelectorAll("[data-lk-price]").forEach(function(n){n.textContent=money(d.amount,d.currency)});
    count(d.videos);
    L.grid($("lk-grid"),d.videos,{onClick:function(){begin(true)}});
    if(d.state==="charging")return poll(0);
    view("lk-intro");
    if(resume){resume=false;return poll(0)}
    if(jump){jump=false;setTimeout(function(){$("video-training").scrollIntoView()},50)}
  }
  function load(){return call("unlock_offer").then(function(d){if(d&&d.ok)render(d)}).catch(function(){})}
  function handle(d){
    if(d.state==="paid"){owned(d,true);return true}
    if(d.state==="charging"){poll(0);return true}
    if(d.state==="changed"){setBusy(false);load().then(function(){err("The offer was updated. Please review it and try again.")});return true}
    if(d.state==="closed"||d.state==="off"){setBusy(false);location.reload();return true}
    if(d.state==="unavailable"){setBusy(false);err("We could not open this order. Please reload the page.");return true}
    if(d.state==="limit"){setBusy(false);view("lk-intro");err(d.error);return true}
    return false;
  }
  function begin(scroll){
    if(busy||!offer||offer.state==="closed"||offer.state==="paid")return;
    if(!$("lk-confirm").classList.contains("hidden")||!$("lk-form").classList.contains("hidden")||!$("lk-wait").classList.contains("hidden")){toPanel();return}
    err("");
    if(scroll)toPanel();
    if(offer.card&&offer.card.last4){
      $("lk-cardname").textContent=cardName(offer.card);
      view("lk-confirm");$("lk-pay").focus({preventScroll:true});
      return;
    }
    newCard();
  }
  function newCard(msg){
    setBusy(true);wait("Opening secure payment...");
    call("unlock_card",{price_id:offer.price_id}).then(function(d){
      if(handle(d))return;
      setBusy(false);
      if(d.client_secret){showCard(d.client_secret);if(msg)err(msg);return}
      view("lk-intro");err(d.error||"We could not start this payment. Please try again.");
    }).catch(function(){setBusy(false);view("lk-intro");err("We could not reach the server. Please try again.")});
  }
  function showCard(cs){
    view("lk-form");$("lk-cardgo").disabled=true;
    function fail(){els=null;cardSecret="";$("lk-stripe").innerHTML="";view("lk-intro");err("We could not load the payment form. Please try again.")}
    loadStripe().catch(function(){return loadStripe()}).then(function(s){
      if(cardSecret===cs&&els){$("lk-cardgo").disabled=false;return}
      cardSecret=cs;$("lk-stripe").innerHTML="";
      var cur=els=s.elements({clientSecret:cs,locale:"en",appearance:{theme:"stripe",variables:{colorPrimary:"#145a55",fontFamily:"Inter, system-ui, sans-serif",borderRadius:"10px"}}});
      var pe=cur.create("payment",{layout:{type:"tabs",defaultCollapsed:false},defaultValues:{billingDetails:{email:offer.email||"",address:{country:"US"}}},wallets:{applePay:"auto",googlePay:"auto",link:"never"}});
      var to=setTimeout(function(){if(els===cur&&!readyCard)fail()},20000),readyCard=false;
      pe.on("ready",function(){readyCard=true;clearTimeout(to);if(!busy)$("lk-cardgo").disabled=false});
      pe.on("loaderror",function(){clearTimeout(to);if(els===cur)fail()});
      pe.mount("#lk-stripe");
    }).catch(fail);
  }
  function fallback(d,msg){
    setBusy(false);
    if(offer)offer.card=null;
    var m=(d.error||msg||"We could not complete this payment.")+" You can try another card here.";
    if(d.client_secret&&d.intent!=="requires_action"){showCard(d.client_secret);err(m);return}
    newCard(m);
  }
  function poll(n){
    busy=true;wait("Confirming your payment...");
    call("unlock_status").then(function(d){
      if(d.state==="paid")return owned(d,true);
      if((d.state==="charging"||(confirming&&n<3&&d.state!=="closed"&&d.intent!=="requires_payment_method"))&&n<15)return setTimeout(function(){poll(n+1)},2000);
      confirming=false;
      setBusy(false);
      if(d.state==="charging"){wait("Your payment is still processing. We will email your video library link as soon as it clears.");return}
      if(d.state==="closed"){location.reload();return}
      if(d.client_secret&&(d.state==="failed"||d.state==="action"))return fallback(d,"We could not complete this payment.");
      view("lk-intro");
    }).catch(function(){if(n<15)setTimeout(function(){poll(n+1)},2000);else{setBusy(false);view("lk-intro");err("We lost the connection. Reload this page to check your order.")}});
  }
  function authenticate(d){
    wait("Verifying with your bank...");
    loadStripe().then(function(s){
      var p=d.next_action?s.handleNextAction({clientSecret:d.client_secret}):s.confirmCardPayment(d.client_secret,{payment_method:d.payment_method,return_url:ret()});
      return p.then(function(r){
        if(r.error){
          var x=r.error.payment_intent;
          if(x&&(x.status==="succeeded"||x.status==="processing"))return poll(0);
          return call("unlock_status",{failed:true}).then(function(st){
            if(st.state==="paid")return owned(st,true);
            fallback({error:"Your bank could not verify this payment.",client_secret:st.client_secret||d.client_secret,intent:st.intent});
          });
        }
        confirming=true;poll(0);
      });
    }).catch(function(){fallback({error:"We could not verify this payment."})});
  }
  $("lk-go").addEventListener("click",function(){begin(false)});
  $("lk-go2").addEventListener("click",function(){begin(true)});
  $("lk-other").addEventListener("click",function(){if(!busy){err("");newCard()}});
  document.querySelectorAll("[data-lk-cancel]").forEach(function(b){b.addEventListener("click",function(){if(busy)return;err("");view("lk-intro")})});
  $("lk-pay").addEventListener("click",function(){
    if(busy||!offer||!offer.card)return;
    err("");setBusy(true,this,"Unlocking...");
    call("unlock_pay",{price_id:offer.price_id,confirm:true,last4:offer.card.last4}).then(function(d){
      if(handle(d))return;
      if(d.state==="action")return authenticate(d);
      if(d.state==="no_card"){offer.card=null;return newCard()}
      if(d.state==="failed")return fallback(d);
      setBusy(false);err(d.error||"We could not complete this payment. Please try again.");
    }).catch(function(){poll(0)});
  });
  $("lk-cardgo").addEventListener("click",function(){
    if(busy||!els)return;
    err("");setBusy(true,this,"Unlocking...");
    stripe.confirmPayment({elements:els,confirmParams:{return_url:ret()},redirect:"if_required"}).then(function(r){
      if(r.error){
        var p=r.error.payment_intent;
        if(p&&(p.status==="succeeded"||p.status==="processing"))return poll(0);
        setBusy(false);err(r.error.message||"We could not complete this payment.");return;
      }
      confirming=true;poll(0);
    }).catch(function(){setBusy(false);err("We could not complete this payment.")});
  });
  function check(){
    if(started||ready.classList.contains("hidden"))return;
    t=new URLSearchParams(location.search).get("t")||"";
    if(!/^[0-9a-f]{64}$/.test(t))return;
    started=true;load();
  }
  new MutationObserver(check).observe(ready,{attributes:true,attributeFilter:["class"]});
  check();
})();
