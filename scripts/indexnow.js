// ============================================
// indexnow.js — Bing·네이버·얀덱스 등 IndexNow 참여 검색엔진에 바뀐 주소 알리기
// ============================================
// 사용:
//   node scripts/indexnow.js                 sitemap.xml의 전체 URL 전송
//   node scripts/indexnow.js test.html?id=a  지정한 주소만 전송 (여러 개 가능)
// 배포(푸시)가 끝나 라이브에 반영된 뒤 실행한다. 키 파일은 사이트 루트의 <KEY>.txt
// 한 번에 한 요청만 보낸다 (최대 10,000개 URL까지 한 요청에 담김).
// ============================================

const fs = require('fs'), path = require('path');

const ROOT = path.join(__dirname, '..');
const HOST = 'testlab.tmhub.co.kr';
const BASE = `https://${HOST}`;
const KEY = 'd0d391ac9062f45e4392d19da4c60bd8';

function sitemapUrls() {
  const xml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(/&amp;/g, '&'));
}

async function main() {
  const args = process.argv.slice(2);
  const urlList = args.length
    ? args.map(a => a.startsWith('http') ? a : `${BASE}/${a.replace(/^\//, '')}`)
    : sitemapUrls();
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${BASE}/${KEY}.txt`, urlList })
  });
  // 200·202 = 접수됨. 403 = 키 파일 확인 실패, 422 = 주소가 호스트와 다름, 429 = 너무 잦은 요청
  console.log(`IndexNow ${res.status} · URL ${urlList.length}개`);
  if (res.status >= 300) console.log(await res.text());
}

main();
