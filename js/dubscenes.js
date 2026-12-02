/* Relay Story Live · 더빙 예시 장면
   모두 영화사·배급사 공식 채널에 올라온 예고편이에요 (영상을 복사하지 않고 유튜브 플레이어로 틀어요).
   표현 6개는 장면에 어울리게 미리 골라 둔 것이라 실제 대사와 다를 수 있어요. 실제 대사는 선생님이 영상을 보며 넣어요.
   천만: 한국 관객 1,000만 명이 넘은 영화 */
(function (global) {
  "use strict";
  const yt = (id) => "https://www.youtube.com/watch?v=" + id;
  const X = (pairs) => pairs.map(([en, ko]) => ({ en, ko }));
  global.RSL_DUB_SCENES = [
    {
      id: "zootopia", title: "Zootopia", titleKo: "주토피아", year: 2016, rating: "전체", url: yt("bY73vFGhSVk"), segs: 6,
      chars: ["Judy", "Nick", "Flash"],
      note: "디즈니 공식 예고편. 나무늘보 플래시가 일하는 차량 등록소 장면 하나로 이어져 있어요.",
      exprs: X([["I'm in a hurry.", "저 급해요."], ["How can I help you?", "무엇을 도와드릴까요?"], ["Hurry up, please!", "제발 서둘러 주세요!"],
        ["Do you want to hear a joke?", "농담 하나 들을래?"], ["That's so funny!", "진짜 웃기다!"], ["Thank you so much!", "정말 고마워요!"]]),
    },
    {
      id: "insideout", title: "Inside Out", titleKo: "인사이드 아웃", year: 2015, rating: "전체", url: yt("_MC3XuMvsDI"), segs: 6,
      chars: ["Riley", "Mom", "Dad", "Anger"],
      note: "픽사 공식 예고편. 라일리 가족의 저녁 식사를 머릿속 감정들의 눈으로 보여 줘요.",
      exprs: X([["How was your first day of school?", "학교 첫날 어땠어?"], ["It was fine.", "괜찮았어요."], ["Is something wrong?", "무슨 일 있니?"],
        ["What's going on?", "무슨 일이야?"], ["Don't talk to me like that!", "나한테 그렇게 말하지 마!"], ["Go to your room!", "네 방으로 가!"]]),
    },
    {
      id: "insideout2", title: "Inside Out 2", titleKo: "인사이드 아웃 2", year: 2024, rating: "전체", url: yt("VWavstJydZU"), segs: 4,
      chars: ["Joy", "Anxiety", "Sadness", "Anger"],
      note: "픽사 공식 티저 예고편. 사춘기가 된 라일리의 머릿속에 새 감정 '불안'이 찾아와요.",
      exprs: X([["Who are you?", "누구세요?"], ["I'm new here.", "저 여기 처음 왔어요."], ["Where should I put these?", "이거 어디에 둘까요?"],
        ["What's happening?", "무슨 일이 일어나는 거야?"], ["Don't worry!", "걱정 마!"], ["We need a plan.", "계획이 필요해."]]),
    },
    {
      id: "frozen", title: "Frozen", titleKo: "겨울왕국", year: 2013, rating: "전체", million: true, url: yt("TbQm5doF_Uc"), segs: 6,
      chars: ["Anna", "Kristoff", "Olaf", "Elsa"],
      note: "디즈니 공식 예고편. 안나가 언니 엘사를 찾아 크리스토프, 올라프와 눈 덮인 산으로 떠나요.",
      exprs: X([["I like warm hugs!", "난 따뜻한 포옹이 좋아!"], ["Do you want to build a snowman?", "눈사람 만들래?"], ["I need your help.", "네 도움이 필요해."],
        ["Follow me!", "날 따라와!"], ["Are you okay?", "괜찮아?"], ["Let's go!", "가자!"]]),
    },
    {
      id: "aladdin", title: "Aladdin", titleKo: "알라딘", year: 2019, rating: "전체", million: true, url: yt("9g5knnlF7Zo"), segs: 4,
      chars: ["Aladdin", "Jasmine", "Jafar", "Genie"],
      note: "디즈니 공식 티저 예고편 (2019 실사 영화).",
      exprs: X([["Do you trust me?", "나를 믿어?"], ["Run!", "뛰어!"], ["Be careful.", "조심해."],
        ["I have a wish.", "나 소원이 있어."], ["Where are you going?", "어디 가는 거야?"], ["This way!", "이쪽이야!"]]),
    },
    {
      id: "endgame", title: "Avengers: Endgame", titleKo: "어벤져스: 엔드게임", year: 2019, rating: "12세", million: true, url: yt("TcMBFSGVi1c"), segs: 6,
      chars: ["Tony", "Steve", "Natasha", "Bruce"],
      note: "마블 공식 예고편 (2분 26초). 우주에 홀로 남은 토니와 지구에 남은 어벤져스의 이야기예요.",
      exprs: X([["Whatever it takes.", "무슨 일이 있어도 해낼 거야."], ["We lost.", "우리가 졌어."], ["We have to try.", "해 봐야 해."],
        ["I'm with you.", "나도 함께할게."], ["Don't give up.", "포기하지 마."], ["Let's do this.", "해 보자."]]),
    },
    {
      id: "interstellar", title: "Interstellar", titleKo: "인터스텔라", year: 2014, rating: "12세", million: true, url: yt("ePbKGoIGAXY"), segs: 6,
      chars: ["Cooper", "Murph", "Brand", "Professor"],
      note: "공식 예고편 3. 지구를 구하러 우주로 떠나는 아빠 쿠퍼와 딸 머피의 이야기예요.",
      exprs: X([["Don't go!", "가지 마!"], ["I'll come back.", "돌아올게."], ["I promise.", "약속할게."],
        ["We'll find a way.", "우린 방법을 찾을 거야."], ["I'm proud of you.", "네가 자랑스러워."], ["Are you ready?", "준비됐어?"]]),
    },
    {
      id: "elemental", title: "Elemental", titleKo: "엘리멘탈", year: 2023, rating: "전체", url: yt("hXzcyx9V0xw"), segs: 4,
      chars: ["Ember", "Wade", "Bernie"],
      note: "픽사 공식 예고편. 불 원소 앰버와 물 원소 웨이드가 만나 서로 다른 점을 알아 가요.",
      exprs: X([["Don't touch me!", "나 만지지 마!"], ["We're so different.", "우린 너무 달라."], ["I'm sorry!", "미안해!"],
        ["Can I try?", "나도 해 봐도 돼?"], ["You're amazing!", "너 정말 대단해!"], ["Watch this!", "이거 봐!"]]),
    },
    {
      id: "extremejob", title: "Extreme Job", titleKo: "극한직업", year: 2019, rating: "15세", million: true, url: yt("l34Gwu6QaLQ"), segs: 4,
      chars: ["Captain Ko", "Jang", "Ma", "Young-ho"],
      note: "CJ ENM 공식 해외 티저. 잠복근무를 하려고 치킨집을 차린 형사들이 치킨 맛집으로 유명해져요. 15세 관람가 영화라 장면을 먼저 봐 주세요.",
      exprs: X([["Welcome!", "어서 오세요!"], ["Two fried chickens, please.", "치킨 두 마리 주세요."], ["This is delicious!", "이거 정말 맛있어요!"],
        ["We are the police.", "우리는 경찰이야."], ["Don't move!", "움직이지 마!"], ["What should we do now?", "이제 어떡하지?"]]),
    },
    {
      id: "odefather", title: "Ode to My Father", titleKo: "국제시장", year: 2014, rating: "12세", million: true, url: yt("bcbt7eGbYLo"), segs: 6,
      chars: ["Deok-su", "Dad", "Young-ja", "Dal-gu"],
      note: "해외 공식 예고편. 전쟁 때 헤어진 아버지와 한 약속을 지키며 가족을 위해 살아온 덕수의 이야기예요.",
      exprs: X([["I'll take care of the family.", "제가 가족을 지킬게요."], ["Don't worry about me.", "제 걱정은 마세요."], ["I miss you.", "보고 싶어요."],
        ["I kept my promise.", "약속 지켰어요."], ["Let's go home.", "집에 가자."], ["I'm proud of you.", "네가 자랑스럽다."]]),
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
