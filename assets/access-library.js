(function(){
  var API="https://myanlehtftniumeemlhr.supabase.co/functions/v1/cgl-api";
  var root=document.documentElement.getAttribute("data-root")||"./";
  var base=new URL(root,location.href).href.replace(/\/$/,"");
  var ready=document.getElementById("ready"),done=false;
  function check(){
    if(done||ready.classList.contains("hidden"))return;
    var t=new URLSearchParams(location.search).get("t")||"";
    if(!/^[0-9a-f]{64}$/.test(t))return;
    done=true;
    fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify({action:"library_link",t:t})}).then(function(x){return x.json()}).then(function(d){
      if(d.ok&&/^[0-9a-f]{64}$/.test(d.library||"")){document.getElementById("lib-link").href=base+"/video-library/?t="+d.library;document.getElementById("lib").classList.remove("hidden")}
    }).catch(function(){});
  }
  new MutationObserver(check).observe(ready,{attributes:true,attributeFilter:["class"]});
  check();
})();
