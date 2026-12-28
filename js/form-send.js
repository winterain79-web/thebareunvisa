/* 상담 신청서 보내기 (consult.html, index.html 공용).
   구글 폼에는 이름, 연락처, 상담분야, 상담내용 네 칸이 있습니다. 앞의 세 칸은 각 칸에 넣고,
   고객이 고르거나 적은 나머지는 모두 '상담내용' 칸에 항목별로 정리해 넣습니다.
   칸 이름은 data-label, 묶음 제목은 data-sec으로 정합니다. data-other는 대신 넣을 칸(나라 이름)입니다. */
(function(){
var S=window.SITE||{};
function clean(s){return s.replace(/\*/g,'').replace(/\s+/g,' ').trim()}
function label(f,el){
  if(el.dataset.label)return el.dataset.label;
  var g=el.closest('[data-label]');if(g&&f.contains(g))return g.dataset.label;
  var l=el.id&&f.querySelector('label[for="'+el.id+'"]');if(l)return clean(l.textContent);
  return el.name||el.id;
}
function off(f,el){return el.disabled||(el.closest('[hidden]')&&f.contains(el.closest('[hidden]')))}
/* 화면에 보이는 칸만 모읍니다. 묶음별 [칸 이름, 답] 목록과 답하지 않은 칸 이름을 돌려줍니다 */
function collect(f){
  var out={main:{},secs:[],blank:[]},seen={};
  function put(sec,k,v){var s=out.secs.filter(function(x){return x[0]===sec})[0];if(!s)out.secs.push(s=[sec,[]]);s[1].push([k,v])}
  f.querySelectorAll('input,select,textarea').forEach(function(el){
    if(off(f,el)||el.type==='submit'||el.type==='checkbox'||el.dataset.skip)return;
    var k=label(f,el),v='',m=el.dataset.main;
    if(el.type==='radio'){
      if(seen[el.name])return;seen[el.name]=1;
      var c=f.querySelector('input[name="'+el.name+'"]:checked'),sp=c&&c.parentNode.querySelector('span');
      v=c?(sp?clean(sp.textContent):c.value):'';m=m||(el.name==='type'?'type':'');
    }else v=el.value.trim();
    if(v==='선택')v='';
    var o=el.dataset.other&&document.getElementById(el.dataset.other);if(o&&!off(f,o)&&o.value.trim())v=o.value.trim();
    if(m){out.main[m]=v;return}
    if(!v){out.blank.push(k);return}
    var w=el.closest('[data-sec]');put(w&&f.contains(w)?w.dataset.sec:'상황',k,v);
  });
  out.secs.sort(function(a,b){return (b[0]==='고객이 적은 내용')-(a[0]==='고객이 적은 내용')});
  return out;
}
window.siteText=function(f,kind){
  var d=collect(f),L=['['+kind+']'];
  d.secs.forEach(function(s){
    L.push('','■ '+s[0]);
    s[1].forEach(function(r){L.push(r[1].indexOf('\n')>=0||s[0]===r[0]?(s[0]===r[0]?'':'- '+r[0]+':\n')+r[1]:'- '+r[0]+': '+r[1])});
  });
  var x=f.siteExtra?f.siteExtra():[];if(x.length)L=L.concat([''],x);
  if(d.blank.length)L.push('','■ 답하지 않은 항목',d.blank.join(', '));
  return {main:d.main,text:L.join('\n')};
};
window.siteSend=function(f,kind){
  var G=S.googleForm,t=siteText(f,kind);
  if(!G||!G.action||!G.fields)return Promise.reject(new Error('접수 주소 없음'));
  var fd=new FormData(),F=G.fields;
  fd.append(F.name,t.main.name);fd.append(F.tel,t.main.tel);fd.append(F.type,t.main.type||kind);fd.append(F.all,t.text);
  return fetch(G.action,{method:'POST',mode:'no-cors',body:fd});
};
/* '그 밖의 나라'를 고르면 나라 이름을 적는 칸을 엽니다 */
window.siteNat=function(sel,box){
  function upd(){box.hidden=sel.value!=='그 밖의 나라'}
  sel.addEventListener('change',upd);upd();
  return function(n){
    var hit=[].some.call(sel.options,function(o){return o.text===n});
    sel.value=hit?n:'그 밖의 나라';if(!hit)box.querySelector('input').value=n;upd();
  };
};
window.siteRequired=function(f){var bad=null;f.querySelectorAll('[required]').forEach(function(el){var ok=el.type==='checkbox'?el.checked:el.value.trim()!=='';el.setAttribute('aria-invalid',String(!ok));(el.closest('.field')||el.closest('label')||el).classList.toggle('invalid',!ok);if(!ok&&!bad)bad=el});if(bad){bad.focus();return false}return true};
document.querySelectorAll('form[data-kind]').forEach(function(f){
  var btn=f.querySelector('.submit'),fail=f.querySelector('.fail');
  f.addEventListener('submit',function(e){e.preventDefault();if(!siteRequired(f))return;
    var t=btn.textContent;btn.disabled=true;btn.textContent='보내는 중…';if(fail)fail.hidden=true;
    siteSend(f,f.dataset.kind).then(function(){f.classList.add('sent');var ok=f.querySelector('.ok');if(ok){ok.setAttribute('tabindex','-1');ok.focus()}})
    .catch(function(){if(fail){fail.hidden=false;fail.focus()}})
    .then(function(){btn.disabled=false;btn.textContent=t})});
});
})();
