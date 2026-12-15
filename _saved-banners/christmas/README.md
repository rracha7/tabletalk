# Christmas home banner — latest version (saved 2026-12-15)

This is the most recent Christmas banner (v10), the one live on 2026-12-15.
Older versions (e.g. home-xmas-v5) are NOT the one to restore.

Files kept here (copies; the live ones are in assets/):
- home-xmas-v10.mp4         -> assets/video/home-xmas-v10.mp4
- home-xmas-poster-v10.jpg  -> assets/img/hero/home-xmas-poster-v10.jpg
- hero-video.css            -> the hero video styles from css/screens.css at the time (for reference)

## To restore
1. Copy the two files back to the paths above if they are missing.
   If the live site ever served a different file under the same name, give them new names
   (e.g. home-xmas-v11.mp4) so Vercel's CDN doesn't serve a stale copy.
2. In js/services/mock/menu-data.js set:

    heroes: [
      { video: "assets/video/home-xmas-v10.mp4", poster: "assets/img/hero/home-xmas-poster-v10.jpg" },
    ],
