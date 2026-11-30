# TELESUPAR LEARN — KGS snapshot build

## Is build mein
- KGS supplied listing snapshots se 61 catalogue entries
- Search, category filters, course cards, course detail modal
- Biology Foundation detail page (course ID 1178)
- Classroom overview, 38-video count, 15-notes count
- Supplied HTML mein embedded ek demo HLS lecture ko player mein chalane ka option
- Installable PWA shell (Android Chrome: menu → Add to Home screen)

## Zaroori source limitation
Yeh app aapke diye HTML snapshots par based catalogue UI hai, KGS ka official app/API nahi.
- Snapshot price/registration status purana ho sakta hai.
- Biology snapshot mein 38 videos aur 15 notes count hai, lekin sirf ek demo video ka playback URL mila.
- Notes ke PDF URLs aur baaki recorded videos ke playback URLs snapshot mein nahi mile.
- App private/admin API endpoints, paid-course bypass, login token extraction ya protected stream extraction nahi karta.
- Full lessons/notes dikhane ke liye KGS ki permission aur authorized API/content URLs chahiye.

## Vercel par deploy (Android se)
1. ZIP extract karke GitHub par naya repo banayein.
2. Is folder ke saare files repo ke root mein upload karein (index.html root par hona chahiye).
3. Vercel → Add New → Project → GitHub repo import.
4. Framework Preset: Other; Build Command blank; Output Directory `.`; Deploy.
5. Live URL open karke Android Chrome menu → Add to Home screen.

## Local structure
- `index.html` — app shell
- `styles.css` — premium dark responsive UI
- `app.js` — search, catalogue, course details, demo player
- `data/kgs-catalogue.json` — extracted catalogue + Biology course metadata
- `manifest.webmanifest`, `sw.js` — PWA setup
