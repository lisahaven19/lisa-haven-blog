"""
Make a Pinterest video pin: Lisa's clip with the post title on it (1000 x 1500 MP4).

Usage:
    python3 tools/render-video-pin.py <slug> "<title>" "<accent>" "<subtitle>" [video]

video defaults to images/uploads/<slug>-card-top.mp4 (already cropped to the top of her hair).
Writes images/pins/lisa-haven-video-pin-<slug>.mp4
The clip fills the pin from the top (her face stays clear); the title sits over the lower part.
Stops if the text does not fit or has a dash the brand rules do not allow.
"""
import asyncio, os, subprocess, sys, tempfile
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEMPLATE = 'file://' + os.path.join(ROOT, 'templates', 'video-pin.html')


async def overlay(d, out):
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1000, 'height': 1500})
        await pg.goto(TEMPLATE)
        if not await pg.evaluate('d => window.fill(d)', d):
            sys.exit('Stopped: the title is too long to fit cleanly. Shorten it.')
        await pg.locator('#card').screenshot(path=out, omit_background=True)
        await b.close()


def main():
    slug, title, accent, sub = sys.argv[1:5]
    for v in (title, accent, sub):
        if '—' in v or '–' in v:
            sys.exit('Stopped: no em dashes.')
    video = sys.argv[5] if len(sys.argv) > 5 else os.path.join(ROOT, 'images', 'uploads', f'{slug}-card-top.mp4')
    out = os.path.join(ROOT, 'images', 'pins', f'lisa-haven-video-pin-{slug}.mp4')
    png = os.path.join(tempfile.mkdtemp(), 'overlay.png')
    asyncio.run(overlay({'title': title, 'accent': accent, 'subtitle': sub}, png))
    vf = ("[0:v]scale=1000:-2:flags=lanczos,crop=1000:1500:0:0,setsar=1[v];"
          "[v][1:v]overlay=0:0,format=yuv420p[o]")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-i', png, '-filter_complex', vf,
                    '-map', '[o]', '-map', '0:a?', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18',
                    '-c:a', 'aac', '-movflags', '+faststart', out], check=True)
    print('saved', os.path.relpath(out, ROOT))


if __name__ == '__main__':
    main()
