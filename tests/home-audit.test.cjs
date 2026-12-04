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

test('homepage title search only filters Dan Koe cards',()=>{
  const d=load('index.html');
  const w=d.window,q=w.document.querySelector('#q');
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

test('start paths appear before the full catalogue',()=>{
  const d=load('index.html');
  const html=d.window.document.body.innerHTML;
  const paths=html.indexOf('id="paths"')>=0?html.indexOf('id="paths"'):html.indexOf("id='paths'");
  const naval=html.indexOf('id="naval"');
  // query the live DOM instead
  const pathsEl=d.window.document.getElementById('paths');
  const navalEl=d.window.document.getElementById('naval');
  assert(pathsEl && navalEl);
  assert.equal(pathsEl.compareDocumentPosition(navalEl) & d.window.Node.DOCUMENT_POSITION_FOLLOWING, d.window.Node.DOCUMENT_POSITION_FOLLOWING);
  assert.match(pathsEl.querySelector('h2').textContent,/从这里读起/);
  assert(pathsEl.querySelector('.more-paths'));
  d.window.close();
});
