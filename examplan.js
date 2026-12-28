/* Exam plan: June/July exam window shared by Khrys's study apps.
   EXAMPLAN.chip()            short text for a header chip ("180 days to exam")
   EXAMPLAN.card(o)           HTML card: o={left, unit, need (study days or null), what}
   EXAMPLAN.onChange(fn)      re-render hook, called after the dates are edited
   EXAMPLAN.deadline(frac)    Date by which `frac` (0..1) of the remaining work should be done */
(function(){
var K='khrys_exam_plan_v1',D={start:'2027-06-26',end:'2027-07-15',by:'2027-06-05',spw:6},L=[];
function g(){var o={};try{o=JSON.parse(localStorage.getItem(K)||'{}')||{}}catch(e){}var r={};for(var k in D)r[k]=(o[k]!==undefined&&o[k]!=='')?o[k]:D[k];r.spw=Math.min(7,Math.max(1,+r.spw||6));return r}
function s(o){try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}L.forEach(function(f){try{f()}catch(e){}})}
function ok(x){return /^\d{4}-\d\d-\d\d$/.test(x||'')}
function pd(x){var a=x.split('-');return new Date(+a[0],a[1]-1,+a[2])}
function t0(){var d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())}
function dt(x){return Math.round((pd(x)-t0())/864e5)}
function add(n){var d=t0();d.setDate(d.getDate()+Math.round(n));return d}
function fm(d,y){return d.toLocaleDateString(undefined,y?{day:'numeric',month:'short',year:'numeric'}:{weekday:'short',day:'numeric',month:'short'})}
function cal(n){return Math.ceil(n*7/g().spw)}
function nd(n){return n+(n===1?' day':' days')}
function r1(n){return n>=10?Math.ceil(n):Math.ceil(n*10)/10}
function chip(){var p=g(),a=dt(p.start),b=dt(p.end);return a>0?a+' days to exam':(b>=0?'Exam window now':'Exam window over')}
function css(){if(document.getElementById('xp-css'))return;var st=document.createElement('style');st.id='xp-css';
st.textContent='.xp-card{border:1px solid color-mix(in srgb,currentColor 22%,transparent);border-left:4px solid #f59e0b;border-radius:12px;padding:14px 16px;margin:0 0 16px;background:color-mix(in srgb,currentColor 4%,transparent);text-align:left;line-height:1.45}'
+'.xp-card .xp-h{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:baseline;justify-content:space-between}.xp-card .xp-t{font-weight:700;font-size:16px}.xp-card .xp-n{font-weight:800;font-size:26px;line-height:1}.xp-card .xp-m{opacity:.75;font-size:13px}'
+'.xp-card .xp-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin:10px 0}.xp-card .xp-g div{border-radius:9px;padding:8px 10px;background:color-mix(in srgb,currentColor 6%,transparent)}.xp-card .xp-g b{display:block;font-size:18px}.xp-card .xp-g span{font-size:12px;opacity:.75}'
+'.xp-card .xp-s{margin:8px 0 0;padding:8px 10px;border-radius:9px}.xp-ok{background:rgba(34,197,94,.14)}.xp-bad{background:rgba(239,68,68,.15)}.xp-mid{background:rgba(245,158,11,.15)}'
+'.xp-card details{margin-top:10px}.xp-card summary{cursor:pointer;font-size:13px;font-weight:600}.xp-card .xp-f{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px}.xp-card label{font-size:12px;display:flex;flex-direction:column;gap:3px}.xp-card input{font:inherit;font-size:14px;padding:6px 8px;border-radius:8px;border:1px solid color-mix(in srgb,currentColor 30%,transparent);background:transparent;color:inherit;min-height:36px}';
document.head.appendChild(st)}
function card(o){css();o=o||{};var p=g(),a=dt(p.start),b=dt(p.end),by=dt(p.by),u=o.unit||'items',h='';
 h+='<div class="xp-card"><div class="xp-h"><div><div class="xp-t">June/July exam</div><div class="xp-m">Window '+fm(pd(p.start))+' to '+fm(pd(p.end),1)+'</div></div><div style="text-align:right"><div class="xp-n">'+(a>0?a:(b>=0?'Now':'—'))+'</div><div class="xp-m">'+(a>0?'days to the window':(b>=0?'exam window open':'window over'))+'</div></div></div>';
 h+='<div class="xp-g"><div><b>'+fm(pd(p.by))+'</b><span>finish-by date ('+(by>=0?nd(by)+' away':'passed')+')</span></div><div><b>'+Math.max(0,a-Math.max(0,by))+' days</b><span>revision before the window</span></div>';
 if(o.left!==undefined)h+='<div><b>'+o.left+'</b><span>'+u+' left'+(o.what?' in '+o.what:'')+'</span></div>';h+='</div>';
 if(o.left!==undefined){var sd=Math.max(1,by)*p.spw/7,per=o.left/sd,cls,msg;
  if(!o.left){cls='xp-ok';msg='All done. Use the time until '+fm(pd(p.start))+' for revision and mock exams.';}
  else if(by<=0){cls='xp-bad';msg='Your finish-by date has passed. '+o.left+' '+u+' left before the exam window ('+nd(Math.max(0,a))+'). Move the finish-by date or do about <b>'+r1(o.left/Math.max(1,a*p.spw/7))+' '+u+'</b> per study day.';}
  else if(o.need===null||o.need===undefined){cls='xp-mid';msg='No pace yet. To finish by '+fm(pd(p.by))+' do about <b>'+r1(per)+' '+u+'</b> per study day ('+p.spw+' study days a week).';}
  else{var c=cal(o.need),fin=add(c);
   if(c<=by){cls='xp-ok';msg='On track. At your pace you finish around <b>'+fm(fin)+'</b>, '+nd(by-c)+' before your finish-by date.';}
   else{cls=c<=a?'xp-mid':'xp-bad';msg='Behind by <b>'+nd(c-by)+'</b>. At your pace you finish around '+fm(fin,1)+(c>a?', after the exam window opens':'')+'. Do about <b>'+r1(per)+' '+u+'</b> per study day to finish by '+fm(pd(p.by))+'.';}}
  h+='<div class="xp-s '+cls+'">'+msg+'</div>';}
 h+='<details><summary>Change exam dates</summary><div class="xp-f"><label>Window opens<input type="date" data-xp="start" value="'+p.start+'"></label><label>Window closes<input type="date" data-xp="end" value="'+p.end+'"></label><label>Finish syllabus by<input type="date" data-xp="by" value="'+p.by+'"></label><label>Study days a week<input type="number" min="1" max="7" data-xp="spw" value="'+p.spw+'" style="width:90px"></label></div><div class="xp-m" style="margin-top:6px">Estimates count '+p.spw+' study days a week. The finish-by date leaves time to revise before the window opens.</div></details></div>';
 return h}
function deadline(f){var by=Math.max(0,dt(g().by));return add(by*Math.max(0,Math.min(1,f)))}
document.addEventListener('change',function(e){var el=e.target,k=el&&el.getAttribute&&el.getAttribute('data-xp');if(!k)return;e.stopPropagation();var p=g();
 if(k==='spw')p.spw=Math.min(7,Math.max(1,+el.value||6));else if(ok(el.value))p[k]=el.value;else return;
 if(k==='start'&&pd(p.end)<pd(p.start))p.end=p.start;s(p)},true);
window.EXAMPLAN={get:g,chip:chip,card:card,onChange:function(f){L.push(f)},deadline:deadline,daysTo:function(k){return dt(g()[k||'start'])},fmt:function(d){return fm(d)},cal:cal};
})();
