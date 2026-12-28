/* 서류 자가진단: 화면 동작. 질문·판정은 checklist-rules-1.js / -2.js, 서류 설명은 checklist-docs.js */
(function(){
var $=function(i){return document.getElementById(i)},f=$('ck'),cur=1,sub=0,A={};
var NATT={'F-6':'외국인 배우자의 국적은요?',work:'일할 직원의 국적은요?',invest:'투자하시는 분의 국적은요?',adopt:'아이의 국적은요?',birth:'외국인 부모의 국적은요?',divorce:'외국인 배우자의 국적은요?',family:'관련된 외국인의 국적은요?'};
var N8=[['베트남','vn'],['중국','cn'],['태국','th'],['필리핀','ph'],['우즈베키스탄','uz'],['캄보디아','kh'],['몽골','mn']];
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function type(){return f.querySelector('input[name=type]:checked')}
function shown(id){var q=Q[id];return id==='nat'||!q.if||q.if(A)}

/* 한 화면에 질문을 세 개까지만 보여 줍니다. BR에 있는 질문은 답에 따라 다음 질문이 달라져 화면을 끊습니다 */
var BR='wk e9k wetc fkid ivt sk sv st shost pk awho bk bko dk gk jk xk'.split(' '),PER=3;
function chunks(n){
  var out=[],c=[];FLOW[type().value][n-2].forEach(function(id){if(!shown(id))return;c.push(id);if(c.length===PER||BR.indexOf(id)>=0){out.push(c);c=[]}});
  if(c.length)out.push(c);return out;
}
/* 결과 위에 보여 줄 답과 앞에 붙일 말 */
var TAGS={work:{wk:'',wjob:''},'F-6':{mar:'혼인신고: ',floc:'배우자: '},invest:{ivt:'',amt:'',iloc:'지금: '},stay:{sk:'',sv:'',st:''},'F-5':{pk:'',pyr:'거주 '},adopt:{awho:'',aage:'아이 ',awhere:'아이: '},birth:{bk:'',bko:'한국 국적 부모: '},divorce:{dk:''},family:{gk:''},appeal:{jk:'',jd:'안 날부터 '},etc:{xk:'',xv:'',xg:'',xp:'',xm:''}};

/* 질문 그리기 */
function qHtml(id){
  if(id==='nat')return natHtml();
  var q=Q[id],k=q.k||'radio',h='<div class="qblock" id="q-'+id+'" data-q="'+id+'" role="group" aria-labelledby="h-'+id+'"><h3 id="h-'+id+'">'+q.t+'</h3>'+(q.h?'<p class="qh">'+q.h+'</p>':'');
  if(k==='num')h+='<div class="numf"><input type="text" inputmode="numeric" id="i-'+id+'" aria-labelledby="h-'+id+'" placeholder="'+(q.ph||'')+'" value="'+esc(A[id]==null?'':A[id])+'" autocomplete="off"><span>'+q.u+'</span></div>';
  else if(k==='select')h+='<select class="selq" id="i-'+id+'" aria-labelledby="h-'+id+'">'+q.o.map(function(o,i){return '<option value="'+i+'"'+(A[id+'_i']==i?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select>';
  else h+='<div class="opts list">'+q.o.map(function(o){var on=k==='multi'?has(A[id],o[0]):A[id]===o[0];
    return '<label class="opt'+(k==='multi'?' mul':'')+'"><input type="'+(k==='multi'?'checkbox':'radio')+'" name="'+id+'" value="'+o[0]+'"'+(on?' checked':'')+'><span class="box"><span>'+o[1]+(o[2]?'<small>'+o[2]+'</small>':'')+'</span></span></label>'}).join('')+'</div>';
  return h+'<p class="qerr">답을 골라 주세요.</p></div>';
}
function natHtml(){
  var known=N8.some(function(n){return n[0]===A.nat}),other=A.nat&&!known;
  return '<div class="qblock" id="q-nat" data-q="nat" role="group" aria-labelledby="h-nat"><h3 id="h-nat">'+(NATT[type().value]||'국적은 어디인가요?')+'</h3><p class="qh">나라마다 서류 이름과 인증 방법이 다릅니다.</p><div class="opts flags6">'+
  N8.map(function(n){return '<label class="opt"><input type="radio" name="nat" value="'+n[0]+'"'+(A.nat===n[0]?' checked':'')+'><span class="box"><img src="images/flags/'+n[1]+'.svg" alt="">'+n[0]+'</span></label>'}).join('')+
  '<label class="opt"><input type="radio" name="nat" value="그 밖의 나라"'+(other?' checked':'')+'><span class="box"><span class="etcf">···</span>그 밖의 나라</span></label></div>'+
  '<select class="selq" id="natSel" aria-label="그 밖의 나라 고르기"'+(other?'':' hidden')+'><option value="그 밖의 나라">나라를 골라 주세요</option>'+NATLIST.map(function(n){return '<option'+(A.nat===n?' selected':'')+'>'+n+'</option>'}).join('')+'<option value="그 밖의 나라">목록에 없어요</option></select><p class="qerr">답을 골라 주세요.</p></div>';
}
function drawStep(n){
  var c=chunks(n);sub=Math.max(0,Math.min(sub,c.length-1));
  $('qs'+n).innerHTML=c[sub].map(qHtml).join('');
  $('pg'+n).textContent=c.length>1?(sub+1)+' / '+c.length:'';
}
function read(e){
  var b=e.target.closest('.qblock');if(!b||!b.dataset.q)return;var id=b.dataset.q,q=Q[id]||{},t=e.target;
  if(id==='nat'){if(t.id==='natSel')A.nat=t.value;else{var o=t.value==='그 밖의 나라';$('natSel').hidden=!o;A.nat=o?$('natSel').value:t.value}}
  else if(q.k==='num'){var v=t.value.replace(/[^0-9]/g,'').slice(0,7);if(v!==t.value)t.value=v;A[id]=v}
  else if(q.k==='select'){A[id]=q.o[t.value][0];A[id+'_i']=t.value}
  else if(q.k==='multi'){
    if(t.checked)b.querySelectorAll('input').forEach(function(x){if((t.value==='none')!==(x.value==='none'))x.checked=false});
    A[id]=[].map.call(b.querySelectorAll('input:checked'),function(x){return x.value});
  }else A[id]=t.value;
  b.classList.remove('bad');
}
function valid(n){
  var bad=null;f.querySelectorAll('#qs'+n+' .qblock').forEach(function(b){
    var id=b.dataset.q,q=Q[id]||{},v=A[id],no=q.k!=='num'&&(v==null||v===''||(Array.isArray(v)&&!v.length));
    b.classList.toggle('bad',no);if(no&&!bad)bad=b});
  if(bad){bad.scrollIntoView({behavior:'smooth',block:'center'});var i=bad.querySelector('input,select');if(i)i.focus({preventScroll:true})}
  return !bad;
}
function move(d){/* 이전·다음 버튼 */
  if(d>0&&cur>1&&!valid(cur))return;
  if(cur>1){var L=chunks(cur).length;if(sub+d>=0&&sub+d<L){sub+=d;go(cur);return}}
  var n=cur+d;sub=d<0?99:0;go(n);
}
function go(n){
  if(n<1||n>4)return;
  cur=n;
  f.querySelectorAll('.ck-step').forEach(function(s){s.classList.toggle('on',+s.dataset.step===n)});
  document.querySelectorAll('#prog li').forEach(function(li,i){li.className=i+1<n?'done':(i+1===n?'on':'');if(i+1===n)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current')});
  $('back').style.visibility=n>1&&n<4?'visible':'hidden';$('nav').style.display=n===4?'none':'';
  if(n===2||n===3)drawStep(n);
  $('next').textContent=n===3&&sub===chunks(3).length-1?'결과 보기':'다음';
  $('empNote').hidden=!(n===2&&sub===0&&type().value==='work');
  if(n===4)render();
  if(n>1){var h=f.querySelector('.ck-step.on h2');h.tabIndex=-1;h.focus({preventScroll:true})}
  window.scrollTo({top:document.querySelector('.ck-wrap').offsetTop-140,behavior:'smooth'});
}

/* 결과 그리기 */
var LV={no:['먼저 해결','no'],warn:['확인 필요','warn'],ok:['좋아요','ok']};
function doc(x){
  var b=typeof x==='string'?DOC[x]:Array.isArray(x)?Object.assign({},DOC[x[0]],x[1]||{}):x;
  if(!b)return null;var o={};for(var k in b)o[k]=String(b[k]).replace('{A}',A.nat?natAuth(A.nat):'아포스티유 또는 영사확인');return o;
}
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'[]');localStorage.setItem(k,JSON.stringify(v))}catch(e){return []}}
function answers(){/* 화면에 보이지 않은 질문의 답은 빼고 판정에 넘깁니다 */
  var o={};FLOW[type().value].forEach(function(p){p.forEach(function(id){if(shown(id))o[id]=A[id]})});return o}
function render(){
  var t=type(),a=answers(),r=RES[t.value](a),key='bareun-check-'+t.value;
  var tags=[t.dataset.label];if(a.nat)tags.push(a.nat);
  var T=TAGS[t.value];Object.keys(T).forEach(function(id){if(a[id]==null||!shown(id))return;var q=Q[id];
    if(q.k==='select'){tags.push(q.o[A[id+'_i']][1]);return}
    q.o.forEach(function(o){if(o[0]===a[id])tags.push(T[id]+o[1])})});
  $('sum').innerHTML=tags.map(function(x){return '<span>'+esc(x)+'</span>'}).join('');
  var no=r.checks.filter(function(c){return c[0]==='no'}).length,wn=r.checks.filter(function(c){return c[0]==='warn'}).length;
  
  $('verdict').innerHTML='<strong>'+(no?'서류를 떼기 전에 해결할 것이 '+no+'가지 있습니다':wn?'준비하면서 확인할 것이 '+wn+'가지 있습니다':'지금 답한 내용으로는 막히는 점이 보이지 않습니다')+'</strong><p>'+(no?'아래 “먼저 해결” 항목부터 보세요. 그대로 접수하면 불허되거나 비용을 잃을 수 있습니다.':r.intro)+'</p>';
  $('calc').innerHTML=r.calc.map(function(c){return '<div class="calc"><h4>'+c.t+'</h4><p class="big">'+c.big+(c.of?'<small>'+c.of+'</small>':'')+'</p>'+(c.rows?'<details class="score"><summary>항목별 점수 보기</summary><table><tbody>'+c.rows.map(function(x){return '<tr><th scope="row">'+x[0]+'</th><td>'+x[1]+(x[2]?' <i>/ '+x[2]+'</i>':'')+'</td></tr>'}).join('')+'</tbody></table></details>':'')+'<p>'+c.p+'</p></div>'}).join('');
  $('checks').innerHTML=['no','warn','ok'].map(function(l){return r.checks.filter(function(c){return c[0]===l}).map(function(c){return '<li class="is-'+l+'"><span class="lv">'+LV[l][0]+'</span><div><strong>'+c[1]+'</strong><p>'+c[2]+'</p></div></li>'}).join('')}).join('');
  $('self').innerHTML='<h3>이럴 때는 혼자 하지 말고 상담하세요</h3><ul>'+r.ask.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul>';
  $('tl').innerHTML=r.steps.map(function(s){return '<li><strong>'+s[0]+'</strong><em>'+s[1]+'</em><small>'+s[2]+'</small></li>'}).join('');
  $('after').innerHTML=r.after.length?'<h3>'+r.afterT+'</h3><ul>'+r.after.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul>':'';
  var saved=store(key),i=0;
  $('docs').innerHTML=r.docs.map(function(g){
    return '<section class="dg"><h4>'+g[0]+'</h4>'+g[1].map(function(x){var o=doc(x);if(!o)return '';i++;
      var rows=[['어디서',o.w],['언제 것',o.v],['내는 형태',o.f]].filter(function(z){return z[1]});
      return '<div class="dc"><input type="checkbox" id="d'+i+'" data-n="'+esc(g[0]+':'+o.n)+'"'+(saved.indexOf(g[0]+':'+o.n)>=0?' checked':'')+'><label for="d'+i+'">'+o.n+'</label><details><summary><span class="sr">'+o.n+' </span>자세히</summary><dl>'+rows.map(function(z){return '<dt>'+z[0]+'</dt><dd>'+z[1]+'</dd>'}).join('')+'</dl>'+(o.x?'<p class="tip"><b>주의</b> '+o.x+'</p>':'')+'</details></div>'}).join('')+'</section>'}).join('');
  function upd(){var all=$('docs').querySelectorAll('input'),on=$('docs').querySelectorAll('input:checked');$('cnt').textContent=on.length+' / '+all.length+' 준비';$('barf').style.width=(all.length?on.length/all.length*100:0)+'%'}
  $('docs').onchange=function(){upd();store(key,[].map.call($('docs').querySelectorAll('input:checked'),function(x){return x.dataset.n}))};upd();
  $('fin').innerHTML=r.fin.map(function(x){return '<li><label><input type="checkbox"><span>'+x+'</span></label></li>'}).join('');
  $('more').innerHTML='<a href="'+r.link[0]+'">'+r.link[1]+' ›</a>'+(a.nat&&r.link[0].indexOf('qa-')<0&&natQ(a.nat)!=='countries.html'?'<a href="'+natQ(a.nat)+'">'+a.nat+' 질문과 답 ›</a>':'');
  var memo='[서류 자가진단 결과] '+tags.join(' / ')+r.calc.map(function(c){return ' / '+c.t+' '+c.big}).join('');
  $('toConsult').href='consult.html?from=check&type='+encodeURIComponent(t.value)+'&nat='+encodeURIComponent(a.nat||'')+'&memo='+encodeURIComponent(memo);
  handoff(t,a,r);
  show('t1');
}
/* 상담 신청서로 넘길 답. 벌금·체납·불허 이력과 건강에 관한 답은 보내지 않습니다.
   결과의 '확인할 점'도 그 답을 뺀 상태에서 똑같이 나오는 것만 보냅니다 */
var HIDE={wbad:1,kminus:1,fbad:1,sbad:1,pbad:1,xb:1,xg:1,xw:1,xh:1},HIDEV={fkid:['p20','p'],jw:['crime'],jf:['ill'],xk:['g1']},HIDEN={fkid:'no',jw:'un',xk:'un'};
function text(h){var d=document.createElement('div');d.innerHTML=h;return d.textContent.trim()}
function handoff(t,a,r){
  var b=Object.assign({},a),rows=[];
  Object.keys(a).forEach(function(id){
    var q=Q[id]||{},v=a[id],hv=HIDEV[id]||[];
    if(HIDE[id]){b[id]=q.k==='multi'?['none']:undefined;return}
    if(Array.isArray(v)){v=v.filter(function(x){return hv.indexOf(x)<0});b[id]=v.length?v:['none'];if(!v.length)return}
    else if(hv.indexOf(v)>=0){b[id]=HIDEN[id];return}
    if(v==null||v==='')return;
    if(id==='nat'){rows.push(['국적',v]);return}
    var s=q.k==='num'?v+q.u:q.o.filter(function(o){return Array.isArray(v)?v.indexOf(o[0])>=0:o[0]===v}).map(function(o){return text(o[1])+(o[2]?' ('+text(o[2])+')':'')}).join(', ');
    if(q.k==='select')s=text(q.o[A[id+'_i']||0][1]);
    rows.push([text(q.t),s]);
  });
  var notes=[];
  try{
    var R=RES[t.value](b),same=function(L,x){return L.some(function(y){return y[0]===x[0]&&y[1]===x[1]&&y[2]===x[2]})};
    notes=r.calc.filter(function(c){return R.calc.some(function(d){return d.t===c.t&&d.big===c.big})}).map(function(c){return text(c.t+': '+c.big+(c.of?' ('+c.of+')':''))})
      .concat(r.checks.filter(function(c){return c[0]!=='ok'&&same(R.checks,c)}).map(function(c){return '['+LV[c[0]][0]+'] '+text(c[1])}));
  }catch(e){}
  try{
    sessionStorage.setItem('bareun-consult',['[서류 자가진단에서 고른 답] '+t.dataset.label].concat(rows.map(function(x){return '- '+x[0].replace(/[:?]$/,'')+': '+x[1]}),notes.length?['','[자가진단 결과에서 확인할 점]']:[],notes.map(function(x){return '- '+x})).join('\n')+'\n\n');
    $('toConsult').href='consult.html?from=check&type='+encodeURIComponent(t.value)+'&nat='+encodeURIComponent(a.nat||'');
  }catch(e){}
}
function show(id){f.querySelectorAll('.res-tabs button').forEach(function(b){var on=b.dataset.t===id;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});
  f.querySelectorAll('.res-pane').forEach(function(p){p.classList.toggle('on',p.id===id)})}

f.addEventListener('input',function(e){if(e.target.type==='text')read(e)});
f.addEventListener('change',function(e){if(e.target.name==='type'){A=A.nat?{nat:A.nat}:{};return}if(cur===2||cur===3)read(e)});
f.addEventListener('submit',function(e){e.preventDefault()});
f.addEventListener('keydown',function(e){
  if(e.key==='Enter'&&e.target.type==='text'){e.preventDefault();move(1)}
  if(e.target.getAttribute('role')==='tab'&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){var L=[].slice.call(f.querySelectorAll('.res-tabs button')),n=L[(L.indexOf(e.target)+(e.key==='ArrowRight'?1:-1)+L.length)%L.length];show(n.dataset.t);n.focus()}});
f.addEventListener('click',function(e){
  var g=e.target.closest('[data-go]'),t=e.target.closest('[data-t]');
  if(g){var v=g.dataset.go;if(v==='-')move(-1);else if(v==='+')move(1);else{sub=0;go(+v)}}
  if(t){show(t.dataset.t);if(t.classList.contains('nx'))document.querySelector('.res-tabs').scrollIntoView({behavior:'smooth',block:'center'})}
  if(e.target.id==='clear'){$('docs').querySelectorAll('input:checked').forEach(function(x){x.checked=false});$('docs').onchange()}
  if(e.target.id==='print')print()});
var opened=[];
addEventListener('beforeprint',function(){opened=[].filter.call(f.querySelectorAll('#result details'),function(d){return !d.open});opened.forEach(function(d){d.open=true})});
addEventListener('afterprint',function(){opened.forEach(function(d){d.open=false})});
var p=new URLSearchParams(location.search).get('type');
if(p){var e=f.querySelector('input[name=type][value="'+CSS.escape(p)+'"]');if(e)e.checked=true}
})();
