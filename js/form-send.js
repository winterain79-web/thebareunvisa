/* 상담 신청서 보내기 (consult.html, index.html 공용).
   구글 폼에는 이름, 연락처, 상담분야, 상담내용 네 칸이 있습니다. 앞의 세 칸은 각 칸에 넣고,
   신청서의 나머지 답은 '상담내용' 칸에 한 줄씩 모두 넣습니다. 고르지 않은 칸도 '선택 안 함'으로 남깁니다.
   시트에 적힐 칸 이름은 data-label로 정합니다. */
(function(){
var S=window.SITE||{};
function clean(s){return s.replace(/\*/g,'').replace(/\s+/g,' ').trim()}
function label(f,el){
  var g=el.closest('[data-label]');if(g&&f.contains(g))return g.dataset.label;
  var l=el.id&&f.querySelector('label[for="'+el.id+'"]');return l?clean(l.textContent):el.name||el.id;
}
window.siteText=function(f,kind){
  var main={},rows=[],msg='',seen={};
  f.querySelectorAll('input,select,textarea').forEach(function(el){
    if(el.type==='submit'||el.type==='checkbox')return;
    var v=el.value.trim();
    if(el.type==='radio'){
      if(seen[el.name])return;seen[el.name]=1;
      var c=f.querySelector('input[name="'+el.name+'"]:checked'),sp=c&&c.parentNode.querySelector('span');
      v=c?(sp?clean(sp.textContent):c.value):'';
    }
    if(el.name==='type')main.type=v;
    else if(el.dataset.main)main[el.dataset.main]=v;
    else if(el.tagName==='TEXTAREA')msg=v;
    else rows.push(label(f,el)+': '+(v&&v!=='선택'?v:'선택 안 함'));
  });
  return {main:main,text:['['+kind+']'].concat(rows,'','■ 고객이 적은 내용',msg||'적지 않음',f.sitePriv?f.sitePriv():[]).join('\n')};
};
window.siteSend=function(f,kind){
  var G=S.googleForm;
  if(!G||!G.action||!G.fields)return Promise.reject(new Error('접수 주소 없음'));
  var t=siteText(f,kind),fd=new FormData(),F=G.fields;
  fd.append(F.name,t.main.name);fd.append(F.tel,t.main.tel);fd.append(F.type,t.main.type||kind);fd.append(F.all,t.text);
  return fetch(G.action,{method:'POST',mode:'no-cors',body:fd});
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
