# xumax.pk

The xuMax company site for Pakistan: campus and hospital software first (mCm, mHm), with transport (mVm),
maintenance (mWm) and hostel (mRm, planned) as modules, plus a page for every Max product.

- `node .build/build.js` writes `index.html`, `products/*/index.html`, `404.html`, `privacy.html`, `sitemap.xml` and
  `robots.txt`. Edit the sources, not the output: `.build/build.js` (homepage copy and templates), `.build/products.js`
  (product content and statuses) and `.build/apps-data.json` (copy taken from the xumax.site app pages).
- `css/site.css`, `js/site.js` (setup builder, the attendance and ward demos, the shelf, the WhatsApp form).
- `js/world.js` + `js/kit.js`: the 3D board in the hero. MaxBot plugs modules into it. `img/hero-*.webp` is the still
  picture shown while it loads, or instead of it without WebGL. three.js is in `vendor/`.
- Statuses must stay true (Live, Built, In development, Planned). mVm and mWm are sold as working on their own today and
  joining mCm and mHm next; change that wording in `build.js` and `products.js` when the integration ships.
- `clock.html` + `js/scene.js` (and `2d.html`): the earlier coming soon page with MaxBot's clock. Not linked.

Goes live through the xumax repo's workflow (cPanel checkout at `public_html/website_5b74ed7d`, the xumax.pk docroot):

    gh workflow run update-subsite.yml -R Usmanmr/xumax -f repo=xumax-pk
