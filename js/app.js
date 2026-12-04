/* ===== Lưu trữ ===== */
const store={get(k,d){try{const v=localStorage.getItem('jqz_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('jqz_'+k,JSON.stringify(v))}catch(e){}}};
let cfg=Object.assign({topic:'all',level:0,count:10,mode:'practice',sel:[]},store.get('cfg',{}));
cfg.sel=(cfg.sel||[]).filter(id=>LES[id]);
let stats=store.get('stats',{});   // id -> {a: số lần làm, c: số lần đúng, last: true|false}
let hist=store.get('hist',[]);     // [{d, topic, mode, n, c, sec}]
let marks=store.get('marks',{});   // card id -> 'ok' | 'review'

const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>');
const blocks=arr=>arr.map(b=>typeof b==='string'?`<p>${fmt(b)}</p>`
  :b.ul?`<ul>${b.ul.map(x=>`<li>${fmt(x)}</li>`).join('')}</ul>`
  :b.code?`<pre>${esc(b.code)}</pre>`
  :b.warn?`<div class="warn"><div class="label">Bẫy hay gặp</div><ul>${b.warn.map(x=>`<li>${fmt(x)}</li>`).join('')}</ul></div>`:'').join('');
let lessonRead=store.get('read',{});
const lesStats=id=>{let a=0,c=0;Q.forEach(q=>{if(q.les===id&&stats[q.id]){a+=stats[q.id].a;c+=stats[q.id].c}});return {a,c}};
/* Hộp "kiến thức còn thiếu" cho một câu hỏi */
const gapBox=(q,title='Kiến thức còn thiếu')=>{const l=LES[q.les],s=secOf(q.les,q.sec);return `<div class="gap">
  <div class="eyebrow">${title}</div>
  <div class="gh">${esc(s.h)} <span>· ${esc(l.title)}</span></div>
  ${figFor(q.les,q.sec)}
  ${blocks(s.b)}
  <div><button class="btn" data-go="${q.les}#${q.sec}">Mở bài “${esc(l.title)}”</button></div></div>`};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const TOPIC={all:'Tất cả',java:'Java Core',spring:'Spring Boot',weak:'Câu đã sai'};
const chip=t=>`<span class="chip ${t}">${t==='java'?'Java':'Spring'}</span>`;
const lvl=n=>`<span class="lv" title="${['','Cơ bản','Trung cấp','Nâng cao'][n]}">${[1,2,3].map(i=>`<span class="${i<=n?'on':''}"></span>`).join('')}</span>`;
const mmss=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
const weakIds=()=>Q.filter(q=>stats[q.id]&&stats[q.id].last===false);

/* ===== Tabs ===== */
const views=['learn','lesson','setup','quiz','result','cards','progress'];
let quizView='setup', tab='learn', openLes=null;
function show(v){views.forEach(x=>$('#v-'+x).hidden=x!==v)}
function navSel(t){tab=t;document.querySelectorAll('nav.tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===t))}
function setTab(t){
  navSel(t);
  if(t==='learn'){ if(openLes){show('lesson');renderLesson()} else {show('learn');renderLearn()} }
  else if(t==='quiz'){show(quizView); if(quizView==='setup')renderSetup()}
  else if(t==='cards'){show('cards');renderCard()}
  else {show('progress');renderProgress()}
}
document.querySelectorAll('nav.tabs button').forEach(b=>b.onclick=()=>{if(b.dataset.tab==='learn'&&tab==='learn')openLes=null;setTab(b.dataset.tab)});
/* Mọi nút data-go="bài#mục" mở bài học và cuộn tới mục */
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(!g)return;const [l,s]=g.dataset.go.split('#');openLesson(l,s)});

/* ===== Kiến thức ===== */
function openLesson(id,sec){
  openLes=id; setTab('learn');
  if(sec){const el=document.getElementById(`sec-${id}-${sec}`);if(el){el.open=true;el.scrollIntoView({block:'start'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}}
  else window.scrollTo({top:0});
}
let secDone=store.get('secDone',{});   // 'bài#mục' -> true khi đã bấm "Đã hiểu"
let learnSel=store.get('learnSel','all'), learnMode=store.get('learnMode','lessons'), hideAns=store.get('hideAns',false);
if(learnSel!=='all'&&!GRP[learnSel])learnSel='all';
const accOf=qs=>{let a=0,c=0;qs.forEach(q=>{if(stats[q.id]){a+=stats[q.id].a;c+=stats[q.id].c}});return a?Math.round(c/a*100):null};
/* Thẻ câu hỏi: đáp án hiện sẵn (hoặc che để tự kiểm tra), giải thích mở khi cần */
function qCard(q,i){
  const st=stats[q.id], pill=!st?'<span class="pill">Chưa làm</span>':st.last?'<span class="pill ok">Lần trước đúng</span>':'<span class="pill no">Lần trước sai</span>';
  return `<article class="qc${q.code?' wide':''}">
    <div class="qc-meta"><span class="num">#${i+1}</span>${lvl(q.lv)}<span>${esc(q.tag)}</span><span class="spacer"></span>${pill}</div>
    <div class="qc-q">${fmt(q.q)}</div>
    ${q.code?`<pre>${esc(q.code)}</pre>`:''}
    <button class="qc-ans${hideAns?' hid':''}" type="button"><span class="k">Đáp án</span><span class="t">${fmt(q.o[q.a])}</span></button>
    <details><summary>Giải thích</summary><p>${fmt(q.e)}</p></details>
  </article>`;
}
const hideBtn=()=>`<button class="btn" id="hide-ans" aria-pressed="${hideAns}">${hideAns?'Hiện tất cả đáp án':'Che đáp án để tự kiểm tra'}</button>`;
document.addEventListener('click',e=>{
  const a=e.target.closest('.qc-ans.hid'); if(a){a.classList.remove('hid');return}
  if(e.target.closest('#hide-ans')){hideAns=!hideAns;store.set('hideAns',hideAns);tab==='learn'&&(openLes?renderLesson():renderLearn())}
});
function renderLearn(){
  const nav=`<button data-grp="all" aria-current="${learnSel==='all'}"><span>Tất cả nhóm</span><span class="n">${Q.length}</span></button>`+
    ['java','spring'].map(t=>`<div class="gt ${t}">${t==='java'?'Java Core':'Spring Boot'}</div>`+GROUPS.filter(g=>g.t===t).map(g=>
      `<button data-grp="${g.id}" aria-current="${learnSel===g.id}"><span><span class="mt ${t}">${t==='java'?'J':'S'}</span>${esc(g.name)}</span><span class="n">${Q.filter(q=>g.les.includes(q.les)).length}</span></button>`).join('')).join('');
  let main;
  if(learnSel==='all'){
    const nRead=LESSONS.filter(l=>lessonRead[l.id]).length;
    main=`<div class="stack" style="gap:6px"><h2>Chọn một nhóm để ôn</h2>
        <p class="hint" style="margin:0">Đã đọc ${nRead}/${LESSONS.length} bài. Mỗi nhóm gồm vài bài học; trong nhóm có thể xem theo bài hoặc xem toàn bộ câu hỏi.</p></div>
      ${['java','spring'].map(t=>`<div class="stack" style="gap:10px"><div class="row">${chip(t)}<h3>${t==='java'?'Java Core':'Spring Boot'}</h3><span class="hint">${Q.filter(q=>q.t===t).length} câu</span></div>
        <div class="gcards">${GROUPS.filter(g=>g.t===t).map(g=>{const qs=Q.filter(q=>g.les.includes(q.les)),rd=g.les.filter(id=>lessonRead[id]).length,acc=accOf(qs);
          return `<button class="gcard" data-grp="${g.id}"><span class="gn">${esc(g.name)}</span>
            <span class="gs">${g.les.length} bài · ${qs.length} câu${acc!==null?` · ${acc}% đúng`:''}</span>
            <ul>${g.les.map(id=>`<li>${esc(LES[id].title)}</li>`).join('')}</ul>
            <div class="mini" title="Đã đọc ${rd}/${g.les.length} bài"><div style="width:${rd/g.les.length*100}%"></div></div></button>`}).join('')}</div></div>`).join('')}`;
  } else {
    const g=GRP[learnSel], qs=Q.filter(q=>g.les.includes(q.les)), rd=g.les.filter(id=>lessonRead[id]).length, acc=accOf(qs), done=qs.filter(q=>stats[q.id]).length;
    const lessonsView=`<div class="lgroup">${g.les.map(id=>{const l=LES[id],n=Q.filter(q=>q.les===id).length,a=accOf(Q.filter(q=>q.les===id));
      return `<button class="lrow" data-open="${id}"><span><span class="lt">${esc(l.title)}</span><span class="li">${esc(l.intro)}</span></span>
        <span class="lm">${lessonRead[id]?'<span class="rd">Đã đọc</span>':'<span>Chưa đọc</span>'}<span>${n} câu${a!==null?` · ${a}% đúng`:''}</span></span></button>`}).join('')}</div>`;
    let k=0;
    const questionsView=`<div class="row"><span class="hint">Đáp án hiện sẵn trên nền xanh. Muốn tự kiểm tra thì che đáp án đi.</span><span class="spacer"></span>${hideBtn()}</div>
      ${g.les.map(id=>`<div class="stack" style="gap:8px"><div class="ghead"><h3>${esc(LES[id].title)}</h3><button class="linkbtn" data-open="${id}">Đọc bài</button></div>
        <div class="qgrid">${Q.filter(q=>q.les===id).map(q=>qCard(q,k++)).join('')}</div></div>`).join('')}`;
    main=`<div class="panel stack" style="gap:14px">
        <div class="row">${chip(g.t)}<h2>${esc(g.name)}</h2></div>
        <div class="stats">
          <div class="stat"><b>${g.les.length}</b><span>bài học</span></div>
          <div class="stat"><b>${qs.length}</b><span>câu trắc nghiệm</span></div>
          <div class="stat"><b>${rd}/${g.les.length}</b><span>bài đã đọc</span></div>
          <div class="stat"><b>${done}/${qs.length}</b><span>câu đã làm</span></div>
          <div class="stat"><b>${acc!==null?acc+'%':'–'}</b><span>tỉ lệ đúng</span></div>
        </div>
        <div class="row"><button class="btn primary" id="g-quiz">Làm ${qs.length} câu của nhóm</button></div>
      </div>
      <div class="seg" id="g-mode"><button data-m="lessons" aria-pressed="${learnMode==='lessons'}">Bài học (${g.les.length})</button><button data-m="questions" aria-pressed="${learnMode==='questions'}">Câu hỏi (${qs.length})</button></div>
      ${learnMode==='questions'?questionsView:lessonsView}`;
  }
  $('#v-learn').innerHTML=`<div class="learn-grid"><nav class="gnav" aria-label="Nhóm kiến thức">${nav}</nav><div class="stack" style="min-width:0">${main}</div></div>`;
  $('#v-learn').querySelectorAll('[data-grp]').forEach(b=>b.onclick=()=>{learnSel=b.dataset.grp;store.set('learnSel',learnSel);renderLearn();
    if(b.classList.contains('gcard')||window.innerWidth>720)window.scrollTo({top:0})});
  $('#v-learn').querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openLesson(b.dataset.open));
  if(window.innerWidth<=720){const cur=$('.gnav [aria-current="true"]');const nv=$('.gnav');if(cur&&nv)nv.scrollLeft=cur.offsetLeft-16}
  $('#v-learn').querySelectorAll('#g-mode button').forEach(b=>b.onclick=()=>{learnMode=b.dataset.m;store.set('learnMode',learnMode);renderLearn()});
  const gq=$('#g-quiz'); if(gq)gq.onclick=()=>{const g=GRP[learnSel];startQuiz(shuffle(Q.filter(q=>g.les.includes(q.les))),g.name,'practice')};
}
function renderLesson(){
  const l=LES[openLes], qs=Q.filter(q=>q.les===l.id), i=LESSONS.indexOf(l), st=lesStats(l.id);
  const prev=LESSONS[i-1], nxt=LESSONS[i+1], inQuiz=quizView==='quiz'||quizView==='result';
  $('#v-lesson').innerHTML=`
    <div class="lnav" id="lnav">
      <div class="row lnav-top"><button class="btn ghost" id="l-back" title="Về nhóm ${esc(GRP[l.grp].name)}">←</button>
        <span class="lnav-title">${esc(l.title)}</span><span class="spacer"></span>
        ${inQuiz?`<button class="btn" id="l-toquiz">Về bài làm</button>`:''}<span class="hint" id="l-prog-n"></span></div>
      <div class="lnav-chips" id="lnav-chips">${l.secs.map((s,k)=>`<button data-jump="${s.id}" class="${secDone[l.id+'#'+s.id]?'done':''}"><span class="n">${secDone[l.id+'#'+s.id]?'✓':k+1}</span>${esc(s.h)}</button>`).join('')}<button data-jump="qs"><span class="n">?</span>Câu hỏi</button></div>
      <div class="mini"><div id="l-prog-b"></div></div>
    </div>
    <article class="panel lesson">
      <div class="qmeta">${chip(l.t)}<span>${esc(GRP[l.grp].name)}</span><span>· ${qs.length} câu trắc nghiệm</span>${st.a?`<span>· ${Math.round(st.c/st.a*100)}% đúng</span>`:''}</div>
      <div class="stack" style="gap:6px"><h2 style="font-size:1.45rem">${esc(l.title)}</h2><p class="intro">${esc(l.intro)}</p></div>
      <div class="lprog">
        <div class="row"><span class="hint" id="l-prog-t"></span><span class="spacer"></span>
          <button class="linkbtn" id="l-open-all">Mở tất cả</button><button class="linkbtn" id="l-close-all">Thu gọn tất cả</button></div>
      </div>
      <div>${l.secs.map((s,k)=>{const key=l.id+'#'+s.id, done=!!secDone[key], last=k===l.secs.length-1;
        // Chỉ mở mục chưa hiểu đầu tiên để đọc từng phần một
        const first=l.secs.find(x=>!secDone[l.id+'#'+x.id]);
        return `<details class="lsec${done?' done':''}" id="sec-${l.id}-${s.id}" data-k="${key}" ${first===s?'open':''}>
          <summary><span class="sn">${done?'✓':k+1}</span><span class="st">${esc(s.h)}</span><span class="sd">${done?'Đã hiểu':''}</span><span class="chev" aria-hidden="true"></span></summary>
          <div class="lbody">${analogy(secVD(l.id,s.id))}${figFor(l.id,s.id)}${blocks(s.b)}
            <div class="row lend"><button class="btn ${done?'':'primary'} sec-done" data-k="${key}">${done?'Bỏ đánh dấu đã hiểu':last?'Đã hiểu, đóng lại':'Đã hiểu, đóng lại và mở mục sau'}</button></div>
          </div></details>`}).join('')}
        <details class="lsec" id="sec-${l.id}-qs">
          <summary><span class="sn">?</span><span class="st">Tổng hợp câu hỏi của bài (${qs.length})</span><span class="sd"></span><span class="chev" aria-hidden="true"></span></summary>
          <div class="lbody">
            <div class="row"><span class="hint">Ôn nhanh trước buổi phỏng vấn: đáp án nằm trên nền xanh.</span><span class="spacer"></span>${hideBtn()}</div>
            <div class="qgrid">${qs.map((q,i)=>qCard(q,i)).join('')}</div>
          </div></details>
      </div>
      <div class="row" style="border-top:1px solid var(--line);padding-top:16px">
        <button class="btn" id="l-read">${lessonRead[l.id]?'Đã đọc ✓':'Đánh dấu đã đọc'}</button><span class="spacer"></span>
        <button class="btn primary" id="l-quiz">Làm ${qs.length} câu về bài này</button></div>
    </article>
    <div class="row">${prev?`<button class="btn" id="l-prev">← ${esc(prev.title)}</button>`:''}<span class="spacer"></span>${nxt?`<button class="btn" id="l-next">${esc(nxt.title)} →</button>`:''}</div>`;
  $('#l-back').onclick=()=>{learnSel=l.grp;store.set('learnSel',learnSel);openLes=null;setTab('learn');window.scrollTo({top:0})};
  const tq=$('#l-toquiz'); if(tq)tq.onclick=()=>setTab('quiz');
  $('#v-lesson').querySelectorAll('[data-sec]').forEach(b=>b.onclick=()=>{const el=document.getElementById(`sec-${l.id}-${b.dataset.sec}`);el.open=true;el.scrollIntoView({behavior:'smooth',block:'start'})});
  const secs=[...$('#v-lesson').querySelectorAll('details.lsec[data-k]')];
  const updProg=()=>{const n=l.secs.filter(s=>secDone[l.id+'#'+s.id]).length;
    $('#l-prog-t').textContent=`Đã hiểu ${n}/${l.secs.length} mục`;$('#l-prog-n').textContent=`${n}/${l.secs.length}`;$('#l-prog-b').style.width=(n/l.secs.length*100)+'%';
    l.secs.forEach((s,k)=>{const c=$(`#lnav-chips [data-jump="${s.id}"]`),d=!!secDone[l.id+'#'+s.id];c.classList.toggle('done',d);c.querySelector('.n').textContent=d?'✓':k+1});
    if(n===l.secs.length&&!lessonRead[l.id]){lessonRead[l.id]=true;store.set('read',lessonRead);$('#l-read').textContent='Đã đọc ✓'}};
  updProg();
  const allSecs=[...$('#v-lesson').querySelectorAll('details.lsec')];
  document.documentElement.style.setProperty('--lnav-h',$('#lnav').offsetHeight+'px');
  $('#lnav-chips').querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{
    const el=document.getElementById(`sec-${l.id}-${b.dataset.jump}`);
    allSecs.forEach(d=>d.open=d===el);
    el.scrollIntoView({behavior:'smooth',block:'start'});
  });
  $('#l-open-all').onclick=()=>secs.forEach(d=>d.open=true);
  $('#l-close-all').onclick=()=>{secs.forEach(d=>d.open=false);secs[0]&&secs[0].scrollIntoView({block:'start'})};
  $('#v-lesson').querySelectorAll('.sec-done').forEach(b=>b.onclick=()=>{
    const k=b.dataset.k, d=b.closest('details'), idx=secs.indexOf(d), done=!secDone[k], last=idx===secs.length-1;
    if(done)secDone[k]=true; else delete secDone[k];
    store.set('secDone',secDone);
    d.classList.toggle('done',done);
    d.querySelector('.sn').textContent=done?'✓':idx+1;
    d.querySelector('.sd').textContent=done?'Đã hiểu':'';
    b.classList.toggle('primary',!done);
    b.textContent=done?'Bỏ đánh dấu đã hiểu':last?'Đã hiểu, đóng lại':'Đã hiểu, đóng lại và mở mục sau';
    updProg();
    if(done){d.open=false;const nx=secs[idx+1];if(nx){nx.open=true;nx.scrollIntoView({behavior:'smooth',block:'start'})}else d.scrollIntoView({block:'nearest'})}
  });
  $('#l-read').onclick=()=>{lessonRead[l.id]=!lessonRead[l.id];store.set('read',lessonRead);$('#l-read').textContent=lessonRead[l.id]?'Đã đọc ✓':'Đánh dấu đã đọc'};
  $('#l-quiz').onclick=()=>{lessonRead[l.id]=true;store.set('read',lessonRead);startQuiz(shuffle([...qs]),l.title,'practice')};
  if(prev)$('#l-prev').onclick=()=>openLesson(prev.id);
  if(nxt)$('#l-next').onclick=()=>openLesson(nxt.id);
}

/* Khi cuộn: hiện nút "Lên đầu", và trong trang bài học thì tô mục đang đọc trên thanh mục lục */
let scrollTick=false;
window.addEventListener('scroll',()=>{
  if(scrollTick)return; scrollTick=true;
  requestAnimationFrame(()=>{
    scrollTick=false;
    $('#totop').hidden=window.scrollY<600;
    const nav=$('#lnav'); if(!nav||$('#v-lesson').hidden)return;
    const lim=nav.getBoundingClientRect().bottom+24;
    let cur=null; $('#v-lesson').querySelectorAll('details.lsec').forEach(d=>{if(d.getBoundingClientRect().top<=lim)cur=d});
    const id=cur?cur.id.split('-').pop():null;
    nav.querySelectorAll('[data-jump]').forEach(b=>{const on=b.dataset.jump===id;
      if(on&&b.getAttribute('aria-current')!=='true'){const box=$('#lnav-chips');box.scrollLeft=b.offsetLeft-box.offsetLeft-16}
      b.setAttribute('aria-current',on)});
  });
},{passive:true});
$('#totop').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});

/* ===== Setup ===== */
function basePool(){
  let p=cfg.topic==='weak'?weakIds():Q.filter(q=>cfg.topic==='all'||q.t===cfg.topic);
  if(+cfg.level)p=p.filter(q=>q.lv===+cfg.level);
  return p;
}
function pool(){const p=basePool();return cfg.sel.length?p.filter(q=>cfg.sel.includes(q.les)):p}
function cfgLabel(){
  if(!cfg.sel.length)return TOPIC[cfg.topic];
  if(cfg.sel.length===1)return LES[cfg.sel[0]].title;
  const g=GROUPS.find(g=>g.les.length===cfg.sel.length&&g.les.every(id=>cfg.sel.includes(id)));
  return g?g.name:`${cfg.sel.length} bài`;
}
function renderLesPick(){
  const topics=cfg.topic==='java'||cfg.topic==='spring'?[cfg.topic]:['java','spring'];
  const base=basePool(), sel=new Set(cfg.sel);
  $('#les-pick').innerHTML=GROUPS.filter(g=>topics.includes(g.t)).map(g=>{
    const all=g.les.every(id=>sel.has(id));
    return `<div class="lg"><button class="gname" data-g="${g.id}" aria-pressed="${all}">${chip(g.t)}${esc(g.name)}</button>
      <div class="seg">${g.les.map(id=>{const n=base.filter(q=>q.les===id).length;
        return `<button data-l="${id}" aria-pressed="${sel.has(id)}" ${n?'':'disabled'}>${esc(LES[id].title)}<span class="n">${n}</span></button>`}).join('')}</div></div>`}).join('');
}
$('#les-pick').addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b||b.disabled)return;
  const sel=new Set(cfg.sel);
  if(b.dataset.l){sel.has(b.dataset.l)?sel.delete(b.dataset.l):sel.add(b.dataset.l)}
  else if(b.dataset.g){const g=GRP[b.dataset.g];const all=g.les.every(id=>sel.has(id));g.les.forEach(id=>all?sel.delete(id):sel.add(id))}
  cfg.sel=[...sel]; store.set('cfg',cfg); renderSetup();
});
$('#les-clear').onclick=()=>{cfg.sel=[];store.set('cfg',cfg);renderSetup()};
function renderSetup(){
  const w=weakIds().length;
  $('#seg-weak').textContent=`Câu đã sai (${w})`;
  $('#seg-weak').disabled=!w;
  if(cfg.topic==='weak'&&!w)cfg.topic='all';
  document.querySelectorAll('#v-setup .seg[data-k]').forEach(seg=>{
    seg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(cfg[seg.dataset.k])===b.dataset.v));
  });
  renderLesPick();
  const n=pool().length, take=Math.min(n,+cfg.count);
  $('#pool-info').textContent=n?`${take} câu, chọn ngẫu nhiên từ ${n} câu phù hợp`:'Không có câu nào khớp bộ lọc này';
  $('#btn-start').disabled=!n;
  $('#cnt-quiz').textContent=Q.length;
  $('#cnt-cards').textContent=CARDS.length;
}
document.querySelectorAll('#v-setup .seg[data-k]').forEach(seg=>seg.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b||b.disabled)return;
  cfg[seg.dataset.k]=seg.dataset.k==='topic'||seg.dataset.k==='mode'?b.dataset.v:+b.dataset.v;
  if(seg.dataset.k==='topic'&&(b.dataset.v==='java'||b.dataset.v==='spring'))cfg.sel=cfg.sel.filter(id=>LES[id].t===b.dataset.v);
  store.set('cfg',cfg); renderSetup();
}));
$('#btn-start').onclick=()=>startQuiz(shuffle(pool()).slice(0,+cfg.count),cfgLabel());

/* ===== Quiz ===== */
let S=null, tick=null;
function startQuiz(list,label,mode){
  S={items:list.map(q=>({q,ord:shuffle([...q.o.keys()]),pick:null})),i:0,t0:Date.now(),mode:mode||cfg.mode,label:label||TOPIC[cfg.topic]};
  navSel('quiz'); quizView='quiz'; show('quiz'); renderQ(); window.scrollTo({top:0});
  clearInterval(tick); tick=setInterval(()=>{ if(S)$('#q-timer').textContent=mmss(Math.floor((Date.now()-S.t0)/1000)) },1000);
  $('#q-timer').textContent='00:00';
}
function renderQ(){
  const it=S.items[S.i], q=it.q, n=S.items.length, practice=S.mode==='practice';
  const locked=practice&&it.pick!==null;
  $('#q-num').textContent=`Câu ${S.i+1} / ${n}`;
  $('#q-prog').style.width=((S.i+(it.pick!==null?1:0))/n*100)+'%';
  let h=`<div class="qmeta">${chip(q.t)}<span>${esc(q.tag)}</span>${lvl(q.lv)}</div>
    <div class="qtext">${fmt(q.q)}</div>`;
  if(q.code)h+=`<pre>${esc(q.code)}</pre>`;
  h+=`<div class="opts">`+it.ord.map((oi,k)=>{
    let cls='opt';
    if(locked){ if(oi===q.a)cls+=' right'; else if(oi===it.pick)cls+=' wrong'; }
    else if(it.pick===oi)cls+=' sel';
    return `<button class="${cls}" data-oi="${oi}" ${locked?'disabled':''}><span class="k">${k+1}</span><span>${fmt(q.o[oi])}</span></button>`;
  }).join('')+`</div>`;
  if(locked){
    const ok=it.pick===q.a;
    h+=`<div class="explain ${ok?'ok':'no'}"><div class="verdict">${ok?'Chính xác':'Chưa đúng'}</div><p>${fmt(q.e)}</p></div>`;
    h+=analogy(VD[q.id]);
    if(!ok)h+=gapBox(q);
    else h+=figFor(q.les,q.sec)+`<p class="hint" style="margin:0">Đọc thêm: <button class="linkbtn" data-go="${q.les}#${q.sec}">${esc(secOf(q.les,q.sec).h)}</button></p>`;
  }
  $('#q-body').innerHTML=h;
  $('#q-body').querySelectorAll('.opt').forEach(b=>b.onclick=()=>pick(+b.dataset.oi));
  $('#btn-prev').hidden=practice; $('#btn-prev').disabled=S.i===0;
  const last=S.i===n-1;
  $('#btn-next').textContent=last?(practice?'Xem kết quả':'Nộp bài'):'Câu tiếp';
  $('#btn-next').disabled=it.pick===null;
}
function pick(oi){
  const it=S.items[S.i];
  if(S.mode==='practice'&&it.pick!==null)return;
  it.pick=oi; renderQ();
}
function next(){
  const it=S.items[S.i]; if(it.pick===null)return;
  if(S.i<S.items.length-1){S.i++;renderQ();window.scrollTo({top:0})}
  else finish();
}
$('#btn-next').onclick=next;
$('#btn-prev').onclick=()=>{if(S.i>0){S.i--;renderQ()}};
let quitArm=null;
$('#btn-quit').onclick=()=>{
  if(quitArm){clearTimeout(quitArm);quitArm=null;$('#btn-quit').textContent='Thoát';clearInterval(tick);S=null;quizView='setup';setTab('quiz');return}
  $('#btn-quit').textContent='Bấm lần nữa để thoát';
  quitArm=setTimeout(()=>{quitArm=null;$('#btn-quit').textContent='Thoát'},3000);
};
document.addEventListener('keydown',e=>{
  if(tab!=='quiz'||quizView!=='quiz'||!S||e.metaKey||e.ctrlKey||e.altKey)return;
  const it=S.items[S.i];
  if(/^[1-4]$/.test(e.key)){const oi=it.ord[+e.key-1]; if(oi!==undefined)pick(oi)}
  else if(e.key==='Enter'||e.key==='ArrowRight'){e.preventDefault();next()}
  else if(e.key==='ArrowLeft'&&S.mode==='exam'&&S.i>0){S.i--;renderQ()}
});

function finish(){
  clearInterval(tick);
  const sec=Math.floor((Date.now()-S.t0)/1000);
  let c=0;
  S.items.forEach(({q,pick})=>{
    const ok=pick===q.a; if(ok)c++;
    const s=stats[q.id]||{a:0,c:0}; s.a++; if(ok)s.c++; s.last=ok; stats[q.id]=s;
  });
  hist.unshift({d:Date.now(),label:S.label,mode:S.mode,n:S.items.length,c,sec}); hist=hist.slice(0,30);
  store.set('stats',stats); store.set('hist',hist);
  quizView='result'; show('result'); renderResult(c,sec); window.scrollTo({top:0});
}
function verdictText(p){
  if(p>=90)return 'Rất vững. Hãy chuyển sang luyện trả lời tự luận để diễn đạt trôi chảy.';
  if(p>=70)return 'Khá ổn. Đọc kỹ giải thích các câu sai, rồi làm lại riêng những câu đó.';
  if(p>=50)return 'Nắm được nền tảng, còn hổng vài mảng. Xem bảng theo chủ đề bên dưới để biết cần ôn gì.';
  return 'Cần ôn lại nền tảng. Làm ở chế độ Luyện tập để đọc giải thích sau mỗi câu.';
}
/* Thanh độ chính xác theo bài học; m: {lessonId: {n, c}} */
function lessonBars(m,showPct){
  return Object.entries(m).sort((a,b)=>a[1].c/a[1].n-b[1].c/b[1].n).map(([id,v])=>{
    const p=Math.round(v.c/v.n*100);
    return `<div class="bar"><button class="linkbtn" data-go="${id}">${esc(LES[id].title)}</button><div class="track"><div class="fill ${p<50?'low':p<80?'mid':''}" style="width:${Math.max(p,3)}%"></div></div><span class="v">${showPct?p+'%':v.c+'/'+v.n}</span></div>`;
  }).join('');
}
function renderResult(c,sec){
  const n=S.items.length, p=Math.round(c/n*100);
  const items=S.items.map(it=>({...it,ok:it.pick===it.q.a}));
  const wrong=items.filter(x=>!x.ok);
  const ordered=[...wrong,...items.filter(x=>x.ok)];
  const bm={}; items.forEach(({q,ok})=>{(bm[q.les]=bm[q.les]||{n:0,c:0}).n++;if(ok)bm[q.les].c++});
  // Gom các mục kiến thức bị sai, mục sai nhiều nhất lên đầu
  const gm={}; wrong.forEach(({q})=>{const k=q.les+'#'+q.sec;(gm[k]=gm[k]||{q,n:0}).n++});
  const gaps=Object.values(gm).sort((a,b)=>b.n-a.n);
  $('#v-result').innerHTML=`
    <div class="panel stack">
      <div class="eyebrow">${S.mode==='exam'?'Thi thử':'Luyện tập'} · ${esc(S.label)} · ${mmss(sec)}</div>
      <div class="score"><span class="big">${c}<small>/${n}</small></span><span class="verdict-line">${p}% đúng</span></div>
      <p style="margin:0;color:var(--muted)">${verdictText(p)}</p>
      <div class="row">
        ${wrong.length?`<button class="btn primary" id="r-retry">Làm lại ${wrong.length} câu sai</button>`:''}
        <button class="btn ${wrong.length?'':'primary'}" id="r-new">Bài mới</button>
      </div>
    </div>
    ${gaps.length?`<div class="stack" style="gap:10px"><h2>Kiến thức cần bổ sung</h2>
      <p class="hint" style="margin:0">Các mục dưới đây ứng với những câu bạn làm sai. Đọc lại rồi bấm “Làm lại câu sai”.</p>
      <div class="need">${gaps.map(({q,n})=>`<div class="nrow"><span><button class="linkbtn" data-go="${q.les}#${q.sec}">${esc(secOf(q.les,q.sec).h)}</button> <span class="hint">· ${esc(LES[q.les].title)}</span></span><span class="c">sai ${n} câu</span></div>`).join('')}</div></div>`:''}
    <div class="stack" style="gap:10px"><h2>Theo bài học</h2><div class="bars">${lessonBars(bm)}</div></div>
    <div class="stack" style="gap:10px"><h2>Xem lại bài làm</h2><div class="review">${ordered.map(({q,pick,ok})=>`
      <div class="ritem ${ok?'ok':'no'}">
        <div class="qmeta">${chip(q.t)}<span>${esc(q.tag)}</span>${lvl(q.lv)}</div>
        <div style="font-weight:600">${fmt(q.q)}</div>
        ${q.code?`<pre>${esc(q.code)}</pre>`:''}
        <div class="ans">${ok?`<span class="c">Đúng: ${fmt(q.o[q.a])}</span>`:`<span class="y">Bạn chọn: ${fmt(q.o[pick])}</span><span class="c">Đáp án: ${fmt(q.o[q.a])}</span>`}</div>
        ${ok?`<details><summary>Giải thích</summary><div class="stack" style="gap:10px;margin-top:8px"><p>${fmt(q.e)}</p>${analogy(VD[q.id])}${figFor(q.les,q.sec)}</div></details>`:`<p>${fmt(q.e)}</p>${analogy(VD[q.id])}<details><summary>Ôn lại kiến thức: ${esc(secOf(q.les,q.sec).h)}</summary>${gapBox(q,LES[q.les].title)}</details>`}
      </div>`).join('')}</div></div>`;
  const rr=$('#r-retry'); if(rr)rr.onclick=()=>startQuiz(shuffle(wrong.map(x=>x.q)),'Làm lại câu sai',S.mode);
  $('#r-new').onclick=()=>{S=null;quizView='setup';setTab('quiz')};
}

/* ===== Flashcards ===== */
let cf=store.get('cardFilter','all'), ci=0, reveal=false;
let cg=store.get('cardGroup','');
function cardList(){return CARDS.filter(c=>(cf==='all'?true:cf==='review'?marks[c.id]==='review':c.t===cf)&&(!cg||GRP[cg].les.includes(c.les)))}
$('#card-group').innerHTML=`<option value="">Mọi nhóm kiến thức</option>`+GROUPS.map(g=>`<option value="${g.id}">${g.t==='java'?'Java':'Spring'} · ${esc(g.name)}</option>`).join('');
if(cg&&!GRP[cg])cg='';
$('#card-group').value=cg;
$('#card-group').onchange=e=>{cg=e.target.value;store.set('cardGroup',cg);ci=0;reveal=false;renderCard()};
function renderCard(){
  document.querySelectorAll('#card-filter button').forEach(b=>{
    b.setAttribute('aria-pressed',b.dataset.v===cf);
    if(b.dataset.v==='review')b.textContent=`Cần ôn lại (${CARDS.filter(c=>marks[c.id]==='review').length})`;
  });
  const list=cardList();
  if(!list.length){
    $('#card-body').innerHTML=`<div class="empty">${cf==='review'?'Chưa có câu nào được đánh dấu "Cần ôn" trong nhóm này. Khi xem gợi ý một câu, bấm <b>Cần ôn lại</b> để gom vào đây.':'Nhóm này chưa có câu hỏi tự luận. Chọn nhóm khác.'}</div>`;
    $('#card-pos').textContent=''; $('#card-prev').disabled=$('#card-next').disabled=true; return;
  }
  ci=Math.min(ci,list.length-1);
  const c=list[ci], m=marks[c.id];
  $('#card-body').innerHTML=`
    <div class="row">${chip(c.t)}<span class="hint">${esc(LES[c.les].title)}</span><span class="spacer"></span><span class="mark ${m||''}">${m==='ok'?'Đã nắm':m==='review'?'Cần ôn lại':'Chưa đánh dấu'}</span></div>
    <div class="q">${fmt(c.q)}</div>
    ${reveal?`<div><div class="label">Ý chính nên nêu</div><ul>${c.a.map(x=>`<li>${fmt(x)}</li>`).join('')}</ul></div>
      <div class="follow"><b>Câu hỏi nối tiếp có thể gặp:</b> ${fmt(c.f)}</div>
      <div class="row"><button class="btn" id="m-review">Cần ôn lại</button><button class="btn primary" id="m-ok">Đã nắm, câu sau</button></div>`
    :`<p class="hint" style="margin:0">Tự trả lời thành tiếng trong khoảng 1–2 phút, rồi mở gợi ý để so sánh.</p>
      <div class="row"><button class="btn primary" id="c-reveal">Xem gợi ý trả lời</button></div>`}`;
  $('#card-pos').textContent=`${ci+1} / ${list.length}`;
  $('#card-prev').disabled=ci===0; $('#card-next').disabled=ci>=list.length-1;
  const r=$('#c-reveal'); if(r)r.onclick=()=>{reveal=true;renderCard()};
  const setM=v=>{marks[c.id]=v;store.set('marks',marks)};
  const mo=$('#m-ok'); if(mo)mo.onclick=()=>{setM('ok');reveal=false;const L=cardList();if(ci<L.length-1)ci++;renderCard()};
  const mr=$('#m-review'); if(mr)mr.onclick=()=>{setM('review');renderCard()};
}
$('#card-filter').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cf=b.dataset.v;store.set('cardFilter',cf);ci=0;reveal=false;renderCard()});
$('#card-prev').onclick=()=>{if(ci>0){ci--;reveal=false;renderCard()}};
$('#card-next').onclick=()=>{ci++;reveal=false;renderCard()};

/* ===== Tiến độ ===== */
let resetArm=null;
function renderProgress(){
  const done=Object.keys(stats).length;
  const tot=Object.values(stats).reduce((s,v)=>({a:s.a+v.a,c:s.c+v.c}),{a:0,c:0});
  const acc=tot.a?Math.round(tot.c/tot.a*100)+'%':'–';
  const okCards=CARDS.filter(c=>marks[c.id]==='ok').length;
  const items=Q.filter(q=>stats[q.id]).map(q=>({q,n:stats[q.id].a,c:stats[q.id].c}));
  const m={};
  items.forEach(({q,n,c})=>{(m[q.les]=m[q.les]||{n:0,c:0});m[q.les].n+=n;m[q.les].c+=c});
  const bars=lessonBars(m,true);
  const gbars=GROUPS.map(g=>{const v=g.les.reduce((s,id)=>m[id]?{n:s.n+m[id].n,c:s.c+m[id].c}:s,{n:0,c:0});return [g,v]}).filter(([,v])=>v.n)
    .map(([g,v])=>{const p=Math.round(v.c/v.n*100);return `<div class="bar"><span>${g.t==='java'?'Java':'Spring'} · ${esc(g.name)}</span><div class="track"><div class="fill ${p<50?'low':p<80?'mid':''}" style="width:${Math.max(p,3)}%"></div></div><span class="v">${p}%</span></div>`}).join('');
  const w=weakIds().length;
  $('#v-progress').innerHTML=`
    <div class="tiles">
      <div class="tile"><div class="n">${done}<span style="font-size:.9rem;color:var(--muted);font-weight:600">/${Q.length}</span></div><div class="l">câu trắc nghiệm đã làm</div></div>
      <div class="tile"><div class="n">${acc}</div><div class="l">tỉ lệ đúng tổng</div></div>
      <div class="tile"><div class="n">${okCards}<span style="font-size:.9rem;color:var(--muted);font-weight:600">/${CARDS.length}</span></div><div class="l">câu tự luận đã nắm</div></div>
    </div>
    ${hist.length?`
    <div class="stack" style="gap:10px"><h2>Theo nhóm kiến thức</h2><div class="bars">${gbars}</div></div>
    <div class="stack" style="gap:10px"><div class="row"><h2>Độ chính xác theo bài học</h2><span class="spacer"></span>${w?`<button class="btn" id="p-weak">Ôn ${w} câu đang sai</button>`:''}</div>
      <p class="hint" style="margin:0">Sắp xếp từ yếu đến mạnh, tính trên mọi lần làm. Bấm tên bài để đọc lại.</p><div class="bars">${bars}</div></div>
    <div class="stack" style="gap:6px"><h2>Các bài gần đây</h2><div class="hist">${hist.map(h=>{
      const d=new Date(h.d);
      return `<div class="hrow"><span class="d">${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}</span><span>${esc(h.label||TOPIC[h.topic]||"")} · ${h.mode==='exam'?'Thi thử':'Luyện tập'} · ${mmss(h.sec)}</span><span class="s">${h.c}/${h.n}</span></div>`}).join('')}</div></div>`
    :`<div class="panel empty">Chưa có bài làm nào. Làm một bài trắc nghiệm 10 câu để bắt đầu theo dõi điểm mạnh, điểm yếu theo từng chủ đề.<div style="margin-top:12px"><button class="btn primary" id="p-go">Làm bài đầu tiên</button></div></div>`}
    <div class="row"><span class="spacer"></span><button class="btn danger" id="p-reset">Xóa toàn bộ tiến độ</button></div>`;
  const pw=$('#p-weak'); if(pw)pw.onclick=()=>startQuiz(shuffle(weakIds()),"Câu đang sai");
  const pg=$('#p-go'); if(pg)pg.onclick=()=>{quizView='setup';setTab('quiz')};
  $('#p-reset').onclick=()=>{
    if(resetArm){clearTimeout(resetArm);resetArm=null;stats={};hist=[];marks={};store.set('stats',stats);store.set('hist',hist);store.set('marks',marks);renderProgress();return}
    $('#p-reset').textContent='Bấm lần nữa để xác nhận xóa';
    resetArm=setTimeout(()=>{resetArm=null;const b=$('#p-reset');if(b)b.textContent='Xóa toàn bộ tiến độ'},3000);
  };
}

/* ===== Khởi động ===== */
const h0=location.hash.slice(1);
$("#cnt-learn").textContent=LESSONS.length;$("#cnt-quiz").textContent=Q.length;$("#cnt-cards").textContent=CARDS.length;
setTab(["quiz","cards","progress"].includes(h0)?h0:"learn");
