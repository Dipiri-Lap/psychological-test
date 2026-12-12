const fs = require('fs');
const path = require('path');

const BASE = 'https://testlab.tmhub.co.kr';

const TEST_META = {
  sbti: { title: 'SBTI 성격 유형 테스트', desc: '나의 숨겨진 본능은? (30문항)', img: '/images/sbti/thumb.webp' },
  jealousy: { title: '질투 유형 테스트', desc: '쿨한 척하지만 속은 부글부글?', img: '/images/jealousy/thumb.webp' },
  attachment: { title: '애착 유형 테스트', desc: '안정형? 불안형? 회피형?', img: '/images/attachment/thumb.webp' },
  brain: { title: '좌뇌 우뇌 테스트', desc: '나는 논리파? 감성파?', img: '/images/brain/thumb.webp' },
  fingerlove: { title: '손가락 연애 스타일', desc: '손가락 하나로 알아보는 나의 연애 스타일', img: '/images/fingerlove/thumb.webp' },
  sleeplove: { title: '잠자는 자세 연애 스타일', desc: '잠드는 자세로 알아보는 나의 연애 스타일', img: '/images/sleeplove/thumb.png' },
  pein: { title: '갓생 살긴 글렀나? 본격 폐인 지수 측정기', desc: '본격 \'현생 탈출\' 테스트: 나의 폐인 레벨은?', img: '/images/Pein/thumb.webp' },
  kakaotalklove: { title: '카톡 답장 스타일로 보는 연애 유형', desc: '카톡 하나로 알아보는 나의 연애 타입 (12문항)', img: '/images/kakaotalklove/thumb.png' },
  obsession: { title: '나의 집착 레벨 테스트', desc: '연인에게 나는 어느 정도 집착할까? (12문항)', img: '/images/obsession-test/thumb.webp' },
  weather: { title: '날씨 기분 테스트', desc: '오늘 내 기분을 날씨로 표현한다면?', img: '/images/weather/thumb.webp' },
  kkondae: { title: '꼰대 성분 분석표', desc: '나의 꼰대 지수를 6가지 성분으로 분석합니다 (12문항)', img: '/images/kkondae/thumb.webp' },
  philconomy: { title: '필코노미 지수 테스트', desc: '내 지갑을 여는 건 이성인가 감정인가? (10문항)', img: '/images/philconomy/thumb.webp' },
  travel: { title: '나의 여행 메이트 유형', desc: '계획형? 즉흥형? 나의 여행 스타일과 동행 궁합 (12문항)', img: '/images/travel/thumb.webp' },
  ai: { title: 'AI 의존도 테스트', desc: '나의 AI 의존도를 5가지 성분으로 분석합니다 (12문항)', img: '/images/ai/thumb.webp' },
  study: { title: '나의 학습 유형 테스트', desc: '시각형? 청각형? 체험형? 나에게 맞는 공부법 찾기 (20문항)', img: '/images/study/thumb.webp' },
  nunchi: { title: '남 눈치 테스트', desc: '나의 눈치 지수를 5가지 성분으로 분석합니다 (20문항)', img: '/images/nunchi/thumb.webp' },
  mbtidep: { title: 'MBTI 의존도 테스트', desc: '나의 MBTI 의존도를 5가지 성분으로 분석합니다 (12문항)', img: '/images/mbti_dependency_test/thumb.webp' },
  blackhistory: { title: '흑역사 보유량 테스트', desc: '내 과거의 흑역사 보유량을 정밀 측정합니다 (15문항)', img: '/images/blackhistory/thumb.webp' },
  cheatline: { title: '어디까지 바람일까? 바람 기준선 테스트', desc: '내가 생각하는 바람의 기준선은 어디일까? (15문항)', img: '/images/cheatline/thumb.webp' },
  datepay: { title: '데이트 비용, 누가 더 내야 해? 연애 지갑 테스트', desc: '내 연애 지갑은 몇 대 몇으로 맞춰져 있을까? (15문항)', img: '/images/datepay/thumb.webp' },
  friendline: { title: '남사친 여사친, 어디까지 친구야?', desc: '내 이성 친구 관계, 애인이 보면 괜찮을까? (15문항)', img: '/images/friendline/thumb.webp' },
  dopamine: { title: '숏폼 없이 몇 시간 버텨? 도파민 중독 테스트', desc: '내 도파민 회로, 얼마나 짧아졌을까? (15문항)', img: '/images/dopamine/thumb.webp' },
  somecheck: { title: '이거 썸이야, 아니야? 썸 판독기', desc: '상대의 신호 15개로 썸 확률을 계산합니다 (15문항)', img: '/images/somecheck/thumb.webp' },
  reunion: { title: '우리 다시 만날 수 있을까? 재회 가능성 테스트', desc: '15가지 신호로 재회 확률을 계산합니다 (15문항)', img: '/images/reunion/thumb.webp' },
  lovelang: { title: '나의 사랑의 언어는? 5가지 사랑 표현 테스트', desc: '인정하는 말·시간·선물·봉사·스킨십, 나를 채우는 사랑은? (15문항)', img: '/images/lovelang/thumb.webp' },
  boredom: { title: '우리 권태기일까? 권태기 진단 테스트', desc: '설렘부터 미래 계획까지, 우리 관계의 온도는? (15문항)', img: '/images/boredom/thumb.webp' },
  dogmbti: { title: '우리 강아지 MBTI 검사', desc: '사교성·호기심·교감·생활 방식 4축으로 보는 강아지 성격 (28문항)', img: '/images/dogmbti/thumb.webp' },
  catmbti: { title: '우리 고양이 MBTI 검사', desc: '사교성·호기심·교감·생활 방식 4축으로 보는 고양이 성격 (28문항)', img: '/images/catmbti/thumb.webp' },
  dogbreed: { title: '나와 찰떡인 강아지는? 견종 매칭 테스트', desc: '성향과 생활 패턴으로 찾는 찰떡궁합 견종 (26문항 · 20견종)', img: '/images/dogbreed/thumb.webp' },
  catbreed: { title: '나와 찰떡인 고양이는? 묘종 매칭 테스트', desc: '성향과 생활 패턴으로 찾는 찰떡궁합 묘종 (26문항 · 20묘종)', img: '/images/catbreed/thumb.webp' },
  petowner: { title: '나는 어떤 반려인일까? 집사·견주 유형 테스트', desc: '케어러? 놀이 파트너? 나의 집사·견주 스타일 6유형 (18문항)', img: '/images/petowner/thumb.webp' },
  mentalage: { title: '내 정신연령은 몇 살? 정신연령 테스트', desc: '취향·생활·소통·멘탈로 알아보는 나의 마음 나이 (12문항)', img: '/images/mentalage/thumb.webp' },
  mindscape: { title: '그림으로 보는 내 마음 — 마음의 풍경 테스트', desc: '글 대신 그림으로 고르는 6장면, 지금 가장 끌리는 풍경은? (6문항)', img: '/images/mindscape/thumb.webp' },
  lovevillain: { title: '나는 연애할 때 어떤 빌런일까? 연애 빌런·레드플래그 테스트', desc: '12가지 연애 상황으로 알아보는 나의 빌런 유형과 레드플래그 지수 (12문항)', img: '/images/lovevillain/thumb.webp' },
  loveshelf: { title: '내 연애의 유통기한은? 연애 지속력 테스트', desc: '설렘·회복·일상·미래, 4가지 힘으로 보는 나의 연애 지속력 (12문항)', img: '/images/loveshelf/thumb.webp' },
  cutoff: { title: '나의 손절 유형은? 인간관계 손절 테스트', desc: '12가지 인간관계 상황으로 알아보는 나의 손절 유형과 손절 지수 (12문항)', img: '/images/cutoff/thumb.webp' },
  crush: { title: '짝사랑할 때 나는 어떤 사람? 짝사랑 행동 유형 테스트', desc: '12가지 짝사랑 상황으로 알아보는 나의 행동 유형과 들킬 확률 (12문항)', img: '/images/crush/thumb.webp' },
  quitjob: { title: '나의 퇴사 충동 지수는? 퇴사각 테스트', desc: '12가지 직장 상황으로 알아보는 나의 퇴사 유형과 퇴사 충동 지수 (12문항)', img: '/images/quitjob/thumb.webp' },
  breakup: { title: '이별 후 나는 어떤 유형? 이별 회복 유형 테스트', desc: '12가지 이별 후 상황으로 알아보는 나의 회복 유형과 예상 회복 기간 (12문항)', img: '/images/breakup/thumb.webp' },
};

// scripts/build-seo.js 가 만든 테스트별 결과 유형·결과 이미지와 홈 목록
const SEO = require('./seo-data.json');
// 테스트별 설명 본문(사람이 쓴 글). 없는 테스트는 기본 섹션만 나온다. { id: { sections: [{ h, p: [] }], faq: [{ q, a }] } }
const GUIDES = require('./test-guides.json');

const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// 같은 카테고리를 먼저, 목록에서 이 테스트 바로 뒤에 오는 순서로 고른다 (테스트마다 다른 링크가 나오도록)
function relatedTests(id, category, n) {
  const list = SEO.catalog;
  const at = Math.max(0, list.findIndex(t => t.id === id));
  const rotated = list.slice(at + 1).concat(list.slice(0, at)).filter(t => t.id !== id);
  const same = rotated.filter(t => t.category === category);
  return same.concat(rotated.filter(t => t.category !== category)).slice(0, n);
}

function minutesFor(q) { return Math.max(1, Math.ceil(q * 8 / 60)); }

// 자바스크립트를 실행하지 않는 검색 로봇도 읽을 수 있는 본문 (화면 아래쪽 '결과 유형·자주 묻는 질문')
function seoSection(id, seo) {
  const types = seo.results;
  const item = r => `<li><span class="seo-type-emoji">${esc(r.emoji)}</span><span class="seo-type-text"><b>${esc(r.name)}</b>${
    (r.tagline || r.desc) ? `<small>${esc(r.tagline || r.desc)}</small>` : ''}</span></li>`;
  const first = types.slice(0, 6).map(item).join('');
  const rest = types.slice(6).map(item).join('');
  const sample = types.slice(0, 3).map(r => r.name).join(', ');
  const guide = GUIDES[id] || null;
  const faqs = faqList(seo).concat(guide && guide.faq ? guide.faq : []);
  const related = relatedTests(id, seo.category, 6);
  const guideHtml = guide && guide.sections ? guide.sections.map(s =>
    `\n    <h2 class="seo-h2">${esc(s.h)}</h2>${s.p.map(t => `\n    <p class="seo-p">${esc(t)}</p>`).join('')}`).join('') : '';
  return `
  <section class="seo-info" id="seoInfo">${guideHtml}
    <h2 class="seo-h2">이 테스트에서 나올 수 있는 결과 ${types.length}가지</h2>
    <ul class="seo-types">${first}</ul>${rest ? `
    <details class="seo-more"><summary>나머지 ${types.length - 6}가지 더 보기</summary><ul class="seo-types">${rest}</ul></details>` : ''}
    <h2 class="seo-h2">자주 묻는 질문</h2>
    ${faqs.map(f => `<details class="seo-faq"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('\n    ')}
    <h2 class="seo-h2">함께 많이 하는 테스트</h2>
    <ul class="seo-links">${related.map(t => `<li><a href="${esc(t.href)}">${esc(t.emoji)} ${esc(t.title)}</a></li>`).join('')}</ul>
  </section>`;

  function faqList(s) {
    return [
      { q: '몇 문항이고 얼마나 걸리나요?', a: `${s.qCount}문항이고 ${minutesFor(s.qCount)}분 정도면 끝나요. 회원가입 없이 무료로 할 수 있어요.` },
      { q: '어떤 결과가 나오나요?', a: `답변을 바탕으로 ${sample} 등 ${types.length}가지 결과 중 하나가 나와요. 결과 이미지는 저장하거나 친구에게 공유할 수 있어요.` },
      { q: '결과를 믿어도 되나요?', a: '재미로 보는 심리테스트예요. 의학적 진단이 아니니 나를 돌아보는 가벼운 참고로만 봐 주세요.' }
    ];
  }
}

function jsonLd(id, seo, meta, pageUrl, imageUrl) {
  const graph = [
    {
      '@type': 'Quiz', name: meta.title, description: meta.desc, url: pageUrl, inLanguage: 'ko', image: imageUrl,
      numberOfQuestions: seo ? seo.qCount : undefined,
      about: seo ? seo.results.map(r => r.name).join(', ') : undefined,
      publisher: { '@type': 'Organization', name: '마음.', url: BASE }
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '마음. 심리테스트', item: `${BASE}/` },
        { '@type': 'ListItem', position: 2, name: meta.title, item: pageUrl }
      ]
    }
  ];
  if (seo) {
    const q = seo.qCount, n = seo.results.length, sample = seo.results.slice(0, 3).map(r => r.name).join(', ');
    const extra = (GUIDES[id] && GUIDES[id].faq || []).map(f => [f.q, f.a]);
    graph.push({
      '@type': 'FAQPage',
      mainEntity: [
        ['몇 문항이고 얼마나 걸리나요?', `${q}문항이고 ${minutesFor(q)}분 정도면 끝나요. 회원가입 없이 무료로 할 수 있어요.`],
        ['어떤 결과가 나오나요?', `답변을 바탕으로 ${sample} 등 ${n}가지 결과 중 하나가 나와요.`],
        ['결과를 믿어도 되나요?', '재미로 보는 심리테스트예요. 의학적 진단이 아니니 가벼운 참고로만 봐 주세요.']
      ].concat(extra).map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } }))
    });
  }
  // </script> 로 태그가 끝나 버리지 않도록 '<'를 유니코드 이스케이프한다
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

module.exports = (req, res) => {
  const id   = String(req.query.id || '');
  const seo  = SEO.tests[id] || null;
  const meta = TEST_META[id]
    || (seo && { title: seo.title, desc: seo.subtitle || seo.homeDesc, img: '/' + (seo.thumb || `images/${id}/thumb.webp`) })
    || { title: '마음. — 심리테스트', desc: '나를 알아가는 심리테스트', img: '/images/sbti/thumb.webp' };
  const pageUrl  = `${BASE}/test.html?id=${encodeURIComponent(id)}`;
  const imageUrl = `${BASE}${meta.img}`;
  const known = Boolean(TEST_META[id] || seo);
  const fullTitle = known ? `${meta.title} — 마음.` : meta.title;

  // 결과 공유 링크(&r=코드): 미리보기 제목·이미지를 그 결과로 바꾼다. 검색용 대표 주소(canonical)는 테스트 주소 그대로.
  const code   = String(req.query.r || '');
  const result = seo && code ? seo.results.find(r => r.code === code) : null;
  const ogTitle = result ? `나는 ${result.emoji} ${result.name}! — ${meta.title}` : fullTitle;
  const ogDesc  = result ? `${result.tagline || result.desc} · 너는 어떤 결과가 나올까? 지금 바로 해 보기` : meta.desc;
  const ogImage = result && result.img ? `${BASE}/${result.img}` : imageUrl;
  const ogUrl   = result ? `${pageUrl}&r=${encodeURIComponent(code)}` : pageUrl;
  const description = seo
    ? `${meta.desc} 나올 수 있는 결과: ${seo.results.slice(0, 5).map(r => r.name).join(', ')} 등 ${seo.results.length}가지. 회원가입 없는 무료 심리테스트, 마음.`
    : meta.desc;

  let html = fs.readFileSync(path.join(process.cwd(), 'test.html'), 'utf8');

  html = html
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(fullTitle)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(description)}" />`)
    .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(ogTitle)}" id="ogTitle" />`)
    .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(ogDesc)}" id="ogDesc" />`)
    .replace(/<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${esc(ogImage)}" />`)
    .replace(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${esc(ogUrl)}" id="ogUrl" />`)
    .replace(/<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${esc(ogTitle)}" />`)
    .replace(/<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${esc(ogDesc)}" />`)
    .replace(/<meta name="twitter:image"[^>]*>/, `<meta name="twitter:image" content="${esc(ogImage)}" />`)
    .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${esc(known ? pageUrl : BASE + '/')}" id="canonical" />${
      known ? '' : '\n  <meta name="robots" content="noindex,follow" />'}`)
    .replace(/<script type="application\/ld\+json" id="jsonld">\{\}<\/script>/,
      `<script type="application/ld+json" id="jsonld">${jsonLd(id, seo, meta, pageUrl, imageUrl)}</script>`);

  if (seo) {
    html = html
      .replace('<h1 class="intro-title" id="introTitle"></h1>', `<h1 class="intro-title" id="introTitle">${esc(seo.title)}</h1>`)
      .replace('<p class="intro-sub" id="introSub"></p>', `<p class="intro-sub" id="introSub">${esc(seo.subtitle)}</p>`)
      .replace('<span class="meta-pill" id="introQCount"></span>', `<span class="meta-pill" id="introQCount">${seo.qCount}문항</span>`)
      .replace('<span class="meta-pill">약 2분</span>', `<span class="meta-pill">약 ${minutesFor(seo.qCount)}분</span>`)
      .replace('  <!-- SBTI-only extra content -->', seoSection(id, seo) + '\n\n  <!-- SBTI-only extra content -->');
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=3600');
  res.send(html);
};
