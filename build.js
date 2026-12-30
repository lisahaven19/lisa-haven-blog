/**
 * build.js — Lisa Haven Blog Build Script
 *
 * Runs automatically on Netlify every time you publish.
 *  1. Reads your _posts/ markdown files and creates posts-index.json
 *     (so the website carousel can display your latest posts).
 *  1b. Adds any new post from the editor to blog-posts.json (the list the site reads),
 *      and skips posts marked "Hide this post".
 *  2. Auto-injects the "Latest Stories" auto-update script into index.html
 *     (so the homepage strip always shows your newest posts from blog-posts.json).
 *  3. Auto-injects default Open Graph / Twitter tags into post.html
 *     (so links shared on LinkedIn, Facebook, and iMessage show a preview photo).
 *
 * These injections happen on the DEPLOYED copy only — your source files stay clean,
 * and each step is wrapped so a problem can never fail your deploy.
 *
 * You never need to touch this file.
 */

const fs = require('fs');
const path = require('path');

const POSTS_DIR = path.join(__dirname, '_posts');
const OUTPUT_FILE = path.join(__dirname, 'posts-index.json');

// Parse YAML-style frontmatter from a markdown file.
// Handles what the Decap editor writes: single values, quoted text,
// long text wrapped over several lines, true/false, and lists (the photo gallery).
function unquote(v) {
  v = v.trim();
  if (v.length >= 2 && v.startsWith('"') && v.endsWith('"')) {
    return v.slice(1, -1)
      .replace(/\\u([0-9a-fA-F]{4})/g, (m, h) => String.fromCharCode(parseInt(h, 16)))
      .replace(/\\n/g, '\n').replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  }
  if (v.length >= 2 && v.startsWith("'") && v.endsWith("'")) {
    return v.slice(1, -1).replace(/''/g, "'");
  }
  return v;
}

function parseFrontmatter(content) {
  content = content.replace(/\r\n/g, '\n');
  const match = content.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) return { meta: {}, body: content };

  const meta = {};
  const lines = match[1].split('\n');
  const body = match[2].trim();

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!m) { i++; continue; }
    const key = m[1];
    let value = m[2];
    i++;

    // Gather the indented lines (and list items) that belong to this key
    const block = [];
    while (i < lines.length && (/^\s+\S/.test(lines[i]) || /^-\s/.test(lines[i]) || lines[i].trim() === '')) {
      // a blank line only belongs here if more indented lines follow
      if (lines[i].trim() === '') {
        let j = i + 1;
        while (j < lines.length && lines[j].trim() === '') j++;
        if (j >= lines.length || !/^\s+\S/.test(lines[j])) break;
      }
      block.push(lines[i]);
      i++;
    }

    const isList = value === '' && block.length > 0 && block.every(l => l.trim() === '' || /^\s*-\s/.test(l) || /^\s{2,}\S/.test(l));
    if (isList && block.some(l => /^\s*-\s/.test(l))) {
      const items = [];
      block.forEach(l => {
        const li = l.match(/^\s*-\s+(.*)$/);
        if (li) {
          // supports "- /path.jpg" and "- image: /path.jpg"
          const kv = li[1].match(/^[A-Za-z0-9_-]+:\s+(.*)$/);
          items.push(unquote(kv ? kv[1] : li[1]));
        }
      });
      meta[key] = items.filter(Boolean);
    } else if (/^[>|][+-]?$/.test(value)) {
      const joiner = value[0] === '|' ? '\n' : ' ';
      meta[key] = block.map(l => l.trim()).join(joiner).trim();
    } else {
      const full = [value].concat(block.map(l => l.trim())).join(' ').trim();
      meta[key] = unquote(full);
    }
  }

  return { meta, body };
}

function isDraft(meta) {
  return meta.draft === true || String(meta.draft).toLowerCase() === 'true';
}

function asList(v) {
  if (Array.isArray(v)) return v;
  if (typeof v === 'string' && v.trim() && v.trim() !== '[]') return [v.trim()];
  return [];
}

const HIMG = require('./haven-img.js');

// ── 1. Generate posts-index.json from _posts/ ──
let posts = [];

if (fs.existsSync(POSTS_DIR)) {
  const files = fs.readdirSync(POSTS_DIR)
    .filter(f => f.endsWith('.md'))
    .sort()
    .reverse(); // newest first

  posts = files.map(filename => {
    const filePath = path.join(POSTS_DIR, filename);
    const content = fs.readFileSync(filePath, 'utf-8');
    const { meta, body } = parseFrontmatter(content);

    const dateMatch = filename.match(/^(\d{4}-\d{2}-\d{2})-(.+)\.md$/);
    const slug = dateMatch ? dateMatch[2] : filename.replace('.md', '');
    const date = dateMatch ? dateMatch[1] : (meta.date || '');

    return {
      slug,
      title: meta.title || 'Untitled Post',
      category: meta.category || 'The Journey',
      emoji: meta.emoji || '✨',
      date: meta.date || date,
      readTime: meta.readTime || '3 min read',
      excerpt: meta.excerpt || '',
      seoTitle: meta.seoTitle || '',
      metaDescription: meta.metaDescription || '',
      updated: meta.updated || '',
      image: meta.image || '',
      cardPhoto: meta.cardPhoto || '',
      video: meta.video || '',
      cardVideo: meta.cardVideo || '',
      videoTease: meta.videoTease || '',
      cardVideoPosition: meta.cardVideoPosition || '',
      cover: meta.cover || '',
      gallery: asList(meta.gallery),
      draft: isDraft(meta),
      body: body
    };
  }).filter(p => p.title !== 'Untitled Post' || p.body.length > 0)
    .filter(p => !p.draft)
    .map(p => { delete p.draft; return p; });
}

fs.writeFileSync(OUTPUT_FILE, JSON.stringify(posts, null, 2));
console.log(`✅ Generated posts-index.json with ${posts.length} post(s).`);

// ── 1b. Add new editor posts to blog-posts.json (the list the website reads) ──
// The posts already in blog-posts.json stay exactly as they are.
// Any post in _posts/ that is not in that list yet gets added, so a post
// published in the editor shows up on the site by itself.
// A post marked "Hide this post" (draft) is never added.
try {
  const livePath = path.join(__dirname, 'blog-posts.json');
  let live = [];
  if (fs.existsSync(livePath)) {
    const parsed = JSON.parse(fs.readFileSync(livePath, 'utf-8'));
    if (Array.isArray(parsed)) live = parsed;
  }
  const day = d => String(d || '').slice(0, 10);
  const liveSlugs = new Set(live.map(p => p.slug));
  const liveDays = new Set(live.map(p => day(p.date)));
  const fileDay = {};
  if (fs.existsSync(POSTS_DIR)) {
    fs.readdirSync(POSTS_DIR).forEach(f => {
      const m = f.match(/^(\d{4}-\d{2}-\d{2})-(.+)\.md$/);
      if (m) fileDay[m[2]] = m[1];
    });
  }
  let added = 0;
  posts.forEach(p => {
    if (liveSlugs.has(p.slug)) return;
    // an older post that is already in the list under a shorter web address
    if (liveDays.has(fileDay[p.slug] || day(p.date))) return;
    live.push(p);
    liveSlugs.add(p.slug);
    added++;
  });
  if (added > 0) {
    live.sort((a, b) => new Date(b.date) - new Date(a.date));
    fs.writeFileSync(livePath, JSON.stringify(live, null, 2));
  }
  console.log(`✅ blog-posts.json has ${live.length} post(s) (${added} added from the editor).`);
} catch (e) {
  console.log('⚠️ blog-posts.json update skipped:', e.message);
}

// ── 2. Inject "Latest Stories" auto-update into index.html ──
try {
  const idxPath = path.join(__dirname, 'index.html');
  if (fs.existsSync(idxPath)) {
    let html = fs.readFileSync(idxPath, 'utf-8');
    if (html.indexOf('AUTO-LATEST-STORIES') === -1) {
      const script = '\n<!-- AUTO-LATEST-STORIES -->\n<script>\n'
        + '(function(){\n'
        + "  function fmtDate(d){ try{ return new Date(d).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'}); }catch(e){ return ''; } }\n"
        + "  function esc(s){ var x=document.createElement('div'); x.textContent=(s==null?'':s); return x.innerHTML; }\n"
        + "  fetch('/blog-posts.json',{cache:'no-store'}).then(function(r){ return r.ok?r.json():null; }).then(function(posts){\n"
        + '    if(!posts||!posts.length) return;\n'
        + "    var grid=document.querySelector('.latest .posts-grid');\n"
        + '    if(!grid) return;\n'
        + '    posts.sort(function(a,b){ return new Date(b.date)-new Date(a.date); });\n'
        + '    grid.innerHTML=posts.slice(0,5).map(function(p,i){\n'
        + '      return \'<a href="/blog/\'+encodeURIComponent(p.slug)+\'/" class="post-card\'+(i===0?\' featured\':\'\')+\'"><div class="post-card-body"><div class="post-meta"><span class="post-cat">\'+esc(((p.emoji||\'\')+\' \'+(p.category||\'\')).trim())+\'</span><span class="post-date">\'+esc(fmtDate(p.date))+\'</span></div><h3 class="post-title">\'+esc(p.title)+\'</h3><p class="post-excerpt">\'+esc(p.excerpt)+\'</p><div class="post-footer"><span class="post-read">⏱ \'+esc(p.readTime||\'\')+\'</span><span class="post-arrow">→</span></div></div></a>\';\n'
        + "    }).join('');\n"
        + '  }).catch(function(){});\n'
        + '})();\n'
        + '</' + 'script>\n';
      const i = html.lastIndexOf('</body>');
      if (i !== -1) {
        html = html.slice(0, i) + script + html.slice(i);
        fs.writeFileSync(idxPath, html);
        console.log('✅ Injected Latest Stories auto-update into index.html');
      } else {
        console.log('ℹ️ Could not find </body> in index.html; skipped Latest Stories injection.');
      }
    } else {
      console.log('ℹ️ Latest Stories auto-update already present.');
    }
  }
} catch (e) {
  console.log('⚠️ Latest Stories injection skipped:', e.message);
}

// ── 3. Inject default Open Graph / Twitter tags into post.html ──
try {
  const pPath = path.join(__dirname, 'post.html');
  if (fs.existsSync(pPath)) {
    let html = fs.readFileSync(pPath, 'utf-8');
    if (html.indexOf('og:image') === -1) {
      const og = '\n  <!-- AUTO-OG -->\n'
        + '  <meta property="og:type" content="article">\n'
        + '  <meta property="og:site_name" content="Lisa Haven">\n'
        + '  <meta property="og:title" content="Lisa Haven | The Real Journey">\n'
        + '  <meta property="og:description" content="I run 3 businesses with AI as a mom of 3. Here is exactly how I do it.">\n'
        + '  <meta property="og:image" content="https://lisahaven.co/images/uploads/og-card.jpg">\n'
        + '  <meta property="og:image:width" content="1200">\n'
        + '  <meta property="og:image:height" content="630">\n'
        + '  <meta property="og:url" content="https://lisahaven.co/">\n'
        + '  <meta name="twitter:card" content="summary_large_image">\n'
        + '  <meta name="twitter:title" content="Lisa Haven | The Real Journey">\n'
        + '  <meta name="twitter:image" content="https://lisahaven.co/images/uploads/og-card.jpg">\n';
      const ti = html.indexOf('</title>');
      if (ti !== -1) {
        html = html.slice(0, ti + 8) + og + html.slice(ti + 8);
      } else {
        const hi = html.indexOf('<head>');
        if (hi !== -1) html = html.slice(0, hi + 6) + og + html.slice(hi + 6);
      }
      fs.writeFileSync(pPath, html);
      console.log('✅ Injected default Open Graph tags into post.html');
    } else {
      console.log('ℹ️ Open Graph tags already present in post.html.');
    }
  }
} catch (e) {
  console.log('⚠️ Open Graph injection skipped:', e.message);
}

// ── 4. Point the homepage share image at the wide 1200x630 card ──
try {
  const idxPath = path.join(__dirname, 'index.html');
  if (fs.existsSync(idxPath)) {
    let html = fs.readFileSync(idxPath, 'utf-8');
    const before = html;
    // Only swap the social-preview image URLs (og:image / twitter:image), not page photos
    html = html.replace(
      /(property=["']og:image["'][^>]*content=["'])https:\/\/lisahaven\.co\/images\/uploads\/lisa-photo\.jpg(["'])/i,
      '$1https://lisahaven.co/images/uploads/og-card.jpg$2'
    ).replace(
      /(name=["']twitter:image["'][^>]*content=["'])https:\/\/lisahaven\.co\/images\/uploads\/lisa-photo\.jpg(["'])/i,
      '$1https://lisahaven.co/images/uploads/og-card.jpg$2'
    );
    if (html !== before) {
      fs.writeFileSync(idxPath, html);
      console.log('✅ Updated homepage social-preview image to og-card.jpg');
    } else {
      console.log('ℹ️ Homepage social-preview image already set (no change).');
    }
  }
} catch (e) {
  console.log('⚠️ Homepage OG image swap skipped:', e.message);
}

// ── 5. Build sitemap.xml (the list of every page Google should find) ──
// Rebuilt on every publish from blog-posts.json, so new posts are added by themselves.
try {
  const livePath = path.join(__dirname, 'blog-posts.json');
  let live = [];
  if (fs.existsSync(livePath)) {
    const parsed = JSON.parse(fs.readFileSync(livePath, 'utf-8'));
    if (Array.isArray(parsed)) live = parsed;
  }
  const SITE = 'https://lisahaven.co';
  const xmlEsc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const day = d => { const m = String(d || '').match(/^\d{4}-\d{2}-\d{2}/); return m ? m[0] : ''; };
  const urls = [
    { loc: SITE + '/', priority: '1.0' },
    { loc: SITE + '/blog/', priority: '0.9' },
    { loc: SITE + '/start-here', priority: '0.8' },
    { loc: SITE + '/shop', priority: '0.6' },
    { loc: SITE + '/press-kit', priority: '0.5' },
    { loc: SITE + '/contact', priority: '0.4' },
    { loc: SITE + '/ai-quiz', priority: '0.6' },
    { loc: SITE + '/ai-time-calculator', priority: '0.6' },
    { loc: SITE + '/privacy-policy', priority: '0.2' },
    { loc: SITE + '/disclosure', priority: '0.3' }
  ];
  live.filter(p => p && p.slug && !p.draft).forEach(p => {
    urls.push({ loc: SITE + '/blog/' + encodeURIComponent(p.slug) + '/', lastmod: day(p.updated || p.date), priority: '0.9' });
  });
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + urls.map(u => '  <url>\n    <loc>' + xmlEsc(u.loc) + '</loc>\n'
      + (u.lastmod ? '    <lastmod>' + u.lastmod + '</lastmod>\n' : '')
      + '    <priority>' + u.priority + '</priority>\n  </url>').join('\n')
    + '\n</urlset>\n';
  fs.writeFileSync(path.join(__dirname, 'sitemap.xml'), xml);
  console.log(`✅ Built sitemap.xml with ${urls.length} page(s).`);
} catch (e) {
  console.log('⚠️ sitemap.xml build skipped:', e.message);
}

// ── 5b. Build an RSS feed at /feed.xml ─────────────────────────
// A machine readable list of the newest posts. Email tools, feed readers
// and automations watch this file and pick up new posts on their own.
try {
  const livePath = path.join(__dirname, 'blog-posts.json');
  let live = [];
  if (fs.existsSync(livePath)) {
    const parsed = JSON.parse(fs.readFileSync(livePath, 'utf-8'));
    if (Array.isArray(parsed)) live = parsed;
  }
  const SITE = 'https://lisahaven.co';
  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const plain = s => String(s || '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_\u0060]/g, '')
    .replace(/\s+/g, ' ').trim();
  const rfc822 = d => { const t = new Date(d); return isNaN(t) ? new Date().toUTCString() : t.toUTCString(); };

  const items = live
    .filter(p => p && p.slug && !p.draft)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 30)
    .map(p => {
      const url = SITE + '/blog/' + encodeURIComponent(p.slug) + '/';
      const desc = plain(p.excerpt || p.body || '').slice(0, 500);
      return '  <item>\n'
        + '    <title>' + esc(p.title) + '</title>\n'
        + '    <link>' + esc(url) + '</link>\n'
        + '    <guid isPermaLink="true">' + esc(url) + '</guid>\n'
        + '    <pubDate>' + rfc822(p.date) + '</pubDate>\n'
        + (p.category ? '    <category>' + esc(p.category) + '</category>\n' : '')
        + '    <description>' + esc(desc) + '</description>\n'
        + '  </item>';
    });

  const feed = '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n'
    + '<channel>\n'
    + '  <title>Lisa Haven</title>\n'
    + '  <link>' + SITE + '/</link>\n'
    + '  <description>I run 3 businesses with AI as a mom of 3. Here is exactly how I do it.</description>\n'
    + '  <language>en-us</language>\n'
    + '  <lastBuildDate>' + new Date().toUTCString() + '</lastBuildDate>\n'
    + '  <atom:link href="' + SITE + '/feed.xml" rel="self" type="application/rss+xml" />\n'
    + items.join('\n') + '\n'
    + '</channel>\n</rss>\n';

  fs.writeFileSync(path.join(__dirname, 'feed.xml'), feed);
  console.log("Built feed.xml with " + items.length + " post(s).");
} catch (e) {
  console.log('⚠️ feed.xml build skipped:', e.message);
}

// ── 5c. Build /llms.txt (a short guide for ChatGPT, Claude, Perplexity and other AI tools) ──
try {
  const livePath = path.join(__dirname, 'blog-posts.json');
  let live = [];
  if (fs.existsSync(livePath)) { const parsed = JSON.parse(fs.readFileSync(livePath, 'utf-8')); if (Array.isArray(parsed)) live = parsed; }
  const today = new Date().toISOString().slice(0, 10);
  live = live.filter(p => p && p.slug && !p.draft && String(p.date || '').slice(0, 10) <= today)
             .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const one = s => String(s || '').replace(/\s+/g, ' ').trim();
  const byCat = {};
  live.forEach(p => { const c = p.category || 'Posts'; (byCat[c] = byCat[c] || []).push(p); });
  let out = '# Lisa Haven\n\n'
    + '> lisahaven.co is the blog of Lisa Haven, a mom of 3, founder and CEO of 3 businesses (VIXA, HAVENLY and LUMAPROMPT.AI) that she runs with AI. '
    + 'She shares step by step how she uses AI tools like ChatGPT, Claude, Gemini and Perplexity to run a business and simplify everyday life, with real examples, prompts and lessons.\n\n'
    + 'Lisa writes every post herself from her own experience and uses AI to edit them. Each post answers 1 clear question.\n\n'
    + '## Key pages\n\n'
    + '- [Start here](https://lisahaven.co/start-here.html): who Lisa is and what the blog covers\n'
    + '- [All posts](https://lisahaven.co/blog/): the full journal\n'
    + '- [Press kit](https://lisahaven.co/press-kit.html): bio, photos and topics for interviews\n'
    + '- [Contact](https://lisahaven.co/contact.html): hello@lisahaven.co\n'
    + '- [Free download: 30 AI prompts to run your business smarter](https://lisahaven.co/blog/)\n\n';
  Object.keys(byCat).sort().forEach(c => {
    out += '## ' + c + '\n\n';
    byCat[c].forEach(p => { out += '- [' + one(p.seoTitle || p.title) + '](https://lisahaven.co/blog/' + p.slug + '/)' + (p.metaDescription || p.excerpt ? ': ' + one(p.metaDescription || p.excerpt) : '') + '\n'; });
    out += '\n';
  });
  fs.writeFileSync(path.join(__dirname, 'llms.txt'), out);
  console.log('✅ llms.txt written with ' + live.length + ' posts');
} catch (e) { console.warn('⚠️ llms.txt skipped:', e.message); }

// ── 6. Give every post its own real page at /blog/<slug>/ ──
// Google, Pinterest (Rich Pins), Facebook, LinkedIn and text messages read these
// pages directly, so each one carries its own title, description, share image,
// article details, and a readable copy of the post. The page then loads as usual.
try {
  const livePath = path.join(__dirname, 'blog-posts.json');
  const tplPath = path.join(__dirname, 'post.html');
  if (fs.existsSync(livePath) && fs.existsSync(tplPath)) {
    const live = JSON.parse(fs.readFileSync(livePath, 'utf-8')).filter(p => p && p.slug && !p.draft);
    const tpl = fs.readFileSync(tplPath, 'utf-8')
      .replace(/\n\s*<!-- AUTO-OG -->[\s\S]*?<meta name="twitter:image"[^>]*>\n?/, '\n');
    const SITE = 'https://lisahaven.co';
    const DEFAULT_IMG = SITE + '/images/uploads/og-card.jpg';
    const DEFAULT_DESC = 'I run 3 businesses with AI as a mom of 3. Here is exactly how I do it.';
    const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const abs = u => !u ? '' : (/^https?:\/\//.test(u) ? u : SITE + (u.startsWith('/') ? u : '/' + u));
    const iso = d => { const t = new Date(d); return isNaN(t) ? '' : t.toISOString(); };
    const plain = s => String(s || '').replace(/[#>*_`\[\]]/g, '').replace(/\(([^)]*)\)/g, '').replace(/\s+/g, ' ').trim();

    // A small Markdown reader, only for the copy search engines see first.
    // The live page still renders the post with the full Markdown library.
    const inline = t => esc(t)
      .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, a, h) => '<img src="' + h.replace(/"/g, '&quot;') + '" alt="' + a + '" loading="lazy">')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, a, h) => '<a href="' + h.replace(/"/g, '&quot;') + '">' + a + '</a>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
    const md = src => {
      const out = []; let list = null; let para = []; let fence = null;
      const flush = () => { if (para.length) { out.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; } if (list) { out.push('</' + list + '>'); list = null; } };
      String(src || '').replace(/\r\n/g, '\n').split('\n').forEach(line => {
        const l = line.trim();
        let m;
        if (fence) { if (l.startsWith('```')) { out.push('<pre class="prompt"><code>' + esc(fence.join('\n')) + '</code></pre>'); fence = null; } else fence.push(line); return; }
        if (l.startsWith('```')) { flush(); fence = []; return; }
        if (!l || l === '[gallery]') { flush(); return; }
        if ((m = l.match(/^(#{1,4})\s+(.*)$/))) { flush(); const n = Math.min(Math.max(m[1].length, 2), 4); out.push('<h' + n + '>' + inline(m[2]) + '</h' + n + '>'); return; }
        if (/^(-{3,}|\*{3,})$/.test(l)) { flush(); out.push('<hr>'); return; }
        if ((m = l.match(/^>\s?(.*)$/))) { flush(); out.push('<blockquote><p>' + inline(m[1]) + '</p></blockquote>'); return; }
        if ((m = l.match(/^[-*]\s+(.*)$/)) || (m = l.match(/^\d+[.)]\s+(.*)$/))) {
          const type = /^\d/.test(l) ? 'ol' : 'ul';
          if (para.length) { out.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; }
          if (list !== type) { if (list) out.push('</' + list + '>'); out.push('<' + type + '>'); list = type; }
          out.push('<li>' + inline(m[1]) + '</li>'); return;
        }
        if (list) { out.push('</' + list + '>'); list = null; }
        para.push(l);
      });
      flush();
      return out.join('\n');
    };

    // Last real edit of each post, from git history (skipped on a shallow copy,
    // where every file would wrongly look edited today).
    let gitOK = false;
    try { gitOK = require('child_process').execSync('git rev-parse --is-shallow-repository', { cwd: __dirname }).toString().trim() === 'false'; } catch (e) {}
    const postFiles = fs.existsSync(POSTS_DIR) ? fs.readdirSync(POSTS_DIR) : [];
    const editedAt = slug => {
      if (!gitOK) return '';
      const f = postFiles.find(n => n.endsWith('-' + slug + '.md'));
      if (!f) return '';
      try { return require('child_process').execSync('git log -1 --format=%cI -- "_posts/' + f + '"', { cwd: __dirname }).toString().trim(); } catch (e) { return ''; }
    };
    // Newest first, so every post can link to the posts next to it (no post is left without links).
    const ordered = live.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const keepReading = p => {
      const i = ordered.findIndex(x => x.slug === p.slug);
      const pick = [];
      [ordered[i - 1], ordered[i + 1], ...ordered].forEach(x => { if (x && x.slug !== p.slug && !pick.includes(x) && pick.length < 5) pick.push(x); });
      return '<nav class="keep-reading" aria-label="Keep reading"><h2>Keep reading</h2><ul>'
        + pick.map(x => '<li><a href="/blog/' + encodeURIComponent(x.slug) + '/">' + esc(x.title) + '</a></li>').join('')
        + '</ul><p><a href="/blog/">See every post</a></p></nav>';
    };

    let made = 0;
    live.forEach(p => {
      const url = SITE + '/blog/' + encodeURIComponent(p.slug) + '/';
      const title = (p.seoTitle && p.seoTitle.trim()) ? p.seoTitle.trim() : p.title + ' | Lisa Haven';
      const desc = (p.metaDescription && p.metaDescription.trim()) ? p.metaDescription.trim() : (p.excerpt && p.excerpt.trim()) ? p.excerpt.trim() : (plain(p.body).slice(0, 155) || DEFAULT_DESC);
      const ogFile = path.join(__dirname, 'images', 'og', p.slug + '.jpg');
      const img = fs.existsSync(ogFile) ? SITE + '/images/og/' + encodeURIComponent(p.slug) + '.jpg?v=' + require('crypto').createHash('md5').update(fs.readFileSync(ogFile)).digest('hex').slice(0, 8) : (abs(p.image) || DEFAULT_IMG);
      const published = iso(p.date);
      const gitEdit = editedAt(p.slug);
      const modified = iso(p.updated) || (gitEdit && published && gitEdit > published ? iso(gitEdit) : '') || published;
      p._modified = modified;
      const schema = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: p.title,
        description: desc,
        image: [img],
        datePublished: published || undefined,
        dateModified: modified || undefined,
        author: { '@type': 'Person', '@id': SITE + '/#lisa', name: 'Lisa Haven', url: SITE + '/', jobTitle: 'Founder and CEO', image: SITE + '/images/uploads/hero-lisa-white.jpg', sameAs: ['https://www.linkedin.com/in/lisahaven', 'https://www.pinterest.com/lisahavenco'] },
        publisher: { '@type': 'Person', name: 'Lisa Haven', url: SITE + '/' },
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        articleSection: p.category || undefined
      };
      if (p.video) {
        schema.video = {
          '@type': 'VideoObject',
          name: p.title,
          description: desc,
          thumbnailUrl: [abs(p.image) || img],
          uploadDate: published || modified || undefined,
          contentUrl: abs(p.video),
          embedUrl: url,
          publisher: { '@type': 'Person', name: 'Lisa Haven', url: SITE + '/' }
        };
      }
      const head = '\n  <meta name="description" content="' + esc(desc) + '">'
        + '\n  <link rel="canonical" href="' + url + '">'
        + '\n  <meta property="og:type" content="article">'
        + '\n  <meta property="og:site_name" content="Lisa Haven">'
        + '\n  <meta property="og:title" content="' + esc(p.title) + '">'
        + '\n  <meta property="og:description" content="' + esc(desc) + '">'
        + '\n  <meta property="og:url" content="' + url + '">'
        + '\n  <meta property="og:image" content="' + esc(img) + '">'
        + (fs.existsSync(ogFile) ? '\n  <meta property="og:image:width" content="1200">\n  <meta property="og:image:height" content="630">' : '')
        + (published ? '\n  <meta property="article:published_time" content="' + published + '">' : '')
        + (modified ? '\n  <meta property="article:modified_time" content="' + modified + '">' : '')
        + '\n  <meta property="article:author" content="Lisa Haven">'
        + (p.category ? '\n  <meta property="article:section" content="' + esc(p.category) + '">' : '')
        + (p.video ? '\n  <meta property="og:video" content="' + esc(abs(p.video)) + '">\n  <meta property="og:video:type" content="video/mp4">' : '')
        + '\n  <meta name="author" content="Lisa Haven">'
        + '\n  <meta name="twitter:card" content="summary_large_image">'
        + '\n  <meta name="twitter:title" content="' + esc(p.title) + '">'
        + '\n  <meta name="twitter:description" content="' + esc(desc) + '">'
        + '\n  <meta name="twitter:image" content="' + esc(img) + '">'
        + '\n  <script type="application/ld+json">' + JSON.stringify(schema).replace(/</g, '\\u003c') + '</script>'
        + '\n  <script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: SITE + '/blog/' },
          { '@type': 'ListItem', position: 3, name: p.title }] }).replace(/</g, '\\u003c') + '</script>\n';
      const article = '<article class="prerender">'
        + '<p class="post-meta">' + esc((p.emoji || '') + ' ' + (p.category || '')) + '</p>'
        + '<h1>' + esc(p.title) + '</h1>'
        + (p.video ? '<p><video src="' + esc(p.video) + '"' + (p.image ? ' poster="' + esc(p.image) + '"' : '') + ' muted loop playsinline preload="none" disablepictureinpicture disableremoteplayback controlslist="nodownload nofullscreen noplaybackrate" aria-label="' + esc(p.title) + '"></video></p>' : (p.image ? '<p><img src="' + esc(p.image) + '" alt="' + esc(p.title) + '"></p>' : ''))
        + '<div class="post-body">' + md(p.body) + '</div>' + (/^#{1,3}\s*keep reading\b/im.test(p.body || '') ? '' : keepReading(p)) + '</article>';
      let html = tpl.replace(/<title>[\s\S]*?<\/title>/, () => '<title>' + esc(title) + '</title>' + head);
      html = html.replace(/(<main id="main"[^>]*>)[\s\S]*?(<\/main>)/, (m, open, close) => open + HIMG.tag(article) + close);
      const dir = path.join(__dirname, 'blog', p.slug);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'index.html'), html);
      made++;
    });
    console.log(`✅ Built ${made} post page(s) at /blog/<slug>/`);
  }
} catch (e) {
  console.log('⚠️ Post pages build skipped:', e.message);
}

// ── 7. Photos written straight in the pages load from Bunny in light sizes too ──
try {
  if (HIMG.on) ['index.html', 'start-here.html', 'contact.html', 'shop.html', 'press-kit.html'].forEach(f => {
    const file = path.join(__dirname, f);
    if (!fs.existsSync(file)) return;
    const html = fs.readFileSync(file, 'utf-8').split(/(<script[\s\S]*?<\/script>)/i).map((part, i) => i % 2 ? part : HIMG.tag(part, 'half')).join('');
    fs.writeFileSync(file, html);
  });
} catch (e) {
  console.log('⚠️ Page photos skipped:', e.message);
}
