/* ===== On Call Prep Cases - engine =====
   Data lives in the <script id="data-*"> blocks above: CHAPTERS, CASES, QS, IMGS.
   To add a chapter: use the "Add a chapter" page (paste JSON) or edit the data blocks. */
(function(){
"use strict";
function J(id){if(window.OCP&&OCP[id])return OCP[id];var el=document.getElementById(id);return el?JSON.parse(el.textContent):{};}
var IMGS=J("data-imgs"), BASE_CH=J("data-chapters"), CASES=J("data-cases"), BASE_QS=J("data-qs"), SLIDES=J("data-slides"), SIGNS=J("data-signs"), SYL=J("data-syllabus")||[];
var KEY="oncall_prep_cases_v1", EXAM=new Date(2026,11,23,8,0,0), START=new Date(2026,10,19);
var S;
function load(){try{S=JSON.parse(localStorage.getItem(KEY)||"null");}catch(e){S=null;}
 if(!S)S={};var d={xp:0,ans:{},read:{},cases:{},week:{},days:{},streak:0,last:"",custom:[],ach:{},goal:10,seen:0,open:{},syl:{},pace:0,target:""};
 for(var k in d){if(!(k in S))S[k]=d[k];}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
load();
var CH=[],QS=[];
function rebuild(){
 CH=BASE_CH.slice();QS=BASE_QS.slice();
 (S.custom||[]).forEach(function(c){if(c&&c.chapter){CH.push(c.chapter);(c.questions||[]).forEach(function(q){QS.push(q);});}});
 QS.forEach(function(q,i){q.id=q.id||("q"+i);});
 // spread across 5 weeks per chapter so every week has a mix
 var cnt={};QS.forEach(function(q){if(!q.wk){cnt[q.ch]=(cnt[q.ch]||0)+1;q.wk=((cnt[q.ch]-1)%5)+1;}});
}
rebuild();
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function $(id){return document.getElementById(id);}
function topicById(id){for(var i=0;i<CH.length;i++){var t=CH[i].topics||[];for(var j=0;j<t.length;j++){if(t[j].id===id)return{ch:CH[i],t:t[j]};}}return null;}
function chById(id){for(var i=0;i<CH.length;i++){if(CH[i].id===id)return CH[i];}return null;}
function today(){var d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();}
function scrollTop(){try{window.scrollTo(0,0);}catch(e){}}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}

/* ---- gamification ---- */
var RANKS=[[0,"Intern"],[150,"Junior Resident"],[400,"Resident"],[800,"Senior Resident"],[1400,"Chief Resident"],[2200,"Fellow"],[3200,"Consultant"]];
function rank(){var r=RANKS[0],n=null;for(var i=0;i<RANKS.length;i++){if(S.xp>=RANKS[i][0]){r=RANKS[i];n=RANKS[i+1]||null;}}return{r:r,n:n};}
function stamp(){var t=today();if(S.last!==t){var y=new Date();y.setDate(y.getDate()-1);var ys=y.getFullYear()+"-"+(y.getMonth()+1)+"-"+y.getDate();S.streak=(S.last===ys)?S.streak+1:1;S.last=t;}S.days[t]=(S.days[t]||0);}
function addXP(n,why){stamp();S.xp+=n;checkAch();save();hdr();if(why)toast("+"+n+" XP  "+why);}
var ACH=[["first","First answer","Answer 1 question",function(){return nAns()>=1;}],["ten","Warm up","10 questions answered",function(){return nAns()>=10;}],["fifty","On a roll","50 answered",function(){return nAns()>=50;}],["hundred","Century","100 answered",function(){return nAns()>=100;}],["all","Whole bank","Every question answered",function(){return nAns()>=QS.length;}],["acc","Sharp eye","80% accuracy after 30",function(){return nAns()>=30&&acc()>=80;}],["case5","Case hunter","5 lecture cases solved",function(){return Object.keys(S.cases).length>=5;}],["caseall","Slide master","All lecture cases solved",function(){return Object.keys(S.cases).length>=CASES.length;}],["read5","Reader","5 topics completed",function(){return Object.keys(S.read).length>=5;}],["readall","Cover to cover","All topics completed",function(){return Object.keys(S.read).length>=nTopics();}],["s3","3-day streak","Study 3 days in a row",function(){return S.streak>=3;}],["s7","7-day streak","Study 7 days in a row",function(){return S.streak>=7;}],["goal","Daily goal","Hit your daily goal",function(){return (S.days[today()]||0)>=S.goal;}],["adv25","Board ready","25 board-level correct",function(){var c=0;QS.forEach(function(q){if(q.lv==="ADV"&&S.ans[q.id]&&S.ans[q.id].ok)c++;});return c>=25;}]];
function checkAch(){ACH.forEach(function(a){if(!S.ach[a[0]]&&a[3]()){S.ach[a[0]]=1;setTimeout(function(){toast("Achievement: "+a[1]);},900);}});}
function nAns(){return Object.keys(S.ans).length;}
function acc(){var k=Object.keys(S.ans),c=0;k.forEach(function(x){if(S.ans[x].ok)c++;});return k.length?Math.round(100*c/k.length):0;}
function nTopics(){var n=0;CH.forEach(function(c){n+=(c.topics||[]).length;});return n;}
var tt;function toast(m){var t=$("toast");t.textContent=m;t.style.display="block";clearTimeout(tt);tt=setTimeout(function(){t.style.display="none";},2200);}
/* ---- syllabus tracker ---- */
function sylItems(){var a=[];SYL.forEach(function(s){s.items.forEach(function(i){a.push(i);});});return a;}
function itFrac(it){if(S.syl&&S.syl[it.id])return 1;if(!it.tp.length)return 0;var r=0;it.tp.forEach(function(t){if(S.read[t])r++;});return r/it.tp.length;}
function itDone(it){return itFrac(it)>=1;}
function sylStats(list){var t=list.length,d=0,c=0,p=0;list.forEach(function(i){var f=itFrac(i);if(f>=1)d++;else if(f>0)p++;if(i.tp.length)c++;});return {t:t,d:d,c:c,p:p,left:t-d};}
function activeDays(){var n=0;for(var k in S.days){if(S.days[k]>0)n++;}return n;}
function pace(){if(S.pace>0)return S.pace;var d=sylStats(sylItems()).d,ad=activeDays();return ad>=3&&d>0?Math.max(1,Math.round(d/ad*10)/10):3;}
function daysLeft(){return Math.ceil(sylStats(sylItems()).left/pace());}
function toTarget(){return null;if(!S.target)return null;var t=new Date(S.target+"T23:59:00");return Math.max(0,Math.ceil((t-new Date())/864e5));}
window.sylTick=function(id){S.syl=S.syl||{};if(S.syl[id])delete S.syl[id];else{S.syl[id]=1;addXP(5,"syllabus item");}save();hdr();render();};
window.setPace=function(v){S.pace=Math.max(0,parseFloat(v)||0);save();hdr();render();};
window.setTarget=function(v){S.target=v||"";save();render();};
window.sylTog=function(id){S.open["syl_"+id]=!S.open["syl_"+id];save();render();};
function sylPage(){var all=sylItems(),st=sylStats(all),pc=pace(),tt=toTarget();
 var h='<h2>Syllabus tracker</h2><div class="mut">ABR Essentials of Radiology study guide &middot; '+SYL.length+' sections &middot; '+st.t+' items. An item is done when every linked topic is marked complete, or when you tick it yourself (for items not in the app yet, tick once you have studied them elsewhere).</div>';
 h+='<div class="card hero">'+ringSvg(st.t?st.d/st.t:0,"#34d399")+'<div style="flex:1;min-width:200px"><div class="big">'+daysLeft()+' days</div><div class="mut">left to finish the syllabus at '+pc+' items/day'+(S.pace>0?'':' (auto)')+'</div><div style="margin-top:8px"><b>'+st.d+'</b> done &middot; <b>'+st.p+'</b> in progress &middot; <b>'+(st.t-st.d-st.p)+'</b> not started</div><div class="sm mut">Covered in this app: '+st.c+'/'+st.t+' items &middot; not in the app yet: '+(st.t-st.c)+'</div>'+(tt!==null?'<div class="sm" style="margin-top:4px">Target date: <b>'+tt+'</b> days away &middot; needs <b>'+(tt?Math.ceil(st.left/tt*10)/10:st.left)+'</b> items/day</div>':'')+'</div></div>';
 if(window.EXAMPLAN)h+=EXAMPLAN.card({left:st.left,unit:'syllabus items',need:st.left?daysLeft():0,what:'the ABR syllabus'});
 h+='<div class="card"><div class="row" style="align-items:center;gap:10px"><label class="sm">Items per study day <input type="number" min="0" step="0.5" value="'+(S.pace||"")+'" placeholder="auto ('+pc+')" style="width:90px" onchange="setPace(this.value)"></label></div><div class="sm mut" style="margin-top:6px">Auto pace = items you have finished per day you studied (3/day until you have 3 study days).</div></div>';
 SYL.forEach(function(s){var ss=sylStats(s.items),op=S.open["syl_"+s.id];
  h+='<div class="card" style="border-left:4px solid '+s.color+'"><div class="row" style="cursor:pointer;align-items:center" onclick="sylTog(\''+s.id+'\')"><b style="flex:1">'+esc(s.title)+'</b><span class="sm">'+ss.d+'/'+ss.t+' done</span><span class="pill">'+(ss.left?('~'+Math.ceil(ss.left/pc)+' days'):'complete')+'</span><span>'+(op?'&#9662;':'&#9656;')+'</span></div><div class="sm mut">In app: '+ss.c+'/'+ss.t+' items &middot; not covered: '+(ss.t-ss.c)+'</div><div class="bar" style="margin-top:4px"><i style="width:'+(ss.t?100*ss.d/ss.t:0)+'%;background:'+s.color+'"></i></div>';
  if(op){h+='<div style="margin-top:8px">';s.items.forEach(function(it){var f=itFrac(it),dn=f>=1,ic=dn?'<span style="color:#34d399">&#10003;</span>':(f>0?'<span style="color:#fbbf24">&#9680;</span>':(it.tp.length?'<span style="color:#22d3ee">&#9675;</span>':'<span style="color:#64748b">&#10007;</span>'));
   var links=it.tp.map(function(t){var tt2=topicById(t);return tt2?'<a href="#" onclick="go(\'t:'+t+'\');return false;" style="color:'+(S.read[t]?'#34d399':'#22d3ee')+'">'+esc(tt2.title)+'</a>':"";}).join(" &middot; ");
   h+='<div style="display:flex;gap:8px;padding:6px 0;border-top:1px solid var(--line)"><div style="width:18px">'+ic+'</div><div style="flex:1"><div>'+esc(it.t)+'</div><div class="sm">'+(links||'<span class="mut">Not covered in the app yet</span>')+'</div></div><label class="sm mut" style="white-space:nowrap"><input type="checkbox" '+(S.syl&&S.syl[it.id]?"checked":"")+' onchange="sylTick(\''+it.id+'\')"> done</label></div>';});h+='</div>';}
  h+='</div>';});
 return h;}
function topicById(id){for(var i=0;i<CH.length;i++){var t=CH[i].topics||[];for(var j=0;j<t.length;j++)if(t[j].id===id)return t[j];}return null;}
function hdr(){var rk=rank();$("hdrXP").innerHTML="<b>"+S.xp+"</b> XP &middot; "+rk.r[1];$("hdrDays").innerHTML=window.EXAMPLAN?"<b>"+EXAMPLAN.daysTo()+"</b> days to exam · "+daysLeft()+" to finish":"<b>"+daysLeft()+"</b> days to finish";$("hdrStreak").innerHTML="&#128293; <b>"+S.streak+"</b>";}

/* ---- images ---- */
function fig(id,cap){var s=SLIDES[id]||{};var src=IMGS[id]||"";return '<figure class="fig"><img loading="lazy" alt="'+esc(s.t||id)+'" src="'+src+'" data-lb="'+id+'"><figcaption>'+esc(cap||((s.n?s.n+" - ":"")+(s.t||"")))+'</figcaption></figure>';}
document.addEventListener("click",function(e){var el=e.target;if(el&&el.getAttribute&&el.getAttribute("data-lb")){openLB(el.src,el.alt);}else if(el&&el.getAttribute&&el.getAttribute("data-ext")){openLB(el.getAttribute("data-ext"),el.alt);}});
function openLB(src,cap){$("lbImg").src=src;$("lbCap").textContent=cap||"";$("lb").style.display="flex";}
window.closeLB=function(){$("lb").style.display="none";};

/* ---- sidebar ---- */
var cur="dash";
function chOfCur(){if(cur.indexOf("t:")!==0)return null;var o=topicById(cur.slice(2));return o?o.ch.id:null;}
function side(){var h='<input id="sq" placeholder="Search topics (e.g. torsion, Chance)" style="width:100%;margin:2px 0 6px;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--panel2);color:var(--tx);font-size:14px" oninput="sideFilter(this.value)">';
 var oc=chOfCur();
 h+='<h4>Start</h4>'+nav("dash","Dashboard","#22d3ee")+nav("syl","Syllabus tracker","#34d399")+nav("plan","Study plan","#22d3ee")+nav("how","How to use","#22d3ee");
 h+='<h4>Practice</h4>'+nav("cases","Lecture cases ("+CASES.length+")","#fbbf24")+nav("qb","Question bank ("+QS.length+")","#fbbf24")+nav("cards","Rapid recall cards","#fbbf24")+nav("slides","All slides ("+Object.keys(IMGS).length+")","#fbbf24");
 h+='<h4>Chapters ('+CH.length+')</h4>';
 CH.forEach(function(c,ci){var t=c.topics||[],r=0;t.forEach(function(x){if(S.read[x.id])r++;});var op=S.open[c.id]||oc===c.id;
  h+='<button class="nav chh" data-ch="'+c.id+'" onclick="togCh(\''+c.id+'\')" style="font-weight:700"><span class="dot" style="background:'+c.color+'"></span><span>'+(ci+1)+'. '+esc(c.title)+'</span><span class="tick" style="color:var(--mut)">'+r+'/'+t.length+' '+(op?'&#9662;':'&#9656;')+'</span></button><div class="chb" data-chb="'+c.id+'" style="display:'+(op?'block':'none')+';padding-left:10px">';
  t.forEach(function(x,ti){h+=nav("t:"+x.id,(ci+1)+"."+(ti+1)+" "+x.title,c.color,S.read[x.id]);});h+='</div>';});
 h+='<h4>Reference</h4>'+nav("signs","Signs library ("+SIGNS.length+")","#f87171")+nav("red","Red flags / never miss","#f87171")+nav("dec","How to decipher answers","#a78bfa")+nav("exam","Exam guide","#a78bfa")+nav("add","Add a chapter","#34d399")+nav("prog","Progress & backup","#34d399");
 $("side").innerHTML=h;}
function nav(id,label,col,done){return '<button class="nav'+(cur===id?" on":"")+'" onclick="go(\''+id+'\')"><span class="dot" style="background:'+col+'"></span><span>'+esc(label)+'</span>'+(done?'<span class="tick">&#10003;</span>':'')+'</button>';}
window.togCh=function(id){var oc=chOfCur();S.open[id]=!(S.open[id]||oc===id);save();side();};
window.sideFilter=function(v){v=(v||"").toLowerCase().trim();var bs=document.querySelectorAll("#side .nav");for(var i=0;i<bs.length;i++){var b=bs[i];if(b.classList.contains("chh"))continue;var on=b.getAttribute("onclick")||"";if(on.indexOf("t:")<0)continue;b.style.display=(!v||b.textContent.toLowerCase().indexOf(v)>=0)?"":"none";}
 var bl=document.querySelectorAll("#side .chb");for(var j=0;j<bl.length;j++){if(v)bl[j].style.display="block";else{var id=bl[j].getAttribute("data-chb");bl[j].style.display=(S.open[id]||chOfCur()===id)?"block":"none";}}};
window.go=function(id){cur=id;$("side").classList.remove("open");side();render();scrollTop();try{history.replaceState(null,"","#"+id);}catch(e){}};
window.toggleSide=function(){$("side").classList.toggle("open");};
window.tacc=function(b){b.parentNode.classList.toggle("open");};

function render(){var m=$("main");
 if(cur.indexOf("t:")===0){m.innerHTML=topicPage(cur.slice(2));loadExt(cur.slice(2));return;}
 var f={syl:sylPage,signs:signsPage,dash:dash,plan:plan,how:how,cases:casesPage,qb:qbPage,cards:cardsPage,slides:slidesPage,red:redPage,dec:decPage,exam:examPage,add:addPage,prog:progPage}[cur]||dash;
 m.innerHTML=f();if(cur==="qb")qbDraw();if(cur==="cards")cardDraw();if(cur==="cases")caseDraw();}

/* ---- dashboard ---- */
function ringSvg(p,col){var r=40,c=2*Math.PI*r,o=c*(1-p);return '<svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" stroke="#243044" stroke-width="10" fill="none"/><circle cx="50" cy="50" r="40" stroke="'+col+'" stroke-width="10" fill="none" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+o.toFixed(1)+'" transform="rotate(-90 50 50)" stroke-linecap="round"/><text x="50" y="56" fill="#e6edf3" font-size="18" font-weight="800" text-anchor="middle">'+Math.round(p*100)+'%</text></svg>';}
function dash(){var rk=rank(),done=S.days[today()]||0,nx=rk.n?Math.min(1,(S.xp-rk.r[0])/(rk.n[0]-rk.r[0])):1;
 var h='<h2>On Call Prep Cases</h2><div class="mut">ABR Essentials of Radiology syllabus</div>';var sst=sylStats(sylItems());
 h+='<div class="card hero">'+ringSvg(sst.t?sst.d/sst.t:0,"#34d399")+'<div style="flex:1;min-width:200px"><div class="big">'+daysLeft()+' days</div><div class="mut">left to finish the syllabus at '+pace()+' items/day</div><div class="sm" style="margin-top:4px">Syllabus: <b>'+sst.d+'/'+sst.t+'</b> done &middot; in app <b>'+sst.c+'</b> &middot; not covered <b>'+(sst.t-sst.c)+'</b>'+(toTarget()!==null?' &middot; target in <b>'+toTarget()+'</b> days':'')+'</div><div style="margin-top:8px">Today: <b>'+done+'/'+S.goal+'</b> questions &middot; streak <b>'+S.streak+'</b> &middot; '+rk.r[1]+'</div><div class="bar" style="margin-top:6px"><i style="width:'+(nx*100)+'%"></i></div><div class="sm mut">'+(rk.n?(rk.n[0]-S.xp)+" XP to "+rk.n[1]:"Top rank reached")+'</div></div></div>';
 if(window.EXAMPLAN)h+=EXAMPLAN.card({left:sst.left,unit:'syllabus items',need:sst.left?daysLeft():0,what:'the ABR syllabus'});
 h+='<div class="row"><button class="btn" onclick="quickStart(10)">Start today\'s 10</button><button class="btn g" onclick="go(\'syl\')">Syllabus tracker</button><button class="btn g" onclick="go(\'cases\')">Lecture cases</button><button class="btn g" onclick="contTopic()">Continue reading</button></div>';
 h+='<div class="one"><span class="lab">One thing today</span>'+esc(tipOfDay())+'</div>';
 h+='<h3>Section suites</h3><div class="grid">';
 CH.forEach(function(c){var t=c.topics||[],r=0;t.forEach(function(x){if(S.read[x.id])r++;});var qn=QS.filter(function(q){return q.ch===c.id;}),qa=qn.filter(function(q){return S.ans[q.id];}).length;
  h+='<div class="tile" style="--c:'+c.color+'" onclick="go(\'t:'+(t[0]?t[0].id:"")+'\')"><div style="font-weight:800">'+esc(c.title)+'</div><div class="sm mut">'+esc(c.blurb||"")+'</div><div class="sm" style="margin-top:6px">'+r+'/'+t.length+' topics &middot; '+qa+'/'+qn.length+' Qs</div><div class="bar" style="margin-top:4px"><i style="width:'+(t.length?100*r/t.length:0)+'%;background:'+c.color+'"></i></div></div>';});
 h+='</div><h3>Stats</h3><div class="grid"><div class="card"><div class="n big">'+nAns()+'</div><div class="mut">answered of '+QS.length+'</div></div><div class="card"><div class="big">'+acc()+'%</div><div class="mut">accuracy</div></div><div class="card"><div class="big">'+Object.keys(S.cases).length+'/'+CASES.length+'</div><div class="mut">lecture cases</div></div><div class="card"><div class="big">'+missed().length+'</div><div class="mut">to review (missed)</div></div></div>';
 h+='<h3>Achievements</h3><div>';ACH.forEach(function(a){h+='<span class="ach'+(S.ach[a[0]]?" got":"")+'" title="'+esc(a[2])+'">&#127941; '+esc(a[1])+'</span>';});h+='</div>';return h;}
var TIPS=["When the image already shows the diagnosis, 'next step' is treatment or referral, never another scan.","Grade solid organ injuries by the single worst finding.","Spleen intraparenchymal haematoma cut-off is 5 cm; liver is 10 cm.","Bright round focus that does not grow on delayed phase = pseudoaneurysm.","Gas around the kidney = retroperitoneal perforation (D2-D4, colon, rectum).","Pneumobilia is central; portal venous gas is peripheral.","Hypo-enhancing pancreatic mass = adenocarcinoma; hyper-enhancing = PNET.","Answer the clinical question, then look past it (satisfaction of search).","Never skip the scout image.","In a young woman with pelvic pain: hCG, then ultrasound."];
function tipOfDay(){return TIPS[new Date().getDate()%TIPS.length];}
window.contTopic=function(){for(var i=0;i<CH.length;i++){var t=CH[i].topics||[];for(var j=0;j<t.length;j++){if(!S.read[t[j].id]){go("t:"+t[j].id);return;}}}go("t:"+CH[0].topics[0].id);};

/* ---- study plan ---- */
var WEEKS=[["Week 1","19-25 Nov",["vasc","trauma"],"All 15 lecture cases first, then aortic/vascular and solid organ trauma"],["Week 2","26 Nov-2 Dec",["gi","abd2","pelvis"],"GI, hepatobiliary, pancreas, acute abdomen & GU, female pelvis & obstetrics"],["Week 3","3-9 Dec",["neuro","spine"],"Neuro emergencies, spine & neck"],["Week 4","10-16 Dec",["chest","peds"],"Chest emergencies and paediatric emergencies"],["Week 5","17-23 Dec",["msk","extra"],"MSK trauma, extra emergencies, then Mock 25 daily + missed queue + signs library"]];
function curWeek(){var d=Math.floor((new Date()-START)/864e5);return Math.min(5,Math.max(1,Math.floor(d/7)+1));}
function plan(){var cw=curWeek(),h='<h2>Study plan</h2><div class="mut">About 45-60 minutes a day: 1-2 topics + 10-15 questions. Every question is available at any time; weeks are only a suggested order. The "aim to finish by" dates spread the weeks you have not done evenly up to your finish-by date for the June/July exam.</div>',und=WEEKS.map(function(w,i){return S.week[i+1]?0:1;}),U=und.reduce(function(a,b){return a+b;},0),k=0;
 WEEKS.forEach(function(w,i){var n=i+1,qs=QS.filter(function(q){return q.wk===n;}),a=qs.filter(function(q){return S.ans[q.id];}).length,cs=w[2].map(chById).filter(function(x){return x;});
  h+='<div class="card wk'+(S.week[n]?" done":n===cw?" now":"")+'"><div class="row"><b>'+w[0]+'</b><span class="mut sm">'+w[1]+'</span>'+(!S.week[n]&&U&&window.EXAMPLAN?'<span class="sm">aim to finish by <b>'+EXAMPLAN.fmt(EXAMPLAN.deadline(++k/U))+'</b></span>':'')+(n===cw?'<span class="pill fy">this week</span>':'')+'</div><div class="sm">'+esc(w[3])+'</div><div class="sm mut">Question set: '+a+'/'+qs.length+' answered (FY + board mix from every chapter)</div><div class="row" style="margin-top:8px">'+cs.map(function(c){return '<button class="btn sm g" onclick="go(\'t:'+c.topics[0].id+'\')">Read: '+esc(c.title)+'</button>';}).join("")+'<button class="btn sm" onclick="startWeek('+n+')">Week '+n+' questions</button><label class="sm"><input type="checkbox" '+(S.week[n]?"checked":"")+' onchange="markWeek('+n+',this.checked)"> done</label></div></div>';});
 return h;}
window.markWeek=function(n,v){S.week[n]=v?1:0;if(v)addXP(30,"week complete");save();render();};
window.startWeek=function(n){qf={lv:"all",ch:"all",wk:String(n),mode:"all"};qset=[];go("qb");};

/* ---- topic page ---- */
function list(a,cls){if(!a||!a.length)return "";return '<ul class="c">'+a.map(function(x){return "<li>"+esc(x)+"</li>";}).join("")+"</ul>";}
function tbl(rows){if(!rows||!rows.length)return "";var h='<div class="tw"><table class="t">';rows.forEach(function(r,i){h+="<tr>"+r.map(function(c){return (i===0?"<th>":"<td>")+esc(c)+(i===0?"</th>":"</td>");}).join("")+"</tr>";});return h+"</table></div>";}
function acc2(title,body,open){return '<div class="acc'+(open?" open":"")+'"><button onclick="tacc(this)">'+title+'</button><div>'+body+'</div></div>';}
function topicPage(id){var o=topicById(id);if(!o)return "<p>Not found</p>";var t=o.t,c=o.ch;
 var all=[];CH.forEach(function(x){(x.topics||[]).forEach(function(y){all.push(y.id);});});var ix=all.indexOf(id);
 var h='<div class="sm" style="color:'+c.color+';font-weight:700">'+esc(c.title)+(t.lecture?' &middot; FROM YOUR LECTURE':' &middot; ADDED EMERGENCY CASE')+'</div><h2>'+esc(t.title)+'</h2>';
 h+='<div class="one"><span class="lab">The one-liner</span>'+esc(t.one)+'</div>';
 (t.slides||[]).forEach(function(s){h+=fig(s);});
 if(t.svg)h+='<figure class="fig" style="background:#0b1018">'+t.svg+'<figcaption>Schematic diagram (original teaching drawing, not a patient image)</figcaption></figure>';
 var cs=CASES.filter(function(x){return x.topic===id;});
 if(cs.length)h+='<div class="row"><button class="btn sm" onclick="openCase(\''+cs[0].id+'\')">Try the slide question first (commit, then reveal)</button></div>';
 h+=acc2("&#128269; Describe it (structured)","<p>"+esc(t.describe)+"</p>",true);
 h+=acc2("&#9989; Answer / impression","<p>"+esc(t.answer)+"</p>",!(t.slides&&t.slides.length));
 h+='<div class="note"><span class="lab">Key points</span>'+list(t.key)+'</div>';
 h+='<div class="warn"><span class="lab">Don\'t forget</span>'+list(t.dont)+'</div>';
 h+='<div class="miss"><span class="lab">Red flags</span>'+list(t.red)+'</div>';
 if(t.ddx&&t.ddx.length)h+=acc2("&#129504; Differential diagnosis","<div class='tw'><table class='t'><tr><th>Diagnosis</th><th>Discriminating feature</th></tr>"+t.ddx.map(function(r){return "<tr><td><b>"+esc(r[0])+"</b></td><td>"+esc(r[1])+"</td></tr>";}).join("")+"</table></div>",true);
 h+='<div class="pearl"><span class="lab">How to decipher the correct answer</span>'+esc(t.decipher)+'</div>';
 if(t.compare&&t.compare.length)h+=acc2("&#8644; Compare & contrast",tbl(t.compare),true);
 h+=acc2("&#127760; More images online (reputable sources)",'<div class="sm mut">Opens real cases at Radiopaedia, Radiology Assistant, RadioGraphics. Thumbnails below load live from Wikimedia Commons when you are online (they cannot load in the chat preview).</div><div class="lk">'+(t.links||[]).map(function(l){return '<a target="_blank" rel="noopener" href="'+esc(l[1])+'">'+esc(l[0])+' &#8599;</a>';}).join("")+'</div><div id="ext"><span class="sm mut">Loading online images...</span></div>',false);
 var tq=QS.filter(function(q){return q.tp===id;});
 h+='<div class="card"><div class="row"><b>'+tq.length+' questions on this topic</b><button class="btn sm" onclick="topicQuiz(\''+id+'\')">Quiz me</button></div></div>';
 h+='<div class="row" style="margin-top:14px">'+(ix>0?'<button class="btn g" onclick="go(\'t:'+all[ix-1]+'\')">&#8592; Previous</button>':'')+'<button class="btn" onclick="markRead(\''+id+'\')">'+(S.read[id]?"Completed &#10003;":"Mark complete (+20 XP)")+'</button>'+(ix<all.length-1?'<button class="btn g" onclick="go(\'t:'+all[ix+1]+'\')">Next &#8594;</button>':'')+'</div>';
 return h;}
window.markRead=function(id){if(!S.read[id]){S.read[id]=1;addXP(20,"topic complete");}side();render();};
window.topicQuiz=function(id){qf={lv:"all",ch:"all",wk:"all",mode:"all",tp:id};qset=[];go("qb");};
var extCache={};
function loadExt(id){var o=topicById(id),box=$("ext");if(!o||!box)return;var q=o.t.q||o.t.title;
 if(extCache[id]){box.innerHTML=extCache[id];return;}
 if(typeof fetch!=="function"){box.innerHTML='<span class="sm mut">Online images unavailable in this viewer - use the links above.</span>';return;}
 var url="https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=12&gsrsearch="+encodeURIComponent(q+" CT OR radiograph OR ultrasound")+"&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=420";
 fetch(url).then(function(r){return r.json();}).then(function(d){var p=(d&&d.query&&d.query.pages)||{},out=[];
  Object.keys(p).forEach(function(k){var ii=p[k].imageinfo&&p[k].imageinfo[0];if(!ii||!/\.(jpe?g|png)$/i.test(ii.url||""))return;var md=ii.extmetadata||{};var lic=(md.LicenseShortName&&md.LicenseShortName.value)||"";out.push('<figure><a href="'+esc(ii.descriptionurl)+'" target="_blank" rel="noopener"><img loading="lazy" src="'+esc(ii.thumburl||ii.url)+'" alt="'+esc(p[k].title)+'"></a><figcaption>'+esc(p[k].title.replace(/^File:/,"").slice(0,60))+(lic?" &middot; "+esc(lic):"")+'</figcaption></figure>');});
  var h=out.length?'<div class="ext">'+out.slice(0,8).join("")+'</div><div class="sm mut">Wikimedia Commons search results - verify against the Radiopaedia links; tap to see source & licence.</div>':'<span class="sm mut">No free images found for this term - use the Radiopaedia link above.</span>';
  extCache[id]=h;var b=$("ext");if(b&&cur==="t:"+id)b.innerHTML=h;}).catch(function(){var b=$("ext");if(b)b.innerHTML='<span class="sm mut">Offline or blocked by this viewer. Open the file in Safari/Chrome while online, or use the links above.</span>';});}

/* ---- lecture cases ---- */
var caseIx=0,casePick=null,caseOrder={};
function casesPage(){return '<h2>Lecture cases</h2><div class="mut">Every slide from your sessions, as a case (Session 1: 15 cases; Session 2: Guyana Residents Session Cases 8-16; Session 3: neuro & spine). Look, commit to an answer, then reveal the full teaching.</div><div id="caseBox"></div>';}
window.openCase=function(cid){for(var i=0;i<CASES.length;i++){if(CASES[i].id===cid)caseIx=i;}casePick=null;go("cases");};
function caseDraw(){var c=CASES[caseIx],o=topicById(c.topic),box=$("caseBox");if(!caseOrder[c.id])caseOrder[c.id]=shuffle(c.opts.map(function(x,i){return i;}));var ord=caseOrder[c.id];
 var h='<div class="row" style="margin:8px 0">'+CASES.map(function(x,i){return '<button class="fbtn'+(i===caseIx?" on":"")+'" onclick="caseGo('+i+')">'+(i+1)+(S.cases[x.id]?" &#10003;":"")+'</button>';}).join("")+'</div>';
 h+='<div class="card"><div class="sm mut">Case '+(caseIx+1)+' of '+CASES.length+'</div><h3 style="margin-top:2px">'+esc(c.title)+'</h3>';
 c.img.forEach(function(s){h+=fig(s);});
 h+='<p><b>'+esc(c.q)+'</b></p>';
 ord.forEach(function(oi,k){var cls="";if(casePick!==null){if(oi===c.ans)cls=" ok";else if(oi===casePick)cls=" no";}h+='<button class="opt'+cls+'" onclick="casePickF('+oi+')"><b>'+"ABCDE"[k]+'</b>'+esc(c.opts[oi])+'</button>';});
 if(casePick!==null&&o){var t=o.t;h+='<div class="'+(casePick===c.ans?"pearl":"miss")+'"><span class="lab">'+(casePick===c.ans?"Correct":"Not quite")+'</span>'+esc(c.opts[c.ans])+'</div>';
  h+='<div class="note"><span class="lab">Describe</span>'+esc(t.describe)+'</div><div class="one"><span class="lab">Answer</span>'+esc(t.answer)+'</div><div class="pearl"><span class="lab">How to decipher</span>'+esc(t.decipher)+'</div><div class="miss"><span class="lab">Red flags</span>'+list(t.red)+'</div><button class="btn g sm" onclick="go(\'t:'+t.id+'\')">Open full topic page</button>';}
 h+='</div><div class="row">'+(caseIx>0?'<button class="btn g" onclick="caseGo('+(caseIx-1)+')">&#8592; Previous</button>':'')+(caseIx<CASES.length-1?'<button class="btn" onclick="caseGo('+(caseIx+1)+')">Next case &#8594;</button>':'')+'</div>';
 box.innerHTML=h;}
window.caseGo=function(i){caseIx=i;casePick=null;caseDraw();scrollTop();};
window.casePickF=function(oi){if(casePick!==null)return;casePick=oi;var c=CASES[caseIx];if(!S.cases[c.id]){S.cases[c.id]=oi===c.ans?2:1;addXP(oi===c.ans?15:5,oi===c.ans?"case solved":"case reviewed");}caseDraw();};

/* ---- question bank ---- */
var qf={lv:"all",ch:"all",wk:"all",mode:"all"},qset=[],qi=0,qpick=null,qord=[],qscore=0;
function missed(){return QS.filter(function(q){return S.ans[q.id]&&!S.ans[q.id].ok;});}
function qbPage(){return '<h2>Question bank</h2><div class="mut">'+QS.length+' questions: '+QS.filter(function(q){return q.lv==="FY";}).length+' first-year (beginner) + '+QS.filter(function(q){return q.lv==="ADV";}).length+' board level. Answer order reshuffles every time.</div><div class="card" id="qfil"></div><div id="qbox"></div>';}
function fb(group,val,label){return '<button class="fbtn'+(String(qf[group])===String(val)?" on":"")+'" onclick="setF(\''+group+'\',\''+val+'\')">'+label+'</button>';}
window.setF=function(g,v){qf[g]=v;delete qf.tp;qset=[];qbDraw();};
window.quickStart=function(n){qf={lv:"all",ch:"all",wk:"all",mode:"quick"+n};qset=[];go("qb");};
function qbDraw(){var f='<div class="sm mut">Level</div>'+fb("lv","all","All")+fb("lv","FY","First-year")+fb("lv","ADV","Board level");
 f+='<div class="sm mut" style="margin-top:6px">Chapter</div>'+fb("ch","all","All");CH.forEach(function(c){f+=fb("ch",c.id,c.title);});
 f+='<div class="sm mut" style="margin-top:6px">Week</div>'+fb("wk","all","All");for(var w=1;w<=5;w++)f+=fb("wk",w,"Week "+w);
 f+='<div class="sm mut" style="margin-top:6px">Mode</div>'+fb("mode","all","Whole set")+fb("mode","quick10","Quick 10")+fb("mode","quick25","Mock 25")+fb("mode","unseen","Unseen only")+fb("mode","missed","Missed ("+missed().length+")");
 if(qf.tp){var o=topicById(qf.tp);f+='<div class="sm" style="margin-top:6px">Topic filter: <b>'+esc(o?o.t.title:qf.tp)+'</b> <button class="fbtn" onclick="setF(\'mode\',\'all\')">clear</button></div>';}
 $("qfil").innerHTML=f;
 if(!qset.length){var pool=QS.filter(function(q){return (qf.lv==="all"||q.lv===qf.lv)&&(qf.ch==="all"||q.ch===qf.ch)&&(qf.wk==="all"||String(q.wk)===String(qf.wk))&&(!qf.tp||q.tp===qf.tp);});
  if(qf.mode==="unseen")pool=pool.filter(function(q){return !S.ans[q.id];});if(qf.mode==="missed")pool=pool.filter(function(q){return S.ans[q.id]&&!S.ans[q.id].ok;});
  pool=shuffle(pool);if(qf.mode==="quick10")pool=pool.slice(0,10);if(qf.mode==="quick25")pool=pool.slice(0,25);qset=pool;qi=0;qpick=null;qscore=0;qord=[];}
 qDraw();}
function qDraw(){var b=$("qbox");if(!qset.length){b.innerHTML='<div class="card">No questions match these filters.</div>';return;}
 if(qi>=qset.length){b.innerHTML='<div class="card"><h3>Set complete</h3><div class="big">'+qscore+'/'+qset.length+'</div><div class="mut">'+Math.round(100*qscore/qset.length)+'%</div><div class="row" style="margin-top:10px"><button class="btn" onclick="newSet()">New set</button><button class="btn g" onclick="setF(\'mode\',\'missed\')">Review missed</button></div></div>';return;}
 var q=qset[qi];if(!qord.length)qord=shuffle(q.o.map(function(x,i){return i;}));var o=topicById(q.tp);
 var h='<div class="card"><div class="row sm"><span class="pill '+(q.lv==="FY"?"fy":"adv")+'">'+(q.lv==="FY"?"FIRST-YEAR":"BOARD")+'</span><span class="mut">'+(qi+1)+' / '+qset.length+' &middot; week '+q.wk+(o?' &middot; '+esc(o.t.title):'')+'</span><span style="margin-left:auto">score '+qscore+'</span></div><div class="bar" style="margin:8px 0"><i style="width:'+(100*qi/qset.length)+'%"></i></div>';
 if(q.img&&IMGS[q.img])h+=fig(q.img);
 h+='<p style="font-size:16px"><b>'+esc(q.s)+'</b></p>';
 qord.forEach(function(oi,k){var cls="";if(qpick!==null){if(oi===0)cls=" ok";else if(oi===qpick)cls=" no";}h+='<button class="opt'+cls+'" onclick="qPick('+oi+')"><b>'+"ABCDEFG"[k]+'</b>'+esc(q.o[oi])+'</button>';});
 if(qpick!==null){h+='<div class="'+(qpick===0?"pearl":"miss")+'"><span class="lab">'+(qpick===0?"Correct":"Answer: "+esc(q.o[0]))+'</span>'+esc(q.e)+'</div>';if(o)h+='<div class="sm"><a href="#" onclick="go(\'t:'+o.t.id+'\');return false;">Review topic: '+esc(o.t.title)+'</a></div>';h+='<div class="row" style="margin-top:10px"><button class="btn" onclick="qNext()">Next &#8594;</button></div>';}
 b.innerHTML=h+'</div>';}
window.qPick=function(oi){if(qpick!==null)return;qpick=oi;var q=qset[qi],ok=oi===0;if(ok)qscore++;var first=!S.ans[q.id];S.ans[q.id]={ok:ok,t:Date.now()};stamp();S.days[today()]=(S.days[today()]||0)+1;
 if(ok)addXP(q.lv==="ADV"?12:8,first?"correct":"correct (review)");else{save();checkAch();hdr();}
 if(S.days[today()]===S.goal)toast("Daily goal reached! Stop here or keep going.");qDraw();};
window.newSet=function(){qset=[];qbDraw();};
window.qNext=function(){qi++;qpick=null;qord=[];qDraw();scrollTop();};

/* ---- recall cards (auto-built from key points & red flags) ---- */
var cards=[],ci=0,cflip=false,cfilter="all";
function buildCards(){cards=[];CH.forEach(function(c){(c.topics||[]).forEach(function(t){(t.key||[]).forEach(function(k){cards.push({ch:c.id,f:t.title+" - key point",b:k});});(t.ddx||[]).slice(0,4).forEach(function(d){cards.push({ch:c.id,f:t.title+": what distinguishes "+d[0]+"?",b:d[1]});});cards.push({ch:c.id,f:t.title+": one-liner?",b:t.one});});});}
function cardsPage(){buildCards();var h='<h2>Rapid recall cards</h2><div class="mut">Tap the card to flip. Built from every topic\'s key points, differentials and one-liners.</div><div class="row">';h+='<button class="fbtn'+(cfilter==="all"?" on":"")+'" onclick="cf(\'all\')">All</button>';CH.forEach(function(c){h+='<button class="fbtn'+(cfilter===c.id?" on":"")+'" onclick="cf(\''+c.id+'\')">'+esc(c.title)+'</button>';});return h+'</div><div id="cbox"></div>';}
window.cf=function(v){cfilter=v;ci=0;cflip=false;render();};
function cardDraw(){var set=cards.filter(function(c){return cfilter==="all"||c.ch===cfilter;});if(!set.length){$("cbox").innerHTML="";return;}ci=(ci+set.length)%set.length;var c=set[ci];
 $("cbox").innerHTML='<div class="card fc" onclick="flip()">'+(cflip?'<div><div class="sm mut">answer</div>'+esc(c.b)+'</div>':'<div><div class="sm mut">'+(ci+1)+' / '+set.length+'</div>'+esc(c.f)+'</div>')+'</div><div class="row"><button class="btn g" onclick="cmove(-1)">&#8592;</button><button class="btn" onclick="flip()">Flip</button><button class="btn g" onclick="cmove(1)">&#8594;</button><button class="btn g" onclick="cshuf()">Shuffle</button></div>';}
window.flip=function(){cflip=!cflip;cardDraw();if(cflip){S.seen++;if(S.seen%10===0)addXP(5,"10 cards");save();}};
window.cmove=function(d){ci+=d;cflip=false;cardDraw();};window.cshuf=function(){cards=shuffle(cards);ci=0;cflip=false;cardDraw();};

/* ---- slides gallery ---- */
function slidesPage(){var h='<h2>All lecture slides</h2><div class="mut">All '+Object.keys(IMGS).length+' screenshots, in presentation order. Tap any image to enlarge. Duplicate frames are kept.</div>';
 Object.keys(SLIDES).sort(function(a,b){return SLIDES[a].o-SLIDES[b].o;}).forEach(function(id){var s=SLIDES[id],o=topicById(s.tp);h+=fig(id);if(o)h+='<div class="sm" style="margin:-4px 0 14px"><a href="#" onclick="go(\'t:'+o.t.id+'\');return false;">&#8594; '+esc(o.t.title)+'</a></div>';});return h;}

/* ---- signs library ---- */
function signsPage(){var h='<h2>Signs library</h2><div class="mut">'+SIGNS.length+' named signs. Type to filter; tap a sign to reveal what it means.</div><input placeholder="Filter signs" oninput="signF(this.value)" style="width:100%;margin:10px 0;padding:9px 12px;border-radius:10px;border:1px solid var(--line);background:var(--panel2);color:var(--tx)"><div id="signL">';
 SIGNS.forEach(function(g){h+='<div class="card sg" data-t="'+esc((g[0]+" "+g[1]+" "+g[2]).toLowerCase())+'" onclick="this.querySelector(\'.ans\').style.display=\'block\'" style="cursor:pointer;padding:10px 14px;margin:8px 0"><b>'+esc(g[0])+'</b> <span class="mut sm">- '+esc(g[1])+'</span><div class="ans" style="display:none;color:var(--cy);font-weight:700;margin-top:4px">&#8594; '+esc(g[2])+'</div></div>';});
 return h+'</div>';}
window.signF=function(v){v=(v||"").toLowerCase();var c=document.querySelectorAll("#signL .sg");for(var i=0;i<c.length;i++){c[i].style.display=(!v||c[i].getAttribute("data-t").indexOf(v)>=0)?"":"none";}};
/* ---- reference ---- */
function redPage(){var h='<h2>Red flags / never miss</h2><div class="mut">Things that change management tonight. Phone the referring team.</div>';CH.forEach(function(c){h+='<h3 style="color:'+c.color+'">'+esc(c.title)+'</h3>';(c.topics||[]).forEach(function(t){h+='<div class="miss"><span class="lab"><a href="#" style="color:inherit" onclick="go(\'t:'+t.id+'\');return false;">'+esc(t.title)+'</a></span>'+list(t.red)+'</div>';});});return h;}
function decPage(){var h='<h2>How to decipher the correct answer</h2><div class="pearl"><span class="lab">Universal method</span><ul class="c"><li>Read the stem LAST line first: is it asking diagnosis, next step, grade, or describe/DDx?</li><li>Look at the image before the options - commit to what you see.</li><li>Use the clinical clue (age, sex, trauma, weight loss, hCG) to rank differentials.</li><li>For "next step": if the image already proves the diagnosis, choose treatment/referral, not another test.</li><li>For grading: find the single worst finding; vascular injury and peritoneal bleeding push grade up.</li><li>Eliminate options that are a different density (bright vs dark), wrong location, or wrong mechanism.</li></ul></div>';
 CH.forEach(function(c){(c.topics||[]).forEach(function(t){h+='<div class="card"><b style="color:'+c.color+'">'+esc(t.title)+'</b><div>'+esc(t.decipher)+'</div>'+(t.compare&&t.compare.length?tbl(t.compare):"")+'</div>';});});return h;}
function examPage(){return '<h2>Exam guide - Prep for Call</h2><div class="card"><b>Format to expect</b><ul class="c"><li>Image-based single best answer: "What is the next step", "What is the finding concerning for", "Most likely cause".</li><li>Viva style "Describe, Grade?" and "Describe, DDx" - you speak a structured report.</li><li>Emergency focus: vascular, trauma (AAST), acute abdomen, gynae, chest, neuro.</li></ul></div><div class="note"><span class="lab">The describe template (say it aloud)</span><ul class="c"><li>Modality, phase, plane(s).</li><li>The main abnormality: organ, location, size, density/enhancement, shape.</li><li>Effects: mass effect, haemorrhage, free gas/fluid, vascular involvement.</li><li>Relevant negatives (e.g. no active extravasation).</li><li>Impression: one line + grade/classification.</li><li>Next step and who you would call.</li></ul></div><div class="warn"><span class="lab">Critical result communication</span>Ruptured AAA, aortic dissection, active haemorrhage, free gas, closed-loop obstruction, ectopic, torsion: phone the treating team and document name/time.</div><div class="pearl"><span class="lab">Final week</span>Do Mock 25 daily, then clear the Missed queue. Re-read Red flags the night before.</div>';}
function how(){return '<h2>How to use</h2><div class="card"><ul class="c"><li><b>Don\'t overwhelm yourself:</b> one topic + Today\'s 10 a day is enough.</li><li><b>Lecture cases</b>: every slide as a commit-then-reveal case.</li><li><b>Topic pages</b>: one-liner, inline slides, describe, answer, key points, don\'t forget, red flags, DDx, how to decipher, compare tables, online images.</li><li><b>Question bank</b>: '+QS.length+' questions, filter by first-year/board, chapter, week; missed queue.</li><li><b>Progress</b> saves automatically in this browser. Use Progress & backup to export/import it between devices.</li><li>Works offline. Online images and Radiopaedia links need internet and a normal browser (not the chat preview).</li></ul></div><div class="note"><span class="lab">Coverage</span>'+CH.length+' chapters spanning the emergency radiology curriculum of your earlier sources (On Call Radiology, Emergency Radiology, The Requisites, neck emergencies and head CT/paediatric lectures), written as original teaching from standard radiology knowledge (AAST 2018, ACR, revised Atlanta, Young-Burgess, Salter-Harris etc.) with Radiopaedia / Radiology Assistant / RadioGraphics links on every topic. Diagrams marked SCHEMATIC are original drawings.</div><div class="note"><span class="lab">Note on the slide answers</span>Answers for the AAA, splenic pseudoaneurysm and pancreas slides match the standard answer. The gallbladder/duodenum, 19F pelvis and rectal DDx slides are my teaching interpretations of the images - check them against the presenter\'s key. Session 2 (Guyana Residents Session, Cases 8-16): volvulus, pancreatitis, pneumoperitoneum, ureteric injury and intussusception match the standard reads; Case 9, the supine mobile film, Case 13 and Case 16 (partly hidden by the Zoom banner) are my teaching interpretations. Session 3 (neuro & spine, N. Kapil) answers follow the slide titles.</div>';}
function progPage(){return '<h2>Progress & backup</h2><div class="card">XP '+S.xp+' &middot; answered '+nAns()+' &middot; accuracy '+acc()+'% &middot; topics '+Object.keys(S.read).length+'/'+nTopics()+'</div><div class="card"><b>Daily goal</b><div class="row">'+[5,10,15,20,30].map(function(n){return '<button class="fbtn'+(S.goal===n?" on":"")+'" onclick="setGoal('+n+')">'+n+'</button>';}).join("")+'</div></div><div class="card"><b>Backup</b><div class="row" style="margin-top:6px"><button class="btn" onclick="exportP()">Copy progress code</button><button class="btn g" onclick="importP()">Restore from code below</button><button class="btn g" onclick="resetP()">Reset</button></div><textarea id="pbox" placeholder="Progress code appears / paste here"></textarea></div>';}
window.setGoal=function(n){S.goal=n;save();render();};
window.exportP=function(){var t=JSON.stringify(S);$("pbox").value=t;try{$("pbox").select();document.execCommand("copy");toast("Copied");}catch(e){toast("Select and copy the text");}};
window.importP=function(){try{var o=JSON.parse($("pbox").value);if(o&&typeof o==="object"){S=o;load2();save();rebuild();side();render();hdr();toast("Restored");}}catch(e){toast("That code is not valid");}};
function load2(){var d={xp:0,ans:{},read:{},cases:{},week:{},days:{},streak:0,last:"",custom:[],ach:{},goal:10,seen:0,open:{},syl:{},pace:0,target:""};for(var k in d){if(!(k in S))S[k]=d[k];}}
var rArm=0;window.resetP=function(){if(!rArm){rArm=1;toast("Tap Reset again within 4 s to erase progress");setTimeout(function(){rArm=0;},4000);return;}rArm=0;{var c=S.custom;S={};load2();S.custom=c;save();side();render();hdr();}};

/* ---- add a chapter ---- */
var TEMPLATE={chapter:{id:"neuro",title:"Neuro Emergencies",color:"#60a5fa",blurb:"Short description",topics:[{id:"sah",title:"Subarachnoid haemorrhage",lecture:false,slides:[],one:"One-line summary",describe:"How to describe it",answer:"Answer / impression",key:["Key point"],dont:["Don't forget"],red:["Red flag"],ddx:[["Diagnosis","Discriminator"]],decipher:"How to pick the right answer",compare:[["","A","B"],["Feature","x","y"]],q:"subarachnoid haemorrhage",links:[["Radiopaedia","https://radiopaedia.org/search?q=subarachnoid+haemorrhage"]]}]},questions:[{lv:"FY",ch:"neuro",tp:"sah",s:"Question stem?",o:["Correct answer first","Wrong 1","Wrong 2","Wrong 3"],e:"Explanation"}]};
function addPage(){var h='<h2>Add a chapter (section suite)</h2><div class="mut">The app is built to grow. Paste a chapter in this JSON shape and press Add. It is saved in this browser and appears in the sidebar, dashboard, question bank, cards and red flags automatically. Put the correct answer FIRST in "o" - options are shuffled on screen.</div>';
 h+='<div class="card"><textarea id="chj">'+esc(JSON.stringify(TEMPLATE,null,1))+'</textarea><div class="row" style="margin-top:8px"><button class="btn" onclick="addCh()">Add chapter</button></div></div>';
 h+='<h3>Added chapters</h3>';if(!S.custom.length)h+='<div class="mut">None yet.</div>';S.custom.forEach(function(c,i){h+='<div class="card row"><b>'+esc(c.chapter.title)+'</b><span class="mut sm">'+(c.chapter.topics||[]).length+' topics, '+(c.questions||[]).length+' Qs</span><button class="btn sm g" onclick="rmCh('+i+')">Remove</button></div>';});
 h+='<div class="note"><span class="lab">Tip</span>Send me the next lecture\'s screenshots and ask for "a chapter for On Call Prep Cases" - I can produce this JSON (or rebuild the file with images embedded).</div>';return h;}
window.addCh=function(){try{var o=JSON.parse($("chj").value);if(!o.chapter||!o.chapter.id||!o.chapter.topics)throw 0;if(chById(o.chapter.id))throw 1;S.custom.push(o);save();rebuild();side();render();toast("Chapter added");}catch(e){toast(e===1?"A chapter with that id exists":"JSON not valid - check commas/quotes");}};
window.rmCh=function(i){S.custom.splice(i,1);save();rebuild();side();render();};

/* ---- boot ---- */
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeLB();});
stamp();save();hdr();
var h0=(location.hash||"").slice(1);if(h0&&(h0.indexOf("t:")===0?topicById(h0.slice(2)):true))cur=h0||"dash";
side();render();
setInterval(hdr,60000);
if(window.EXAMPLAN)EXAMPLAN.onChange(function(){try{render();hdr();}catch(e){}});
window.__app={QS:QS,CH:CH,CASES:CASES,go:go};
})();
