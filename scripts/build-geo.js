// ============================================
// build-geo.js — AI 검색(GEO)·구조화 데이터 생성
// ============================================
// 사용: node scripts/build-geo.js   (build-seo.js 끝에서도 자동 실행된다)
// 입력: api/seo-data.json (build-seo.js 생성물), index.html의 테스트 목록
// 생성물:
//   llms.txt     AI 검색·챗봇이 읽는 사이트 안내 (테스트 목록, 문항 수, 나올 수 있는 결과)
//   index.html   JSONLD:START ~ JSONLD:END 사이의 구조화 데이터 (WebSite, Organization, ItemList)
// ============================================

const fs = require('fs'), path = require('path');

const ROOT = path.join(__dirname, '..');
const BASE = 'https://testlab.tmhub.co.kr';
const SITE = '마음.';

function readHomeList() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  return html.split('\n')
    .filter(l => /^\s+\{ id:"[a-z0-9_]+"/.test(l))
    .map(l => new Function('return ' + l.trim().replace(/,$/, ''))());
}

const urlOf = t => t.url ? `${BASE}/${t.url}` : `${BASE}/test.html?id=${t.id}`;
const minutesFor = q => Math.max(1, Math.ceil(q * 8 / 60));
const oneLine = s => String(s || '').replace(/\s+/g, ' ').trim();

function writeLlmsTxt(home, seo) {
  const cats = [...new Set(home.map(t => t.category))];
  const line = t => {
    const s = seo[t.id];
    const about = oneLine(s && s.subtitle || t.desc).replace(/\s*\(\d+문항[^)]*\)\s*$/, '');
    const parts = [`- [${oneLine(t.title)}](${urlOf(t)}): ${about}${/[.?!]$/.test(about) ? '' : '.'}`];
    if (s && s.qCount) parts.push(`${s.qCount}문항, 약 ${minutesFor(s.qCount)}분.`);
    if (s && s.results && s.results.length) {
      const names = s.results.map(r => oneLine(r.name));
      parts.push(`나올 수 있는 결과 ${names.length}가지: ${names.slice(0, 20).join(', ')}${names.length > 20 ? ' 등' : ''}.`);
    }
    return parts.join(' ');
  };
  const body = cats.map(c => `## ${c} 테스트\n\n${home.filter(t => t.category === c).map(line).join('\n')}`).join('\n\n');
  const txt = `# ${SITE} 심리테스트

> 회원가입 없이 무료로 하는 한국어 심리테스트 모음입니다. 연애, 성격, 재미 테스트 ${home.length}개가 있고, 대부분 6~30문항이라 1~4분이면 끝납니다.

- 주소: ${BASE}/
- 언어: 한국어
- 이용: 무료, 회원가입 없음. 결과 이미지를 저장하거나 카카오톡·링크로 공유할 수 있습니다.
- 성격: 재미로 보는 심리테스트이며 의학적·심리학적 진단이 아닙니다.

${body}

## 기타

- [개인정보처리방침](${BASE}/privacy.html)
- [사이트맵](${BASE}/sitemap.xml)
- [새 테스트 RSS](${BASE}/rss.xml)
`;
  fs.writeFileSync(path.join(ROOT, 'llms.txt'), txt);
  return txt;
}

function writeHomeJsonLd(home) {
  const graph = [
    {
      '@type': 'WebSite', '@id': `${BASE}/#website`, name: `${SITE} 심리테스트`, alternateName: '마음 심리테스트',
      url: `${BASE}/`, inLanguage: 'ko',
      description: `회원가입 없이 무료로 하는 연애·성격·재미 심리테스트 모음. 테스트 ${home.length}개.`,
      publisher: { '@id': `${BASE}/#org` }
    },
    {
      '@type': 'Organization', '@id': `${BASE}/#org`, name: SITE, url: `${BASE}/`,
      logo: `${BASE}/images/favicon.webp`
    },
    {
      '@type': 'ItemList', name: `${SITE} 심리테스트 전체 목록`, numberOfItems: home.length,
      itemListElement: home.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: oneLine(t.title), url: urlOf(t) }))
    }
  ];
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 1).replace(/</g, '\\u003c');
  const block = `<!-- JSONLD:START (자동 생성: scripts/build-geo.js) -->\n  <script type="application/ld+json">\n${json}\n  </script>\n  <!-- JSONLD:END -->`;
  const p = path.join(ROOT, 'index.html');
  let s = fs.readFileSync(p, 'utf8');
  const re = /<!-- JSONLD:START[\s\S]*?<!-- JSONLD:END -->/;
  if (re.test(s)) s = s.replace(re, block);
  else {
    // 처음 한 번: 손으로 적어 둔 예전 JSON-LD 블록들을 통째로 바꾼다
    const old = /<!-- JSON-LD Structured Data -->\s*(<script type="application\/ld\+json">[\s\S]*?<\/script>\s*)+/;
    if (!old.test(s)) throw new Error('index.html에서 JSON-LD 위치를 찾지 못했어요');
    s = s.replace(old, block + '\n\n  ');
  }
  fs.writeFileSync(p, s);
}

function main() {
  const home = readHomeList();
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'api', 'seo-data.json'), 'utf8'));
  writeLlmsTxt(home, data.tests || {});
  writeHomeJsonLd(home);
  console.log(`llms.txt · index.html JSON-LD 갱신 (테스트 ${home.length}개)`);
}

if (require.main === module) main();
module.exports = main;
