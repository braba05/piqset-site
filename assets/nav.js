/* One navigation feel for the whole site.
   - links to a section on the same page: smooth glide (800 ms, starts at once)
   - links to another page: the next page opens at once and fades in (350 ms, CSS in each page)
   - arriving on a page with #section: starts at the top and glides down to it
   Same easing everywhere, no jumps. Respects prefers-reduced-motion. */
(function(){
  var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
  var DUR=800,LEAVE=0,raf=0;
  var st=document.createElement("style");
  st.textContent="@keyframes pqout{to{opacity:0;transform:translateY(-10px)}}html.pq-leave main{animation:pqout .28s ease both}@media (prefers-reduced-motion:reduce){html.pq-leave main{animation:none}}";
  document.head.appendChild(st);
  try{history.scrollRestoration="manual"}catch(e){}
  function ease(t){return 1-Math.pow(1-t,3)} /* starts moving at once, settles softly */
  function offset(el){
    var cs=getComputedStyle(el),h=getComputedStyle(document.documentElement);
    return (parseFloat(cs.scrollMarginTop)||0)+(parseFloat(h.scrollPaddingTop)||0);
  }
  function stop(){if(raf){cancelAnimationFrame(raf);raf=0}}
  function glide(y,done){
    stop();
    var max=document.documentElement.scrollHeight-innerHeight;y=Math.max(0,Math.min(y,max));
    var y0=scrollY,d=y-y0;
    if(RM||Math.abs(d)<2){scrollTo({top:y,behavior:"instant"});if(done)done();return}
    var t0=performance.now();
    (function step(now){
      var p=Math.min(1,(now-t0)/DUR);
      scrollTo({top:y0+d*ease(p),behavior:"instant"});
      if(p<1)raf=requestAnimationFrame(step);else{raf=0;if(done)done()}
    })(t0);
  }
  ["wheel","touchstart","keydown","mousedown"].forEach(function(n){addEventListener(n,stop,{passive:true})});
  function target(hash){
    if(!hash||hash==="#")return null;
    try{return document.getElementById(decodeURIComponent(hash.slice(1)))}catch(e){return null}
  }
  function samePage(u){
    var a=u.pathname.replace(/index\.html$/,"").replace(/\/$/,""),b=location.pathname.replace(/index\.html$/,"").replace(/\/$/,"");
    return a===b;
  }
  document.addEventListener("click",function(e){
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var a=e.target.closest&&e.target.closest("a[href]");
    if(!a||a.target&&a.target!=="_self"||a.hasAttribute("download"))return;
    var u;try{u=new URL(a.href,location.href)}catch(x){return}
    if(u.origin!==location.origin)return;
    if(samePage(u)&&(u.hash||a.getAttribute("href")==="#")){
      var el=target(u.hash);
      if(u.hash&&!el)return;
      e.preventDefault();
      var y=el?el.getBoundingClientRect().top+scrollY-offset(el):0;
      glide(y);
      try{history.pushState(null,"",el?u.hash:location.pathname+location.search)}catch(x){}
      return;
    }
    if(samePage(u))return;
    if(!/(\.html)?$/.test(u.pathname)&&!/\/$/.test(u.pathname))return;
    e.preventDefault();
    location.href=a.href; /* no waiting: the next page opens at once */
    setTimeout(function(){document.documentElement.classList.remove("pq-leave")},2500);
  },true);
  addEventListener("pageshow",function(e){if(e.persisted)document.documentElement.classList.remove("pq-leave")});
  /* arriving with #section: start at the top, then glide down */
  addEventListener("load",function(){
    var el=target(location.hash);
    if(!el)return;
    scrollTo({top:0,behavior:"instant"});
    requestAnimationFrame(function(){glide(el.getBoundingClientRect().top+scrollY-offset(el))});
  });
  addEventListener("popstate",function(){
    var el=target(location.hash);
    if(el)glide(el.getBoundingClientRect().top+scrollY-offset(el));else if(!location.hash)glide(0);
  });
})();

/* prices: format numbers by page language (SR 1.170, EN 1,170) */
(function(){
  function fmt(){var sr=(document.documentElement.lang||"").indexOf("sr")===0,loc=sr?"sr-RS":"en-US";
    [].forEach.call(document.querySelectorAll(".pnum[data-n]"),function(n){var t=Number(n.getAttribute("data-n")).toLocaleString(loc);if(n.textContent!==t)n.textContent=t})}
  fmt();document.addEventListener("DOMContentLoaded",fmt);
  new MutationObserver(fmt).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();
