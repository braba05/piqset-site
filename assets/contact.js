/* piqset contact form: opens on any mailto:info@piqset.com link or [data-contact] element, posts to /api/contact */
(function(){
var T={
en:{t:"Tell us what slows you down",p:"Write a few lines and we will reply by email.",n:"Your name",e:"Your email",s:"Subject",m:"Message",send:"Send message",sending:"Sending...",cancel:"Close",ok_t:"Thank you!",ok_p:"Your message is on its way. We will get back to you soon.",err:"Could not send. Please try again or call +381 69 30 20 542.",inv:"Please fill in your name, a valid email and a message."},
sr:{t:"Recite nam šta vas usporava",p:"Napišite nekoliko rečenica, a mi ćemo vam odgovoriti mejlom.",n:"Vaše ime",e:"Vaš mejl",s:"Tema",m:"Poruka",send:"Pošalji poruku",sending:"Šaljem...",cancel:"Zatvori",ok_t:"Hvala!",ok_p:"Poruka je poslata. Javićemo vam se uskoro.",err:"Slanje nije uspelo. Pokušajte ponovo ili pozovite +381 69 30 20 542.",inv:"Unesite ime, ispravan mejl i poruku."}};
function L(){return (document.documentElement.lang||"en").indexOf("sr")==0?"sr":"en"}
var dlg=null;
function build(){
 dlg=document.createElement("dialog");dlg.className="cf";dlg.setAttribute("aria-labelledby","cf-t");
 dlg.innerHTML='<form novalidate><h2 id="cf-t"></h2><p class="cfp" id="cf-p"></p>'+
 '<label><span id="cf-ln"></span><input name="name" autocomplete="name" maxlength="120" required></label>'+
 '<label><span id="cf-le"></span><input name="email" type="email" autocomplete="email" maxlength="200" required></label>'+
 '<label><span id="cf-ls"></span><input name="subject" maxlength="200"></label>'+
 '<label><span id="cf-lm"></span><textarea name="message" maxlength="5000" required></textarea></label>'+
 '<div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>'+
 '<p class="msg" id="cf-msg" role="status"></p><div class="row"><button type="button" id="cf-x"></button><button type="submit" class="go" id="cf-s"></button></div></form>'+
 '<div class="done" id="cf-done" hidden><h2 id="cf-dt"></h2><p class="cfp" id="cf-dp"></p><div class="row" style="justify-content:center"><button type="button" class="go" id="cf-c"></button></div></div>';
 document.body.appendChild(dlg);
 dlg.addEventListener("click",function(e){if(e.target===dlg)dlg.close()});
 dlg.querySelector("#cf-x").onclick=function(){dlg.close()};
 dlg.querySelector("#cf-c").onclick=function(){dlg.close()};
 dlg.querySelector("form").addEventListener("submit",submit);
}
function texts(){var t=T[L()],q=function(i){return dlg.querySelector("#"+i)};
 q("cf-t").textContent=t.t;q("cf-p").textContent=t.p;q("cf-ln").textContent=t.n;q("cf-le").textContent=t.e;q("cf-ls").textContent=t.s;q("cf-lm").textContent=t.m;
 q("cf-x").textContent=t.cancel;q("cf-s").textContent=t.send;q("cf-dt").textContent=t.ok_t;q("cf-dp").textContent=t.ok_p;q("cf-c").textContent=t.cancel}
function open(subject){
 if(!dlg)build();texts();
 var f=dlg.querySelector("form");f.hidden=false;dlg.querySelector("#cf-done").hidden=true;
 dlg.querySelector("#cf-msg").textContent="";dlg.querySelector("#cf-msg").className="msg";
 if(subject!=null)f.elements.subject.value=subject;
 var s=dlg.querySelector("#cf-s");s.disabled=false;s.textContent=T[L()].send;
 if(!dlg.open)dlg.showModal();
 setTimeout(function(){f.elements.name.focus()},30);
}
function submit(e){
 e.preventDefault();var f=e.target,t=T[L()],m=dlg.querySelector("#cf-msg"),b=dlg.querySelector("#cf-s");
 var d={name:f.elements.name.value.trim(),email:f.elements.email.value.trim(),subject:f.elements.subject.value.trim(),message:f.elements.message.value.trim(),website:f.elements.website.value,lang:L(),source:location.pathname};
 if(!d.name||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)||!d.message){m.textContent=t.inv;m.className="msg err";return}
 b.disabled=true;b.textContent=t.sending;m.textContent="";
 fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(d)})
 .then(function(r){if(!r.ok)throw 0;return r.json()})
 .then(function(){f.hidden=true;dlg.querySelector("#cf-done").hidden=false;f.reset()})
 .catch(function(){m.textContent=t.err;m.className="msg err";b.disabled=false;b.textContent=t.send});
}
document.addEventListener("click",function(e){
 var a=e.target.closest&&e.target.closest("a[href^='mailto:info@piqset.com'],[data-contact]");
 if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();
 var s="";var h=a.getAttribute("href")||"";var i=h.indexOf("subject=");
 if(i>-1){try{s=decodeURIComponent(h.slice(i+8).split("&")[0])}catch(x){}}
 open(s);
});
})();
