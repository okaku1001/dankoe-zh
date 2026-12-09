/* Path and duizhao "先问自己" answers — same localStorage shape as action cards. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } };
  const J = (k, d) => { try { return JSON.parse(get(k)) ?? d; } catch { return d; } };
  const W = (k, v) => put(k, JSON.stringify(v));

  function bind(root) {
    const box = root || document;
    $$('.path-ask[data-act]', box).forEach((sec) => {
      const key = 'dk:act:' + sec.dataset.act;
      const saved = () => $('.path-ask-saved', sec);
      const data = () => J(key, { checks: {}, ans: {} });
      $$('.path-ask-item[data-id]', sec).forEach((item) => {
        const id = item.dataset.id;
        const ta = $('textarea', item);
        if (!ta) return;
        const cur = data();
        if (cur.ans[id]) ta.value = cur.ans[id];
        let t;
        ta.addEventListener('input', () => {
          clearTimeout(t);
          t = setTimeout(() => {
            const a = data();
            a.ans[id] = ta.value;
            if (W(key, a)) {
              const el = saved();
              if (el) { el.textContent = '已保存到本机'; setTimeout(() => { el.textContent = ''; }, 1600); }
            }
          }, 280);
        });
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => bind());
  else bind();
  window.DKPathPractice = { bind };
})();
