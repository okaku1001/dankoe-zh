(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
  const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const J = (k, d) => { try { return JSON.parse(get(k)) ?? d; } catch { return d; } };

  const root = $("#review-root");
  if (!root || !window.DKPaths) return;
  const topics = DKPaths.TOPIC_REVIEW || [];
  const store = window.DKNotebook ? new DKNotebook.Store(localStorage, () => {}) : null;
  const notes = store ? store.notes : [];
  const titles = DKPaths.TITLES || {};

  const DZ_LABEL = {
    xingqier: "看清游戏，再写下那个星期二",
    qingxie: "往自己倾斜，还是先不要收窄",
    panduan: "无限杠杆里，判断力从哪练",
    gongzuo: "目标不是拥有一份工作",
    zhuyi: "注意力会改写脑子",
    xiguan: "习惯",
    dongji: "动机",
    shenfen: "身份"
  };

  function emptyTopic() {
    return '<p class="review-empty">这一题还没有划线或回答。从「<a href="index.html#paths">从这里读起</a>」读一条路，或打开一篇，点翻页顶栏的「划线」。</p>';
  }

  let any = false;
  for (const topic of topics) {
    const slugSet = new Set(topic.slugs || []);
    const hl = notes.filter((n) => slugSet.has(n.article)).sort((a, b) => b.updatedAt - a.updatedAt);
    const answers = [];
    for (const key of topic.actKeys || []) {
      const a = J("dk:act:" + key, null);
      if (!a || !a.ans) continue;
      for (const [id, text] of Object.entries(a.ans)) {
        if (text && String(text).trim()) answers.push({ source: "路径练习", id, text: String(text) });
      }
    }
    for (const dz of topic.dz || []) {
      const a = J("dk:act:dz-" + dz, null);
      if (!a || !a.ans) continue;
      for (const [id, text] of Object.entries(a.ans)) {
        if (text && String(text).trim()) answers.push({ source: "对照 · " + (DZ_LABEL[dz] || dz), id, text: String(text) });
      }
    }
    if (!hl.length && !answers.length) continue;
    any = true;
    const sec = document.createElement("section");
    sec.className = "review-topic";
    sec.id = "topic-" + topic.id;
    let body = `<h2>${esc(topic.name)}</h2>`;
    const practice = (DKPaths.PATHS || []).find((p) => p.id === topic.id);
    if (practice && practice.practice) {
      body += `<p class="review-links"><a href="${esc(practice.practice)}">这条路的练习</a></p>`;
    }
    if (hl.length) {
      body += `<h3>我划过的句子</h3><ul class="review-quotes">`;
      for (const r of hl) {
        const q = (r.segments || []).map((s) => s.quote).join(" … ");
        const href = `classic/${esc(r.article)}.html#note=${encodeURIComponent(r.id)}`;
        body += `<li><blockquote>${esc(q)}</blockquote><p class="review-meta"><a href="${href}">${esc(r.title || titles[r.article] || r.article)}</a>`;
        if (r.note) body += ` · 笔记：${esc(r.note.slice(0, 120))}${r.note.length > 120 ? "…" : ""}`;
        body += `</p></li>`;
      }
      body += `</ul>`;
    }
    if (answers.length) {
      body += `<h3>我写下的回答</h3><ul class="review-answers">`;
      for (const a of answers) {
        body += `<li><p class="review-meta">${esc(a.source)}</p><p class="review-ans">${esc(a.text)}</p></li>`;
      }
      body += `</ul>`;
    }
    if (!hl.length && !answers.length) body += emptyTopic();
    sec.innerHTML = body;
    root.append(sec);
  }
  if (!any) {
    root.innerHTML = `<div class="empty-state"><p class="t">还没有可复习的内容</p><p class="d">从「<a href="index.html#paths">从这里读起</a>」选一条路，读完做练习，或打开一篇，点翻页顶栏的「划线」。</p></div>`;
  }
})();
