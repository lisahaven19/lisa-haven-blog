// Runs by itself after every successful Netlify deploy.
// Tells Bing, Yandex and the other IndexNow search engines which lisahaven.co pages changed,
// so new and updated posts get picked up fast (fixes Ahrefs "Changed pages not submitted to IndexNow").
const SITE = 'https://lisahaven.co';
const KEY = '9a00bf55843578cc19de984a40902d33';

export const handler = async () => {
  try {
    const xml = await (await fetch(SITE + '/sitemap.xml')).text();
    const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(/&amp;/g, '&'));
    if (!urls.length) return { statusCode: 200, body: 'no urls' };
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: 'lisahaven.co', key: KEY, keyLocation: SITE + '/' + KEY + '.txt', urlList: urls })
    });
    console.log('IndexNow', res.status, urls.length, 'urls');
    return { statusCode: 200, body: 'IndexNow ' + res.status };
  } catch (e) {
    console.log('IndexNow failed', e.message);
    return { statusCode: 200, body: 'IndexNow failed' };
  }
};
