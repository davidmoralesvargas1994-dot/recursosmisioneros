(function(){
var S=window.CANCIONES||[];var EN=function(){return !!(window.RMI18N&&window.RMI18N.en)};
var T=function(es,en){return EN()?en:es};
var SH=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],FL=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
var ALT={'E#':5,'B#':0,'Cb':11,'Fb':4};
function ni(n){if(ALT[n]!=null)return ALT[n];var i=SH.indexOf(n);return i<0?FL.indexOf(n):i}
var MAJ=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'],MIN=['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B'];
function keyInfo(k){var m=/^([A-G][#b]?)(m?)$/.exec(k||'C')||[0,'C',''];return{r:ni(m[1]),min:!!m[2]}}
function keyName(r,min){r=(r%12+12)%12;return min?MIN[r]+'m':MAJ[r]}
function useFlat(r,min){r=(r%12+12)%12;return min?[2,7,0,5,10,3].indexOf(r)>=0:[5,10,3,8,1].indexOf(r)>=0}
function tr(c,sem,flat){if(!sem)return c;return c.replace(/([A-G][#b]?)/g,function(n){var i=ni(n);if(i<0)return n;i=((i+sem)%12+12)%12;return(flat?FL:SH)[i]})}
function norm(s){return(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ')}
var IDX=S.map(function(s){var txt=s.L.map(function(l){return typeof l==='string'?l:(Array.isArray(l)?l[0]:'')}).join(' ');var first='';for(var i=0;i<s.L.length;i++){var l=s.L[i];var t=Array.isArray(l)?l[0]:'';if(t){first=t;break}}return{s:s,q:norm(s.n+' '+s.t+' '+txt),tq:norm(s.t),first:first}});
var list=document.getElementById('cn-l'),q=document.getElementById('cn-q'),cnt=document.getElementById('cn-c'),ord='n';
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function renderList(){var v=norm(q.value).trim();var a=IDX.slice();if(ord==='a')a.sort(function(x,y){return x.tq.localeCompare(y.tq)});
 if(v){var ws=v.split(/\s+/);a=a.filter(function(x){return ws.every(function(w){return x.q.indexOf(w)>=0})});a.sort(function(x,y){var px=x.tq.indexOf(v)>=0?0:1,py=y.tq.indexOf(v)>=0?0:1;return px-py})}
 cnt.textContent=v?(a.length+' '+T(a.length===1?'canción encontrada':'canciones encontradas',a.length===1?'song found':'songs found')):(S.length+' '+T('canciones','songs'));
 if(!a.length){list.innerHTML='<li class="vac">'+T('No encontramos esa canción. Prueba con otra palabra.','We couldn’t find that song. Try another word.')+'</li>';return}
 list.innerHTML=a.map(function(x){return '<li><button type="button" data-n="'+x.s.n+'"><span class="n">'+x.s.n+'</span><span class="t">'+esc(x.s.t)+'<small>'+esc(x.first)+'</small></span><span class="kk">'+esc(x.s.k||'')+'</span></button></li>'}).join('')}
q.addEventListener('input',renderList);
document.querySelectorAll('.cni .ord button').forEach(function(b){b.addEventListener('click',function(){ord=b.getAttribute('data-o');document.querySelectorAll('.cni .ord button').forEach(function(x){x.classList.toggle('on',x===b)});renderList()})});
list.addEventListener('click',function(e){var b=e.target.closest('button[data-n]');if(b)open(+b.getAttribute('data-n'))});
// viewer
var V=document.getElementById('cnv'),cur=null,sem=0,fsz=(window.innerWidth<520?15:18),lastFocus=null;
var $=function(id){return document.getElementById(id)};
function draw(){var s=cur,ki=keyInfo(s.k),r=ki.r+sem,flat=useFlat(r,ki.min);
 $('cnv-n').textContent=T('Canción ','Song ')+s.n;$('cnv-t').textContent=s.t;
 $('cnv-lt').textContent=T('Tono:','Key:');$('cnv-k').textContent=keyName(r,ki.min);
 $('cnv-r').textContent=T('Tono original ('+s.k+')','Original key ('+s.k+')');$('cnv-r').style.display=sem?'':'none';
 var ks='';for(var i=0;i<12;i++){var d=i-ki.r;var on=((d-sem)%12+12)%12===0;ks+='<button type="button" data-d="'+d+'" class="'+(on?'on ':'')+(i===ki.r?'or':'')+'"'+(i===ki.r?' title="'+T('Tono original','Original key')+'"':'')+'>'+keyName(i,ki.min)+'</button>'}
 $('cnv-ks').innerHTML=ks;
 var h='';s.L.forEach(function(l){
  if(typeof l==='string'&&!/\s/.test(l.trim())&&/^(Coro|Coda|Puente|Estribillo|Final|Intro)$/i.test(l.trim())){h+='<p class="sec">'+esc(l)+'</p>';return}
  if(typeof l==='string'){h+='<p class="ln">'+esc(l)+'</p>';return}
  var txt=l[0],cs=l[1];
  if(!txt){h+='<p class="ln co">'+cs.map(function(c){return '<b>'+esc(tr(c[1],sem,flat))+'</b>'}).join('')+'</p>';return}
  var out='',pos=cs.map(function(c){return c[0]});
  if(pos[0]>0)out+='<span class="sg"><b> </b><span>'+esc(txt.slice(0,pos[0]))+'</span></span>';
  cs.forEach(function(c,k){var a=c[0],b=k+1<cs.length?cs[k+1][0]:Math.max(txt.length,a);var seg=txt.slice(a,b);if(!seg)seg=' ';out+='<span class="sg"><b>'+esc(tr(c[1],sem,flat))+'</b><span>'+esc(seg)+'</span></span>'});
  h+='<p class="ln">'+out+'</p>'});
 $('cnv-s').innerHTML=h;$('cnv-s').style.fontSize=fsz+'px';
 $('cnv-d').textContent=T('↓ Descargar esta canción (PDF)','↓ Download this song (PDF)');
 $('cnv-x').setAttribute('aria-label',T('Cerrar','Close'))}
function open(n){var s=S.filter(function(x){return x.n===n})[0];if(!s)return;cur=s;sem=0;lastFocus=document.activeElement;draw();V.hidden=false;document.body.style.overflow='hidden';V.scrollTop=0;try{history.replaceState(null,'','#cancion-'+n)}catch(e){};$('cnv-x').focus()}
function close(){V.hidden=true;document.body.style.overflow='';try{history.replaceState(null,'',location.pathname+location.search)}catch(e){};if(lastFocus&&lastFocus.focus)lastFocus.focus()}
$('cnv-x').onclick=close;V.addEventListener('click',function(e){if(e.target===V)close()});
document.addEventListener('keydown',function(e){if(V.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
$('cnv-p').onclick=function(){sem++;if(sem>11)sem-=12;draw()};$('cnv-m').onclick=function(){sem--;if(sem<-11)sem+=12;draw()};
$('cnv-r').onclick=function(){sem=0;draw()};
$('cnv-ks').addEventListener('click',function(e){var b=e.target.closest('button[data-d]');if(b){sem=+b.getAttribute('data-d');draw()}});
$('cnv-fp').onclick=function(){fsz=Math.min(28,fsz+2);draw()};$('cnv-fm').onclick=function(){fsz=Math.max(12,fsz-2);draw()};
function step(d){var i=S.indexOf(cur)+d;if(i<0||i>=S.length)return;open(S[i].n)}
$('cnv-pv').onclick=function(){step(-1)};$('cnv-nx').onclick=function(){step(1)};
// PDF
function loadJsPDF(cb){if(window.jspdf)return cb();var s=document.createElement('script');s.src='/cancionero/jspdf.umd.min.js';s.onload=cb;s.onerror=function(){alert(T('No se pudo preparar el PDF. Revisa tu conexión.','Could not prepare the PDF. Check your connection.'));$('cnv-d').disabled=false};document.head.appendChild(s)}
function clean(t){return String(t).replace(/[“”«»]/g,'"').replace(/[‘’]/g,"'").replace(/…/g,'...').replace(/[–—]/g,'-').replace(/\u00a0/g,' ')}
function slug(t){return norm(t).trim().replace(/\s+/g,'-')}
$('cnv-d').onclick=function(){var btn=this;btn.disabled=true;loadJsPDF(function(){try{makePDF()}finally{btn.disabled=false}})};
function makePDF(){var s=cur,ki=keyInfo(s.k),r=ki.r+sem,flat=useFlat(r,ki.min),key=keyName(r,ki.min);
 var doc=new window.jspdf.jsPDF({unit:'pt',format:'a4'});var W=595.28,H=841.89,M=48;
 var NAVY=[15,24,46],GOLD=[183,121,31];
 function header(cont){doc.setFillColor.apply(doc,NAVY);doc.rect(0,0,W,cont?50:112,'F');doc.setTextColor(227,199,110);doc.setFont('helvetica','bold');doc.setFontSize(8.5);doc.text('CANCIONERO MISIONERO  ·  EVANGELIZANDO CON LA MÚSICA',M,cont?30:36);
  if(!cont){doc.setTextColor(255,255,255);doc.setFontSize(24);var tt=doc.splitTextToSize(clean(s.n+'. '+s.t),W-2*M-110);doc.text(tt[0],M,72);doc.setFillColor(245,197,24);doc.roundedRect(W-M-96,52,96,34,8,8,'F');doc.setTextColor.apply(doc,NAVY);doc.setFontSize(9);doc.text('TONO',W-M-48,64,{align:'center'});doc.setFontSize(15);doc.text(key,W-M-48,80,{align:'center'});
   doc.setTextColor(200,208,224);doc.setFont('helvetica','normal');doc.setFontSize(9);doc.text(sem?('Tono original: '+s.k):'Tono original',M,96)}}
 function footer(){doc.setDrawColor(230,232,238);doc.line(M,H-40,W-M,H-40);doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(130,138,154);doc.text('Compilación: Edinson Noé Papamija Samboni  ·  Diagramación: David Morales Vargas',M,H-26);doc.setTextColor.apply(doc,GOLD);doc.setFont('helvetica','bold');doc.text('www.RecursosMisioneros.org',W-M,H-26,{align:'right'})}
 // measure
 function lineH(l,fs){if(typeof l==='string')return /^(Coro|Coda|Puente)$/i.test(l.trim())?fs*1.9:fs*1.45;return l[0]?fs*2.55:fs*1.5}
 var fs=12,top0=140,bottom=H-56,avail=bottom-top0,total=0;s.L.forEach(function(l){total+=lineH(l,fs)});
 var cols=1,colW=W-2*M;
 if(total>avail){fs=10.5;var t2=0;s.L.forEach(function(l){t2+=lineH(l,fs)});
  doc.setFont('helvetica','normal');doc.setFontSize(fs);var maxw=0;s.L.forEach(function(l){var t=typeof l==='string'?l:l[0];maxw=Math.max(maxw,doc.getTextWidth(clean(t||'')))});
  if(t2/2<avail&&maxw<(W-2*M-24)/2-4){cols=2;colW=(W-2*M-24)/2;}else{fs=12}}
 header(false);var x0=M,y=top0,col=0,page=1;
 function newCol(){if(cols===2&&col===0){col=1;x0=M+colW+24;y=top0;doc.setDrawColor(235,237,242);doc.line(M+colW+12,top0-14,M+colW+12,bottom)}else{footer();doc.addPage();page++;header(true);col=0;x0=M;y=80;top0_=80}}
 var top0_=top0;
 s.L.forEach(function(l){var h=lineH(l,fs);if(y+h>bottom)newCol();
  if(typeof l==='string'){if(/^(Coro|Coda|Puente)$/i.test(l.trim())){y+=fs*0.7;doc.setFont('helvetica','bold');doc.setFontSize(fs*0.82);doc.setTextColor(43,76,155);doc.text(l.toUpperCase(),x0,y);y+=fs*1.2;return}
   doc.setFont('helvetica','normal');doc.setFontSize(fs);doc.setTextColor.apply(doc,NAVY);doc.text(clean(l),x0,y+fs);y+=h;return}
  var txt=clean(l[0]),cs=l[1];doc.setFont('helvetica','normal');doc.setFontSize(fs);var sp=doc.getTextWidth(' ');
  var xs=cs.map(function(c){var i=c[0];return x0+(i<=txt.length?doc.getTextWidth(txt.slice(0,i)):doc.getTextWidth(txt)+(i-txt.length)*sp)});
  doc.setFont('helvetica','bold');doc.setFontSize(fs*0.92);doc.setTextColor.apply(doc,GOLD);var last=-1e9;
  cs.forEach(function(c,k){var name=tr(c[1],sem,flat);var x=txt?Math.max(xs[k],last+4):Math.max(x0+k*0,last+(k?10:0));doc.text(name,x,y+fs*0.95);last=x+doc.getTextWidth(name)});
  if(txt){doc.setFont('helvetica','normal');doc.setFontSize(fs);doc.setTextColor.apply(doc,NAVY);doc.text(txt,x0,y+fs*2.1)}
  y+=h});
 footer();doc.save(String(s.n).padStart(3,'0')+'-'+slug(s.t)+'-'+key.replace('#','sost')+'.pdf')}
if(EN()){q.placeholder='Search by title, number or a line of the song';}
renderList();
var m=/^#cancion-(\d+)$/.exec(location.hash);if(m)setTimeout(function(){open(+m[1])},50);
window.addEventListener('rm:lang',function(){renderList();if(!V.hidden)draw()});
})();
