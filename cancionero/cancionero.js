(function(){
var S=window.CANCIONES||[],S2=window.CANCIONES2||[];S.forEach(function(x){x.v=1});S2.forEach(function(x){x.v=2});var VOLS={1:S,2:S2};var EN=function(){return !!(window.RMI18N&&window.RMI18N.en)};
var T=function(es,en){return EN()?en:es};
var SH=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],FL=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
var ALT={'E#':5,'B#':0,'Cb':11,'Fb':4};
function ni(n){if(ALT[n]!=null)return ALT[n];var i=SH.indexOf(n);return i<0?FL.indexOf(n):i}
var MAJ=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'],MIN=['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B'];
function keyInfo(k){var m=/^([A-G][#b]?)(m?)$/.exec(k||'C')||[0,'C',''];return{r:ni(m[1]),min:!!m[2]}}
function keyName(r,min){r=(r%12+12)%12;return min?MIN[r]+'m':MAJ[r]}
var LAT=false;try{LAT=localStorage.getItem('rm_nota')==='lat'}catch(e){}
var LATN={C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si'};
function nm(c){if(!LAT||!c)return c;return String(c).replace(/(^|\/)([A-G])/g,function(m,p,l){return p+LATN[l]})}
function useFlat(r,min){r=(r%12+12)%12;return min?[2,7,0,5,10,3].indexOf(r)>=0:[5,10,3,8,1].indexOf(r)>=0}
function tr(c,sem,flat){if(!sem)return c;return c.replace(/([A-G][#b]?)/g,function(n){var i=ni(n);if(i<0)return n;i=((i+sem)%12+12)%12;return(flat?FL:SH)[i]})}
function norm(s){return(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ')}
function mkIdx(s){var txt=s.L.map(function(l){return typeof l==='string'?l:(Array.isArray(l)?l[0]:'')}).join(' ');var first='';for(var i=0;i<s.L.length;i++){var l=s.L[i];var t=Array.isArray(l)?l[0]:'';if(t){first=t;break}}return{s:s,q:norm(s.n+' '+s.t+' '+txt),tq:norm(s.t),first:first}}
var IDX=S.map(mkIdx),IDX2=S2.map(mkIdx);
var list=document.getElementById('cn-l'),list2=document.getElementById('cn-l2'),q=document.getElementById('cn-q'),cnt=document.getElementById('cn-c'),cnt1=document.getElementById('cn-c1'),cnt2=document.getElementById('cn-c2'),ord='n',vsel=1,TB=[].slice.call(document.querySelectorAll('.cni .vtb button'));
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function filt(src,v){var a=src.slice();if(ord==='a')a.sort(function(x,y){return x.tq.localeCompare(y.tq)});
 if(v){var ws=v.split(/\s+/);a=a.filter(function(x){return ws.every(function(w){return x.q.indexOf(w)>=0})});a.sort(function(x,y){var px=x.tq.indexOf(v)>=0?0:1,py=y.tq.indexOf(v)>=0?0:1;return px-py})}return a}
function rows(a,v){if(!a.length)return '<li class="vac">'+T(v?'Sin resultados en este volumen.':'Sin canciones.',v?'No results in this volume.':'No songs.')+'</li>';
 return a.map(function(x){return '<li><button type="button" data-v="'+x.s.v+'" data-n="'+x.s.n+'"><span class="n">'+x.s.n+'</span><span class="t">'+esc(x.s.t)+'<small>'+esc(x.first)+'</small></span><span class="kk">'+esc(nm(x.s.k||''))+'</span></button></li>'}).join('')}
function renderList(){var v=norm(q.value).trim();var a=filt(IDX,v),b=filt(IDX2,v),tot=a.length+b.length;
 cnt.textContent=v?(tot+' '+T(tot===1?'canción encontrada':'canciones encontradas',tot===1?'song found':'songs found')):((S.length+S2.length)+' '+T('canciones','songs'));
 var pl=function(n){return n+' '+(n===1?T('canción','song'):T('canciones','songs'))};if(cnt1)cnt1.textContent=pl(a.length);if(cnt2)cnt2.textContent=pl(b.length);
 var c1=list.closest('.vb'),c2=list2&&list2.closest('.vb');if(c1&&c2){c1.classList.toggle('empty',!!v&&!a.length);c2.classList.toggle('empty',!!v&&!b.length)}
 list.innerHTML=rows(a,v);if(list2)list2.innerHTML=rows(b,v);
 if(TB[0]){document.getElementById('vt-c1').textContent=cnt1.textContent;document.getElementById('vt-c2').textContent=cnt2.textContent;if(v&&!(vsel===1?a:b).length&&tot)selVol(vsel===1?2:1)}}
// phones and the app: one volume at a time, chosen with the two halves of the bar
function selVol(n){vsel=n;TB.forEach(function(t,i){var on=i+1===n;t.classList.toggle('on',on);t.setAttribute('aria-selected',on?'true':'false');t.tabIndex=on?0:-1;document.getElementById('vb'+(i+1)).classList.toggle('act',on)})}
TB.forEach(function(t,i){t.addEventListener('click',function(){selVol(i+1);var w=t.closest('.vols');if(w.getBoundingClientRect().top<0)w.scrollIntoView({block:'start',behavior:'instant'})});t.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();selVol(i?1:2);TB[i?0:1].focus()}})});
q.addEventListener('input',renderList);
document.querySelectorAll('.cni .nota button').forEach(function(b){b.classList.toggle('on',(b.getAttribute('data-l')==='lat')===LAT);b.addEventListener('click',function(){LAT=b.getAttribute('data-l')==='lat';try{localStorage.setItem('rm_nota',LAT?'lat':'am')}catch(e){}document.querySelectorAll('.cni .nota button').forEach(function(x){x.classList.toggle('on',(x.getAttribute('data-l')==='lat')===LAT)});renderList();if(cur&&!V.hidden){draw();if(CD.classList.contains('on')&&window._lastC)showChord(window._lastC)}})});
document.querySelectorAll('.cni .ord:not(.nota) button').forEach(function(b){b.addEventListener('click',function(){ord=b.getAttribute('data-o');document.querySelectorAll('.cni .ord:not(.nota) button').forEach(function(x){x.classList.toggle('on',x===b)});renderList()})});
function lc(e){var b=e.target.closest('button[data-n]');if(b)open(+b.getAttribute('data-n'),+b.getAttribute('data-v')||1)}list.addEventListener('click',lc);if(list2)list2.addEventListener('click',lc);
// viewer
var V=document.getElementById('cnv'),cur=null,sem=0,fsz=(window.innerWidth<520?15:18),lastFocus=null;
var $=function(id){return document.getElementById(id)};
function draw(){var s=cur,ki=keyInfo(s.k),r=ki.r+sem,flat=useFlat(r,ki.min);
 $('cnv-n').textContent=T('Canción ','Song ')+s.n+' · Vol. '+(s.v||1);$('cnv-t').textContent=s.t;
 $('cnv-lt').textContent=T('Tono:','Key:');$('cnv-k').textContent=nm(keyName(r,ki.min));
 $('cnv-r').textContent=T('Tono original ('+nm(s.k)+')','Original key ('+nm(s.k)+')');$('cnv-r').style.display=sem?'':'none';
 var ks='';for(var i=0;i<12;i++){var d=i-ki.r;var on=((d-sem)%12+12)%12===0;ks+='<button type="button" data-d="'+d+'" class="'+(on?'on ':'')+(i===ki.r?'or':'')+'"'+(i===ki.r?' title="'+T('Tono original','Original key')+'"':'')+'>'+nm(keyName(i,ki.min))+'</button>'}
 $('cnv-ks').innerHTML=ks;
 $('cnv-th').innerHTML='<span class="n">🎵</span><span><b>'+T('Cambia el tono','Change the key')+'</b> '+T('al que mejor se acomode a tu voz: los acordes se ajustan solos.','to whatever suits your voice best: the chords adjust automatically.')+'</span>';
 var h='';s.L.forEach(function(l){
  if(typeof l==='string'&&!/\s/.test(l.trim())&&/^(Coro|Coda|Puente|Estribillo|Final|Intro)$/i.test(l.trim())){h+='<p class="sec">'+esc(l)+'</p>';return}
  if(typeof l==='string'){h+='<p class="ln">'+esc(l)+'</p>';return}
  var txt=l[0],cs=l[1];
  if(!txt){h+='<p class="ln co">'+cs.map(function(c){var n=tr(c[1],sem,flat);return '<b><button type="button" class="chd" data-c="'+esc(n)+'">'+esc(nm(n))+'</button></b>'}).join('')+'</p>';return}
  var out='',pos=cs.map(function(c){return c[0]});
  if(pos[0]>0)out+='<span class="sg"><b> </b><span>'+esc(txt.slice(0,pos[0]))+'</span></span>';
  cs.forEach(function(c,k){var a=c[0],b=k+1<cs.length?cs[k+1][0]:Math.max(txt.length,a);var seg=txt.slice(a,b);if(!seg)seg=' ';var n=tr(c[1],sem,flat);out+='<span class="sg"><b><button type="button" class="chd" data-c="'+esc(n)+'">'+esc(nm(n))+'</button></b><span>'+esc(seg)+'</span></span>'});
  h+='<p class="ln">'+out+'</p>'});
 var _I=INST[INS],_nm=(EN()?_I.en:_I.es).toLowerCase();
 var tip='<div class="tip"><span class="tc">G</span><span class="tx"><b>'+T('Toca el acorde','Tap the chord')+'</b> '+T('y escucha cómo suena y cómo se toca en '+(INS==='g'?'la ':'el ')+_nm+'.','to hear it and see how to play it on the '+_nm+'.')+'</span><span class="hd" aria-hidden="true">👆</span></div>';
 $('cnv-s').innerHTML=tip+h;$('cnv-s').style.fontSize=fsz+'px';
 var _tp=0;try{_tp=localStorage.getItem('rm_tip')}catch(e){}if(!_tp){var _f=$('cnv-s').querySelector('.chd');if(_f)_f.classList.add('pl')}
 $('cnv-d').textContent=T('↓ Descargar esta canción (PDF)','↓ Download this song (PDF)');
 $('cnv-x').setAttribute('aria-label',T('Cerrar','Close'))}
function open(n,v){v=v||1;var s=(VOLS[v]||S).filter(function(x){return x.n===n})[0];if(!s)return;cur=s;sem=0;if(window.cdIdle2)cdIdle2();lastFocus=document.activeElement;draw();V.hidden=false;document.body.style.overflow='hidden';V.scrollTop=0;try{history.replaceState(null,'',(v===2?'#v2-cancion-':'#cancion-')+n)}catch(e){};$('cnv-x').focus()}
function close(){callar();V.hidden=true;document.body.style.overflow='';try{history.replaceState(null,'',location.pathname+location.search)}catch(e){};if(lastFocus&&lastFocus.focus)lastFocus.focus()}
$('cnv-x').onclick=close;V.addEventListener('click',function(e){if(e.target===V)close()});
document.addEventListener('keydown',function(e){if(V.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
$('cnv-p').onclick=function(){sem++;if(sem>11)sem-=12;draw()};$('cnv-m').onclick=function(){sem--;if(sem<-11)sem+=12;draw()};
$('cnv-r').onclick=function(){sem=0;draw()};
$('cnv-ks').addEventListener('click',function(e){var b=e.target.closest('button[data-d]');if(b){sem=+b.getAttribute('data-d');draw()}});
$('cnv-fp').onclick=function(){fsz=Math.min(28,fsz+2);draw()};$('cnv-fm').onclick=function(){fsz=Math.max(12,fsz-2);draw()};
function step(d){var A=VOLS[cur.v]||S;var i=A.indexOf(cur)+d;if(i<0||i>=A.length)return;open(A[i].n,cur.v)}
$('cnv-pv').onclick=function(){step(-1)};$('cnv-nx').onclick=function(){step(1)};
// PDF
function loadJsPDF(cb){if(window.jspdf)return cb();var s=document.createElement('script');s.src='/cancionero/jspdf.umd.min.js';s.onload=cb;s.onerror=function(){alert(T('No se pudo preparar el PDF. Revisa tu conexión.','Could not prepare the PDF. Check your connection.'));$('cnv-d').disabled=false};document.head.appendChild(s)}
function clean(t){return String(t).replace(/[“”«»]/g,'"').replace(/[‘’]/g,"'").replace(/…/g,'...').replace(/[–—]/g,'-').replace(/\u00a0/g,' ')}
function slug(t){return norm(t).trim().replace(/\s+/g,'-')}
$('cnv-d').onclick=function(){var btn=this;btn.disabled=true;loadJsPDF(function(){try{makePDF()}finally{btn.disabled=false}})};
function makePDF(){var s=cur,ki=keyInfo(s.k),r=ki.r+sem,flat=useFlat(r,ki.min),key=nm(keyName(r,ki.min));
 var doc=new window.jspdf.jsPDF({unit:'pt',format:'a4'});var W=595.28,H=841.89,M=48;
 var NAVY=[15,24,46],GOLD=[183,121,31];
 function header(cont){doc.setFillColor.apply(doc,NAVY);doc.rect(0,0,W,cont?50:112,'F');doc.setTextColor(227,199,110);doc.setFont('helvetica','bold');doc.setFontSize(8.5);doc.text('CANCIONERO MISIONERO  ·  EVANGELIZANDO CON LA MÚSICA  ·  VOL. '+(s.v||1),M,cont?30:36);
  if(!cont){doc.setTextColor(255,255,255);doc.setFontSize(24);var tt=doc.splitTextToSize(clean(s.n+'. '+s.t),W-2*M-110);doc.text(tt[0],M,72);doc.setFillColor(245,197,24);doc.roundedRect(W-M-96,52,96,34,8,8,'F');doc.setTextColor.apply(doc,NAVY);doc.setFontSize(9);doc.text('TONO',W-M-48,64,{align:'center'});doc.setFontSize(15);doc.text(key,W-M-48,80,{align:'center'});
   doc.setTextColor(200,208,224);doc.setFont('helvetica','normal');doc.setFontSize(9);doc.text(sem?('Tono original: '+nm(s.k)):'Tono original',M,96)}}
 function footer(){doc.setDrawColor(230,232,238);doc.line(M,H-40,W-M,H-40);doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(130,138,154);doc.text((s.v===2?'Compilación: Hermanas Prado Montoya (Ruth - Cares)':'Compilación: Edinson Noé Papamija Samboni')+'  ·  Diagramación: David Morales Vargas',M,H-26);doc.setTextColor.apply(doc,GOLD);doc.setFont('helvetica','bold');doc.text('www.RecursosMisioneros.org',W-M,H-26,{align:'right'})}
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
  cs.forEach(function(c,k){var name=nm(tr(c[1],sem,flat));var x=txt?Math.max(xs[k],last+4):Math.max(x0+k*0,last+(k?10:0));doc.text(name,x,y+fs*0.95);last=x+doc.getTextWidth(name)});
  if(txt){doc.setFont('helvetica','normal');doc.setFontSize(fs);doc.setTextColor.apply(doc,NAVY);doc.text(txt,x0,y+fs*2.1)}
  y+=h});
 footer();doc.save(String(s.n).padStart(3,'0')+'-'+slug(s.t)+'-'+key.replace('#','sost')+'.pdf')}
if(EN()){q.placeholder='Search by title, number or a line of the song';}

// ---- chord diagrams ----
var CDB={"C":[[-1,3,2,0,1,0],[0,3,2,0,1,0]],"Db":[[-1,4,6,6,6,4],[0,1,3,3,3,1]],"C#":[[-1,4,6,6,6,4],[0,1,3,3,3,1]],"D":[[-1,-1,0,2,3,2],[0,0,0,1,3,2]],"Eb":[[-1,6,8,8,8,6],[0,1,3,3,3,1]],"D#":[[-1,6,8,8,8,6],[0,1,3,3,3,1]],"E":[[0,2,2,1,0,0],[0,2,3,1,0,0]],"F":[[-1,-1,3,2,1,1],[0,0,3,2,1,1]],"F#":[[2,4,4,3,2,2],[1,3,4,2,1,1]],"Gb":[[2,4,4,3,2,2],[1,3,4,2,1,1]],"G":[[3,2,0,0,0,3],[2,1,0,0,0,3]],"Ab":[[4,6,6,5,4,4],[1,3,4,2,1,1]],"G#":[[4,6,6,5,4,4],[1,3,4,2,1,1]],"A":[[-1,0,2,2,2,0],[0,0,1,2,3,0]],"Bb":[[-1,1,3,3,3,1],[0,1,3,3,3,1]],"A#":[[-1,1,3,3,3,1],[0,1,3,3,3,1]],"B":[[-1,2,4,4,4,2],[0,1,3,3,3,1]],"Cm":[[-1,3,5,5,4,3],[0,1,3,4,2,1]],"Dbm":[[-1,4,6,6,5,4],[0,1,3,4,2,1]],"C#m":[[-1,4,6,6,5,4],[0,1,3,4,2,1]],"Dm":[[-1,-1,0,2,3,1],[0,0,0,2,3,1]],"Ebm":[[-1,6,8,8,7,6],[0,1,3,4,2,1]],"D#m":[[-1,6,8,8,7,6],[0,1,3,4,2,1]],"Em":[[0,2,2,0,0,0],[0,2,3,0,0,0]],"Fm":[[1,3,3,1,1,1],[1,3,4,1,1,1]],"F#m":[[2,4,4,2,2,2],[1,3,4,1,1,1]],"Gbm":[[2,4,4,2,2,2],[1,3,4,1,1,1]],"Gm":[[3,5,5,3,3,3],[1,3,4,1,1,1]],"Abm":[[4,6,6,4,4,4],[1,3,4,1,1,1]],"G#m":[[4,6,6,4,4,4],[1,3,4,1,1,1]],"Am":[[-1,0,2,2,1,0],[0,0,2,3,1,0]],"Bbm":[[-1,1,3,3,2,1],[0,1,3,4,2,1]],"A#m":[[-1,1,3,3,2,1],[0,1,3,4,2,1]],"Bm":[[-1,2,4,4,3,2],[0,1,3,4,2,1]],"C°":[[-1,3,4,5,4,-1],[0,1,2,4,3,0]],"Db°":[[-1,4,5,6,5,-1],[0,1,2,4,3,0]],"C#°":[[-1,4,5,6,5,-1],[0,1,2,4,3,0]],"D°":[[-1,-1,0,1,3,1],[0,0,0,1,3,1]],"Eb°":[[-1,-1,1,2,4,2],[0,0,1,2,4,2]],"D#°":[[-1,-1,1,2,4,2],[0,0,1,2,4,2]],"E°":[[0,1,2,0,-1,-1],[0,1,2,0,0,0]],"F°":[[1,-1,3,1,0,-1],[2,0,4,3,0,0]],"F#°":[[2,-1,4,2,1,-1],[2,0,4,3,1,0]],"Gb°":[[2,-1,4,2,1,-1],[2,0,4,3,1,0]],"G°":[[3,-1,5,3,2,-1],[2,0,4,3,1,0]],"Ab°":[[4,-1,6,4,3,-1],[2,0,4,3,1,0]],"G#°":[[4,-1,6,4,3,-1],[2,0,4,3,1,0]],"A°":[[-1,0,1,2,1,-1],[0,0,1,3,2,0]],"Bb°":[[-1,1,2,3,2,-1],[0,1,2,4,3,0]],"A#°":[[-1,1,2,3,2,-1],[0,1,2,4,3,0]],"B°":[[-1,2,3,4,3,-1],[0,1,2,4,3,0]],"C7":[[-1,3,5,3,5,3],[0,1,3,1,4,1]],"Db7":[[-1,4,6,4,6,4],[0,1,3,1,4,1]],"C#7":[[-1,4,6,4,6,4],[0,1,3,1,4,1]],"D7":[[-1,-1,0,2,1,2],[0,0,0,2,1,3]],"Eb7":[[-1,6,8,6,8,6],[0,1,3,1,4,1]],"D#7":[[-1,6,8,6,8,6],[0,1,3,1,4,1]],"E7":[[0,2,0,1,0,0],[0,2,0,1,0,0]],"F7":[[1,3,1,2,1,1],[1,3,1,2,1,1]],"F#7":[[2,4,2,3,2,2],[1,3,1,2,1,1]],"Gb7":[[2,4,2,3,2,2],[1,3,1,2,1,1]],"G7":[[3,2,0,0,0,1],[3,2,0,0,0,1]],"Ab7":[[4,6,4,5,4,4],[1,3,1,2,1,1]],"G#7":[[4,6,4,5,4,4],[1,3,1,2,1,1]],"A7":[[-1,0,2,0,2,0],[0,0,2,0,3,0]],"Bb7":[[-1,1,3,1,3,1],[0,1,3,1,4,1]],"A#7":[[-1,1,3,1,3,1],[0,1,3,1,4,1]],"B7":[[-1,2,4,2,4,2],[0,1,3,1,4,1]],"Cmaj7":[[-1,3,2,0,0,0],[0,3,2,0,0,0]],"Dbmaj7":[[-1,4,6,5,6,4],[0,1,3,2,4,1]],"C#maj7":[[-1,4,6,5,6,4],[0,1,3,2,4,1]],"Dmaj7":[[-1,-1,0,2,2,2],[0,0,0,1,1,1]],"Ebmaj7":[[-1,6,8,7,8,6],[0,1,3,2,4,1]],"D#maj7":[[-1,6,8,7,8,6],[0,1,3,2,4,1]],"Emaj7":[[0,2,1,1,0,0],[0,3,1,2,0,0]],"Fmaj7":[[-1,-1,3,2,1,0],[0,0,3,2,1,0]],"F#maj7":[[2,4,3,3,2,2],[1,4,2,3,1,1]],"Gbmaj7":[[2,4,3,3,2,2],[1,4,2,3,1,1]],"Gmaj7":[[3,2,0,0,0,2],[2,1,0,0,0,3]],"Abmaj7":[[4,6,5,5,4,4],[1,4,2,3,1,1]],"G#maj7":[[4,6,5,5,4,4],[1,4,2,3,1,1]],"Amaj7":[[-1,0,2,1,2,0],[0,0,2,1,3,0]],"Bbmaj7":[[-1,1,3,2,3,1],[0,1,3,2,4,1]],"A#maj7":[[-1,1,3,2,3,1],[0,1,3,2,4,1]],"Bmaj7":[[-1,2,4,3,4,2],[0,1,3,2,4,1]]};
var CDBC={"C":[[3,2,1,1],[3,2,1,1]],"Db":[[4,3,2,2],[3,2,1,1]],"C#":[[4,3,2,2],[3,2,1,1]],"D":[[0,0,0,3],[0,0,0,1]],"Eb":[[1,1,1,4],[1,1,1,2]],"D#":[[1,1,1,4],[1,1,1,2]],"E":[[2,2,2,0],[1,1,1,0]],"F":[[0,3,3,1],[0,2,3,1]],"F#":[[1,4,0,2],[1,3,0,2]],"Gb":[[1,4,0,2],[1,3,0,2]],"G":[[2,0,1,0],[2,0,1,0]],"Ab":[[3,1,2,1],[3,1,2,1]],"G#":[[3,1,2,1],[3,1,2,1]],"A":[[0,2,3,2],[0,1,2,1]],"Bb":[[1,3,4,3],[1,2,4,3]],"A#":[[1,3,4,3],[1,2,4,3]],"B":[[2,1,0,0],[2,1,0,0]],"Cm":[[3,1,1,1],[2,1,1,1]],"Dbm":[[4,2,2,2],[2,1,1,1]],"C#m":[[4,2,2,2],[2,1,1,1]],"Dm":[[0,3,3,3],[0,1,1,1]],"Ebm":[[1,1,0,4],[1,1,0,2]],"D#m":[[1,1,0,4],[1,1,0,2]],"Em":[[2,2,1,0],[2,3,1,0]],"Fm":[[3,3,2,1],[3,4,2,1]],"F#m":[[0,4,0,2],[0,2,0,1]],"Gbm":[[0,4,0,2],[0,2,0,1]],"Gm":[[1,0,1,3],[1,0,2,3]],"Abm":[[2,1,2,0],[2,1,3,0]],"G#m":[[2,1,2,0],[2,1,3,0]],"Am":[[0,2,3,1],[0,2,3,1]],"Bbm":[[4,3,4,2],[3,2,4,1]],"A#m":[[4,3,4,2],[3,2,4,1]],"Bm":[[2,0,0,0],[1,0,0,0]],"C\u00b0":[[3,1,0,1],[3,1,0,2]],"Db\u00b0":[[4,2,1,2],[4,2,1,3]],"C#\u00b0":[[4,2,1,2],[4,2,1,3]],"D\u00b0":[[5,3,2,3],[4,2,1,3]],"Eb\u00b0":[[0,4,0,4],[0,1,0,2]],"D#\u00b0":[[0,4,0,4],[0,1,0,2]],"E\u00b0":[[7,5,4,5],[4,2,1,3]],"F\u00b0":[[2,3,2,0],[1,2,1,0]],"F#\u00b0":[[0,4,0,1],[0,2,0,1]],"Gb\u00b0":[[0,4,0,1],[0,2,0,1]],"G\u00b0":[[4,5,4,2],[2,4,3,1]],"Ab\u00b0":[[2,0,2,0],[1,0,2,0]],"G#\u00b0":[[2,0,2,0],[1,0,2,0]],"A\u00b0":[[0,1,3,1],[0,1,2,1]],"Bb\u00b0":[[4,2,4,2],[2,1,3,1]],"A#\u00b0":[[4,2,4,2],[2,1,3,1]],"B\u00b0":[[5,3,5,3],[2,1,3,1]],"C7":[[1,2,1,1],[1,2,1,1]],"Db7":[[2,3,2,2],[1,2,1,1]],"C#7":[[2,3,2,2],[1,2,1,1]],"D7":[[0,0,0,1],[0,0,0,1]],"Eb7":[[1,1,1,2],[1,1,1,2]],"D#7":[[1,1,1,2],[1,1,1,2]],"E7":[[2,2,2,3],[1,1,1,2]],"F7":[[3,3,3,4],[1,1,1,2]],"F#7":[[1,2,0,2],[1,2,0,3]],"Gb7":[[1,2,0,2],[1,2,0,3]],"G7":[[2,3,1,3],[2,3,1,4]],"Ab7":[[3,4,2,4],[2,3,1,4]],"G#7":[[3,4,2,4],[2,3,1,4]],"A7":[[0,2,1,2],[0,2,1,3]],"Bb7":[[1,3,2,3],[1,3,2,4]],"A#7":[[1,3,2,3],[1,3,2,4]],"B7":[[0,1,0,0],[0,1,0,0]],"Cmaj7":[[2,2,1,1],[2,3,1,1]],"Dbmaj7":[[3,3,2,2],[2,3,1,1]],"C#maj7":[[3,3,2,2],[2,3,1,1]],"Dmaj7":[[0,0,0,2],[0,0,0,1]],"Ebmaj7":[[1,1,1,3],[1,1,1,2]],"D#maj7":[[1,1,1,3],[1,1,1,2]],"Emaj7":[[2,2,2,4],[1,1,1,2]],"Fmaj7":[[3,3,3,5],[1,1,1,2]],"F#maj7":[[1,3,0,2],[1,3,0,2]],"Gbmaj7":[[1,3,0,2],[1,3,0,2]],"Gmaj7":[[2,4,1,3],[2,4,1,3]],"Abmaj7":[[3,5,2,4],[2,4,1,3]],"G#maj7":[[3,5,2,4],[2,4,1,3]],"Amaj7":[[0,2,2,2],[0,1,1,1]],"Bbmaj7":[[0,3,4,3],[0,1,2,1]],"A#maj7":[[0,3,4,3],[0,1,2,1]],"Bmaj7":[[1,1,0,0],[1,1,0,0]]};
var CDBU={"C":[[0,0,0,3],[0,0,0,3]],"Db":[[1,1,1,4],[1,1,1,2]],"C#":[[1,1,1,4],[1,1,1,2]],"D":[[2,2,2,0],[1,2,3,0]],"Eb":[[0,3,3,1],[0,2,3,1]],"D#":[[0,3,3,1],[0,2,3,1]],"E":[[1,4,0,2],[1,4,0,2]],"F":[[2,0,1,0],[2,0,1,0]],"F#":[[3,1,2,1],[3,1,2,1]],"Gb":[[3,1,2,1],[3,1,2,1]],"G":[[0,2,3,2],[0,1,3,2]],"Ab":[[1,3,4,3],[1,2,4,3]],"G#":[[1,3,4,3],[1,2,4,3]],"A":[[2,1,0,0],[2,1,0,0]],"Bb":[[3,2,1,1],[3,2,1,1]],"A#":[[3,2,1,1],[3,2,1,1]],"B":[[4,3,2,2],[3,2,1,1]],"Cm":[[0,3,3,3],[0,1,1,1]],"Dbm":[[1,1,0,4],[1,1,0,2]],"C#m":[[1,1,0,4],[1,1,0,2]],"Dm":[[2,2,1,0],[2,3,1,0]],"Ebm":[[3,3,2,1],[3,4,2,1]],"D#m":[[3,3,2,1],[3,4,2,1]],"Em":[[0,4,3,2],[0,3,2,1]],"Fm":[[1,0,1,3],[1,0,2,3]],"F#m":[[2,1,2,0],[2,1,3,0]],"Gbm":[[2,1,2,0],[2,1,3,0]],"Gm":[[0,2,3,1],[0,2,3,1]],"Abm":[[4,3,4,2],[3,2,4,1]],"G#m":[[4,3,4,2],[3,2,4,1]],"Am":[[2,0,0,0],[2,0,0,0]],"Bbm":[[3,1,1,1],[2,1,1,1]],"A#m":[[3,1,1,1],[2,1,1,1]],"Bm":[[4,2,2,2],[2,1,1,1]],"C\u00b0":[[5,3,2,3],[4,2,1,3]],"Db\u00b0":[[0,4,0,4],[0,1,0,2]],"C#\u00b0":[[0,4,0,4],[0,1,0,2]],"D\u00b0":[[7,5,4,5],[4,2,1,3]],"Eb\u00b0":[[2,3,2,0],[1,2,1,0]],"D#\u00b0":[[2,3,2,0],[1,2,1,0]],"E\u00b0":[[0,4,0,1],[0,2,0,1]],"F\u00b0":[[4,5,4,2],[2,4,3,1]],"F#\u00b0":[[2,0,2,0],[1,0,2,0]],"Gb\u00b0":[[2,0,2,0],[1,0,2,0]],"G\u00b0":[[0,1,3,1],[0,1,2,1]],"Ab\u00b0":[[4,2,4,2],[2,1,3,1]],"G#\u00b0":[[4,2,4,2],[2,1,3,1]],"A\u00b0":[[5,3,5,3],[2,1,3,1]],"Bb\u00b0":[[3,1,0,1],[3,1,0,2]],"A#\u00b0":[[3,1,0,1],[3,1,0,2]],"B\u00b0":[[4,2,1,2],[4,2,1,3]],"C7":[[0,0,0,1],[0,0,0,1]],"Db7":[[1,1,1,2],[1,1,1,2]],"C#7":[[1,1,1,2],[1,1,1,2]],"D7":[[2,2,2,3],[1,1,1,2]],"Eb7":[[3,3,3,4],[1,1,1,2]],"D#7":[[3,3,3,4],[1,1,1,2]],"E7":[[1,2,0,2],[1,2,0,3]],"F7":[[2,3,1,3],[2,3,1,4]],"F#7":[[3,4,2,4],[2,3,1,4]],"Gb7":[[3,4,2,4],[2,3,1,4]],"G7":[[0,2,1,2],[0,2,1,3]],"Ab7":[[1,3,2,3],[1,3,2,4]],"G#7":[[1,3,2,3],[1,3,2,4]],"A7":[[0,1,0,0],[0,1,0,0]],"Bb7":[[1,2,1,1],[1,2,1,1]],"A#7":[[1,2,1,1],[1,2,1,1]],"B7":[[2,3,2,2],[1,2,1,1]],"Cmaj7":[[0,0,0,2],[0,0,0,2]],"Dbmaj7":[[1,1,1,3],[1,1,1,2]],"C#maj7":[[1,1,1,3],[1,1,1,2]],"Dmaj7":[[2,2,2,4],[1,1,1,2]],"Ebmaj7":[[3,3,3,5],[1,1,1,2]],"D#maj7":[[3,3,3,5],[1,1,1,2]],"Emaj7":[[1,3,0,2],[1,3,0,2]],"Fmaj7":[[2,4,1,3],[2,4,1,3]],"F#maj7":[[3,5,2,4],[2,4,1,3]],"Gbmaj7":[[3,5,2,4],[2,4,1,3]],"Gmaj7":[[0,2,2,2],[0,1,1,1]],"Abmaj7":[[0,3,4,3],[0,1,2,1]],"G#maj7":[[0,3,4,3],[0,1,2,1]],"Amaj7":[[1,1,0,0],[1,1,0,0]],"Bbmaj7":[[2,2,1,1],[2,3,1,1]],"A#maj7":[[2,2,1,1],[2,3,1,1]],"Bmaj7":[[3,3,2,2],[2,3,1,1]]};
var INST={g:{db:CDB,st:['E','A','D','G','B','e'],es:'Guitarra',en:'Guitar',pdf:'/cancionero/guia-visual-de-acordes.pdf?v=3'},c:{db:CDBC,st:['A','D','F#','B'],es:'Cuatro venezolano',en:'Venezuelan cuatro',pdf:'/cancionero/guia-visual-de-acordes-cuatro.pdf?v=3'},u:{db:CDBU,st:['G','C','E','A'],es:'Ukelele',en:'Ukulele',pdf:'/cancionero/guia-visual-de-acordes-ukelele.pdf?v=3'}};
var INS='g';try{var _i=localStorage.getItem('rm_inst');if(INST[_i])INS=_i}catch(e){}

var RES={'C':'Do','C#':'Do sostenido','Db':'Re bemol','D':'Re','D#':'Re sostenido','Eb':'Mi bemol','E':'Mi','F':'Fa','F#':'Fa sostenido','Gb':'Sol bemol','G':'Sol','G#':'Sol sostenido','Ab':'La bemol','A':'La','A#':'La sostenido','Bb':'Si bemol','B':'Si'};
var REN={'C#':'C sharp','Db':'D flat','D#':'D sharp','Eb':'E flat','F#':'F sharp','Gb':'G flat','G#':'G sharp','Ab':'A flat','A#':'A sharp','Bb':'B flat'};
var FIX={'E#':'F','B#':'C','Cb':'B','Fb':'E'};
function lookup(c){c=String(c).replace(/[()]/g,'').split('/')[0];var m=/^([A-G][#b]?)(.*)$/.exec(c);if(!m)return null;var r=FIX[m[1]]||m[1],s=m[2],t;
 if(s===''||s==='M')t='';else if(s==='m')t='m';else if(s==='°'||s==='dim')t='°';else if(s==='7')t='7';else if(/^maj7|^M7/.test(s))t='maj7';else if(/^m/.test(s))t='m';else t='';
 var k=r+t;var en={'Db':'C#','D#':'Eb','Gb':'F#','G#':'Ab','A#':'Bb','C#':'Db','Eb':'D#','F#':'Gb','Ab':'G#','Bb':'A#'};
 var DB=INST[INS].db;var sh=DB[k]||DB[(en[r]||r)+t];if(!sh)return null;return{name:c,shape:k,root:r,type:t,sh:sh,approx:(r+s)!==k&&s!==''&&t!==s}}
function typeName(t){if(EN())return{'':'major','m':'minor','°':'diminished','7':'dominant seventh','maj7':'major seventh'}[t];return{'':'mayor','m':'menor','°':'disminuido','7':'séptima','maj7':'séptima mayor'}[t]}
function chordSVG(sh){var fr=sh[0],fg=sh[1],pos=fr.filter(function(v){return v>0}),mx=Math.max.apply(null,pos.concat([0])),mn=Math.min.apply(null,pos.length?pos:[1]);
 var ns=fr.length,base=mx<=4?1:mn,N=Math.max(4,mx-base+1),fw=Math.min(62,240/N),R=272,L=R-fw*N,top=18,rs=140/(ns-1),bot=top+140;
 var o='<svg viewBox="0 0 320 210" width="100%" role="img" aria-hidden="true"><rect x="'+L+'" y="'+(top-8)+'" width="'+(R-L)+'" height="'+(156)+'" fill="#634a3a" rx="3"/>';
 for(var i=0;i<=N;i++){var x=R-i*fw;o+='<line x1="'+x+'" y1="'+(top-8)+'" x2="'+x+'" y2="'+(bot+8)+'" stroke="#e8d9b5" stroke-width="'+(i===0&&base===1?6:2)+'"/>'}
 for(var r=0;r<ns;r++){var y=top+r*rs;o+='<line x1="'+L+'" y1="'+y+'" x2="'+R+'" y2="'+y+'" stroke="#e8d9b5" stroke-width="'+(ns===6?1.2+(5-r)*0.25:1.6)+'"/>';
  if(fr[r]<0)o+='<text x="292" y="'+(y+5)+'" font-size="15" font-weight="700" fill="#56607a" text-anchor="middle">×</text>';else if(fr[r]===0)o+='<circle cx="292" cy="'+y+'" r="7" fill="none" stroke="#56607a" stroke-width="2.4"/>'}
 for(var c=0;c<N;c++)o+='<text x="'+(R-(c+0.5)*fw)+'" y="'+(bot+30)+'" font-size="13" fill="#6b7489" text-anchor="middle">'+(base+c)+'</text>';
 // barre
 var bar=null;for(var r2=0;r2<ns;r2++){if(fg[r2]===1&&fr[r2]>0){if(!bar)bar={f:fr[r2],a:r2,b:r2};else if(fr[r2]===bar.f)bar.b=r2}}
 if(bar&&bar.b>bar.a){var bx=R-(bar.f-base+0.5)*fw;o+='<rect x="'+(bx-13)+'" y="'+(top+bar.a*rs-13)+'" width="26" height="'+((bar.b-bar.a)*rs+26)+'" rx="13" fill="#24507a" stroke="#fff" stroke-width="1.5"/><text x="'+bx+'" y="'+(top+((bar.a+bar.b)/2)*rs+5)+'" font-size="14" font-weight="800" fill="#fff" text-anchor="middle">1</text>'}
 for(var r3=0;r3<ns;r3++){if(fr[r3]>0&&!(bar&&bar.b>bar.a&&fg[r3]===1&&fr[r3]===bar.f)){var cx=R-(fr[r3]-base+0.5)*fw,cy=top+r3*rs;o+='<circle cx="'+cx+'" cy="'+cy+'" r="13" fill="#24507a" stroke="#fff" stroke-width="1.5"/>'+(fg[r3]?'<text x="'+cx+'" y="'+(cy+5)+'" font-size="14" font-weight="800" fill="#fff" text-anchor="middle">'+fg[r3]+'</text>':'')}}
 o+='</svg>';return{svg:o,base:base}}
var CD=document.getElementById('cnv-cd');
var IMG={g:'/img/guitarra-flotante.webp',c:'/img/cuatro-flotante.webp',u:'/img/ukelele-flotante.webp'};
function cdIdle(){var I=INST[INS],nm=EN()?I.en.toLowerCase():I.es.toLowerCase();CD.classList.remove('on');CD.innerHTML='<div class="idle i-'+INS+'"><img src="'+IMG[INS]+'" alt=""><p class="in">'+(EN()?I.en:I.es)+'</p><p>'+T('Toca un acorde de la canción para escucharlo y ver cómo se toca en '+(INS==='g'?'la ':'el ')+nm+'.','Tap a chord in the song to hear it and see how to play it on the '+nm+'.')+'</p></div>'}
// ---- chord sound (acordes-sonido.js) ----
var MUDO=false;try{MUDO=localStorage.getItem('rm_mudo')==='1'}catch(e){}
function sonar(c){var L=lookup(c);if(L&&window.RMSonido)window.RMSonido.play(INS,L.sh[0])}
function callar(){if(window.RMSonido)window.RMSonido.stop()}
function sonUI(){if(!window.RMSonido||!window.RMSonido.ok)return '';return '<div class="son"><button type="button" class="oir"><span aria-hidden="true">🔊</span> '+T('Escuchar','Listen')+'</button><button type="button" class="mudo" aria-pressed="'+MUDO+'">'+(MUDO?T('Sonido: no','Sound: off'):T('Sonido: sí','Sound: on'))+'</button></div>'}
function showChord(c){window._lastC=c;var L=lookup(c);CD.classList.add('on');
 if(!L){CD.innerHTML='<button type="button" class="cx" aria-label="'+T('Cerrar','Close')+'">✕</button><h4>'+esc(nm(c))+'</h4><p class="nf">'+T('Aún no tenemos el diagrama de este acorde.','We don’t have a diagram for this chord yet.')+'</p>';return}
 var d=chordSVG(L.sh),rn=EN()?((REN[L.root]||L.root)+' '+typeName(L.type)):(RES[L.root]+' '+typeName(L.type));
 var I=INST[INS];CD.innerHTML='<button type="button" class="cx" aria-label="'+T('Cerrar','Close')+'">✕</button><p class="kk">'+T('Acorde','Chord')+' · '+(EN()?I.en:I.es)+'</p><h4>'+esc(nm(c))+' <small>('+esc(rn)+')</small></h4>'+(L.approx?'<p class="ap">'+T('Se muestra la forma básica de ','Showing the basic shape of ')+esc(L.shape)+'</p>':'')+sonUI()+d.svg+'<p class="tr">'+T('Trastes','Frets')+': <b>'+L.sh[0].map(function(v){return v<0?'×':v}).join(' ')+'</b></p><p class="lg">'+I.st.join(' ')+' · '+T('de la '+I.st.length+'.ª a la 1.ª cuerda. ○ al aire · × no se toca',I.st.length+'th to 1st string. ○ open · × don’t play')+'</p><a class="gl" href="'+(EN()?I.pdf.replace('.pdf','-en.pdf'):I.pdf)+'" target="_blank" rel="noopener">'+T('Ver la guía completa de acordes','See the full chord guide')+'</a>'}
CD.addEventListener('click',function(e){if(e.target.closest('.oir')){sonar(window._lastC);return}var md=e.target.closest('.mudo');if(md){MUDO=!MUDO;try{localStorage.setItem('rm_mudo',MUDO?'1':'0')}catch(x){}if(MUDO)callar();showChord(window._lastC);var nb=CD.querySelector('.mudo');if(nb)nb.focus();return}if(e.target.closest('.cx')){callar();cdIdle();document.querySelectorAll('#cnv-s .chd.on').forEach(function(b){b.classList.remove('on')})}});
document.getElementById('cnv-s').addEventListener('click',function(e){var b=e.target.closest('.chd');if(!b)return;document.querySelectorAll('#cnv-s .chd.on').forEach(function(x){x.classList.remove('on')});b.classList.add('on');showChord(b.getAttribute('data-c'));if(!MUDO)sonar(b.getAttribute('data-c'));try{localStorage.setItem('rm_tip','1')}catch(x){}document.querySelectorAll('#cnv-s .chd.pl').forEach(function(x){x.classList.remove('pl')})});

cdIdle();window.cdIdle2=cdIdle;
function insUI(){var h='<span class="lb">'+T('¿Qué instrumento tocas?','Which instrument do you play?')+'</span>';['g','c','u'].forEach(function(k){h+='<button type="button" data-i="'+k+'" class="'+(k===INS?'on':'')+'"><img src="'+IMG[k]+'" alt="">'+(EN()?INST[k].en:INST[k].es.replace(' venezolano',''))+'</button>'});document.getElementById('cnv-in').innerHTML=h}
insUI();document.getElementById('cnv-in').addEventListener('click',function(e){var b=e.target.closest('button[data-i]');if(!b)return;INS=b.getAttribute('data-i');try{localStorage.setItem('rm_inst',INS)}catch(x){}insUI();var _tx=document.querySelector('#cnv-s .tip .tx');if(_tx){var _I=INST[INS],_nm=(EN()?_I.en:_I.es).toLowerCase();_tx.innerHTML='<b>'+T('Toca el acorde','Tap the chord')+'</b> '+T('y escucha cómo suena y cómo se toca en '+(INS==='g'?'la ':'el ')+_nm+'.','to hear it and see how to play it on the '+_nm+'.')}var on=document.querySelector('#cnv-s .chd.on');if(on){showChord(on.getAttribute('data-c'));if(!MUDO)sonar(on.getAttribute('data-c'))}else cdIdle()});
renderList();
var m=/^#(v2-)?cancion-(\d+)$/.exec(location.hash);if(m)setTimeout(function(){open(+m[2],m[1]?2:1)},50);
window.addEventListener('rm:lang',function(){renderList();if(!V.hidden)draw()});
})();
