// Runs by itself after every successful live deploy of lisahaven.co.
// Tells Bing, Yandex and other IndexNow search engines which pages exist, so new and
// changed posts get picked up in hours instead of weeks. Google does not use IndexNow;
// Search Console still handles Google.
const KEY = '2a9e6b4e005e6675315498d6ba1a618a';
const HOST = 'lisahaven.co';

export default async (req) => {
  try {
    const event = await req.json().catch(() => ({}));
    const context = event && event.payload && event.payload.context;
    if (context && context !== 'production') return new Response('skipped: ' + context);

    const xml = await fetch('https://' + HOST + '/sitemap.xml', { cache: 'no-store' }).then(r => r.text());
    const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]).slice(0, 10000);
    if (!urlList.length) return new Response('no urls');

    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key: KEY, keyLocation: 'https://' + HOST + '/' + KEY + '.txt', urlList })
    });
    console.log('IndexNow:', res.status, urlList.length, 'urls');
    return new Response('IndexNow ' + res.status);
  } catch (e) {
    console.log('IndexNow failed:', e.message);
    return new Response('IndexNow failed');
  }
};
