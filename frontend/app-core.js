
const STORAGE_KEY = 'adimplan_v2_state';
const DAYS = ['Tümü','Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];
const defaultData = {
  activeId: 'zeynep',
  role: 'Koç',
  students: [
    { streak: 5, mood: 'İyi',
      id: 'zeynep', name: 'Zeynep Kaya', goal: 'Sayısal - İlk 15K', risk: 'Normal', pomoMins: 125,
      tasks: [
        {id:1, title:'TYT Matematik - Problemler 40 Soru', day:'Pzt', meta:'60 dk', done:true},
        {id:2, title:'AYT Fizik - Optik Tekrar', day:'Sal', meta:'45 dk', done:false},
        {id:3, title:'Paragraf Hızlı Okuma & 25 Soru', day:'Çar', meta:'35 dk', done:false}
      ],
      exams: [
        {name:'TYT Deneme 1', date:'2026-10-12', net:74.5},
        {name:'TYT Deneme 2', date:'2026-10-26', net:79.25},
        {name:'TYT Deneme 3', date:'2026-11-10', net:84.5}
      ],
      topics: [
        {topic:'Matematik - Problemler', pct:82},
        {topic:'Fizik - Optik', pct:44},
        {topic:'Kimya - Mol Kavramı', pct:68},
        {topic:'Türkçe - Paragraf', pct:91}
      ],
      cards: [
        {id:1, box:1, topic:'Fizik - Optik', front:'Çukur aynada odak ile tepe noktası arasındaki cismin görüntüsü nasıldır?', back:'Sanal, düz ve cisimden büyük (aynanın arkasında).'},
        {id:2, box:2, topic:'Matematik - Logaritma', front:'log_a(b) tanımlı olması için şartlar nelerdir?', back:'a > 0, a != 1 ve b > 0 olmalıdır.'}
      ],
      messages: [
        {sender:'Koç', text:'Zeynep bu hafta Optik konusunu Kutu 1 kartlarıyla pekiştirelim.', time:'09:30'},
        {sender:'Öğrenci', text:'Tamam hocam, akşam 2 Pomodoro Optik çalışacağım.', time:'10:15'}
      ]
    },
    { streak: 2, mood: 'Kaygılı',
      id: 'mert', name: 'Mert Aydın', goal: 'EA - İlk 20K', risk: 'Orta Risk', pomoMins: 75,
      tasks: [
        {id:1, title:'TYT Türkçe - Dil Bilgisi Kampı', day:'Pzt', meta:'50 dk', done:false},
        {id:2, title:'AYT Edebiyat - Divan Şiiri', day:'Per', meta:'40 dk', done:true}
      ],
      exams: [
        {name:'EA Deneme 1', date:'2026-10-18', net:61.0},
        {name:'EA Deneme 2', date:'2026-11-05', net:64.5}
      ],
      topics: [
        {topic:'Matematik - Fonksiyonlar', pct:48},
        {topic:'Edebiyat - Divan', pct:77},
        {topic:'Tarih - Osmanlı', pct:63}
      ],
      cards: [
        {id:1, box:1, topic:'Matematik - Fonksiyon', front:'Birebir ve örten fonksiyonun tersi var mıdır?', back:'Evet, yalnızca birebir ve örten (bijektif) fonksiyonların tersi vardır.'}
      ],
      messages: [
        {sender:'Koç', text:'Mert deneme netin yükseliyor, Fonksiyonlar konusuna ağırlık verelim.', time:'14:00'}
      ]
    }
  ]
};

function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
const TASK_DAYS=['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];
const RISK_LEVELS=['Normal','Orta Risk','Yüksek Risk'];
const objList=v=>Array.isArray(v)?v.filter(x=>x&&typeof x==='object'):[];
const safeStrId=(v,fb)=>/^[\w-]+$/.test(String(v==null?'':v))?String(v):fb;
const safeAnyId=(v,fb)=>(typeof v==='number'&&isFinite(v))?v:safeStrId(v,fb);
const safeNumId=(v,fb)=>(v!==''&&v!=null&&isFinite(Number(v)))?Number(v):fb;
/* localStorage, yedek dosyası ve bulut verisi güvenilmez kabul edilir: eksik alanları tamamlar, eski hatalı kayıtları onarır. */
function isDemoAccount(){try{return localStorage.getItem('ivme_demo')==='true';}catch(e){return false;}}
/* Gerçek hesaplar örnek öğrenciyle değil, boş bir kayıtla başlar. */
function blankStudent(){return {id:'ilk_ogrenci',name:'İlk Öğrenci',goal:'',risk:'Normal',pomoMins:0,streak:0,mood:'İyi',tasks:[],exams:[],topics:[],cards:[],messages:[]};}
function normalizeState(raw){
  const st=(raw&&typeof raw==='object'&&!Array.isArray(raw))?raw:{};
  st.students=objList(st.students);
  if(!st.students.length) st.students=isDemoAccount()?JSON.parse(JSON.stringify(defaultData.students)):[blankStudent()];
  if(!isDemoAccount()){
    st.students=st.students.filter(s=>!(String(s.id||'').startsWith('demo_')&&s.name==='Demo Öğrenci'));
    if(!st.students.length) st.students=[blankStudent()];
  }
  const seed=Date.now();
  st.students.forEach((s,i)=>{
    s.id=safeStrId(s.id,'stu_fix_'+seed+'_'+i);
    s.name=String(s.name||'İsimsiz Öğrenci'); s.goal=String(s.goal||'');
    if(!RISK_LEVELS.includes(s.risk)) s.risk='Normal';
    s.pomoMins=Number(s.pomoMins)||0;
    ['tasks','exams','topics','cards','messages'].forEach(k=>{s[k]=objList(s[k]);});
    s.tasks.forEach((t,j)=>{
      t.id=safeAnyId(t.id,seed+j);
      if(!t.title&&(t.subject||t.topic)) t.title=[t.subject,t.topic].filter(Boolean).join(' - ');
      if(!t.meta&&t.duration) t.meta=t.duration+' dk';
      t.title=String(t.title||'Görev'); t.meta=String(t.meta||'');
      if(!TASK_DAYS.includes(t.day)) t.day='Pzt';
    });
    s.exams.forEach(e=>{e.name=String(e.name||'Deneme'); e.net=Number(e.net)||0;});
    s.topics.forEach(t=>{t.topic=String(t.topic||''); t.pct=Math.max(0,Math.min(100,Number(t.pct)||0));});
    s.cards.forEach((c,j)=>{c.id=safeNumId(c.id,seed+j); c.box=Math.max(1,Math.min(5,Math.round(Number(c.box))||1));});
    s.messages.forEach(m=>{if(!m.sender&&m.from) m.sender='Koç';});
    if(s.books!==undefined){s.books=objList(s.books); s.books.forEach((b,j)=>{b.id=safeNumId(b.id,seed+j); b.total=Number(b.total)||1; b.done=Number(b.done)||0;});}
    if(s.coachNotes!==undefined){s.coachNotes=objList(s.coachNotes); s.coachNotes.forEach((n,j)=>{n.id=safeNumId(n.id,seed+j);});}
    if(s.dailyQuestions!==undefined){s.dailyQuestions=objList(s.dailyQuestions); s.dailyQuestions.forEach(q=>{['d','y','b','net'].forEach(k=>{q[k]=Number(q[k])||0;});});}
    if(s.curriculum!==undefined){s.curriculum=objList(s.curriculum); s.curriculum.forEach((c,j)=>{c.id=safeAnyId(c.id,'cur_fix_'+seed+'_'+j); c.topic=String(c.topic||c.title||''); c.subject=String(c.subject||'Genel');});}
  });
  if(!st.students.some(s=>s.id===st.activeId)) st.activeId=st.students[0].id;
  if(st.role!=='Öğrenci') st.role='Koç';
  return st;
}
function loadState(){
  let raw=null;
  try{raw=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');}
  catch(e){try{localStorage.setItem(STORAGE_KEY+'_corrupt',localStorage.getItem(STORAGE_KEY));}catch(_){}}
  if(!raw&&!isDemoAccount()) raw={students:[blankStudent()],activeId:'ilk_ogrenci',role:'Koç'};
  return normalizeState(raw||JSON.parse(JSON.stringify(defaultData)));
}
let state = loadState();
let activeDay = 'Tümü', activeBox = 0, showAnswer = false, cardIdx = 0;
let pomoSec = 1500, pomoTimer = null, rsvpTimer = null, rsvpIdx = 0, wpm = 300;

function save(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function cur(){ return state.students.find(s => s.id === state.activeId) || state.students[0]; }
const MOODS=['Harika','İyi','Orta','Kaygılı','Yorgun']; function defaultBooks(){return [{id:Date.now()+1,title:'345 TYT Matematik',subject:'Matematik',total:45,done:18},{id:Date.now()+2,title:'Bilgi Sarmal TYT Paragraf',subject:'Türkçe',total:30,done:14}];} function ensureStudent(s){if(s){if(!Array.isArray(s.books))s.books=defaultBooks();if(typeof s.streak!=='number'||isNaN(s.streak))s.streak=0;if(!MOODS.includes(s.mood))s.mood='İyi';}return s;} function renderMoodCard(){const s=ensureStudent(cur());const box=document.getElementById('moodButtons');if(box){box.innerHTML=MOODS.map(m=>`<button class="${s.mood===m?'btn-primary':''}" onclick="setMood('${m}')">${m}</button>`).join('');}const sv=document.getElementById('streakVal');if(sv)sv.textContent=(s.streak||0)+' gün';} function setMood(m){const s=ensureStudent(cur());s.mood=m;s.moodSet=true;save();renderAll();} function changeStreak(d){const s=ensureStudent(cur());s.streak=Math.max(0,(Number(s.streak)||0)+d);save();renderAll();} const BACKUP_SECRET_KEYS=['ivme_admin_pass','ivme_accounts','ivme_supabase_anon_key','ivme_workspace_key'];function isBackupKey(k){return /^(adimplan_|ivme_)/.test(k)&&!BACKUP_SECRET_KEYS.includes(k);}function exportBackup(){save();const p={};for(const k of (window.appStorageKeys?window.appStorageKeys():Object.keys(localStorage))){if(!isBackupKey(k))continue;const v=localStorage.getItem(k);try{p[k]=JSON.parse(v);}catch(e){p[k]=v;}}const b=new Blob([JSON.stringify(p,null,2)],{type:'application/json'});const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download='ivme-akademi-yedek.json';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(u);} function importBackup(e){const f=e.target.files&&e.target.files[0];if(!f)return;const r=new FileReader();r.onload=function(ev){try{const p=JSON.parse(ev.target.result);if(!p||typeof p!=='object'||Array.isArray(p))throw new Error('Geçersiz yedek dosyası.');if(Array.isArray(p.students)&&p.activeId){localStorage.setItem(STORAGE_KEY,JSON.stringify(p));}else{if(!p[STORAGE_KEY]||!Array.isArray(p[STORAGE_KEY].students))throw new Error('Yedekte öğrenci verisi bulunamadı.');const ks=Object.keys(p).filter(isBackupKey);ks.forEach(k=>{const v=p[k];localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));});}state=loadState();save();state.students.forEach(ensureStudent);cardIdx=0;showAnswer=false;renderAll();alert('Yedek başarıyla geri yüklendi.');}catch(err){alert('Yedek yüklenemedi: '+(err.message||'Geçersiz JSON.'));}finally{e.target.value='';}};r.readAsText(f,'UTF-8');}
function renderBadges(){const s=ensureStudent(cur());const grid=document.getElementById('badgeGrid');if(!s||!grid)return;const tasks=Array.isArray(s.tasks)?s.tasks:[];const taskPct=tasks.length?Math.round(tasks.filter(t=>t.done).length/tasks.length*100):0;const books=Array.isArray(s.books)?s.books:[];const bookDone=books.reduce((a,b)=>a+(Number(b.done)||0),0);const exams=Array.isArray(s.exams)?s.exams:[];const rising=exams.length>=2&&Number(exams[exams.length-1].net)>Number(exams[exams.length-2].net);const items=[{title:'🔥 7 Günlük Seri',desc:'En az 7 günlük çalışma serisi',earned:(s.streak||0)>=7},{title:'🎯 Görev Şampiyonu',desc:'Haftalık görev tamamlama %80+',earned:taskPct>=80},{title:'⏱️ Odak Ustası',desc:'Toplam odak süresi 100+ dk',earned:(s.pomoMins||0)>=100},{title:'📚 Kitap Kurdu',desc:'Tamamlanan kitap testi 20+',earned:bookDone>=20},{title:'📈 Yükseliş İvmesi',desc:'Son deneme neti bir öncekinden yüksek',earned:rising}];const sum=document.getElementById('badgeSummary');if(sum)sum.textContent=items.filter(x=>x.earned).length+' / '+items.length+' rozet kazanıldı';grid.innerHTML=items.map(x=>'<div class="ach-badge '+(x.earned?'earned':'locked')+'"><div class="ach-badge-head"><span>'+x.title+'</span><span class="ach-status">'+(x.earned?'Kazanıldı':'Kilitli')+'</span></div><div class="ach-desc">'+x.desc+'</div></div>').join('');} function exportExamsCSV(){const s=cur();if(!s)return;const exams=Array.isArray(s.exams)?s.exams:[];const esc=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';const rows=[['Öğrenci','Deneme Adı','Tarih','Net']];exams.forEach(e=>rows.push([s.name||'',e.name||'',e.date||'',e.net!=null?e.net:'']));const csv='\uFEFF'+rows.map(r=>r.map(esc).join(',')).join(String.fromCharCode(13,10));const b=new Blob([csv],{type:'text/csv;charset=utf-8;'});const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download='ivme-deneme-gecmisi.csv';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(u);} function hasTopicData(t){if(!t)return false;if(t.manual)return true;const q=t.total??t.solved??t.questions??t.count;if(q!==undefined&&q!==null)return Number(q)>0;return Number(t.pct)>0;} function renderAll(){
  const sel = document.getElementById('studentSelect');
  sel.innerHTML = state.students.map(s => `<option value="${s.id}" ${s.id===cur().id?'selected':''}>${esc(s.name)} (${esc(s.goal)})</option>`).join('');
  sel.onchange = e => { state.activeId = e.target.value; cardIdx = 0; showAnswer = false; save(); renderAll(); };
  const s = cur();
  const badge = document.getElementById('riskBadge');
  badge.textContent = s.risk;
  badge.className = 'risk-badge ' + (s.risk==='Normal'?'risk-Normal':s.risk==='Orta Risk'?'risk-Orta':'risk-Yuksek');
  document.getElementById('roleKoc').classList.toggle('active', state.role==='Koç');
  document.getElementById('roleOgr').classList.toggle('active', state.role==='Öğrenci');
  const isStu=state.role==='\u00d6\u011frenci'; const admEl=document.querySelector('.top-controls a[href="./admin.html"]'); if(admEl)admEl.style.display=isStu?'none':'';const superAdmEl=document.getElementById('superAdminBtn');if(superAdmEl)superAdmEl.style.display=isStu?'none':''; const newStuEl=document.querySelector('.top-controls button[onclick*="openStudentModal"]'); if(newStuEl)newStuEl.style.display=isStu?'none':''; const invEl=document.getElementById('inviteLinkBtn'); if(invEl)invEl.style.display=isStu?'none':''; const tab5El=document.querySelector('.tab-btn[onclick*="switchTab(5)"]'); if(tab5El)tab5El.style.display=isStu?'none':''; const tab5P=document.getElementById('tab-5'); if(isStu&&tab5P&&tab5P.classList.contains('active'))switchTab(0); const kpiEl=document.querySelector('.home-kpi-grid');if(kpiEl)kpiEl.style.display=isStu?'none':''; const addBarEl=document.querySelector('.home-add-bar');if(addBarEl)addBarEl.style.display=isStu?'none':''; if(typeof renderHome==='function')renderHome(); renderProgram(); renderExams(); renderLeitner(); renderBooks(); renderPomo(); renderReport(); renderChat(); renderMoodCard(); renderBadges();
}

function setRole(r){ state.role = r; save(); renderAll(); }
function _legacySwitchTab(i){
  document.querySelectorAll('.tab-btn').forEach((b,idx)=>b.classList.toggle('active', idx===i));
  document.querySelectorAll('.tab-panel').forEach((p,idx)=>p.classList.toggle('active', idx===i));
}

function openStudentModal(){ document.getElementById('studentModal').classList.add('open'); }
function closeStudentModal(){ document.getElementById('studentModal').classList.remove('open'); }
function addStudent(e){
  e.preventDefault();
  const name = document.getElementById('newStudentName').value.trim();
  const goal = document.getElementById('newStudentGoal').value.trim();
  const risk = document.getElementById('newStudentRisk').value;
  const id = 'stu_' + Date.now();
  state.students.push({id, name, goal, risk, pomoMins:0, tasks:[], exams:[], topics:[], cards:[], messages:[]});
  state.activeId = id;
  save(); closeStudentModal(); e.target.reset(); renderAll();
}

function setRisk(r){ cur().risk = r; save(); renderAll(); }

let programView = (()=>{ try{return localStorage.getItem('adimplan_program_view')||'list';}catch(e){return 'list';} })(); function setProgramView(v){ programView = v; try{ localStorage.setItem('adimplan_program_view', v); }catch(e){} renderProgram(); } let _dragTaskIdx=null;function dragTaskStart(e,idx,el){_dragTaskIdx=idx;if(e&&e.dataTransfer){e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',String(idx));}catch(_){}}if(el)setTimeout(()=>el.classList.add('dragging'),0);}function dropTaskDay(e,targetDay,col){e.preventDefault();if(col)col.classList.remove('drag-over');let idx=_dragTaskIdx;if((idx===null||idx===undefined)&&e&&e.dataTransfer){const raw=e.dataTransfer.getData('text/plain');if(raw!=='')idx=parseInt(raw,10);}_dragTaskIdx=null;if(idx===null||isNaN(idx))return;const s=cur();if(!s||!s.tasks||!s.tasks[idx])return;if(s.tasks[idx].day!==targetDay){s.tasks[idx].day=targetDay;save();renderAll();}} function renderProgram(){
  const s = cur();
  const _todayTr = ['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'][new Date().getDay()]; document.getElementById('dayFilters').innerHTML = `<button type="button" id="todayPlanBtn" class="day-btn ${activeDay===_todayTr?'active':''}" onclick="filterTodayPlan()">🎯 Bugünün Planı</button>` + DAYS.map(d =>
    `<button class="day-btn ${activeDay===d?'active':''}" onclick="activeDay='${d}';renderProgram()">${d}</button>`
  ).join('');
  const _bL=document.getElementById('btnViewList'),_bG=document.getElementById('btnViewGrid'),_df=document.getElementById('dayFilters'); if(_bL)_bL.classList.toggle('btn-primary',programView==='list'); if(_bG)_bG.classList.toggle('btn-primary',programView==='grid'); if(_df)_df.style.display=(programView==='grid')?'none':''; const list = s.tasks.filter(t => activeDay==='Tümü' || t.day===activeDay);
  document.getElementById('taskList').innerHTML = list.length ? list.map(t => {
    const idx = s.tasks.indexOf(t);
    return `<div class="task-item ${t.done?'done':''}" data-idx="${idx}">
      <div class="task-left">
        <input type="checkbox" ${t.done?'checked':''} onchange="toggleTask(${idx})">
        <div><div class="task-title">${t.type?`<span class="task-type-badge" style="display:inline-block;padding:1px 7px;border-radius:999px;font-size:11px;font-weight:600;color:#fff;margin-right:6px;background:${({Konu:'#2563eb',Soru:'#059669',Deneme:'#dc2626',Tekrar:'#d97706',Video:'#7c3aed'})[t.type]||'#64748b'}">${esc(t.type)}</span>`:''}${esc(t.title)}</div><div class="task-meta">${t.day} ${t.meta?'• '+esc(t.meta):''}</div></div>
      </div>
      <div class="task-actions no-print">
        <button class="btn-sm" onclick="moveTask(${idx},-1)" title="Yukarı Taşı">▲</button>
        <button class="btn-sm btn-danger" onclick="delTask(${idx})" title="Sil">Sil</button>
      </div>
    </div>`;
  }).join('') : '<p style="color:var(--muted);font-size:14px">Bu gün için görev yok.</p>'; if(programView==='grid'){ const gDays=['Pzt','Sal','Çar','Per','Cum','Cmt','Paz']; document.getElementById('taskList').innerHTML='<div class="week-grid-wrap"><div class="week-grid">'+gDays.map(d=>{ const dTasks=s.tasks.filter(t=>t.day===d); return `<div class="week-col" data-day="${d}" ondragover="event.preventDefault();this.classList.add('drag-over')" ondragleave="this.classList.remove('drag-over')" ondrop="dropTaskDay(event,'${d}',this)"><div class="week-col-head"><span>${d}</span><span class="week-col-count">${dTasks.filter(t=>t.done).length}/${dTasks.length}</span></div>${dTasks.length?dTasks.map(t=>{ const idx=s.tasks.indexOf(t); const bc=({Konu:'#2563eb',Soru:'#059669',Deneme:'#dc2626',Tekrar:'#d97706',Video:'#7c3aed'})[t.type]||'#64748b'; return `<div class="week-task ${t.done?'done':''}" draggable="true" ondragstart="dragTaskStart(event,${idx},this)" ondragend="this.classList.remove('dragging');document.querySelectorAll('.week-col.drag-over').forEach(c=>c.classList.remove('drag-over'))" onclick="if(!event.target.closest('button,input'))toggleTask(${idx})"><div class="week-task-top"><input type="checkbox" ${t.done?'checked':''} onchange="toggleTask(${idx})"><div style="flex:1;min-width:0;word-break:break-word">${t.type?`<span class="task-type-badge" style="display:inline-block;padding:1px 6px;border-radius:999px;font-size:10px;font-weight:600;color:#fff;margin-right:4px;background:${bc}">${esc(t.type)}</span>`:''}${esc(t.title)}</div></div><div class="week-task-meta"><span>${esc(t.meta||'')}</span><button class="btn-sm btn-danger no-print" style="padding:1px 6px;font-size:11px" onclick="delTask(${idx})" title="Sil">×</button></div></div>`; }).join(''):'<div class="week-empty">Görev yok</div>'}</div>`; }).join('')+'</div></div>'; }

  const total = s.tasks.length, done = s.tasks.filter(t=>t.done).length;
  const pct = total ? Math.round(done/total*100) : 0;
  const weak = [...s.topics].filter(hasTopicData).sort((a,b)=>a.pct-b.pct)[0];
  const box1 = s.cards.filter(c=>c.box===1).length;
  let advice = `<strong>${esc(s.name)}</strong> için haftalık görev tamamlama oranı <strong>%${pct}</strong> (${done}/${total}). `;
  if(s.risk === 'Yüksek Risk') advice += 'Acil müdahale: Günlük hedefleri %30 sadeleştirip kısa 25 dk Pomodoro bloklarına geçin. ';
  else if(s.risk === 'Orta Risk') advice += 'Dikkat: Program takibinde aksamalar var, akşam kontrolü ekleyin. ';
  else advice += 'İstikrarlı ilerleyiş sürüyor. ';
  if(weak) advice += `En zayıf konu <strong>${esc(weak.topic)} (%${weak.pct})</strong>; bu hafta ekstra tekrar önerilir. `;
  if(box1 > 0) advice += `Leitner Kutu 1'de bekleyen <strong>${box1} yanlış kartı</strong> bugün tekrar edilmeli.`;
  document.getElementById('aiAdvice').innerHTML = advice;
}

function addTask(e){
  e.preventDefault();
  cur().tasks.push({
    id: Date.now(),
    title: document.getElementById('taskTitle').value.trim(),
    day: document.getElementById('taskDay').value, type: (document.getElementById('taskType') ? document.getElementById('taskType').value : 'Konu'),
    meta: document.getElementById('taskMeta').value.trim(),
    done: false
  });
  e.target.reset(); save(); renderAll();
}
function toggleTask(i){ cur().tasks[i].done = !cur().tasks[i].done; save(); renderAll(); }
function delTask(i){ cur().tasks.splice(i,1); save(); renderAll(); }
function moveTask(i, dir){
  const t = cur().tasks; let j = i + dir;
  while(activeDay!=='Tümü' && t[j] && t[j].day!==activeDay) j += dir;
  if(j < 0 || j >= t.length) return;
  [t[i], t[j]] = [t[j], t[i]]; save(); renderProgram();
}

function renderExams(){
  const s = cur(), svg = document.getElementById('trendChart');
  const ex = s.exams;
  if(!ex.length){ svg.innerHTML = '<text x="260" y="105" text-anchor="middle" fill="#64748b" font-size="14">Henüz deneme verisi yok</text>'; }
  else {
    const maxN = Math.max(...ex.map(e=>e.net), 100), minN = Math.min(...ex.map(e=>e.net), 0);
    const padX = 45, padY = 28, w = 520 - padX*2, h = 210 - padY*2;
    const pts = ex.map((e,i) => {
      const x = ex.length===1 ? padX + w/2 : padX + (i/(ex.length-1))*w;
      const rawY = padY + h - ((e.net - minN)/(maxN - minN || 1))*h; const y = Math.max(padY, Math.min(padY + h, rawY));
      return {x, y, e};
    });
    const poly = pts.map(p=>`${p.x},${p.y}`).join(' ');
    svg.innerHTML = `
      <line x1="${padX}" y1="${padY}" x2="${padX}" y2="${padY+h}" stroke="#cbd5e1"/>
      <line x1="${padX}" y1="${padY+h}" x2="${padX+w}" y2="${padY+h}" stroke="#cbd5e1"/>
      <polyline fill="none" stroke="#4f46e5" stroke-width="3" points="${poly}"/>
      ${pts.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="5" fill="#4f46e5"/>
        <text x="${p.x}" y="${p.y-10}" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">${p.e.net}</text>
        <text x="${p.x}" y="${padY+h+16}" text-anchor="middle" font-size="10" fill="#64748b">${esc(p.e.name.slice(0,12))}</text>`).join('')}
    `;
  }
  document.getElementById('heatmapGrid').innerHTML = s.topics.length ? s.topics.map(t => {
    const has = hasTopicData(t); const cls = !has ? 'hm-nodata' : t.pct >= 75 ? 'hm-good' : t.pct >= 50 ? 'hm-mid' : 'hm-weak';
    return `<div class="hm-cell ${cls}"><strong>${esc(t.topic)}</strong><div style="font-size:18px;font-weight:800;margin-top:4px">${has?'%'+t.pct:'Veri Yok'}</div></div>`;
  }).join('') : '<p style="color:var(--muted)">Konu verisi yok.</p>';
}

function addExam(e){
  e.preventDefault();
  const s = cur();
  s.exams.push({
    name: document.getElementById('examName').value.trim(),
    date: document.getElementById('examDate').value,
    net: parseFloat(document.getElementById('examNet').value)
  });
  const topic = document.getElementById('examTopic').value.trim();
  const pct = parseInt(document.getElementById('examMastery').value, 10);
  const existing = s.topics.find(t => t.topic.toLowerCase() === topic.toLowerCase());
  if(existing){ existing.pct = pct; existing.manual = true; } else s.topics.push({topic, pct, manual:true});
  e.target.reset(); save(); renderAll();
}

function renderLeitner(){
  const s = cur();
  document.getElementById('leitnerFilters').innerHTML = [0,1,2,3,4,5].map(b =>
    `<button class="day-btn ${activeBox===b?'active':''}" onclick="activeBox=${b};cardIdx=0;showAnswer=false;renderLeitner()">${b===0?'Tümü':'Kutu '+b}</button>`
  ).join('');
  const cards = s.cards.filter(c => activeBox===0 || c.box===activeBox);
  const stage = document.getElementById('leitnerStage');
  if(!cards.length){ stage.innerHTML = '<p style="color:var(--muted)">Bu kutuda kart bulunmuyor.</p>'; return; }
  if(cardIdx >= cards.length) cardIdx = 0;
  const c = cards[cardIdx];
  stage.innerHTML = `<div class="leitner-box">
    <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-bottom:8px">
      <span><strong>Kutu ${c.box}</strong> • ${esc(c.topic)}${c.reason ? ` <span class="badge" style="margin-left:4px">${esc(c.reason)}</span>` : ''}</span>
      <span>Kart ${cardIdx+1} / ${cards.length}</span>
    </div>
    <div style="font-size:16px;font-weight:600;margin-bottom:12px">${esc(c.front)}</div>${c.img?`<img src="${esc(c.img)}" alt="Soru görseli" style="max-width:100%;max-height:200px;border-radius:8px;margin-bottom:12px;object-fit:contain;display:block">`:''}
    ${showAnswer ? `<div style="padding:10px;background:#dcfce7;border-radius:8px;margin-bottom:12px;font-size:14px"><strong>Çözüm:</strong> ${esc(c.back)}</div>` : ''}
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button onclick="showAnswer=!showAnswer;renderLeitner()">${showAnswer?'Cevabı Gizle':'Cevabı Göster'}</button>
      <button class="btn-primary" onclick="rateCard(${c.id},1)">Biliyorum (+1 Kutu)</button>
      <button class="btn-danger" onclick="rateCard(${c.id},0)">Tekrar Et (Kutu 1)</button>
    </div>
  </div>`;
}
function rateCard(id, ok){
  const c = cur().cards.find(x=>x.id===id);
  if(c) c.box = ok ? Math.min(5, c.box+1) : 1;
  showAnswer = false; if(activeBox===0 || (c && c.box===activeBox)) cardIdx++; save(); renderAll();
}
function addCard(e){
  e.preventDefault();
  cur().cards.push({
    id: Date.now(), box: 1,
    topic: document.getElementById('cardTopic').value.trim(),
    front: document.getElementById('cardFront').value.trim(),
    back: document.getElementById('cardBack').value.trim(), img: (document.getElementById('cardImg')?.value||'').trim(), reason: document.getElementById('cardReason')?.value || 'Bilgi Eksikliği'
  });
  e.target.reset(); save(); renderAll();
}

let pomoSoundOn = (()=>{ try{return localStorage.getItem('adimplan_pomo_sound')!=='off';}catch(e){return true;} })(); function updatePomoSoundBtn(){ const b=document.getElementById('pomoSoundBtn'); if(b) b.textContent = pomoSoundOn ? '🔔 Ses Açık' : '🔕 Sessiz'; } function togglePomoSound(){ pomoSoundOn=!pomoSoundOn; try{localStorage.setItem('adimplan_pomo_sound',pomoSoundOn?'on':'off');}catch(e){} updatePomoSoundBtn(); if(pomoSoundOn) playPomoChime(true); } function playPomoChime(force){ if(!pomoSoundOn && !force) return; try{ const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; const ctx=new AC(); if(ctx.state==='suspended') ctx.resume(); [523.25,659.25,783.99].forEach((freq,i)=>{ const osc=ctx.createOscillator(), gain=ctx.createGain(), t=ctx.currentTime+i*0.16; osc.type='sine'; osc.frequency.setValueAtTime(freq,t); gain.gain.setValueAtTime(0.001,t); gain.gain.exponentialRampToValueAtTime(0.16,t+0.03); gain.gain.exponentialRampToValueAtTime(0.0001,t+0.55); osc.connect(gain); gain.connect(ctx.destination); osc.start(t); osc.stop(t+0.58); }); }catch(e){} } function renderPomo(){ updatePomoSoundBtn();
  const m = String(Math.floor(pomoSec/60)).padStart(2,'0'), sec = String(pomoSec%60).padStart(2,'0');
  document.getElementById('pomoDisplay').textContent = `${m}:${sec}`;
  renderPomoAnalytics(); document.getElementById('pomoTotal').textContent = `Toplam: ${cur().pomoMins} dk`;
}
function startPomo(){
  if(pomoTimer) return;
  if(pomoSec<=0) pomoSec = 1500;
  const endAt = Date.now() + pomoSec*1000;
  pomoTimer = setInterval(()=>{ pomoSec = Math.max(0, Math.ceil((endAt-Date.now())/1000)); if(pomoSec>0){renderPomo();} else {pausePomo();pomoSec=1500;playPomoChime();logPomo();} }, 250);
}
function pausePomo(){ clearInterval(pomoTimer); pomoTimer = null; }
function resetPomo(){ pausePomo(); pomoSec = 1500; renderPomo(); }
const POMO_SUBJECTS = ['Matematik','Türkçe','Fizik','Kimya','Biyoloji','Diğer']; function logPomo(){ const s = cur(); s.pomoMins += 25; if(!s.pomoBySubject) s.pomoBySubject = {}; const sel = document.getElementById('pomoSubject'); const subj = sel ? sel.value : 'Diğer'; s.pomoBySubject[subj] = (s.pomoBySubject[subj] || 0) + 25; save(); renderAll(); } function renderPomoAnalytics(){ const wrap = document.getElementById('pomoSubjectBars'); const totEl = document.getElementById('pomoAnalyticsTotal'); if(!wrap) return; const bySubj = cur().pomoBySubject || {}; const totalSubjMins = POMO_SUBJECTS.reduce((acc, k) => acc + (bySubj[k] || 0), 0); const maxMins = Math.max(25, ...POMO_SUBJECTS.map(k => bySubj[k] || 0)); if(totEl) totEl.textContent = 'Toplam: ' + totalSubjMins + ' dk'; wrap.innerHTML = POMO_SUBJECTS.map(k => { const mins = bySubj[k] || 0; const pct = Math.round((mins / maxMins) * 100); return '<div class="pomo-subj-row"><div class="pomo-subj-head"><span>' + k + '</span><span style="color:var(--muted)">' + mins + ' dk</span></div><div class="pomo-subj-bar-bg"><div class="pomo-subj-bar-fill" style="width:' + pct + '%"></div></div></div>'; }).join(''); }

function updateWpm(v){
  wpm = parseInt(v,10);
  document.getElementById('wpmLabel').textContent = wpm + ' WPM';
  if(rsvpTimer){ pauseRsvp(); startRsvp(); }
}
function startRsvp(){
  if(rsvpTimer) return;
  const words = document.getElementById('rsvpText').value.trim().split(/\s+/);
  if(!words.length) return;
  rsvpTimer = setInterval(()=>{
    if(rsvpIdx >= words.length){ pauseRsvp(); rsvpIdx = 0; return; }
    document.getElementById('rsvpStage').textContent = words[rsvpIdx++];
  }, Math.round(60000/wpm));
}
function pauseRsvp(){ clearInterval(rsvpTimer); rsvpTimer = null; }
function resetRsvp(){ pauseRsvp(); rsvpIdx = 0; document.getElementById('rsvpStage').textContent = 'Hazır'; }

function renderReport(){
  const s = cur();
  const done = s.tasks.filter(t=>t.done).length, total = s.tasks.length;
  const lastExam = s.exams[s.exams.length-1];
  const weak = [...s.topics].filter(hasTopicData).sort((a,b)=>a.pct-b.pct)[0];
  document.getElementById('parentReport').value =
`${state.corp&&state.corp.orgName&&state.corp.orgName!=='AdımPlan Akademi'?state.corp.orgName+' — ':''}Veli Raporu
Öğrenci: ${s.name} (${s.goal})
Risk Durumu: ${s.risk}
Listedeki Görevlerin Tamamlanması: ${done}/${total} (%${total?Math.round(done/total*100):0})
Toplam Pomodoro Odak Süresi: ${s.pomoMins} dk
Son Deneme Neti: ${lastExam ? lastExam.name + ' - ' + lastExam.net + ' net' : 'Henüz girilmedi'}
Öncelikli Destek Konusu: ${weak ? weak.topic + ' (%' + weak.pct + ')' : 'Belirlenmedi'}\nÇalışma Serisi (Streak): ${s.streak||0} gün${s.moodSet?' | Günlük Mood/Kaygı: '+s.mood:''}
Yanlış Kasası Kutu 1 Kart Sayısı: ${s.cards.filter(c=>c.box===1).length} adet`;
}
function copyReport(){
  navigator.clipboard.writeText(document.getElementById('parentReport').value);
  document.getElementById('copyStatus').textContent = 'Rapor panoya kopyalandı!';
  setTimeout(()=>document.getElementById('copyStatus').textContent='', 2500);
}

function renderChat(){
  const box = document.getElementById('chatBox');
  box.innerHTML = cur().messages.map(m =>
    `<div class="msg ${m.sender==='Koç'?'msg-Koc':'msg-Ogrenci'}"><strong>${esc(m.sender)}</strong> <span style="font-size:11px;color:var(--muted)">${esc(m.time)}</span><div>${esc(m.text)}</div></div>`
  ).join('');
  box.scrollTop = box.scrollHeight;
}
function sendMessage(e){
  e.preventDefault();
  const input = document.getElementById('chatInput');
  const now = new Date();
  const time = String(now.getHours()).padStart(2,'0') + ':' + String(now.getMinutes()).padStart(2,'0');
  cur().messages.push({sender: state.role, text: input.value.trim(), time});
  input.value = ''; save(); renderChat();
}
function ensureCorp(){if(!state.corp||typeof state.corp!=='object')state.corp={};const c=state.corp;if(!c.orgName)c.orgName='AdımPlan Akademi';if(!c.orgColor)c.orgColor='#4f46e5';if(!c.assignments||typeof c.assignments!=='object')c.assignments={};if(!Array.isArray(c.attendance))c.attendance=[];if(!Array.isArray(c.dues))c.dues=[];return c;}let parsedCsvRows=[];function handleCsvFile(e){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{document.getElementById('csvTextInput').value=r.result;parseCsvPreview();};r.readAsText(f,'UTF-8');}function loadSampleCsv(){const a=(state.students[0]||{}).name||'Ayşe Yılmaz',b=(state.students[1]||{}).name||'Mehmet Kaya';const q=v=>v.replace(/[;,]/g,' ');document.getElementById('csvTextInput').value=['Ogrenci,Deneme,Konu,Dogru,Yanlis,Bos',q(a)+',TYT-4,Paragraf,32,4,4',q(a)+',TYT-4,Problemler,24,8,8',q(b)+',TYT-4,Fizik,12,4,4'].join('\n');parseCsvPreview();}function parseCsvPreview(){const txt=document.getElementById('csvTextInput').value.trim();parsedCsvRows=[];const tb=document.getElementById('csvPreviewBody');if(!txt){tb.innerHTML='';return;}txt.split(/\r?\n/).forEach((line,i)=>{const p=line.split(/[;,]/).map(x=>x.trim());if(p.length<5)return;if(i===0&&isNaN(Number(p[3])))return;const d=Number(p[3])||0,y=Number(p[4])||0,b=Number(p[5])||0,net=+(d-y/4).toFixed(2),tot=d+y+b||1,pct=Math.max(0,Math.min(100,Math.round(net/tot*100)));if(!p[0]||!p[1]||!p[2])return;parsedCsvRows.push({student:p[0],exam:p[1],topic:p[2],d,y,b,net,pct});});tb.innerHTML=parsedCsvRows.map(r=>`<tr><td>${esc(r.student)}</td><td>${esc(r.exam)}</td><td>${esc(r.topic)}</td><td>${r.d}/${r.y}/${r.b}</td><td><strong>${r.net}</strong></td><td>%${r.pct}</td></tr>`).join('');document.getElementById('csvStatus').textContent=parsedCsvRows.length+' satır önizlendi.';}function importCsvToStudents(){if(!parsedCsvRows.length)parseCsvPreview();if(!parsedCsvRows.length)return;const today=localDateISO();const norm=v=>String(v).trim().toLocaleLowerCase('tr-TR');const missing=new Set(),exams=new Map();let imported=0;parsedCsvRows.forEach(r=>{const s=state.students.find(x=>norm(x.name)===norm(r.student));if(!s){missing.add(r.student);return;}imported++;const key=JSON.stringify([s.id,r.exam]);if(!exams.has(key))exams.set(key,{s,exam:r.exam,net:0});exams.get(key).net+=r.net;const total=r.d+r.y+r.b;const t=s.topics.find(x=>norm(x.topic)===norm(r.topic));if(t){t.pct=r.pct;t.total=total;delete t.manual;}else s.topics.push({topic:r.topic,pct:r.pct,total});});exams.forEach(g=>{if(!g.s.exams.some(e=>e.name===g.exam))g.s.exams.push({name:g.exam,date:today,net:+g.net.toFixed(2)});});save();renderAll();document.getElementById('csvStatus').textContent=imported+' satır aktarıldı.'+(missing.size?' Kayıtlı olmadığı için atlanan öğrenci(ler): '+[...missing].join(', '):'');}
  function localDateISO(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  function applyOrgBrand(){const c=ensureCorp();document.documentElement.style.setProperty('--primary',c.orgColor||'#4f46e5');const h=document.querySelector('.brand h1');if(h)h.textContent=c.orgName||'AdımPlan Akademi';}function saveOrgBrand(){const c=ensureCorp();c.orgName=document.getElementById('orgNameInput').value.trim()||'AdımPlan Akademi';c.orgColor=document.getElementById('orgColorInput').value||'#4f46e5';save();applyOrgBrand();}function resetOrgBrand(){const c=ensureCorp();c.orgName='AdımPlan Akademi';c.orgColor='#4f46e5';save();renderCorpTab();}function saveAssignment(e){e.preventDefault();const c=ensureCorp(),sid=document.getElementById('assignStudent').value;c.assignments[sid]={branch:document.getElementById('assignBranch').value.trim(),teacher:document.getElementById('assignTeacher').value.trim()};e.target.reset();save();renderCorpTab();}function addAttendance(e){e.preventDefault();const c=ensureCorp();c.attendance.unshift({sid:document.getElementById('attStudent').value,date:document.getElementById('attDate').value,status:document.getElementById('attStatus').value});save();renderCorpTab();}function delAttendance(i){ensureCorp().attendance.splice(i,1);save();renderCorpTab();}function addDues(e){e.preventDefault();const c=ensureCorp();c.dues.unshift({sid:document.getElementById('duesStudent').value,month:document.getElementById('duesMonth').value.trim(),amount:Number(document.getElementById('duesAmount').value)||0,status:document.getElementById('duesStatus').value});e.target.reset();save();renderCorpTab();}function toggleDues(i){const d=ensureCorp().dues[i];d.status=d.status==='Ödendi'?'Bekliyor':'Ödendi';save();renderCorpTab();}function delDues(i){ensureCorp().dues.splice(i,1);save();renderCorpTab();}function renderCorpTab(){const c=ensureCorp();applyOrgBrand();document.getElementById('orgNameInput').value=c.orgName;document.getElementById('orgColorInput').value=c.orgColor;const opts=state.students.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('');['assignStudent','attStudent','duesStudent','sessionStudent'].forEach(id=>{const el=document.getElementById(id);if(el){const prev=el.value;el.innerHTML=opts;if(prev&&state.students.some(s=>s.id===prev))el.value=prev;}});document.getElementById('assignList').innerHTML=state.students.map(s=>{const a=c.assignments[s.id];return `<div class="list-item"><span><strong>${esc(s.name)}</strong></span> — <span>${a?esc(a.branch||a.campus||'-')+' · '+esc(a.teacher||a.teacherName||'-'):'Atanmadı'}</span></div>`;}).join('');document.getElementById('attList').innerHTML=c.attendance.map((a,i)=>{const s=state.students.find(x=>x.id===a.sid);return `<div class="list-item"><span>${esc(s?s.name:a.sid)} · ${esc(a.date)} · <strong>${esc(a.status)}</strong></span><button class="btn-sm" onclick="delAttendance(${i})">Sil</button></div>`;}).join('');let paid=0,pend=0;c.dues.forEach(d=>{if(d.status==='Ödendi')paid+=Number(d.amount)||0;else pend+=Number(d.amount)||0;});document.getElementById('duesSummary').textContent=`Ödenen: ${paid}₺ | Bekleyen: ${pend}₺`;document.getElementById('duesList').innerHTML=c.dues.map((d,i)=>{const s=state.students.find(x=>x.id===d.sid);return `<div class="list-item"><span>${esc(s?s.name:d.sid)} · ${esc(d.month)} · ${Number(d.amount)||0}₺</span><span><button class="btn-sm" onclick="toggleDues(${i})">${esc(d.status)}</button> <button class="btn-sm" onclick="delDues(${i})">Sil</button></span></div>`;}).join('');renderSessionsList();if(typeof renderSessionCredits==='function')renderSessionCredits();if(typeof renderCorpRiskAndTeacherPerf==='function')renderCorpRiskAndTeacherPerf();}function nextPendingSession(){const now=Date.now();return ensureSessions().filter(x=>x.status!=='Tamamlandı'&&new Date(x.date+'T'+(x.time||'00:00')).getTime()>=now).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))[0];}function ensureSessions(){const c=ensureCorp();if(!c.sessions)c.sessions=[];return c.sessions;}function fillSampleBulkStudents(){document.getElementById('bulkStudentsInput').value='Zeynep Demir, YKS Sayısal 10k\nEmre Yılmaz, LGS Fen Lisesi\nElif Kaya, YKS Eşit Ağırlık 5k';}function importBulkStudents(){const raw=document.getElementById('bulkStudentsInput').value.trim();if(!raw)return;const lines=raw.split(/\r?\n/).map(l=>l.trim()).filter(Boolean);let added=0;lines.forEach((line,i)=>{const parts=line.split(/[,;	]/).map(x=>x.trim());const name=parts[0];if(!name||(i===0&&/ad\s*soyad/i.test(name)))return;const goal=parts.slice(1).join(', ').trim()||'Hedef Belirlenmedi';state.students.push({id:'s'+Date.now()+'_'+i,name,goal,risk:'Normal',pomoMins:0,tasks:[],exams:[],topics:[],cards:[],messages:[]});added++;});if(added){save();renderAll();document.getElementById('bulkStudentsInput').value='';}const st=document.getElementById('bulkStudentsStatus');if(st)st.textContent=added?added+' öğrenci eklendi!':'Geçerli öğrenci bulunamadı.';}function addSession(e){e.preventDefault();const sid=document.getElementById('sessionStudent').value;const date=document.getElementById('sessionDate').value;const time=document.getElementById('sessionTime').value;const topic=document.getElementById('sessionTopic').value.trim();if(!sid||!date||!time||!topic)return;ensureSessions().unshift({sid,date,time,topic,status:'Bekliyor'});e.target.reset();save();renderCorpTab();}function toggleSession(i){const list=ensureSessions();const s=list[i];if(!s)return;s.status=s.status==='Tamamlandı'?'Bekliyor':'Tamamlandı';save();renderCorpTab();}function delSession(i){ensureSessions().splice(i,1);save();renderCorpTab();}function renderSessionsList(){const el=document.getElementById('sessionList');if(!el)return;el.innerHTML=ensureSessions().map((x,i)=>{const s=state.students.find(st=>st.id===x.sid);return `<div class="list-item"><span><strong>${esc(s?s.name:x.sid)}</strong> · ${esc(x.date)} ${esc(x.time)} · ${esc(x.topic)}</span><span><button class="btn-sm" onclick="toggleSession(${i})">${esc(x.status)}</button> <button class="btn-sm" onclick="sessionToTask(${i})" style="background:#eef2ff;color:#4338ca;border-color:#c7d2fe">Göreve Dönüştür</button> <button class="btn-sm" onclick="delSession(${i})">Sil</button></span></div>`;}).join('');}const _origRenderAll=renderAll;renderAll=function(){_origRenderAll();renderCorpTab();};
renderAll();
function escBook(v){return String(v).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));} function renderBooks(){const s=cur();if(!s)return;ensureStudent(s);const list=document.getElementById('bookList');const badge=document.getElementById('bookSummaryBadge');if(!list)return;const books=s.books||[];if(badge)badge.textContent=books.length+' Kaynak';if(!books.length){list.innerHTML='<p style="color:var(--muted);font-size:13px">Henüz kaynak eklenmedi.</p>';return;}list.innerHTML=books.map(b=>{const tot=Math.max(1,Number(b.total)||1);const done=Math.min(tot,Math.max(0,Number(b.done)||0));const rem=Math.max(0,tot-done);const pct=Math.round((done/tot)*100);return `<div class="book-card"><div class="book-head"><strong>${escBook(b.title)}</strong><span class="book-sub">${escBook(b.subject)}</span></div><div class="book-prog-bg"><div class="book-prog-fill${rem===0?' done':''}" style="width:${pct}%"></div></div><div class="book-meta"><span>${done} / ${tot} test (%${pct})</span><span>Kalan: <strong>${rem}</strong> test</span></div><div class="book-actions"><button type="button" class="btn-primary btn-sm" onclick="completeBookTest(${b.id})" ${rem===0?'disabled':''}>+1 Test Tamamla</button><button type="button" class="btn-danger btn-sm" onclick="deleteBook(${b.id})" style="background:#fee2e2;color:#dc2626;border:none;border-radius:8px;padding:6px 10px;cursor:pointer">Sil</button></div></div>`;}).join('');} function addBook(e){e.preventDefault();const s=cur();if(!s)return;ensureStudent(s);const title=document.getElementById('bookTitle').value.trim();const subject=document.getElementById('bookSubject').value.trim();const total=parseInt(document.getElementById('bookTotal').value,10);if(!title||!subject||!(total>0))return;s.books.push({id:Date.now()+Math.floor(Math.random()*1000),title,subject,total,done:0});e.target.reset();save();renderBooks();} function completeBookTest(id){const s=cur();if(!s)return;ensureStudent(s);const b=s.books.find(x=>x.id===id);if(!b)return;if(b.done<b.total){b.done++;save();renderBooks();}} function deleteBook(id){const s=cur();if(!s)return;ensureStudent(s);s.books=s.books.filter(x=>x.id!==id);save();renderBooks();} let curriculumFilter='Tümü';const CURRICULUM_SUBJECTS=['Tümü','TYT Matematik','TYT Türkçe','TYT Fizik','TYT Kimya'];function defaultCurriculum(){const items=[['TYT Matematik','Temel Kavramlar'],['TYT Matematik','Problemler'],['TYT Matematik','Üçgenler'],['TYT Matematik','Fonksiyonlar'],['TYT Türkçe','Paragrafta Anlam'],['TYT Türkçe','Dil Bilgisi'],['TYT Fizik','Optik'],['TYT Fizik','Hareket ve Kuvvet'],['TYT Kimya','Atom ve Periyodik Sistem'],['TYT Kimya','Kimyasal Türler']];return items.map((x,i)=>({id:Date.now()+100+i,subject:x[0],topic:x[1],done:false}));}function ensureCurriculum(s){if(s&&!Array.isArray(s.curriculum))s.curriculum=defaultCurriculum();return s;}function setCurriculumFilter(subj){curriculumFilter=subj;renderCurriculum();}function toggleCurriculumTopic(id){const s=cur();if(!s)return;ensureCurriculum(s);const t=s.curriculum.find(x=>x.id===id);if(!t)return;t.done=!t.done;save();renderCurriculum();}function addCurriculumTopic(e){e.preventDefault();const s=cur();if(!s)return;ensureCurriculum(s);const subject=document.getElementById('curTopicSubject').value;const title=document.getElementById('curTopicTitle').value.trim();if(!subject||!title)return;s.curriculum.push({id:Date.now()+Math.floor(Math.random()*1000),subject,topic:title,done:false});e.target.reset();document.getElementById('curTopicSubject').value=subject;save();renderCurriculum();}function deleteCurriculumTopic(id){const s=cur();if(!s)return;ensureCurriculum(s);s.curriculum=s.curriculum.filter(x=>String(x.id)!==String(id));save();renderCurriculum();}(function(){function renderTopBanners(){const c=typeof ensureCorp==='function'?ensureCorp():(state.corp=state.corp||{});if(!c.announcement)c.announcement='Yeni dönem deneme takvimi ve koçluk seansları güncellendi!';if(!c.welcomeMsg)c.welcomeMsg='Kişiselleştirilmiş Koçluk & Takip Sistemi';const tk=document.getElementById('announceTicker');if(tk)tk.textContent=c.announcement;const wp=document.querySelector('.topbar p,.brand p');if(wp)wp.textContent=c.welcomeMsg;const bar=document.getElementById('sessionAlertBar'),txt=document.getElementById('sessionAlertText');if(bar&&txt&&typeof ensureSessions==='function'){const pending=nextPendingSession();if(pending){const st=state.students.find(s=>s.id===pending.sid);txt.textContent='⏰ Yaklaşan Seans: '+(st?st.name:pending.sid)+' — '+pending.date+' '+pending.time+' ('+pending.topic+')';bar.style.display='flex';}else bar.style.display='none';}}window.saveOrgMessages=function(){const c=ensureCorp();c.announcement=(document.getElementById('orgAnnounceInput').value||'').trim()||'Yeni dönem deneme takvimi güncellendi!';c.welcomeMsg=(document.getElementById('orgWelcomeInput').value||'').trim()||'Kişiselleştirilmiş Koçluk & Takip Sistemi';save();renderTopBanners();alert('Kurum duyurusu ve karşılama mesajı kaydedildi!');};let dragTaskIdx=null;window.listDragStart=function(e,idx){dragTaskIdx=idx;if(e.currentTarget)e.currentTarget.classList.add('dragging');};window.listDragOver=function(e){e.preventDefault();};window.listDrop=function(e,idx){e.preventDefault();if(dragTaskIdx===null||dragTaskIdx===idx)return;const s=cur();if(!s||!s.tasks)return;const moved=s.tasks.splice(dragTaskIdx,1)[0];s.tasks.splice(idx,0,moved);dragTaskIdx=null;save();renderAll();};window.listDragEnd=function(e){if(e.currentTarget)e.currentTarget.classList.remove('dragging');dragTaskIdx=null;};window.applyYksTemplate=function(){const s=cur();if(!s)return;const tpl=[{day:'Pzt',subject:'TYT Matematik',topic:'Problem Rutini (30 Soru)',duration:60,done:false},{day:'Sal',subject:'TYT Türkçe',topic:'Paragraf + Dil Bilgisi',duration:45,done:false},{day:'Çar',subject:'AYT Matematik',topic:'Fonksiyon & Polinom Tekrarı',duration:75,done:false},{day:'Per',subject:'TYT Fen',topic:'Fizik-Kimya-Biyoloji Karma Test',duration:60,done:false},{day:'Cum',subject:'AYT Alan',topic:'Konu Anlatımı + 40 Soru',duration:90,done:false},{day:'Cmt',subject:'Deneme',topic:'Genel TYT Deneme Sınavı',duration:135,done:false},{day:'Paz',subject:'Analiz',topic:'Haftalık Yanlış Defteri & Tekrar',duration:60,done:false}];s.tasks=(s.tasks||[]).concat(tpl.map((x,i)=>({id:Date.now()+i,title:x.subject+' - '+x.topic,day:x.day,meta:x.duration+' dk',done:false})));save();renderAll();};window.bulkAssignTasks=function(){const s=cur();if(!s||!s.tasks||!s.tasks.length){alert('Önce atanacak görev ekleyin.');return;}state.students.forEach(st=>{if(st.id!==s.id)st.tasks=JSON.parse(JSON.stringify(s.tasks));});save();renderAll();alert('Haftalık program tüm öğrencilere toplu atandı!');};let focusTimerInt=null;window.openFocusMode=function(){const ov=document.getElementById('focusOverlay');if(!ov)return;const s=cur();document.getElementById('focusStudentName').textContent=s?s.name:'Öğrenci';const nextTask=s&&s.tasks?s.tasks.find(t=>!t.done):null;document.getElementById('focusTaskText').textContent=nextTask?(nextTask.day+' • '+nextTask.title):'Tüm görevler tamamlandı! Odaklanmaya devam et.';ov.classList.add('open');if(document.documentElement.requestFullscreen)try{document.documentElement.requestFullscreen();}catch(_){}clearInterval(focusTimerInt);focusTimerInt=setInterval(()=>{const pt=document.getElementById('pomoDisplay')||document.getElementById('pomoTime');if(pt)document.getElementById('focusTimerDisplay').textContent=pt.textContent;},300);};window.closeFocusMode=function(){const ov=document.getElementById('focusOverlay');if(ov)ov.classList.remove('open');clearInterval(focusTimerInt);if(document.fullscreenElement&&document.exitFullscreen)try{document.exitFullscreen();}catch(_){}};window.addDailyQuestion=function(e){e.preventDefault();const s=cur();if(!s)return;s.dailyQuestions=s.dailyQuestions||[];const lesson=document.getElementById('dqLesson').value.trim();const d=+document.getElementById('dqDogru').value||0;const y=+document.getElementById('dqYanlis').value||0;const b=+document.getElementById('dqBos').value||0;const net=+(d-y/4).toFixed(2);s.dailyQuestions.unshift({lesson,d,y,b,net,date:new Date().toLocaleDateString('tr-TR')});e.target.reset();save();renderDailyQuestions();};window.delDailyQuestion=function(idx){const s=cur();if(!s||!s.dailyQuestions)return;s.dailyQuestions.splice(idx,1);save();renderDailyQuestions();};function renderDailyQuestions(){const list=document.getElementById('dqList'),totEl=document.getElementById('dqNetTotal');if(!list||!totEl)return;const s=cur();const arr=(s&&s.dailyQuestions)||[];const totalNet=arr.reduce((sum,x)=>sum+(+x.net||0),0);totEl.textContent='Toplam Net: '+totalNet.toFixed(2);const todayStr=new Date().toLocaleDateString('tr-TR');const todaySolved=arr.filter(x=>x.date===todayStr).reduce((sum,x)=>sum+(+x.d||0)+(+x.y||0)+(+x.b||0),0);const goal=(s&&s.dailyQuestionGoal)||100;const pct=Math.min(100,Math.round((todaySolved/goal)*100));const gInp=document.getElementById('dqGoalInput'),gTxt=document.getElementById('dqGoalText'),gBar=document.getElementById('dqGoalBar');if(gInp)gInp.value=goal;if(gTxt)gTxt.textContent=todaySolved+' / '+goal+' Soru (%'+pct+')';if(gBar){gBar.style.width=pct+'%';gBar.style.background=pct>=100?'#10b981':'var(--primary)';}if(!arr.length){list.innerHTML='<p style="font-size:13px;color:var(--muted)">Henüz günlük soru kaydı yok.</p>';return;}list.innerHTML=arr.map((x,i)=>'<div class="list-item" style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid var(--border);border-radius:8px;margin-bottom:6px;font-size:13px"><div><strong>'+escBook(x.lesson)+'</strong> <span style="color:var(--muted)">('+esc(x.date)+')</span> — D:'+x.d+' Y:'+x.y+' B:'+x.b+' • <strong>'+x.net.toFixed(2)+' Net</strong></div><button class="btn-sm" onclick="delDailyQuestion('+i+')" style="color:var(--danger)">Sil</button></div>').join('');}window.setRsvpLevel=function(){const lv=document.getElementById('rsvpLevel').value;const map={Kolay:180,Orta:300,'İleri':450};const sl=document.getElementById('wpmSlider');if(sl){sl.value=map[lv]||300;if(typeof updateWpm==='function')updateWpm(sl.value);}};window.toggleRsvpSpeech=function(){if(!('speechSynthesis' in window)){alert('Tarayıcınız Web Speech API desteklemiyor.');return;}const btn=document.getElementById('rsvpSpeakBtn');if(window.speechSynthesis.speaking){window.speechSynthesis.cancel();if(btn)btn.textContent='Sesli Oku / Durdur';return;}const txt=(document.getElementById('rsvpText')||{}).value||'';if(!txt.trim())return;const u=new SpeechSynthesisUtterance(txt);u.lang='tr-TR';u.onend=()=>{if(btn)btn.textContent='Sesli Oku / Durdur';};if(btn)btn.textContent='⏹ Durdur';window.speechSynthesis.speak(u);};function renderCorpSummary(){const box=document.getElementById('corpSummaryBox');if(!box)return;const total=state.students.length;const risky=state.students.filter(s=>s.risk&&s.risk!=='Normal').length;let nets=[];state.students.forEach(s=>{if(s.exams&&s.exams.length){const last=s.exams[s.exams.length-1];if(last&&typeof last.net==='number')nets.push(last.net);else if(typeof last.total==='number')nets.push(last.total);}});const avgNet=nets.length?(nets.reduce((a,b)=>a+b,0)/nets.length).toFixed(2):'0.00';box.innerHTML='<div class="corp-stat"><div style="font-size:12px;color:var(--muted)">Toplam Öğrenci</div><div style="font-size:22px;font-weight:800">'+total+'</div></div><div class="corp-stat"><div style="font-size:12px;color:var(--muted)">Riskli Öğrenci Sayısı</div><div style="font-size:22px;font-weight:800;color:var(--danger)">'+risky+'</div></div><div class="corp-stat"><div style="font-size:12px;color:var(--muted)">Kurum Ortalama Neti</div><div style="font-size:22px;font-weight:800;color:var(--primary)">'+avgNet+'</div></div>';const c=ensureCorp();const ai=document.getElementById('orgAnnounceInput'),wi=document.getElementById('orgWelcomeInput');if(ai&&document.activeElement!==ai)ai.value=c.announcement||'';if(wi&&document.activeElement!==wi)wi.value=c.welcomeMsg||'';}if(typeof addStudent==='function'){const _origAddSt=addStudent;addStudent=function(e){const ex=(document.getElementById('newStudentExam')||{}).value||'YKS';_origAddSt(e);const last=state.students[state.students.length-1];if(last){last.examType=ex;save();renderAll();}};}if(typeof sendMessage==='function'){const _origSendMsg=sendMessage;sendMessage=function(e){const bulk=document.getElementById('bulkMsgCheck');if(bulk&&bulk.checked&&state.role==='Koç'){e.preventDefault();const inp=document.getElementById('chatInput');const txt=(inp.value||'').trim();if(!txt)return;const tm=new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});state.students.forEach(st=>{st.messages=st.messages||[];st.messages.push({sender:'Koç',text:txt,time:tm,broadcast:true});});inp.value='';bulk.checked=false;save();renderAll();}else _origSendMsg(e);};}if(typeof renderProgram==='function'){const _origRP=renderProgram;renderProgram=function(){_origRP();document.querySelectorAll('#taskList .task-item').forEach(el=>{const idx=Number(el.dataset.idx);el.setAttribute('draggable','true');el.ondragstart=ev=>listDragStart(ev,idx);el.ondragover=ev=>listDragOver(ev);el.ondrop=ev=>listDrop(ev,idx);el.ondragend=ev=>listDragEnd(ev);});};}if(typeof renderAll==='function'){const _origRA=renderAll;renderAll=function(){_origRA();const sel=document.getElementById('studentSelect');if(sel)Array.from(sel.options).forEach(opt=>{const st=state.students.find(x=>x.id===opt.value);if(st&&st.examType&&!opt.textContent.includes('['+st.examType+']'))opt.textContent=st.name+' ['+st.examType+']';});renderTopBanners();renderDailyQuestions();renderCorpSummary();};}renderAll();})();function applyTheme(t){const dark=t==='dark';document.documentElement.setAttribute('data-theme',dark?'dark':'light');const btn=document.getElementById('themeToggle');if(btn)btn.textContent=dark?'☀️':'🌙';}function toggleTheme(){const curTheme=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';try{localStorage.setItem('adimplan_theme',curTheme);}catch(e){}applyTheme(curTheme);}try{applyTheme(localStorage.getItem('adimplan_theme')||'light');}catch(e){applyTheme('light');}function calcTytScore(){const trEl=document.getElementById('tytTr');if(!trEl)return;const clamp=(v,min,max)=>Math.min(max,Math.max(min,isNaN(v)?0:v));const tr=clamp(parseFloat(trEl.value),-10,40);const mat=clamp(parseFloat(document.getElementById('tytMat').value),-10,40);const sos=clamp(parseFloat(document.getElementById('tytSos').value),-5,20);const fen=clamp(parseFloat(document.getElementById('tytFen').value),-5,20);const obpRaw=parseFloat(document.getElementById('tytObp').value);const obp=clamp(isNaN(obpRaw)?50:obpRaw,50,100);const ham=Math.min(500,Math.max(100,100+tr*3.3+mat*3.3+sos*3.4+fen*3.4));const yer=Math.min(560,ham+obp*0.6);document.getElementById('tytHamOut').textContent=ham.toFixed(2);document.getElementById('tytYerOut').textContent=yer.toFixed(2);}function filterTodayPlan(){activeDay=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'][new Date().getDay()];renderProgram();}function switchCalcTab(tab){['tyt','ayt','lgs'].forEach(t=>{const p=document.getElementById('calcPane'+t.charAt(0).toUpperCase()+t.slice(1));const b=document.getElementById('calcTab'+t.charAt(0).toUpperCase()+t.slice(1));if(p)p.style.display=(t===tab?'block':'none');if(b)b.classList.toggle('active',t===tab);});if(tab==='ayt')calcAytScore();if(tab==='lgs')calcLgsScore();}function calcAytScore(){const trEl=document.getElementById('aytTrack');if(!trEl)return;const clamp=(v,min,max)=>Math.min(max,Math.max(min,isNaN(v)?0:v));const track=trEl.value;const tyt=clamp(parseFloat(document.getElementById('aytTytHam').value),100,500);const mat=clamp(parseFloat(document.getElementById('aytMat').value),-10,40);const fen=clamp(parseFloat(document.getElementById('aytFen').value),-10,40);const edeb=clamp(parseFloat(document.getElementById('aytEdeb').value),-10,40);const sos2=clamp(parseFloat(document.getElementById('aytSos2').value),-10,40);const obp=clamp(parseFloat(document.getElementById('aytObp').value),50,100);let aytPart=100;if(track==='SAY')aytPart=100+mat*5+fen*5;else if(track==='EA')aytPart=100+mat*5+edeb*5;else aytPart=100+edeb*5+sos2*5;const ham=Math.min(500,Math.max(100,tyt*0.4+aytPart*0.6));const yer=Math.min(560,ham+obp*0.6);const lbl=track==='SOZ'?'SÖZ':track;document.getElementById('aytHamLabel').textContent='AYT ('+lbl+') Ham Puanı';document.getElementById('aytYerLabel').textContent='AYT ('+lbl+') Yerleştirme';document.getElementById('aytHamOut').textContent=ham.toFixed(2);document.getElementById('aytYerOut').textContent=yer.toFixed(2);}function calcLgsScore(){const trEl=document.getElementById('lgsTr');if(!trEl)return;const clamp=(v,min,max)=>Math.min(max,Math.max(min,isNaN(v)?0:v));const tr=clamp(parseFloat(trEl.value),-7,20);const mat=clamp(parseFloat(document.getElementById('lgsMat').value),-7,20);const fen=clamp(parseFloat(document.getElementById('lgsFen').value),-7,20);const ink=clamp(parseFloat(document.getElementById('lgsInk').value),-4,10);const din=clamp(parseFloat(document.getElementById('lgsDin').value),-4,10);const ing=clamp(parseFloat(document.getElementById('lgsIng').value),-4,10);const net=tr+mat+fen+ink+din+ing;const score=Math.min(500,Math.max(100,100+(tr*4+mat*4+fen*4+ink+din+ing)*(400/270)));document.getElementById('lgsScoreOut').textContent=score.toFixed(2);document.getElementById('lgsNetOut').textContent=net.toFixed(2);}calcTytScore();function toggleToolsMenu(e){if(e)e.stopPropagation();const dd=document.getElementById('toolsDropdown');const btn=document.getElementById('toolsMenuBtn');if(!dd)return;const open=dd.classList.toggle('open');if(btn)btn.setAttribute('aria-expanded',open?'true':'false');}function closeToolsMenu(){const dd=document.getElementById('toolsDropdown');const btn=document.getElementById('toolsMenuBtn');if(dd)dd.classList.remove('open');if(btn)btn.setAttribute('aria-expanded','false');}document.addEventListener('click',function(e){const wrap=document.getElementById('toolsMenuWrap');if(wrap&&!wrap.contains(e.target))closeToolsMenu();});document.addEventListener('keydown',function(e){if(e.key==='Escape')closeToolsMenu();});function loadSupabaseLib(){if(window.supabase)return Promise.resolve();return new Promise((resolve,reject)=>{const el=document.createElement('script');el.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';el.onload=()=>resolve();el.onerror=()=>{el.remove();reject(new Error('supabase-js yüklenemedi'));};document.head.appendChild(el);});}let supaAuthClient=null;/* Oturum her zaman uygulamanın kendi projesinden okunur ve yalnızca oraya gönderilir. */function appSupaCfg(){const c=window.ADIMPLAN_CONFIG||{};return{url:c.supabaseUrl||'',key:c.supabaseAnonKey||''};}function cloudError(message){const e=new Error(message);e.cloud=true;return e;}async function cloudRpc(name,args){if(localStorage.getItem('ivme_demo')==='true')throw cloudError('Demo modunda bulut yedeği kullanılamaz.');const cfg=appSupaCfg();const token=await getAccessToken();if(!token)throw cloudError('Bulut yedeği için hesabınızla giriş yapın.');const res=await fetch(cfg.url+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:cfg.key,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(args)});if(!res.ok){const text=await res.text();if(text.includes('not_allowed'))throw cloudError('Yedekleme yalnızca kuruma bağlı koç ve kurum sahipleri içindir. Bağlıysanız bu anahtar başka bir hesaba ait olabilir.');if(text.includes('too_many_snapshots'))throw cloudError('En fazla 5 farklı yedek anahtarı kullanabilirsiniz. Önceki anahtarınızı girin.');return new Response(text,{status:res.status});}return res;}async function getAccessToken(){const cfg=appSupaCfg();if(!cfg.url||!cfg.key)return'';try{await loadSupabaseLib();if(!supaAuthClient)supaAuthClient=window.supabase.createClient(cfg.url,cfg.key);const res=await supaAuthClient.auth.getSession();return(res.data&&res.data.session&&res.data.session.access_token)||'';}catch(e){return'';}}async function sendParentEmail(){const reportText=(document.getElementById('parentReport')?.value||'').trim();const email=(document.getElementById('parentEmailInput')?.value||'').trim();const statusEl=document.getElementById('copyStatus');const sel=document.getElementById('studentSelect');const studentName = (cur() && cur().name) || 'Öğrenci';const apiUrl=typeof window.adimplanApiBase==='function'?window.adimplanApiBase():'';if(!reportText){if(statusEl){statusEl.style.color='var(--danger)';statusEl.textContent='Gönderilecek veli raporu metni boş.';}return;}if(apiUrl){if(!email){if(statusEl){statusEl.style.color='var(--danger)';statusEl.textContent='Canlı API gönderimi için lütfen veli e-posta adresini girin.';}document.getElementById('parentEmailInput')?.focus();return;}const btn=document.getElementById('sendParentEmailBtn');if(btn)btn.disabled=true;if(statusEl){statusEl.style.color='var(--muted)';statusEl.textContent='Veli e-postası gönderiliyor...';}try{const headers={'Content-Type':'application/json'};const token=await getAccessToken();if(token)headers.Authorization='Bearer '+token;const res=await fetch(apiUrl+'/api/notify/parent-email',{method:'POST',headers,body:JSON.stringify({parent_email:email,student_name:studentName,report_text:reportText})});const data=await res.json().catch(()=>({}));if(!res.ok)throw new Error(typeof data.detail==='string' ? data.detail : 'HTTP '+res.status);if(statusEl){statusEl.style.color='var(--success)';statusEl.textContent=data.status==='dry_run'?'Test modu (dry_run): E-posta hazırlandı ('+email+').':'Veli e-postası gönderildi: '+email;}}catch(err){if(statusEl){statusEl.style.color='var(--danger)';statusEl.textContent='E-posta gönderilemedi: '+(err.message||err);}}finally{if(btn)btn.disabled=false;}}else{const subject=encodeURIComponent(studentName+' - Veli Raporu');const body=encodeURIComponent(reportText);window.location.href='mailto:'+encodeURIComponent(email)+'?subject='+subject+'&body='+body;if(statusEl){statusEl.style.color='var(--success)';statusEl.textContent='E-posta uygulaması hazır rapor metniyle açıldı.';}}}function renderCopyScheduleControl(){const wrap=document.getElementById('copyScheduleWrap');const sel=document.getElementById('copyTargetStudentSelect');if(!wrap||!sel)return;if(state.role!=='Koç'){wrap.style.display='none';return;}wrap.style.display='inline-flex';const curId=String(state.activeId);const others=(state.students||[]).filter(st=>String(st.id)!==curId);const prev=sel.value;if(!others.length){sel.innerHTML='<option value="">Hedef yok</option>';sel.disabled=true;}else{sel.disabled=false;sel.innerHTML=others.map(st=>`<option value="${st.id}">${esc(st.name)}</option>`).join('');if(prev&&others.some(st=>String(st.id)===String(prev)))sel.value=prev;}}window.copyScheduleToStudent=function(){if(state.role!=='Koç')return;const s=cur();if(!s||!s.tasks||!s.tasks.length){alert('Önce kopyalanacak haftalık görev ekleyin.');return;}const sel=document.getElementById('copyTargetStudentSelect');const targetId=sel?sel.value:'';const target=(state.students||[]).find(st=>String(st.id)===String(targetId));if(!target){alert('Lütfen hedef öğrenci seçin.');return;}target.tasks=JSON.parse(JSON.stringify(s.tasks));save();renderAll();alert(`${s.name} haftalık programı ${target.name} adlı öğrenciye kopyalandı!`);};function getCurriculumTopics(){const s=typeof cur==='function'?cur():null;if(!s)return [];if(typeof ensureCurriculum==='function')ensureCurriculum(s);return s.curriculum||[];}const TOPIC_STATUSES=['Başlanmadı','Çalışılıyor','Pekiştiriliyor','Tamamlandı','Tekrar Gerekli'];const TOPIC_STATUS_COLORS={'Başlanmadı':'var(--muted)','Çalışılıyor':'#2563eb','Pekiştiriliyor':'#7c3aed','Tamamlandı':'#16a34a','Tekrar Gerekli':'#d97706'};function getTopicStatus(t){if(t&&TOPIC_STATUSES.includes(t.status))return t.status;return (t&&t.done)?'Tamamlandı':'Başlanmadı';}window.setCurriculumTopicStatus=function(id,status){const list=getCurriculumTopics();const item=list.find(x=>String(x.id)===String(id));if(item&&TOPIC_STATUSES.includes(status)){item.status=status;item.done=(status==='Tamamlandı');save();window.renderCurriculum();}};window.toggleCurriculumTopic=function(id){const list=getCurriculumTopics();const item=list.find(x=>String(x.id)===String(id));if(item){const next=getTopicStatus(item)==='Tamamlandı'?'Başlanmadı':'Tamamlandı';item.status=next;item.done=(next==='Tamamlandı');save();window.renderCurriculum();}};function renderLeitnerReasonSummary(){const el=document.getElementById('leitnerReasonSummary');if(!el)return;const s=cur();const cards=(s&&s.cards)||[];const reasons=[{k:'Bilgi Eksikliği',c:'#ef4444'},{k:'Dikkat Hatası',c:'#f59e0b'},{k:'Süre Yetmemesi',c:'#3b82f6'},{k:'Soru Kökü Hatası',c:'#8b5cf6'}];const tagged=cards.filter(c=>c.reason&&reasons.some(r=>r.k===c.reason));if(!(tagged.length>0)){el.innerHTML='<div style="font-size:12px;color:var(--muted);padding:6px 10px;border:1px dashed var(--border);border-radius:8px">Hata kökü dağılımı için neden etiketli yanlış kartı ekleyin.</div>';return;}const total=tagged.length;const bars=reasons.map(r=>{const cnt=tagged.filter(c=>c.reason===r.k).length;const pct=Math.round((cnt/total)*100);return {k:r.k,c:r.c,cnt,pct};});el.innerHTML=`<div style="padding:8px 10px;border:1px solid var(--border);border-radius:10px;background:var(--card)"><div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:600;margin-bottom:6px"><span>Hata Nedeni Dağılımı</span><span style="color:var(--muted)">${total} etiketli kart</span></div><div style="display:flex;height:8px;border-radius:999px;overflow:hidden;background:var(--border);margin-bottom:8px">${bars.filter(b=>b.cnt>0).map(b=>`<div style="width:${b.pct}%;background:${b.c}" title="${b.k}: %${b.pct}"></div>`).join('')}</div><div style="display:flex;gap:8px;flex-wrap:wrap;font-size:11px">${bars.map(b=>`<span style="display:inline-flex;align-items:center;gap:4px"><span style="width:8px;height:8px;border-radius:50%;background:${b.c};display:inline-block"></span>${b.k}: <strong>%${b.pct}</strong> (${b.cnt})</span>`).join('')}</div></div>`;}function renderCoachCaseNotes(){const card=document.getElementById('coachCaseNotesCard');const list=document.getElementById('coachCaseNotesList');if(!card||!list)return;if(state.role!=='Koç'){card.style.display='none';return;}card.style.display='block';const s=cur();if(!s)return;if(!Array.isArray(s.coachNotes))s.coachNotes=[];if(!s.coachNotes.length){list.innerHTML='<div style="font-size:12px;color:var(--muted)">Henüz bu öğrenci için koç özel notu eklenmemiş.</div>';return;}const escHtml=t=>String(t||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');list.innerHTML=s.coachNotes.map(n=>`<div style="padding:8px 10px;border:1px solid var(--border);border-radius:8px;margin-bottom:8px;background:var(--card)"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px"><span class="badge">${escHtml(n.category)}</span><span style="font-size:11px;color:var(--muted)">${escHtml(n.date)} <button type="button" class="btn-sm" onclick="deleteCoachNote(${n.id})" style="margin-left:6px;padding:2px 6px">Sil</button></span></div><div style="font-size:13px;line-height:1.45">${escHtml(n.text)}</div></div>`).join('');}window.addCoachNote=function(e){e.preventDefault();if(state.role!=='Koç')return;const s=cur();if(!s)return;if(!Array.isArray(s.coachNotes))s.coachNotes=[];const cat=document.getElementById('coachNoteCategory')?.value||'Rehberlik';const inp=document.getElementById('coachNoteText');const text=(inp?.value||'').trim();if(!text)return;const now=new Date().toLocaleString('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});s.coachNotes.unshift({id:Date.now(),category:cat,text,date:now});if(inp)inp.value='';save();renderCoachCaseNotes();};window.deleteCoachNote=function(id){if(state.role!=='Koç')return;const s=cur();if(!s||!Array.isArray(s.coachNotes))return;s.coachNotes=s.coachNotes.filter(n=>n.id!==id);save();renderCoachCaseNotes();};const _origRenderLeitner2=renderLeitner;renderLeitner=function(){_origRenderLeitner2();renderLeitnerReasonSummary();};const _origRenderAll3=renderAll;renderAll=function(){_origRenderAll3();renderCopyScheduleControl();renderCoachCaseNotes();if(window.renderCurriculum)window.renderCurriculum();};window.setDailyQuestionGoal=function(v){const s=cur();if(!s)return;s.dailyQuestionGoal=Math.max(1,parseInt(v,10)||100);save();renderDailyQuestions();};const CMD_PALETTE_ITEMS=[{label:'Haftalık Program (Sekme 1)',run:()=>switchTab(0)},{label:'Deneme & Isı Haritası (Sekme 2)',run:()=>switchTab(1)},{label:'Yanlış Kasası / Leitner (Sekme 3)',run:()=>switchTab(2)},{label:'Pomodoro & Hızlı Okuma (Sekme 4)',run:()=>switchTab(3)},{label:'Veli Raporu & Mesajlar (Sekme 5)',run:()=>switchTab(4)},{label:'Kurumsal & Optik CSV (Sekme 6)',run:()=>switchTab(5)},{label:'Günlük Soru Hedefi Ayarla',run:()=>{switchTab(0);const el=document.getElementById('dqGoalInput');if(el){el.focus();el.select();}}},{label:'Gece / Gündüz Modu Değiştir',run:()=>toggleTheme()},{label:'Yeni Öğrenci Ekle',run:()=>openStudentModal()},{label:'Yedekle (JSON İndir)',run:()=>exportBackup()},{label:'Rehber / Başlangıç Turu',run:()=>openOnboardingModal()},{label:'Geri Bildirim Gönder',run:()=>openFeedbackModal()}];let cmdFiltered=[];window.openCmdPalette=function(){const m=document.getElementById('cmdPaletteModal'),inp=document.getElementById('cmdPaletteInput');if(!m)return;m.style.display='flex';if(inp){inp.value='';setTimeout(()=>inp.focus(),10);}filterCmdPalette();};window.closeCmdPalette=function(){const m=document.getElementById('cmdPaletteModal');if(m)m.style.display='none';};window.filterCmdPalette=function(){const inp=document.getElementById('cmdPaletteInput'),list=document.getElementById('cmdPaletteList');if(!list)return;const q=(inp?inp.value:'').toLowerCase().trim();cmdFiltered=CMD_PALETTE_ITEMS.filter(x=>!q||x.label.toLowerCase().includes(q));if(!cmdFiltered.length){list.innerHTML='<div style="padding:12px;font-size:13px;color:var(--muted);text-align:center">Eşleşen komut bulunamadı.</div>';return;}list.innerHTML=cmdFiltered.map((x,i)=>'<button type="button" onclick="runCmdPaletteItem('+i+')" style="display:flex;width:100%;text-align:left;padding:10px 12px;border:none;background:transparent;color:var(--text);font-size:13px;border-radius:8px;cursor:pointer" onmouseover="this.style.background=\'var(--bg)\'" onmouseout="this.style.background=\'transparent\'">'+x.label+'</button>').join('');};window.runCmdPaletteItem=function(i){const item=cmdFiltered[i];closeCmdPalette();if(item&&typeof item.run==='function')item.run();};document.addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==='k'){e.preventDefault();const m=document.getElementById('cmdPaletteModal');if(m&&m.style.display==='flex')closeCmdPalette();else openCmdPalette();}else if(e.key==='Escape'){const m=document.getElementById('cmdPaletteModal');if(m&&m.style.display==='flex')closeCmdPalette();}});renderAll();
