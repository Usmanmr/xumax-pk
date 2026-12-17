# xumax.pk

Temporary "coming soon" page for https://xumax.pk (xuMax interActive, Pakistan).

A 3D studio built with three.js (loaded from jsDelivr, version pinned in the importmap). A giant floor-standing
clock (brand purple #6340ff dial, orange hands, the logo in the middle) with ten work stations around it:
desk with laptop and coffee, reel studio, whiteboard, server rack with bugs, coffee machine, bean bag, plant,
AC with a leaking drain pipe, easel, gym. MaxBot (his face drawn from the same SVG as the xumax.site MaxBot)
flies between them with eased flights and works at each one. He bonks the rack bugs, fixes the AC and closes the
leak, and they break again a while later. At :54 every minute he drops everything, flies to the minute hand and
pulls it one minute on (:57 to :60, so the minute hand only moves when he moves it), checks his wristwatch and
goes back to what he was doing. Click him for a quip.

- `index.html` + `js/scene.js`: the 3D page. `#at=reel` starts him at a station (desk, reel, board, server,
  coffee, bean, plant, pipe, easel, gym). `?cam=bot` follows him close up (for checking).
- `2d.html`: the earlier 2D SVG version. The 3D page switches to it when WebGL is missing or the 3D part fails to start.
- With reduced motion MaxBot stays at his desk and the minute hand just ticks.
- Plain static files, relative links only. `maxbot.png` is a still of MaxBot (not used by the pages).

Goes live through the xumax repo's workflow (cPanel checkout at `public_html/website_5b74ed7d`, the xumax.pk docroot):

    gh workflow run update-subsite.yml -R Usmanmr/xumax -f repo=xumax-pk
