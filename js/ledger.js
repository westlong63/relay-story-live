/* Relay Story Live · 누적 문장 수 (Obj 2-2, 2026-12-09)
   수업(릴레이 소설·더빙)마다 학생이 앱에서 만든 영어 문장 수를 이 컴퓨터에 모아 둡니다.
   4차시가 끝나면 표 하나로 보고 CSV로 내려받아요. 학생은 디벗(기기)별 id로 이어져요. */
(function (global) {
  "use strict";
  const KEY = "rsl-ledger", MAX = 40;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } };
  const save = (L) => { try { localStorage.setItem(KEY, JSON.stringify(L.slice(-MAX))); } catch (e) {} };
  const curCls = () => (global.RSLBus && RSLBus.cls ? RSLBus.cls.cur() : "");
  const mine = () => { const c = curCls(); return c ? load().filter((e) => e.cls === c) : load(); };
  const KIND = { relay: "릴레이", dub: "더빙", trip: "여행" };
  const day = (t) => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()}`; };

  /* rows: [{ pid, name, team, n }] */
  function record(kind, S, title, rows) {
    if (!S || !S.created || !rows.some((r) => r.n > 0)) return;
    const id = `${kind}:${S.room || ""}:${S.created}`, L = load();
    let e = L.find((x) => x.id === id);
    if (!e) { e = { id, kind, at: S.created, title: "", rows: {}, cls: curCls() }; L.push(e); }
    e.title = title || e.title; e.rows = {};
    for (const r of rows) e.rows[r.pid] = { name: r.name, team: r.team, n: r.n };
    L.sort((a, b) => a.at - b.at); save(L);
  }
  let tm = null, last = "";
  function soon(kind, S, title, rowsFn) { clearTimeout(tm); tm = setTimeout(() => { const rows = rowsFn(), k = JSON.stringify(rows); if (k !== last) { last = k; record(kind, S, title, rows); } }, 2500); }

  function table() {
    const L = mine(), ppl = {};
    for (const e of L) for (const [pid, r] of Object.entries(e.rows)) { const p = (ppl[pid] = ppl[pid] || { pid, name: r.name, team: r.team, n: {} }); p.name = r.name; p.team = r.team; p.n[e.id] = r.n; }
    const people = Object.values(ppl).sort((a, b) => String(a.team).localeCompare(String(b.team)) || a.name.localeCompare(b.name));
    const avg = L.map((e) => { const v = Object.values(e.rows).map((r) => r.n); return v.length ? Math.round((10 * v.reduce((a, b) => a + b, 0)) / v.length) / 10 : 0; });
    const two = L.map((e) => { const v = Object.values(e.rows); return v.length ? Math.round((100 * v.filter((r) => r.n >= 2).length) / v.length) : 0; });
    return { L, people, avg, two };
  }
  function csv() {
    const { L, people, avg, two } = table(), q = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`, rows = [];
    const add = (...r) => rows.push(r.map(q).join(","));
    add("[누적 영어 문장 수 · Obj 2-2] 앱에서 만든 영어 문장 (릴레이 소설: 이어 쓰기 · 더빙: 빈칸 대사 + 녹음한 대사)");
    add("닉네임", "모둠", ...L.map((e) => `${day(e.at)} ${KIND[e.kind] || e.kind} · ${e.title}`), "합계", "참여 차시");
    for (const p of people) { const v = L.map((e) => p.n[e.id]); add(p.name, p.team, ...v.map((x) => (x == null ? "" : x)), v.reduce((a, b) => a + (b || 0), 0), v.filter((x) => x != null).length); }
    add(); add("1인 평균", "", ...avg); add("두 문장 이상 (%)", "", ...two);
    return "﻿" + rows.join("\r\n");
  }
  function open() {
    const { L, people, avg, two } = table();
    if (!global.TeacherUI || !TeacherUI.box) return;
    const head = L.map((e) => `<th title="${esc(e.title)}">${day(e.at)}<br><small>${KIND[e.kind] || e.kind}</small></th>`).join("");
    const body = people.map((p) => `<tr><td>${esc(p.name)}<small>${esc(p.team)}</small></td>${L.map((e) => `<td>${p.n[e.id] == null ? "·" : p.n[e.id]}</td>`).join("")}</tr>`).join("");
    const html = `<h2>누적 영어 문장 수 <span class="dim" style="font-size:15px">${esc(curCls() || "이 컴퓨터")} · ${L.length}차시</span></h2>
      ${L.length ? `<div style="overflow:auto;max-height:52vh"><table class="ledger"><tr><th></th>${head}</tr>
        <tr class="avg"><td>1인 평균</td>${avg.map((a) => `<td>${a}</td>`).join("")}</tr><tr class="avg"><td>2문장 이상</td>${two.map((a) => `<td>${a}%</td>`).join("")}</tr>${body}</table></div>`
        : `<p class="dim">아직 기록이 없어요. 이어 쓰기나 더빙을 하면 차시마다 쌓여요.</p>`}
      <div class="ctrl" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="primary" id="lgCsv" ${L.length ? "" : "disabled"}>CSV 내려받기</button><button class="ghost" id="lgClr" ${L.length ? "" : "disabled"}>기록 비우기</button><button data-tclose>닫기</button></div>`;
    const { ov, close } = TeacherUI.box(html, "wide");
    ov.querySelector("#lgCsv").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv()], { type: "text/csv;charset=utf-8" })); a.download = `누적문장수_${curCls() ? curCls() + "_" : ""}${new Date().toISOString().slice(0, 10)}.csv`; a.click(); };
    ov.querySelector("#lgClr").onclick = () => { if (confirm("이 반의 누적 기록을 지울까요?")) { const c = curCls(); save(c ? load().filter((e) => e.cls !== c) : []); close(); } };
  }
  global.RSLLedger = { record, soon, open, csv, load };
})(window);
