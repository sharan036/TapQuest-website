# TapQuest 3D — Pocket Arcade

Static website for TapQuest by Dev Innovations Labs. The landing page includes six game cards, an animated PixelCross preview, a playable SumGrid puzzle and a screenshot gallery.

## Local preview

From the repository root, run `python3 -m http.server 8080 --bind 127.0.0.1` and open [localhost:8080](http://localhost:8080/). The site uses root-relative paths. No build or dependency installation is needed.

| Route | File |
| --- | --- |
| / | index.html |
| /privacy/ | privacy/index.html |
| /terms/ | terms/index.html |
| /account-deletion/ | account-deletion/index.html |

## Editing and deployment

Serve the repository root at the domain root over HTTPS. Keep the directory structure intact. The pages share `site.css`, `utilities.css` and `site.js`. The landing page contains the game filters and SumGrid rules. Artwork and local fonts live in `images/` and `fonts/`. Font licenses are included in `fonts/`.

The deletion form prepares an email draft for the player to send. It does not directly delete accounts. Admin authentication is unavailable. Before public release, verify the Google Play listing, support addresses, product claims and policy text.
