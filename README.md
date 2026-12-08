# SAE Amritapuri — Website

Official website of **SAE Amritapuri**, the SAEINDIA Collegiate Club of Amrita Vishwa Vidyapeetham, Amritapuri Campus.
It replaces the old Wix site (saeamrita.wixsite.com/home) with a fast, animated React site covering the chapter,
its racing clubs and 15 years of motorsport history.

## Features

- **Loading animation**: a top-down race car drifts across the screen while the site loads.
- **3D hero model**: an interactive model you can drag to rotate. It takes turns on every page load:
  **F1 car → sport bike → rocket → F1 car → …**
  - F1 car in the site colours with a driver in the cockpit. Click it to rev and change the livery.
  - Sport bike. Click it for a wheelie.
  - Rocket with "SAE" on it. Click it to launch.
- **Home page**: stats strip, about the chapter, clubs, legacy timeline (2011 onwards), sponsorship band and contact.
- **Club pages**: Vortex Motorsports (Formula Student), Asphalt Racing (go-karts) and Cross Crew (off-road / BAJA).
- **Registration banner** with the chapter email, above the footer on every page.
- Light and dark mode (round button, bottom-right), smooth scrolling, scroll-reveal animations, mobile-friendly.

## Tech stack

| | |
|---|---|
| Framework | React 19 + Vite 6 |
| Animation | Framer Motion, GSAP + ScrollTrigger, Lenis smooth scroll |
| 3D | three.js, @react-three/fiber, @react-three/drei |
| Routing | Small custom router (`src/context/RouterContext.jsx`) using the History API |
| Fonts | Archivo (headings), Inter (body) from Google Fonts |

## Getting started

Requires **Node.js 18+**.

```bash
npm install        # install dependencies
npm run dev        # dev server with hot reload (http://localhost:5173)
npm run build      # production build into dist/
npm run preview    # serve the production build locally
npm run lint       # ESLint
```

## Project structure

```
public/
  images/          logos, car photos, team photo
  models/          3D models (.glb) + CREDITS.md
src/
  App.jsx          routes, loader, nav, theme toggle
  components/      Nav, Loader, Car3D (hero model), ClubDetail layout, SiteFooter, …
  context/         RouterContext (page routing), ThemeContext (light/dark)
  data/            all site text and data (edit content here)
  pages/           Home and the three club pages
  sections/        home page sections (About, Clubs, Legacy, Partner, Contact, …)
  utils/           helpers (smooth scrolling, link clicks)
```

Pages: `/`, `/clubs/vortex-motorsports`, `/clubs/asphalt-racing`, `/clubs/cross-crew`.

## Editing content

Most changes need no component code. Edit the data files:

| To change | Edit |
|---|---|
| About text, stats, legacy seasons, contact details, sponsorship text | `src/data/content.js` |
| Registration banner (text, email, or `show: false` to hide it) | `announcement` in `src/data/content.js` |
| Club names, descriptions, logos, photos | `src/data/clubs.js` |
| Club page sections (overview, specs, team, gallery, …) | `src/pages/Clubs/*.jsx` |
| Hero 3D models (order, size, click action, liveries, "SAE" lettering) | `src/components/Car3D/models.js` |
| Colours and fonts (light and dark themes) | CSS variables in `src/index.css` |

**Adding a 3D model:** put the `.glb` in `public/models/`, add an entry to `HERO_MODELS` in `models.js`
and credit it in `public/models/CREDITS.md`. To preview one model directly, open `/?model=f1`, `/?model=bike` or `/?model=rocket`.

## Team workflow

Each developer works on their own branch and merges into `main` through a pull request.

```bash
git checkout main
git pull                       # get the latest main
git checkout <your-branch>
git merge main                 # bring your branch up to date
# ...make changes, commit...
git push origin <your-branch>  # then open a PR into main on GitHub
```

Pulling on your own branch does not bring in other people's work. Merge `main` into your branch as shown above.

## Pending

- Loading animations for the three club pages.
- More details for Asphalt Racing and Cross Crew (team, karts and vehicles, results after 2014).

## Credits

- 3D models: see [`public/models/CREDITS.md`](public/models/CREDITS.md) (sport bike and rocket from Mint.gg, CC0).
- Historical photos and results: the original SAE Amrita Wix site and the Vortex Amrita Racing sponsorship proposal.
