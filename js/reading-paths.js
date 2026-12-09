/* Shared reading-path helpers for the home, catalogue, typographic and slide readers. */
(() => {
  const TITLES = {
    "01": "未来十年最重要的一项技能",
    "02": "如果你兴趣广泛，别浪费接下来的 2–3 年",
    "03": "如何用一天时间，彻底修正你的整个人生",
    "04": "如何聪明地表达自己",
    "05": "完全指南：如何随时开启极致专注",
    "06": "当工作失去意义时，工作的未来",
    "07": "如何像战略天才一样思考（5D 思维）",
    "08": "人类 3.0：一张通往前 1% 的地图",
    "09": "如何变得有创造力到“感觉像在犯规”",
    "10": "我求你多写点随笔",
    "11": "人生是一场心智游戏，这样你才能赢",
    "12": "如何熬过 AI 大规模替代（并逃离工资奴役）",
    "13": "21 世纪最赚钱的技能（不是 AI）",
    "14": "拯救了我的大脑（和我的未来）的写作习惯",
    "15": "如何记住你读过的一切（别再努力去记了）",
    "16": "战略思维的艺术（如何取得惊人的成功）",
    "17": "给我 20 分钟，我让你无法被操纵",
    "18": "我们正处在数字文艺复兴之中，请好好利用它",
    "19": "想成功，你就得“妄想”",
    "20": "如何变得自律到令人发指",
    "21": "完整课程：如何把你的兴趣变成一门赚钱的生活方式生意",
    "22": "网红已死，体验时代已经到来",
    "23": "2027 年最赚钱的 AI 生意",
    "24": "改变我一生的深度工作法：每天早上 1 小时",
    n01: "心智的摩托车",
    n02: "44 条关于人性的残酷真相",
    n03: "与纳瓦尔的长谈（宝典五周年）",
    n04: "在竞技场里",
    n05: "精选你的人",
    n06: "「什么都不会发生」已经结束",
    n07: "浪费 token，节省时间",
    n08: "氛围编程硬件",
    n09: "监管的前沿",
    n10: "回到代码",
    n11: "出售真相",
    n12: "AI 工业革命"
  };
  /* Growth-question paths first; more-theme paths keep mind/create. Duizhao is separate on the home page. */
  const PATHS = [
    { id: "agency", name: "能动性", slugs: ["01", "n01", "n04"], practice: "paths/agency.html#practice" },
    { id: "day", name: "一天怎么过", slugs: ["03"], practice: "paths/day.html#practice" },
    { id: "identity", name: "身份", slugs: ["08", "11", "19"], practice: "paths/identity.html#practice" },
    { id: "judgment", name: "判断力", slugs: ["07", "10", "16", "n03"], practice: "paths/judgment.html#practice" },
    { id: "focus", name: "专注与习惯", slugs: ["05", "20", "24"], practice: "paths/focus.html#practice" },
    { id: "mind", name: "思维与学习", slugs: ["04", "09", "15", "17"] },
    { id: "create", name: "创作与商业", slugs: ["02", "06", "12", "13", "14", "18", "21", "22", "23"] }
  ];
  const TOPIC_REVIEW = [
    { id: "agency", name: "能动性", slugs: ["01", "n01", "n04"], actKeys: ["path-agency"], dz: ["gongzuo"] },
    { id: "day", name: "一天怎么过", slugs: ["03", "n02"], actKeys: ["path-day"], dz: ["xingqier"] },
    { id: "identity", name: "身份", slugs: ["08", "11", "19"], actKeys: ["path-identity"], dz: ["qingxie", "shenfen"] },
    { id: "judgment", name: "判断力", slugs: ["07", "10", "16", "n03"], actKeys: ["path-judgment"], dz: ["panduan"] },
    { id: "focus", name: "专注与习惯", slugs: ["05", "20", "24"], actKeys: ["path-focus"], dz: ["zhuyi", "xiguan", "dongji"] },
    { id: "create", name: "创作与商业", slugs: ["02", "06", "12", "13", "14", "18", "21", "22", "23"], actKeys: [], dz: [] },
    { id: "mind", name: "思维与学习", slugs: ["04", "09", "15", "17"], actKeys: [], dz: [] }
  ];
  const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
  const title = (slug) => TITLES[slug] || "";
  const context = (slug) => {
    for (const path of PATHS) {
      const index = path.slugs.indexOf(slug);
      if (index >= 0) {
        return {
          path,
          index,
          total: path.slugs.length,
          prev: index > 0 ? path.slugs[index - 1] : null,
          next: index < path.slugs.length - 1 ? path.slugs[index + 1] : null
        };
      }
    }
    return null;
  };
  const lastSlug = (last) => (typeof last === "string" ? last : last && last.slug) || "";
  const lastTitle = (last) => {
    if (last && typeof last === "object" && last.title) return last.title;
    return title(lastSlug(last));
  };
  const practiceHref = (path, root) => {
    if (!path || !path.practice) return null;
    const r = root || "";
    return r + path.practice;
  };
  window.DKPaths = { TITLES, PATHS, TOPIC_REVIEW, esc, title, context, lastSlug, lastTitle, practiceHref };
})();
