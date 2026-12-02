
/* Veli raporu yazdırma / paylaşma, yoklama özeti, seans kredisi, seans bildirimi */
function copyText(text, okMsg){
  const manual=()=>prompt('Metni kopyalayın:',text);
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(()=>alert(okMsg)).catch(manual);
  else manual();
}
function printParentReport(){
  let area=document.getElementById('printReportArea');
  if(!area){area=document.createElement('pre');area.id='printReportArea';document.body.appendChild(area);}
  area.textContent=document.getElementById('parentReport').value;
  document.body.classList.add('print-report');
  window.addEventListener('afterprint',()=>document.body.classList.remove('print-report'),{once:true});
  window.print();
}
function encodeShare(obj){
  let bin='';new TextEncoder().encode(JSON.stringify(obj)).forEach(b=>{bin+=String.fromCharCode(b);});
  return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function decodeShare(str){
  const b64=decodeURIComponent(str).replace(/-/g,'+').replace(/_/g,'/');
  const bin=atob(b64+'='.repeat((4-b64.length%4)%4));
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin,c=>c.charCodeAt(0))));
}
/* Yalnızca velinin görmesi gereken alanlar paylaşılır: koç notları ve mesajlar linke eklenmez. */
function shareParentLink(){
  const s=cur();if(!s)return;
  const data={name:s.name,target:s.goal,goal:Number(s.targetNet)||null,
    tests:(s.exams||[]).slice(-5).map(e=>({name:e.name,date:e.date,tyt:e.net})),
    tasks:(s.tasks||[]).map(t=>({title:t.title,done:!!t.done}))};
  copyText(location.origin+location.pathname+'#veli='+encodeShare(data),'Veli linki kopyalandı. Linke sahip olan herkes raporu görebilir.');
}
function renderParentView(){
  if(location.hash.indexOf('#veli=')!==0){if(document.body.classList.contains('parent-view'))location.reload();return;}
  let view=document.getElementById('parentView');
  if(!view){view=document.createElement('main');view.id='parentView';document.body.appendChild(view);}
  let data=null;try{data=decodeShare(location.hash.slice(6));}catch(e){}
  document.body.classList.add('parent-view');
  if(!data||typeof data!=='object'||!data.name){view.innerHTML='<div class="card"><h1 class="card-title">Veli Raporu</h1><p>Bu paylaşım linki geçersiz veya eksik kopyalanmış.</p></div>';return;}
  const tasks=Array.isArray(data.tasks)?data.tasks.filter(Boolean):[];
  const tests=Array.isArray(data.tests)?data.tests.filter(Boolean):[];
  const done=tasks.filter(t=>t.done).length;
  view.innerHTML='<div class="card"><h1 class="card-title">Veli Raporu — '+esc(data.name)+'</h1><p class="task-meta">'+esc(data.target||'')+(data.goal?' · Hedef: '+esc(data.goal):'')+' · Salt okunur görünüm</p></div>'+
    '<div class="card"><h2 class="card-title">Görevler ('+done+'/'+tasks.length+')</h2><ul>'+(tasks.map(t=>'<li>'+(t.done?'✅ ':'⬜ ')+esc(t.title)+'</li>').join('')||'<li>Görev yok.</li>')+'</ul></div>'+
    '<div class="card"><h2 class="card-title">Son Denemeler</h2><ul>'+(tests.map(t=>'<li>'+esc(t.date||'')+' '+esc(t.name||'')+': <strong>'+esc(t.tyt)+'</strong> net</li>').join('')||'<li>Deneme yok.</li>')+'</ul></div>';
}
function copyAttendanceSummary(){
  const s=state.students.find(x=>x.id===document.getElementById('attStudent').value)||cur();
  const rows=ensureCorp().attendance.filter(a=>a.sid===s.id);
  if(!rows.length){alert(s.name+' için henüz yoklama kaydı yok.');return;}
  const count=k=>rows.filter(a=>a.status===k).length;
  const lines=[s.name+' — Yoklama Özeti','Geldi: '+count('Geldi')+' | Gelmedi: '+count('Gelmedi')+' | İzinli: '+count('İzinli')]
    .concat(rows.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,10).map(a=>a.date+': '+a.status));
  copyText(lines.join('\n'),'Yoklama özeti panoya kopyalandı.');
}
function creditStudent(){const sel=document.getElementById('duesStudent');return state.students.find(s=>s.id===(sel&&sel.value))||cur();}
function renderSessionCredits(){
  const badge=document.getElementById('sessionCreditBadge'),s=creditStudent();
  if(badge&&s){badge.textContent=(Number(s.sessionCredits)||0)+' Seans';badge.title=s.name;}
}
function addSessionCredits(n){
  if(window.__trialReadOnly)return;
  const s=creditStudent();if(!s)return;
  s.sessionCredits=(Number(s.sessionCredits)||0)+n;save();renderSessionCredits();
}
async function testSessionNotification(){
  if(!('Notification' in window)){alert('Tarayıcınız bildirimleri desteklemiyor.');return;}
  const perm=Notification.permission==='default'?await Notification.requestPermission():Notification.permission;
  if(perm!=='granted'){alert('Bildirim izni kapalı. Tarayıcının site ayarlarından izin verebilirsiniz.');return;}
  const x=nextPendingSession();
  const st=x&&state.students.find(s=>s.id===x.sid);
  const body=x?((st?st.name+' — ':'')+x.date+' '+x.time+' ('+x.topic+')'):'Bildirimler çalışıyor. Bekleyen yaklaşan seans yok.';
  try{new Notification('AdımPlan Akademi — Seans',{body});}
  catch(e){const reg=await navigator.serviceWorker.ready;reg.showNotification('AdımPlan Akademi — Seans',{body});}
}
window.addEventListener('hashchange',renderParentView);
async function checkSessionReminder(){
  if(localStorage.getItem('ivme_session_reminders')!=='1'||!('Notification' in window)||Notification.permission!=='granted')return;
  const x=nextPendingSession();if(!x)return;
  const left=new Date(x.date+'T'+(x.time||'00:00')).getTime()-Date.now();
  const key=[x.sid,x.date,x.time].join('|');
  if(left>30*60000||localStorage.getItem('ivme_session_reminded')===key)return;
  localStorage.setItem('ivme_session_reminded',key);
  const st=state.students.find(s=>s.id===x.sid);
  const body=(st?st.name+' — ':'')+x.date+' '+x.time+' ('+x.topic+')';
  try{new Notification('AdımPlan Akademi — Yaklaşan Seans',{body});}
  catch(e){const reg=await navigator.serviceWorker.ready;reg.showNotification('AdımPlan Akademi — Yaklaşan Seans',{body});}
}
setInterval(checkSessionReminder,60000);
checkSessionReminder();
renderSessionCredits();
renderParentView();
