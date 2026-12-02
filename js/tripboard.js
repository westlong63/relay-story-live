/* Relay Story Live · 여행 상품 고르기 판 ("1,000달러로 여행 상품 만들기")
   줄마다(숙소·교통·식사·활동) 카드 하나씩 골라 예산을 딱 맞게 써요. 비싼 걸 고르면 다른 줄에서 아껴야 해요.
   교사 화면(studio.html)과 학생 디벗(splay.html)이 같이 씁니다. */
(function (g) {
  "use strict";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  /* say: 판매 멘트 문장 틀. {}에 고른 카드의 영어가 들어가요 */
  const DEFAULT = {
    budget: 1000, tiers: [0, 200, 400],
    rows: [
      { key: "country", icon: "🌏", ko: "나라", en: "Where will you go?", say: "Let's go to {}!",
        opts: [{ e: "🏝️", en: "Korea", ko: "한국 (국내)", bg: "sea" }, { e: "🗻", en: "Japan", ko: "일본", bg: "sky" }, { e: "🗽", en: "the USA", ko: "미국", bg: "sea" }] },
      { key: "stay", icon: "🛏️", ko: "숙소", en: "Where will you stay?", say: "You will stay in {}.",
        opts: [{ e: "⛺", en: "a tent", ko: "텐트 캠핑", bg: "land" }, { e: "🏡", en: "a guesthouse", ko: "게스트하우스", bg: "town" }, { e: "🏨", en: "an ocean-view hotel", ko: "바다 전망 호텔", bg: "sea" }] },
      { key: "move", icon: "🧭", ko: "현지 교통", en: "How will you get around?", say: "You will get around {}.",
        opts: [{ e: "🚶", en: "on foot", ko: "걸어서", bg: "land" }, { e: "🚌", en: "by bus", ko: "버스", bg: "town" }, { e: "🚕", en: "by taxi", ko: "택시", bg: "town" }] },
      { key: "food", icon: "🍴", ko: "식사", en: "What will you eat?", say: "You can eat {}.",
        opts: [{ e: "🍜", en: "cup noodles", ko: "컵라면", bg: "table" }, { e: "🍢", en: "street food", ko: "시장 길거리 음식", bg: "town" }, { e: "🍽️", en: "a fancy dinner", ko: "고급 레스토랑", bg: "night" }] },
      { key: "act", icon: "🎯", ko: "활동", en: "What will you do?", say: "You can go {}.",
        opts: [{ e: "🥾", en: "hiking", ko: "등산", bg: "land" }, { e: "🚲", en: "cycling", ko: "자전거 투어", bg: "town" }, { e: "🤿", en: "scuba diving", ko: "스쿠버 다이빙", bg: "sea" }] },
    ],
  };
  const fresh = () => JSON.parse(JSON.stringify(DEFAULT));
  /* 예전 판(나라 줄 없음)에 나라 줄을 맨 위에 끼워 넣고, 모둠이 고른 칸도 한 줄씩 밀어요 */
  function upgrade(board, prods) {
    if (!board || !board.rows || board.rows.some((r) => r.key === "country")) return false;
    board.rows.unshift(JSON.parse(JSON.stringify(DEFAULT.rows[0])));
    for (const p of Object.values(prods || {})) if (Array.isArray(p.pick)) p.pick.unshift(-1);
    return true;
  }
  const picks = (pick) => (Array.isArray(pick) ? pick : []);
  function total(board, pick) { let t = 0; picks(pick).forEach((o, r) => { if (o >= 0 && board.rows[r]) t += +board.tiers[o] || 0; }); return t; }
  function filled(board, pick) { return board.rows.every((_, r) => picks(pick)[r] >= 0); }
  /* ok: 모든 줄을 고르고 예산을 딱 맞게 씀 */
  function status(board, pick) {
    const t = total(board, pick), left = board.budget - t, all = filled(board, pick);
    const ok = all && left === 0;
    const msg = ok ? "예산을 딱 맞게 썼어요 ✓" : left < 0 ? `${-left}달러 넘었어요. 다른 줄에서 아껴요` : !all ? `아직 안 고른 줄이 있어요 · ${left}달러 남음` : `${left}달러가 남았어요. 딱 맞게 써요`;
    return { total: t, left, all, ok, msg };
  }
  function sentences(board, pick) {
    return board.rows.map((row, r) => { const o = picks(pick)[r]; return o >= 0 && row.opts[o] ? row.say.replace("{}", row.opts[o].en) : ""; }).filter(Boolean);
  }
  function chosen(board, pick) {
    return board.rows.map((row, r) => { const o = picks(pick)[r]; return o >= 0 && row.opts[o] ? Object.assign({ row: row.ko, price: board.tiers[o] }, row.opts[o]) : null; }).filter(Boolean);
  }
  const money = (n) => (+n || 0).toLocaleString("en-US");

  /* 판 그리기. opts.mine: 내가 고른 칸 표시·누르기 / opts.dots: {r:{o:[{color,name}]}} 교사 화면에서 모둠별 점 */
  function html(board, pick, opts) {
    opts = opts || {};
    const p = picks(pick), cols = board.tiers.length;
    const head = `<div class="tb-row tb-head" style="--n:${cols}"><div></div>${board.tiers.map((t) => `<div class="tb-tier">${money(t)}달러</div>`).join("")}</div>`;
    const rows = board.rows.map((row, r) => `<div class="tb-row" style="--n:${cols}">
      <div class="tb-label"><span class="tb-ic">${row.icon}</span><b>${esc(row.ko)}</b><span class="learn">${esc(row.en)}</span></div>
      ${row.opts.map((o, i) => {
        const on = p[r] === i, dots = opts.dots && opts.dots[r] && opts.dots[r][i] ? opts.dots[r][i] : [];
        const tag = opts.pick ? "button" : "div";
        return `<${tag} class="tb-card ${on ? "on" : ""}" ${opts.pick ? `data-tb="${r}:${i}" aria-pressed="${on}"` : ""}>
          <span class="tb-pic tb-${esc(o.bg || "land")}"><span class="tb-e">${o.e || ""}</span>${on ? '<span class="tb-ok">✓</span>' : ""}</span>
          <span class="tb-en learn">${esc(o.en)}</span><span class="tb-ko">${esc(o.ko)}</span>
          ${dots.length ? `<span class="tb-dots">${dots.map((d) => `<i style="background:${d.color}" title="${esc(d.name)}"></i>`).join("")}</span>` : ""}
        </${tag}>`;
      }).join("")}</div>`).join("");
    return `<div class="tb ${opts.big ? "tb-big" : ""}">${head}${rows}</div>`;
  }
  function meter(board, pick) {
    const s = status(board, pick), pct = Math.min(100, (100 * s.total) / (board.budget || 1));
    return `<div class="tb-meter ${s.ok ? "ok" : s.left < 0 ? "over" : ""}"><div class="tb-mtop"><span>${money(s.total)} / ${money(board.budget)}달러</span><b>${esc(s.msg)}</b></div><div class="tb-bar"><i style="width:${pct}%"></i></div></div>`;
  }

  const CSS = `
  .tb { display:grid; gap:10px; }
  .tb-row { display:grid; grid-template-columns:minmax(64px,.62fr) repeat(var(--n),1fr); gap:8px; align-items:stretch; }
  .tb-head { align-items:end; }
  .tb-tier { text-align:center; font-weight:800; font-size:16px; color:#5a3d00; background:linear-gradient(#fff6c9,#ffe27a); border-radius:999px; padding:6px 4px; box-shadow:0 0 0 2px #f3cf55, 0 3px 0 #e2b93a; font-variant-numeric:tabular-nums; }
  .tb-label { display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:2px; background:rgba(255,255,255,.85); border-radius:10px; padding:8px 4px; box-shadow:0 0 0 2px var(--frame); }
  .tb-label .tb-ic { font-size:24px; line-height:1; } .tb-label b { font-size:17px; color:var(--navy); } .tb-label .learn { font-size:12px; color:var(--dim); line-height:1.25; }
  .tb-card { display:flex; flex-direction:column; align-items:center; gap:2px; background:#fff; border:0; border-radius:12px; padding:6px 6px 8px; margin:0 !important; width:auto !important; box-shadow:0 0 0 2px var(--frame), 0 4px 10px rgba(13,44,120,.08); font:inherit; color:var(--ink); text-align:center; position:relative; transform:none; text-shadow:none; filter:none; }
  button.tb-card { cursor:pointer; } button.tb-card:active { transform:translateY(1px); }
  .tb-card.on { box-shadow:0 0 0 4px var(--blue), 0 6px 14px rgba(31,86,200,.25); background:#f3f8ff; }
  .tb-pic { position:relative; display:flex; align-items:flex-end; justify-content:center; width:100%; aspect-ratio:4/3; border-radius:8px; overflow:hidden; }
  .tb-pic::before, .tb-pic::after { content:""; position:absolute; background:#fff; border-radius:99px; opacity:.92; }
  .tb-pic::before { left:9%; top:13%; width:24%; height:10%; box-shadow:18% 0 0 #fff; }
  .tb-pic::after { right:12%; top:24%; width:14%; height:7%; opacity:.75; }
  .tb-night::before { width:5px; height:5px; left:14%; top:16%; background:#ffe9a6; box-shadow:none; } .tb-night::after { width:4px; height:4px; right:22%; top:12%; opacity:1; }
  .tb-table::before, .tb-table::after { display:none; }
  .tb-e { position:relative; font-size:clamp(30px, 7vw, 44px); line-height:1; margin-bottom:10%; filter:drop-shadow(0 3px 2px rgba(0,0,0,.18)); }
  .tb-ok { position:absolute; top:5px; right:5px; width:24px; height:24px; border-radius:50%; background:var(--blue); color:#fff; font-size:15px; font-weight:800; display:flex; align-items:center; justify-content:center; box-shadow:0 0 0 2px #fff; }
  .tb-land { background:linear-gradient(#bfe6ff 0 60%, #9bd67f 60% 100%); }
  .tb-town { background:linear-gradient(#cdeaff 0 62%, #e7dccb 62% 100%); }
  .tb-sea { background:linear-gradient(#bfe6ff 0 52%, #5cc0e8 52% 78%, #f3e2b5 78% 100%); }
  .tb-sky { background:linear-gradient(#8fd0ff, #d9f1ff); }
  .tb-table { background:linear-gradient(#fff1d9 0 60%, #e6b67c 60% 100%); }
  .tb-night { background:linear-gradient(#3b4f9a 0 62%, #f4d9a8 62% 100%); }
  .tb-en { font-size:16px; font-weight:800; line-height:1.2; margin-top:4px; color:var(--navy); }
  .tb-ko { font-size:12px; color:var(--dim); line-height:1.2; }
  .tb-dots { display:flex; gap:3px; flex-wrap:wrap; justify-content:center; margin-top:3px; } .tb-dots i { width:12px; height:12px; border-radius:50%; box-shadow:0 0 0 2px #fff; }
  .tb-big .tb-row { gap:12px; } .tb-big .tb-tier { font-size:20px; padding:5px; } .tb-big .tb-label b { font-size:22px; } .tb-big .tb-label .learn { font-size:15px; } .tb-big .tb-label .tb-ic { font-size:32px; }
  .tb-big .tb-e { font-size:44px; margin-bottom:6%; } .tb-big .tb-en { font-size:21px; } .tb-big .tb-ko { font-size:15px; } .tb-big .tb-pic { aspect-ratio:auto; height:clamp(60px, 8vh, 120px); } .tb-big .tb-dots { position:absolute; left:8px; top:8px; margin:0; } .tb-big .tb-card { position:relative; } .tb-big .tb-card { padding:6px 8px 6px; } .tb-big .tb-label { padding:4px; } .tb-big .tb-dots i { width:16px; height:16px; }
  .tb-meter { background:#fff; border-radius:10px; padding:10px 14px; margin:10px 0; box-shadow:0 0 0 2px var(--frame); position:sticky; top:6px; z-index:2; }
  .tb-mtop { display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; font-size:15px; } .tb-mtop span { font-weight:800; font-variant-numeric:tabular-nums; color:var(--navy); }
  .tb-bar { height:10px; background:#e3ebf7; border-radius:99px; overflow:hidden; margin-top:6px; } .tb-bar i { display:block; height:100%; background:#f0b429; border-radius:99px; transition:width .25s; }
  .tb-meter.ok { box-shadow:0 0 0 3px #1e8a4c; } .tb-meter.ok b { color:#1e8a4c; } .tb-meter.ok .tb-bar i { background:#1e8a4c; }
  .tb-meter.over { box-shadow:0 0 0 3px var(--red); } .tb-meter.over b { color:var(--red); } .tb-meter.over .tb-bar i { background:var(--red); }
  .tb-chosen { display:flex; flex-wrap:wrap; gap:6px; margin:8px 0 4px; } .tb-chosen span { background:#f3f8ff; border-radius:999px; padding:4px 10px; font-size:14px; box-shadow:0 0 0 1px var(--frame); }
  `;
  function injectCss() { if (typeof document === "undefined" || document.getElementById("tbCss")) return; const s = document.createElement("style"); s.id = "tbCss"; s.textContent = CSS; document.head.appendChild(s); }
  function chosenHtml(board, pick) { const c = chosen(board, pick); return c.length ? `<div class="tb-chosen learn">${c.map((x) => `<span>${x.e} ${esc(x.en)}</span>`).join("")}</div>` : ""; }

  const TripBoard = { DEFAULT, fresh, upgrade, total, filled, status, sentences, chosen, html, meter, chosenHtml, injectCss, money };
  g.TripBoard = TripBoard;
  if (typeof module !== "undefined" && module.exports) module.exports = TripBoard;
})(typeof window !== "undefined" ? window : globalThis);
