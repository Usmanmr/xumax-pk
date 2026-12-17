# xumax.pk

Temporary "coming soon" page for https://xumax.pk (xuMax interActive, Pakistan).

A huge analog clock (brand purple dial, orange hands, the logo in the middle). MaxBot flies between ten
stations around it (desk with laptop and coffee, reel studio, whiteboard, buggy server rack, coffee machine,
bean bag, plant, leaky pipe, easel, gym) and swats bugs that wander across the page. At :54 every minute he
drops everything, flies to the minute hand, pulls it one minute on (:57 to :60, so the minute hand only moves
when he moves it), checks his wristwatch and goes back to what he was doing.

Everything is in `index.html` (MaxBot's parts and materials are copied from the xumax.site homepage).
`index.html#at=reel` starts him at a given station (desk, reel, board, server, coffee, bean, plant, pipe, easel, gym).
Plain static files, relative links only. `maxbot.png` is a still of MaxBot (not used by the page now).

Goes live through the xumax repo's workflow (cPanel checkout at `public_html/website_5b74ed7d`, the xumax.pk docroot):

    gh workflow run update-subsite.yml -R Usmanmr/xumax -f repo=xumax-pk
