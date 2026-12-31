# lisahaven.co

Lisa Haven's founder blog. Static site on Netlify, edited in Decap (/admin), stored in this GitHub repo. Every push to `main` deploys in about 1 minute.

## How a post goes live

The writing rules live in Lisa's "Blog Post Rulebook" artifact (claude.ai). Follow it for every post. Never publish anything until Lisa says "publish" for that post.

1. **Images.** Write `tools/specs/<slug>.json` (format at the top of `tools/render-images.py`), then run:
   `python3 tools/render-images.py tools/specs/<slug>.json`
   If Chromium is not found, prefix `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`.
   This makes `images/uploads/<slug>-cover.png` (1080 x 1350) and `images/pins/lisa-haven-pin-<slug>-N.png` (1000 x 1500) in the brand template (`templates/card.html`). Look at every image before publishing.
   **Share card.** Add the post to `tools/specs/share-cards.json` (eyebrow, title, accent, sub) and run `python3 tools/render-share.py <slug>`. This makes `images/og/<slug>.jpg` (1200 x 630), the preview people see when the link is texted or shared. `build.js` uses it automatically. The `_site` entry is the home page card (`images/uploads/og-card.jpg`).
2. **Post file.** Create `_posts/YYYY-MM-DD-<slug>.md`. The slug after the date becomes the web address `lisahaven.co/blog/<slug>/`. Frontmatter fields: `title`, `category`, `emoji`, `date`, `readTime` (like `8 min read`), `excerpt`, `seoTitle`, `metaDescription`, `image` (`/images/uploads/<slug>-cover.png`), `draft: false`. Body in Markdown. Posts here show up in Decap automatically.
3. **Publish.** Commit the post, spec and images together and push to `main`. Netlify runs `build.js`, which adds the post to `blog-posts.json`, builds its page at `/blog/<slug>/` with its own title, description, share image and article details, and updates `sitemap.xml`.
4. **Check.** Confirm the Netlify deploy is `ready` and lists `blog/<slug>/index.html`.
5. **The Haven email (required, same day).** Every new lisahaven.co post is emailed to The Haven subscribers on Beehiiv the day it publishes. Follow `email/README.md` exactly (approved design, Nov 4, 2026). Send a test to hello@lisahaven.co first. Do not send until the Beehiiv footer has a real mailing address; never use Lisa's home address and never make one up.
6. **Lisa's photo.** When Lisa sends photos of herself for a post, use 1 sharp front-facing photo as the share card photo (`"photo"` on the post's entry in `tools/specs/share-cards.json`), the top-of-post `image`, and the homepage card (`cardPhoto` frontmatter, "Homepage Card Photo" in Decap). Also set `cover: /images/uploads/<slug>-cover.png` ("Slider Cover" in Decap) so the homepage slider shows the branded cover like every other post, never the raw photo.
7. **Pinterest.** Upload each pin in Pinterest (Claude in Chrome) linking to `https://lisahaven.co/blog/<slug>/`, with title, description, board, alt text and tagged topics, scheduled 1 a day.
8. **Google (required, every post).** Last step: in Search Console (sc-domain:lisahaven.co), URL Inspection on `https://lisahaven.co/blog/<slug>/`, then Request Indexing. No need to ask Lisa.

## Last post check (Lisa's rule, Dec 20, 2026): ALWAYS FIRST
Before starting ANY new post (even if Lisa only mentions "the next post"), check the last post finished every step, and tell her plainly if anything did not go through before doing new work:
1. Live: `lisahaven.co/blog/<slug>/` loads and is in the sitemap (Netlify deploy `ready`).
2. Pinterest: all its pins are up or scheduled (1 a day), linked to the post, on the right board.
3. The Haven email: sent to subscribers on Beehiiv the same day (check Beehiiv list_posts for a confirmed post with that title).
4. Google: Request Indexing done in Search Console.
5. Command Center: the post's to-dos crossed off.
Say it like: "Hey Lisa, the last post's newsletter did not go out. Let's finish that first, then start the new one." Then finish the missing step.

## The Haven email on the free Beehiiv plan (Dec 19, 2026)
Beehiiv write tools are blocked on the free plan. Build the email in the Beehiiv website through Claude in Chrome: duplicate the last sent issue, swap the content in the editor, send a test to hello@lisahaven.co, show Lisa the test as an image in chat, then send to all subscribers once she says yes.

## Daily numbers (Dec 20, 2026)
A GitHub robot (`.github/workflows/daily-stats.yml`, `tools/stats/pull_stats.py`) pulls Search Console and Google Analytics every morning into the `stats` branch (`stats/latest.json`). It signs in with no stored key (Workload Identity Federation, project lisahaven-stats, account stats-robot@lisahaven-stats.iam.gserviceaccount.com). Server scheduled tasks read it: daily numbers 7:41 AM, Monday post refresh 10:23 AM (3 near-win posts upgraded in a preview pull request, Lisa says "publish").

## Card videos (Lisa's rule, Dec 6, 2026)

Every post card video (`cardVideo`) must start right at the very top of Lisa's hair: no empty sky, wall or ceiling above her head, and never a cut-off head. Make it from the full clip, cropping the top so the highest point of her hair (across the whole clip, since she moves) sits at the top edge with a hair's width of room:

`ffmpeg -i <slug>.mp4 -an -vf "crop=iw:trunc(ih*(1-C)/2)*2:0:trunc(ih*C/2)*2,scale='min(900,iw)':-2:flags=lanczos" -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -movflags +faststart <slug>-card-top.mp4`

C is the share of the frame to cut from the top (0.03 = 3%). Find it by looking at frames across the clip with a grid, then check the result before publishing. Up to 900px wide so it stays sharp. The site already shows the top of every card video (`haven-fx.css`), so the crop decides where her hair lands.

## Rules that matter in this repo

- Answer first (Lisa's rule, Dec 20, 2026; Rulebook rules 178 to 181): every post answers its search phrase in the first or second paragraph, in 1 or 2 plain sentences with the phrase in them and the key part in bold, before any story. The first sentence under each heading answers that heading.

- Only 1 post per calendar day: `build.js` skips a new post whose date matches a post already in `blog-posts.json`.
- Categories in use: Business Tips, AI & Tech, Founder Life, Mindset & Growth, The Journey, The Founder Files.
- The Founder Files (Lisa, Dec 31, 2026): features on other founders, women or men, and blog swaps. Every one teaches the reader something, includes 1 AI prompt or AI tip, and says plainly if it is a swap. The filter button shows by itself once the first post is live.
- No em dashes anywhere. Never the words "single mom". Numbers as numerals.
- Old `/post?slug=` links redirect to `/blog/<slug>/` (see `netlify.toml`). Link to the `/blog/` form.
- Generated files (`blog/`, `posts-index.json`, `sitemap.xml` updates) are built on Netlify; do not commit `blog/`.

## Videos on Bunny Stream (Dec 8, 2026)

Blog videos play from Lisa's Bunny Stream library "Lisa Haven Blog" (library 835427, CDN host `vz-53ab6b5d-ca8.b-cdn.net`, account hello@lisahaven.co). Settings: Keep original files, Serve original files, MP4 fallback all on. The site plays each video's original file at `https://vz-53ab6b5d-ca8.b-cdn.net/<video id>/original` so quality never drops.

For a new video: keep writing `video:` / `cardVideo:` as `/images/uploads/<name>.mp4` like always. After it is live, import it in the Bunny dashboard (Add Media > Import Video from URL, title = the file name without .mp4), then add `'<name>': '<video id>'` to the `MAP` in `haven-lazy.js` and bump `haven-lazy.js?v=` on every page. Videos not in the map simply play from lisahaven.co, and any Bunny error falls back to lisahaven.co automatically.

## Lisa's standing rule (Dec 8, 2026)
- Every new video goes on Bunny Stream and plays from Bunny (add it to MAP in haven-lazy.js, bump ?v=).
- Never shrink her photos or videos too much. Make videos from her originals at 1080 wide (full HD), not 720.
- The blog design is final. Leave it alone unless she asks.
- Every photo or video of Lisa: no big empty space above her head. Crop so the frame starts right at the top of her hair (never cut her head off). Check this on every upload without being asked.

## Deep Rose for small text (Lisa approved, Dec 10, 2026)
- Small rose text on light backgrounds uses Deep Rose `#8A4A57` (passes the 4.5 to 1 readability standard). `--rose-dark` is now `#8A4A57`.
- Keep Dusty Rose `#C47E8A` for big headlines, accents and text on black. Never change the "Haven" logo gradient or the black to pink gradients.

## Share card photo (Lisa's rule, Dec 16, 2026)
- Every post thumbnail (share card) uses Lisa's white ruffles photo (`/images/uploads/hero-lisa-white.jpg`, the default `photo` in `tools/specs/share-cards.json`) unless she gives that post its own photo. New posts: leave `photo` off the card entry so the default is used.

## The Daily Haven page (Dec 26, 2026)
`/daily-haven` is the "Real life. Uncut." page: a header section, then Polaroids (homepage card style, photos never cropped) that slide left to right as you scroll. Data: `daily-haven.json` (newest day first). Each item needs `label`, `src`, `type`, and `w`/`h` (real photo size, so the frame matches the photo). Videos also get `poster` and `bunny` (Bunny Stream video id).
Photos load from the Bunny pull zone `lisahavenphotos.b-cdn.net` (origin lisahaven.co, so any file in the repo is on Bunny by itself), with automatic fallback to lisahaven.co. New Daily Haven videos: import into Bunny Stream (library 835427) and add the id as `bunny`.
Views: real counter at `/api/views` slug `daily-haven`, once per visitor session, never Lisa's own visits (`?me=lisa`).

## Fast photos on Bunny (Dec 30, 2026)
- `build-images.js` runs before `build.js` on Netlify. It makes 640, 1080 and 1800 wide WebP copies of every photo in `images/uploads`, `daily`, `widgets` and `press` into `/images/w/`, and Bunny (`lisahavenphotos.b-cdn.net`) serves them. New photos need no extra step.
- Any code that writes an `<img>` or video poster from a post must pass it through `HImg.tag(html, 'card' | 'post' | 'half')` (`haven-img.js`). Originals stay as the fallback.

## Homepage (Lisa, Dec 30, 2026)
- The Daily Haven row sits right under the hero. Best photos go first: set `"home": 1, 2, 3...` on items in `daily-haven.json`.
- Every post shows in Latest Stories, no "Read All Stories" button. Never remove posts from it.
- Top 3 posts (home, /blog, /start-here) come from `haven-top.js`: the Turkey post is always first, then the 2 most read by live count.
- Opening line and footer line: "I run 3 businesses with AI. Here's exactly how I do it."
- Dec 30, 2026 (Lisa): her newest photos must show on the FIRST screen of the homepage, no scrolling. Keep the black intro short. On Start Here, the top 3 most read posts with read counts come first, above the welcome.
