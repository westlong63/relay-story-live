/* 화면마다 "이 활동을 하면 무엇을 할 수 있는지" 한 줄 (2026-12-18 교사 피드백: 한 화면이 무엇을 전하려는지 분명하게) */
(function (g) {
  const G = {
    dub: {
      watch: "장면을 보고 인물의 감정을 영어로 말할 수 있어요",
      words: "핵심 표현 6개를 듣고 뜻을 알 수 있어요",
      script: "영어 대본을 읽고 내 역할을 정할 수 있어요",
      write: "핵심 표현으로 빈칸 대사를 만들 수 있어요",
      record: "감정을 살려 영어 대사를 말할 수 있어요",
      stage: "친구들의 더빙을 보고 감정과 미션을 맞힐 수 있어요",
      awards: "친구들의 잘한 점을 찾아 칭찬할 수 있어요",
    },
    relay: {
      topic: "장면을 보고 이야기의 시작을 떠올릴 수 있어요",
      words: "오늘의 단어를 듣고 이야기에 쓸 수 있어요",
      write: "문장 틀로 이야기를 2~4문장 이어 쓸 수 있어요",
      video: "우리가 쓴 영어 문장이 영상이 되는 걸 볼 수 있어요",
      watch: "친구들의 이야기를 보고 칭찬할 수 있어요",
    },
  };
  const N = {
    dub: { watch: "장면 보기", words: "핵심 표현", script: "대본 받기", write: "대사 만들기", record: "모둠 더빙", stage: "감상·맞히기", awards: "시상" },
    relay: { topic: "장면 보기", words: "단어 게임", write: "이어 쓰기", video: "AI 영상", watch: "감상·칭찬" },
  };
  g.RSLGoal = {
    text: (kind, phase) => (G[kind] || {})[phase] || "",
    html(kind, phase) { const t = this.text(kind, phase); return t ? `<div id="goal" class="in"><b>${(N[kind] || {})[phase] || "목표"}</b><span>${t}</span></div>` : ""; },
    show(kind, phase) {
      let el = document.getElementById("goal");
      if (!el) { const m = document.getElementById("main"); if (!m) return; el = document.createElement("div"); el.id = "goal"; m.parentNode.insertBefore(el, m); }
      const t = this.text(kind, phase); el.hidden = !t; el.innerHTML = t ? `<b>${(N[kind] || {})[phase] || "목표"}</b><span>${t}</span>` : "";
    },
  };
})(window);
