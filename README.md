# SLRI Beamline Development at SPS (SPS-BD) website

Website for **Beamline Development at SPS (SPS-BD)**, งานวิจัยและพัฒนาระบบลำเลียงแสง เครื่องกำเนิดแสงสยาม, a research group in the Beamline Division of SLRI led by a principal investigator (PI). It is a group website, not the website of an organisational unit. It is to be published at

**https://www.slri.or.th/bis/**

(The URL keeps `/bis/` for now, from the site's earlier name; the group may move it later.)

The site is fully static (HTML, CSS and JavaScript). It needs no database, no server-side language and no build step.

---

## For IT: deployment

1. Copy the contents of this folder to the web root so that `index.html` is served at `/bis/`:
   ```
   <web-root>/bis/index.html
   <web-root>/bis/assets/...
   <web-root>/bis/sims/...
   ```
2. Make sure `/bis` redirects to `/bis/` (trailing slash). Relative links depend on it.
3. Serve `.js` files as `text/javascript` or `application/javascript`, which is required for ES modules. Most servers already do this.

All links inside the site are **relative**. No path starts with `/`, so the folder works under `/bis/` or any other path without changes.

### Option A: static folder on the main web server (simplest)

```nginx
location /bis/ {
    alias /var/www/bis/;
    index index.html;
    try_files $uri $uri/ =404;
}
location = /bis { return 301 /bis/; }
```

Apache: place the folder at `DocumentRoot/bis/`. No extra configuration is needed.

### Option B: reverse proxy to a separate machine or container

If the group later hosts its own server (for live dashboard APIs, for example):

```nginx
location /bis/ {
    proxy_pass http://<bis-host>:8080/bis/;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
location = /bis { return 301 /bis/; }
```

Future APIs would live under `/bis/api/...`, which keeps them same-origin and avoids CORS.

### External resources loaded by the browser

| Resource | URL | Used by |
|---|---|---|
| Fonts | `fonts.googleapis.com`, `fonts.gstatic.com` | all pages |
| three.js 0.170.0 | `cdn.jsdelivr.net/npm/three@0.170.0/` | `sims/beamline-3d.html`, `sims/module1/` |

If the site must work without internet access, or a Content-Security-Policy blocks CDNs, download those files into `assets/vendor/` and change the `importmap` lines. Pages fall back to system fonts automatically.

### Section access for updates

After the first upload, the group would like to update the folder itself, through SFTP or a git pull, for example. Please let us know which method suits IT.

---

## For the group: editing content

| What | Where |
|---|---|
| Team, projects, techniques (capabilities), labs, news, gallery, openings, knowledge base, simulation list | `assets/js/data.js`: edit the arrays; pages render from them |
| Team list in `team.html` (plain-HTML copy) | After changing the team in `data.js`, run `python3 tools/build-team-static.py` (macOS). It writes each person's full profile (name, positions, institute, education, bio, research focus, email, links) into `team.html` as plain HTML, plus schema.org structured data (JSON-LD) in `<head>`, so readers that do not run JavaScript (search engines, institutional-profile verifiers) see them. The page script replaces it with the interactive cards. |
| Team photos | Save as `assets/img/team/<firstname>.jpg` (lower-case first name, e.g. `chatree.jpg`, `kriangkrai.jpg`), square, about 400×400 px. Paths are already set in `data.js`; until a file exists the card shows initials. Originals are kept in `../photos-original/` (not deployed). |
| Gallery photos | `assets/img/gallery/` (JPG, long side about 1600 px, under 400 KB), then add an entry to `gallery` in `data.js` |
| Colours, fonts, layout | `assets/css/style.css` (colour tokens at the top) |
| Header menu and footer | `assets/js/site.js` |
| Dashboard data source | `dashboard.html`: replace `simulate()` and `tick()` with fetches from the real data source |

Team names, gallery photos and some knowledge-base entries in `data.js` are **placeholders** (`Firstname Lastname`, `[Sample]`, `TODO`). The project list is real; its summaries are generic descriptions to be replaced with the section’s own text. The dashboard shows **sample** numbers. Replace these before announcing the site.

### After each update

Pages load `style.css`, `site.js` and `data.js` with a version tag (`?v=…`). When you change those files, bump the number in every page so browsers fetch the new copy instead of a cached one:

```bash
cd bis && sed -i '' 's/?v=[0-9]*"/?v=NEWDATE"/g' *.html sims/*.html
```

### Link previews (LINE, Facebook, Teams)
Every page has Open Graph tags (`og:title`, `og:description`, `og:image`). The preview image is
`assets/img/og-image.png` (1200×630); its source is `../drafts/og-image.html` (not deployed), rendered with a
headless browser at 1200×630. `og:image` must be an absolute URL, so it currently points at the GitHub Pages copy
(`https://rachapp.github.io/bis/assets/img/og-image.png`). Once the site is live on slri.or.th, switch it:

```bash
cd bis && sed -i '' 's#https://rachapp.github.io/bis/#https://www.slri.or.th/bis/#g' *.html sims/*.html
```

Apps cache previews per URL for days. To see a changed preview, share the link with something appended, e.g. `?v=2`.

### Fonts
- English: Inter (Google Fonts). Thai headings and menus: Noto Sans Thai (Google Fonts, loopless).
- Thai body text: **TH Baijam**, one of the SIPA/DIP national fonts, served from `assets/fonts/`
  (`THBaijam.ttf`, `THBaijam-Bold.ttf`, licence in `LICENSE-SIPA-fonts.txt`). The licence allows free use
  and distribution, but **adapting the font (including subsetting or converting it, e.g. to WOFF2)
  requires written notice to DIP and SIPA and a new name**, so the original TTF files are used as they are.
  Sarabun (Google Fonts) stands in while TH Baijam loads.

### Run locally

```bash
cd bis
python3 -m http.server 8000
```

Then open http://localhost:8000/. Pages must be served over http, because ES modules do not load from `file://`.

---

## Structure

```
bis/
├── index.html            Home (live SPS animation, latest news)
├── about.html            About us, organisation, contact (#contact)
├── team.html             Team + "Who to contact"
├── labs.html             Labs
├── join.html             Join us: positions, internships
├── projects.html         Projects
├── publications.html     Publications (entered by hand in data.js)
├── km.html               Knowledge base
├── sims.html             Simulations index
├── news.html             News & activities + photo gallery (#gallery)
├── gallery.html          Redirect to news.html#gallery
├── dashboard.html        Lab dashboard (sample data)
├── assets/
│   ├── css/style.css
│   ├── js/site.js        Header menu, footer, theme, TH/EN language
│   ├── js/data.js        All editable content
│   └── img/
└── sims/
    ├── siam-photon.html  Siam Photon Source (SPS) top + 3D view (?embed for the home page)
    ├── beamline-3d.html  3D beamline explorer
    ├── bragg.html        DCM / Bragg's law
    ├── align-game.html   Sample alignment mini game (half-cut, pitch scan, footprint)
    └── module1/          "Steer the electron" game (copy of ../module1)
```

### Thai / English
The TH/EN button in the header switches language (remembered per visitor). In HTML, add the Thai
text as `data-th="…"` on an element; in scripts use `L('English', 'ไทย')`. Content in `data.js` can
carry Thai fields such as `titleTh`, `summaryTh` or `nameTh`; missing Thai falls back to English.

The home-page animation is `sims/siam-photon.html?embed` (the SPS simulation without its UI), which imports `sims/module1/src/physics.js`, so keep that folder when deploying. `sims/module1/` is a copy of the project's `module1/` folder, with a "← BIS" link added. After changing the original, run `sh sync-module1.sh` from the project folder.
