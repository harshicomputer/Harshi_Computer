/* Harshi Computer — shared 10-minute inactivity policy for every protected standalone page.
   When embedded in app.html, report activity to the parent; the parent owns logout.
   When opened in its own tab, enforce the same 10-minute timeout locally. */
(function(){
  "use strict";
  var LIMIT=600000, timer=null, leaving=false;
  function notifyParent(){
    try{ if(window.parent && window.parent!==window){ window.parent.postMessage({type:"HC_WORKSPACE_ACTIVITY"}, window.location.origin); return true; } }catch(e){}
    return false;
  }
  async function expire(){
    if(leaving)return; leaving=true;
    try{
      if(!window.supabase || !window.supabase.createClient){
        await new Promise(function(resolve,reject){
          var script=document.createElement("script");
          script.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.117.2/dist/umd/supabase.min.js";
          script.onload=resolve; script.onerror=reject; document.head.appendChild(script);
        });
      }
      if(window.supabase && window.supabase.createClient){
        var db=window.supabase.createClient("https://khwzoolgjzghdixlclwu.supabase.co","sb_publishable_ooB9J-BxQ11AFzYURjthcw_G90Zyb6P");
        await db.auth.signOut({scope:"local"});
      }
    }catch(e){}
    window.location.replace("/");
  }
  function activity(){
    if(leaving)return;
    if(notifyParent())return;
    clearTimeout(timer);
    timer=setTimeout(expire,LIMIT);
  }
  var events=["mousemove","mousedown","mouseup","keydown","keyup","scroll","touchstart","touchend","touchmove","click","dblclick","pointerdown","pointerup","pointermove","wheel","input","beforeinput","change","paste","compositionstart","compositionupdate","compositionend","focus","focusin","dragover","dragstart","drop","submit","select"];
  events.forEach(function(name){document.addEventListener(name,activity,{passive:true,capture:true});});
  window.addEventListener("focus",activity);
  document.addEventListener("visibilitychange",function(){if(!document.hidden)activity();});
  activity();
})();