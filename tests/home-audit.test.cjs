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

test('catalogue title search only filters Dan Koe cards',()=>{
  const d=load('all.html');
  const w=d.window,q=w.document.querySelector('#q');
  assert(q,'search lives on the catalogue page');
  q.value='能动性';
  q.dispatchEvent(new w.Event('input',{bubbles:true}));
  const vis=sel=>[...w.document.querySelectorAll(sel)].filter(el=>el.style.display!=='none').length;
  const naval=vis('#naval .card');
  const dankoe=vis('#dankoe .card');
  const navalTotal=w.document.querySelectorAll('#naval .card').length;
  assert.equal(naval,navalTotal,'Naval cards must stay visible while searching Dan Koe titles');
  assert.ok(dankoe<w.document.querySelectorAll('#dankoe .card').length);
  const empty=w.document.querySelector('#dankoe-empty');
  if(dankoe===0) assert.equal(empty.hidden,false);
  else assert.equal(empty.hidden,true);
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
  assert.match(lead,/Huberman/);
  assert.equal(lead.split('。').filter(Boolean).length,1);
  const nav=doc.querySelector('.tnav');
  assert.equal(nav.querySelector('a[href="all.html#naval"]').textContent,'纳瓦尔');
  assert.equal(nav.querySelector('a[href="all.html#dankoe"]').textContent,'Dan Koe');
  assert.equal(nav.querySelector('a[href="all.html#huberman"]').textContent,'Huberman');
  assert(nav.querySelector('a[href="duizhao/index.html"]'));
  d.window.close();
});

test('catalogue page keeps every Naval and Dan Koe entry plus Huberman anchor',()=>{
  const d=load('all.html');
  const doc=d.window.document;
  assert(doc.getElementById('naval'));
  assert(doc.getElementById('dankoe'));
  assert(doc.getElementById('huberman'));
  const hrefs=[...doc.querySelectorAll('#naval .card, #dankoe .card')].map(a=>a.getAttribute('href'));
  assert.equal(hrefs.filter(h=>/^a\/n\d+\.html$/.test(h)).length,12);
  assert.equal(hrefs.filter(h=>/^a\/\d+\.html$/.test(h)).length,24);
  assert(hrefs.includes('naval-posts.html'));
  assert(hrefs.includes('naval-posts-2025.html'));
  assert(hrefs.includes('posts.html'));
  assert(doc.querySelector('#q'));
  d.window.close();
});
