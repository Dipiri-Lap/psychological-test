// ============================================
// build-seo.js — 검색·공유용 데이터 생성
// ============================================
// 사용: node scripts/build-seo.js   (새 테스트를 index.html 목록에 추가한 뒤 실행)
// 생성물:
//   api/seo-data.json  { tests, catalog } — 테스트별 제목·결과 유형·결과 이미지와 홈 목록 (api/test.js가 서버에서 HTML에 넣는다)
//   tests/catalog.js   홈 목록 전체 (결과 화면의 '다른 테스트 추천' 카드)
//   index.html         ALL-TESTS 표시 사이의 '전체 테스트' 링크 목록 (자바스크립트 없이도 보이는 내부 링크)
//   sitemap.xml        기존 lastmod는 유지하고, 새 URL은 오늘 날짜로 추가
//   rss.xml            최근 추가된 테스트 순서 (네이버 서치어드바이저 RSS 제출용)
// test.html을 브라우저로 한 번 열어서 window.TEST_CONFIGS와 내장 tests 객체를 그대로 읽는다.
// ============================================

const http = require('http'), fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer');

const ROOT = path.join(__dirname, '..');
const BASE = 'https://testlab.tmhub.co.kr';
const TODAY = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);   // 한국 날짜
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json' };

// index.html의 `const tests = [ ... ]` 목록을 한 줄씩 읽는다 (한 줄 = 테스트 하나)
function readHomeList() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  return html.split('\n')
    .filter(l => /^\s+\{ id:"[a-z0-9_]+"/.test(l))
    .map(l => new Function('return ' + l.trim().replace(/,$/, ''))());
}

async function extractTests() {
  const server = http.createServer((req, res) => {
    const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
    fs.readFile(f, (e, d) => {
      if (e) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
      res.end(d);
    });
  });
  await new Promise(r => server.listen(0, r));
  const port = server.address().port;
  const browser = await puppeteer.launch();
  try {
    const page = await browser.newPage();
    await page.setRequestInterception(true);
    page.on('request', r => r.url().startsWith(`http://localhost:${port}/`) ? r.continue() : r.abort());
    await page.goto(`http://localhost:${port}/test.html?id=sbti`, { waitUntil: 'domcontentloaded' });
    return await page.evaluate(() => {
      const strip = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const cut = (s, n) => s.length > n ? s.slice(0, n - 1).trim() + '…' : s;
      const out = {};
      const ids = new Set([...Object.keys(window.TEST_CONFIGS || {}), ...Object.keys(tests)]);
      ids.forEach(id => {
        const cfg = (window.TEST_CONFIGS || {})[id];
        const d = cfg ? cfg.data : tests[id];
        if (!d || !d.results) return;
        const results = Object.entries(d.results).map(([code, r]) => {
          let img = null;
          try { img = cfg && cfg.getShareImage ? cfg.getShareImage(code) : null; } catch (_) {}
          const type = strip(r.type || r.name || r.title || code);  // 테스트마다 결과 이름 필드가 다르다
          const name = r.emoji && type.startsWith(r.emoji) ? type.slice(r.emoji.length).trim() : type;
          return { code, emoji: r.emoji || '', name, tagline: cut(strip(r.tagline || ''), 60), desc: cut(strip(r.desc), 110), img };
        });
        out[id] = {
          title: strip(d.title), subtitle: strip(d.subtitle), emoji: d.emoji || '', thumb: d.thumb || null,
          qCount: (d.questions || []).length, results
        };
      });
      return out;
    });
  } finally {
    await browser.close();
    server.close();
  }
}

// 홈 카드 목록은 자바스크립트로 그려지므로, 검색 로봇이 따라갈 수 있는 정적 링크 목록을 함께 둔다
function writeHomeLinks(catalog) {
  const p = path.join(ROOT, 'index.html');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const cats = [...new Set(catalog.map(t => t.category))];
  const groups = cats.map(c => `    <div class="all-tests-group"><h3>${esc(c)} 테스트</h3><ul>${
    catalog.filter(t => t.category === c).map(t => `<li><a href="${esc(t.href)}">${esc(t.title)}</a></li>`).join('')
  }</ul></div>`).join('\n');
  const block = `<!-- ALL-TESTS:START (자동 생성: scripts/build-seo.js) -->
<nav class="all-tests" aria-label="전체 테스트 목록">
  <h2>전체 테스트 ${catalog.length}개</h2>
${groups}
</nav>
<!-- ALL-TESTS:END -->`;
  let s = fs.readFileSync(p, 'utf8');
  const re = /<!-- ALL-TESTS:START[\s\S]*?<!-- ALL-TESTS:END -->/;
  if (re.test(s)) s = s.replace(re, block);
  else {
    const anchor = '<footer class="site-footer">';
    if (!s.includes(anchor)) throw new Error('index.html에서 footer를 찾지 못했어요');
    s = s.replace(anchor, block + '\n' + anchor);
  }
  fs.writeFileSync(p, s);
}

function writeSitemap(home) {
  const p = path.join(ROOT, 'sitemap.xml');
  const old = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
  const lastmod = {};
  for (const m of old.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)) lastmod[m[1].replace(/&amp;/g, '&')] = m[2];
  const urls = [{ loc: `${BASE}/`, lastmod: TODAY, freq: 'daily', pri: '1.0' }];
  home.forEach(t => {
    const loc = t.url ? `${BASE}/${t.url}` : `${BASE}/test.html?id=${t.id}`;
    urls.push({ loc, lastmod: lastmod[loc] || TODAY, freq: 'weekly', pri: '0.9' });
  });
  urls.push({ loc: `${BASE}/privacy.html`, lastmod: lastmod[`${BASE}/privacy.html`] || TODAY, freq: 'yearly', pri: '0.3' });
  const body = urls.map(u => `  <url>\n    <loc>${u.loc.replace(/&/g, '&amp;')}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.freq}</changefreq>\n    <priority>${u.pri}</priority>\n  </url>`).join('\n');
  fs.writeFileSync(p, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`);
  return urls;
}

function writeRss(home, urls) {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const byLoc = Object.fromEntries(urls.map(u => [u.loc, u.lastmod]));
  // 홈 목록은 오래된 순으로 쌓이므로, lastmod가 같으면 목록 뒤쪽(최근 추가)이 위로 오게 한다
  const items = home.map((t, i) => {
    const loc = t.url ? `${BASE}/${t.url}` : `${BASE}/test.html?id=${t.id}`;
    return { t, loc, date: byLoc[loc] || TODAY, i };
  }).sort((a, b) => b.date.localeCompare(a.date) || b.i - a.i).slice(0, 30);
  const xml = items.map(({ t, loc, date }) => `    <item>
      <title>${esc(t.title)}</title>
      <link>${esc(loc)}</link>
      <guid isPermaLink="true">${esc(loc)}</guid>
      <description>${esc(t.desc)}</description>
      <category>${esc(t.category)}</category>
      <pubDate>${new Date(date + 'T09:00:00+09:00').toUTCString()}</pubDate>
    </item>`).join('\n');
  fs.writeFileSync(path.join(ROOT, 'rss.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>마음. — 나를 알아가는 심리테스트</title>
    <link>${BASE}/</link>
    <atom:link href="${BASE}/rss.xml" rel="self" type="application/rss+xml" />
    <description>연애·성격·재미 무료 심리테스트 모음. 새로 나온 테스트를 가장 먼저 알려 드려요.</description>
    <language>ko</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${xml}
  </channel>
</rss>
`);
}

(async () => {
  const home = readHomeList();
  const extracted = await extractTests();

  const seo = {};
  home.filter(t => !t.url).forEach(t => {
    const d = extracted[t.id];
    if (!d) { console.warn('추출 실패(건너뜀):', t.id); return; }
    seo[t.id] = Object.assign({ category: t.category, homeDesc: t.desc }, d, { thumb: d.thumb || t.thumb || null });
  });
  const catalog = home.map(t => ({ id: t.id, emoji: t.emoji, title: t.title, category: t.category, thumb: t.thumb || null, href: t.url || `test.html?id=${t.id}` }));
  fs.writeFileSync(path.join(ROOT, 'api', 'seo-data.json'), JSON.stringify({ tests: seo, catalog }));
  fs.writeFileSync(path.join(ROOT, 'tests', 'catalog.js'),
    '// 자동 생성 파일 — scripts/build-seo.js 로 다시 만든다. 직접 고치지 않는다.\n' +
    'window.TEST_CATALOG = ' + JSON.stringify(catalog) + ';\n');
  writeHomeLinks(catalog);

  const urls = writeSitemap(home);
  writeRss(home, urls);
  console.log(`seo-data ${Object.keys(seo).length}개 · catalog ${catalog.length}개 · sitemap ${urls.length}개 URL · rss 생성`);
  require('./build-geo.js')();   // llms.txt, 홈 구조화 데이터
})();
