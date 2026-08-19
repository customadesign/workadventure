# Nature office — self-hosted patch

The upstream GitHub Pages map uses WorkAdventure admin placeholders:

`{{{ PeanutButter }}}`, `{{{ BeyondTrust }}}`, `{{{ GreenStation }}}`,
`{{{ LafayetteSquare }}}`, `{{{ SpiderSkull }}}`, `{{{ TempoTerritory }}}`,
`{{{ exitWestURL }}}`

Those only get replaced on WorkAdventure Cloud. On a self-hosted `/_/global/` load they stay literal, so the co-website iframe requests:

`https://workadventure.github.io/nature-office/{{{ PeanutButter }}}`

which GitHub Pages returns as 404.

This copy substitutes the map's own configuration defaults (Eraser canvas URLs) into `openWebsite`, and drops the empty west exit URL. Served from the NAS maps nginx at:

`https://app.supersmartagents.com/maps/nature-office/map.json`
