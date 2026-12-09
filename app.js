(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];

// ---------- classic study embed (opened from flip reader) ----------
(function(){
  const params=new URLSearchParams(location.search);
  const study=params.get('study');
  if(!study||document.body.dataset.page!=='article')return;
  document.body.classList.add('study-embed');
  if(study==='par'||study==='1'){document.body.classList.add('par');try{localStorage.setItem('dk:par','1')}catch(e){}}
  const bar=document.createElement('div');
  bar.className='study-embed-bar';
  bar.innerHTML='<span>翻页里的对照与划线 · 与原版共用本机笔记</span><button type="button" id="study-embed-close">关闭，回翻页</button>';
  document.body.prepend(bar);
  const close=()=>{try{if(window.parent&&window.parent!==window)window.parent.postMessage({type:'dk-study-close'},'*');else history.back()}catch(e){history.back()}};
  bar.querySelector('#study-embed-close').onclick=close;
  // hide site chrome noise in embed
  const top=document.querySelector('header.top'); if(top) top.style.display='none';
  const banner=document.querySelector('.classic-banner'); if(banner) banner.style.display='none';
})();

const R=document.body.dataset.root||'',PG=document.body.dataset.page;
const storageError=()=>{let e=document.getElementById('reader-storage-error');if(!e){e=document.createElement('p');e.id='reader-storage-error';e.className='nb-status error';e.setAttribute('role','alert');document.body.append(e)}e.textContent='浏览器存储失败，这次修改未保存。请先备份，检查空间或隐私模式。'};
const get=k=>{try{return localStorage.getItem(k)}catch{storageError();return null}},put=(k,v)=>{try{localStorage.setItem(k,v);return true}catch{storageError();return false}};
const J=(k,d)=>{try{return JSON.parse(get(k))??d}catch(e){storageError();return d}},W=(k,v)=>put(k,JSON.stringify(v));
const dl=(name,txt,type)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove()};
const flash=(el,t)=>{if(el){el.textContent=t;setTimeout(()=>el.textContent='',2000)}};
const _themeBtn=$('#theme');if(_themeBtn)_themeBtn.onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;put('dk:theme',t)};
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register(R+'sw.js',{scope:R||'./',updateViaCache:'none'}).catch(()=>{});
const pr=$('#progress');addEventListener('scroll',()=>{const h=document.documentElement;pr.style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight||1)*100)+'%'},{passive:true});
function status(s){const r=J('dk:read:'+s,null);if(!r)return null;return r.done?'done':'ing'}
function paintStatus(){$$('.st[data-slug]').forEach(e=>{const s=status(e.dataset.slug);e.className='st '+(s||'');e.textContent=s==='done'?'✓ 已读':s==='ing'?'◔ 在读':''})}
function importFile(inp,after){window.DKNotes?.importInput(inp,after)}
const HN={y:'黄',g:'绿',b:'蓝',p:'粉'};
// ---------- home ----------
if(PG==='home'||PG==='all'||PG==='path'){paintStatus();const q=$('#q');
 const filterCards=()=>{
  if(!q)return;
  const v=q.value.trim().toLowerCase();
  let shown=0;
  ['#naval','#dankoe'].forEach(sel=>{
   const sec=$(sel);if(!sec)return;
   let secShown=0;
   $$('.card',sec).forEach(c=>{
    const hay=((c.dataset.q||'')+' '+(c.textContent||'')).toLowerCase();
    const ok=!v||hay.includes(v);
    c.style.display=ok?'':'none';
    if(ok){shown++;secShown++}
   });
   sec.hidden=!!v&&secShown===0;
  });
  const hub=$('#huberman');if(hub)hub.hidden=!!v;
  let empty=$('#catalog-empty');
  if(!empty){
   empty=document.createElement('p');empty.id='catalog-empty';empty.className='empty-state';empty.hidden=true;
   empty.innerHTML='<p class="t">没有找到匹配的篇目</p><p class="d">换个词试试，或<a href="#all-index">回到全部篇目顶部</a>。</p>';
   const host=$('#all-index')||$('#dankoe');
   host?.after(empty);
  }
  empty.hidden=!(v&&shown===0);
 };
 q&&(q.oninput=filterCards);
 const cards=$$('.card[data-slug]');
 if($('#homeprog')&&cards.length){const n=cards.filter(c=>status(c.dataset.slug)==='done').length;$('#homeprog').textContent=n?`已读 ${n} / ${cards.length}`:`还没标已读 · 共 ${cards.length} 篇`;$('#homeprog').classList.toggle('zero',n===0)}
 $$('.path').forEach(pathEl=>{
  const slugs=$$('a[data-slug]',pathEl).map(a=>a.dataset.slug).filter(Boolean);
  if(!slugs.length)return;
  const n=slugs.filter(s=>status(s)==='done').length;
  const h3=pathEl.querySelector('h3');if(!h3)return;
  let el=pathEl.querySelector('.path-prog');
  if(!el){el=document.createElement('span');el.className='path-prog';h3.insertAdjacentElement('afterend',el)}
  el.textContent=`${n} / ${slugs.length}`;
  el.classList.toggle('zero', n===0);
 });
 const last=J('dk:last',null);const slug=(window.DKPaths?DKPaths.lastSlug(last):(typeof last==='string'?last:(last&&last.slug)));
 if(slug){const b=$('#resume');if(b){const rec=J('dk:read:'+slug,{});const toClassic=rec.mode==='classic'||(!rec.hash&&rec.pos>300&&rec.mode!=='slide');b.hidden=false;b.href=(toClassic?'classic/':'a/')+slug+'.html#resume';const ttl=window.DKPaths?DKPaths.lastTitle(last):'';b.textContent=ttl?`继续读：${ttl}`:'继续上次阅读 →'}}}
// ---------- glossary ----------
if(PG==='glossary'){
 const q=$('#gq');
 q&&(q.oninput=()=>{
  const v=q.value.trim().toLowerCase();
  const terms=$$('.gent');
  let shown=0;
  terms.forEach(s=>{const ok=!v||(s.textContent||'').toLowerCase().includes(v);s.hidden=!ok;if(ok)shown++});
  $$('.gidx a').forEach(a=>{
   const id=(a.getAttribute('href')||'').replace(/^#/,'');
   const sec=id?document.getElementById(id):null;
   a.hidden=!(!v||(sec&&!sec.hidden));
  });
  let empty=$('#glossary-empty');
  if(!empty){empty=document.createElement('p');empty.id='glossary-empty';empty.className='muted';empty.hidden=true;empty.className='empty-state';empty.innerHTML='<p class="t">没有匹配的词条</p><p class="d">换个说法，或从上方字母索引挑一个。</p>';$('.gidx')?.after(empty)}
  empty.hidden=!(v&&shown===0);
 });
}
// ---------- article ----------
if(PG==='article'){const main=$('.reader'),slug=main.dataset.slug,C=$('#content');
 const pageTitle=(($('.reader h1')||{}).textContent||'').trim();
 put('dk:last',JSON.stringify(pageTitle?{slug,title:pageTitle}:slug));
 const pathCtx=window.DKPaths&&DKPaths.context(slug);
 if(pathCtx){
  const tb=$('.title-block');
  if(tb&&!$('.path-crumb')){
   const crumb=document.createElement('p');
   crumb.className='path-crumb';
   crumb.innerHTML=`<a href="../index.html#paths">${DKPaths.esc(pathCtx.path.name)}</a> · ${pathCtx.index+1} / ${pathCtx.total}`;
   const kicker=$('.kicker',tb);
   if(kicker)kicker.after(crumb);else tb.prepend(crumb);
  }
  const pn=$('.pn');
  if(pn&&!$('.path-continue')){
   const box=document.createElement('nav');
   box.className='path-continue';
   box.setAttribute('aria-label','阅读路径');
   const bits=[`<p class="path-continue-k">${DKPaths.esc(pathCtx.path.name)} · ${pathCtx.index+1} / ${pathCtx.total}</p>`];
   if(pathCtx.next) bits.push(`<a href="${DKPaths.esc(pathCtx.next)}.html">下一篇：${DKPaths.esc(DKPaths.title(pathCtx.next))}</a>`);
   else {
    const ph = pathCtx.path.practice ? ('../' + pathCtx.path.practice) : '../index.html#paths';
    const lab = pathCtx.path.practice ? ('去做「' + DKPaths.esc(pathCtx.path.name) + '」的练习') : '这条路径已经读完，回到「从这里读起」';
    bits.push('<a href="' + ph + '">' + lab + '</a>');
   }
   box.innerHTML=bits.join('');
   pn.before(box);
  }
 }
 const pathAllDone=()=>!!(pathCtx&&pathCtx.path.slugs.every(s=>status(s)==='done'));
 const paintPathMoment=(animate)=>{
  if(!pathCtx)return;
  const box=$('.path-continue');if(!box)return;
  const done=pathAllDone();
  box.classList.toggle('path-moment',done);
  let line=box.querySelector('.path-moment-line');
  const k=box.querySelector('.path-continue-k');
  if(done){
   if(!line){
    line=document.createElement('p');
    line.className='path-moment-line';
    line.setAttribute('role','status');
    box.prepend(line);
   }
   line.textContent=pathCtx.path.name+' · 已经读齐';
   if(k)k.textContent=pathCtx.path.name+' · '+pathCtx.total+' / '+pathCtx.total;
   if(!pathCtx.next){
    const a=box.querySelector('a');
    if(a){
     if(pathCtx.path.practice){a.href='../'+pathCtx.path.practice;a.textContent='去做「'+pathCtx.path.name+'」的练习'}
     else{a.href='../index.html#paths';a.textContent='回到「从这里读起」'}
    }
   }
   if(animate){
    let reduce=false;try{reduce=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
    let seen=false;try{seen=!!sessionStorage.getItem('dk:spirit:path:'+pathCtx.path.id)}catch(e){}
    if(!reduce&&!seen){
     box.classList.remove('is-settling');
     void box.offsetWidth;
     box.classList.add('is-settling');
     try{sessionStorage.setItem('dk:spirit:path:'+pathCtx.path.id,'1')}catch(e){}
     const clear=()=>box.classList.remove('is-settling');
     line.addEventListener('animationend',clear,{once:true});
     setTimeout(clear,1200);
    }
   }
  }else{
   if(line)line.remove();
   box.classList.remove('is-settling');
   if(k)k.textContent=pathCtx.path.name+' · '+(pathCtx.index+1)+' / '+pathCtx.total;
  }
 };
 paintPathMoment(false);

 const toc=$('.toc'),rk='dk:read:'+slug;
 const hs=[...$$('#content h2[id],#content h3[id]'),$('#actions')].filter(Boolean);
 const links=()=>toc?$$('a[href^="#"]',toc):[];
 const topH=()=>{const h=$('.top')?.offsetHeight||52;document.documentElement.style.setProperty('--top-h',h+'px');return h};
 const markToc=()=>{
  const threshold=topH()+(($('.toc-bar')?.offsetHeight)||0)+8;
  let cur='';
  hs.forEach(h=>{if(h.id&&h.getBoundingClientRect().top<threshold)cur=h.id});
  links().forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+cur));
  const lab=$('.toc-bar-now'),count=$('.toc-bar-count'),on=toc?.querySelector('a.on');
  const sections=links().filter(a=>a.getAttribute('href')!=='#actions');
  if(lab)lab.textContent=(on&&on.getAttribute('href')!=='#actions')?on.textContent.trim():'本篇目录';
  if(count){
   const i=sections.findIndex(a=>a.classList.contains('on'));
   count.textContent=i>=0?`${i+1}/${sections.length}`:`${sections.length} 节`;
  }
 };
 let setOpen=()=>{};
 if(toc){
  toc.id=toc.id||'article-toc';
  toc.setAttribute('role','navigation');
  toc.setAttribute('aria-label','本篇目录');
  const bar=document.createElement('div');
  bar.className='toc-bar';
  const now=document.createElement('span');now.className='toc-bar-now';now.textContent='本篇目录';
  const count=document.createElement('span');count.className='toc-bar-count';
  const open=document.createElement('button');open.type='button';open.id='toc-open';open.textContent='目录';
  open.setAttribute('aria-haspopup','dialog');open.setAttribute('aria-controls',toc.id);open.setAttribute('aria-expanded','false');open.setAttribute('aria-label','打开本篇目录');
  bar.append(now,count,open);
  $('.top')?.after(bar);
  const backdrop=document.createElement('div');backdrop.className='toc-backdrop';backdrop.hidden=true;document.body.append(backdrop);
  if(!toc.querySelector('.toc-head')){
   const head=document.createElement('div');head.className='toc-head';
   const title=toc.querySelector('.tt');
   if(title)head.append(title);else{const t=document.createElement('div');t.className='tt';t.textContent='本篇目录';head.append(t)}
   const close=document.createElement('button');close.type='button';close.className='toc-close';close.textContent='关闭';close.setAttribute('aria-label','关闭目录');
   head.append(close);toc.prepend(head);
  }
  const resume=document.createElement('button');resume.type='button';resume.className='toc-resume';resume.hidden=true;toc.querySelector('.toc-head')?.after(resume);
  setOpen=on=>{
   document.body.classList.toggle('toc-open',on);
   open.setAttribute('aria-expanded',on?'true':'false');
   backdrop.hidden=!on;
   if(on){const closeBtn=toc.querySelector('.toc-close');closeBtn?.focus();toc.querySelector('a.on')?.scrollIntoView({block:'nearest'})}
   else open.focus();
  };
  open.onclick=()=>setOpen(true);
  toc.querySelector('.toc-close').onclick=()=>setOpen(false);
  backdrop.onclick=()=>setOpen(false);
  addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('toc-open')){e.preventDefault();setOpen(false)}});
  toc.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))setOpen(false)});
 }
 addEventListener('scroll',markToc,{passive:true});
 addEventListener('resize',()=>{topH();markToc()},{passive:true});
 if(window.ResizeObserver&&$('.top'))new ResizeObserver(()=>{topH();markToc()}).observe($('.top'));
 topH();markToc();
 // font size
 const fs=d=>{let v=Math.min(26,Math.max(14,(+get('dk:fs')||18.5)+d));put('dk:fs',v);document.documentElement.style.setProperty('--fs',v+'px')};$('#fsm').onclick=()=>fs(-1);$('#fsp').onclick=()=>fs(1);
 // en
 const tg=(id,cls,key)=>{const b=$(id);if(!b)return;const set=on=>{document.body.classList.toggle(cls,on);b.classList.toggle('on',on);put(key,on?'1':'')};set(!!get(key));b.onclick=()=>set(!document.body.classList.contains(cls))};
 tg('#enpar','par','dk:par');tg('#enall','enall','dk:enall');
 // read status & resume
 const rs=J(rk,{done:false,pos:0}),stat=$('#rstat'),mb=$('#markread');
 const paint=()=>{const r=J(rk,{});mb.textContent=r.done?'✓ 已读（点击取消）':'标记已读';mb.classList.toggle('on',!!r.done);stat.textContent=r.done?'· ✓ 已读':'';paintPathMoment(false)};paint();
 mb.onclick=()=>{const r=J(rk,{pos:0});const was=pathAllDone();r.done=!r.done;r.mode='classic';W(rk,r);paint();paintPathMoment(!was&&pathAllDone())};
 const sectionNameAt=pos=>{
  let last=null;
  hs.forEach(h=>{if(h.id&&h.offsetTop<=pos+20)last=h});
  if(!last||last.id==='actions')return '';
  return toc?.querySelector(`a[href="#${last.id}"]`)?.textContent.trim()||'';
 };
 const paintResume=()=>{
  const btn=$('.toc-resume');if(!btn)return;
  const r=J(rk,{pos:0});
  if(!(r.pos>300)){btn.hidden=true;return}
  const name=sectionNameAt(r.pos);
  btn.hidden=false;
  btn.textContent=name?`↩ 回到上次：${name}`:'↩ 回到上次读到的位置';
  btn.onclick=()=>{setOpen(false);scrollTo({top:r.pos,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
 };
 paintResume();
/* 首页「继续上次阅读」带 #resume 进来：直接回到上次位置，不弹遮挡正文的浮条 */
const wantResume=location.hash==='#resume';
if(wantResume){
 if(rs.pos>300){
  /* html 上有 scroll-behavior:smooth，赋值 scrollTop 也会变成平滑滚动，先临时关掉 */
  const go=()=>{const h=document.documentElement;h.style.scrollBehavior='auto';h.scrollTop=rs.pos;document.body.scrollTop=rs.pos;h.style.scrollBehavior=''};
  requestAnimationFrame(go);
  addEventListener('load',()=>{if(Math.abs(scrollY-rs.pos)>120)go()},{once:true});
 }
 try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
}
let tm;addEventListener('scroll',()=>{clearTimeout(tm);tm=setTimeout(()=>{const r=J(rk,{done:false});r.pos=scrollY;r.t=Date.now();if(scrollY>300)r.mode='classic';const h=document.documentElement;const act=$('#actions');const was=pathAllDone();if(act&&scrollY+innerHeight>=act.offsetTop)r.done=true;W(rk,r);paint();paintPathMoment(!was&&pathAllDone());paintResume()},400)},{passive:true});
/* 切后台/关闭标签时别等防抖，立即落一次，避免续读位置偏旧 */
addEventListener('pagehide',()=>{const r=J(rk,{done:false});r.pos=scrollY;r.t=Date.now();if(scrollY>300)r.mode='classic';W(rk,r)});
 // actions
 const ak='dk:act:'+slug,ACT=()=>J(ak,{checks:{},ans:{}}),sv=$('.actions .saved');
 $$('.act').forEach(li=>{const id=li.dataset.id,cb=$('input',li),tx=$('textarea',li),a=ACT();cb.checked=!!a.checks[id];li.classList.toggle('done',cb.checked);if(tx){tx.value=a.ans[id]||'';if(tx.value&&tx.closest('details'))tx.closest('details').open=true}
  cb.onchange=()=>{const a=ACT();a.checks[id]=cb.checked;if(W(ak,a)){li.classList.toggle('done',cb.checked);flash(sv,'已保存')}};
  tx&&(tx.oninput=()=>{const a=ACT();a.ans[id]=tx.value;if(W(ak,a))flash(sv,'已自动保存')})});
 const title=$('.reader h1').textContent;
 $$('.actions [data-x]').forEach(b=>b.onclick=()=>{const a=ACT();if(b.dataset.x==='json')dl(`dankoe-${slug}-行动卡.json`,JSON.stringify(window.DKNotes.backup(),null,2),'application/json');
  else{let m=`# ${title} · 行动卡\n\n`;$$('.act').forEach((li,i)=>{const id=li.dataset.id;m+=`${i+1}. [${a.checks[id]?'x':' '}] ${$('.at',li).textContent}\n`;if(a.ans[id])m+=`   > ${a.ans[id].replace(/\n/g,'\n   > ')}\n`});dl(`dankoe-${slug}-行动卡.md`,m,'text/markdown')}});
 const ii=$('.actions .imp input');ii&&importFile(ii,()=>location.reload());
 // Highlight editing and notes are provided by notes-ui.js (legacy data migrated).
}
})();

/* 配图点击放大：图内小字标注在窄屏下不可读，点开看原图 */
(function(){
  var lb = document.createElement('div');
  lb.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(22,19,16,.965);'
    + 'display:none;align-items:center;justify-content:center;padding:3vmin;cursor:zoom-out;'
    + 'opacity:0;transition:opacity .18s ease;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)';
  document.body.appendChild(lb);
  function close(){
    lb.style.opacity = '0';
    setTimeout(function(){ lb.style.display = 'none'; lb.innerHTML = ''; }, 180);
    document.body.style.overflow = '';
  }
  document.addEventListener('click', function(e){
    var fig = e.target.closest && e.target.closest('#content .fig');
    if(!fig) return;
    var src = fig.querySelector('img');
    if(!src) return;
    e.preventDefault();
    var im = new Image();
    im.src = src.currentSrc || src.src;
    im.alt = src.alt || '';
    im.style.cssText = 'max-width:100%;max-height:100%;border-radius:4px;'
      + 'box-shadow:0 24px 70px rgba(0,0,0,.5);background:#fff';
    lb.innerHTML = ''; lb.appendChild(im);
    lb.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function(){ lb.style.opacity = '1'; });
  });
  lb.addEventListener('click', close);
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') close(); });
})();
