/* 선생님 화면 공통 (host.html, studio.html)
   - 아래 이동 막대: ◀ 이전 단계 · 다음 단계 ▶, 가운데에 단계 점과 늦게 온 학생 코드
   - 초기화 창: 이 단계만 다시 / 처음부터 (학생 그대로) / 새 수업
   - ⚙ 메뉴: 결과 내려받기, 자가평가, 설정
   - 짧은 안내 한 줄 + 펼치는 안내 멘트 */
(function (global) {
  "use strict";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const el = (id, cls, parent) => {
    let d = document.getElementById(id);
    if (!d) { d = document.createElement("div"); d.id = id; if (cls) d.className = cls; (parent || document.body).appendChild(d); }
    return d;
  };
  const TUI = {};

  /* 안내 한 줄. script를 주면 오른쪽에 "안내 멘트"가 붙고 누르면 펼쳐져요 */
  /* 화면을 다시 그려도 펼친 안내 멘트는 펼친 채로 */
  const sayOpen = new Set(), hkey = (t) => { let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return "k" + (h >>> 0).toString(36); };
  document.addEventListener("toggle", (e) => { const d = e.target; if (d && d.matches && d.matches("details.say[data-k]")) d.open ? sayOpen.add(d.dataset.k) : sayOpen.delete(d.dataset.k); }, true);
  TUI.guide = (line, script) => { const k = script ? hkey(script) : "";
    return `<div class="guide g1"><span class="gl">${line}</span>${script ? `<details class="say" data-k="${k}"${sayOpen.has(k) ? " open" : ""}><summary>안내 멘트</summary><div class="sayq">${script}</div></details>` : ""}</div>`; };

  /* 아래 이동 막대. spec = { prev:{label,fn}|null, next:{label,fn,disabled,note}|null, steps:[이름], at:번호, late:{code,svg,url}|null } */
  TUI.nav = (spec) => {
    document.body.classList.add("tui");
    const bar = el("tnav", "tnav");
    const btn = (k, o) => !o ? `<span class="tsp"></span>` :
      `<button id="${k === "prev" ? "navPrev" : "navNext"}" class="${k === "prev" ? "tprev" : "tnext primary"}" ${o.disabled ? "disabled" : ""}>${k === "prev" ? `<small>이전</small>${esc(o.label)}` : `<small>${esc(o.note || "다음")}</small>${esc(o.label)}`}</button>`;
    const mid = `<div class="tmid"><div class="tdots" title="${esc(spec.steps[spec.at] || "")}">${spec.steps.map((s, i) => `<i class="${i === spec.at ? "on" : i < spec.at ? "done" : ""}" title="${esc(s)}"></i>`).join("")}</div>
      <span class="tstep">${spec.at + 1} / ${spec.steps.length} · <b>${esc(spec.steps[spec.at] || "")}</b></span>
      ${spec.late ? `<span class="tlate" id="navLate" title="QR 크게 보기">${spec.late.svg}<span>늦게 온 학생<br><b>${esc(spec.late.code)}</b></span></span>` : ""}</div>`;
    const key = JSON.stringify([spec.prev && [spec.prev.label], spec.next && [spec.next.label, spec.next.disabled, spec.next.note], spec.at, spec.late && spec.late.code]);
    if (bar._key !== key) { bar._key = key; bar.innerHTML = btn("prev", spec.prev) + mid + btn("next", spec.next); }
    const p = document.getElementById("navPrev"), n = document.getElementById("navNext"), l = document.getElementById("navLate");
    if (p) p.onclick = () => spec.prev.fn();
    if (n) n.onclick = () => spec.next.fn();
    if (l) l.onclick = () => TUI.qr(spec.late);
  };

  /* 덮개 창 하나 (초기화, QR) */
  function overlay(html, cls) {
    const ov = el("tov", "tov"); ov.hidden = false;
    ov.innerHTML = `<div class="tbox ${cls || ""}">${html}</div>`;
    const close = () => { ov.hidden = true; ov.innerHTML = ""; document.removeEventListener("keydown", onKey); };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    ov.onclick = (e) => { if (e.target === ov) close(); };
    ov.querySelectorAll("[data-tclose]").forEach((b) => (b.onclick = close));
    return { ov, close };
  }
  TUI.close = () => { const ov = document.getElementById("tov"); if (ov) { ov.hidden = true; ov.innerHTML = ""; } };

  /* 초기화: opts = [{ icon, title, sub, fn, danger }] */
  TUI.reset = (opts) => {
    const { ov, close } = overlay(`<h2>↺ 초기화</h2>
      ${opts.map((o, i) => `<button class="topt ${o.danger ? "danger" : ""}" data-ti="${i}">${o.icon ? `<span class="ic">${o.icon}</span>` : ""}<span><b>${esc(o.title)}</b><small>${esc(o.sub)}</small></span></button>`).join("")}
      <button class="tcancel" data-tclose>취소</button>`, "treset");
    ov.querySelectorAll("[data-ti]").forEach((b) => (b.onclick = () => { close(); opts[+b.dataset.ti].fn(); }));
  };

  TUI.qr = (late) => { overlay(`<div class="tqr">${late.big || late.svg}</div><div class="dim">참여 코드</div><div class="tcode">${esc(late.code)}</div>${late.url ? `<div class="dim turl">${esc(late.url)}</div>` : ""}<button class="tcancel" data-tclose>닫기</button>`, "tqrbox"); };

  /* 반 고르기: 반마다 수업 코드·진행 상태·문장 수를 따로 저장 */
  TUI.classPick = () => {
    const C = global.RSLBus && RSLBus.cls; if (!C) return;
    const cur = C.cur(), L = C.list();
    const { ov, close } = overlay(`<h2>반 선택</h2>
      <div class="tcls">${L.map((n) => `<button class="topt ${n === cur ? "on" : ""}" data-cls="${esc(n)}"><span><b>${esc(n)}</b><small>${n === cur ? "지금 반" : C.map()[n] ? "이어서 열기" : "새 수업"}</small></span></button>`).join("")}</div>
      <div class="tclsadd"><input id="clsName" maxlength="12" placeholder="예: 3-1반"><button class="primary" id="clsAdd">추가</button></div>
      <button class="tcancel" data-tclose>닫기</button>`, "treset");
    const go = (n) => { if (!n || n === cur) return close(); C.use(n); const q = new URLSearchParams(location.search); q.delete("r"); location.search = q.toString() ? "?" + q : ""; if (!q.toString()) location.reload(); };
    ov.querySelectorAll("[data-cls]").forEach((b) => (b.onclick = () => go(b.dataset.cls)));
    const inp = ov.querySelector("#clsName"); inp.focus();
    ov.querySelector("#clsAdd").onclick = () => go(inp.value.trim());
    inp.onkeydown = (e) => { if (e.key === "Enter") go(inp.value.trim()); };
  };
  TUI.classLabel = () => { const C = global.RSLBus && RSLBus.cls; return (C && C.cur()) || "반 선택"; };

  /* ⚙ 메뉴: items = [{ label, fn } | { seg:{ label, value, options:[[값, 글]], fn } } | { sep:true }] */
  TUI.menu = (anchor, items) => {
    const m = el("tmenu", "tmenu");
    if (!m.hidden && m.childNodes.length) { m.hidden = true; return; }
    m.hidden = false;
    m.innerHTML = items.map((it, i) => it.sep ? `<hr>` : it.seg
      ? `<div class="tseg"><div class="dim">${esc(it.seg.label)}</div><div class="segs">${it.seg.options.map(([v, t]) => `<button data-mi="${i}" data-v="${esc(v)}" class="${String(it.seg.value) === String(v) ? "on" : ""}">${esc(t)}</button>`).join("")}</div></div>`
      : `<button data-mi="${i}">${it.label}</button>`).join("");
    const r = anchor.getBoundingClientRect();
    m.style.top = Math.round(r.bottom + 8) + "px"; m.style.right = Math.max(8, Math.round(innerWidth - r.right)) + "px";
    m.querySelectorAll("[data-mi]").forEach((b) => (b.onclick = () => {
      const it = items[+b.dataset.mi];
      if (it.seg) { it.seg.fn(b.dataset.v); it.seg.value = b.dataset.v; m.querySelectorAll(`[data-mi="${b.dataset.mi}"]`).forEach((x) => x.classList.toggle("on", x === b)); return; }
      m.hidden = true; it.fn();
    }));
    setTimeout(() => {
      const off = (e) => { if (!m.contains(e.target) && e.target !== anchor) { m.hidden = true; document.removeEventListener("pointerdown", off); } };
      document.addEventListener("pointerdown", off);
    });
  };

  TUI.box = (html, cls) => overlay(html, cls);
  /* 같은 수업 코드를 다른 탭에서 열었을 때: 이 화면은 멈춰요 */
  TUI.lost = (kind) => {
    const ov = el("tlost", "tov"); ov.hidden = false; ov.style.zIndex = 90;
    const what = kind === "dub" ? "더빙" : kind === "relay" ? "릴레이 소설" : "다른 활동";
    ov.innerHTML = `<div class="tbox" style="text-align:center"><h2>다른 화면에서 이 수업을 열었어요</h2>
      <p class="dim">지금은 <b>${esc(what)}</b> 화면이 진행해요. 이 화면은 멈췄어요.</p>
      <button class="primary" onclick="location.reload()" style="width:100%;margin-top:8px">여기서 다시 이어 하기</button></div>`;
  };
  global.TeacherUI = TUI;
})(window);
