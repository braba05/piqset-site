/* Colours every module name in running text (piqBILL, piqBOOK, ...) in its logo colour.
   Mirrors the card style: "piq" stays in the text colour, the suffix gets the module colour.
   Re-applies itself after language switches (text is rewritten by the page scripts). */
(function(){
  var RE=/piq(BILL|BOOK|MATCH|START|DONE|BITE)|(?<![\w@.\/-])piq(set)(?![\w@\/-]|\.[a-z])/g;
  var SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,OPTION:1,SELECT:1,TITLE:1,BUTTON:1,SVG:1,NOSCRIPT:1,CODE:1};
  var css=".mnw{display:inline}.mn{display:inline}.mn-bill{color:#2457A6}.mn-book{color:#FFD400;-webkit-text-stroke:.7px #10253F;paint-order:stroke fill}"+
    ".mn-set{color:#C00000}.mn-match{color:#00B7FF}.mn-start{color:#1DBF73}.mn-done{color:#7B3FE4}.mn-bite{color:#D81B6A}"+
    "footer .mn-set,.setc .mn-set,.more .mn-set,.app.more .mn-set{color:#FF6B6B}footer .mn-bill,.app.more .mn-bill,.setc .mn-bill,.more .mn-bill{color:#6E9BE8}footer .mn-done,.app.more .mn-done,.setc .mn-done,.more .mn-done,.cc .mn-done{color:#A57BF0}footer .mn-bite,.app.more .mn-bite,.setc .mn-bite,.more .mn-bite,.cc .mn-bite{color:#FF8DBB}"+
    "footer .mn-book,.app.more .mn-book,.setc .mn-book,.more .mn-book{-webkit-text-stroke:0}.btn .mn{color:inherit;-webkit-text-stroke:0}";
  var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
  function ok(n){for(var p=n.parentNode;p&&p.nodeType===1;p=p.parentNode){if(SKIP[p.nodeName.toUpperCase()]||(p.classList&&(p.classList.contains("mn")||p.classList.contains("mnw")||p.classList.contains("btn"))))return false}return true}
  function wrap(t){
    var s=t.nodeValue;RE.lastIndex=0;if(!RE.test(s)||!ok(t))return;RE.lastIndex=0;
    var f=document.createDocumentFragment(),i=0,m;
    while((m=RE.exec(s))){
      if(m.index>i)f.appendChild(document.createTextNode(s.slice(i,m.index)));
      var w=document.createElement("span");w.className="mnw";w.appendChild(document.createTextNode("piq"));
      var b=document.createElement("b");var sx=m[1]||m[2];b.className="mn mn-"+sx.toLowerCase();b.textContent=sx.toUpperCase();w.appendChild(b);f.appendChild(w);
      i=m.index+m[0].length;
    }
    f.appendChild(document.createTextNode(s.slice(i)));t.parentNode.replaceChild(f,t);
  }
  function scan(root){
    if(root.nodeType===3){wrap(root);return}
    if(root.nodeType!==1||SKIP[root.nodeName.toUpperCase()])return;
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),a=[],n;
    while((n=w.nextNode()))a.push(n);a.forEach(wrap);
  }
  var q=[],busy=false;
  function flush(){busy=false;var l=q;q=[];l.forEach(function(n){if(n.isConnected||n.parentNode)scan(n)})}
  function reveal(){document.documentElement.classList.remove("pq-wait")}
  function go(){scan(document.body);
    /* reveal only after Syne is loaded, so the layout does not jump on font swap */
    try{Promise.all([document.fonts.load("800 1em Syne"),document.fonts.load("700 1em Syne"),document.fonts.ready]).then(reveal,reveal)}catch(e){reveal()}

    new MutationObserver(function(ms){
      ms.forEach(function(m){
        if(m.type==="characterData")q.push(m.target);
        else m.addedNodes.forEach(function(n){q.push(n)});
      });
      if(!busy){busy=true;requestAnimationFrame(flush)}
    }).observe(document.body,{childList:true,characterData:true,subtree:true});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();
})();
