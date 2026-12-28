/* 상담 신청서 화면 (consult.html). 보내기는 form-send.js */
(function(){
var f=document.getElementById('pform');if(!f)return;
var $=function(i){return document.getElementById(i)},q=new URLSearchParams(location.search);

/* 분야를 고르면 나오는 짧은 질문. 모두 선택 사항입니다. 배열이면 고르는 질문, 글자면 적는 칸의 예시입니다.
   벌금·범죄·건강처럼 민감한 내용은 묻지 않습니다. */
var ASK={
  'F-6':[['혼인신고',['아직 안 했어요','한국에서만 했어요','상대 나라에서만 했어요','두 나라 모두 했어요']],['외국인 배우자가 있는 곳',['외국','한국']]],
  invest:[['투자 예정 금액',['1억 원 미만','1억~3억 원','3억 원 이상','아직 못 정했어요']],['사업 방식',['한국에 법인 설립','개인사업자','아직 못 정했어요']],['하려는 사업','예) 무역업, 음식점']],
  work:[['필요한 일',['외국에서 새로 채용','한국에 있는 외국인 채용','지금 직원의 비자 연장','숙련기능인력(E-7-4) 전환','그 밖의 일']],['맡길 일(직종)','예) 용접, 해외영업, 주방장']],
  stay:[['필요한 일',['기간 연장','다른 비자로 변경','외국인등록·신고','가족 초청']],['바꾸고 싶은 비자','예) F-2-7, 모르면 비워 두세요']],
  'F-5':[['준비하는 것',['영주권(F-5)','귀화','국적 회복','잘 모르겠어요']],['한국에 산 기간',['2년 미만','2~3년','3~5년','5년 이상']]],
  adopt:[['입양하려는 아이',['배우자의 자녀','조카나 친척 아이','성인 자녀']],['아이가 있는 곳',['외국','한국']],['아이의 만 나이','예) 11세']],
  birth:[['아이가 태어난 때',['혼인신고 전','혼인신고 후','아직 태어나기 전']],['태어난 나라',['한국','외국']],['한국 국적 부모',['아버지','어머니']]],
  divorce:[['지금 단계',['아직 이혼 전','협의이혼 확인을 받음','재판으로 확정됨','외국에서 먼저 이혼함']],['미성년 자녀',['없어요','있어요']]],
  family:[['필요한 일',['외국에서 한 혼인·이혼·출생 신고','잘못 적힌 기록 고치기','귀화 뒤 가족관계 정리','개명·성본 창설','그 밖의 일']]],
  appeal:[['받은 처분',['해외에서 비자 거부','한국에서 연장·변경 불허','출국명령·강제퇴거','접수 거부','아직 처분 전']],['처분을 안 날','예) 2026년 12월 20일']],
  etc:[]
};
function type(){var r=f.querySelector('input[name=type]:checked');return r?r.value:''}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}

/* 서류 자가진단에서 넘어온 답. 주소에 남지 않게 이 탭의 sessionStorage로 받습니다 */
var CK=null;
if(q.get('from')==='check'){try{CK=JSON.parse(sessionStorage.getItem('bareun-consult'))}catch(e){}if(CK&&CK.type!==q.get('type'))CK=null}
function ckOn(){return CK&&$('ckuse').checked}
if(CK){
  $('ckbox').hidden=false;
  $('cklist').innerHTML=CK.rows.map(function(r){return '<div><dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+'</dd></div>'}).join('')+
    (CK.notes.length?'<div><dt>확인할 점</dt><dd>'+CK.notes.map(esc).join('<br>')+'</dd></div>':'');
  $('ckuse').addEventListener('change',draw);
}
f.siteExtra=function(){
  if(!ckOn())return [];
  var L=['■ 서류 자가진단에서 고른 답 ('+CK.label+')'].concat(CK.rows.map(function(r){return '- '+r[0].replace(/[:?]$/,'')+': '+r[1]}));
  if(CK.notes.length)L=L.concat(['','■ 서류 자가진단 결과에서 확인할 점'],CK.notes.map(function(x){return '- '+x}));
  return L.concat(['(이력이나 건강에 관한 답은 보내지 않습니다. 상담 때 확인해 주세요.)']);
};

/* 분야별 질문 그리기. 자가진단 답을 함께 보내면 같은 것을 다시 묻지 않습니다 */
function draw(){
  var t=type(),L=ASK[t]||[];if(CK&&ckOn()&&CK.type===t)L=[];
  $('pmsg').required=!(ckOn()&&CK.rows.length>2);f.querySelector('label[for=pmsg] b').hidden=!$('pmsg').required;
  $('more').hidden=!L.length;
  $('more').innerHTML=L.map(function(a,i){
    if(typeof a[1]==='string')return '<div class="field"><label class="l" for="m'+i+'">'+a[0]+'</label><input id="m'+i+'" maxlength="60" placeholder="'+a[1]+'"></div>';
    return '<div class="field" role="radiogroup" aria-label="'+a[0]+'" data-label="'+a[0]+'"><span class="l">'+a[0]+'</span><div class="chips sm">'+a[1].map(function(o){return '<label><input type="radio" name="m'+i+'" value="'+o+'"><span>'+o+'</span></label>'}).join('')+'</div></div>'}).join('');
}
/* 다시 누르면 고른 답이 풀립니다(선택 질문만) */
var was=null;
f.addEventListener('pointerdown',function(e){var l=e.target.closest('.chips.sm label');was=l&&l.querySelector('input').checked?l.querySelector('input'):null});
f.addEventListener('click',function(e){if(was&&e.target===was){was.checked=false;was=null}});

var setNat=siteNat($('pnat'),$('pnatbox'));
function visa(){$('pduebox').querySelector('label').textContent=$('pvisa').value==='아직 한국에 오지 않음'?'정해진 날짜가 있다면':'체류 만료일이나 정해진 날짜'}
$('pvisa').addEventListener('change',visa);
var t=q.get('type');if(t){var r=f.querySelector('input[name=type][value="'+CSS.escape(t)+'"]');if(r)r.checked=true}
if(q.get('nat'))setNat(q.get('nat'));
if(q.get('memo')&&!CK)$('pmsg').value=q.get('memo');
if(q.get('from')==='check')$('prefill').style.display='flex';
f.addEventListener('change',function(e){if(e.target.name==='type')draw()});
draw();visa();
if(q.get('demo')==='err'){f.querySelectorAll('.need').forEach(function(x){if(x.dataset.k!=='type'||!type())x.classList.add('invalid')});f.classList.add('has-err')}

f.addEventListener('submit',function(e){
  e.preventDefault();var bad=0;
  function chk(k,ok){f.querySelector('.need[data-k='+k+']').classList.toggle('invalid',!ok);if(!ok)bad++}
  chk('type',!!type());chk('msg',$('pmsg').value.trim()||(ckOn()&&CK.rows.length>2));
  chk('name',$('pname').value.trim());chk('tel',$('ptel').value.trim());chk('agree',$('pagree').checked);
  f.classList.toggle('has-err',bad>0);if(bad){f.querySelector('.invalid').scrollIntoView({block:'center'});return}
  var btn=f.querySelector('.submit'),fl=f.querySelector('.fail'),bt=btn.textContent;btn.disabled=true;btn.textContent='보내는 중…';fl.hidden=true;
  siteSend(f,'상담 신청서').then(function(){
    f.classList.add('done');window.scrollTo({top:f.offsetTop-160});try{sessionStorage.removeItem('bareun-consult')}catch(x){}
  }).catch(function(){fl.hidden=false;fl.focus()}).then(function(){btn.disabled=false;btn.textContent=bt});
});
})();
