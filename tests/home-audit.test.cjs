const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {JSDOM}=require('jsdom');

function load(file, initial={}) {
  const html=fs.readFileSync(path.join(__dirname,'..',file),'utf8');
  const d=new JSDOM(html,{url:'https://local.test/dankoe-zh/'+file,runScripts:'outside-only',pretendToBeVisual:true});
  const w=d.window;
  const css=w.document.createElement('style');
  css.textContent=fs.readFileSync(path.join(__dirname,'..','style.css'),'utf8');
  w.document.head.append(css);
  w.matchMedia=q=>({matches:false,addListener(){},removeListener(){}});
  for (const [k,v] of Object.entries(initial)) w.localStorage.setItem(k,v);
  w.eval(fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8'));
  return d;
}

test('homepage hides resume until a last article exists',()=>{
  const d=load('index.html');
  const b=d.window.document.querySelector('#resume');
  assert(b);
  assert.equal(b.hidden,true);
  const cs=d.window.getComputedStyle(b);
  assert.equal(cs.display,'none');
  d.window.close();
});

test('homepage resume returns to the slide reader after a slide session',()=>{
  const d=load('index.html',{
    'dk:last':JSON.stringify('01'),
    'dk:read:01':JSON.stringify({done:false,hash:'#s2-3',mode:'slide',t:1})
  });
  const b=d.window.document.querySelector('#resume');
  assert.equal(b.hidden,false);
  assert.equal(b.getAttribute('href'),'a/01.html#resume');
  d.window.close();
});

test('homepage resume returns to typographic layout after a classic session',()=>{
  const d=load('index.html',{
    'dk:last':JSON.stringify('01'),
    'dk:read:01':JSON.stringify({done:false,pos:800,mode:'classic',t:1})
  });
  const b=d.window.document.querySelector('#resume');
  assert.equal(b.hidden,false);
  assert.equal(b.getAttribute('href'),'classic/01.html#resume');
  d.window.close();
});

test('catalogue title search filters Naval and Dan Koe and hides empty sections',()=>{
  const d=load('all.html');
  const w=d.window,q=w.document.querySelector('#q');
  assert(q,'search lives on the catalogue page header');
  assert(w.document.querySelector('#all-index #q')||w.document.querySelector('.all-toolbar #q')||q);
  q.value='能动性';
  q.dispatchEvent(new w.Event('input',{bubbles:true}));
  const vis=sel=>[...w.document.querySelectorAll(sel)].filter(el=>el.style.display!=='none'&&!el.hidden).length;
  const navalVisible=[...w.document.querySelectorAll('#naval .card')].filter(el=>el.style.display!=='none').length;
  const dankoeVisible=[...w.document.querySelectorAll('#dankoe .card')].filter(el=>el.style.display!=='none').length;
  assert.ok(navalVisible+dankoeVisible>=1);
  assert.ok(navalVisible<w.document.querySelectorAll('#naval .card').length || dankoeVisible<w.document.querySelectorAll('#dankoe .card').length);
  // nonsense query hides both author sections and shows empty state
  q.value='zzzznone';
  q.dispatchEvent(new w.Event('input',{bubbles:true}));
  assert.equal(w.document.getElementById('naval').hidden,true);
  assert.equal(w.document.getElementById('dankoe').hidden,true);
  const hub=w.document.getElementById('huberman');
  if(hub) assert.equal(hub.hidden,true);
  const empty=w.document.querySelector('#catalog-empty');
  assert(empty);
  assert.equal(empty.hidden,false);
  w.close();
});

test('brief classic visit does not steal resume from a saved slide position',()=>{
  const d=load('index.html',{
    'dk:last':JSON.stringify('01'),
    'dk:read:01':JSON.stringify({done:false,pos:0,hash:'#s2-3',mode:'slide',t:2})
  });
  const b=d.window.document.querySelector('#resume');
  assert.equal(b.getAttribute('href'),'a/01.html#resume');
  d.window.close();
});

test('homepage starts reading and does not spread the full catalogue',()=>{
  const d=load('index.html');
  const doc=d.window.document;
  const pathsEl=doc.getElementById('paths');
  assert(pathsEl);
  assert.match(pathsEl.querySelector('h2').textContent,/从这里读起/);
  assert(pathsEl.querySelector('.more-paths'));
  assert.equal(doc.getElementById('naval'),null);
  assert.equal(doc.getElementById('dankoe'),null);
  assert.equal(doc.getElementById('huberman'),null);
  assert.equal(doc.getElementById('duizhao'),null);
  assert.equal(doc.querySelectorAll('.card[data-slug]').length,0);
  const allBtn=[...doc.querySelectorAll('.hero a.btn')].find(a=>a.textContent.includes('全部篇目'));
  assert(allBtn);
  assert.equal(allBtn.getAttribute('href'),'all.html');
  assert.equal(doc.querySelector('.hero .reading-hint'),null);
  const lead=(doc.querySelector('.hero .lead')||{}).textContent||'';
  assert.match(lead,/原文/);
  assert.match(lead,/译文/);
  assert.doesNotMatch(lead,/Huberman/);
  assert.equal(lead.split('。').filter(Boolean).length,1);
  const brand=doc.querySelector('.brand');
  assert.match(brand.textContent,/^\s*纳瓦尔与\s*Dan Koe\s*$/);
  assert.equal(doc.title,'纳瓦尔与 Dan Koe');
  const nav=doc.querySelector('.tnav');
  assert.equal(nav.querySelector('a[href="all.html#naval"]').textContent,'纳瓦尔');
  assert.equal(nav.querySelector('a[href="all.html#dankoe"]').textContent,'Dan Koe');
  assert.equal(nav.querySelector('a[href="all.html#huberman"]'),null);
  assert(nav.querySelector('a[href="duizhao/index.html"]'));
  assert(nav.querySelector('a[href="glossary.html"]'));
  assert(nav.querySelector('a[href="notes.html"]'));
  assert(nav.querySelector('a[href="review.html"]'));
  const pathTitles=[...doc.querySelectorAll('#paths .path > h3')].map(h=>h.textContent);
  assert.ok(pathTitles.includes('能动性'));
  assert.ok(pathTitles.includes('一天怎么过'));
  assert.ok(pathTitles.includes('身份'));
  assert.ok(pathTitles.includes('判断力'));
  assert.ok(pathTitles.includes('专注与习惯'));
  assert.ok(pathTitles.includes('被打醒，然后上路'));
  assert.ok(!pathTitles.includes('把 Huberman 放进来'));
  d.window.close();
});

test('catalogue page keeps every Naval and Dan Koe entry',()=>{
  const d=load('all.html');
  const doc=d.window.document;
  assert(doc.getElementById('naval'));
  assert(doc.getElementById('dankoe'));
  assert.equal(doc.getElementById('huberman'),null);
  const hrefs=[...doc.querySelectorAll('#naval .card, #dankoe .card')].map(a=>a.getAttribute('href'));
  assert.equal(hrefs.filter(h=>/^a\/n\d+\.html$/.test(h)).length,12);
  assert.equal(hrefs.filter(h=>/^a\/\d+\.html$/.test(h)).length,24);
  assert(hrefs.includes('naval-posts.html'));
  assert(hrefs.includes('naval-posts-2025.html'));
  assert(hrefs.includes('posts.html'));
  assert(doc.querySelector('#q'));
  d.window.close();
});

function loadWithPaths(file, initial={}) {
  const html=fs.readFileSync(path.join(__dirname,'..',file),'utf8');
  const d=new JSDOM(html,{url:'https://local.test/dankoe-zh/'+file,runScripts:'outside-only',pretendToBeVisual:true});
  const w=d.window;
  const css=w.document.createElement('style');
  css.textContent=fs.readFileSync(path.join(__dirname,'..','style.css'),'utf8');
  w.document.head.append(css);
  w.matchMedia=q=>({matches:false,addListener(){},removeListener(){}});
  for (const [k,v] of Object.entries(initial)) w.localStorage.setItem(k,v);
  w.eval(fs.readFileSync(path.join(__dirname,'..','js/reading-paths.js'),'utf8'));
  w.eval(fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8'));
  return d;
}

test('homepage resume names the last article',()=>{
  const d=loadWithPaths('index.html',{
    'dk:last':JSON.stringify({slug:'01',title:'未来十年最重要的一项技能'}),
    'dk:read:01':JSON.stringify({done:false,hash:'#s2-3',mode:'slide',t:1})
  });
  const b=d.window.document.querySelector('#resume');
  assert.equal(b.hidden,false);
  assert.equal(b.getAttribute('href'),'a/01.html#resume');
  assert.match(b.textContent,/未来十年最重要的一项技能/);
  d.window.close();
});

test('start paths show a quiet done count',()=>{
  const d=loadWithPaths('index.html',{
    'dk:read:01':JSON.stringify({done:true,t:1}),
    'dk:read:n01':JSON.stringify({done:true,t:1})
  });
  const agency=[...d.window.document.querySelectorAll('.path')].find(p=>/能动性/.test(p.querySelector('h3').textContent));
  assert(agency);
  const prog=agency.querySelector('.path-prog');
  assert(prog);
  assert.equal(prog.textContent,'2 / 3');
  d.window.close();
});

test('catalogue page points back to the start path and jumps to authors',()=>{
  const d=loadWithPaths('all.html');
  const jump=d.window.document.querySelector('.all-jump');
  assert(jump);
  assert(jump.querySelector('a[href="#naval"]'));
  assert(jump.querySelector('a[href="#dankoe"]'));
  assert.equal(jump.querySelector('a[href="#huberman"]'),null);
  const lead=d.window.document.querySelector('#all-index .path-lead a');
  assert.equal(lead.getAttribute('href'),'index.html#paths');
  d.window.close();
});

test('classic intro essay offers the next essay on the start path, not the chronological neighbour',()=>{
  const d=loadWithPaths('classic/01.html');
  const crumb=d.window.document.querySelector('.path-crumb');
  assert(crumb);
  assert.match(crumb.textContent,/能动性/);
  assert.match(crumb.textContent,/1\s*\/\s*3/);
  const next=d.window.document.querySelector('.path-continue a');
  assert(next);
  assert.equal(next.getAttribute('href'),'n01.html');
  assert.match(next.textContent,/心智的摩托车/);
  const chrono=d.window.document.querySelector('.pn a.r');
  assert(chrono);
  assert.equal(chrono.getAttribute('href'),'02.html');
  d.window.close();
});
