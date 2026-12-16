# xumax.pk

Temporary "coming soon" page for https://xumax.pk (xuMax interActive, Pakistan).

Plain static files: `index.html`, `logo.webp`, `maxbot.png`, icons. Use relative links only.

Goes live through the xumax repo's workflow (cPanel checkout at `public_html/website_5b74ed7d`, the xumax.pk docroot):

    gh workflow run update-subsite.yml -R Usmanmr/xumax -f repo=xumax-pk
