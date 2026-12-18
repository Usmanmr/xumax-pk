# xumax.pk

The xuMax company site for Pakistan. Two separate core products, each with its own landing page: MaxCampusManager at
`/mcm/` and MaxHospitalManager at `/mhm/`. Transport (mVm), maintenance (mWm) and hostel (mRm, planned) are modules that
plug into either one. The homepage is the front door to both, and every other Max product has a page in `/products/`.

- `node .build/build.js` writes `index.html`, `mcm/`, `mhm/`, `products/*/`, `404.html`, `privacy.html`, `sitemap.xml` and
  `robots.txt`. Edit the sources, not the output: `.build/cores.js` (the two landing pages), `.build/build.js` (homepage,
  demos' markup and templates), `.build/products.js` (product content and statuses) and `.build/apps-data.json` (copy
  taken from the xumax.site app pages).
- `css/site.css`, `js/site.js` (menu, demo request, shelf, WhatsApp form), `js/mcm.js` and `js/mhm.js` (each page's working
  demos; all demos on a page share one day, and the report at the bottom adds it up).
- MaxBot is his own character sheet artwork, never redrawn or modelled. `.build/cut-maxbot.js` cut the sheet into parts
  (`img/bot/front.webp`, `quarter.webp`, `back.webp`) and `js/bot.js` moves them. Use `<canvas data-bot="front">`, or
  `quarter` or `back`. No text on him, and the grille and charging socket are on his back only.
- `js/world.js` + `js/kit.js`: the 3D board in each landing page's hero (campus by day, hospital at night).
  `img/hero-*.webp` shows while it loads, or instead of it without WebGL. `img/isle-*.webp` are the homepage islands,
  rendered from the same scene. three.js is in `vendor/`.
- Statuses must stay true (Live, Built, In development, Planned). mVm and mWm are sold as working on their own today and
  joining mCm and mHm next; change that wording in `build.js` and `products.js` when the integration ships.
- `clock.html` + `js/scene.js` (and `2d.html`): the earlier coming soon page with MaxBot's clock. Not linked.

Goes live through the xumax repo's workflow (cPanel checkout at `public_html/website_5b74ed7d`, the xumax.pk docroot):

    gh workflow run update-subsite.yml -R Usmanmr/xumax -f repo=xumax-pk
